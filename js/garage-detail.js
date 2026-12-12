import {
  GARAGE_ARTICLES,
  GARAGE_CATEGORIES,
  getGarageArticle,
  validateGarageArticles,
} from "./garage-data.js";
import {
  copyTextToClipboard,
  listenOnce,
  markInitialized,
  query,
  setImageWithFallback,
} from "./utils.js";
import { createArticleCard, formatArticleDate } from "./garage.js";

const placeholderImage = "images/knowledge/knowledge-placeholder.svg";
const fontLevels = ["is-font-small", "is-font-default", "is-font-large"];

function createTextElement(tagName, text, className = "") {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function getCategory(categoryId) {
  return GARAGE_CATEGORIES.find((category) => category.id === categoryId);
}

function renderArticleBody(article, container, tocList) {
  const headingTargets = [];
  let headingNumber = 0;

  article.content.forEach((block) => {
    if (!block || typeof block !== "object") return;

    if (block.type === "heading" || block.type === "subheading") {
      headingNumber += 1;
      const heading = createTextElement(block.type === "heading" ? "h2" : "h3", block.text);
      heading.id = `garage-article-section-${headingNumber}`;
      if (block.type === "heading") {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${heading.id}`;
        link.textContent = block.text;
        item.append(link);
        tocList.append(item);
        headingTargets.push(heading);
      }
      container.append(heading);
      return;
    }

    if (block.type === "paragraph" && typeof block.text === "string") {
      container.append(createTextElement("p", block.text));
      return;
    }

    if (block.type === "list" && Array.isArray(block.items)) {
      const list = document.createElement("ul");
      block.items.forEach((text) => {
        if (typeof text === "string") list.append(createTextElement("li", text));
      });
      container.append(list);
      return;
    }

    if (block.type === "callout" && typeof block.text === "string") {
      const callout = document.createElement("aside");
      callout.className = "garage-article-callout";
      callout.setAttribute("role", "note");
      if (typeof block.title === "string" && block.title.trim()) {
        callout.append(createTextElement("h3", block.title));
      }
      callout.append(createTextElement("p", block.text));
      container.append(callout);
    }
  });

  return headingTargets;
}

function renderTags(article, container) {
  const tags = article.tags.map((tag) => {
    const item = document.createElement("li");
    item.textContent = tag;
    return item;
  });
  container.replaceChildren(...tags);
}

function renderRelatedArticles(article, container) {
  const relatedIds = new Set(article.relatedArticles);
  const tagSet = new Set(article.tags);
  const candidates = GARAGE_ARTICLES
    .filter((candidate) => candidate.id !== article.id)
    .map((candidate, index) => ({
      article: candidate,
      index,
      overlap: candidate.tags.reduce((count, tag) => count + Number(tagSet.has(tag)), 0),
      sameCategory: candidate.category === article.category,
    }))
    .sort((first, second) => {
      const firstExplicit = relatedIds.has(first.article.id);
      const secondExplicit = relatedIds.has(second.article.id);
      return Number(second.sameCategory) - Number(first.sameCategory)
        || second.overlap - first.overlap
        || Number(secondExplicit) - Number(firstExplicit)
        || second.article.publishDate.localeCompare(first.article.publishDate)
        || first.index - second.index;
    })
    .slice(0, 3)
    .map(({ article: candidate }) => candidate);
  container.replaceChildren(...candidates.map(createArticleCard));
}

function updateReadingSection(links, headingId) {
  links.forEach((link) => {
    if (link.hash === `#${headingId}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function observeArticleSections(headings, tocList) {
  const links = Array.from(tocList.querySelectorAll("a[href]"));
  if (headings.length === 0 || links.length === 0) return;

  links.forEach((link) => {
    if (link.hash === `#${headings[0].id}`) {
      link.setAttribute("aria-current", "location");
    }
  });

  listenOnce(tocList, "click", "garage-article-toc", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href^='#']");
    if (link) updateReadingSection(links, link.hash.slice(1));
  });

  if (typeof window.IntersectionObserver !== "function") return;
  const visibleHeadings = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleHeadings.add(entry.target);
      else visibleHeadings.delete(entry.target);
    });
    const nearest = Array.from(visibleHeadings).sort(
      (first, second) => first.getBoundingClientRect().top - second.getBoundingClientRect().top,
    )[0];
    if (nearest) updateReadingSection(links, nearest.id);
  }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });

  headings.forEach((heading) => observer.observe(heading));
}

function showCopyFallback(input, status, message) {
  input.hidden = false;
  input.value = window.location.href;
  input.focus();
  input.select();
  status.textContent = `${message} 網址已顯示，請手動選取並複製。`;
}

async function copyArticleUrl(input, status, failureMessage = "瀏覽器未允許自動複製。") {
  try {
    const copied = await copyTextToClipboard(window.location.href);
    if (copied) {
      status.textContent = "文章網址已複製。";
      input.hidden = true;
      return true;
    }
  } catch (error) {
    console.warn("無法自動複製文章網址。", error);
  }

  showCopyFallback(input, status, failureMessage);
  return false;
}

async function shareArticle(article, input, status) {
  const canShare = typeof navigator.share === "function";
  if (canShare) {
    try {
      await navigator.share({
        title: article.title,
        text: article.excerpt,
        url: window.location.href,
      });
      input.hidden = true;
      status.textContent = "分享操作已完成。";
      return true;
    } catch (error) {
      if (error?.name === "AbortError") {
        status.textContent = "已取消分享。";
        return false;
      }
      console.warn("Web Share API 無法完成分享，改用複製網址。", error);
    }
  }

  const copied = await copyArticleUrl(
    input,
    status,
    canShare
      ? "分享未能完成，瀏覽器也未允許自動複製。"
      : "此瀏覽器不支援分享，且未允許自動複製。",
  );
  if (copied) {
    status.textContent = canShare
      ? "分享未能完成，文章網址已複製。"
      : "目前環境不支援分享，文章網址已複製。";
  }
  return copied;
}

function setArticleMetadata(article) {
  const description = query('meta[name="description"]');
  document.title = `${article.title}｜RIDER GARAGE｜SPEED RIDER`;
  if (description) description.content = article.excerpt;
}

function showArticleError(root, articleDetail, errorPanel, articleView) {
  root.classList.add("article-view", "article-error");
  articleDetail.hidden = false;
  errorPanel.hidden = false;
  articleView.hidden = true;
  document.title = "找不到文章｜RIDER GARAGE｜SPEED RIDER";
}

export function initGarageDetail() {
  const root = query("#rider-garage");
  const articleDetail = query("#garageArticleDetail", root);
  const errorPanel = query("#garageArticleError", root);
  const articleView = query("#garageArticleView", root);
  if (!root || !articleDetail || !errorPanel || !articleView
    || !markInitialized(root, "garage-detail")) return false;

  const params = new URLSearchParams(window.location.search);
  if (!params.has("article")) return false;

  const articleId = params.get("article")?.trim() || "";
  const issues = validateGarageArticles();
  const article = issues.length === 0 ? getGarageArticle(articleId) : null;
  if (!article) {
    showArticleError(root, articleDetail, errorPanel, articleView);
    if (issues.length > 0) console.error("RIDER GARAGE 文章資料驗證失敗。", issues);
    return true;
  }

  const category = getCategory(article.category);
  const title = query("#garageDetailTitle", root);
  const subtitle = query("#garageDetailSubtitle", root);
  const categoryLabel = query("#garageDetailCategory", root);
  const cover = query("#garageDetailCover", root);
  const author = query("#garageDetailAuthor", root);
  const published = query("#garageDetailPublished", root);
  const updated = query("#garageDetailUpdated", root);
  const readingTime = query("#garageDetailReadTime", root);
  const tags = query("#garageDetailTags", root);
  const content = query("#garageArticleContent", root);
  const toc = query("#garageArticleToc", root);
  const tocContainer = query("#garageArticleTocContainer", root);
  const related = query("#garageRelatedGrid", root);
  const copyButton = query("#garageCopyArticleUrl", root);
  const shareButton = query("#garageShareArticle", root);
  const shareFallback = query("#garageShareFallback", root);
  const shareStatus = query("#garageShareStatus", root);
  const readingStatus = query("#garageReadingStatus", root);

  if (!title || !subtitle || !categoryLabel || !cover || !author || !published
    || !updated || !readingTime || !tags || !content || !toc || !tocContainer
    || !related || !copyButton || !shareButton || !shareFallback || !shareStatus
    || !readingStatus) return false;

  root.classList.add("article-view");
  root.classList.remove("article-error");
  articleDetail.hidden = false;
  errorPanel.hidden = true;
  articleView.hidden = false;

  title.textContent = article.title;
  subtitle.textContent = article.subtitle;
  categoryLabel.textContent = `${category?.english || "RIDER GARAGE"}｜${category?.name || "騎士知識"}`;
  setImageWithFallback(cover, article.coverImage, `${article.title}文章封面示意圖`, placeholderImage);
  cover.loading = "eager";
  cover.decoding = "async";
  author.textContent = article.author;
  published.dateTime = article.publishDate;
  published.textContent = formatArticleDate(article.publishDate);
  updated.dateTime = article.updatedDate;
  updated.textContent = formatArticleDate(article.updatedDate);
  readingTime.textContent = `約 ${article.readTime} 分鐘`;
  renderTags(article, tags);

  const headings = renderArticleBody(article, content, toc);
  tocContainer.hidden = headings.length === 0;
  observeArticleSections(headings, toc);
  renderRelatedArticles(article, related);
  setArticleMetadata(article);

  const fontButtons = {
    smaller: query("#garageTextSmaller", root),
    reset: query("#garageTextReset", root),
    larger: query("#garageTextLarger", root),
  };
  let fontLevel = 1;
  const updateFontSize = (announce = true) => {
    content.classList.remove(...fontLevels);
    content.classList.add(fontLevels[fontLevel]);
    fontButtons.smaller.disabled = fontLevel === 0;
    fontButtons.larger.disabled = fontLevel === fontLevels.length - 1;
    if (announce) {
      readingStatus.textContent = `文章字體：${fontLevel === 0 ? "較小" : fontLevel === 1 ? "預設" : "較大"}。`;
    }
  };

  if (fontButtons.smaller && fontButtons.reset && fontButtons.larger) {
    listenOnce(fontButtons.smaller, "click", "garage-font-smaller", () => {
      fontLevel = Math.max(0, fontLevel - 1);
      updateFontSize();
    });
    listenOnce(fontButtons.reset, "click", "garage-font-reset", () => {
      fontLevel = 1;
      updateFontSize();
    });
    listenOnce(fontButtons.larger, "click", "garage-font-larger", () => {
      fontLevel = Math.min(fontLevels.length - 1, fontLevel + 1);
      updateFontSize();
    });
    updateFontSize(false);
  }

  listenOnce(copyButton, "click", "garage-copy-url", () => {
    copyArticleUrl(shareFallback, shareStatus);
  });
  listenOnce(shareButton, "click", "garage-share-url", () => {
    shareArticle(article, shareFallback, shareStatus);
  });
  return true;
}


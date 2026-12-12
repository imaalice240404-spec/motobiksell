import {
  GARAGE_ARTICLES,
  GARAGE_CATEGORIES,
  validateGarageArticles,
} from "./garage-data.js";
import {
  listenOnce,
  markInitialized,
  query,
  queryAll,
  setImageWithFallback,
} from "./utils.js";

const placeholderImage = "images/knowledge/knowledge-placeholder.svg";

function getCategory(categoryId) {
  return GARAGE_CATEGORIES.find((category) => category.id === categoryId);
}

function getArticleUrl(article) {
  return `about.html?article=${encodeURIComponent(article.id)}#rider-garage`;
}

function formatArticleDate(date) {
  return new Intl.DateTimeFormat("zh-Hant-TW", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function createArticleCard(article) {
  const category = getCategory(article.category);
  const card = document.createElement("article");
  card.className = "knowledge-card garage-article-card";

  const imageLink = document.createElement("a");
  imageLink.className = "garage-card-image";
  imageLink.href = getArticleUrl(article);
  imageLink.setAttribute("aria-label", `閱讀文章：${article.title}`);
  const image = document.createElement("img");
  setImageWithFallback(
    image,
    article.coverImage,
    `${article.title}文章封面示意圖`,
    placeholderImage,
  );
  image.loading = "lazy";
  image.decoding = "async";
  imageLink.append(image);

  const categoryLabel = document.createElement("p");
  categoryLabel.className = "garage-card-category";
  categoryLabel.textContent = category?.name || "騎士知識";

  const heading = document.createElement("h4");
  const titleLink = document.createElement("a");
  titleLink.href = getArticleUrl(article);
  titleLink.textContent = article.title;
  heading.append(titleLink);

  const excerpt = document.createElement("p");
  excerpt.className = "garage-card-excerpt";
  excerpt.textContent = article.excerpt;

  const tags = document.createElement("ul");
  tags.className = "garage-card-tags";
  tags.setAttribute("aria-label", "文章標籤");
  article.tags.forEach((tag) => {
    const item = document.createElement("li");
    item.textContent = tag;
    tags.append(item);
  });

  const metadata = document.createElement("p");
  metadata.className = "garage-card-meta";
  const date = document.createElement("time");
  date.dateTime = article.publishDate;
  date.textContent = formatArticleDate(article.publishDate);
  const readingTime = document.createElement("span");
  readingTime.textContent = `約 ${article.readTime} 分鐘`;
  metadata.append(date, document.createTextNode(" ・ "), readingTime);

  const readLink = document.createElement("a");
  readLink.className = "button button-secondary garage-read-link";
  readLink.href = getArticleUrl(article);
  readLink.textContent = "閱讀文章";

  card.append(imageLink, categoryLabel, heading, excerpt, tags, metadata, readLink);
  return card;
}

function getArticleSearchText(article) {
  const content = article.content.flatMap((block) => {
    if (!block || typeof block !== "object") return [];
    return [
      block.title,
      block.text,
      ...(Array.isArray(block.items) ? block.items : []),
    ].filter((value) => typeof value === "string");
  }).join(" ");

  return [
    article.title,
    article.subtitle,
    article.excerpt,
    article.category,
    getCategory(article.category)?.name,
    getCategory(article.category)?.english,
    ...article.tags,
    content,
  ].join(" ").toLocaleLowerCase();
}

function compareOptional(firstValue, secondValue, compare, direction = 1) {
  const firstMissing = firstValue === null;
  const secondMissing = secondValue === null;
  if (firstMissing || secondMissing) {
    if (firstMissing === secondMissing) return 0;
    return firstMissing ? 1 : -1;
  }
  return compare(firstValue, secondValue) * direction;
}

const titleCollator = new Intl.Collator("zh-Hant", {
  numeric: true,
  sensitivity: "base",
});

export function sortGarageArticles(articles, sortOrder) {
  return articles
    .map((article, index) => ({ article, index }))
    .sort((first, second) => {
      if (sortOrder === "oldest") {
        const firstDate = typeof first.article.publishDate === "string"
          ? first.article.publishDate
          : null;
        const secondDate = typeof second.article.publishDate === "string"
          ? second.article.publishDate
          : null;
        return compareOptional(
          firstDate,
          secondDate,
          (firstValue, secondValue) => firstValue.localeCompare(secondValue),
        )
          || first.index - second.index;
      }
      if (sortOrder === "read-time") {
        const firstReadTime = Number.isFinite(first.article.readTime)
          ? first.article.readTime
          : null;
        const secondReadTime = Number.isFinite(second.article.readTime)
          ? second.article.readTime
          : null;
        return compareOptional(
          firstReadTime,
          secondReadTime,
          (firstValue, secondValue) => firstValue - secondValue,
        ) || first.index - second.index;
      }
      if (sortOrder === "title") {
        const firstTitle = typeof first.article.title === "string"
          ? first.article.title
          : null;
        const secondTitle = typeof second.article.title === "string"
          ? second.article.title
          : null;
        return compareOptional(
          firstTitle,
          secondTitle,
          (firstValue, secondValue) => titleCollator.compare(firstValue, secondValue),
        )
          || first.index - second.index;
      }
      const firstDate = typeof first.article.publishDate === "string"
        ? first.article.publishDate
        : null;
      const secondDate = typeof second.article.publishDate === "string"
        ? second.article.publishDate
        : null;
      return compareOptional(
        firstDate,
        secondDate,
        (firstValue, secondValue) => firstValue.localeCompare(secondValue),
        -1,
      )
        || first.index - second.index;
    })
    .map(({ article }) => article);
}

function setPressed(button, isPressed) {
  button.setAttribute("aria-pressed", String(isPressed));
  button.classList.toggle("is-selected", isPressed);
}

function renderFeaturedArticles(root) {
  const container = query("#garageFeaturedGrid", root);
  if (!container) return;

  const selected = sortGarageArticles(
    GARAGE_ARTICLES.filter((article) => article.featured),
    "newest",
  ).slice(0, 3);
  const missing = 3 - selected.length;
  if (missing > 0) {
    sortGarageArticles(GARAGE_ARTICLES, "newest").forEach((article) => {
      if (selected.length >= 3 || selected.includes(article)) return;
      selected.push(article);
    });
  }
  container.replaceChildren(...selected.map(createArticleCard));
}

function renderLatestArticles(root) {
  const container = query("#garageLatestGrid", root);
  if (!container) return;
  const latest = sortGarageArticles(GARAGE_ARTICLES, "newest").slice(0, 5);
  container.replaceChildren(...latest.map(createArticleCard));
}

function renderCategoryCards(root) {
  const container = query("#garageCategoryGrid", root);
  const filters = query("#garageCategoryFilters", root);
  if (!container || !filters) return;

  const counts = new Map(GARAGE_CATEGORIES.map((category) => [category.id, 0]));
  GARAGE_ARTICLES.forEach((article) => {
    counts.set(article.category, (counts.get(article.category) || 0) + 1);
  });

  const cards = GARAGE_CATEGORIES.map((category) => {
    const card = document.createElement("article");
    card.className = "knowledge-category garage-category-card";
    const english = document.createElement("p");
    english.className = "garage-category-english";
    english.textContent = category.english;
    const heading = document.createElement("h4");
    heading.textContent = category.name;
    const description = document.createElement("p");
    description.textContent = category.description;
    const count = document.createElement("p");
    count.className = "garage-category-count";
    count.textContent = `${counts.get(category.id) || 0} 篇文章`;
    const button = document.createElement("button");
    button.className = "button button-secondary";
    button.type = "button";
    button.dataset.category = category.id;
    button.setAttribute("aria-pressed", "false");
    button.textContent = "瀏覽此分類";
    card.append(english, heading, description, count, button);
    return card;
  });
  container.replaceChildren(...cards);

  const allButton = document.createElement("button");
  allButton.className = "garage-filter-button is-selected";
  allButton.type = "button";
  allButton.dataset.category = "all";
  allButton.setAttribute("aria-pressed", "true");
  allButton.textContent = `全部文章 ${GARAGE_ARTICLES.length}`;
  const categoryButtons = GARAGE_CATEGORIES.map((category) => {
    const button = document.createElement("button");
    button.className = "garage-filter-button";
    button.type = "button";
    button.dataset.category = category.id;
    button.setAttribute("aria-pressed", "false");
    button.textContent = `${category.name} ${counts.get(category.id) || 0}`;
    return button;
  });
  filters.replaceChildren(allButton, ...categoryButtons);
}

function renderTagFilters(root, selectedTags) {
  const container = query("#garageTagFilters", root);
  if (!container) return;
  const tags = [...new Set(GARAGE_ARTICLES.flatMap((article) => article.tags))]
    .sort((first, second) => first.localeCompare(second, "zh-Hant"));
  const buttons = tags.map((tag) => {
    const button = document.createElement("button");
    button.className = "garage-filter-button garage-tag-button";
    button.type = "button";
    button.dataset.tag = tag;
    button.setAttribute("aria-pressed", String(selectedTags.has(tag)));
    if (selectedTags.has(tag)) button.classList.add("is-selected");
    button.textContent = tag;
    return button;
  });
  container.replaceChildren(...buttons);
}

export function initGarage() {
  const root = query("#rider-garage");
  if (!root || !query("#garageArticleGrid", root)
    || !markInitialized(root, "garage-index")) return false;

  const issues = validateGarageArticles();
  const status = query("#garageResultsStatus", root);
  if (issues.length > 0) {
    if (status) {
      status.textContent = "文章資料目前無法載入，請稍後再試。";
      status.setAttribute("role", "alert");
    }
    console.error("RIDER GARAGE 文章資料驗證失敗。", issues);
    return false;
  }

  const searchForm = query("#garageSearchForm", root);
  const searchInput = query("#garageSearchInput", root);
  const clearButton = query("#garageClearSearch", root);
  const categoryFilters = query("#garageCategoryFilters", root);
  const categoryCards = query("#garageCategoryGrid", root);
  const tagFilters = query("#garageTagFilters", root);
  const sortSelect = query("#garageSort", root);
  const articleGrid = query("#garageArticleGrid", root);
  const emptyState = query("#garageEmptyState", root);
  if (!searchForm || !searchInput || !clearButton || !categoryFilters
    || !categoryCards || !tagFilters || !sortSelect || !articleGrid || !emptyState) {
    return false;
  }

  const selectedTags = new Set();
  let selectedCategory = "all";
  renderFeaturedArticles(root);
  renderLatestArticles(root);
  renderCategoryCards(root);
  renderTagFilters(root, selectedTags);

  const updateResults = () => {
    const term = searchInput.value.trim().toLocaleLowerCase();
    const matching = GARAGE_ARTICLES.filter((article) => {
      if (selectedCategory !== "all" && article.category !== selectedCategory) return false;
      if (selectedTags.size > 0 && !article.tags.some((tag) => selectedTags.has(tag))) return false;
      return !term || getArticleSearchText(article).includes(term);
    });
    const sorted = sortGarageArticles(matching, sortSelect.value);
    articleGrid.replaceChildren(...sorted.map(createArticleCard));
    emptyState.hidden = sorted.length !== 0;
    status.textContent = `找到 ${sorted.length} 篇文章。${selectedTags.size > 1 ? "多個標籤採符合任一標籤（OR）篩選。" : ""}`;
    clearButton.disabled = searchInput.value.length === 0;
  };

  const selectCategory = (categoryId) => {
    if (categoryId !== "all" && !GARAGE_CATEGORIES.some((category) => category.id === categoryId)) return;
    selectedCategory = categoryId;
    queryAll("button[data-category]", categoryFilters).forEach((button) => {
      setPressed(button, button.dataset.category === selectedCategory);
    });
    queryAll("button[data-category]", categoryCards).forEach((button) => {
      setPressed(button, button.dataset.category === selectedCategory);
    });
    updateResults();
  };

  listenOnce(searchForm, "submit", "garage-search-submit", (event) => {
    event.preventDefault();
    updateResults();
  });
  listenOnce(searchInput, "input", "garage-search-input", updateResults);
  listenOnce(clearButton, "click", "garage-search-clear", () => {
    searchInput.value = "";
    updateResults();
    searchInput.focus();
  });
  listenOnce(categoryFilters, "click", "garage-category-filter", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-category]");
    if (button) selectCategory(button.dataset.category);
  });
  listenOnce(categoryCards, "click", "garage-category-card", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    selectCategory(button.dataset.category);
    query("#garageArticleSearchTitle", root)?.scrollIntoView({ behavior: "smooth", block: "start" });
    searchInput.focus({ preventScroll: true });
  });
  listenOnce(tagFilters, "click", "garage-tag-filter", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-tag]");
    if (!button) return;
    if (selectedTags.has(button.dataset.tag)) selectedTags.delete(button.dataset.tag);
    else selectedTags.add(button.dataset.tag);
    renderTagFilters(root, selectedTags);
    updateResults();
  });
  listenOnce(sortSelect, "change", "garage-sort", updateResults);

  updateResults();
  return true;
}

export { createArticleCard, formatArticleDate, getArticleUrl };

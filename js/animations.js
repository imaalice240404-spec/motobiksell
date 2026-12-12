import {
  clamp,
  createRafThrottle,
  formatNumber,
  listenOnce,
  markInitialized,
  prefersReducedMotion,
  query,
  queryAll,
} from "./utils.js";

const motionPreference = typeof window.matchMedia === "function"
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : null;
const revealElements = new WeakSet();
const observedCounterElements = new WeakSet();
const completedCounters = new WeakSet();
const pendingCounters = new Set();
const activeCounters = new Set();
const pendingRevealElements = new Set();
let revealObserver = null;
let counterObserver = null;

function supportsIntersectionObserver() {
  return typeof window.IntersectionObserver === "function";
}

function updateReadingProgress(progressElement) {
  const documentElement = document.documentElement;
  const totalScroll = Math.max(0, documentElement.scrollHeight - window.innerHeight);
  const scrollTop = Math.max(0, window.scrollY || documentElement.scrollTop);
  const progress = totalScroll === 0 ? 1 : clamp(scrollTop / totalScroll, 0, 1);

  progressElement.style.transform = `scaleX(${progress})`;
}

export function initReadingProgress() {
  const progressElement = query("#readingProgress");
  if (!progressElement || !markInitialized(progressElement, "reading-progress")) return false;

  const scheduleUpdate = createRafThrottle(() => updateReadingProgress(progressElement));
  listenOnce(window, "scroll", "reading-progress", scheduleUpdate, { passive: true });
  listenOnce(window, "resize", "reading-progress", scheduleUpdate, { passive: true });
  listenOnce(window, "load", "reading-progress", scheduleUpdate, { once: true });
  listenOnce(document, "visibilitychange", "reading-progress", () => {
    if (!document.hidden) scheduleUpdate();
  });

  if (typeof window.ResizeObserver === "function") {
    const sizeObserver = new window.ResizeObserver(scheduleUpdate);
    sizeObserver.observe(document.documentElement);
  }

  scheduleUpdate();
  return true;
}

export function initHeroAnimations() {
  const hero = query(".hero");
  if (!hero || !document.querySelector(".hero-content h1")) return false;
  if (!markInitialized(hero, "hero-animation")) return false;
  if (prefersReducedMotion()) return true;

  window.requestAnimationFrame(() => {
    if (hero.isConnected) hero.classList.add("is-animating");
  });
  return true;
}

function markRevealVisible(element) {
  element.classList.add("is-visible");
  if (!pendingRevealElements.has(element) || !revealObserver) return;

  revealObserver.unobserve(element);
  pendingRevealElements.delete(element);
  if (pendingRevealElements.size === 0) {
    revealObserver.disconnect();
    revealObserver = null;
  }
}

function getRevealCandidates(root) {
  const selector = [
    "main > section:not(.hero)",
    ".motorcycle-catalog .motorcycle-card",
    ".knowledge-category",
    ".store-list article",
    ".latest-events article",
  ].join(",");
  const candidates = queryAll(selector, root);

  if (root instanceof Element && root.matches(selector)) candidates.unshift(root);
  return candidates;
}

export function refreshScrollAnimations(root = document) {
  const candidates = getRevealCandidates(root);
  if (candidates.length === 0) return 0;

  if (prefersReducedMotion() || !supportsIntersectionObserver()) {
    candidates.forEach((element) => {
      element.classList.add("reveal", "is-visible");
      revealElements.add(element);
    });
    return candidates.length;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || document.hidden) {
          markRevealVisible(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
  }

  const hashTarget = window.location.hash
    ? document.getElementById(window.location.hash.slice(1))
    : null;
  let staggerIndex = 0;

  candidates.forEach((element) => {
    if (element.hidden || revealElements.has(element) || element.classList.contains("is-visible")) return;

    const isCard = element.matches(
      ".motorcycle-catalog .motorcycle-card, .knowledge-category, .store-list article, .latest-events article",
    );
    element.classList.add(isCard ? "reveal-up" : "reveal");
    revealElements.add(element);

    if (element.matches(".motorcycle-catalog .motorcycle-card")) {
      const delay = Math.min(staggerIndex, 8) * 70;
      element.style.setProperty("--reveal-delay", `${delay}ms`);
      staggerIndex += 1;
    }

    listenOnce(element, "focusin", "reveal-on-focus", () => markRevealVisible(element));

    const rect = element.getBoundingClientRect();
    const isInitiallyVisible = rect.top < window.innerHeight && rect.bottom > 0;
    const containsAnchorTarget = hashTarget && (element === hashTarget || element.contains(hashTarget));
    if (isInitiallyVisible || containsAnchorTarget) {
      element.classList.add("is-visible");
      return;
    }

    pendingRevealElements.add(element);
    revealObserver.observe(element);
  });

  if (pendingRevealElements.size === 0 && revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  return candidates.length;
}

export function initScrollAnimations() {
  return refreshScrollAnimations(document);
}

function getCounterSettings(element) {
  const rawTarget = element.dataset.count;
  const target = Number(rawTarget);
  if (!rawTarget || !Number.isFinite(target)) return null;

  const decimalPart = rawTarget.split(".")[1] || "";
  const requestedDecimals = Number(element.dataset.decimals);
  const decimals = element.dataset.decimals === undefined
    ? decimalPart.length
    : Number.isInteger(requestedDecimals) && requestedDecimals >= 0
      ? clamp(requestedDecimals, 0, 8)
      : decimalPart.length;
  const rawDuration = Number(element.dataset.duration);
  const duration = Number.isFinite(rawDuration) && rawDuration > 0
    ? clamp(rawDuration, 250, 6000)
    : 1400;

  return {
    target,
    decimals,
    duration,
    prefix: element.dataset.prefix || "",
    suffix: element.dataset.suffix || "",
  };
}

function renderCounter(element, settings, value) {
  element.textContent = `${settings.prefix}${formatNumber(value, settings.decimals)}${settings.suffix}`;
}

function showCounterFinal(element) {
  const settings = getCounterSettings(element);
  if (!settings) return false;

  renderCounter(element, settings, settings.target);
  completedCounters.add(element);
  return true;
}

function startCounter(element) {
  const settings = getCounterSettings(element);
  if (!settings || completedCounters.has(element)) return;

  let startTime = null;
  const animation = {
    frameId: 0,
    finish() {
      window.cancelAnimationFrame(animation.frameId);
      renderCounter(element, settings, settings.target);
      activeCounters.delete(animation);
      completedCounters.add(element);
    },
  };

  const tick = (timestamp) => {
    if (startTime === null) startTime = timestamp;

    const elapsed = timestamp - startTime;
    const progress = clamp(elapsed / settings.duration, 0, 1);
    const easedProgress = 1 - ((1 - progress) ** 3);
    renderCounter(element, settings, settings.target * easedProgress);

    if (progress >= 1) {
      animation.finish();
      return;
    }

    animation.frameId = window.requestAnimationFrame(tick);
  };

  renderCounter(element, settings, 0);
  activeCounters.add(animation);
  animation.frameId = window.requestAnimationFrame(tick);
}

function finishAllCounters() {
  activeCounters.forEach((animation) => animation.finish());

  if (counterObserver) {
    counterObserver.disconnect();
    counterObserver = null;
  }

  pendingCounters.forEach(showCounterFinal);
  pendingCounters.clear();
}

export function initCounterAnimations(root = document) {
  const counters = queryAll(".counter[data-count]", root);
  if (counters.length === 0) return 0;

  if (prefersReducedMotion() || !supportsIntersectionObserver()) {
    counters.forEach(showCounterFinal);
    return counters.length;
  }

  if (!counterObserver) {
    counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && !document.hidden) return;

        const element = entry.target;
        pendingCounters.delete(element);
        counterObserver?.unobserve(element);
        startCounter(element);
      });

      if (pendingCounters.size === 0 && counterObserver) {
        counterObserver.disconnect();
        counterObserver = null;
      }
    }, { threshold: 0.25 });
  }

  counters.forEach((element) => {
    if (observedCounterElements.has(element) || completedCounters.has(element)) return;
    if (!getCounterSettings(element)) return;

    observedCounterElements.add(element);
    pendingCounters.add(element);
    counterObserver.observe(element);
  });

  return counters.length;
}

function handleMotionPreferenceChange(event) {
  if (event.matches) {
    finishAllCounters();
    revealObserver?.disconnect();
    revealObserver = null;
    pendingRevealElements.clear();
    queryAll(".reveal, .reveal-up, .reveal-left, .reveal-right").forEach((element) => {
      element.classList.add("is-visible");
    });
    return;
  }

  refreshScrollAnimations();
  initCounterAnimations();
}

if (motionPreference) {
  listenOnce(motionPreference, "change", "motion-preference", handleMotionPreferenceChange);
  listenOnce(document, "visibilitychange", "counter-visibility", () => {
    if (document.hidden) finishAllCounters();
  });
}

const knowledgeChapterIds = [
  "garageFeaturedTitle",
  "knowledgeCategoriesTitle",
  "garageArticleSearchTitle",
  "garageLatestTitle",
  "garageStructureTitle",
  "modificationTitle",
  "mechanicalPrinciplesTitle",
  "transmissionComparisonTitle",
  "partsComparisonTitle",
  "knowledgeQuiz",
];

export function initKnowledgeNavigation() {
  const garage = query("#rider-garage");
  const knowledgeContent = query("#knowledgeContent", garage);
  if (!garage || !knowledgeContent || !markInitialized(garage, "knowledge-navigation")) {
    return false;
  }

  const chapters = knowledgeChapterIds
    .map((id) => document.getElementById(id))
    .filter((element) => element && garage.contains(element));
  if (chapters.length === 0) return false;

  const navigation = document.createElement("nav");
  navigation.className = "knowledge-navigation";
  navigation.setAttribute("aria-label", "RIDER GARAGE 章節導覽");
  const list = document.createElement("ul");

  chapters.forEach((chapter) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const chapterHeading = chapter.id === "knowledgeQuiz"
      ? query("legend", chapter)
      : chapter;

    link.href = `#${chapter.id}`;
    link.textContent = chapterHeading?.textContent.trim() || "知識章節";
    item.append(link);
    list.append(item);
  });

  navigation.append(list);
  const navigationParent = knowledgeContent.parentElement;
  if (!navigationParent) return false;
  navigationParent.insertBefore(navigation, knowledgeContent);

  const links = queryAll("a[href^='#']", navigation);
  const activateChapter = (id) => {
    links.forEach((link) => {
      if (link.hash === `#${id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  listenOnce(navigation, "click", "knowledge-chapter-link", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href^='#']");
    if (link) activateChapter(link.hash.slice(1));
  });

  const initialChapter = chapters.find((chapter) => chapter.id === window.location.hash.slice(1));
  activateChapter(initialChapter?.id || chapters[0].id);

  if (supportsIntersectionObserver()) {
    const visibleChapters = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleChapters.add(entry.target);
        else visibleChapters.delete(entry.target);
      });

      const nearest = Array.from(visibleChapters).sort((first, second) => {
        const referenceLine = window.innerHeight * 0.22;
        return Math.abs(first.getBoundingClientRect().top - referenceLine)
          - Math.abs(second.getBoundingClientRect().top - referenceLine);
      })[0];

      if (nearest) activateChapter(nearest.id);
    }, { rootMargin: "-18% 0px -65% 0px", threshold: 0 });

    chapters.forEach((chapter) => observer.observe(chapter));
  }

  return true;
}

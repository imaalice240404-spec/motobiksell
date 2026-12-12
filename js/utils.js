const initializationRecords = new WeakMap();

export function query(selector, root = document) {
  if (!root || typeof root.querySelector !== "function") return null;
  return root.querySelector(selector);
}

export function queryAll(selector, root = document) {
  if (!root || typeof root.querySelectorAll !== "function") return [];
  return Array.from(root.querySelectorAll(selector));
}

export function markInitialized(target, feature) {
  if (!target || (typeof target !== "object" && typeof target !== "function")) return false;

  let features = initializationRecords.get(target);
  if (!features) {
    features = new Set();
    initializationRecords.set(target, features);
  }

  if (features.has(feature)) return false;
  features.add(feature);
  return true;
}

export function listenOnce(target, eventName, key, handler, options) {
  if (!target || typeof target.addEventListener !== "function" || typeof handler !== "function") {
    return false;
  }

  if (!markInitialized(target, `event:${eventName}:${key}`)) return false;
  target.addEventListener(eventName, handler, options);
  return true;
}

export function getPageInfo() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const file = segments.at(-1) || "index.html";
  const name = file.replace(/\.html?$/i, "").toLowerCase() || "index";

  return {
    file,
    name,
    pathname: window.location.pathname,
    isHome: name === "index",
  };
}

export function prefersReducedMotion() {
  return typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createRafThrottle(callback) {
  let frameId = 0;
  let latestArgs = [];

  const schedule = (...args) => {
    latestArgs = args;
    if (frameId) return;

    frameId = window.requestAnimationFrame(() => {
      frameId = 0;
      callback(...latestArgs);
    });
  };

  schedule.cancel = () => {
    if (!frameId) return;
    window.cancelAnimationFrame(frameId);
    frameId = 0;
  };

  return schedule;
}

export function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

export function formatNumber(value, decimalPlaces = 0) {
  if (!Number.isFinite(value)) return "";
  const digits = clamp(Math.trunc(decimalPlaces), 0, 8);

  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export async function copyTextToClipboard(text) {
  if (typeof text !== "string" || typeof navigator === "undefined" || !navigator.clipboard
    || typeof navigator.clipboard.writeText !== "function") {
    return false;
  }

  await navigator.clipboard.writeText(text);
  return true;
}

export function setImageWithFallback(imageElement, source, altText, fallbackSource) {
  if (!imageElement || !fallbackSource) return false;

  imageElement.alt = altText;
  imageElement.classList.remove("image-unavailable");
  imageElement.dataset.fallbackApplied = "";
  imageElement.onerror = () => {
    const fallbackPath = new URL(fallbackSource, document.baseURI).pathname;
    const currentPath = new URL(imageElement.src, document.baseURI).pathname;

    if (imageElement.dataset.fallbackApplied === "true" || currentPath === fallbackPath) {
      imageElement.removeAttribute("src");
      imageElement.alt = `${altText}（圖片無法載入）`;
      imageElement.classList.add("image-unavailable");
      imageElement.onerror = null;
      return;
    }

    imageElement.dataset.fallbackApplied = "true";
    imageElement.src = fallbackSource;
  };
  imageElement.src = source || fallbackSource;
  return true;
}

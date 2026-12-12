import { getMotorcycleById } from "./data.js";
import { listenOnce } from "./utils.js";

export const COMPARISON_CHANGED_EVENT = "speedrider:comparisonchange";
export const MAX_COMPARISON_MODELS = 3;

const storageKey = "speed-rider.comparison.v1";
let memoryIds = [];
let persistenceWarningShown = false;
let persistenceUnavailable = false;

function warnStorageUnavailable(error) {
  persistenceUnavailable = true;
  if (persistenceWarningShown) return;
  persistenceWarningShown = true;
  console.warn("SPEED RIDER 比較資料無法使用 localStorage，改以本頁暫存。", error);
}

function getStorage() {
  try {
    return window.localStorage;
  } catch (error) {
    warnStorageUnavailable(error);
    return null;
  }
}

function persistIds(ids) {
  memoryIds = [...ids];
  const storage = getStorage();
  if (!storage) {
    persistenceUnavailable = true;
    return false;
  }

  try {
    storage.setItem(storageKey, JSON.stringify(memoryIds));
    return true;
  } catch (error) {
    warnStorageUnavailable(error);
    return false;
  }
}

function broadcastChange(ids, persistent, message) {
  window.dispatchEvent(new CustomEvent(COMPARISON_CHANGED_EVENT, {
    detail: { ids: [...ids], persistent, message },
  }));
}

export function getComparisonState() {
  if (persistenceUnavailable) return { ids: [...memoryIds], persistent: false };

  const storage = getStorage();
  if (!storage) return { ids: [...memoryIds], persistent: false };

  let rawValue;
  try {
    rawValue = storage.getItem(storageKey);
  } catch (error) {
    warnStorageUnavailable(error);
    return { ids: [...memoryIds], persistent: false };
  }

  if (rawValue === null) {
    memoryIds = [];
    return { ids: [], persistent: true };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch (error) {
    console.warn("SPEED RIDER 比較清單格式損壞，已清除無效資料。", error);
    try {
      storage.removeItem(storageKey);
    } catch (storageError) {
      warnStorageUnavailable(storageError);
      return { ids: [...memoryIds], persistent: false };
    }
    memoryIds = [];
    return { ids: [], persistent: true };
  }

  if (!Array.isArray(parsed)) {
    console.warn("SPEED RIDER 比較清單不是有效陣列，已清除無效資料。");
    try {
      storage.removeItem(storageKey);
    } catch (error) {
      warnStorageUnavailable(error);
      return { ids: [...memoryIds], persistent: false };
    }
    memoryIds = [];
    return { ids: [], persistent: true };
  }

  const ids = [...new Set(parsed.filter((id) => typeof id === "string" && getMotorcycleById(id)))]
    .slice(0, MAX_COMPARISON_MODELS);
  memoryIds = ids;

  if (JSON.stringify(parsed) !== JSON.stringify(ids)) {
    try {
      storage.setItem(storageKey, JSON.stringify(ids));
    } catch (error) {
      warnStorageUnavailable(error);
      return { ids: [...ids], persistent: false };
    }
  }

  return { ids: [...ids], persistent: true };
}

export function addComparisonId(id) {
  if (typeof id !== "string" || !getMotorcycleById(id)) {
    return { status: "invalid", ...getComparisonState() };
  }

  const current = getComparisonState();
  if (current.ids.includes(id)) return { status: "duplicate", ...current };
  if (current.ids.length >= MAX_COMPARISON_MODELS) return { status: "limit", ...current };

  const ids = [...current.ids, id];
  const persistent = persistIds(ids);
  broadcastChange(ids, persistent, "added");
  return { status: "added", ids, persistent };
}

export function removeComparisonId(id) {
  const current = getComparisonState();
  if (!current.ids.includes(id)) return { status: "missing", ...current };

  const ids = current.ids.filter((currentId) => currentId !== id);
  const persistent = persistIds(ids);
  broadcastChange(ids, persistent, "removed");
  return { status: "removed", ids, persistent };
}

export function clearComparisonIds() {
  const persistent = persistIds([]);
  broadcastChange([], persistent, "cleared");
  return { status: "cleared", ids: [], persistent };
}

listenOnce(window, "storage", "comparison-storage-sync", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  const state = getComparisonState();
  broadcastChange(state.ids, state.persistent, "storage");
});

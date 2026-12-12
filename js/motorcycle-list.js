import {
  categoryLabels,
  formatPrice,
  MOTORCYCLE_IMAGE_FALLBACK,
  motorcycles,
  validateMotorcycleData,
} from "./data.js";
import {
  addComparisonId,
  COMPARISON_CHANGED_EVENT,
  getComparisonState,
  MAX_COMPARISON_MODELS,
} from "./comparison-store.js";
import { refreshScrollAnimations } from "./animations.js";
import {
  listenOnce,
  markInitialized,
  query,
  queryAll,
  setImageWithFallback,
} from "./utils.js";

const numberFormatter = new Intl.NumberFormat("zh-TW");

function createOption(value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  return option;
}

function initializeBrandOptions(select) {
  const selectedBrand = select.value;
  const brands = [...new Set(motorcycles.map((motorcycle) => motorcycle.brand))]
    .sort((first, second) => first.localeCompare(second, "zh-Hant"));
  const options = [createOption("", "所有品牌")];

  brands.forEach((brand) => options.push(createOption(brand, brand)));
  select.replaceChildren(...options);
  if (brands.includes(selectedBrand)) select.value = selectedBrand;
}

function initializeQueryFilters(form) {
  const params = new URLSearchParams(window.location.search);
  const keyword = query("#modelKeyword", form);
  const brand = query("#brandFilter", form);
  const price = query("#priceRange", form);
  const displacement = query("#displacementFilter", form);
  const sort = query("#sortOrder", form);

  if (keyword && params.has("q")) keyword.value = params.get("q");
  if (brand && params.has("brand")) brand.value = params.get("brand");
  if (price && params.has("price")) price.value = params.get("price");
  if (displacement && params.has("displacement")) displacement.value = params.get("displacement");
  if (sort && params.has("sort")) sort.value = params.get("sort");

  const categories = new Set(params.getAll("category"));
  queryAll('input[name="category"]', form).forEach((input) => {
    input.checked = categories.has(input.value);
  });
}

function getFilters(form) {
  const keyword = query("#modelKeyword", form)?.value.trim().toLocaleLowerCase() || "";
  const brand = query("#brandFilter", form)?.value || "";
  const categories = queryAll('input[name="category"]:checked', form).map((input) => input.value);
  const price = query("#priceRange", form)?.value || "";
  const displacement = query("#displacementFilter", form)?.value || "";
  const sort = query("#sortOrder", form)?.value || "recommended";

  return { keyword, brand, categories, price, displacement, sort };
}

function matchesPriceRange(price, range) {
  switch (range) {
    case "under-500000":
      return price < 500000;
    case "500000-1000000":
      return price >= 500000 && price < 1000000;
    case "1000000-1500000":
      return price >= 1000000 && price < 1500000;
    case "over-1500000":
      return price >= 1500000;
    default:
      return true;
  }
}

function matchesDisplacement(displacement, range) {
  switch (range) {
    case "under150":
      return displacement <= 150;
    case "151-250":
      return displacement >= 151 && displacement <= 250;
    case "over250":
      return displacement >= 251;
    default:
      return true;
  }
}

function filterMotorcycles(filters) {
  const filtered = motorcycles.filter((motorcycle) => {
    const searchableText = [
      motorcycle.brand,
      motorcycle.model,
      categoryLabels[motorcycle.category],
      motorcycle.category,
    ].join(" ").toLocaleLowerCase();

    return (!filters.keyword || searchableText.includes(filters.keyword))
      && (!filters.brand || motorcycle.brand === filters.brand)
      && (!filters.categories.length || filters.categories.includes(motorcycle.category))
      && matchesPriceRange(motorcycle.price, filters.price)
      && matchesDisplacement(motorcycle.displacement, filters.displacement);
  });

  const originalOrder = new Map(motorcycles.map((motorcycle, index) => [motorcycle.id, index]));
  const comparators = {
    "price-low": (first, second) => first.price - second.price,
    "price-high": (first, second) => second.price - first.price,
    "displacement-low": (first, second) => first.displacement - second.displacement,
    "displacement-high": (first, second) => second.displacement - first.displacement,
  };
  const compare = comparators[filters.sort];

  return compare
    ? [...filtered].sort((first, second) => compare(first, second)
      || originalOrder.get(first.id) - originalOrder.get(second.id))
    : filtered;
}

function createImage(motorcycle) {
  const image = document.createElement("img");
  const firstImage = motorcycle.images[0];
  setImageWithFallback(image, firstImage.src, firstImage.alt, MOTORCYCLE_IMAGE_FALLBACK);
  image.loading = "lazy";

  return image;
}

function createDetailLink(motorcycle, content, className = "") {
  const link = document.createElement("a");
  const url = new URL("motorcycle-detail.html", window.location.href);
  url.searchParams.set("id", motorcycle.id);
  link.href = `${url.pathname}${url.search}`;
  link.textContent = content;
  if (className) link.className = className;
  return link;
}

function createMotorcycleCard(motorcycle, selectedIds) {
  const card = document.createElement("article");
  card.className = "motorcycle-card";
  card.dataset.motorcycleId = motorcycle.id;

  const imageLink = createDetailLink(motorcycle, "");
  imageLink.setAttribute("aria-label", `查看${motorcycle.brand} ${motorcycle.model}詳細資訊`);
  imageLink.append(createImage(motorcycle));

  const brand = document.createElement("p");
  brand.className = "motorcycle-brand";
  brand.textContent = motorcycle.brand;

  const heading = document.createElement("h3");
  heading.append(createDetailLink(motorcycle, motorcycle.model));

  const category = document.createElement("p");
  category.textContent = `車型：${categoryLabels[motorcycle.category]}`;

  const displacement = document.createElement("p");
  displacement.textContent = `排氣量：${numberFormatter.format(motorcycle.displacement)} c.c.`;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${formatPrice(motorcycle.price)}（示範售價）`;

  const features = document.createElement("ul");
  features.className = "motorcycle-features";
  motorcycle.features.slice(0, 2).forEach((feature) => {
    const item = document.createElement("li");
    item.textContent = feature;
    features.append(item);
  });

  const actions = document.createElement("div");
  actions.className = "motorcycle-card-actions";
  actions.append(createDetailLink(motorcycle, "查看詳細資訊", "button button-secondary"));

  const compareButton = document.createElement("button");
  const selected = selectedIds.includes(motorcycle.id);
  compareButton.type = "button";
  compareButton.dataset.compareId = motorcycle.id;
  compareButton.setAttribute("aria-pressed", String(selected));
  compareButton.textContent = selected ? "已加入比較" : "加入比較";
  compareButton.disabled = !selected && selectedIds.length >= MAX_COMPARISON_MODELS;
  if (compareButton.disabled) compareButton.title = "比較清單已達 3 款上限，請先移除一款";
  actions.append(compareButton);

  card.append(imageLink, brand, heading, category, displacement, price, features, actions);
  return card;
}

function describeComparisonAction(result) {
  const baseMessage = {
    added: "已加入比較清單。",
    duplicate: "這款車已在比較清單中。",
    limit: `比較清單最多只能選擇 ${MAX_COMPARISON_MODELS} 款，請先移除一款。`,
    invalid: "無法加入比較：找不到這款車的資料。",
  }[result.status] || "比較清單未變更。";
  const persistenceMessage = result.persistent
    ? ""
    : " 比較資料僅暫存在本頁，切換頁面後不會保留。";

  return `${baseMessage}${persistenceMessage}`;
}

export function initMotorcycleList() {
  const form = query("#motorcycleSearch");
  const list = query(".motorcycle-list");
  if (!form || !list || !markInitialized(form, "motorcycle-list")) return false;

  const brand = query("#brandFilter", form);
  const status = query("#catalogStatus");
  const emptyState = query("#catalogEmpty");
  const actionStatus = query("#catalogActionStatus");
  const errorState = query("#catalogError");
  const keyword = query("#modelKeyword", form);
  const clearKeyword = query("#clearKeyword", form);
  const clearFilters = query("#clearFilters", form);

  if (!status || !emptyState || !actionStatus || !errorState || !keyword || !brand) return false;

  initializeBrandOptions(brand);
  initializeQueryFilters(form);

  const dataErrors = validateMotorcycleData();
  if (dataErrors.length > 0) {
    console.error("車款資料驗證失敗：", dataErrors);
    list.replaceChildren();
    status.textContent = "車款資料目前無法載入，請稍後再試。";
    status.setAttribute("role", "alert");
    emptyState.hidden = true;
    errorState.hidden = false;
    return false;
  }

  const render = () => {
    const filters = getFilters(form);
    const results = filterMotorcycles(filters);
    const selectedIds = getComparisonState().ids;

    list.replaceChildren(...results.map((motorcycle) => createMotorcycleCard(motorcycle, selectedIds)));
    status.removeAttribute("role");
    status.textContent = `目前顯示 ${results.length} / ${motorcycles.length} 款車款。`;
    emptyState.hidden = results.length !== 0;
    errorState.hidden = true;
    refreshScrollAnimations(list);
  };

  const renderAndClearAction = () => {
    actionStatus.textContent = "";
    render();
  };

  listenOnce(form, "input", "motorcycle-list-filter", renderAndClearAction);
  listenOnce(form, "change", "motorcycle-list-filter", renderAndClearAction);
  listenOnce(form, "submit", "motorcycle-list-submit", (event) => {
    event.preventDefault();
    render();
  });

  listenOnce(clearKeyword, "click", "motorcycle-search-clear", () => {
    keyword.value = "";
    keyword.focus();
    renderAndClearAction();
  });

  listenOnce(clearFilters, "click", "motorcycle-filters-clear", () => {
    form.reset();
    queryAll('input[name="category"]', form).forEach((input) => {
      input.checked = false;
    });
    const price = query("#priceRange", form);
    const displacement = query("#displacementFilter", form);
    const sort = query("#sortOrder", form);
    if (price) price.value = "";
    if (displacement) displacement.value = "";
    if (sort) sort.value = "recommended";
    actionStatus.textContent = "已清除所有搜尋與篩選條件。";
    render();
  });

  listenOnce(list, "click", "motorcycle-card-compare", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-compare-id]");
    if (!button || button.disabled) return;

    const result = addComparisonId(button.dataset.compareId);
    actionStatus.textContent = describeComparisonAction(result);
    render();
  });

  listenOnce(window, COMPARISON_CHANGED_EVENT, "motorcycle-list-comparison-sync", render);

  render();
  return true;
}

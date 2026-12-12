import {
  categoryLabels,
  formatPrice,
  getMotorcycleById,
  MOTORCYCLE_IMAGE_FALLBACK,
  motorcycles,
} from "./data.js";
import {
  addComparisonId,
  clearComparisonIds,
  COMPARISON_CHANGED_EVENT,
  getComparisonState,
  MAX_COMPARISON_MODELS,
  removeComparisonId,
} from "./comparison-store.js";
import {
  listenOnce,
  markInitialized,
  query,
  setImageWithFallback,
} from "./utils.js";

const numberFormatter = new Intl.NumberFormat("zh-TW");

const comparisonRows = [
  { label: "品牌", value: (motorcycle) => motorcycle.brand },
  { label: "車款", value: (motorcycle) => motorcycle.model },
  { label: "車型分類", value: (motorcycle) => categoryLabels[motorcycle.category] },
  { label: "售價", key: "price", better: "lower", value: (motorcycle) => formatPrice(motorcycle.price) },
  {
    label: "排氣量",
    key: "displacement",
    value: (motorcycle) => `${numberFormatter.format(motorcycle.displacement)} c.c.`,
  },
  {
    label: "最大馬力",
    key: "horsepower",
    better: "higher",
    value: (motorcycle) => `${motorcycle.horsepower} hp`,
  },
  {
    label: "最大扭力",
    key: "torque",
    better: "higher",
    value: (motorcycle) => `${motorcycle.torque} Nm`,
  },
  {
    label: "車重",
    key: "weight",
    better: "lower",
    value: (motorcycle) => `${numberFormatter.format(motorcycle.weight)} kg`,
  },
  {
    label: "座高",
    key: "seatHeight",
    better: "lower",
    value: (motorcycle) => `${numberFormatter.format(motorcycle.seatHeight)} mm`,
  },
  { label: "引擎形式", value: (motorcycle) => motorcycle.engine },
  { label: "傳動方式", value: (motorcycle) => motorcycle.transmission },
  { label: "煞車系統", value: (motorcycle) => motorcycle.braking },
  { label: "ABS", value: (motorcycle) => motorcycle.abs ? "有" : "無" },
];

function createTableHeader(motorcyclesInComparison) {
  const row = document.createElement("tr");
  const rowHeading = document.createElement("th");
  rowHeading.scope = "col";
  rowHeading.textContent = "比較項目";
  row.append(rowHeading);

  motorcyclesInComparison.forEach((motorcycle) => {
    const heading = document.createElement("th");
    const image = document.createElement("img");
    const name = document.createElement("span");
    const removeButton = document.createElement("button");

    heading.scope = "col";
    const firstImage = motorcycle.images[0];
    setImageWithFallback(
      image,
      firstImage?.src,
      firstImage?.alt || `${motorcycle.model} 車款圖片佔位`,
      MOTORCYCLE_IMAGE_FALLBACK,
    );
    image.loading = "lazy";
    name.textContent = `${motorcycle.brand} ${motorcycle.model}`;
    removeButton.type = "button";
    removeButton.dataset.removeComparison = motorcycle.id;
    removeButton.setAttribute("aria-label", `從比較清單移除 ${motorcycle.model}`);
    removeButton.textContent = "移除車款";
    heading.append(image, name, removeButton);
    row.append(heading);
  });

  return row;
}

function getBestIndices(models, row) {
  if (!row.key || !row.better || models.length < 2) return new Set();
  const values = models.map((motorcycle) => motorcycle[row.key]);
  if (new Set(values).size < 2) return new Set();

  const best = row.better === "lower" ? Math.min(...values) : Math.max(...values);
  return new Set(values.flatMap((value, index) => (value === best ? [index] : [])));
}

function createComparisonTable(models) {
  const table = document.createElement("table");
  const caption = document.createElement("caption");
  const head = document.createElement("thead");
  const body = document.createElement("tbody");

  caption.textContent = "車款規格比較（價格與規格皆為示範資料）";
  head.append(createTableHeader(models));

  comparisonRows.forEach((row) => {
    const tableRow = document.createElement("tr");
    const rowHeading = document.createElement("th");
    const bestIndices = getBestIndices(models, row);
    rowHeading.scope = "row";
    rowHeading.textContent = row.label;
    tableRow.append(rowHeading);

    models.forEach((motorcycle, index) => {
      const cell = document.createElement("td");
      cell.textContent = row.value(motorcycle);

      if (bestIndices.has(index)) {
        const advantage = document.createElement("span");
        advantage.className = "comparison-advantage";
        advantage.textContent = row.better === "lower"
          ? `較低${row.label}`
          : `較高${row.label}`;
        cell.classList.add("is-comparison-best");
        cell.append(advantage);
      }

      tableRow.append(cell);
    });

    body.append(tableRow);
  });

  table.append(caption, head, body);
  return table;
}

function createSelectedCard(motorcycle) {
  const card = document.createElement("article");
  const image = document.createElement("img");
  const brand = document.createElement("p");
  const heading = document.createElement("h3");
  const price = document.createElement("p");
  const removeButton = document.createElement("button");

  card.className = "comparison-model-card";
  const firstImage = motorcycle.images[0];
  setImageWithFallback(
    image,
    firstImage?.src,
    firstImage?.alt || `${motorcycle.model} 車款圖片佔位`,
    MOTORCYCLE_IMAGE_FALLBACK,
  );
  image.loading = "lazy";
  brand.className = "motorcycle-brand";
  brand.textContent = motorcycle.brand;
  heading.textContent = motorcycle.model;
  price.textContent = `${formatPrice(motorcycle.price)}（示範售價）`;
  removeButton.type = "button";
  removeButton.dataset.removeComparison = motorcycle.id;
  removeButton.setAttribute("aria-label", `移除 ${motorcycle.model}`);
  removeButton.textContent = "移除車款";
  card.append(image, brand, heading, price, removeButton);
  return card;
}

function announceAction(action) {
  const messages = {
    added: "已加入比較清單。",
    duplicate: "這款車已在比較清單中。",
    limit: `比較清單最多只能選擇 ${MAX_COMPARISON_MODELS} 款，請先移除一款。`,
    invalid: "無法加入比較：找不到這款車的資料。",
    removed: "已從比較清單移除車款。",
    cleared: "比較清單已清空。",
    missing: "這款車已不在比較清單中。",
  };
  return messages[action] || "比較清單已更新。";
}

export function initComparison() {
  const select = query("#comparisonModel");
  const addButton = query("#addComparisonButton");
  const list = query("#comparisonList");
  const selectedList = query("#selectedComparisonModels");
  const emptyState = query("#comparisonEmpty");
  const minimumNotice = query("#comparisonMinimum");
  const status = query("#comparisonStatus");
  const clearButton = query("#clearComparisonButton");
  if (!select || !addButton || !list || !selectedList || !emptyState
    || !minimumNotice || !status || !clearButton
    || !markInitialized(list, "comparison-page")) {
    return false;
  }

  const firstOption = document.createElement("option");
  firstOption.value = "";
  firstOption.textContent = "請選擇車款";
  const options = [firstOption];
  motorcycles.forEach((motorcycle) => {
    const option = document.createElement("option");
    option.value = motorcycle.id;
    option.textContent = `${motorcycle.brand}｜${motorcycle.model}`;
    options.push(option);
  });
  select.replaceChildren(...options);

  let actionMessage = "";
  const render = () => {
    const state = getComparisonState();
    const selectedModels = state.ids.map(getMotorcycleById).filter(Boolean);
    selectedList.replaceChildren(...selectedModels.map(createSelectedCard));
    emptyState.hidden = selectedModels.length !== 0;
    minimumNotice.hidden = selectedModels.length !== 1;
    list.hidden = selectedModels.length < 2;
    clearButton.hidden = selectedModels.length === 0;
    addButton.disabled = selectedModels.length >= MAX_COMPARISON_MODELS;
    addButton.title = addButton.disabled ? "比較清單已達 3 款上限，請先移除一款" : "";

    if (selectedModels.length >= 2) {
      list.replaceChildren(createComparisonTable(selectedModels));
    } else {
      list.replaceChildren();
    }

    const countMessage = selectedModels.length === 0
      ? "尚未選擇比較車款。"
      : selectedModels.length === 1
        ? "已選 1 款；至少選擇 2 款才能比較規格。"
        : `目前已選 ${selectedModels.length} 款，最多可比較 ${MAX_COMPARISON_MODELS} 款。`;
    const persistenceMessage = state.persistent
      ? ""
      : " 比較清單僅暫存於本頁，切換頁面後不會保留。";
    status.textContent = `${actionMessage || countMessage}${persistenceMessage}`;
    actionMessage = "";
  };

  listenOnce(addButton, "click", "comparison-add", () => {
    const id = select.value;
    if (!id) {
      actionMessage = "請先選擇一款車。";
      render();
      return;
    }

    const result = addComparisonId(id);
    actionMessage = announceAction(result.status);
    render();
    if (addButton.disabled) {
      query("button[data-remove-comparison]", selectedList)?.focus({ preventScroll: true });
    }
  });

  listenOnce(selectedList, "click", "comparison-remove-card", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-remove-comparison]");
    if (!button) return;

    const result = removeComparisonId(button.dataset.removeComparison);
    actionMessage = announceAction(result.status);
    render();
    select.focus({ preventScroll: true });
  });

  listenOnce(list, "click", "comparison-remove-table", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-remove-comparison]");
    if (!button) return;

    const result = removeComparisonId(button.dataset.removeComparison);
    actionMessage = announceAction(result.status);
    render();
    select.focus({ preventScroll: true });
  });

  listenOnce(clearButton, "click", "comparison-clear", () => {
    const result = clearComparisonIds();
    actionMessage = announceAction(result.status);
    render();
    select.focus({ preventScroll: true });
  });

  listenOnce(window, COMPARISON_CHANGED_EVENT, "comparison-storage-sync", () => {
    render();
  });

  render();
  return true;
}
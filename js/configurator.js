import {
  formatPrice,
  getMotorcycleById,
  motorcycles,
  MOTORCYCLE_IMAGE_FALLBACK,
  validateMotorcycleData,
} from "./data.js";
import {
  accessories,
  accessoryCategoryLabels,
  calculateAccessorySubtotal,
  getCompatibleAccessories,
  validateAccessoryData,
} from "./configurator-data.js";
import {
  addComparisonId,
  COMPARISON_CHANGED_EVENT,
  getComparisonState,
  MAX_COMPARISON_MODELS,
} from "./comparison-store.js";
import { copyTextToClipboard, listenOnce, markInitialized, setImageWithFallback } from "./utils.js";

const DEFAULT_MODEL_ID = "street-150";

export function initConfigurator() {
  const form = document.querySelector("#motorcycleConfigurator");
  if (!form || !markInitialized(form, "motorcycle-configurator")) return;

  const elements = {
    modelSelector: form.querySelector("#modelSelector"),
    modelSpecs: form.querySelector("#modelSpecs"),
    bodyColorOptions: form.querySelector("#bodyColorOptions"),
    selectedBodyColor: form.querySelector("#selectedBodyColor"),
    accessoryCategoryFilters: form.querySelector("#accessoryCategoryFilters"),
    accessoryOptions: form.querySelector("#accessoryOptions"),
    configuredImage: form.querySelector("#configuredMotorcycleImage"),
    summaryModel: form.querySelector("#summaryModel"),
    summaryColor: form.querySelector("#summaryColor"),
    accessoryList: form.querySelector("#accessoryList"),
    basePrice: form.querySelector("#basePrice"),
    accessoryPrice: form.querySelector("#accessoryPrice"),
    customItemPrice: form.querySelector("#customItemPrice"),
    totalPrice: form.querySelector("#totalPrice"),
    status: document.querySelector("#configuratorStatus"),
    compareButton: form.querySelector("#configCompareButton"),
    calculatorLink: form.querySelector("#calculatorLink"),
    copyButton: form.querySelector("#copyConfiguration"),
    copyFallback: form.querySelector("#configurationCopyFallback"),
    resetButton: form.querySelector("#resetConfigurator"),
  };
  const missing = Object.entries(elements)
    .filter(([, element]) => !element)
    .map(([name]) => name);

  if (missing.length > 0) {
    console.error("客製選車頁缺少必要的 HTML 元素：", missing);
    return;
  }

  const dataErrors = [...validateMotorcycleData(), ...validateAccessoryData()];
  if (dataErrors.length > 0) {
    console.error("客製選車資料檢查失敗：", dataErrors);
    elements.status.textContent = "車款或配件資料有誤，暫時無法提供客製選車。";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const requestedModelId = params.get("model");
  const initialModel = getMotorcycleById(requestedModelId) || getMotorcycleById(DEFAULT_MODEL_ID) || motorcycles[0];
  const requestedColorId = params.get("color");
  const initialColor = initialModel.colors.find((color) => color.id === requestedColorId) || initialModel.colors[0];
  const requestedAccessories = params.get("accessories")?.split(",").filter(Boolean) || [];
  const validInitialAccessories = params.get("custom") === "1"
    ? requestedAccessories.filter((id) =>
      accessories.some((accessory) => accessory.id === id && accessory.compatibleModels.includes(initialModel.id)))
    : [];
  const selectedAccessories = new Set([
    ...validInitialAccessories,
    ...getCompatibleAccessories(initialModel.id)
      .filter((accessory) => accessory.defaultSelected)
      .map((accessory) => accessory.id),
  ]);
  const state = {
    modelId: initialModel.id,
    colorId: initialColor.id,
    category: "all",
  };
  let renderedImageSource = "";

  function announce(message) {
    elements.status.textContent = message;
  }

  function getCurrentModel() {
    return getMotorcycleById(state.modelId);
  }

  function getCurrentColor(model = getCurrentModel()) {
    return model.colors.find((color) => color.id === state.colorId) || model.colors[0];
  }

  function getCurrentAccessories(model = getCurrentModel()) {
    return accessories.filter((accessory) =>
      selectedAccessories.has(accessory.id) && accessory.compatibleModels.includes(model.id));
  }

  function renderModelOptions() {
    elements.modelSelector.replaceChildren();
    motorcycles.forEach((motorcycle) => {
      const option = document.createElement("option");
      option.value = motorcycle.id;
      option.textContent = `${motorcycle.brand}｜${motorcycle.model}｜${formatPrice(motorcycle.price)}`;
      elements.modelSelector.append(option);
    });
    elements.modelSelector.value = state.modelId;
  }

  function renderColors(model, color) {
    elements.bodyColorOptions.replaceChildren();
    model.colors.forEach((item) => {
      const id = `config-color-${model.id}-${item.id}`;
      const label = document.createElement("label");
      const input = document.createElement("input");
      const swatch = document.createElement("span");
      const name = document.createElement("span");

      label.className = "color-option";
      label.htmlFor = id;
      input.id = id;
      input.name = "bodyColor";
      input.type = "radio";
      input.value = item.id;
      input.checked = item.id === color.id;
      swatch.className = "color-swatch";
      swatch.setAttribute("aria-hidden", "true");
      swatch.style.setProperty("--swatch-color", /^#[\da-f]{6}$/i.test(item.hex) ? item.hex : "#8b9098");
      name.textContent = item.name;
      label.append(input, swatch, name);
      elements.bodyColorOptions.append(label);
    });

    elements.selectedBodyColor.textContent = `目前選擇：${color.name}`;
    elements.summaryColor.textContent = color.name;
  }

  function renderAccessories(model) {
    elements.accessoryOptions.replaceChildren();
    const filtered = accessories.filter((accessory) =>
      state.category === "all" || accessory.category === state.category);

    filtered.forEach((accessory) => {
      const compatible = accessory.compatibleModels.includes(model.id);
      const article = document.createElement("article");
      const image = document.createElement("img");
      const label = document.createElement("label");
      const input = document.createElement("input");
      const details = document.createElement("span");
      const name = document.createElement("strong");
      const description = document.createElement("span");
      const price = document.createElement("span");
      const compatibility = document.createElement("span");
      const inputId = `accessory-${accessory.id}`;

      article.className = "accessory-card";
      article.classList.toggle("is-selected", selectedAccessories.has(accessory.id) && compatible);
      article.classList.toggle("is-disabled", !compatible);
      image.src = accessory.image;
      image.alt = `${accessory.name}示意圖（佔位素材）`;
      image.loading = "lazy";
      label.htmlFor = inputId;
      input.id = inputId;
      input.type = "checkbox";
      input.name = "accessories";
      input.value = accessory.id;
      input.dataset.accessoryId = accessory.id;
      input.checked = selectedAccessories.has(accessory.id) && compatible;
      input.disabled = !compatible;
      details.className = "accessory-card-details";
      name.textContent = accessory.name;
      description.textContent = accessory.description;
      price.textContent = formatPrice(accessory.price);
      compatibility.className = "accessory-compatibility";
      compatibility.textContent = compatible ? "適用此車款" : "不適用此車款";
      details.append(name, description, price, compatibility);
      label.append(input, details);
      article.append(image, label);
      elements.accessoryOptions.append(article);
    });

    const visibleCount = filtered.length;
    const result = document.createElement("p");
    result.className = "accessory-filter-count";
    result.setAttribute("aria-live", "polite");
    result.setAttribute("aria-atomic", "true");
    result.textContent = `顯示 ${visibleCount} 項配件；不適用目前車款的項目無法選取。`;
    elements.accessoryOptions.append(result);

    elements.accessoryCategoryFilters.querySelectorAll("[data-accessory-category]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.accessoryCategory === state.category));
    });
  }

  function renderPreview(model, color) {
    const matchingColorImage = color.image
      ? model.images.find((image) => image.src === color.image || image.colorId === color.id)
      : null;
    const image = matchingColorImage || model.images[0];
    const altText = `${model.brand} ${model.model} ${color.name}示範車款照片`;
    if (renderedImageSource !== image.src) {
      setImageWithFallback(elements.configuredImage, image.src, altText, MOTORCYCLE_IMAGE_FALLBACK);
      renderedImageSource = image.src;
    } else {
      elements.configuredImage.alt = altText;
    }
  }

  function renderComparisonButton(model) {
    const comparison = getComparisonState();
    const isAdded = comparison.ids.includes(model.id);
    const atLimit = comparison.ids.length >= MAX_COMPARISON_MODELS && !isAdded;
    elements.compareButton.textContent = isAdded ? "已加入比較" : "加入車款比較";
    elements.compareButton.setAttribute("aria-pressed", String(isAdded));
    elements.compareButton.disabled = atLimit;
    elements.compareButton.title = atLimit ? "比較清單已滿，請先移除一款車" : "";
  }

  function updateCalculatorLink(model, color, selected) {
    const params = new URLSearchParams();
    params.set("model", model.id);
    params.set("color", color.id);
    params.set("accessories", selected.map((accessory) => accessory.id).join(","));
    params.set("custom", "1");
    elements.calculatorLink.href = `calculator.html?${params.toString()}`;
  }

  function render() {
    const model = getCurrentModel();
    if (!model) {
      console.error(`客製選車找不到車款資料：${state.modelId}`);
      announce("找不到目前車款資料，請重新選擇車款。");
      return;
    }

    const color = getCurrentColor(model);
    const selected = getCurrentAccessories(model);
    const accessorySubtotal = calculateAccessorySubtotal(
      selected.map((accessory) => accessory.id),
      model.id,
    );
    const customizationPrice = 0;
    const total = model.price + accessorySubtotal + customizationPrice;

    elements.modelSelector.value = model.id;
    elements.modelSpecs.textContent =
      `${model.displacement} cc｜${model.horsepower} hp｜${model.weight} kg｜${model.transmission}`;
    renderColors(model, color);
    renderAccessories(model);
    renderPreview(model, color);

    elements.summaryModel.textContent = `${model.brand} ${model.model}`;
    elements.basePrice.textContent = formatPrice(model.price);
    elements.accessoryPrice.textContent = formatPrice(accessorySubtotal);
    elements.customItemPrice.textContent = formatPrice(customizationPrice);
    elements.totalPrice.textContent = formatPrice(total);

    elements.accessoryList.replaceChildren();
    if (selected.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "尚未選擇配件";
      elements.accessoryList.append(empty);
    } else {
      selected.forEach((accessory) => {
        const item = document.createElement("li");
        item.textContent = `${accessory.name}｜${formatPrice(accessory.price)}`;
        elements.accessoryList.append(item);
      });
    }

    elements.totalPrice.setAttribute("aria-label", `客製總價 ${formatPrice(total)}，示範估算`);
    renderComparisonButton(model);
    updateCalculatorLink(model, color, selected);
  }

  renderModelOptions();
  render();

  if (requestedModelId && !getMotorcycleById(requestedModelId)) {
    announce("網址中的車款不存在，已顯示預設車款。");
  } else if (requestedColorId && !initialModel.colors.some((color) => color.id === requestedColorId)) {
    announce("網址中的車色不適用此車款，已使用預設車色。");
  } else if (requestedAccessories.length !== validInitialAccessories.length) {
    announce("網址中的部分配件無效或不適用，已略過該項目。");
  }

  listenOnce(form, "submit", "configurator-submit", (event) => event.preventDefault());
  listenOnce(form, "change", "configurator-change", (event) => {
    const target = event.target;
    elements.copyFallback.hidden = true;
    if (target === elements.modelSelector) {
      const nextModel = getMotorcycleById(target.value);
      if (!nextModel) {
        announce("請選擇有效車款。");
        render();
        return;
      }

      const compatibleIds = new Set(getCompatibleAccessories(nextModel.id).map((accessory) => accessory.id));
      const removed = [...selectedAccessories].filter((id) => !compatibleIds.has(id));
      removed.forEach((id) => selectedAccessories.delete(id));
      state.modelId = nextModel.id;
      state.colorId = nextModel.colors[0].id;
      announce(removed.length > 0
        ? `已切換為 ${nextModel.model}，並移除 ${removed.length} 項不適用配件。`
        : `已切換為 ${nextModel.model}。`);
      render();
      return;
    }

    if (target.matches('input[name="bodyColor"]')) {
      state.colorId = target.value;
      const color = getCurrentColor();
      announce(`車身顏色已選為${color.name}。`);
      render();
      return;
    }

    if (target.matches("input[data-accessory-id]")) {
      if (target.checked) selectedAccessories.add(target.dataset.accessoryId);
      else selectedAccessories.delete(target.dataset.accessoryId);
      const accessory = accessories.find((item) => item.id === target.dataset.accessoryId);
      announce(target.checked ? `已選擇${accessory.name}。` : `已取消${accessory.name}。`);
      render();
    }
  });

  listenOnce(elements.accessoryCategoryFilters, "click", "accessory-category", (event) => {
    const button = event.target.closest("[data-accessory-category]");
    if (!button || !elements.accessoryCategoryFilters.contains(button)) return;
    const nextCategory = button.dataset.accessoryCategory;
    if (nextCategory !== "all" && !accessoryCategoryLabels[nextCategory]) return;
    state.category = nextCategory;
    render();
  });

  listenOnce(elements.resetButton, "click", "configurator-reset", () => {
    const defaultModel = getMotorcycleById(DEFAULT_MODEL_ID) || motorcycles[0];
    state.modelId = defaultModel.id;
    state.colorId = defaultModel.colors[0].id;
    state.category = "all";
    selectedAccessories.clear();
    window.history.replaceState(null, "", window.location.pathname);
    elements.copyFallback.hidden = true;
    announce("客製選擇已重設為預設車款與車色，配件未選取。");
    render();
  });

  listenOnce(elements.compareButton, "click", "configurator-compare", () => {
    const result = addComparisonId(state.modelId);
    const messages = {
      added: result.persistent ? "已加入車款比較清單。" : "已加入本頁比較清單，但瀏覽器無法保存至下次造訪。",
      duplicate: "這款車已在比較清單中。",
      limit: "比較清單最多 3 款，請先移除一款車。",
      invalid: "車款資料無效，無法加入比較。",
    };
    announce(messages[result.status] || "無法更新比較清單。");
    renderComparisonButton(getCurrentModel());
  });

  listenOnce(window, COMPARISON_CHANGED_EVENT, "configurator-comparison-store", () => {
    renderComparisonButton(getCurrentModel());
  });

  listenOnce(elements.copyButton, "click", "configurator-copy", async () => {
    const model = getCurrentModel();
    const color = getCurrentColor(model);
    const selected = getCurrentAccessories(model);
    const total = model.price + calculateAccessorySubtotal(
      selected.map((accessory) => accessory.id),
      model.id,
    );
    const text = [
      "SPEED RIDER 客製選購摘要（示範估算，非正式訂單）",
      `車款：${model.brand} ${model.model}`,
      `車色：${color.name}`,
      `車款基本價格：${formatPrice(model.price)}`,
      `配件：${selected.length ? selected.map((accessory) => `${accessory.name} ${formatPrice(accessory.price)}`).join("、") : "未選擇"}`,
      `配件小計：${formatPrice(total - model.price)}`,
      `客製總價：${formatPrice(total)}`,
    ].join("\n");

    try {
      if (await copyTextToClipboard(text)) {
        elements.copyFallback.hidden = true;
        announce("客製選購摘要已複製。");
        return;
      }
    } catch (error) {
      console.warn("客製摘要無法寫入剪貼簿。", error);
    }

    elements.copyFallback.hidden = false;
    elements.copyFallback.value = text;
    elements.copyFallback.focus();
    elements.copyFallback.select();
    announce("瀏覽器未允許剪貼簿存取；摘要文字已選取，請手動複製。");
  });
}

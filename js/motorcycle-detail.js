import {
  categoryLabels,
  formatPrice,
  getMotorcycleById,
  MOTORCYCLE_IMAGE_FALLBACK,
  validateMotorcycleData,
} from "./data.js";
import {
  addComparisonId,
  COMPARISON_CHANGED_EVENT,
  getComparisonState,
  MAX_COMPARISON_MODELS,
} from "./comparison-store.js";
import {
  listenOnce,
  markInitialized,
  query,
  queryAll,
  setImageWithFallback,
} from "./utils.js";

const numberFormatter = new Intl.NumberFormat("zh-TW");

function createSpecification(label, value) {
  const item = document.createElement("div");
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent = value;
  item.append(term, description);
  return item;
}

function setImageSource(imageElement, imageData) {
  imageElement.classList.remove("image-unavailable");
  setImageWithFallback(
    imageElement,
    imageData.src,
    imageData.alt,
    MOTORCYCLE_IMAGE_FALLBACK,
  );
}

function initGallery(motorcycle) {
  const mainImage = query("#productMainImage");
  const thumbnails = query("#productThumbnails");
  const previous = query("#previousImage");
  const next = query("#nextImage");
  const position = query("#galleryPosition");
  if (!mainImage || !thumbnails || !previous || !next || !position) return false;

  let currentIndex = 0;
  const updateGallery = (index) => {
    currentIndex = (index + motorcycle.images.length) % motorcycle.images.length;
    setImageSource(mainImage, motorcycle.images[currentIndex]);
    position.textContent = `圖片 ${currentIndex + 1} / ${motorcycle.images.length}`;

    queryAll("button[data-image-index]", thumbnails).forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.imageIndex) === currentIndex));
    });
  };

  thumbnails.replaceChildren();
  motorcycle.images.forEach((image, index) => {
    const button = document.createElement("button");
    const thumbnail = document.createElement("img");
    button.type = "button";
    button.className = "product-thumbnail";
    button.dataset.imageIndex = String(index);
    button.setAttribute("aria-label", `顯示${motorcycle.model}${image.label}`);
    button.setAttribute("aria-pressed", "false");
    setImageWithFallback(thumbnail, image.src, "", MOTORCYCLE_IMAGE_FALLBACK);
    thumbnail.alt = "";
    thumbnail.setAttribute("aria-hidden", "true");
    button.append(thumbnail);
    thumbnails.append(button);
  });

  listenOnce(thumbnails, "click", "product-thumbnail", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-image-index]");
    if (button) updateGallery(Number(button.dataset.imageIndex));
  });

  listenOnce(previous, "click", "product-gallery-previous", () => {
    updateGallery(currentIndex - 1);
  });
  listenOnce(next, "click", "product-gallery-next", () => {
    updateGallery(currentIndex + 1);
  });

  updateGallery(0);
  return true;
}

function initColors(motorcycle) {
  const options = query("#bodyColorOptions");
  const selectedColorName = query("#selectedBodyColor");
  if (!options || !selectedColorName) return false;

  options.replaceChildren();
  motorcycle.colors.forEach((color, index) => {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    const swatch = document.createElement("span");
    const name = document.createElement("span");

    label.className = "color-option";
    radio.type = "radio";
    radio.name = "bodyColor";
    radio.id = `bodyColor-${motorcycle.id}-${color.id}`;
    radio.value = color.id;
    radio.checked = index === 0;
    swatch.className = "color-swatch";
    swatch.style.backgroundColor = color.hex;
    swatch.setAttribute("aria-hidden", "true");
    name.textContent = color.name;
    label.htmlFor = radio.id;
    label.append(radio, swatch, name);
    options.append(label);
  });

  const updateColor = (color) => {
    selectedColorName.textContent = `目前顏色：${color.name}`;
    const matchingImage = motorcycle.images.findIndex((image) => (
      image.colorId === color.id || (color.image && image.src === color.image)
    ));
    if (matchingImage >= 0) {
      const currentImage = query("#productMainImage");
      if (currentImage) setImageSource(currentImage, motorcycle.images[matchingImage]);
    }
  };

  listenOnce(options, "change", "product-body-color", (event) => {
    if (!(event.target instanceof HTMLInputElement) || !event.target.checked) return;
    const color = motorcycle.colors.find((item) => item.id === event.target.value);
    if (color) updateColor(color);
  });

  updateColor(motorcycle.colors[0]);
  return true;
}

function initComparisonButton(motorcycle) {
  const button = query("#detailCompareButton");
  const status = query("#detailCompareStatus");
  if (!button || !status) return false;

  button.dataset.compareId = motorcycle.id;

  const updateButton = () => {
    const state = getComparisonState();
    const selected = state.ids.includes(motorcycle.id);
    button.setAttribute("aria-pressed", String(selected));
    button.textContent = selected ? "已加入比較" : "加入比較";
    button.disabled = !selected && state.ids.length >= MAX_COMPARISON_MODELS;
    button.title = button.disabled ? "比較清單已達上限，請先移除一款" : "";

    if (!state.persistent) {
      const notice = "比較清單僅暫存於本頁，切換頁面後不會保留。";
      if (!status.textContent.includes(notice)) {
        status.textContent = `${status.textContent} ${notice}`.trim();
      }
    }
  };

  listenOnce(button, "click", "detail-add-comparison", () => {
    const result = addComparisonId(motorcycle.id);
    const messages = {
      added: "已加入車款比較。",
      duplicate: "這款車已在比較清單中。",
      limit: `比較清單最多可選 ${MAX_COMPARISON_MODELS} 款，請先移除一款。`,
      invalid: "無法加入比較：車款資料無效。",
    };
    status.textContent = `${messages[result.status] || "比較清單未變更。"}${result.persistent ? "" : " 本次僅暫存在本頁。"}`;
    updateButton();
  });

  listenOnce(window, COMPARISON_CHANGED_EVENT, "detail-comparison-sync", updateButton);
  updateButton();
  return true;
}

function showModelNotFound(modelId) {
  const detail = query("#productDetail");
  const specifications = query("#detailSpecifications");
  const relatedKnowledge = query("#relatedKnowledge");
  const errorPanel = query("#modelNotFound");
  const breadcrumb = query("#breadcrumbModel");

  if (detail) detail.hidden = true;
  if (specifications) specifications.hidden = true;
  if (relatedKnowledge) relatedKnowledge.hidden = true;
  if (breadcrumb) breadcrumb.textContent = "找不到車款";
  document.title = "找不到車款｜SPEED RIDER 狂飆機車販賣";
  const descriptionMeta = query('meta[name="description"]');
  if (descriptionMeta) descriptionMeta.content = "找不到指定車款，請返回車款列表重新選擇。";
  if (errorPanel) {
    errorPanel.hidden = false;
    const message = query("#modelNotFoundMessage", errorPanel);
    if (message) {
      message.textContent = modelId
        ? `找不到車款編號「${modelId}」，請返回列表重新選擇。`
        : "目前沒有可顯示的車款，請返回列表重新選擇。";
    }
  }
}

export function initMotorcycleDetail() {
  const detail = query("#productDetail");
  if (!detail || !markInitialized(detail, "motorcycle-detail")) return false;

  const modelId = new URLSearchParams(window.location.search).get("id") || "street-150";
  const motorcycle = getMotorcycleById(modelId);
  if (!motorcycle) {
    showModelNotFound(modelId);
    return false;
  }

  const dataErrors = validateMotorcycleData();
  if (dataErrors.length > 0) {
    console.error("車款資料驗證失敗：", dataErrors);
    showModelNotFound(modelId);
    return false;
  }

  const modelName = query("#modelName");
  const modelMeta = query("#modelMeta");
  const price = query("#modelPrice");
  const description = query("#productDescription");
  const breadcrumb = query("#breadcrumbModel");
  const featureList = query("#productFeatures");
  const specificationList = query("#specificationsList");
  const specifications = query("#detailSpecifications");
  const relatedKnowledge = query("#relatedKnowledge");

  if (!modelName || !modelMeta || !price || !description || !featureList
    || !specificationList || !specifications) {
    return false;
  }

  detail.hidden = false;
  specifications.hidden = false;
  if (relatedKnowledge) relatedKnowledge.hidden = false;
  const errorPanel = query("#modelNotFound");
  if (errorPanel) errorPanel.hidden = true;

  const category = categoryLabels[motorcycle.category] || motorcycle.category;
  modelName.textContent = motorcycle.model;
  modelMeta.textContent = `${motorcycle.brand} · ${category} · ${numberFormatter.format(motorcycle.displacement)} c.c.`;
  price.textContent = `${formatPrice(motorcycle.price)}（示範售價）`;
  description.textContent = motorcycle.description;
  if (breadcrumb) breadcrumb.textContent = motorcycle.model;

  document.title = `${motorcycle.model} 車款介紹｜SPEED RIDER 狂飆機車販賣`;
  const descriptionMeta = query('meta[name="description"]');
  if (descriptionMeta) {
    descriptionMeta.content = `查看 ${motorcycle.brand} ${motorcycle.model} 的示範車款介紹、規格與預約試乘資訊。`;
  }

  featureList.replaceChildren(...motorcycle.features.map((feature) => {
    const item = document.createElement("li");
    item.textContent = feature;
    return item;
  }));

  const specs = [
    ["品牌", motorcycle.brand],
    ["車型分類", category],
    ["排氣量", `${numberFormatter.format(motorcycle.displacement)} c.c.`],
    ["最大馬力", `${motorcycle.horsepower} hp`],
    ["最大扭力", `${motorcycle.torque} Nm`],
    ["車重", `${numberFormatter.format(motorcycle.weight)} kg`],
    ["座高", `${numberFormatter.format(motorcycle.seatHeight)} mm`],
    ["引擎形式", motorcycle.engine],
    ["傳動方式", motorcycle.transmission],
    ["煞車系統", motorcycle.braking],
    ["ABS", motorcycle.abs ? "有" : "無"],
  ];
  specificationList.replaceChildren(...specs.map(([label, value]) => createSpecification(label, value)));

  initGallery(motorcycle);
  initColors(motorcycle);
  initComparisonButton(motorcycle);
  return true;
}

import { getMotorcycleById, motorcycles } from "./data.js";

const accessoryImage = "images/motorcycles/motorcycle-placeholder.svg";

export const accessories = Object.freeze([
  {
    id: "windscreen-upgrade",
    name: "風鏡升級",
    category: "appearance",
    price: 3200,
    description: "提升迎風遮蔽的示範配件。",
    image: accessoryImage,
    compatibleModels: ["adventure-300", "sr-sport-600", "sr-sport-800", "sr-naked-650", "sr-tour-1200"],
    defaultSelected: false,
  },
  {
    id: "body-protection-film",
    name: "車身保護貼",
    category: "appearance",
    price: 1800,
    description: "降低日常使用造成刮痕的示範保護配件。",
    image: accessoryImage,
    compatibleModels: motorcycles.map(({ id }) => id),
    defaultSelected: false,
  },
  {
    id: "frame-sliders",
    name: "車身防摔球",
    category: "appearance",
    price: 2600,
    description: "車身防護用途的示範配件，實際安裝方式需另行確認。",
    image: accessoryImage,
    compatibleModels: ["street-150", "adventure-300", "classic-250", "sr-sport-600", "sr-sport-800", "sr-naked-650"],
    defaultSelected: false,
  },
  {
    id: "special-paint",
    name: "特殊塗裝",
    category: "appearance",
    price: 12000,
    description: "特殊外觀塗裝服務的示範估價。",
    image: accessoryImage,
    compatibleModels: ["street-150", "classic-250", "sr-sport-600", "sr-sport-800", "sr-naked-650", "sr-tour-1200"],
    defaultSelected: false,
  },
  {
    id: "comfort-seat",
    name: "舒適坐墊",
    category: "comfort",
    price: 4500,
    description: "以長時間乘坐舒適度為方向的示範配件。",
    image: accessoryImage,
    compatibleModels: motorcycles.map(({ id }) => id),
    defaultSelected: false,
  },
  {
    id: "heated-grips",
    name: "加熱握把",
    category: "comfort",
    price: 3800,
    description: "天候較冷時使用的示範配件。",
    image: accessoryImage,
    compatibleModels: ["street-150", "adventure-300", "classic-250", "sr-sport-600", "sr-sport-800", "sr-naked-650", "sr-tour-1200"],
    defaultSelected: false,
  },
  {
    id: "adjustable-levers",
    name: "可調式煞車拉桿",
    category: "comfort",
    price: 2900,
    description: "可調整操作位置的示範配件。",
    image: accessoryImage,
    compatibleModels: ["adventure-300", "sr-sport-600", "sr-sport-800", "sr-naked-650", "sr-tour-1200"],
    defaultSelected: false,
  },
  {
    id: "dash-camera",
    name: "行車記錄器",
    category: "function",
    price: 6800,
    description: "行車影像紀錄用途的示範配件。",
    image: accessoryImage,
    compatibleModels: motorcycles.map(({ id }) => id),
    defaultSelected: false,
  },
  {
    id: "phone-mount",
    name: "手機支架",
    category: "function",
    price: 1200,
    description: "安裝前請確認車款安裝位置及使用安全。",
    image: accessoryImage,
    compatibleModels: motorcycles.map(({ id }) => id),
    defaultSelected: false,
  },
  {
    id: "top-case",
    name: "後箱",
    category: "function",
    price: 5200,
    description: "增加置物空間的示範配件。",
    image: accessoryImage,
    compatibleModels: ["street-150", "adventure-300", "classic-250", "sr-naked-650", "sr-tour-1200", "sr-scooter-155"],
    defaultSelected: false,
  },
  {
    id: "side-cases",
    name: "側箱",
    category: "function",
    price: 9800,
    description: "長途載物用途的示範配件。",
    image: accessoryImage,
    compatibleModels: ["adventure-300", "sr-tour-1200"],
    defaultSelected: false,
  },
  {
    id: "tire-pressure-monitor",
    name: "胎壓偵測系統",
    category: "function",
    price: 3600,
    description: "胎壓資訊顯示用途的示範配件。",
    image: accessoryImage,
    compatibleModels: motorcycles.map(({ id }) => id),
    defaultSelected: false,
  },
].map((accessory) => Object.freeze({
  ...accessory,
  compatibleModels: Object.freeze([...accessory.compatibleModels]),
})));

export const accessoryCategoryLabels = Object.freeze({
  appearance: "外觀配件",
  comfort: "舒適配件",
  function: "功能配件",
});

export function getCompatibleAccessories(modelId) {
  if (!getMotorcycleById(modelId)) return [];
  return accessories.filter((accessory) => accessory.compatibleModels.includes(modelId));
}

export function getAccessoriesByIds(ids, modelId) {
  if (!Array.isArray(ids) || !getMotorcycleById(modelId)) return [];
  const requestedIds = new Set(ids.filter((id) => typeof id === "string"));
  return accessories.filter((accessory) =>
    requestedIds.has(accessory.id) && accessory.compatibleModels.includes(modelId));
}

export function calculateAccessorySubtotal(ids, modelId) {
  return getAccessoriesByIds(ids, modelId)
    .reduce((subtotal, accessory) => subtotal + accessory.price, 0);
}

export function validateAccessoryData() {
  const errors = [];
  const ids = new Set();
  const categories = new Set(Object.keys(accessoryCategoryLabels));

  accessories.forEach((accessory) => {
    if (!accessory.id || ids.has(accessory.id)) errors.push(`配件 ID 缺漏或重複：${accessory.name}`);
    ids.add(accessory.id);
    if (typeof accessory.name !== "string" || accessory.name.trim() === "") {
      errors.push(`${accessory.id} 缺少名稱`);
    }
    if (!categories.has(accessory.category)) errors.push(`${accessory.id} 分類無效`);
    if (!Number.isFinite(accessory.price) || accessory.price < 0) {
      errors.push(`${accessory.id} 價格必須是有效非負數字`);
    }
    if (!accessory.image) errors.push(`${accessory.id} 缺少圖片佔位路徑`);
    if (!Array.isArray(accessory.compatibleModels)
      || accessory.compatibleModels.length === 0
      || accessory.compatibleModels.some((id) => !getMotorcycleById(id))) {
      errors.push(`${accessory.id} 適用車款資料無效`);
    }
    if (typeof accessory.defaultSelected !== "boolean") {
      errors.push(`${accessory.id} defaultSelected 必須是布林值`);
    }
  });

  return errors;
}

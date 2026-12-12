export const MOTORCYCLE_IMAGE_FALLBACK = "images/motorcycles/motorcycle-placeholder.svg";

export const categoryLabels = Object.freeze({
  sport: "仿賽 Sport",
  naked: "街車 Naked",
  touring: "跑旅 Touring",
  scooter: "速克達 Scooter",
});

function demoImages(model) {
  const alt = `${model} 示範車款照片`;
  return [
    { src: MOTORCYCLE_IMAGE_FALLBACK, alt, label: "展示圖 1" },
    { src: MOTORCYCLE_IMAGE_FALLBACK, alt, label: "展示圖 2" },
    { src: MOTORCYCLE_IMAGE_FALLBACK, alt, label: "展示圖 3" },
  ];
}

function photoImage(model, src) {
  return [
    { src, alt: `${model} 示範車款照片`, label: "車款照片" },
  ];
}

function demoColors() {
  return [
    { id: "red", name: "競速紅", hex: "#D71920", image: null },
    { id: "black", name: "消光黑", hex: "#25272B", image: null },
    { id: "white", name: "霧面白", hex: "#F2F2F0", image: null },
  ];
}

const demoMotorcycles = [
  {
    id: "street-150",
    brand: "SPEED RIDER",
    model: "街跑 150",
    category: "naked",
    price: 98000,
    displacement: 149,
    horsepower: 13.4,
    torque: 13.2,
    weight: 138,
    seatHeight: 790,
    engine: "單缸四行程、風冷",
    transmission: "五速鏈條傳動",
    braking: "前碟煞、後鼓煞",
    abs: false,
    description: "適合城市通勤與日常移動的輕巧街車示範車款。",
    features: ["輕巧車身", "低座高設定", "日常通勤取向"],
    images: photoImage("街跑 150", "images/motorcycles/street-150.jpg"),
    colors: demoColors(),
    featured: true,
  },
  {
    id: "adventure-300",
    brand: "SPEED RIDER",
    model: "探險 300",
    category: "touring",
    price: 228000,
    displacement: 292,
    horsepower: 28.1,
    torque: 25.6,
    weight: 182,
    seatHeight: 820,
    engine: "單缸四行程、水冷",
    transmission: "六速鏈條傳動",
    braking: "前後碟煞、雙迴路 ABS",
    abs: true,
    description: "以長途探索為靈感的跑旅示範車款，兼顧道路與休閒騎乘。",
    features: ["長行程懸吊", "風鏡配置", "雙迴路 ABS"],
    images: photoImage("探險 300", "images/motorcycles/adventure-300.jpg"),
    colors: demoColors(),
    featured: true,
  },
  {
    id: "classic-250",
    brand: "SPEED RIDER",
    model: "經典 250",
    category: "naked",
    price: 168000,
    displacement: 249,
    horsepower: 21.3,
    torque: 20.1,
    weight: 164,
    seatHeight: 780,
    engine: "單缸四行程、油冷",
    transmission: "六速鏈條傳動",
    braking: "前後碟煞、ABS",
    abs: true,
    description: "融合簡潔線條與現代制動配備的復古風格示範街車。",
    features: ["復古造型", "雙人座配置", "前後碟煞"],
    images: photoImage("經典 250", "images/motorcycles/classic-250.jpg"),
    colors: demoColors(),
    featured: true,
  },
  {
    id: "sr-sport-600",
    brand: "SPEED RIDER",
    model: "SR-R 600",
    category: "sport",
    price: 680000,
    displacement: 599,
    horsepower: 96,
    torque: 64,
    weight: 198,
    seatHeight: 815,
    engine: "直列雙缸四行程、水冷",
    transmission: "六速鏈條傳動",
    braking: "前雙碟、後單碟、ABS",
    abs: true,
    description: "以穩定操控為設計方向的中量級仿賽示範車款。",
    features: ["全整流罩", "倒立式前叉", "雙通道 ABS"],
    images: demoImages("SR-R 600"),
    colors: demoColors(),
    featured: false,
  },
  {
    id: "sr-sport-800",
    brand: "ORBIT MOTOR",
    model: "Apex 800",
    category: "sport",
    price: 980000,
    displacement: 799,
    horsepower: 118,
    torque: 83,
    weight: 204,
    seatHeight: 830,
    engine: "直列四缸四行程、水冷",
    transmission: "六速鏈條傳動",
    braking: "前雙碟、後單碟、彎道 ABS",
    abs: true,
    description: "採用高轉速引擎設定的仿賽示範車款，資料僅供介面展示。",
    features: ["多段循跡控制示意", "可調式懸吊", "彎道 ABS"],
    images: demoImages("Apex 800"),
    colors: demoColors(),
    featured: false,
  },
  {
    id: "sr-naked-650",
    brand: "SPEED RIDER",
    model: "Ridge 650",
    category: "naked",
    price: 1180000,
    displacement: 649,
    horsepower: 72,
    torque: 66,
    weight: 190,
    seatHeight: 805,
    engine: "直列雙缸四行程、水冷",
    transmission: "六速鏈條傳動",
    braking: "前雙碟、後單碟、ABS",
    abs: true,
    description: "以直立騎姿與寬把操控為主的中大型街車示範車款。",
    features: ["直立騎姿", "雙前碟煞", "電子油門示意"],
    images: demoImages("Ridge 650"),
    colors: demoColors(),
    featured: false,
  },
  {
    id: "sr-tour-1200",
    brand: "ORBIT MOTOR",
    model: "Voyager 1200",
    category: "touring",
    price: 1680000,
    displacement: 1198,
    horsepower: 110,
    torque: 118,
    weight: 248,
    seatHeight: 835,
    engine: "水平對臥雙缸四行程、水冷",
    transmission: "六速軸傳動",
    braking: "前雙碟、後單碟、彎道 ABS",
    abs: true,
    description: "以長途舒適與載物需求為設計概念的大型跑旅示範車款。",
    features: ["大型風鏡", "旅行取向騎姿", "軸傳動示意"],
    images: demoImages("Voyager 1200"),
    colors: demoColors(),
    featured: false,
  },
  {
    id: "sr-scooter-155",
    brand: "SPEED RIDER",
    model: "City 155",
    category: "scooter",
    price: 128000,
    displacement: 155,
    horsepower: 15.2,
    torque: 14.5,
    weight: 132,
    seatHeight: 775,
    engine: "單缸四行程、水冷",
    transmission: "CVT 無段變速",
    braking: "前後碟煞、ABS",
    abs: true,
    description: "為都會使用情境設計的速克達示範車款，重視便利與易上手。",
    features: ["平坦腳踏空間", "置物空間示意", "ABS"],
    images: demoImages("City 155"),
    colors: demoColors(),
    featured: false,
  },
];

export const motorcycles = Object.freeze(demoMotorcycles.map((motorcycle) => Object.freeze({
  ...motorcycle,
  features: Object.freeze([...motorcycle.features]),
  images: Object.freeze(motorcycle.images.map((image) => Object.freeze({ ...image }))),
  colors: Object.freeze(motorcycle.colors.map((color) => Object.freeze({ ...color }))),
})));

export function getMotorcycleById(id) {
  return motorcycles.find((motorcycle) => motorcycle.id === id) || null;
}

export function formatPrice(price, fractionDigits = 0) {
  const digits = Number.isInteger(fractionDigits) ? Math.min(2, Math.max(0, fractionDigits)) : 0;
  return `NT$ ${new Intl.NumberFormat("zh-TW", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(price)}`;
}

export function validateMotorcycleData(data = motorcycles) {
  const errors = [];
  const ids = new Set();
  const requiredNumbers = [
    "price",
    "displacement",
    "horsepower",
    "torque",
    "weight",
    "seatHeight",
  ];

  data.forEach((motorcycle, index) => {
    const label = motorcycle.model || `index ${index}`;
    if (!motorcycle.id || ids.has(motorcycle.id)) errors.push(`車款 ID 缺漏或重複：${label}`);
    ids.add(motorcycle.id);

    ["brand", "model", "category", "engine", "transmission", "braking", "description"]
      .forEach((key) => {
        if (typeof motorcycle[key] !== "string" || motorcycle[key].trim() === "") {
          errors.push(`${label} 缺少有效的 ${key}`);
        }
      });

    requiredNumbers.forEach((key) => {
      if (!Number.isFinite(motorcycle[key]) || motorcycle[key] < 0) {
        errors.push(`${label} 的 ${key} 必須是有效非負數字`);
      }
    });

    if (typeof motorcycle.abs !== "boolean") errors.push(`${label} 的 ABS 欄位必須是布林值`);
    if (!Array.isArray(motorcycle.features) || motorcycle.features.length === 0) {
      errors.push(`${label} 缺少特色資料`);
    }
    if (!Array.isArray(motorcycle.images) || motorcycle.images.length === 0
      || motorcycle.images.some((image) => !image.src || !image.alt)) {
      errors.push(`${label} 缺少有效圖片或替代文字`);
    }
    if (!Array.isArray(motorcycle.colors) || motorcycle.colors.length === 0) {
      errors.push(`${label} 缺少車身顏色資料`);
    }
  });

  return errors;
}
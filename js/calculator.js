import {
  formatPrice,
  getMotorcycleById,
  motorcycles,
  MOTORCYCLE_IMAGE_FALLBACK,
  validateMotorcycleData,
} from "./data.js";
import {
  calculateAccessorySubtotal,
  getAccessoriesByIds,
  validateAccessoryData,
} from "./configurator-data.js";
import { copyTextToClipboard, listenOnce, markInitialized, setImageWithFallback } from "./utils.js";

const DEFAULT_MODEL_ID = "street-150";
const DEFAULT_VALUES = Object.freeze({
  insurance: 10000,
  registration: 2500,
  other: 0,
  extraAccessory: 0,
  budget: 300000,
  downPayment: 30000,
  interestRate: 3.5,
  termYears: 3,
});
const VALID_TERMS = new Set([1, 2, 3, 4, 5]);

export function calculateInstallment(principal, annualRatePercent, years) {
  if (!Number.isFinite(principal) || principal < 0
    || !Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 100
    || !VALID_TERMS.has(years)) {
    return null;
  }

  const periods = years * 12;
  const monthlyRate = annualRatePercent / 100 / 12;
  const monthlyPayment = monthlyRate === 0
    ? principal / periods
    : principal * monthlyRate * ((1 + monthlyRate) ** periods)
      / (((1 + monthlyRate) ** periods) - 1);

  if (!Number.isFinite(monthlyPayment)) return null;
  const totalRepayment = Math.round(monthlyPayment * periods);
  if (!Number.isSafeInteger(totalRepayment)) return null;

  return {
    periods,
    monthlyPayment,
    totalRepayment,
    totalInterest: totalRepayment - principal,
  };
}

export function initCalculator() {
  const form = document.querySelector("#purchaseCalculator");
  if (!form || !markInitialized(form, "purchase-calculator")) return;

  const elements = {
    model: form.querySelector("#calculatorModel"),
    image: form.querySelector("#calculatorMotorcycleImage"),
    modelSpecs: form.querySelector("#calculatorModelSpecs"),
    quoteMessage: form.querySelector("#calculatorQuoteMessage"),
    vehiclePrice: form.querySelector("#vehiclePrice"),
    accessoryPrice: form.querySelector("#accessoryPrice"),
    accessoryList: form.querySelector("#calculatorAccessoryList"),
    insurance: form.querySelector("#insuranceFee"),
    registration: form.querySelector("#registrationFee"),
    other: form.querySelector("#otherFee"),
    extraAccessory: form.querySelector("#extraAccessoryFee"),
    budget: form.querySelector("#availableBudget"),
    downPayment: form.querySelector("#downPayment"),
    interestRate: form.querySelector("#interestRate"),
    term: form.querySelector("#installmentTerm"),
    insuranceLine: form.querySelector("#insuranceFeeLine"),
    registrationLine: form.querySelector("#registrationFeeLine"),
    otherLine: form.querySelector("#otherFeeLine"),
    extraAccessoryLine: form.querySelector("#extraAccessoryFeeLine"),
    feesSubtotal: form.querySelector("#feesSubtotal"),
    totalBudget: form.querySelector("#totalBudget"),
    loanAmount: form.querySelector("#loanAmount"),
    monthlyPayment: form.querySelector("#monthlyPayment"),
    totalPayment: form.querySelector("#totalPayment"),
    totalInterest: form.querySelector("#totalInterest"),
    budgetStatus: form.querySelector("#budgetStatus"),
    budgetDifference: form.querySelector("#budgetDifference"),
    projectedMonthlyOutflow: form.querySelector("#projectedMonthlyOutflow"),
    downPaymentSummary: form.querySelector("#downPaymentSummary"),
    installmentCount: form.querySelector("#installmentCount"),
    availableBudgetSummary: form.querySelector("#availableBudgetSummary"),
    status: document.querySelector("#calculatorStatus"),
    resetButton: form.querySelector("#resetCalculator"),
    clearCustomButton: form.querySelector("#clearCustomQuote"),
    copyButton: form.querySelector("#copyBudget"),
    printButton: form.querySelector("#printBudget"),
    copyFallback: form.querySelector("#budgetCopyFallback"),
  };
  const missing = Object.entries(elements)
    .filter(([, element]) => !element)
    .map(([name]) => name);

  if (missing.length > 0) {
    console.error("購車試算頁缺少必要的 HTML 元素：", missing);
    return;
  }

  const inputErrors = {
    insurance: form.querySelector("#insuranceFeeError"),
    registration: form.querySelector("#registrationFeeError"),
    other: form.querySelector("#otherFeeError"),
    extraAccessory: form.querySelector("#extraAccessoryFeeError"),
    budget: form.querySelector("#availableBudgetError"),
    downPayment: form.querySelector("#downPaymentError"),
    interestRate: form.querySelector("#interestRateError"),
    term: form.querySelector("#installmentTermError"),
  };
  const dataErrors = [...validateMotorcycleData(), ...validateAccessoryData()];
  if (dataErrors.length > 0) {
    console.error("購車試算資料檢查失敗：", dataErrors);
    elements.status.textContent = "車款或配件資料有誤，暫時無法提供試算。";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const requestedModelId = params.get("model");
  const requestedModel = getMotorcycleById(requestedModelId);
  const hasCustomQuote = { value: params.get("custom") === "1" && Boolean(requestedModel) };
  const defaultModel = getMotorcycleById(DEFAULT_MODEL_ID) || motorcycles[0];
  const selectedModelId = requestedModel?.id || defaultModel.id;
  let selectedAccessoryIds = [];
  let selectedColorId = "";
  let pageMessage = "";
  let renderedImageSource = "";

  if (params.get("model") && !requestedModel) {
    pageMessage = "網址中的車款不存在，已改用預設車款。";
  }

  if (hasCustomQuote.value) {
    const rawIds = (params.get("accessories") || "").split(",").filter(Boolean);
    const imported = getAccessoriesByIds(rawIds, selectedModelId);
    selectedAccessoryIds = imported.map((accessory) => accessory.id);
    if (new Set(rawIds).size !== rawIds.length || selectedAccessoryIds.length !== rawIds.length) {
      pageMessage = "客製連結中有重複、無效或不相容的配件，已略過無效項目。";
    } else {
      pageMessage = "已載入客製車款與配件；價格依目前示範資料重新計算。";
    }

    const colorId = params.get("color");
    const colorExists = requestedModel.colors.some((color) => color.id === colorId);
    selectedColorId = colorExists ? colorId : requestedModel.colors[0].id;
    if (colorId && !colorExists) pageMessage = "客製車色無效，已使用此車款的預設車色。";
  }

  const state = {
    modelId: selectedModelId,
    colorId: selectedColorId,
  };

  function getModel() {
    return getMotorcycleById(state.modelId);
  }

  function setFieldError(key, message) {
    const input = elements[key];
    const error = inputErrors[key];
    input.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
  }

  function readNonNegativeNumber(key, label, maximum = Infinity, integer = false) {
    const input = elements[key];
    const value = input.value.trim() === "" ? Number.NaN : input.valueAsNumber;
    let message = "";
    if (!Number.isFinite(value)) message = `請輸入有效的${label}。`;
    else if (value < 0) message = `${label}不可小於 0。`;
    else if (value > maximum) message = `${label}不可高於 ${maximum}。`;
    else if (integer && !Number.isSafeInteger(value)) message = `${label}請輸入整數金額。`;
    setFieldError(key, message);
    return message ? null : value;
  }

  function renderModelOptions() {
    elements.model.replaceChildren();
    motorcycles.forEach((motorcycle) => {
      const option = document.createElement("option");
      option.value = motorcycle.id;
      option.textContent = `${motorcycle.brand}｜${motorcycle.model}｜${formatPrice(motorcycle.price)}`;
      elements.model.append(option);
    });
    elements.model.value = state.modelId;
  }

  function updateQuoteUrl() {
    const model = getModel();
    const color = model.colors.find((item) => item.id === state.colorId) || model.colors[0];
    const nextParams = new URLSearchParams();
    nextParams.set("model", model.id);
    nextParams.set("color", color.id);
    if (hasCustomQuote.value) {
      nextParams.set("custom", "1");
      nextParams.set("accessories", selectedAccessoryIds.join(","));
    }
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${nextParams.toString()}${window.location.hash}`,
    );
  }

  function renderModel() {
    const model = getModel();
    if (!model) {
      console.error(`購車試算找不到車款資料：${state.modelId}`);
      return null;
    }

    const color = model.colors.find((item) => item.id === state.colorId) || model.colors[0];
    state.colorId = color.id;
    elements.model.value = model.id;
    elements.modelSpecs.textContent =
      `${model.displacement} cc｜${model.horsepower} hp｜${model.weight} kg；車色：${color.name}`;
    const imageAlt = `${model.brand} ${model.model}示範車款照片`;
    if (renderedImageSource !== model.images[0].src) {
      setImageWithFallback(elements.image, model.images[0].src, imageAlt, MOTORCYCLE_IMAGE_FALLBACK);
      renderedImageSource = model.images[0].src;
    } else {
      elements.image.alt = imageAlt;
    }
    elements.vehiclePrice.textContent = formatPrice(model.price);
    elements.quoteMessage.textContent = hasCustomQuote.value
      ? "客製配置已匯入：車款、車色與配件使用識別資料讀取，並依本頁共用資料重新計價。"
      : "目前以所選車款基本價格試算；可由客製選車頁帶入配件組合。";
    elements.clearCustomButton.hidden = !hasCustomQuote.value;
    return model;
  }

  function renderAccessorySummary(model) {
    const selected = getAccessoriesByIds(selectedAccessoryIds, model.id);
    selectedAccessoryIds = selected.map((accessory) => accessory.id);
    const subtotal = calculateAccessorySubtotal(selectedAccessoryIds, model.id);
    elements.accessoryPrice.textContent = formatPrice(subtotal);
    elements.accessoryList.replaceChildren();

    if (selected.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "沒有帶入客製配件。";
      elements.accessoryList.append(empty);
    } else {
      selected.forEach((accessory) => {
        const item = document.createElement("li");
        item.textContent = `${accessory.name}｜${formatPrice(accessory.price)}`;
        elements.accessoryList.append(item);
      });
    }

    return subtotal;
  }

  function render() {
    const model = renderModel();
    if (!model) return;
    const accessorySubtotal = renderAccessorySummary(model);
    const feeValues = {
      insurance: readNonNegativeNumber("insurance", "保險費", Infinity, true),
      registration: readNonNegativeNumber("registration", "領牌費", Infinity, true),
      other: readNonNegativeNumber("other", "其他費用", Infinity, true),
      extraAccessory: readNonNegativeNumber("extraAccessory", "額外配件預算", Infinity, true),
    };
    const validFees = Object.values(feeValues).every(Number.isFinite);
    const feeTotal = validFees
      ? feeValues.insurance + feeValues.registration + feeValues.other + feeValues.extraAccessory
      : null;
    const feesSubtotal = Number.isSafeInteger(feeTotal) ? feeTotal : null;
    const purchaseTotalValue = feesSubtotal === null
      ? Number.NaN
      : model.price + accessorySubtotal + feesSubtotal;
    const purchaseTotal = Number.isSafeInteger(purchaseTotalValue) ? purchaseTotalValue : null;
    const calculationIssue = validFees && (feesSubtotal === null || purchaseTotal === null)
      ? "費用總額超出安全計算範圍，請調整金額。"
      : "";

    elements.insuranceLine.textContent = feeValues.insurance === null ? "請修正金額" : formatPrice(feeValues.insurance);
    elements.registrationLine.textContent =
      feeValues.registration === null ? "請修正金額" : formatPrice(feeValues.registration);
    elements.otherLine.textContent = feeValues.other === null ? "請修正金額" : formatPrice(feeValues.other);
    elements.extraAccessoryLine.textContent =
      feeValues.extraAccessory === null ? "請修正金額" : formatPrice(feeValues.extraAccessory);
    elements.feesSubtotal.textContent = feesSubtotal === null
      ? (validFees ? "超出安全計算範圍" : "請修正費用金額")
      : formatPrice(feesSubtotal);
    elements.totalBudget.textContent = purchaseTotal === null
      ? (calculationIssue || "請先修正費用欄位")
      : formatPrice(purchaseTotal);

    const availableBudget = readNonNegativeNumber("budget", "可用購車預算", Infinity, true);
    const downPayment = readNonNegativeNumber(
      "downPayment",
      "頭期款",
      purchaseTotal ?? Infinity,
      true,
    );
    const annualRate = readNonNegativeNumber("interestRate", "年利率", 100);
    const yearsValue = Number(elements.term.value);
    const validTerm = VALID_TERMS.has(yearsValue);
    setFieldError("term", validTerm ? "" : "請選擇 1 至 5 年的有效貸款年限。");
    const loanPrincipal = purchaseTotal !== null && downPayment !== null
      ? purchaseTotal - downPayment
      : null;
    const installment = loanPrincipal !== null && annualRate !== null && validTerm
      ? calculateInstallment(loanPrincipal, annualRate, yearsValue)
      : null;

    elements.downPaymentSummary.textContent =
      downPayment === null ? "請修正頭期款" : formatPrice(downPayment);
    elements.availableBudgetSummary.textContent =
      availableBudget === null ? "請修正可用預算" : formatPrice(availableBudget);
    elements.installmentCount.textContent = validTerm ? `${yearsValue * 12} 期` : "—";
    elements.loanAmount.textContent = loanPrincipal === null ? "—" : formatPrice(loanPrincipal);
    elements.monthlyPayment.textContent = installment ? formatPrice(installment.monthlyPayment, 2) : "—";
    elements.totalPayment.textContent = installment ? formatPrice(installment.totalRepayment) : "—";
    elements.totalInterest.textContent = installment ? formatPrice(installment.totalInterest) : "—";

    if (purchaseTotal === null || availableBudget === null) {
      elements.budgetStatus.textContent = purchaseTotal === null
        ? "請先修正費用欄位，再查看預算分析。"
        : "請輸入有效的可用購車預算。";
      elements.budgetDifference.textContent = "—";
    } else {
      const difference = availableBudget - purchaseTotal;
      elements.budgetStatus.textContent = difference >= 0 ? "預算足夠" : "預算不足";
      elements.budgetDifference.textContent = difference >= 0
        ? `剩餘預算：${formatPrice(difference)}`
        : `尚需補足：${formatPrice(Math.abs(difference))}`;
    }
    elements.projectedMonthlyOutflow.textContent = installment
      ? `預估每月貸款支出：${formatPrice(installment.monthlyPayment, 2)}`
      : "請確認頭期款、貸款利率及貸款年限。";

    const hasErrors = Object.values(inputErrors).some((error) => error.textContent);
    elements.status.textContent = hasErrors
      ? "部分輸入資料有誤，請依欄位旁的說明修正；原輸入內容已保留。"
      : calculationIssue || pageMessage;
  }

  function resetAmounts() {
    elements.insurance.value = String(DEFAULT_VALUES.insurance);
    elements.registration.value = String(DEFAULT_VALUES.registration);
    elements.other.value = String(DEFAULT_VALUES.other);
    elements.extraAccessory.value = String(DEFAULT_VALUES.extraAccessory);
    elements.budget.value = String(DEFAULT_VALUES.budget);
    elements.downPayment.value = String(DEFAULT_VALUES.downPayment);
    elements.interestRate.value = String(DEFAULT_VALUES.interestRate);
    elements.term.value = String(DEFAULT_VALUES.termYears);
    elements.copyFallback.hidden = true;
  }

  function buildBudgetText() {
    const model = getModel();
    const accessorySubtotal = calculateAccessorySubtotal(selectedAccessoryIds, model.id);
    const selected = getAccessoriesByIds(selectedAccessoryIds, model.id);
    const term = Number(elements.term.value);
    const loanValue = elements.loanAmount.textContent;
    return [
      "SPEED RIDER 購車預算試算（示範估算，非正式報價或核貸承諾）",
      `車款：${model.brand} ${model.model}`,
      `車輛基本價格：${formatPrice(model.price)}`,
      `客製配件：${selected.length ? selected.map((item) => `${item.name} ${formatPrice(item.price)}`).join("、") : "無"}`,
      `配件小計：${formatPrice(accessorySubtotal)}`,
      `保險費：${elements.insuranceLine.textContent}`,
      `領牌費：${elements.registrationLine.textContent}`,
      `其他費用：${elements.otherLine.textContent}`,
      `額外配件預算：${elements.extraAccessoryLine.textContent}`,
      `購車總預算：${elements.totalBudget.textContent}`,
      `可用購車預算：${elements.budget.value ? formatPrice(Number(elements.budget.value)) : "未輸入"}`,
      `頭期款：${elements.downPayment.value ? formatPrice(Number(elements.downPayment.value)) : "未輸入"}`,
      `預計貸款金額：${loanValue}`,
      `年利率示範值：${elements.interestRate.value}%`,
      `貸款年限：${VALID_TERMS.has(term) ? `${term} 年（${term * 12} 期）` : "未設定"}`,
      `預估每月付款：${elements.monthlyPayment.textContent}`,
      `總還款金額：${elements.totalPayment.textContent}`,
      `利息總額：${elements.totalInterest.textContent}`,
      "實際費用、貸款條件、利率、手續費及核貸結果依相關機構規定為準。",
    ].join("\n");
  }

  renderModelOptions();
  render();

  listenOnce(form, "submit", "calculator-submit", (event) => event.preventDefault());
  listenOnce(form, "input", "calculator-input", (event) => {
    if (event.target.matches('input[type="number"]')) {
      elements.copyFallback.hidden = true;
      render();
    }
  });
  listenOnce(form, "change", "calculator-change", (event) => {
    elements.copyFallback.hidden = true;
    if (event.target === elements.model) {
      const nextModel = getMotorcycleById(elements.model.value);
      if (!nextModel) {
        pageMessage = "請選擇有效車款。";
        render();
        return;
      }

      const currentIds = [...selectedAccessoryIds];
      selectedAccessoryIds = getAccessoriesByIds(currentIds, nextModel.id)
        .map((accessory) => accessory.id);
      state.modelId = nextModel.id;
      state.colorId = nextModel.colors[0].id;
      pageMessage = currentIds.length !== selectedAccessoryIds.length
        ? "車款已更新，不適用新車款的客製配件已移除。"
        : `已切換為 ${nextModel.model}。`;
      updateQuoteUrl();
    }
    render();
  });

  listenOnce(elements.resetButton, "click", "calculator-reset", () => {
    resetAmounts();
    pageMessage = hasCustomQuote.value
      ? "試算條件已重設，並保留目前匯入的客製車款與配件。"
      : "試算條件已恢復預設值。";
    render();
  });

  listenOnce(elements.clearCustomButton, "click", "calculator-clear-custom", () => {
    hasCustomQuote.value = false;
    state.modelId = defaultModel.id;
    state.colorId = defaultModel.colors[0].id;
    selectedAccessoryIds = [];
    window.history.replaceState(null, "", window.location.pathname);
    resetAmounts();
    pageMessage = "已清除客製資料，改用預設車款基本價格試算。";
    render();
  });

  listenOnce(elements.copyButton, "click", "calculator-copy", async () => {
    const text = buildBudgetText();
    try {
      if (await copyTextToClipboard(text)) {
        elements.copyFallback.hidden = true;
        pageMessage = "預算明細已複製。";
        render();
        return;
      }
    } catch (error) {
      console.warn("預算明細無法寫入剪貼簿。", error);
    }

    elements.copyFallback.hidden = false;
    elements.copyFallback.value = text;
    elements.copyFallback.focus();
    elements.copyFallback.select();
    pageMessage = "瀏覽器未允許剪貼簿存取；明細文字已選取，請手動複製。";
    render();
  });

  listenOnce(elements.printButton, "click", "calculator-print", () => {
    if (typeof window.print !== "function") {
      pageMessage = "此瀏覽器不支援列印功能。";
      render();
      return;
    }
    window.print();
  });
}

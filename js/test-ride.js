import { listenOnce, markInitialized, query } from "./utils.js";

const initialResultMessage =
  "此為前端示範表單，尚未連接預約服務；輸入資料不會送出或保存。";

function getFieldLabel(field) {
  const label = field.labels?.[0];
  return label?.textContent.trim() || field.name || "表單欄位";
}

function getPhoneFormatError(field) {
  if (!field.value.trim()) return "";
  const digits = field.value.replace(/\D/g, "");
  const allowedCharacters = /^[+\d()\s-]+$/.test(field.value);
  if (!allowedCharacters || digits.length < 8 || digits.length > 15) {
    return "請輸入 8 至 15 位數字，可包含國碼、空格、括號或連字號。";
  }

  return "";
}

function getFieldError(field) {
  if (field.id !== "riderPhone") return field.validationMessage;
  return getPhoneFormatError(field) || field.validationMessage;
}

export function initTestRide() {
  const form = query("#testRideForm");
  if (!form || !markInitialized(form, "test-ride-form")) return false;

  const errors = query("#testRideErrors");
  const result = query("#testRideResult");
  const submitButton = query('button[type="submit"]', form);
  const phone = query("#riderPhone", form);
  if (!errors || !result || !submitButton || !phone) return false;
  submitButton.disabled = false;

  let hasAttemptedSubmit = false;
  let completedCheck = false;

  const syncPhoneValidity = () => {
    phone.setCustomValidity(getPhoneFormatError(phone));
  };

  const renderErrors = () => {
    const invalidFields = Array.from(form.elements).filter((field) =>
      field instanceof HTMLElement
      && "willValidate" in field
      && field.willValidate
      && !field.validity.valid);
    const list = document.createElement("ul");

    form.querySelectorAll("input, select, textarea").forEach((field) => {
      const invalid = invalidFields.includes(field);
      if (invalid) {
        field.setAttribute("aria-invalid", "true");
        const descriptions = new Set(
          (field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean),
        );
        descriptions.add(errors.id);
        field.setAttribute("aria-describedby", [...descriptions].join(" "));
      } else {
        field.removeAttribute("aria-invalid");
        const descriptions = (field.getAttribute("aria-describedby") || "")
          .split(/\s+/)
          .filter((id) => id && id !== errors.id);
        if (descriptions.length > 0) field.setAttribute("aria-describedby", descriptions.join(" "));
        else field.removeAttribute("aria-describedby");
      }
    });

    invalidFields.forEach((field) => {
      const item = document.createElement("li");
      item.textContent = `${getFieldLabel(field)}：${getFieldError(field)}`;
      list.append(item);
    });
    errors.replaceChildren(...(invalidFields.length > 0 ? [list] : []));
    return invalidFields;
  };

  listenOnce(form, "input", "test-ride-input", () => {
    syncPhoneValidity();
    completedCheck = false;
    if (hasAttemptedSubmit) renderErrors();
  });
  listenOnce(form, "change", "test-ride-change", () => {
    completedCheck = false;
    if (hasAttemptedSubmit) renderErrors();
  });
  listenOnce(form, "submit", "test-ride-submit", (event) => {
    event.preventDefault();
    syncPhoneValidity();
    hasAttemptedSubmit = true;

    if (completedCheck) {
      result.querySelector("p").textContent =
        "這份表單資料已完成格式檢查；本網站未連接預約服務，資料沒有送出或保存。";
      return;
    }

    const invalidFields = renderErrors();
    if (invalidFields.length > 0 || !form.checkValidity()) {
      result.querySelector("p").textContent = "請先修正表單錯誤，再重新檢查資料。";
      invalidFields[0]?.focus();
      return;
    }

    completedCheck = true;
    result.querySelector("p").textContent =
      "表單資料格式檢查完成。本頁為前端示範，未連接預約服務；資料未送出亦未保存。";
  });
  listenOnce(form, "reset", "test-ride-reset", () => {
    window.setTimeout(() => {
      hasAttemptedSubmit = false;
      completedCheck = false;
      errors.replaceChildren();
      form.querySelectorAll("[aria-invalid], [aria-describedby]").forEach((field) => {
        field.removeAttribute("aria-invalid");
        const descriptions = (field.getAttribute("aria-describedby") || "")
          .split(/\s+/)
          .filter((id) => id && id !== errors.id);
        if (descriptions.length > 0) field.setAttribute("aria-describedby", descriptions.join(" "));
        else field.removeAttribute("aria-describedby");
      });
      syncPhoneValidity();
      result.querySelector("p").textContent = initialResultMessage;
    });
  });

  syncPhoneValidity();
  result.querySelector("p").textContent = initialResultMessage;
  return true;
}
import { listenOnce, markInitialized, query } from "./utils.js";

export function initContactForm() {
  const form = query("#contactForm");
  if (!form || !markInitialized(form, "contact-form")) return false;

  const status = query("#contactStatus", form);
  const submitButton = query('button[type="submit"]', form);
  if (!status || !submitButton) return false;

  let hasAttemptedSubmit = false;
  let completedCheck = false;
  submitButton.disabled = false;

  const renderErrors = () => {
    const invalidFields = Array.from(form.elements).filter((field) =>
      field instanceof HTMLElement
      && "willValidate" in field
      && field.willValidate
      && !field.validity.valid);
    const list = document.createElement("ul");

    form.querySelectorAll("input, textarea").forEach((field) => {
      if (invalidFields.includes(field)) {
        field.setAttribute("aria-invalid", "true");
        const descriptions = new Set(
          (field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean),
        );
        descriptions.add(status.id);
        field.setAttribute("aria-describedby", [...descriptions].join(" "));
      } else {
        field.removeAttribute("aria-invalid");
        const descriptions = (field.getAttribute("aria-describedby") || "")
          .split(/\s+/)
          .filter((id) => id && id !== status.id);
        if (descriptions.length > 0) field.setAttribute("aria-describedby", descriptions.join(" "));
        else field.removeAttribute("aria-describedby");
      }
    });

    invalidFields.forEach((field) => {
      const item = document.createElement("li");
      const label = field.labels?.[0]?.textContent.trim() || field.name || "表單欄位";
      item.textContent = `${label}：${field.validationMessage}`;
      list.append(item);
    });
    status.replaceChildren(...(invalidFields.length > 0 ? [list] : []));
    return invalidFields;
  };

  listenOnce(form, "input", "contact-form-input", () => {
    completedCheck = false;
    if (hasAttemptedSubmit) renderErrors();
  });
  listenOnce(form, "change", "contact-form-change", () => {
    completedCheck = false;
    if (hasAttemptedSubmit) renderErrors();
  });
  listenOnce(form, "submit", "contact-form-submit", (event) => {
    event.preventDefault();
    hasAttemptedSubmit = true;

    if (completedCheck) {
      status.textContent =
        "內容已完成格式檢查；本網站未連接訊息寄送服務，資料沒有送出或保存。";
      return;
    }

    const invalidFields = renderErrors();
    if (invalidFields.length > 0 || !form.checkValidity()) {
      status.prepend(document.createTextNode("請先修正以下欄位："));
      invalidFields[0]?.focus();
      return;
    }

    completedCheck = true;
    status.textContent =
      "訊息格式檢查完成。本頁為前端示範，未連接寄送服務；訊息未送出亦未保存。";
  });

  status.textContent = "此為前端示範表單，未連接訊息寄送服務；資料不會送出或保存。";
  return true;
}

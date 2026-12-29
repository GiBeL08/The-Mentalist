const BOT_TOKEN = "9251711578:AAEc3vRFExICMcVgSHH98xXU1GBy9F7UwuI";
const CHAT_ID = "@CBI_Group";

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const formatTelegramMessage = ({ name, email, message }) => {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);

  return [
    "🚨 <b>Новое дело · CBI</b>",
    "",
    `<b>Имя:</b> ${safeName}`,
    `<b>Email:</b> <code>${safeEmail}</code>`,
    "",
    "<b>Сообщение:</b>",
    safeMessage,
  ].join("\n");
};

const postRequest = async (data) => {
  const send = (payload) =>
    fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((response) => response.json());

  const result = await send({
    chat_id: CHAT_ID,
    text: formatTelegramMessage(data),
    parse_mode: "HTML",
    disable_web_page_preview: true,
  });

  if (
    !result.ok &&
    /parse entities|can't parse/i.test(result.description || "")
  ) {
    return send({
      chat_id: CHAT_ID,
      text: [
        "Новое дело · CBI",
        "",
        `Имя: ${data.name}`,
        `Email: ${data.email}`,
        "",
        "Сообщение:",
        data.message,
      ].join("\n"),
      disable_web_page_preview: true,
    });
  }

  return result;
};

// ---------- Модальное окно ----------
const modalHTML = `
  <div class="modal" id="contact-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-hidden="true">
    <div class="modal__window">
      <button class="modal__close" type="button" aria-label="Закрыть окно" data-modal-close>×</button>

      <div class="modal__meta">
        <span class="modal__case">Дело № 0000</span>
        <span class="modal__stamp">Конфиденциально</span>
      </div>

      <p class="label">Новое дело</p>
      <h2 class="modal__title" id="modal-title">Написать в CBI</h2>

      <form id="contact-form" novalidate>
        <div class="modal__field">
          <label for="modal-name">Имя</label>
          <input id="modal-name" type="text" placeholder="Как к вам обращаться" />
          <p class="modal__error" id="modal-name-error"></p>
        </div>
        <div class="modal__field">
          <label for="modal-email">Email</label>
          <input id="modal-email" type="email" placeholder="name@example.com" />
          <p class="modal__error" id="modal-email-error"></p>
        </div>
        <div class="modal__field">
          <label for="modal-message">Сообщение</label>
          <textarea id="modal-message" rows="4" placeholder="Опишите, что вы заметили"></textarea>
          <p class="modal__error" id="modal-message-error"></p>
        </div>

        <p class="modal__status" role="status" aria-live="polite"></p>

        <div class="modal__actions">
          <button class="button button--red" type="submit">Отправить</button>
          <button class="button" type="button" data-modal-close>Отмена</button>
        </div>
      </form>
    </div>
  </div>
`;

document.body.insertAdjacentHTML("beforeend", modalHTML);

const modal = document.querySelector("#contact-modal");
const form = document.querySelector("#contact-form");
const formFields = form.querySelectorAll("input, textarea");
const formStatus = form.querySelector(".modal__status");
let lastFocused = null;

// ---------- Валидация формы ----------
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validators = {
  "modal-name": (value) => {
    if (!value) return "Введите имя";
    if (value.length < 2) return "Имя слишком короткое: минимум 2 символа";
    if (/\d/.test(value)) return "В имени не должно быть цифр";
    return "";
  },
  "modal-email": (value) => {
    if (!value) return "Введите email";
    if (!emailPattern.test(value)) return "Формат email: name@example.com";
    return "";
  },
  "modal-message": (value) => {
    if (!value) return "Напишите сообщение";
    if (value.length < 10)
      return "Сообщение слишком короткое: минимум 10 символов";
    return "";
  },
};

const showError = (field, message) => {
  document.querySelector(`#${field.id}-error`).textContent = message;
  field.classList.toggle("is-invalid", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
};

const validateField = (field) => {
  const message = validators[field.id](field.value.trim());
  showError(field, message);
  return message === "";
};

const resetForm = () => {
  form.reset();
  formFields.forEach((field) => {
    showError(field, "");
    field.removeAttribute("aria-invalid");
  });
  formStatus.textContent = "";
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const results = [...formFields].map(validateField);

  if (results.every(Boolean)) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const payload = {
      name: form.querySelector("#modal-name").value.trim(),
      email: form.querySelector("#modal-email").value.trim(),
      message: form.querySelector("#modal-message").value.trim(),
    };

    submitBtn.disabled = true;
    formStatus.textContent = "Отправка дела...";

    try {
      const result = await postRequest(payload);

      if (!result.ok) {
        throw new Error(result.description || "Ошибка Telegram API");
      }

      form.reset();
      formStatus.textContent = "Дело принято. Мы изучим ваше сообщение.";
    } catch (error) {
      formStatus.textContent =
        "Не удалось отправить сообщение. Попробуйте позже.";
      console.error(error);
    } finally {
      submitBtn.disabled = false;
    }
  } else {
    formStatus.textContent = "";
    form.querySelector(".is-invalid").focus();
  }
});

form.addEventListener("input", (e) => {
  formStatus.textContent = "";
  if (e.target.classList.contains("is-invalid")) validateField(e.target);
});

// ---------- Открытие и закрытие ----------
const openModal = () => {
  lastFocused = document.activeElement;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  modal.querySelector(".modal__close").focus();
};

const closeModal = () => {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  resetForm();
  if (lastFocused) lastFocused.focus();
};

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-modal-open]")) {
    openModal();
  } else if (e.target.closest("[data-modal-close]") || e.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
});

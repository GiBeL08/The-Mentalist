// ---------- Тема (светлая / тёмная) ----------
const THEME_KEY = "theme";
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const readSavedTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
};

// если тему ни разу не выбирали, берём настройку системы
const getTheme = () =>
  readSavedTheme() || (darkQuery.matches ? "dark" : "light");

const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
};

applyTheme(getTheme());

const header = document.querySelector("header");

// const isMainPage = window.location.pathname.includes("index");
const isMainPage = !window.location.pathname.includes("/pages/");

const links = [
  { title: "О сериале", href: "pages/about.html" },
  { title: "Команда", href: "pages/team.html" },
  { title: "Сезоны", href: "pages/seasons.html" },
  { title: "Красный Джон", href: "pages/red_john.html" },
  { title: "Детали", href: "pages/details.html" },
  { title: "Расследование", href: "pages/investigation.html" },
];

const generateLinks = () => {
  return links
    .map((link) => {
      return `<a href="${isMainPage ? link.href : "../" + link.href}">${link.title}</a>`;
    })
    .join("");
};

const generateHeader = () => {
  header.innerHTML = `
  <div class="container header__inner">
    <a class="logo" href="${isMainPage ? "index.html" : "../index.html"}">Мента<span>лист</span></a>
      <nav class="nav" aria-label="Основная навигация">
        ${generateLinks()}
      </nav>
  </div>
    `;
};

generateHeader();

const footer = document.querySelector("footer");
const footerBase = isMainPage ? "" : "../";

const generateFooterLinks = () => {
  return links
    .map(
      (link) =>
        `<li><a href="${footerBase}${link.href}">${link.title}</a></li>`,
    )
    .join("");
};

const generateFooter = () => {
  footer.innerHTML = `
  <div class="container footer__main">
    <div class="footer__brand">
      <a class="logo" href="${footerBase}index.html">Мента<span>лист</span></a>
      <p class="footer__tagline">Он не читает мысли.<br />Он замечает всё.</p>
      <p class="footer__about">
        Неофициальный фан-сайт о детективном сериале: герои, сезоны
        и главная загадка Красного Джона.
      </p>
      <ul class="footer__chips">
        <li>CBS</li>
        <li>2008–2015</li>
        <li>7 сезонов</li>
        <li>151 серия</li>
      </ul>
      <button class="button footer__contact" type="button" data-modal-open>Связаться</button>
    </div>

    <nav class="footer__col" aria-label="Разделы сайта">
      <h3 class="footer__title">Разделы</h3>
      <ul class="footer__list">
        ${generateFooterLinks()}
      </ul>
    </nav>

    <div class="footer__col">
      <h3 class="footer__title">Досье</h3>
      <dl class="footer__facts">
        <div><dt>Оригинал</dt><dd>The Mentalist</dd></div>
        <div><dt>Канал</dt><dd>CBS</dd></div>
        <div><dt>Создатель</dt><dd>Бруно Хеллер</dd></div>
        <div><dt>Премьера</dt><dd>23.09.2008</dd></div>
        <div><dt>Финал</dt><dd>18.02.2015</dd></div>
      </dl>
    </div>

    <aside class="footer__case">
      <p class="footer__title">Дело не закрыто</p>
      <h3>Красный Джон</h3>
      <p>Неуловимый убийца, ради которого Джейн пришёл в CBI.</p>
      <a class="button button--red" href="${footerBase}pages/red_john.html">Открыть дело</a>
    </aside>
  </div>

  <div class="footer__bottom">
    <div class="container footer__bottom-inner">
      <p>© ${new Date().getFullYear()} Менталист. Неофициальный фан-сайт, права на сериал принадлежат их владельцам.</p>
      <a class="footer__top" href="#">Наверх ↑</a>
    </div>
  </div>

  <span class="footer__mark" aria-hidden="true">Менталист</span>
  `;
};

if (footer) generateFooter();

const headerInner = header.querySelector(".header__inner");
const mainNav = header.querySelector(".nav");

if (headerInner && mainNav) {
  const burger = document.createElement("button");
  burger.className = "burger";
  burger.type = "button";
  burger.setAttribute("aria-label", "Открыть меню");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-controls", "main-nav");
  burger.innerHTML = "<span></span><span></span><span></span>";
  mainNav.id = "main-nav";
  headerInner.insertBefore(burger, mainNav);

  // кнопка переключения темы
  const themeToggle = document.createElement("button");
  themeToggle.className = "theme-toggle";
  themeToggle.type = "button";
  themeToggle.innerHTML = `
    <svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" />
    </svg>
    <svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </svg>
  `;
  headerInner.insertBefore(themeToggle, burger);

  const updateThemeToggle = () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Включить светлую тему" : "Включить тёмную тему",
    );
    themeToggle.title = isDark ? "Светлая тема" : "Тёмная тема";
  };

  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    updateThemeToggle();
  });

  // тема изменилась в другой вкладке
  window.addEventListener("storage", (e) => {
    if (e.key === THEME_KEY) {
      applyTheme(getTheme());
      updateThemeToggle();
    }
  });

  // пользователь не выбирал тему сам: следим за системной
  darkQuery.addEventListener("change", () => {
    if (!readSavedTheme()) {
      applyTheme(getTheme());
      updateThemeToggle();
    }
  });

  updateThemeToggle();

  const setMenu = (open) => {
    header.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  };

  burger.addEventListener("click", () =>
    setMenu(!header.classList.contains("is-open")),
  );

  mainNav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (!header.contains(e.target)) setMenu(false);
  });
  window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });

  const here = window.location.pathname.split("/").pop();
  mainNav.querySelectorAll("a").forEach((a) => {
    if (a.getAttribute("href").split("/").pop() === here)
      a.setAttribute("aria-current", "page");
  });
}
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

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const results = [...formFields].map(validateField);

  if (results.every(Boolean)) {
    form.reset();
    formStatus.textContent = "Дело принято. Мы изучим ваше сообщение.";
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

const tabSliderButtons = document.querySelectorAll(".tabs__btn");
const tabSliderPanel = document.querySelectorAll(".slider__panel");

const hide = () => {
  tabSliderButtons.forEach((button) => {
    button.classList.remove("is-active");
  });

  tabSliderPanel.forEach((panel) => {
    panel.classList.remove("is-active");
  });
};

const show = (i) => {
  tabSliderButtons[i].classList.add("is-active");
  tabSliderPanel[i].classList.add("is-active");
};

hide();
show(0);

tabSliderButtons.forEach((button, index) => {
  button.onclick = () => {
    hide();
    show(index);
  };
});

const sliderPrev = document.querySelector("#slider-prev");
const sliderNext = document.querySelector("#slider-next");
const sliderCurrent = document.querySelector("#slider-current");

const updateSliderNavigation = () => {
  const activeIndex = [...tabSliderPanel].findIndex((panel) =>
    panel.classList.contains("is-active"),
  );

  sliderCurrent.textContent = String(activeIndex + 1).padStart(2, "0");

  sliderPrev.disabled = activeIndex === 0;
  sliderNext.disabled = activeIndex === tabSliderPanel.length - 1;
};

const changeSlide = (direction) => {
  const activeIndex = [...tabSliderPanel].findIndex((panel) =>
    panel.classList.contains("is-active"),
  );

  const nextIndex = activeIndex + direction;

  if (nextIndex < 0 || nextIndex >= tabSliderPanel.length) {
    return;
  }

  hide();
  show(nextIndex);
  updateSliderNavigation();
};

sliderPrev.addEventListener("click", () => {
  changeSlide(-1);
});

sliderNext.addEventListener("click", () => {
  changeSlide(1);
});

tabSliderButtons.forEach((button) => {
  button.addEventListener("click", updateSliderNavigation);
});

updateSliderNavigation();

const sliderTrack = document.querySelector(".slider__track");

const setSliderHeight = () => {
  const maxHeight = Math.max(
    ...[...tabSliderPanel].map((panel) => {
      const previousDisplay = panel.style.display;

      panel.style.display = "block";
      const height = panel.scrollHeight;
      panel.style.display = previousDisplay;

      return height;
    }),
  );

  sliderTrack.style.minHeight = `${maxHeight}px`;
};

setSliderHeight();

window.addEventListener("resize", setSliderHeight);

// --- Свайп на мобилке ---
const sliderViewport = document.querySelector(".slider__viewport");
const mobileSlider = window.matchMedia("(max-width: 700px)");
let sliderScrollLock = false;
let sliderLockTimer;
let sliderIdleTimer;
let sliderTicking = false;

const getActiveIndex = () =>
  [...tabSliderPanel].findIndex((panel) =>
    panel.classList.contains("is-active"),
  );

// высоту подгоняем только когда свайп закончился
const fitSliderViewport = () => {
  if (!mobileSlider.matches) {
    sliderViewport.style.height = "";
    return;
  }

  sliderViewport.style.height = `${tabSliderPanel[getActiveIndex()].offsetHeight}px`;
};

const syncSliderWithScroll = () => {
  sliderTicking = false;

  const index = Math.round(
    sliderViewport.scrollLeft / sliderViewport.clientWidth,
  );

  if (index !== getActiveIndex() && tabSliderPanel[index]) {
    hide();
    show(index);
    updateSliderNavigation();
  }
};

sliderViewport.addEventListener(
  "scroll",
  () => {
    if (!mobileSlider.matches || sliderScrollLock) {
      return;
    }

    if (!sliderTicking) {
      sliderTicking = true;
      requestAnimationFrame(syncSliderWithScroll);
    }

    clearTimeout(sliderIdleTimer);
    sliderIdleTimer = setTimeout(fitSliderViewport, 120);
  },
  { passive: true },
);

tabSliderButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    if (!mobileSlider.matches) {
      return;
    }

    sliderScrollLock = true;
    clearTimeout(sliderLockTimer);
    sliderLockTimer = setTimeout(() => {
      sliderScrollLock = false;
      fitSliderViewport();
    }, 500);

    sliderViewport.scrollTo({
      left: index * sliderViewport.clientWidth,
      behavior: "smooth",
    });
  });
});

window.addEventListener("resize", fitSliderViewport);
fitSliderViewport();

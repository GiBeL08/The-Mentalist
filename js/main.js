// ---------- Тема (светлая / тёмная) ----------
const themeKey = "theme";
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const readSavedTheme = () => {
  try {
    const saved = localStorage.getItem(themeKey);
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
  if (!header) return;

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

const headerInner = header?.querySelector(".header__inner");
const mainNav = header?.querySelector(".nav");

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
      localStorage.setItem(themeKey, next);
    } catch {}
    updateThemeToggle();
  });

  // тема изменилась в другой вкладке
  window.addEventListener("storage", (e) => {
    if (e.key === themeKey) {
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

// ---------- Слайдер (если есть на странице) ----------
const tabSliderButtons = document.querySelectorAll(".tabs__btn");
const tabSliderPanel = document.querySelectorAll(".slider__panel");
const sliderPrev = document.querySelector("#slider-prev");
const sliderNext = document.querySelector("#slider-next");
const sliderCurrent = document.querySelector("#slider-current");
const sliderTrack = document.querySelector(".slider__track");
const sliderViewport = document.querySelector(".slider__viewport");

if (tabSliderButtons.length && tabSliderPanel.length) {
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

  const getActiveIndex = () =>
    [...tabSliderPanel].findIndex((panel) =>
      panel.classList.contains("is-active"),
    );

  const updateSliderNavigation = () => {
    const activeIndex = getActiveIndex();

    if (sliderCurrent) {
      sliderCurrent.textContent = String(activeIndex + 1).padStart(2, "0");
    }
    if (sliderPrev) sliderPrev.disabled = activeIndex === 0;
    if (sliderNext) {
      sliderNext.disabled = activeIndex === tabSliderPanel.length - 1;
    }
  };

  const changeSlide = (direction) => {
    const activeIndex = getActiveIndex();
    const nextIndex = activeIndex + direction;

    if (nextIndex < 0 || nextIndex >= tabSliderPanel.length) {
      return;
    }

    hide();
    show(nextIndex);
    updateSliderNavigation();
  };

  hide();
  show(0);

  tabSliderButtons.forEach((button, index) => {
    button.onclick = () => {
      hide();
      show(index);
      updateSliderNavigation();
    };
  });

  sliderPrev?.addEventListener("click", () => changeSlide(-1));
  sliderNext?.addEventListener("click", () => changeSlide(1));
  updateSliderNavigation();

  const setSliderHeight = () => {
    if (!sliderTrack) return;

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
  if (sliderViewport) {
    const mobileSlider = window.matchMedia("(max-width: 700px)");
    let sliderScrollLock = false;
    let sliderLockTimer;
    let sliderIdleTimer;
    let sliderTicking = false;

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
  }
}

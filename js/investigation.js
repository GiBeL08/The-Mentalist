/* =========================================================
   Игра «Ночь в театре» — доска улик
   Весь код в одной функции, чтобы не конфликтовать
   с переменными из main.js (header, footer, links).
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Данные дела ---------- */
  const evidence = [
    {
      id: "clock",
      title: "Часы директора",
      text: "Стекло разбито, стрелки застыли на 22:10.",
      start: [0.0, 0.03],
      rot: -2,
    },
    {
      id: "note",
      title: "Записка",
      text: "«Жду в кабинете в 22:00. Принесите книгу выручки. В. Л.»",
      start: [0.34, 0.09],
      rot: 1.5,
    },
    {
      id: "ledger",
      title: "Книга выручки",
      text: "Её ведёт администратор. Из книги вырваны листы за три месяца.",
      start: [0.67, 0.02],
      rot: -1,
    },
    {
      id: "cufflink",
      title: "Запонка",
      text: "Серебряная запонка с гравировкой «П. Г.» лежала под столом.",
      start: [1.0, 0.1],
      rot: 2,
    },
    {
      id: "camera",
      title: "Запись со сцены",
      text: "22:00–22:20: на сцене Инга Ветрова, у кулис Марта Седова подаёт актёру плащ.",
      start: [0.02, 0.62],
      rot: 1.5,
    },
    {
      id: "bar",
      title: "Чек из бара",
      text: "Бар на другом конце квартала. Время 22:05, подпись А. Беляева.",
      start: [0.36, 0.7],
      rot: -2,
    },
    {
      id: "keys",
      title: "Журнал ключей",
      text: "Ключ от кабинета директора выдан в 21:50. Подпись «П. Г.».",
      start: [0.69, 0.6],
      rot: 1,
    },
    {
      id: "cloak",
      title: "Тёмный плащ",
      text: "Из костюмерной. На рукаве тёмное пятно.",
      start: [0.98, 0.68],
      rot: -1.5,
    },
  ];

  const suspects = [
    {
      id: "belyaev",
      name: "Артур Беляев",
      role: "Режиссёр",
      said: "Вышел из театра «подышать» около 22:00 и вернулся к 22:40.",
    },
    {
      id: "vetrova",
      name: "Инга Ветрова",
      role: "Актриса",
      said: "Репетировала финал и никуда не уходила со сцены. Свидетелей нет.",
    },
    {
      id: "gromov",
      name: "Павел Громов",
      role: "Администратор",
      said: "До 22:30 сводил кассу у себя в конторе.",
    },
    {
      id: "sedova",
      name: "Марта Седова",
      role: "Костюмер",
      said: "Весь вечер помогала актёрам за кулисами.",
    },
  ];

  const culprit = "gromov";

  // effect: "clear" снимает подозрение, "blame" добавляет
  const links = [
    {
      id: "L1",
      a: "clock",
      b: "camera",
      suspect: "vetrova",
      effect: "clear",
      text: "Директор погиб в 22:10, а Инга в это время была на сцене на камеру. Она не могла быть в кабинете.",
    },
    {
      id: "L2",
      a: "clock",
      b: "bar",
      suspect: "belyaev",
      effect: "clear",
      text: "В 22:05 Беляев расплачивался в баре на другом конце квартала. За пять минут он бы не вернулся.",
    },
    {
      id: "L3",
      a: "cloak",
      b: "camera",
      suspect: "sedova",
      effect: "clear",
      text: "Пятно на плаще — театральная краска: плащ был в сцене, а Марта подавала его актёру на глазах у камеры.",
    },
    {
      id: "L4",
      a: "note",
      b: "ledger",
      suspect: "gromov",
      effect: "blame",
      text: "Директор требовал принести книгу выручки. Он подозревал растрату, а книгу ведёт администратор.",
    },
    {
      id: "L5",
      a: "note",
      b: "keys",
      suspect: "gromov",
      effect: "blame",
      text: "Встреча назначена на 22:00, а ключ от кабинета Громов взял на десять минут раньше.",
    },
    {
      id: "L6",
      a: "cufflink",
      b: "ledger",
      suspect: "gromov",
      effect: "blame",
      text: "Запонка Громова лежала у стола директора, и именно из его книги вырваны листы.",
    },
  ];

  const MIN_LINKS = 3;

  /* ---------- Элементы ---------- */
  const board = document.getElementById("board");
  const svg = document.getElementById("threads");
  const suspectsEl = document.getElementById("suspects");
  const notesEl = document.getElementById("notes");
  const toastEl = document.getElementById("toast");
  const accuseBtn = document.getElementById("accuse");
  const accuseHint = document.getElementById("accuse-hint");
  const statFound = document.getElementById("stat-found");
  const statMiss = document.getElementById("stat-miss");
  const statTotal = document.getElementById("stat-total");
  const dialog = document.getElementById("verdict");
  const dialogBox = document.getElementById("verdict-box");

  if (!board) return;

  /* ---------- Состояние ---------- */
  let selected = null; // id выбранной улики
  let found = new Set(); // найденные связи
  let lines = []; // нити: { a, b, kind }
  let misses = 0;
  let finished = false;
  let zTop = 10;
  let toastTimer = null;
  const pos = {}; // положение карточек (доли от 0 до 1)
  const cards = {};
  const state = {}; // состояние подозреваемых

  const canDrag = () => window.matchMedia("(min-width: 861px)").matches;

  /* ---------- Создание карточек ---------- */
  evidence.forEach((item, i) => {
    const card = document.createElement("article");
    card.className = "clue";
    card.dataset.id = item.id;
    card.style.setProperty("--rot", item.rot + "deg");
    card.innerHTML =
      '<button class="pin" type="button" aria-label="Выбрать улику: ' +
      item.title +
      '"></button>' +
      '<span class="clue__n">Улика ' +
      String(i + 1).padStart(2, "0") +
      "</span>" +
      '<h3 class="clue__title">' +
      item.title +
      "</h3>" +
      '<p class="clue__text">' +
      item.text +
      "</p>";
    board.appendChild(card);
    cards[item.id] = card;

    card.querySelector(".pin").addEventListener("click", () => onPin(item.id));
    enableDrag(card, item.id);
  });

  statTotal.textContent = links.length;

  /* ---------- Раскладка ---------- */
  function resetPositions() {
    evidence.forEach((item) => {
      pos[item.id] = { x: item.start[0], y: item.start[1] };
    });
  }

  function layout() {
    const drag = canDrag();
    board.classList.toggle("is-free", drag);

    evidence.forEach((item) => {
      const card = cards[item.id];
      if (drag) {
        const bw = board.clientWidth - card.offsetWidth;
        const bh = board.clientHeight - card.offsetHeight;
        card.style.left = Math.max(0, pos[item.id].x * bw) + "px";
        card.style.top = Math.max(0, pos[item.id].y * bh) + "px";
      } else {
        card.style.left = "";
        card.style.top = "";
      }
    });
    draw();
  }

  /* ---------- Перетаскивание ---------- */
  function enableDrag(card, id) {
    let drag = null;

    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".pin") || !canDrag()) return;
      const rect = card.getBoundingClientRect();
      drag = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
      card.setPointerCapture(e.pointerId);
      card.classList.add("is-drag");
      card.style.zIndex = ++zTop;
    });

    card.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const b = board.getBoundingClientRect();
      const maxX = board.clientWidth - card.offsetWidth;
      const maxY = board.clientHeight - card.offsetHeight;
      const x = Math.min(Math.max(e.clientX - b.left - drag.dx, 0), maxX);
      const y = Math.min(Math.max(e.clientY - b.top - drag.dy, 0), maxY);
      card.style.left = x + "px";
      card.style.top = y + "px";
      pos[id] = { x: maxX ? x / maxX : 0, y: maxY ? y / maxY : 0 };
      draw();
    });

    const stop = () => {
      drag = null;
      card.classList.remove("is-drag");
    };
    card.addEventListener("pointerup", stop);
    card.addEventListener("pointercancel", stop);
  }

  /* ---------- Нити ---------- */
  function pinCenter(id) {
    const pin = cards[id].querySelector(".pin").getBoundingClientRect();
    const b = board.getBoundingClientRect();
    return {
      x: pin.left - b.left + pin.width / 2,
      y: pin.top - b.top + pin.height / 2,
    };
  }

  function draw() {
    svg.setAttribute("width", board.clientWidth);
    svg.setAttribute("height", board.clientHeight);
    svg.innerHTML = "";

    lines.forEach((line) => {
      const p1 = pinCenter(line.a);
      const p2 = pinCenter(line.b);
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2 + 14 + dist * 0.07;

      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      path.setAttribute(
        "d",
        "M" +
          p1.x +
          " " +
          p1.y +
          " Q" +
          mx +
          " " +
          my +
          " " +
          p2.x +
          " " +
          p2.y,
      );
      path.setAttribute("class", "thread thread--" + line.kind);
      svg.appendChild(path);
    });
  }

  /* ---------- Выбор булавок ---------- */
  function mark(id, on) {
    cards[id].classList.toggle("is-selected", on);
  }

  function onPin(id) {
    if (finished) return;

    if (!selected) {
      selected = id;
      mark(id, true);
      say("Выберите вторую улику.");
      return;
    }

    if (selected === id) {
      mark(id, false);
      selected = null;
      say("");
      return;
    }

    const a = selected;
    mark(a, false);
    selected = null;
    tryLink(a, id);
  }

  function tryLink(a, b) {
    const link = links.find(
      (l) => (l.a === a && l.b === b) || (l.a === b && l.b === a),
    );

    if (link && found.has(link.id)) {
      say("Эта связь уже есть на доске.");
      return;
    }

    if (link) {
      found.add(link.id);
      lines.push({ a: a, b: b, kind: "ok" });
      applyLink(link);
      say("Связь найдена!");
    } else {
      misses++;
      const bad = { a: a, b: b, kind: "bad" };
      lines.push(bad);
      say("Здесь связи нет.");
      setTimeout(() => {
        lines = lines.filter((l) => l !== bad);
        draw();
      }, 900);
    }

    draw();
    updateStats();
  }

  /* ---------- Выводы и подозреваемые ---------- */
  function applyLink(link) {
    if (link.effect === "clear") state[link.suspect].cleared = true;
    else state[link.suspect].marks++;

    const empty = notesEl.querySelector(".notes__empty");
    if (empty) empty.remove();

    const li = document.createElement("li");
    li.className = "notes__item notes__item--" + link.effect;
    li.textContent = link.text;
    notesEl.appendChild(li);

    renderSuspects();
  }

  function renderSuspects() {
    suspectsEl.innerHTML = "";
    suspects.forEach((s) => {
      const st = state[s.id];
      let badge = "Алиби не проверено";
      let cls = "";
      if (st.cleared) {
        badge = "Алиби подтверждено";
        cls = " is-cleared";
      } else if (st.marks > 0) {
        badge = "Под подозрением ×" + st.marks;
        cls = " is-hot";
      }

      const li = document.createElement("li");
      li.className = "suspect" + cls;
      li.innerHTML =
        '<p class="suspect__name">' +
        s.name +
        " <small>" +
        s.role +
        "</small></p>" +
        '<p class="suspect__said">' +
        s.said +
        "</p>" +
        '<span class="suspect__badge">' +
        badge +
        "</span>";
      suspectsEl.appendChild(li);
    });
  }

  function updateStats() {
    statFound.textContent = found.size;
    statMiss.textContent = misses;
    const ready = found.size >= MIN_LINKS && !finished;
    accuseBtn.disabled = !ready;
    accuseHint.textContent = ready
      ? "Можно предъявить обвинение."
      : "Нужно найти хотя бы " + MIN_LINKS + " связи.";
  }

  function say(text) {
    toastEl.textContent = text;
    clearTimeout(toastTimer);
    if (text) toastTimer = setTimeout(() => (toastEl.textContent = ""), 2500);
  }

  /* ---------- Обвинение ---------- */
  accuseBtn.addEventListener("click", () => {
    dialogBox.innerHTML =
      '<p class="label">Обвинение</p>' +
      '<h2 class="verdict__title">Кто виновен?</h2>' +
      '<p class="verdict__text">Выбирайте внимательно: право на ошибку у вас одно.</p>' +
      '<div class="verdict__list">' +
      suspects
        .map(
          (s) =>
            '<button class="verdict__pick" type="button" data-id="' +
            s.id +
            '">' +
            s.name +
            "<small>" +
            s.role +
            "</small></button>",
        )
        .join("") +
      "</div>" +
      '<button class="verdict__close" type="button" data-close>Вернуться к доске</button>';
    dialog.showModal();
  });

  dialogBox.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-id]");
    if (pick) return accuse(pick.dataset.id);
    if (e.target.closest("[data-close]")) return dialog.close();
    if (e.target.closest("[data-restart]")) {
      dialog.close();
      restart();
    }
  });

  function accuse(id) {
    finished = true;
    updateStats();
    const name = suspects.find((s) => s.id === id).name;

    if (id === culprit) {
      dialogBox.innerHTML =
        '<p class="label">Дело закрыто</p>' +
        '<h2 class="verdict__title verdict__title--win">Вы раскрыли дело!</h2>' +
        '<p class="verdict__text"><b>' +
        name +
        "</b> — убийца. Администратор растратил выручку. " +
        "Когда директор потребовал книгу, Громов взял ключ от кабинета, пришёл на встречу в 22:00 " +
        "и в 22:10 убил Ланского. Запонка под столом выдала его.</p>" +
        '<p class="verdict__text">Найдено связей: <b>' +
        found.size +
        "</b> из " +
        links.length +
        ", ошибок: <b>" +
        misses +
        "</b>.</p>" +
        '<button class="button button--red" type="button" data-restart>Сыграть ещё раз</button>';
    } else {
      dialogBox.innerHTML =
        '<p class="label">Дело провалено</p>' +
        '<h2 class="verdict__title verdict__title--lose">Это не тот человек</h2>' +
        '<p class="verdict__text">Вы обвинили: <b>' +
        name +
        "</b>. Улики говорят о другом, " +
        "и настоящий убийца ушёл от ответственности. Попробуйте снова: " +
        "обратите внимание на тех, кому нечем подтвердить своё алиби.</p>" +
        '<button class="button button--red" type="button" data-restart>Начать заново</button>';
    }
  }

  /* ---------- Старт и перезапуск ---------- */
  function restart() {
    selected = null;
    found = new Set();
    lines = [];
    misses = 0;
    finished = false;
    suspects.forEach((s) => (state[s.id] = { cleared: false, marks: 0 }));
    evidence.forEach((item) => mark(item.id, false));

    notesEl.innerHTML =
      '<li class="notes__empty">Пока ничего не выяснено.</li>';
    resetPositions();
    renderSuspects();
    updateStats();
    say("");
    layout();
  }

  window.addEventListener("resize", layout);
  window.matchMedia("(min-width: 861px)").addEventListener("change", layout);

  restart();
})();

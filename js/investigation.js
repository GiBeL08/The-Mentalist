/* =========================================================
   Игра «Расследование»: выбор дела, осмотр места, доска улик.
   Данные дел лежат в js/cases.js.
   Весь код в одной функции, чтобы не конфликтовать с
   переменными из main.js (header, footer, links).
   ========================================================= */
(function () {
  "use strict";

  const CASES = window.MENTALIST_CASES || [];
  const LEVELS = ["", "Лёгкое", "Среднее", "Сложное", "Эксперт"];
  const STORE = "mentalist-cases-v1";
  const CARD_W = 184;
  const CARD_H = 170;

  const $ = (id) => document.getElementById(id);
  const selectScreen = $("screen-select");
  const caseScreen = $("screen-case");
  if (!selectScreen || !CASES.length) return;

  const heroEl = document.querySelector(".page-hero");
  const foldersEl = $("folders");
  const board = $("board");
  const svg = $("threads");
  const sceneEl = $("scene");
  const suspectsEl = $("suspects");
  const notesEl = $("notes");
  const toastEl = $("toast");
  const accuseBtn = $("accuse");
  const accuseHint = $("accuse-hint");
  const statsEl = $("stats");
  const tabCount = $("tab-count");
  const dialog = $("verdict");
  const dialogBox = $("verdict-box");

  /* ---------- Прогресс (сохраняется в браузере) ---------- */
  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || {};
    } catch (e) {
      return {};
    }
  }
  function saveProgress(p) {
    try {
      localStorage.setItem(STORE, JSON.stringify(p));
    } catch (e) {
      /* браузер не разрешает хранение: играть можно и без него */
    }
  }

  /* ---------- Состояние текущего дела ---------- */
  let cur = null;
  let selected = null;
  let found = new Set(); // найденные связи
  let spotsFound = new Set(); // найденные детали на фото
  let lines = [];
  let misses = 0;
  let sceneMisses = 0;
  let hints = 0;
  let finished = false;
  let zTop = 10;
  let toastTimer = null;
  let pos = {};
  let cards = {};
  let state = {};

  const canDrag = () => window.matchMedia("(min-width: 861px)").matches;
  const stars = (n) => "★".repeat(n) + "☆".repeat(4 - n);
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );

  /* ---------- Папки ---------- */
  function renderFolders() {
    const progress = loadProgress();
    foldersEl.innerHTML = "";

    CASES.forEach((c, i) => {
      const done = progress[c.id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "folder folder--l" +
        c.level +
        (done ? " is-done" : "") +
        (c.secret ? " folder--secret" : "");
      btn.dataset.case = c.id;
      btn.innerHTML =
        '<span class="folder__tab">Дело №' +
        String(i + 1).padStart(2, "0") +
        "</span>" +
        '<span class="folder__body">' +
        '<span class="folder__level">' +
        stars(c.level) +
        " " +
        LEVELS[c.level] +
        "</span>" +
        '<span class="folder__title">' +
        esc(c.title) +
        "</span>" +
        '<span class="folder__text">' +
        esc(c.tagline) +
        "</span>" +
        '<span class="folder__meta">' +
        c.suspects.length +
        " подозреваемых · " +
        c.evidence.length +
        " улик</span>" +
        (done
          ? '<span class="folder__stamp">Раскрыто · ' +
            "★".repeat(done) +
            "</span>"
          : "") +
        (c.secret ? '<span class="folder__secret">Секретно</span>' : "") +
        "</span>";
      btn.addEventListener("click", () => openCase(c));
      foldersEl.appendChild(btn);
    });
  }

  /* ---------- Открытие дела ---------- */
  function openCase(c) {
    cur = c;
    selectScreen.hidden = true;
    heroEl.hidden = true;
    caseScreen.hidden = false;

    $("case-num").textContent =
      "Дело №" + String(CASES.indexOf(c) + 1).padStart(2, "0");
    $("case-title").textContent = c.title;
    $("case-text").textContent = c.intro;
    $("case-level").textContent = stars(c.level) + " " + LEVELS[c.level];
    $("hint-text").textContent = c.hint || "";

    buildBoard();
    restart();

    window.scrollTo({ top: 0 });
  }

  function closeCase() {
    caseScreen.hidden = true;
    selectScreen.hidden = false;
    heroEl.hidden = false;
    renderFolders();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Доска ---------- */
  function buildBoard() {
    board.querySelectorAll(".clue").forEach((n) => n.remove());
    cards = {};
    const n = cur.evidence.length;
    const cols = 4;
    const rows = Math.ceil(n / cols);
    const jitter = [0, 0.02, -0.02, 0.01];
    const rots = [-2, 1.5, -1, 2];

    cur.evidence.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      pos[item.id] = {
        x: Math.min(1, Math.max(0, col / (cols - 1) + jitter[(i + row) % 4])),
        y: rows > 1 ? (row / (rows - 1)) * 0.92 + (col % 2 ? 0.03 : 0) : 0.2,
      };

      const card = document.createElement("article");
      card.className = "clue is-hidden";
      card.dataset.id = item.id;
      card.style.setProperty("--rot", rots[(i + row) % 4] + "deg");
      card.innerHTML =
        '<button class="pin" type="button" aria-label="Выбрать улику: ' +
        esc(item.title) +
        '"></button>' +
        '<span class="clue__n">Улика ' +
        String(i + 1).padStart(2, "0") +
        "</span>" +
        '<h3 class="clue__title">' +
        esc(item.title) +
        "</h3>" +
        '<p class="clue__text">' +
        esc(item.text) +
        "</p>";
      board.appendChild(card);
      cards[item.id] = card;

      card
        .querySelector(".pin")
        .addEventListener("click", () => onPin(item.id));
      enableDrag(card, item.id);
    });

    board.style.setProperty("--board-h", Math.max(560, rows * 200 + 80) + "px");
  }

  function layout() {
    if ($("panel-board").hidden) return;
    const free = canDrag();
    board.classList.toggle("is-free", free);

    cur.evidence.forEach((item) => {
      const card = cards[item.id];
      if (free) {
        const bw = board.clientWidth - CARD_W;
        const bh = board.clientHeight - CARD_H;
        card.style.left = Math.max(0, pos[item.id].x * bw) + "px";
        card.style.top = 18 + Math.max(0, pos[item.id].y * (bh - 18)) + "px";
      } else {
        card.style.left = "";
        card.style.top = "";
      }
    });
    draw();
  }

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
      const maxX = board.clientWidth - CARD_W;
      const maxY = board.clientHeight - CARD_H;
      const x = Math.min(Math.max(e.clientX - b.left - drag.dx, 0), maxX);
      const y = Math.min(Math.max(e.clientY - b.top - drag.dy, 14), maxY);
      card.style.left = x + "px";
      card.style.top = y + "px";
      pos[id] = {
        x: maxX ? x / maxX : 0,
        y: maxY > 18 ? (y - 18) / (maxY - 18) : 0,
      };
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
          (p1.x + p2.x) / 2 +
          " " +
          ((p1.y + p2.y) / 2 + 14 + dist * 0.07) +
          " " +
          p2.x +
          " " +
          p2.y,
      );
      path.setAttribute("class", "thread thread--" + line.kind);
      svg.appendChild(path);
    });
  }

  /* ---------- Осмотр места ---------- */
  function buildScene() {
    const sc = cur.scene;
    sceneEl.classList.remove("is-missing");
    sceneEl.innerHTML =
      '<img class="scene__img" alt="Место происшествия" src="' +
      sc.image +
      '" />';
    sceneEl
      .querySelector("img")
      .addEventListener("error", () => sceneEl.classList.add("is-missing"));

    sc.spots.forEach((spot, i) => {
      const [x, y, w, h] = spot.rect;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "spot";
      b.dataset.i = i;
      b.setAttribute("aria-label", "Область на фото");
      b.style.left = (x / 800) * 100 + "%";
      b.style.top = (y / 500) * 100 + "%";
      b.style.width = (w / 800) * 100 + "%";
      b.style.height = (h / 500) * 100 + "%";
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        onSpot(i, b);
      });
      sceneEl.appendChild(b);
    });
  }

  sceneEl.addEventListener("click", (e) => {
    if (finished || e.target.closest(".spot")) return;
    const r = sceneEl.getBoundingClientRect();
    const ping = document.createElement("span");
    ping.className = "ping";
    ping.style.left = e.clientX - r.left + "px";
    ping.style.top = e.clientY - r.top + "px";
    sceneEl.appendChild(ping);
    setTimeout(() => ping.remove(), 700);
    sceneMisses++;
    say("Здесь ничего важного.");
    updateStats();
  });

  function onSpot(i, el) {
    if (finished || spotsFound.has(i)) return;
    spotsFound.add(i);
    el.classList.add("is-found");
    const item = cur.evidence.find((x) => x.id === cur.scene.spots[i].ev);
    reveal(item.id);
    say("Найдена улика: " + item.title + ". Она добавлена на доску.");
    updateStats();
  }

  $("scene-hint").addEventListener("click", () => {
    if (finished || !cur) return;
    const left = cur.scene.spots
      .map((_, i) => i)
      .filter((i) => !spotsFound.has(i));
    if (!left.length) return say("Все детали уже найдены.");
    const i = left[Math.floor(Math.random() * left.length)];
    const el = sceneEl.querySelector('.spot[data-i="' + i + '"]');
    el.classList.add("is-pulse");
    setTimeout(() => el.classList.remove("is-pulse"), 2200);
    hints++;
    updateStats();
  });

  /* ---------- Улики ---------- */
  function reveal(id) {
    const card = cards[id];
    if (!card || !card.classList.contains("is-hidden")) return;
    card.classList.remove("is-hidden");
    card.classList.add("is-new");
    setTimeout(() => card.classList.remove("is-new"), 900);
    tabCount.textContent = visibleCount();
    layout();
  }

  const visibleCount = () =>
    Object.values(cards).filter((c) => !c.classList.contains("is-hidden"))
      .length;

  /* ---------- Вкладки ---------- */
  function showTab(name) {
    const isBoard = name === "board";
    $("panel-scene").hidden = isBoard;
    $("panel-board").hidden = !isBoard;
    $("tab-scene").classList.toggle("is-active", !isBoard);
    $("tab-board").classList.toggle("is-active", isBoard);
    if (isBoard) requestAnimationFrame(layout);
  }

  document
    .querySelectorAll(".tab")
    .forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));

  /* ---------- Булавки и связи ---------- */
  function mark(id, on) {
    cards[id].classList.toggle("is-selected", on);
  }

  function onPin(id) {
    if (finished) return;
    if (!selected) {
      selected = id;
      mark(id, true);
      return say("Выберите вторую улику.");
    }
    if (selected === id) {
      mark(id, false);
      selected = null;
      return say("");
    }
    const a = selected;
    mark(a, false);
    selected = null;
    tryLink(a, id);
  }

  function tryLink(a, b) {
    const link = cur.links.find(
      (l) => (l.a === a && l.b === b) || (l.a === b && l.b === a),
    );

    if (link && found.has(link.id)) return say("Эта связь уже есть на доске.");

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

  function applyLink(link) {
    link.effects.forEach((f) => {
      if (f.e === "clear") state[f.s].cleared = true;
      else state[f.s].marks++;
    });

    const empty = notesEl.querySelector(".notes__empty");
    if (empty) empty.remove();

    const li = document.createElement("li");
    const blame = link.effects.some((f) => f.e === "blame");
    li.className = "notes__item notes__item--" + (blame ? "blame" : "clear");
    li.textContent = link.text;
    notesEl.appendChild(li);

    if (link.unlocks) {
      reveal(link.unlocks);
      const it = cur.evidence.find((x) => x.id === link.unlocks);
      li.textContent += " Открыта новая улика: «" + it.title + "».";
    }
    renderSuspects();
  }

  function renderSuspects() {
    suspectsEl.innerHTML = "";
    cur.suspects.forEach((s) => {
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
        esc(s.name) +
        " <small>" +
        esc(s.role) +
        "</small></p>" +
        '<p class="suspect__said">' +
        esc(s.said) +
        "</p>" +
        '<span class="suspect__badge">' +
        badge +
        "</span>";
      suspectsEl.appendChild(li);
    });
  }

  function updateStats() {
    const total = cur.scene.spots.length;
    statsEl.innerHTML =
      "Деталей <b>" +
      spotsFound.size +
      "</b>/" +
      total +
      " · Связей <b>" +
      found.size +
      "</b>/" +
      cur.links.length +
      " · Ошибок <b>" +
      (misses + sceneMisses) +
      "</b>";

    const ready = found.size >= cur.minLinks && !finished;
    accuseBtn.disabled = !ready;
    accuseHint.textContent = ready
      ? "Можно предъявить обвинение."
      : "Нужно найти хотя бы " + cur.minLinks + " связи.";
  }

  function say(text) {
    toastEl.textContent = text;
    clearTimeout(toastTimer);
    if (text) toastTimer = setTimeout(() => (toastEl.textContent = ""), 2800);
  }

  /* ---------- Обвинение ---------- */
  accuseBtn.addEventListener("click", () => {
    dialogBox.innerHTML =
      '<p class="label">Обвинение</p>' +
      '<h2 class="verdict__title">Кто виновен?</h2>' +
      '<p class="verdict__text">Выбирайте внимательно: право на ошибку у вас одно.</p>' +
      '<div class="verdict__list">' +
      cur.suspects
        .map(
          (s) =>
            '<button class="verdict__pick" type="button" data-id="' +
            s.id +
            '">' +
            esc(s.name) +
            "<small>" +
            esc(s.role) +
            "</small></button>",
        )
        .join("") +
      "</div>" +
      '<button class="verdict__close" type="button" data-close>Вернуться к делу</button>';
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
    if (e.target.closest("[data-folders]")) {
      dialog.close();
      closeCase();
    }
  });

  function rank(score) {
    if (score <= 2) return { n: 3, name: "Консультант CBI" };
    if (score <= 6) return { n: 2, name: "Агент" };
    return { n: 1, name: "Стажёр" };
  }

  function accuse(id) {
    finished = true;
    updateStats();
    const name = cur.suspects.find((s) => s.id === id).name;
    const buttons =
      '<div class="verdict__actions"><button class="button button--red" type="button" data-restart>Сыграть ещё раз</button>' +
      '<button class="button" type="button" data-folders>К папкам</button></div>';

    if (id === cur.culprit) {
      const score = misses + sceneMisses + hints;
      const r = rank(score);
      const p = loadProgress();
      p[cur.id] = Math.max(p[cur.id] || 0, r.n);
      saveProgress(p);

      dialogBox.innerHTML =
        '<p class="label">Дело закрыто</p>' +
        '<h2 class="verdict__title verdict__title--win">Вы раскрыли дело!</h2>' +
        '<p class="verdict__text">' +
        esc(cur.solution) +
        "</p>" +
        '<p class="verdict__rank">' +
        "★".repeat(r.n) +
        "☆".repeat(3 - r.n) +
        " " +
        r.name +
        "</p>" +
        '<p class="verdict__text">Ошибок: <b>' +
        (misses + sceneMisses) +
        "</b>, подсказок: <b>" +
        hints +
        "</b>.</p>" +
        buttons;
    } else {
      dialogBox.innerHTML =
        '<p class="label">Дело провалено</p>' +
        '<h2 class="verdict__title verdict__title--lose">Это не тот человек</h2>' +
        '<p class="verdict__text">Вы обвинили: <b>' +
        esc(name) +
        "</b>. Улики говорят о другом, и настоящий виновный ушёл от ответственности. Попробуйте снова: проверьте алиби каждого.</p>" +
        buttons;
    }
  }

  /* ---------- Запуск и перезапуск ---------- */
  function restart() {
    selected = null;
    found = new Set();
    spotsFound = new Set();
    lines = [];
    misses = 0;
    sceneMisses = 0;
    hints = 0;
    finished = false;
    cur.suspects.forEach((s) => (state[s.id] = { cleared: false, marks: 0 }));

    cur.evidence.forEach((item) => {
      const card = cards[item.id];
      card.classList.add("is-hidden");
      card.classList.remove("is-selected");
      if (item.source === "file") card.classList.remove("is-hidden");
      card.style.left = "";
      card.style.top = "";
    });
    buildBoard_resetPos();

    notesEl.innerHTML =
      '<li class="notes__empty">Пока ничего не выяснено.</li>';
    tabCount.textContent = visibleCount();
    buildScene();
    renderSuspects();
    updateStats();
    say("");
    showTab("scene");
  }

  // возвращает карточки на исходные места
  function buildBoard_resetPos() {
    const cols = 4;
    const rows = Math.ceil(cur.evidence.length / cols);
    const jitter = [0, 0.02, -0.02, 0.01];
    cur.evidence.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      pos[item.id] = {
        x: Math.min(1, Math.max(0, col / (cols - 1) + jitter[(i + row) % 4])),
        y: rows > 1 ? (row / (rows - 1)) * 0.92 + (col % 2 ? 0.03 : 0) : 0.2,
      };
    });
  }

  $("back").addEventListener("click", closeCase);
  window.addEventListener("resize", () => cur && layout());
  window
    .matchMedia("(min-width: 861px)")
    .addEventListener("change", () => cur && layout());

  renderFolders();
})();

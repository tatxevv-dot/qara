/* qara — меню (три линии) в шапке + вкладки под шапкой: вход и смена темы в одной панели.
   Грузится после app.js и auth.js. Кнопки «аккаунт» и «тема» прячутся из шапки,
   но продолжают работать: панель вызывает их программно. */
(function () {
  "use strict";
  const icons = document.querySelector(".gnav-icons");
  if (!icons || document.getElementById("setBtn")) return;

  /* стили вынесены в qara.css */
  const S = (p, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${extra || ""}>${p}</svg>`;
  const I = {
    gear: S('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    user: S('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0114 0"/>', ' class="ic"'),
    sun: S('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: S('<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>'),
    auto: S('<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/>'),
    chev: S('<path d="M9 6l6 6-6 6"/>', ' class="chev"'),
    lg: S('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>', ' class="ic"'),
    st: S('<path d="M5 19V11M12 19V5M19 19v-7"/>', ' class="ic"'),
    mt: S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/>', ' class="ic"'),
    uf: S('<path d="M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3z"/>', ' class="ic"'),
    tv: S('<polygon points="7 5 19 12 7 19 7 5"/>', ' class="ic"'),
    pal: S('<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/>', ' class="ic"'),
  };

  /* ---------- элементы ---------- */
  const gear = document.createElement("button");
  gear.id = "setBtn"; gear.type = "button"; gear.className = "icon-btn"; gear.setAttribute("aria-label", "Меню"); gear.title = "Меню"; gear.innerHTML = I.gear;
  const search = document.getElementById("searchBtn");
  search ? search.after(gear) : icons.prepend(gear);

  document.querySelectorAll(".subtabs").forEach((n) => n.remove());

  const scrim = document.createElement("div"); scrim.className = "st-scrim";
  const panel = document.createElement("div"); panel.className = "st-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Настройки");
  document.body.append(scrim, panel);

  const NAMES = { auto: "Авто", light: "Светлая", dark: "Тёмная" };
  let email = null;

  function draw() {
    const cur = store.get("theme", "auto"), acc = document.getElementById("accBtn");
    const logged = !!(acc && acc.classList.contains("in"));
    const accRow = logged
      ? `<button class="st-row" data-a="acc" type="button"><span class="ava">${esc((email || "?")[0].toUpperCase())}</span><span class="grow">${esc(email || "Аккаунт")}</span>${I.chev}</button>`
      : `<button class="st-row" data-a="acc" type="button">${I.user}<span class="grow">Войти</span>${I.chev}</button>`;
    const seg = ["auto", "light", "dark"].map((k) => `<button type="button" data-t="${k}" class="${k === cur ? "on" : ""}" aria-label="${NAMES[k]}" title="${NAMES[k]}">${I[k === "light" ? "sun" : k === "dark" ? "moon" : "auto"]}</button>`).join("");
    const hh = location.hash || "#/", on = (k) => (k === (/^#\/mma(\/|\?|$)/.test(hh) ? "mma" : /^#\/streams(\/|\?|$)/.test(hh) ? "streams" : /^#\/?(\?.*)?$/.test(hh) ? "home" : "") ? " on" : "");
    const nav = `<a class="st-row${on("home")}" href="#/">${I.mt}<span class="grow">Матчи</span>${I.chev}</a><a class="st-row${on("mma")}" href="#/mma">${I.uf}<span class="grow">UFC</span>${I.chev}</a><a class="st-row${on("streams")}" href="#/streams">${I.tv}<span class="grow">Трансляции</span>${I.chev}</a><a class="st-row" href="#/leagues">${I.lg}<span class="grow">Лиги</span>${I.chev}</a><a class="st-row" href="#/stats">${I.st}<span class="grow">Статистика</span>${I.chev}</a>`;
    panel.innerHTML = nav + accRow + `<div class="st-row st-theme">${I.pal}<span class="grow">Тема<span class="sub">(${NAMES[cur]})</span></span><div class="st-seg">${seg}</div></div>`;
  }

  async function loadEmail() {
    try { const { data } = await sbAuth.auth.getSession(); email = data?.session?.user?.email || null; } catch (e) { email = null; }
    if (panel.classList.contains("open")) draw();
  }

  function open() {
    if (typeof closeFly === "function") closeFly();
    draw(); loadEmail();
    panel.classList.add("open"); scrim.classList.add("open"); gear.classList.add("open");
  }
  function close() { panel.classList.remove("open"); scrim.classList.remove("open"); gear.classList.remove("open"); }

  gear.addEventListener("click", () => (panel.classList.contains("open") ? close() : open()));
  scrim.addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  window.addEventListener("hashchange", close);
  if (search) search.addEventListener("click", close);

  panel.addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.a === "acc") {
      close();
      setTimeout(() => document.getElementById("accBtn")?.click(), 120);
    } else if (t.dataset.t) {
      const h = document.documentElement;
      h.classList.add("theme-anim"); setTimeout(() => h.classList.remove("theme-anim"), 500);
      store.set("theme", t.dataset.t); applyTheme(); draw();
    }
  });

  /* зелёная точка на шестерёнке, когда вы вошли */
  const acc = document.getElementById("accBtn");
  if (acc) {
    const sync = () => { gear.classList.toggle("in", acc.classList.contains("in")); if (acc.classList.contains("in")) loadEmail(); else { email = null; if (panel.classList.contains("open")) draw(); } };
    new MutationObserver(sync).observe(acc, { attributes: true, attributeFilter: ["class"] });
    sync();
  }
})();

/* qara: section tabs (.localnav) — glass layer fades in once they reach the header */
(function () {
  let raf = 0;
  const upd = () => {
    raf = 0;
    const n = document.querySelector("#app .localnav");
    if (!n) return;
    const st = parseFloat(getComputedStyle(n).top) || 0;
    const on = window.scrollY > 12 && n.getBoundingClientRect().top <= st + 0.5;
    if (!n.dataset.q) { // fresh element: set state without animating
      n.dataset.q = "1"; n.style.setProperty("--qt", "0s");
      n.classList.toggle("stuck", on);
      return;
    }
    if (n.classList.contains("stuck") !== on) n.classList.toggle("stuck", on);
  };
  const tick = () => { if (!raf) raf = requestAnimationFrame(upd); };
  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", tick);
  window.addEventListener("hashchange", () => { tick(); setTimeout(tick, 150); setTimeout(tick, 600); });
  const app = document.getElementById("app");
  if (app) new MutationObserver(tick).observe(app, { childList: true, subtree: true });
  tick();
})();

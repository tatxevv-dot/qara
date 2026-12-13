/* qara — карусель баннеров ближайших трансляций на главной (над расписанием).
   Грузится после app.js. Звёзды: assets/stars/manifest.json + PNG без фона. */
(function () {
  "use strict";
  const isHome = () => { const h = location.hash; return h === "" || h === "#" || h === "#/" || /^#\/\?/.test(h); };
  const GRAD = { PL: ["#4b1a73", "#150727"], PD: ["#8a1426", "#1c0a10"], SA: ["#0f4bb0", "#081329"], BL1: ["#c4122b", "#1b0a0c"], FL1: ["#2547a8", "#0a1024"], CL: ["#123a8f", "#050b22"], NL: ["#27498c", "#08122b"] };
  const grad = (id) => GRAD[id] || ["#34397a", "#0b0c1f"];
  const comp = (id) => COMPS.find((c) => c.id === id) || { id, name: id, short: id, logo: "" };
  const Q = async (q) => { const { data, error } = await q; if (error) throw error; return data || []; };
  const LIVE = (m) => m.status === "LIVE" || m.status === "PAUSED";
  const nm = (t) => (t && (t.short_name || t.name)) || "—";
  const dm = (d) => new Date(d).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>';

  /* ---------- данные ---------- */
  async function loadFootball() {
    const now = Date.now(), from = new Date(now - 4 * 36e5).toISOString(), to = new Date(now + 7 * 864e5).toISOString();
    const ms = (await Q(sb.from("matches").select(M_SEL).in("competition_id", COMPS.map((c) => c.id)).in("status", ["SCHEDULED", "LIVE", "PAUSED"]).gte("utc_date", from).lte("utc_date", to).order("utc_date", { ascending: true }).limit(120)));
    const has = new Set();
    try { if (ms.length) (await Q(sb.from("match_streams").select("match_id").in("match_id", ms.map((m) => m.id)))).forEach((r) => has.add(String(r.match_id))); } catch (e) {}
    ms.forEach((m) => { m._s = has.has(String(m.id)); });
    return ms;
  }
  async function loadMma() {
    const now = Date.now(), from = new Date(now - 6 * 36e5).toISOString(), to = new Date(now + 7 * 864e5).toISOString();
    const evs = (await Q(sb.from("mma_events").select("*").gte("start_time", from).lte("start_time", to).order("start_time", { ascending: true }).limit(5))).filter((e) => e.status !== "FINISHED");
    if (!evs.length) return [];
    const ids = evs.map((e) => e.id);
    const fights = await Q(sb.from("mma_fights").select("event_id,bout_order,fighter1_id,fighter2_id,weight_class").in("event_id", ids).order("bout_order", { ascending: true }));
    const main = {}; fights.forEach((x) => { const c = main[x.event_id]; if (!c || x.bout_order < c.bout_order) main[x.event_id] = x; });
    const fids = [...new Set(Object.values(main).flatMap((x) => [x.fighter1_id, x.fighter2_id]))];
    const fs = {}; if (fids.length) (await Q(sb.from("mma_fighters").select("*").in("id", fids))).forEach((f) => (fs[f.id] = f));
    const has = new Set(); try { (await Q(sb.from("mma_streams").select("event_id").in("event_id", ids.map(String)))).forEach((r) => has.add(String(r.event_id))); } catch (e) {}
    return evs.map((e) => { const m = main[e.id] || {}; return { kind: "m", e, f1: fs[m.fighter1_id], f2: fs[m.fighter2_id], date: e.start_time, live: e.status === "LIVE" || new Date(e.start_time) <= new Date(), _s: has.has(String(e.id)) }; });
  }

  /* ---------- баннеры: плоский фирменный стиль лиг ---------- */
  const svgUri = (x) => `url("data:image/svg+xml,${encodeURIComponent(x)}")`;
  const PL_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 225' preserveAspectRatio='xMidYMid slice'><path d='M0 60 C90 20 170 120 260 80 S380 20 400 40 L400 120 C330 100 270 170 190 150 S60 90 0 130Z' fill='#4b1c71' opacity='.9'/><path d='M0 150 C80 120 170 210 270 170 S370 130 400 150 L400 225 L0 225Z' fill='#5c2788' opacity='.75'/><path d='M150 0 C220 50 300 20 400 -10 L400 0Z' fill='#6a35a0'/></svg>`;
  const CL_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 225' preserveAspectRatio='xMidYMid slice'><g fill='none' stroke-width='3' stroke-linecap='round'><path d='M330 0 C340 40 380 60 400 70' stroke='#4be3ff'/><path d='M345 0 C355 34 385 50 400 56' stroke='#9b5cff'/><path d='M360 0 C368 28 390 40 400 44' stroke='#ffe14a'/><path d='M0 170 C40 175 70 200 90 225' stroke='#4be3ff'/><path d='M0 185 C30 190 55 208 70 225' stroke='#9b5cff'/><path d='M0 200 C20 204 40 216 50 225' stroke='#4bff9a'/></g></svg>`;
  const SKIN = {
    PL: { bg: `${svgUri(PL_SVG)} center/cover no-repeat, #3a1458`, logo: "w" },
    PD: { bg: "#ee5b4d", logo: "w" },
    BL1: { bg: "linear-gradient(90deg,#b3141f 0%,#d92b1c 100%)", logo: "w" },
    FL1: { bg: "#3b74f6", logo: "w" },
    SA: { bg: "linear-gradient(180deg,#8cc7da 0%,#47b8cf 52%,#a6ecee 100%)", logo: "o", line: "#0b2b3b" },
    CL: { bg: `${svgUri(CL_SVG)} center/cover no-repeat, #0a1450`, logo: "w" },
    UFC: { bg: "#e4112b", logo: "w" },
  };
  const skin = (id) => SKIN[id] || { bg: "#20233a", logo: "w" };
  const dayLbl = (d) => { const t = new Date(d), n = new Date(); const k = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); return (k === 0 ? "Сегодня" : k === 1 ? "Завтра" : dm(d)) + " · " + fmtTime(d); };
  const caption = (live, title, sub) => `<div class="hr-cap"><div class="hr-nm">${live ? '<span class="hr-live">LIVE</span>' : ""}<span>${esc(title)}</span></div><div class="hr-sub">${esc(sub)}</div></div>`;

  const LC = { PL: ["#3d195b", "#e90052", "#00c26b"], PD: ["#ee3b3b", "#ffb400", "#1a1a3a"], SA: ["#008fd7", "#1a2a6c", "#24c6b8"], BL1: ["#d10214", "#ffffff", "#d10214"], FL1: ["#3b74f6", "#c8d400", "#16130f"], CL: ["#123a8f", "#7b3fe4", "#29c7f0"], NL: ["#27498c", "#e5173f", "#27498c"] };
  /* у каждой лиги свой узор из её цветов */
  function patFor(id, cs, g) {
    const n = cs.length, R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    const P = (w, h, body, tr) => `<pattern id="${g}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${true ? ` patternTransform="scale(1.8) ${tr || ""}"` : ""}>${body}</pattern>`;
    if (id === "BL1") return P(6 * n, 10, cs.map((c, i) => R(i * 6, 0, 6, 10, c)).join(""), "rotate(35)"); /* косые полосы */
    if (id === "PL") return P(7 * n, 10, cs.map((c, i) => R(i * 7, 0, 7, 10, c)).join("")); /* вертикальные полосы */
    if (id === "SA") return P(10, 5 * n, cs.map((c, i) => R(0, i * 5, 10, 5, c)).join("")); /* горизонтальные полосы */
    if (id === "PD") { const k = 7; return P(k * n * 2, k * n * 2, Array.from({ length: n * 2 }, (_, y) => Array.from({ length: n * 2 }, (_, x) => R(x * k, y * k, k, k, cs[(x + y) % n])).join("")).join("")); } /* шахматка */
    if (id === "FL1") return P(9, 9, R(0, 0, 9, 9, cs[0]) + `<circle cx="4.5" cy="4.5" r="2.6" fill="${cs[1]}"/><circle cx="0" cy="0" r="1.3" fill="${cs[2]}"/><circle cx="9" cy="9" r="1.3" fill="${cs[2]}"/><circle cx="9" cy="0" r="1.3" fill="${cs[2]}"/><circle cx="0" cy="9" r="1.3" fill="${cs[2]}"/>`); /* горох */
    if (id === "CL") { const h = 5, H = h * n; return P(12, H, cs.map((c, i) => [-H, 0, H].map((o) => `<polyline points="0,${i * h + 3 + o} 6,${i * h - 3 + o} 12,${i * h + 3 + o}" fill="none" stroke="${c}" stroke-width="${h}"/>`).join("")).join("")); } /* шевроны */
    if (id === "NL") { const k = 6; return P(k * n * 2, k * n * 2, Array.from({ length: n * 2 }, (_, y) => Array.from({ length: n * 2 }, (_, x) => R(x * k, y * k, k, k, cs[(x + y) % n])).join("")).join(""), "rotate(45)"); } /* ромбы */
    return P(6 * n, 10, cs.map((c, i) => R(i * 6, 0, 6, 10, c)).join(""), "rotate(35)");
  }
  const bigTxt = (id, txt) => `<svg class="hr-big" viewBox="0 0 300 100" aria-hidden="true"><text x="150" y="80" text-anchor="middle" fill="#fff" font-size="98" font-weight="900" letter-spacing="-6">${esc(txt)}</text></svg>`;
  function footballBanner(it) {
    const m = it.m, c = comp(m.competition_id), inf = it.info || {};
    const lg = c.logo ? `<img src="${esc(c.logo)}" alt="">` : "";
    const big = it.live ? `${m.home_goals ?? 0}:${m.away_goals ?? 0}` : new Date(m.utc_date).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    const side = (t, i, cls) => {
      const pos = i && i.pos ? `<b class="hr-pl">${i.pos}</b>` : "";
      const fm = ((i && i.form) || []).map((f) => `<i class="hr-mn ${f.r}" title="${esc(f.n)}">${crest({ crest_url: f.u }, "mn")}</i>`).join("");
      return `<span class="hr-tm ${cls}"><span class="hr-cw">${crest(t, "")}</span><span class="hr-inf">${pos}${fm}</span></span>`;
    };
    return `<a class="hr-item" href="#/match/${esc(m.id)}"><div class="hr-card d lg-${esc(m.competition_id)}">${bigTxt(m.competition_id, big)}<div class="hr-top"><span class="hr-lgn">${lg}${esc(c.short)}</span><span>${it.live ? "LIVE" : esc(dayLbl(it.date).split(" · ")[0])}</span></div>${side(m.home, inf.h, "l")}${side(m.away, inf.a, "r")}</div>${caption(it.live, nm(m.home) + " — " + nm(m.away), (it.live ? "" : dayLbl(it.date) + " · ") + c.short)}</a>`;
  }
  /* место в таблице + последние 3 матча каждой команды (зелёный — победа, красный — поражение, серый — ничья) */
  async function loadInfo(items) {
    const ids = [...new Set(items.flatMap((i) => [i.m.home && i.m.home.id, i.m.away && i.m.away.id]).filter(Boolean))];
    if (!ids.length) return;
    const pos = {}, form = {};
    try { (await Q(sb.from("standings").select("team_id,competition_id,position").in("team_id", ids).in("competition_id", [...new Set(items.map((i) => i.m.competition_id))]))).forEach((r) => { pos[r.competition_id + ":" + r.team_id] = r.position; }); } catch (e) {}
    try {
      const rows = await Q(sb.from("matches").select(M_SEL).eq("status", "FINISHED").or(`home_team_id.in.(${ids.join(",")}),away_team_id.in.(${ids.join(",")})`).order("utc_date", { ascending: false }).limit(Math.min(1000, ids.length * 8)));
      rows.forEach((x) => {
        if (x.home_goals == null || x.away_goals == null) return;
        [[x.home_team_id, x.home_goals, x.away_goals, x.away], [x.away_team_id, x.away_goals, x.home_goals, x.home]].forEach(([id, gf, ga, opp]) => {
          if (!ids.includes(id) || !opp) return;
          const a = form[id] || (form[id] = []);
          if (a.length < 3) a.push({ r: gf > ga ? "w" : gf < ga ? "l" : "d", u: crestSrc(opp.crest_url), n: nm(opp) });
        });
      });
    } catch (e) {}
    items.forEach((i) => { const k = (t) => ({ pos: pos[i.m.competition_id + ":" + t.id], form: form[t.id] || [] }); i.info = { h: k(i.m.home), a: k(i.m.away) }; });
  }
  function mmaBanner(it) {
    const { e, f1, f2 } = it, label = e.name.split(":")[0].trim(), last = (f) => (f ? f.name.split(" ").slice(-1)[0] : "—");
    const mark = `<div class="hr-ufcl"><img src="assets/ufc-w.png" alt="UFC">${/fight night/i.test(label) ? "<span>FIGHT<i>NIGHT</i></span>" : /^ufc\s*\d+/i.test(label) ? `<span>${esc(label.replace(/^ufc\s*/i, "UFC "))}</span>` : ""}</div>`;
    const fig = (f, side) => `<span class="hr-tm fg ${side}">${f?.body_url ? `<img class="hr-bd" src="${esc(f.body_url)}" alt="">` : `<img class="hr-hd" src="${esc(f?.photo_url || "")}" alt="" onerror="this.style.visibility='hidden'">`}</span>`;
    return `<a class="hr-item" href="#/mma/event/${esc(e.id)}"><div class="hr-card k-UFC">${mark}<i class="hr-ln"></i>${fig(f1, "l")}${fig(f2, "r")}</div>${caption(it.live, last(f1) + " — " + last(f2), (it.live ? "" : dayLbl(it.date) + " · ") + label)}</a>`;
  }

  async function make() {
    const [fb, mm] = await Promise.all([loadFootball(), loadMma().catch(() => [])]);
    const pick = fb.filter((m) => LIVE(m) || m._s);
    if (pick.length < 6) pick.push(...fb.filter((m) => !pick.includes(m)).slice(0, 6 - pick.length));
    const items = await Promise.all(pick.slice(0, 10).map(async (m) => ({ kind: "f", m, date: m.utc_date, live: LIVE(m) })));
    const all = [...items, ...mm].sort((a, b) => (b.live - a.live) || (new Date(a.date) - new Date(b.date))).slice(0, 10);
    if (!all.length) return "";
    try { await loadInfo(all.filter((i) => i.kind !== "m")); } catch (e) {}
    const urls = []; all.forEach((i) => { if (i.kind === "m") { [i.f1, i.f2].forEach((f) => f && urls.push(f.body_url || f.photo_url)); } else { [i.m.home, i.m.away].forEach((t) => t && urls.push(crestSrc(t.crest_url))); const f = i.info || {}; [f.h, f.a].forEach((x) => x && x.form.forEach((y) => urls.push(y.u))); } });
    await window.preloadImgs(urls, 3000);
    return `<section class="hr"><div class="hr-h"><h2>Скоро в эфире</h2><a href="#/streams">все ›</a></div><div class="hr-wrap"><div class="hr-scroll">${all.map((i) => (i.kind === "m" ? mmaBanner(i) : footballBanner(i))).join("")}</div></div></section>`;
  }

  /* ---------- автолистание + точки + жесты ---------- */
  const DUR = 5;          /* секунд на один баннер */
  const FLIP = 0.18;      /* доля ширины баннера: протянул дальше — листает */
  const FLICK = 0.4;      /* px/мс: быстрее — это «быстрый свайп» */
  const WHEEL_IDLE = 110; /* мс без wheel-событий = тачпад «отпущен» */
  const SLIDE = "transform .42s cubic-bezier(.22,1,.36,1)";
  let curWrap = null;
  document.addEventListener("visibilitychange", () => { if (curWrap) curWrap.classList.toggle("paused", document.hidden); });
  function setup(sec) {
    const sc = sec && sec.querySelector(".hr-scroll"), wrap = sec && sec.querySelector(".hr-wrap");
    if (!sc || !wrap || sec.classList.contains("hr-sk")) return;
    const cards = [...sc.children];
    if (cards.length < 2) return;
    const vis = Math.max(1, Math.round(sc.clientWidth / (cards[0].offsetWidth + 12)));
    const pages = cards.length - vis + 1;
    if (pages < 2) return;
    /* лента: двигаем её transform-ом сами, нативного скролла нет */
    const track = document.createElement("div");
    track.className = "hr-track";
    cards.forEach((c) => track.appendChild(c));
    sc.appendChild(track);
    wrap.insertAdjacentHTML("beforeend", `<div class="hr-dots">${'<i class="hr-d"><u></u></i>'.repeat(pages)}</div>`);
    const dots = [...wrap.querySelectorAll(".hr-d")];
    const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) wrap.classList.add("static");
    curWrap = wrap;

    /* --- геометрия --- */
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const last = cards[cards.length - 1];
    const maxOff = () => Math.max(0, last.offsetLeft + last.offsetWidth - track.clientWidth);
    const offFor = (i) => Math.min(i * step(), maxOff());
    let off = 0, idx = -1;
    const place = (o) => { off = o; track.style.transform = `translate3d(${-o}px,0,0)`; };
    const live = () => { try { const m = getComputedStyle(track).transform; return m && m !== "none" ? -new DOMMatrix(m).m41 : off; } catch (e) { return off; } };
    const nearest = () => { let b = 0, d = Infinity; for (let i = 0; i < pages; i++) { const k = Math.abs(off - offFor(i)); if (k < d) { d = k; b = i; } } return b; };
    /* взять ленту там, где она сейчас (в т.ч. посреди анимации) */
    const grab = () => { const o = live(); track.style.transition = "none"; place(o); if (Math.abs(o - offFor(idx)) > 1) idx = nearest(); };

    /* --- резинка: дальше соседнего баннера (и за краями) сопротивление растёт --- */
    const rub = (o) => { const d = sc.clientWidth * 0.3; return d * (1 - 1 / ((o * 0.55) / d + 1)); };
    const lim = () => [offFor(Math.max(0, idx - 1)), offFor(Math.min(pages - 1, idx + 1))];
    const pull = (raw) => { const [lo, hi] = lim(); return raw < lo ? lo - rub(lo - raw) : raw > hi ? hi + rub(raw - hi) : raw; };

    /* --- точки и анимированный переход --- */
    const set = (i) => { dots.forEach((d) => d.classList.remove("on")); void wrap.offsetWidth; idx = i; dots[i].classList.add("on"); };
    const slide = (i) => { track.style.transition = SLIDE; place(offFor(i)); set(i); };
    const pause = () => wrap.classList.add("paused"), play = () => wrap.classList.remove("paused");
    const busy = () => (drag && drag.lock === 1) || wh;
    wrap.addEventListener("animationend", (e) => { if (e.target.closest && e.target.closest(".hr-d.on") && !busy()) slide((idx + 1) % pages); });
    ["touchstart", "pointerdown", "mouseenter"].forEach((n) => sc.addEventListener(n, pause, { passive: true }));
    ["touchend", "touchcancel", "pointerup", "mouseleave"].forEach((n) => sc.addEventListener(n, play, { passive: true }));

    /* --- отпускание: >18% ширины или быстрый свайп — листаем на ОДИН баннер, иначе назад --- */
    const release = (dx, v, cancel) => {
      let to = idx;
      if (!cancel) {
        const flick = Math.abs(v) > FLICK && Math.abs(dx) > 18;
        const dir = flick ? Math.sign(v) : Math.abs(dx) > cards[0].offsetWidth * FLIP ? Math.sign(dx) : 0;
        if (dir) to = Math.min(pages - 1, Math.max(0, idx - dir)); /* палец влево → следующий */
      }
      slide(to);
    };
    const vel = (h) => { const n = h.length; if (n < 2) return 0; const a = h[0], b = h[n - 1]; return b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0; };
    const keep = (h, t) => { while (h.length > 1 && t - h[0][0] > 100) h.shift(); };

    /* --- палец / мышь --- */
    let drag = null, sup = 0, wh = null, wl = null;
    sc.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0) || wh) return;
      grab();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, base: off, lock: 0, h: [[e.timeStamp, e.clientX]] };
    });
    sc.addEventListener("pointermove", (e) => {
      const d = drag; if (!d || e.pointerId !== d.id || d.lock < 0) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.lock) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { d.lock = -1; return; } /* вертикальный скролл страницы — не трогаем */
        d.lock = 1; sup = 1; pause();
        try { sc.setPointerCapture(e.pointerId); } catch (_) {}
        sc.classList.add("dragging");
      }
      d.h.push([e.timeStamp, e.clientX]); keep(d.h, e.timeStamp);
      track.style.transition = "none"; place(pull(d.base - dx));
    });
    const finish = (e, cancel) => {
      const d = drag; if (!d || e.pointerId !== d.id) return; drag = null;
      if (d.lock === 1) {
        try { sc.releasePointerCapture(e.pointerId); } catch (_) {}
        sc.classList.remove("dragging");
        const lx = d.h[d.h.length - 1][1], dx = lx - d.x;
        d.h.push([e.timeStamp, lx]); keep(d.h, e.timeStamp);
        release(dx, vel(d.h), cancel);
        if (cancel) play();
        setTimeout(() => { sup = 0; }, 60);
      } else if (Math.abs(off - offFor(idx)) > 1) slide(idx); /* прервали анимацию касанием без жеста — доезжаем */
    };
    sc.addEventListener("pointerup", (e) => finish(e, false));
    sc.addEventListener("pointercancel", (e) => finish(e, true));
    /* после перетаскивания баннер не открывается */
    sc.addEventListener("click", (e) => { if (sup) { e.preventDefault(); e.stopPropagation(); } }, true);
    sc.addEventListener("dragstart", (e) => e.preventDefault());

    /* --- тачпад: горизонтальный wheel --- */
    const endLock = () => { if (wl) { clearTimeout(wl.t); wl = null; } };
    const startLock = () => { endLock(); wl = { min: Infinity, t: setTimeout(endLock, WHEEL_IDLE + 20) }; };
    const wheelEnd = () => {
      const w = wh; if (!w) return; wh = null; clearTimeout(w.t);
      release(-w.sum, 0, false);
      startLock(); /* хвост инерции после этого игнорируем */
      if (!sc.matches(":hover")) play();
    };
    sc.addEventListener("wheel", (e) => {
      let dx = e.deltaX, dy = e.deltaY;
      if (e.deltaMode === 1) { dx *= 16; dy *= 16; } else if (e.deltaMode === 2) { dx *= sc.clientWidth; dy *= sc.clientWidth; }
      if (e.shiftKey && !dx) { dx = dy; dy = 0; }
      const ax = Math.abs(dx), ay = Math.abs(dy);
      if (drag && drag.lock === 1) { e.preventDefault(); return; }
      if (wl) { /* идёт игнор хвоста инерции */
        if (ay > ax && ay > 2) return; /* это вертикальный скролл страницы */
        e.preventDefault();
        if (ax <= wl.min) wl.min = ax;
        else if (ax > wl.min * 1.6 + 6) endLock(); /* дельта снова растёт — новый жест */
        if (wl) { clearTimeout(wl.t); wl.t = setTimeout(endLock, WHEEL_IDLE + 20); return; }
      }
      if (!wh) {
        if (ax <= ay || ax < 1 || drag) return; /* вертикальный скролл — не наш */
        grab(); pause();
        wh = { sum: 0, base: off, h: [], t: 0 };
      }
      e.preventDefault();
      wh.sum += dx;
      track.style.transition = "none"; place(pull(wh.base + wh.sum));
      clearTimeout(wh.t); wh.t = setTimeout(wheelEnd, WHEEL_IDLE);
      /* инерция тянет сильно дальше соседнего — не растягиваем дальше, листаем/возвращаем сразу */
      const [lo, hi] = lim(), raw = wh.base + wh.sum, cap = sc.clientWidth * 0.25;
      if (raw < lo - cap || raw > hi + cap) wheelEnd();
    }, { passive: false });

    /* --- прочее --- */
    sc.addEventListener("scroll", () => { sc.scrollLeft = 0; }, { passive: true }); /* фокус на ссылке не должен сдвигать контейнер */
    sc.addEventListener("focusin", (e) => {
      const i = cards.indexOf(e.target.closest && e.target.closest(".hr-item")); sc.scrollLeft = 0;
      if (i < 0 || busy()) return;
      if (i < idx || i > idx + vis - 1) slide(Math.min(pages - 1, i));
    });
    const onResize = () => { if (!sc.isConnected) { removeEventListener("resize", onResize); return; } track.style.transition = "none"; place(offFor(Math.min(idx, pages - 1))); };
    addEventListener("resize", onResize, { passive: true });
    set(0);
  }

  /* ---------- вставка на главную ---------- */
  let html = "", at = 0, pend = null;
  async function build() {
    if (html && Date.now() - at < 9e4) return html;
    if (!pend) pend = make().finally(() => (pend = null));
    html = await pend; at = Date.now(); return html;
  }
  async function inject() {
    if (!isHome()) return;
    const main = document.querySelector("#app main");
    if (!main || main.querySelector(".hr")) return;
    if (!html) main.insertAdjacentHTML("afterbegin", `<section class="hr hr-sk"><div class="hr-h"><h2>Скоро в эфире</h2></div><div class="hr-wrap"><div class="hr-scroll"><div class="hr-item"><div class="hr-card"></div></div><div class="hr-item"><div class="hr-card"></div></div></div></div></section>`);
    let h = ""; try { h = await build(); } catch (e) { console.warn("[hero]", e); }
    const m2 = document.querySelector("#app main"); if (!m2) return;
    const sk = m2.querySelector(".hr-sk"); if (sk) sk.remove();
    if (!h || !isHome() || m2.querySelector(".hr")) return;
    m2.insertAdjacentHTML("afterbegin", h);
    setTimeout(() => setup(m2.querySelector(".hr")), 0);
  }
  let t; const kick = () => { clearTimeout(t); t = setTimeout(inject, 40); };
  new MutationObserver(kick).observe(document.querySelector("#app"), { childList: true, subtree: true });
  window.addEventListener("hashchange", kick); kick();

  /* ---------- стили вынесены в qara.css ---------- */
})();

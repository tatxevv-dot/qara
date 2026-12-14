/* Zone skin v3 — lineups: two connected half-pitches, nothing overlaps (loaded after app.js) */
(function () {
  if (!document.getElementById("qsprite")) document.body.insertAdjacentHTML("beforeend", '<svg id="qsprite" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="qbc"><circle cx="0" cy="0" r="64"/></clipPath><g id="qpp"><line x1="0" y1="-22" x2="0" y2="-40" stroke-width="6"/><polygon stroke-width="2" points="0,-40 -20.9,-55.2 -12.9,-79.8 12.9,-79.8 20.9,-55.2"/></g><g id="qg"><circle cx="128" cy="128" r="110" fill="#fff" stroke="#e6e6e6" stroke-width="12"/><g transform="translate(128 128)"><circle r="64" fill="#fff"/><g clip-path="url(#qbc)" fill="#222" stroke="#222" stroke-linejoin="round"><polygon stroke-width="2" points="0,-22 20.9,-6.8 12.9,17.8 -12.9,17.8 -20.9,-6.8"/><use href="#qpp"/><use href="#qpp" transform="rotate(72)"/><use href="#qpp" transform="rotate(144)"/><use href="#qpp" transform="rotate(216)"/><use href="#qpp" transform="rotate(288)"/></g><circle r="60" fill="none" stroke="#222" stroke-width="12"/></g></g><g id="qa"><circle cx="384" cy="128" r="110" fill="#fff" stroke="#e6e6e6" stroke-width="12"/><g transform="translate(384 126) rotate(-32) scale(1.05)"><path fill="#2b2b2b" d="M-58 12 Q-62 -4 -48 -8 L-22 -14 Q-6 -18 2 -32 L6 -46 L44 -48 Q56 -46 56 -32 L56 12 Z"/><path fill="#2b2b2b" d="M-60 12 H58 V22 Q58 26 54 26 H-52 Q-62 26 -60 12 Z"/><g fill="#2b2b2b"><rect x="-44" y="26" width="9" height="12" rx="2"/><rect x="-8" y="26" width="9" height="12" rx="2"/><rect x="34" y="26" width="9" height="12" rx="2"/></g><g stroke="#fff" stroke-width="7" stroke-linecap="round"><line x1="-26" y1="-2" x2="10" y2="-14"/><line x1="-30" y1="8" x2="14" y2="-6"/><line x1="-6" y1="8" x2="22" y2="-2"/></g></g></g></defs></svg>');
  ICON.ball = '<svg viewBox="0 0 256 256"><use href="#qg"/></svg>';
  const avg = (ps) => { const r = ps.map((p) => +p.rating).filter(Boolean); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; };
  window.matchLineups = function ({ m, pms, evs, H, A }, box) {
    if (!pms.length) { box.innerHTML = noData("Составы появятся примерно за час до начала матча."); return; }
    const goalsBy = {}, cardsBy = {};
    for (const e of evs) {
      if (!e.player_id) continue;
      if (e.type === "goal" || e.type === "penalty_goal") goalsBy[e.player_id] = (goalsBy[e.player_id] || 0) + 1;
      if (e.type === "yellow" || e.type === "red") cardsBy[e.player_id] = e.type;
    }
    const norm = (x) => (x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
    const byName = {};
    for (const p of pms) { const n = norm(p.player?.name); if (n) byName[n] = p; }
    const findByName = (nm) => {
      const n = norm(nm); if (!n) return null;
      if (byName[n]) return byName[n];
      const l = n.split(" ").pop();
      const c = pms.filter((p) => { const pn = norm(p.player?.name); return pn.endsWith(" " + l) || pn === l; });
      return c.length === 1 ? c[0] : null;
    };
    const assistsBy = {};
    for (const e of evs) { if ((e.type === "goal" || e.type === "penalty_goal") && e.raw?.assist) { const a = findByName(e.raw.assist); if (a) assistsBy[a.player_id] = (assistsBy[a.player_id] || 0) + 1; } }
    const GL = (n) => `<i class="gl"><svg viewBox="0 0 256 256"><use href="#qg"/></svg>${n > 1 ? `<b class="n">${n}</b>` : ""}</i>`;
    const AS = (n) => `<i class="as"><svg viewBox="256 0 256 256"><use href="#qa"/></svg>${n > 1 ? `<b class="n">${n}</b>` : ""}</i>`;
    const cnt = (p) => { const st = p.raw?.s || {}; return { g: Math.max(goalsBy[p.player_id] || 0, +p.goals || 0), a: Math.max(assistsBy[p.player_id] || 0, +p.assists || 0), c: (+st.redCards > 0 || cardsBy[p.player_id] === "red") ? "red" : (+st.yellowCards > 0 || cardsBy[p.player_id] === "yellow") ? "yellow" : null }; };
    const marks = (p) => { const { g, a, c } = cnt(p);
      return (g ? GL(g) : "") + (a ? AS(a) : "") + (c ? `<i class="cd ${c === "red" ? "card-r" : "card-y"}"></i>` : ""); };
    const last = (p) => p.player?.raw?.last || (p.player?.name || "").split(" ").slice(-1)[0] || "";
    const dot = (p, x, y) => {
      const { g, a, c } = cnt(p);
      return `<a class="pl ${ratingCls(p.rating).replace("r-","rc-")}" href="#/player/${p.player_id}" style="left:${x}%;top:${y}%"><span class="ph"><span>${esc(p.raw?.jersey || "")}</span><img src="${headshot(p.player_id)}" data-pid="${p.player_id}" alt="" loading="lazy" onerror="__phErr(this,'${p.player_id}')">`
        + (p.rating ? `<i class="rt rating ${ratingCls(p.rating)}">${Number(p.rating).toFixed(1)}</i>` : "")
        + (p.raw?.subOut ? `<i class="so"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></i>${p.raw.outM != null ? `<em class="sm">${p.raw.outM}'</em>` : ""}` : "")
        + (c ? `<i class="cd ${c === "red" ? "card-r" : "card-y"}"></i>` : "")
        + (g || a ? `<span class="ga">${g ? GL(g) : ""}${a ? AS(a) : ""}</span>` : "")
        + `</span><span class="nm">${esc(last(p))}</span></a>`;
    };
    const half = (tid, away) => {
      const f = (tid === m.home_team_id ? H : A)?.raw?.formation;
      const lines = layoutXI(pms.filter((p) => p.team_id === tid), f).filter((l) => l.length);
      return lines.map((ln, li) => {
        const y0 = 9 + (li / Math.max(1, lines.length - 1)) * 74, y = away ? y0 : 100 - y0;
        return ln.map((p, pi) => { const x0 = 8 + ((pi + 0.5) / ln.length) * 84; return dot(p, away ? 100 - x0 : x0, y); }).join("");
      }).join("");
    };
    const head = (t, tid) => {
      const f = (tid === m.home_team_id ? H : A)?.raw?.formation;
      const a = avg(pms.filter((p) => p.team_id === tid && p.raw?.starter));
      return `<a class="lu-head" href="#/team/${t.id}">${crest(t, "crest sm")}<b>${esc(t.name)}</b><span class="fm">${esc(f || "")}</span>${a ? `<span class="rating ${ratingCls(a)}">${a.toFixed(1)}</span>` : ""}</a>`;
    };
    const bench = (t, tid) => {
      const rows = pms.filter((p) => p.team_id === tid && !p.raw?.starter).sort((a, b) => (b.minutes || 0) - (a.minutes || 0))
        .map((p) => `<a class="brow" href="#/player/${p.player_id}"><span class="no">${esc(p.raw?.jersey || "")}</span>${avatar(p.player_id, p.player?.name)}<span class="grow">${esc(p.player?.name)}<br><small>${esc(p.raw?.pos || "")}${p.raw?.subIn ? ` · <span style="color:var(--win)">↑ ${p.raw.inM}'</span>` : ""}</small></span><span class="bmk">${marks(p)}</span>${p.minutes ? ratingChip(p.rating) : ""}</a>`).join("");
      return rows ? `<div class="lu-bt"><div class="lu-sub">Запасные · ${esc(t.short_name || t.name)}</div><div class="bench1">${rows}</div></div>` : "";
    };
    const halfH = (tid, home) => {
      const f = (tid === m.home_team_id ? H : A)?.raw?.formation;
      const lines = layoutXI(pms.filter((p) => p.team_id === tid), f).filter((l) => l.length);
      return lines.map((ln, li) => {
        const d0 = 6 + (li / Math.max(1, lines.length - 1)) * 38, x = home ? d0 : 100 - d0;
        return ln.map((p, pi) => { const y0 = 8 + ((pi + 0.5) / ln.length) * 84; return dot(p, x, home ? y0 : 100 - y0); }).join("");
      }).join("");
    };
    const tc = (t) => { const c = teamColor(t); return c ? fitColor(c) : "#8aa0b8"; };
    const hh = (t, tid) => { const f = (tid === m.home_team_id ? H : A)?.raw?.formation; const a = avg(pms.filter((p) => p.team_id === tid && p.raw?.starter)); return `<a class="lu-hh" href="#/team/${t.id}">${crest(t, "crest sm")}<b>${esc(t.name)}</b><span class="fm">${esc(f || "")}</span>${a ? `<span class="rating ${ratingCls(a)}">${a.toFixed(1)}</span>` : ""}</a>`; };
    box.innerHTML = `<div class="lu luw card" style="--hc:${tc(m.home)};--ac:${tc(m.away)}"><div class="lu-hz"><div class="lu-hhead">${hh(m.home, m.home_team_id)}${hh(m.away, m.away_team_id)}</div><div class="lu-hpitch"><svg class="hl" viewBox="0 0 105 68" preserveAspectRatio="none"><g fill="none" stroke="var(--pitch-line)" stroke-width=".3"><rect x="1" y="1" width="103" height="66"/><line x1="52.5" y1="1" x2="52.5" y2="67"/><circle cx="52.5" cy="34" r="9.15"/><rect x="1" y="13.85" width="16.5" height="40.3"/><rect x="1" y="24.85" width="5.5" height="18.3"/><rect x="87.5" y="13.85" width="16.5" height="40.3"/><rect x="98.5" y="24.85" width="5.5" height="18.3"/></g></svg>${halfH(m.home_team_id, true).replace(/class="pl"/g, 'class="pl h"')}${halfH(m.away_team_id, false).replace(/class="pl"/g, 'class="pl a"')}</div></div>
      <div class="lu-vt">${head(m.away, m.away_team_id)}<div class="lu-pitch"><div class="lu-half">${halfLines}${half(m.away_team_id, true).replace(/class="pl"/g, 'class="pl a"')}</div><div class="lu-half flip">${halfLines}${half(m.home_team_id, false).replace(/class="pl"/g, 'class="pl h"')}</div></div>${head(m.home, m.home_team_id)}</div>
      <div class="lu-bench">${bench(m.home, m.home_team_id)}${bench(m.away, m.away_team_id)}</div></div>`;

    // карточка игрока со статой за этот матч
    window.__luOpen = (e) => {
      const a = e.target.closest && e.target.closest(".luw a.pl, .luw a.brow"); if (!a) return;
      const pid = +(a.getAttribute("href") || "").split("/").pop();
      const p = pms.find((x) => +x.player_id === pid); if (!p) return;
      e.preventDefault(); e.stopPropagation();
      const s = p.raw?.s || {}, c = cnt(p), n = (v) => +v || 0, fx = (v) => (v ? (+v).toFixed(2) : "0.00");
      const gk = /^G/.test(p.raw?.abbr || "");
      const team = p.team_id === m.home_team_id ? m.home : m.away;
      const col = tc(team);
      const T = (k, v) => `<div class="qpm-r"><span>${k}</span><b>${v}</b></div>`;
      const att = [["Голы", c.g], ["Передачи", c.a], ["xG", fx(p.xg)], ["xA", fx(p.xa)], ["Удары", n(s.totalShots ?? p.shots)], ["В створ", n(s.shotsOnTarget ?? p.shots_on_target)]];
      const gkr = gk ? [["Сейвы", n(s.saves)], ["Удары по воротам", n(s.shotsFaced)], ["Пропущено", n(s.goalsConceded)]] : [];
      const dis = [["Фолы", n(s.foulsCommitted)], ["Фолов на нём", n(s.foulsSuffered)], ["Офсайды", n(s.offsides)], ["Жёлтые", n(s.yellowCards)], ["Красные", n(s.redCards)], ["Автоголы", n(s.ownGoals)]];
      const known = ["totalGoals", "goalAssists", "totalShots", "shotsOnTarget", "foulsCommitted", "foulsSuffered", "offsides", "yellowCards", "redCards", "ownGoals", "saves", "shotsFaced", "goalsConceded", "appearances", "subIns"];
      // расширенная стата: считаем из событий матча
      const SH = ["goal", "penalty_goal", "penalty_missed", "shot_on", "shot_off", "shot_blocked", "woodwork"];
      const low = (v) => String(v || "").trim().toLowerCase();
      const all = evs.filter((x) => SH.includes(x.type));
      const mine = all.filter((x) => +x.player_id === pid);
      const made = all.filter((x) => +x.player_id !== pid && x.team_id === p.team_id && x.raw?.assist && low(x.raw.assist) === low(p.player?.name));
      const num = (arr, f) => arr.filter(f).length, sum = (arr) => arr.reduce((t, x) => t + (+x.raw?.xg || 0), 0);
      const inBox = (x) => x.raw.x >= 84.3 && x.raw.y >= 20.35 && x.raw.y <= 79.65, big = (x) => +x.raw?.xg >= 0.3;
      const pct = (v, t) => (t ? Math.round((v / t) * 100) + "%" : "–");
      const sh = n(s.totalShots ?? p.shots), sot = n(s.shotsOnTarget ?? p.shots_on_target), xg = +p.xg || 0, xa = +p.xa || 0;
      const located = mine.filter((x) => x.raw?.x != null), team_ = all.filter((x) => x.team_id === p.team_id);
      const shd = [
        ["Мимо", num(mine, (x) => x.type === "shot_off")], ["Заблокировано", num(mine, (x) => x.type === "shot_blocked")],
        ["Штанга / перекладина", num(mine, (x) => x.type === "woodwork")], ["Из штрафной", num(located, inBox)],
        ["Из-за штрафной", num(located, (x) => !inBox(x))], ["Головой", num(mine, (x) => x.raw?.foot === "H")],
        ["Правой", num(mine, (x) => x.raw?.foot === "R")], ["Левой", num(mine, (x) => x.raw?.foot === "L")],
        ["Пенальти", num(mine, (x) => x.raw?.penalty)], ["Голевые моменты (xG ≥ 0.30)", num(mine, big)],
        ["xG за удар", mine.length ? (sum(mine) / mine.length).toFixed(2) : "–"], ["Точность ударов", pct(sot, sh)],
        ["Реализация", pct(c.g, sh)], ["Голы минус xG", (c.g - xg).toFixed(2)]];
      const cre = [["Удары после его передач", made.length], ["Из них голевые моменты", num(made, big)], ["xG + xA", (xg + xa).toFixed(2)], ["Гол + пас", c.g + c.a]];
      const share = [["Доля ударов команды", pct(mine.length, team_.length)], ["Доля xG команды", pct(sum(mine), sum(team_))],
        ["Участие в ударах (удар или пас)", pct(mine.length + made.length, team_.length)]];
      const mins = n(p.minutes), per = (v) => ((v * 90) / mins).toFixed(2);
      const p90 = mins >= 20 ? [["xG", per(xg)], ["xA", per(xa)], ["Удары", per(sh)], ["Фолы", per(n(s.foulsCommitted))], ["Фолов на нём", per(n(s.foulsSuffered))]] : [];
      const rest = Object.keys(s).filter((k) => !known.includes(k) && typeof s[k] === "number").map((k) => [k, s[k]]);
      const sec = (h, arr) => arr.length ? `<div class="qpm-h">${h}</div><div class="qpm-l">${arr.map(([k, v]) => T(k, v)).join("")}</div>` : "";
      const shots = evs.filter((x) => +x.player_id === pid && x.raw?.x != null);
      const shotSvg = shots.length ? `<div class="qpm-h">Удары в матче · ${shots.length}</div><svg class="qpm-map" viewBox="0 0 68 52.5"><rect width="68" height="52.5" fill="#31483c"/><g fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".35"><rect x="1" y="1" width="66" height="51.5"/><rect x="13.8" y="1" width="40.4" height="16.5"/><rect x="24.8" y="1" width="18.4" height="5.5"/><path d="M26.7 17.5a9.15 9.15 0 0 0 14.6 0"/><circle cx="34" cy="11" r=".5" fill="rgba(255,255,255,.5)"/></g>${shots.map((x) => { const goal = /goal/.test(x.type), cx = (100 - x.raw.y) / 100 * 68, cy = (100 - x.raw.x) / 50 * 52.5 + 1, r = 1.4 + Math.sqrt(+x.raw.xg || .02) * 5; return `<circle cx="${cx.toFixed(1)}" cy="${Math.min(51, cy).toFixed(1)}" r="${r.toFixed(1)}" fill="${goal ? "#3ddc84" : "#ffb020"}" fill-opacity=".85" stroke="#fff" stroke-width=".4"><title>${x.minute}' · xG ${(+x.raw.xg || 0).toFixed(2)}</title></circle>`; }).join("")}</svg><div class="qpm-lg"><i style="background:#3ddc84"></i>Гол<i style="background:#ffb020"></i>Удар · размер = xG</div>` : "";
      document.getElementById("qpm")?.remove();
      const w = document.createElement("div"); w.id = "qpm"; w.className = "qpm";
      w.innerHTML = `<div class="qpm-box${shots.length ? " has-shots" : ""}" style="--c:${col}" role="dialog" aria-modal="true">
        <div class="qpm-hd"><button class="qpm-x" aria-label="Закрыть">×</button>
          <div class="qpm-av"><img src="${headshot(p.player_id)}" alt="" onerror="__phErr(this,'${p.player_id}')">${p.rating ? `<span class="qpm-rt ${ratingCls(p.rating)}">${Number(p.rating).toFixed(1)}</span>` : ""}</div>
          <div class="qpm-nm">${esc(p.player?.name || "")}</div><div class="qpm-tm">${esc(team?.name || "")} · ${p.raw?.starter ? "Стартовый состав" : "Запас"}</div>
          <div class="qpm-meta"><div><b>${esc(p.raw?.abbr || p.raw?.pos || "–")}</b><span>Позиция</span></div><div><b>${esc(p.raw?.jersey || "–")}</b><span>Номер</span></div><div><b>${p.minutes ?? 0}'</b><span>Минуты</span></div>${p.raw?.inM != null ? `<div><b>${p.raw.inM}'</b><span>Вышел</span></div>` : ""}${p.raw?.outM != null ? `<div><b>${p.raw.outM}'</b><span>Заменён</span></div>` : ""}</div></div>
        <div class="qpm-bd"><div>${sec("Атака", att)}${sec("Вратарь", gkr)}${sec("Удары подробно", shd)}${sec("Созидание", cre)}${sec("Вклад в команду", share)}${sec("В пересчёте на 90 минут", p90)}${sec("Дисциплина", dis)}${sec("Прочее", rest)}</div><div class="qpm-mp">${shotSvg}</div></div>
        <div class="qpm-ft"><a href="#/player/${p.player_id}">Профиль игрока</a></div></div>`;
      const close = () => { w.remove(); document.removeEventListener("keydown", esc2); };
      const esc2 = (ev) => { if (ev.key === "Escape") close(); };
      w.addEventListener("click", (ev) => { if (ev.target === w || ev.target.closest(".qpm-x") || ev.target.closest(".qpm-ft a")) close(); });
      document.addEventListener("keydown", esc2); document.body.appendChild(w);
    };
    if (!window.__luBound) { window.__luBound = 1; document.addEventListener("click", (e) => window.__luOpen && window.__luOpen(e), true); }
  };
})();

/* ===== v4: dropdowns, compact calendar, compact tables ===== */
(function () {
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const mk = (cls) => { const s = document.createElement("select"); s.className = "zsel " + (cls || ""); return s; };
  const lab = (b) => b.textContent.trim().replace(/\s+/g, " ") || b.querySelector("img")?.alt || b.title || "–";
  function seg(el) {
    if (el.dataset.z) return; el.dataset.z = 1; return; /* v7: chips stay chips (FotMob style) */
    const btns = $$("button", el); if (btns.length < 2) return;
    const sel = mk();
    btns.forEach((b, i) => { const o = document.createElement("option"); o.value = i; o.textContent = lab(b); sel.appendChild(o); });
    const sync = () => { const i = btns.findIndex((b) => b.classList.contains("on")); if (i >= 0) sel.value = i; };
    sync();
    sel.addEventListener("change", () => btns[sel.value].click());
    el.after(sel); el.style.display = "none";
    new MutationObserver(sync).observe(el, { attributes: true, subtree: true, attributeFilter: ["class"] });
  }
  function pills(el) {
    if (el.dataset.z) return; el.dataset.z = 1;
    const sel = mk();
    $$("a.pill", el).forEach((a) => { const o = document.createElement("option"); o.value = a.getAttribute("href"); o.textContent = a.textContent.trim(); o.selected = a.classList.contains("on"); sel.appendChild(o); });
    sel.addEventListener("change", () => { location.hash = sel.value; });
    el.after(sel); el.style.display = "none";
  }
  function minutes() {
    const r = document.getElementById("minm"); if (!r || r.dataset.z) return; r.dataset.z = 1;
    const lb = r.closest("label"), sel = mk("zmin");
    [[0, "Любые минуты"], [90, "От 90 минут"], [270, "От 270 минут"], [450, "От 450 минут"], [900, "От 900 минут"], [1350, "От 1350 минут"]].forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); });
    sel.addEventListener("change", () => { r.value = sel.value; r.dispatchEvent(new Event("input", { bubbles: true })); });
    const mv = document.getElementById("minv");
    if (mv) new MutationObserver(() => { const v = String(parseInt(mv.textContent) || 0); if ([...sel.options].some((o) => o.value === v)) sel.value = v; }).observe(mv, { childList: true, characterData: true, subtree: true });
    lb.after(sel); lb.style.display = "none";
  }
  function datebar() {
    const bar = document.querySelector(".datebar"); if (!bar || bar.dataset.z) return;
    const on = bar.querySelector(".date.on"); if (!on) return; bar.dataset.z = 1;
    const iso = on.getAttribute("href").split("d=")[1] || "";
    bar.insertAdjacentHTML("beforeend", `<label class="cal" title="Выбрать дату"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><input type="date" value="${iso}" aria-label="Выбрать дату"></label>`);
    bar.querySelector(".cal input").addEventListener("change", (e) => { if (e.target.value) location.hash = "#/?d=" + e.target.value; });
  }
  function localnav() {
    const short = { "Личные встречи": "Встречи", "Удары и xG": "Удары", "xG-аналитика": "xG" };
    $$(".localnav .tabs a").forEach((a) => { const t = a.textContent.trim(); if (short[t]) a.textContent = short[t]; });
  }
  const PRI = ["О", "Очки", "Рейтинг", "+/-", "Г", "А", "xG", "xPTS", "И", "Голы", "xGA", "Мин"];
  function tables() {
    $$(".tbl").forEach((t) => {
      if (t.dataset.z) return; t.dataset.z = 1;
      const ths = $$("thead th", t); if (ths.length <= 6) return; if (matchMedia("(min-width:761px)").matches) return;
      const txt = ths.map((h) => h.textContent.replace(/[↓↑]/g, "").trim());
      const keep = new Set([0, 1]);
      ths.forEach((h, i) => { if (h.classList.contains("sorted")) keep.add(i); });
      for (const p of PRI) { if (keep.size >= 5) break; const i = txt.indexOf(p); if (i >= 0) keep.add(i); }
      const rows = $$("tbody tr", t);
      ths.forEach((h, i) => { if (!keep.has(i)) [h, ...rows.map((r) => r.children[i])].forEach((c) => c && c.classList.add("zh")); });
      const card = t.closest(".card");
      if (card && !card.querySelector(".tbl-more") && !card.querySelector("a.more")) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tbl-more"; b.textContent = "Подробно";
        b.addEventListener("click", () => { if (card.dataset.full) { delete card.dataset.full; b.textContent = "Подробно"; } else { card.dataset.full = "1"; b.textContent = "Свернуть"; } });
        card.appendChild(b);
      }
    });
  }
  let q = 0;
  const run = () => { q = 0; $$(".seg").forEach(seg); minutes(); datebar(); localnav(); tables(); $$("select.pill").forEach((s) => s.classList.add("zsel")); };
  const app = document.getElementById("app");
  if (app) { new MutationObserver(() => { if (!q) q = requestAnimationFrame(run); }).observe(app, { childList: true, subtree: true }); run(); }
})();

/* ===== v6: keep the active section tab in view ===== */
(function () {
  const app = document.getElementById("app"); if (!app) return;
  let q = 0;
  const run = () => { q = 0; const t = app.querySelector(".localnav .tabs"), a = t && t.querySelector("a.on"); if (a && !t.dataset.sc) { t.dataset.sc = 1; t.scrollLeft = a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2; } };
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(run); }).observe(app, { childList: true, subtree: true });
  run();
})();

/* шапка: подписи турниров и отметка открытого раздела */
(function () {
  const names = { PL: "АПЛ", PD: "Ла Лига", SA: "Серия А", BL1: "Бундеслига", FL1: "Лига 1", CL: "ЛЧ", NL: "Лига наций" };
  const links = [...document.querySelectorAll(".gnav-lg a")];
  const mark = () => links.forEach((a) => {
    const href = a.getAttribute("href"), here = location.hash === href || location.hash.startsWith(href + "/") || location.hash.startsWith(href + "?");
    a.classList.toggle("on", here); here ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  links.forEach((a) => { a.dataset.label = names[a.getAttribute("href").split("/").pop()] || a.title; });
  window.addEventListener("hashchange", mark); mark();
})();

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
        const d0 = 6 + (li / Math.max(1, lines.length - 1)) * 40, x = home ? d0 : 100 - d0;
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
      const rest = Object.keys(s).filter((k) => !known.includes(k) && typeof s[k] === "number").map((k) => [k, s[k]]);
      const sec = (h, arr) => arr.length ? `<div class="qpm-h">${h}</div><div class="qpm-l">${arr.map(([k, v]) => T(k, v)).join("")}</div>` : "";
      const shots = evs.filter((x) => +x.player_id === pid && x.raw?.x != null);
      const shotSvg = shots.length ? `<div class="qpm-h">Удары в матче · ${shots.length}</div><svg class="qpm-map" viewBox="0 0 68 52.5"><rect width="68" height="52.5" fill="#31483c"/><g fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".35"><rect x="1" y="1" width="66" height="51.5"/><rect x="13.8" y="1" width="40.4" height="16.5"/><rect x="24.8" y="1" width="18.4" height="5.5"/><path d="M26.7 17.5a9.15 9.15 0 0 0 14.6 0"/><circle cx="34" cy="11" r=".5" fill="rgba(255,255,255,.5)"/></g>${shots.map((x) => { const goal = /goal/.test(x.type), cx = (100 - x.raw.y) / 100 * 68, cy = (100 - x.raw.x) / 50 * 52.5 + 1, r = 1.4 + Math.sqrt(+x.raw.xg || .02) * 5; return `<circle cx="${cx.toFixed(1)}" cy="${Math.min(51, cy).toFixed(1)}" r="${r.toFixed(1)}" fill="${goal ? "#3ddc84" : "#ffb020"}" fill-opacity=".85" stroke="#fff" stroke-width=".4"><title>${x.minute}' · xG ${(+x.raw.xg || 0).toFixed(2)}</title></circle>`; }).join("")}</svg><div class="qpm-lg"><i style="background:#3ddc84"></i>Гол<i style="background:#ffb020"></i>Удар · размер = xG</div>` : "";
      if (!document.getElementById("qpmCss")) { const st = document.createElement("style"); st.id = "qpmCss"; st.textContent = `
.qpm{position:fixed;inset:0;z-index:100000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);animation:qpmf .2s}
.qpm-box{position:relative;width:100%;max-width:560px;max-height:92dvh;overflow-y:auto;border-radius:26px 26px 0 0;background:var(--bg-elev,#fff);color:var(--text,#111);box-shadow:0 -20px 60px rgba(0,0,0,.5);animation:qpmu .28s cubic-bezier(.2,.8,.2,1);overscroll-behavior:contain}
@keyframes qpmf{from{opacity:0}}@keyframes qpmu{from{transform:translateY(40px);opacity:0}}
.qpm-hd{position:relative;padding:22px 16px 14px;text-align:center;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 38%,transparent),transparent)}
.qpm-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(128,128,128,.22);color:inherit;font-size:22px;line-height:1;cursor:pointer}
.qpm-av{position:relative;width:92px;height:92px;margin:0 auto 10px}
.qpm-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:top;background:var(--fill,#e8ebf1);box-shadow:0 0 0 3px var(--c)}
.qpm-rt{position:absolute;top:-4px;right:-10px;padding:3px 9px;border-radius:99px;font-weight:800;font-size:14px;color:#fff;background:#6b7280}
.qpm-rt.r-elite{background:#1fa95b}.qpm-rt.r-good{background:#7bb83a}.qpm-rt.r-ok{background:#d9a21b}.qpm-rt.r-bad{background:#e5484d}
.qpm-nm{font-size:20px;font-weight:700;letter-spacing:-.02em}.qpm-tm{margin-top:2px;font-size:13px;color:var(--text-3,#8790a2)}
.qpm-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 22px;margin-top:12px}.qpm-meta div{align-items:center;text-align:center}.qpm-meta div{display:flex;flex-direction:column}.qpm-meta b{font-size:16px}.qpm-meta span{font-size:12px;color:var(--text-3,#8790a2)}
.qpm-bd{padding:4px 16px 8px}
.qpm-h{margin:14px 0 8px;font-size:13px;font-weight:700;color:var(--text-2,#566074);text-transform:uppercase;letter-spacing:.05em}
.qpm-r{display:flex;justify-content:space-between;align-items:center;padding:9px 2px;border-bottom:1px solid var(--line-2,rgba(128,128,128,.18));font-size:14.5px}.qpm-r:last-child{border-bottom:0}.qpm-r span{color:var(--text-2,#566074)}.qpm-r b{font-variant-numeric:tabular-nums;font-size:15px}
.qpm-map{display:block;width:100%;border-radius:12px}.qpm-lg{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12px;color:var(--text-2,#566074)}.qpm-lg i{width:9px;height:9px;border-radius:50%}.qpm-lg i+*{margin-right:8px}
.qpm-ft{position:sticky;bottom:0;display:flex;gap:10px;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(0deg,var(--bg-elev,#fff) 70%,transparent)}
.qpm-ft a{flex:1;padding:12px;border-radius:99px;text-align:center;font-weight:700;font-size:15px;text-decoration:none;background:var(--fill-2,#f1f3f7);color:inherit;border:1px solid var(--line,#d8dce4)}
@media(min-width:900px){
 .qpm{align-items:center}
 .qpm-box{max-width:${shots.length ? 920 : 440}px;border-radius:24px;display:grid;grid-template-columns:${shots.length ? "260px 1fr" : "1fr"};grid-template-areas:"hd bd" "ft bd";align-content:start}
 .qpm-box{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 34%,var(--bg-elev,#fff)),var(--bg-elev,#fff) 75%) left top/260px 100% no-repeat,var(--bg-elev,#fff)}
 .qpm-hd{grid-area:hd;padding-top:26px;background:none;min-width:0}
 .qpm-r{padding:7px 2px;font-size:14px}.qpm-h{margin:12px 0 4px}.qpm-bd{grid-area:bd;padding:18px 20px 8px}.qpm-ft{grid-area:ft;position:static;background:none;align-self:end;padding:0 16px 18px}
 .qpm-bd{${shots.length ? "display:grid;grid-template-columns:1fr 1fr;column-gap:24px;align-items:start" : ""}}
 .qpm-bd>.qpm-mp{padding-top:0}
 .qpm-map{width:100%}
 ${shots.length ? "" : '.qpm-box{grid-template-areas:"hd" "bd" "ft"}'}
}`; document.head.appendChild(st); }
      document.getElementById("qpm")?.remove();
      const w = document.createElement("div"); w.id = "qpm"; w.className = "qpm";
      w.innerHTML = `<div class="qpm-box" style="--c:${col}" role="dialog" aria-modal="true">
        <div class="qpm-hd"><button class="qpm-x" aria-label="Закрыть">×</button>
          <div class="qpm-av"><img src="${headshot(p.player_id)}" alt="" onerror="__phErr(this,'${p.player_id}')">${p.rating ? `<span class="qpm-rt ${ratingCls(p.rating)}">${Number(p.rating).toFixed(1)}</span>` : ""}</div>
          <div class="qpm-nm">${esc(p.player?.name || "")}</div><div class="qpm-tm">${esc(team?.name || "")} · ${p.raw?.starter ? "Стартовый состав" : "Запас"}</div>
          <div class="qpm-meta"><div><b>${esc(p.raw?.abbr || p.raw?.pos || "–")}</b><span>Позиция</span></div><div><b>${esc(p.raw?.jersey || "–")}</b><span>Номер</span></div><div><b>${p.minutes ?? 0}'</b><span>Минуты</span></div>${p.raw?.inM != null ? `<div><b>${p.raw.inM}'</b><span>Вышел</span></div>` : ""}${p.raw?.outM != null ? `<div><b>${p.raw.outM}'</b><span>Заменён</span></div>` : ""}</div></div>
        <div class="qpm-bd"><div>${sec("Атака", att)}${sec("Вратарь", gkr)}${sec("Дисциплина", dis)}${sec("Прочее", rest)}</div><div class="qpm-mp">${shotSvg}</div></div>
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
    const ds = $$(".date", bar), i = ds.indexOf(on);
    const prev = ds[i - 1]?.getAttribute("href") || "#/", next = ds[i + 1]?.getAttribute("href") || "#/";
    const iso = on.getAttribute("href").split("d=")[1] || "";
    const first = on.firstChild.textContent.trim(), b = on.querySelector("b").textContent.trim();
    const word = /^(Сегодня|Вчера|Завтра)$/.test(first) ? first : first.charAt(0).toUpperCase() + first.slice(1);
    bar.innerHTML = `<a class="arrow" href="${prev}" aria-label="Предыдущий день">${ICON.chevL}</a><label class="dpick"><span>${word}, ${b}</span><input type="date" value="${iso}"></label>${first !== "Сегодня" ? `<a class="today" href="#/">Сегодня</a>` : ""}<a class="arrow" href="${next}" aria-label="Следующий день">${ICON.chevR}</a>`;
    bar.querySelector("input").addEventListener("change", (e) => { if (e.target.value) location.hash = "#/?d=" + e.target.value; });
  }
  function localnav() {
    const short = { "Личные встречи": "Встречи", "Удары и xG": "Удары", "xG-аналитика": "xG" };
    $$(".localnav .tabs a").forEach((a) => { const t = a.textContent.trim(); if (short[t]) a.textContent = short[t]; });
  }
  const PRI = ["О", "Очки", "Рейтинг", "+/-", "Г", "А", "xG", "xPTS", "И", "Голы", "xGA", "Мин"];
  function tables() {
    $$(".tbl").forEach((t) => {
      if (t.dataset.z) return; t.dataset.z = 1;
      const ths = $$("thead th", t); if (ths.length <= 6) return;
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

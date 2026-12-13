/* qara — раздел «Все трансляции» (#/streams, #/streams/<лига>, #/streams/all).
   Грузится после app.js. Ничего в других файлах менять не нужно. */
(function () {
  "use strict";

  const isStreams = () => /^#\/streams(\/|\?|$)/.test(location.hash);
  const partOf = () => decodeURIComponent((location.hash.replace(/^#\/?/, "").split("?")[0].split("/")[1]) || "");

  /* ---------- стили вынесены в qara.css ---------- */

  /* ---------- активный пункт ---------- */
  function markActive() {
    const on = isStreams();
    document.querySelectorAll('.st-row[href^="#/streams"]').forEach((a) => a.classList.toggle("on", on));
  }

  /* ---------- данные ---------- */
  const GRAD = {
    PL: ["#4b1a73", "#150727"], PD: ["#8a1426", "#1c0a10"], SA: ["#0f4bb0", "#081329"],
    BL1: ["#c4122b", "#1b0a0c"], FL1: ["#2547a8", "#0a1024"], CL: ["#123a8f", "#050b22"], NL: ["#27498c", "#08122b"],
  };
  const grad = (id) => GRAD[id] || ["#34397a", "#0b0c1f"];
  const comp = (id) => COMPS.find((c) => c.id === id) || { id, name: id, short: id, logo: "" };
  const LIVE = (m) => m.status === "LIVE" || m.status === "PAUSED";
  const UP = (m) => LIVE(m) || m.status === "SCHEDULED";
  const nm = (t) => (t && (t.short_name || t.name)) || "—";

  async function loadMma(from, to) {
    const evs = (await run(sb.from("mma_events").select("*").gte("start_time", from).lte("start_time", to).order("start_time", { ascending: true }).limit(10))).filter((e) => e.status !== "FINISHED");
    if (!evs.length) return [];
    const ids = evs.map((e) => e.id);
    const fights = await run(sb.from("mma_fights").select("event_id,bout_order,fighter1_id,fighter2_id,weight_class,is_title").in("event_id", ids).order("bout_order", { ascending: true }));
    const main = {}; fights.forEach((x) => { const c = main[x.event_id]; if (!c || x.bout_order < c.bout_order) main[x.event_id] = x; });
    const fids = [...new Set(Object.values(main).flatMap((x) => [x.fighter1_id, x.fighter2_id]))];
    const fs = {}; if (fids.length) (await run(sb.from("mma_fighters").select("id,name,photo_url").in("id", fids))).forEach((f) => (fs[f.id] = f));
    const has = new Set(); try { (await run(sb.from("mma_streams").select("event_id").in("event_id", ids.map(String)))).forEach((r) => has.add(String(r.event_id))); } catch (e) {}
    return evs.map((e) => { const m = main[e.id] || {}; const live = e.status === "LIVE" || new Date(e.start_time) <= new Date();
      return { _mma: true, id: e.id, name: e.name, utc_date: e.start_time, status: live ? "LIVE" : "SCHEDULED", f1: fs[m.fighter1_id], f2: fs[m.fighter2_id], wc: m.weight_class, _s: has.has(String(e.id)) }; });
  }
  async function load(id) {
    const now = Date.now();
    const from = new Date(now - 4 * 3600e3).toISOString(), to = new Date(now + 10 * 864e5).toISOString(), past = new Date(now - 150 * 864e5).toISOString();
    const ids = id && id !== "all" ? [id] : COMPS.map((c) => c.id);
    const [a, b] = await Promise.all([
      run(sb.from("matches").select(M_SEL).in("competition_id", ids).in("status", ["SCHEDULED", "LIVE", "PAUSED"]).gte("utc_date", from).lte("utc_date", to).order("utc_date", { ascending: true }).limit(150)),
      run(sb.from("matches").select(M_SEL).in("competition_id", ids).eq("status", "FINISHED").not("raw->highlight->>id", "is", null).gte("utc_date", past).order("utc_date", { ascending: false }).limit(80)),
    ]);
    const up = a.filter(UP), done = b.filter((m) => m.status === "FINISHED" && m.raw?.highlight?.id);
    let has = new Set();
    try {
      const all = up.map((m) => m.id);
      if (all.length) (await run(sb.from("match_streams").select("match_id").in("match_id", all))).forEach((r) => has.add(String(r.match_id)));
    } catch (e) { console.warn("[streams]", e.message); }
    up.forEach((m) => { m._s = has.has(String(m.id)); });
    
    if (!id || id === "all") { try { up.push(...(await loadMma(from, to))); } catch (e) { console.warn("[streams mma]", e.message); } }
    up.sort((x, y) => (LIVE(y) - LIVE(x)) || (y._s - x._s) || (new Date(x.utc_date) - new Date(y.utc_date)));
    return { up, done };
  }

  /* ---------- шаблоны ---------- */
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>';
  const dm = (d) => new Date(d).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });

  const ini = (n) => (n || "?").split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  const fph = (f) => `<span class="sx-ph"><img src="${esc(f?.photo_url || "")}" alt="" loading="lazy" onload="this.parentNode.classList.add('ok')" onerror="this.remove()"><em>${esc(ini(f?.name))}</em></span>`;
  function mmaCard(m) {
    const live = LIVE(m), last = (f) => (f ? f.name.split(" ").slice(-1)[0] : "—");
    const badge = live ? `<span class="sx-badge live">LIVE</span>` : `<span class="sx-badge">${dm(m.utc_date)} <i>·</i> ${fmtTime(m.utc_date)}</span>`;
    return `<a class="sx-card mma" href="#/mma/event/${esc(m.id)}"><span class="sx-ufc"><img src="assets/ufc.png" alt="UFC"></span>${m._s ? `<span class="sx-play">${PLAY}</span>` : ""}
      <div class="sx-cr2">${fph(m.f1)}${fph(m.f2)}</div>${badge}
      <div class="sx-nm"><span>${esc(last(m.f1))}</span><span>${esc(last(m.f2))}</span></div>
      <div class="sx-sub">ММА. ${esc(m.name.split(":")[0])}</div></a>`;
  }
  function card(m) {
    if (m._mma) return mmaCard(m);
    const c = comp(m.competition_id), [c1, c2] = grad(m.competition_id), live = LIVE(m);
    const badge = live ? `<span class="sx-badge live">LIVE</span>` : `<span class="sx-badge">${dm(m.utc_date)} <i>·</i> ${fmtTime(m.utc_date)}</span>`;
    return `<a class="sx-card" style="--c1:${c1};--c2:${c2}" href="#/match/${esc(m.id)}">
      <img class="sx-lg" src="${esc(c.logo)}" alt="">${m._s ? `<span class="sx-play">${PLAY}</span>` : ""}
      <div class="sx-cr2">${crest(m.home, "sx-cr")}${crest(m.away, "sx-cr")}</div>
      ${badge}
      <div class="sx-nm"><span>${esc(nm(m.home))}</span><span>${esc(nm(m.away))}</span></div>
      <div class="sx-sub">Футбол. ${esc(c.short)}</div></a>`;
  }
  function rec(m) {
    const c = comp(m.competition_id), score = m.home_goals != null ? `${m.home_goals}:${m.away_goals}` : "";
    return `<a class="sx-rec" href="#/match/${esc(m.id)}"><div class="pic"><img class="lg" src="${esc(c.logo)}" alt="">${crest(m.home, "sx-cr")}<span class="sep"></span>${crest(m.away, "sx-cr")}<span class="tag">▶ Обзор</span></div>
      <div class="t">${esc(nm(m.home))} — ${esc(nm(m.away))}</div><div class="s">${esc(c.short)}${score ? " · " + score : ""} · ${dm(m.utc_date)}</div></a>`;
  }
  function tile(c) {
    const [c1, c2] = grad(c.id);
    return `<a class="sx-t" style="--c1:${c1};--c2:${c2}" href="#/streams/${c.id}"><img src="${esc(c.logo)}" alt=""><b>${esc(c.name)}</b></a>`;
  }
  const head = (t, href) => `<div class="sx-h"><h2>${t}</h2>${href ? `<a href="${href}" aria-label="Все">все ›</a>` : ""}</div>`;
  const row = (arr, fn, empty, grid) => arr.length ? `<div class="${grid ? "sx-grid" : "sx-row"}">${arr.map(fn).join("")}</div>` : `<div class="sx-empty">${empty}</div>`;


  /* ---------- скелетоны ---------- */
  const sb_ = (c, st) => `<i class="skl ${c}"${st ? ` style="${st}"` : ""}></i>`;
  const skRow = (n, cls, extra) => `<div class="sx-row">${Array.from({ length: n }, () => `<div>${sb_(cls)}${extra || ""}</div>`).join("")}</div>`;
  const skSec = (body) => `<div class="sx-sec">${sb_("sx-sk-h")}${body}</div>`;
  const recSk = `${sb_("sx-sk-l", "width:85%")}${sb_("sx-sk-l", "width:45%;margin-top:8px")}`;
  function skeleton(id) {
    const cards = skSec(skRow(3, "sx-sk-c")), recs = skSec(skRow(3, "sx-sk-p", recSk));
    if (!id) return `<div class="wrap sx skl-page"><div class="sx-sec" style="margin-top:20px">${sb_("sx-sk-h")}${skRow(3, "sx-sk-t")}</div>${cards}${recs}</div>`;
    return `<div class="wrap sx skl-page"><div class="sx-sec" style="margin-top:20px">${sb_("sx-sk-h", "width:30%")}</div>${cards}${recs}</div>`;
  }
  const leaguesSk = () => `<div class="wrap lg skl-page"><div style="padding:20px 4px 6px">${sb_("", "height:32px;width:35%;border-radius:10px")}</div><div style="padding:10px 4px">${sb_("", "height:44px;border-radius:14px")}</div>${Array.from({ length: 8 }, (_, i) => `<div class="sx-lgsk">${sb_("circle")}${sb_("", `height:14px;width:${[52, 40, 60, 45, 56, 38, 50, 44][i]}%`)}</div>`).join("")}</div>`;

  /* ---------- страница ---------- */
  let busy = false;
  async function render() {
    if (busy) return; busy = true;
    const app = document.querySelector("#app"), id = partOf(), key = location.hash;
    try {
      markActive();
      app.innerHTML = skeleton(id);
      window.scrollTo({ top: 0 });
      const { up, done } = await load(id);
      if (location.hash !== key) return;
      let h;
      if (id === "all") {
        h = `<a class="sx-back" href="#/streams">‹ Все трансляции</a>
          <div class="sx-sec" style="margin-top:14px">${head("Прямые трансляции")}${row(up, card, "Пока нет запланированных трансляций.", true)}</div>
          <div class="sx-sec">${head("Обзоры матчей")}${row(done, rec, "Обзоров пока нет.", true)}</div>`;
      } else if (id) {
        const c = comp(id);
        h = `<a class="sx-back" href="#/streams">‹ Все трансляции</a>
          <div class="sx-sec" style="margin-top:14px">${head(esc(c.name) + ". Прямые трансляции")}${row(up, card, "Пока нет запланированных трансляций.")}</div>
          <div class="sx-sec">${head(esc(c.name) + ". Обзоры матчей")}${row(done, rec, "Обзоров пока нет.")}</div>`;
      } else {
        h = `<div class="sx-sec" style="margin-top:20px">${head("Турниры")}<div class="sx-row"><a class="sx-t" style="--c1:#c4122b;--c2:#14080c" href="#/mma"><span class="sx-ufcl"><img src="assets/ufc.png" alt="UFC"></span><b>UFC</b></a>${COMPS.map(tile).join("")}</div></div>
          <div class="sx-sec">${head("Все трансляции", "#/streams/all")}${row(up.slice(0, 14), card, "Пока нет запланированных трансляций.")}</div>
          <div class="sx-sec">${head("Обзоры матчей", "#/streams/all")}${row(done.slice(0, 14), rec, "Обзоров пока нет.")}</div>`;
      }
      app.innerHTML = `<div class="wrap sx">${h}</div>`;
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="wrap sx"><div class="sx-empty" style="margin-top:24px">Не удалось загрузить трансляции. ${esc(e.message || e)}</div></div>`;
    } finally { busy = false; }
  }

  /* ---------- подключение к роутеру app.js ---------- */
  const origHome = window.viewHome;
  window.viewHome = function () { return isStreams() ? render() : origHome.apply(this, arguments); };


  /* «Лиги»: скелетон, пока подгружаются логотипы */
  const origLeagues = window.viewLeagues;
  if (typeof origLeagues === "function") window.viewLeagues = async function () {
    const app = document.querySelector("#app"), self = this, args = arguments;
    app.innerHTML = leaguesSk();
    try {
      await Promise.race([
        Promise.all(COMPS.map((c) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = c.logo; }))),
        new Promise((ok) => setTimeout(ok, 700)),
      ]);
    } catch (e) {}
    if (/^#\/leagues(\/|\?|$)/.test(location.hash)) return origLeagues.apply(self, args);
  };

  /* страница могла быть открыта сразу по ссылке #/streams — главная из app.js успеет отрисоваться раньше нас */
  let tmr;
  new MutationObserver(() => {
    if (!isStreams()) return;
    clearTimeout(tmr);
    tmr = setTimeout(() => { const a = document.querySelector("#app"); if (a && !a.querySelector(".sx")) render(); }, 80);
  }).observe(document.querySelector("#app"), { childList: true });

  window.addEventListener("hashchange", markActive);
  if (isStreams()) setTimeout(() => { const a = document.querySelector("#app"); if (!a.querySelector(".sx")) render(); }, 0);
})();

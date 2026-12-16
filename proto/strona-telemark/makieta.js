// Makieta 3 nowej strony Telemarka (16.12.2026): układ starej strony licznika (główna kolumna i prawa kolumna).
// Warianty do porównania: tabela pucharów (liczby / narty obok siebie), historia (tabela / awatary / linijka),
// rekordy (data drobnym druczkiem / data po najechaniu). Dane prawdziwe: TABELE (odczyt /tm/tabele z prod);
// przykład ułożony na stałe: hef ma 2 lata, 2 miesiące i 4 tygodnie (pytanie Mateusza).
(function () {
  const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const MIES = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
  const MIES_D = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  const plus = (day, n) => new Date(Date.parse(day + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const dow = (day) => new Date(day + "T12:00:00Z").getUTCDay() || 7;
  const mondayOf = (day) => plus(day, 1 - dow(day));
  const isoMonday = (key) => { const [, y, w] = /^w(\d{4})-(\d{2})$/.exec(key); return plus(mondayOf(y + "-01-04"), 7 * (+w - 1)); };
  // jak strona: tydzień należy do miesiąca swojego czwartku, tydzień 1 = ten z 1. dniem miesiąca
  function weekInfo(key) {
    const mon = isoMonday(key), thu = plus(mon, 3);
    const n = Math.round((Date.parse(mon) - Date.parse(mondayOf(thu.slice(0, 8) + "01"))) / (7 * 864e5)) + 1;
    return { m: "m" + thu.slice(0, 7), n, mon };
  }
  const dayWords = (day) => `${+day.slice(8, 10)} ${MIES_D[+day.slice(5, 7) - 1]}`;
  // metry zawsze z jednym miejscem po przecinku („53,0”), żeby wszystkie liczby miały ten sam kształt (Mateusz 16.12)
  const mm1 = (m) => (+m).toFixed(1).replace(".", ",");
  const ski = (t) => `<svg class="cup"><use href="#${{ w: "nartyW", m: "nartyM", y: "nartyY" }[t]}"/></svg>`;
  const av = (p, tip) => {
    const url = p.uid ? AVATARS[p.uid] : "";
    const t = tip ? ` title="${E(tip)}"` : "";
    return url ? `<span class="rav"${t} style="background-image:url('${E(url)}')"></span>` : `<span class="rav"${t}>${E((p.nick || "?")[0].toUpperCase())}</span>`;
  };
  // awatar i nick w jednym kawałku: w wierszach z odstępami (flex) nick nie odjeżdża od awatara
  const who = (p) => `<span class="who1">${av(p)}${E(p.nick)}</span>`;
  const mname = (mk) => `${MIES[+mk.slice(6, 8) - 1]} ${mk.slice(1, 5)}`;

  // --- dane ---
  const T = TABELE;
  const yearRows = T.okresy.find((o) => o.k === "y").rows;
  const curM = T.okresy.find((o) => o.k === "m").key;
  function realData() {
    const titles = [];
    for (const s of T.slawa) for (const k of s.puchary) titles.push({ key: k, p: { nick: s.nick, uid: s.uid }, ex: false });
    return { titles, cur: curM };
  }
  function exampleData() {
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const top = yearRows.slice(0, 8).map((r) => ({ nick: r.nick, uid: r.uid }));
    const hef = top.find((p) => p.nick === "hef") || top[2];
    const others = top.filter((p) => p !== hef);
    const W = [6, 5, 4, 3, 2, 1.5, 1];
    const pick = () => { let x = rnd() * W.reduce((a, b) => a + b); for (let i = 0; i < others.length; i++) if ((x -= W[i]) < 0) return others[i]; return others[0]; };
    const titles = [];
    let mon = "2026-11-16";
    const HEF_W = [1, 6, 11, 19], HEF_M = [1, 4];
    for (let i = 0; i < 25; i++, mon = plus(mon, 7)) {
      const thu = plus(mon, 3), wk = Math.round((Date.parse(mon) - Date.parse(mondayOf(thu.slice(0, 4) + "-01-04"))) / (7 * 864e5)) + 1;
      titles.push({ key: `w${thu.slice(0, 4)}-${String(wk).padStart(2, "0")}`, p: HEF_W.includes(i) ? hef : pick(), ex: true });
    }
    ["m2026-11", "m2026-12", "m2027-01", "m2027-02", "m2027-03", "m2027-04"].forEach((m, i) => titles.push({ key: m, p: HEF_M.includes(i) ? hef : pick(), ex: true }));
    titles.push({ key: "y2026", p: hef, ex: true }, { key: "y2025", p: hef, ex: true }); // drugi rok tylko po to, żeby było widać 2 lata
    return { titles, cur: "m2027-05" };
  }

  // --- tabela pucharów: jak ranking postów ---
  let cupV = "2"; // Mateusz 16.12: narty obok siebie
  function drawCups({ titles }) {
    const by = new Map();
    for (const t of titles) (by.get(t.p.uid) || by.set(t.p.uid, { p: t.p, y: 0, m: 0, w: 0, ex: t.ex }).get(t.p.uid))[t.key[0]]++;
    const list = [...by.values()].sort((a, b) => b.y - a.y || b.m - a.m || b.w - a.w || a.p.nick.localeCompare(b.p.nick));
    let place = 0, prev = "";
    const pl = (e, i) => { const sig = `${e.y}/${e.m}/${e.w}`; if (sig !== prev) place = i + 1; prev = sig; return place; };
    const n = (t, v) => `<td class="n${v ? "" : " z"}">${v ? ski(t) + v : "–"}</td>`;
    const rep = (t, v) => Array.from({ length: v }, () => ski(t)).join("");
    let h;
    if (cupV === "1") {
      h = `<thead><tr><th>#</th><th>Użytkownik</th><th class="n">Rok</th><th class="n">Miesiąc</th><th class="n">Tydzień</th></tr></thead><tbody>` +
        list.map((e, i) => `<tr class="${e.ex ? "ex" : ""}"><td>${pl(e, i)}</td><td>${who(e.p)}</td>${n("y", e.y)}${n("m", e.m)}${n("w", e.w)}</tr>`).join("");
    } else {
      h = `<thead><tr><th>#</th><th>Użytkownik</th><th>Puchary</th><th class="n">Razem</th></tr></thead><tbody>` +
        list.map((e, i) => { const n = pl(e, i);
          return `<tr class="${e.ex ? "ex" : ""}${n === 1 ? " lead" : ""}"><td>${n <= 3 ? `<span class="pos p${n}">${n}</span>` : n}</td><td style="white-space:nowrap">${who(e.p)}</td>` +
          `<td><div class="shelf">${rep("y", e.y)}${rep("m", e.m)}${rep("w", e.w)}</div></td>` +
          `<td class="n">${e.y + e.m + e.w}</td></tr>`; }).join("");
    }
    document.getElementById("cupTab").innerHTML = h + "</tbody>";
  }

  // --- historia: tylko zamknięte okresy; trwający miesiąc i rok pominięte ---
  let histV = "a";
  function drawHist({ titles, cur }) {
    const months = new Map();
    for (const t of titles) {
      if (t.key[0] === "y") continue;
      const mk = t.key[0] === "m" ? t.key : weekInfo(t.key).m;
      if (mk >= cur) continue; // trwający miesiąc nie jest jeszcze historią (Mateusz 16.12)
      const e = months.get(mk) || months.set(mk, { m: null, w: [] }).get(mk);
      if (t.key[0] === "m") e.m = t; else e.w.push(t);
    }
    const keys = [...months.keys()].sort().reverse();
    const yrs = titles.filter((t) => t.key[0] === "y").sort((a, b) => (a.key < b.key ? 1 : -1))
      .map((t) => `<div class="hy${t.ex ? " ex" : ""}"><b>Rok ${t.key.slice(1)}</b><span class="chip chy">${ski("y")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span></div>`).join("");
    // tygodnie bez numerów: po kolei w czasie, daty w dymku (tydzień 5 mylił: Mateusz 16.12)
    const chip = (t) => { const w = weekInfo(t.key); return `<span class="chip${t.ex ? " ex" : ""}" title="${E(`tydzień ${dm2(w.mon)}–${dm2(plus(w.mon, 6))}: ${t.p.nick}`)}">${ski("w")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span>`; };
    const h = keys.map((mk) => { const e = months.get(mk);
      return `<div class="hm"><span class="ml${e.m && e.m.ex ? " ex" : ""}"><b>${mname(mk)}</b>${e.m ? `<span class="chip chm">${ski("m")}${av(e.m.p)}<span class="n">${E(e.m.p.nick)}</span></span>` : '<span class="e">–</span>'}</span>` +
        `<span class="chips">${e.w.sort((a, b) => (a.key < b.key ? -1 : 1)).map(chip).join("")}</span></div>`; }).join("");
    const el = document.getElementById("hist");
    el.className = histV === "b" ? "hb" : "";
    el.innerHTML = yrs + (keys.length ? h : '<p class="note">Jeszcze nie ma zamkniętych miesięcy.</p>');
  }
  const dm2 = (day) => `${+day.slice(8, 10)}.${day.slice(5, 7)}`;
  function drawHistOld({ titles, cur }) {
    const months = new Map();
    for (const t of titles) {
      if (t.key[0] === "y") continue;
      const mk = t.key[0] === "m" ? t.key : weekInfo(t.key).m;
      if (mk >= cur) continue; // trwający miesiąc nie jest jeszcze historią (Mateusz 16.12)
      const e = months.get(mk) || months.set(mk, { m: null, w: {} }).get(mk);
      if (t.key[0] === "m") e.m = t; else e.w[weekInfo(t.key).n] = t;
    }
    const keys = [...months.keys()].sort().reverse();
    const years = titles.filter((t) => t.key[0] === "y").sort((a, b) => (a.key < b.key ? 1 : -1));
    const yrs = years.map((t) => `<div class="hy${t.ex ? " ex" : ""}">${ski("y")}<b>Rok ${t.key.slice(1)}</b>${who(t.p)}</div>`).join("");
    let h = "";
    if (histV === "1") {
      const cols = [1, 2, 3, 4, 5];
      h = `<table class="ht"><thead><tr><th style="width:110px">Miesiąc</th>${cols.map((c) => `<th>Tydzień ${c}</th>`).join("")}<th class="mc">${ski("m")} Mistrz miesiąca</th></tr></thead><tbody>` +
        keys.map((mk) => { const e = months.get(mk);
          return `<tr><td class="mo">${mname(mk)}</td>${cols.map((c) => `<td>${e.w[c] ? who(e.w[c].p) : '<span class="e">–</span>'}</td>`).join("")}<td class="mc">${e.m ? who(e.m.p) : '<span class="e">–</span>'}</td></tr>`; }).join("") + "</tbody></table>";
    } else if (histV === "2") {
      h = `<ul class="ha">` + keys.map((mk) => { const e = months.get(mk);
        const wk = Object.keys(e.w).sort().map((n) => av(e.w[n].p, `tydzień ${n}: ${e.w[n].p.nick}`)).join("");
        return `<li><span class="mo">${mname(mk)}</span><span class="mc">${e.m ? av(e.m.p, "mistrz miesiąca") + E(e.m.p.nick) : '<span class="e">–</span>'}</span><span class="wk"><span class="lbl">tygodnie</span>${wk}</span></li>`; }).join("") + "</ul>";
    } else {
      h = `<ul class="h3">` + keys.map((mk) => { const e = months.get(mk);
        const cnt = new Map();
        for (const t of Object.values(e.w)) cnt.set(t.p.nick, (cnt.get(t.p.nick) || 0) + 1);
        const wk = [...cnt].sort((a, b) => b[1] - a[1]).map(([nick, c]) => `<b>${E(nick)}</b>${c > 1 ? " ×" + c : ""}`).join(", ");
        return `<li><span class="mo">${mname(mk)}</span><span class="mc">${ski("m")} ${e.m ? E(e.m.p.nick) : "–"}</span><span class="wk">${ski("w")} ${wk || "–"}</span></li>`; }).join("") + "</ul>";
    }
    document.getElementById("hist").innerHTML = yrs + (keys.length ? h : '<p class="note">Jeszcze nie ma zamkniętych miesięcy.</p>');
  }

  // --- rekordy skoczni: prawa kolumna, jedna linia; 3 prawdziwe (dzisiejsze skocznie), reszta przykład ---
  const real = new Map(T.rekordy.skocznia.filter(Boolean).map((r) => [r.hill, r]));
  const todayHills = new Set(T.rekordy.dzis.filter(Boolean).map((r) => r.hill));
  function recOf(h, i) {
    if (real.has(h.id)) return { ...real.get(h.id), ex: false };
    const x = Math.sin(i * 12.9898) * 43758.5453, f = x - Math.floor(x);
    const r = yearRows.slice(0, 10)[Math.floor(f * 7)];
    return { nick: r.nick, uid: r.uid, m: Math.round(h.k * (1.06 + f * 0.1) * 2) / 2, day: plus("2026-11-16", Math.floor(f * 29)), ex: true };
  }
  let recV = "2"; // Mateusz 16.12: metry w ramce
  function drawRec() {
    let i = 0;
    document.getElementById("rec").className = "r-" + recV;
    document.getElementById("rec").innerHTML = [["mała", "Małe"], ["średnia", "Średnie"], ["mamucia", "Mamucie"]].map(([g, name]) =>
      `<p class="gh">${name}</p><ul class="rec">` + HILLS.filter((h) => h.g === g).map((h) => {
        const r = recOf(h, i++), dz = todayHills.has(h.id);
        return `<li class="${dz ? "dz" : ""}${r.ex ? " ex" : ""}" title="${E(`${h.name} K${h.k}: ${mm1(r.m)} m, ${r.nick}, ${dayWords(r.day)}`)}">` +
          `<span class="hn">${E(h.name)}<small>K${h.k}</small></span><span class="by">${who(r)}</span>` +
          `<span class="mm">${mm1(r.m)} m<span class="d">${dayWords(r.day)}</span></span>` +
          // ▶ za metrami, jak w wyścigach i kartach mistrzów (strona.js play): obejrzenie rekordowego skoku
          `<button type="button" class="rpl" title="Obejrzyj skok: ${E(r.nick)}, ${mm1(r.m)} m" aria-label="Obejrzyj rekordowy skok">▶</button></li>`;
      }).join("") + "</ul>").join("");
  }

  // --- legenda: tylko Telemark ---
  const fire = (cls, sym, a, b, c) => `<svg class="cup fire ${cls}" viewBox="0 -14 64 78"><g class="fl"><path d="M32 -12c5 8 13 12 13 23a13 13 0 0 1-26 0c0-7 4-10 5-16 2 5 4 6 5 8 1-5 1-9 3-15z" fill="${a}"/><path d="M32 0c3 5 8 8 8 14a8 8 0 0 1-16 0c0-4 2-7 4-10 1 2 2 3 3 4z" fill="${b}"/><path d="M32 8c2 3 4 4 4 7a4 4 0 0 1-8 0c0-2 1-4 2-5z" fill="${c}"/></g><use href="#${sym}"/></svg>`;
  document.getElementById("legendSlot").outerHTML = `<footer class="legend"><h2>Legenda</h2><div class="lg">
    <div><span class="ic">${ski("y")}</span><p><b>Narty roku</b><span>najwięcej punktów z 200 najlepszych dni roku</span></p></div>
    <div><span class="ic">${fire("fm", "nartyM", "#7b3fd1", "#b98cff", "#f0e2ff")}</span><p><b>Narty miesiąca</b><span>najwięcej punktów z 20 najlepszych dni miesiąca</span></p></div>
    <div><span class="ic">${fire("fw", "nartyW", "#c9961a", "#f3c93a", "#fff3b8")}</span><p><b>Płonące złote narty</b><span>każdy tytuł mistrza miesiąca przekształca jedne złote narty w płonące</span></p></div>
    <div><span class="ic">${ski("w")}</span><p><b>Narty tygodnia</b><span>najwięcej punktów z 5 najlepszych dni tygodnia (poniedziałek–niedziela)</span></p></div></div></footer>`;

  // --- wejście do gry: 1 baner z obrazem gry, 2 karty dzisiejszych skoczni z przyciskiem ---
  let ctaV = "1";
  function drawCta() {
    const hills = T.rekordy.dzis.map((r, g) => HILLS.find((x) => x.id === (r ? r.hill : T.rekordy.skocznia[g].hill)));
    const left = (() => { const o = T.okresy.find((x) => x.k === "w"); const s = Math.max(0, o.koniecTs - Date.now() / 1000) % 86400; return `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`; })();
    const G = ["mała", "średnia", "mamucia"];
    const el = document.getElementById("cta");
    if (ctaV === "1") {
      el.innerHTML = `<div class="cta1"><div><div class="t">Skocznie dnia</div>` +
        `<div class="hs">${hills.map((h) => `<span class="h1n">${E(h.name)}<small>K${h.k}</small></span>`).join("&nbsp;· ")}</div>` +
        `<div class="s">10 skoków na każdej skoczni · nowe skocznie za <span class="left">${left}</span></div></div>` +
        `<button type="button" class="playbtn">ZAGRAJ<small>skacz w przeglądarce</small></button></div>`;
    } else {
      el.innerHTML = `<div class="cta2">` + hills.map((h, g) => { const r = T.rekordy.dzis[g];
        return `<div class="hc"><div class="g">${G[g]}</div><div class="n">${E(h.name)}<small>K${h.k}</small></div><div class="r">${r ? `dziś najdalej ${mm1(r.m)} m, ${E(r.nick)}` : "dziś jeszcze nikt"}</div></div>`; }).join("") +
        `<button type="button" class="playbtn">Zagraj<small>nowe skocznie za ${left}</small></button></div>`;
    }
    el.querySelector(".playbtn").addEventListener("click", () => document.querySelector(".tm-play").click());
  }
  // licznik do nowych skoczni odlicza na żywo (co 30 s), bez przerysowania baneru
  setInterval(() => {
    const o = T.okresy.find((x) => x.k === "w"), s = Math.max(0, o.koniecTs - Date.now() / 1000) % 86400;
    document.querySelectorAll("#cta .left").forEach((x) => (x.textContent = `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`));
  }, 30000);

  // --- przełączniki makiety; adres np. #pol,cta2,histb,rec3 ustawia je od razu (do zrzutów) ---
  let tryb = "dzis";
  const H = location.hash;
  if (/pol/.test(H)) tryb = "pol";
  const m1 = /cta(\d)/.exec(H); if (m1) ctaV = m1[1];
  const m2 = /hist([ab])/.exec(H); if (m2) histV = m2[1];
  const m3 = /rec(\d)/.exec(H); if (m3) recV = m3[1];
  let szer = "1320"; // szerokość strony +10% (Mateusz 16.12; porównywane 1200, 1440, 1560)
  const state = () => ({ tryb, cta: ctaV, hist: histV, rec: recV, szer });
  const mark = () => document.querySelectorAll(".mk button").forEach((x) => x.classList.toggle("on", state()[x.dataset.k] === x.dataset.v));
  const all = () => {
    document.body.classList.toggle("t-pol", tryb === "pol");
    document.documentElement.style.setProperty("--szer", szer + "px");
    const d = tryb === "dzis" ? realData() : exampleData();
    drawCta(); drawCups(d); drawHist(d); drawRec(); mark();
  };
  document.querySelector(".mk").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (!b) return;
    ({ tryb: () => (tryb = b.dataset.v), cta: () => (ctaV = b.dataset.v), hist: () => (histV = b.dataset.v), rec: () => (recV = b.dataset.v), szer: () => (szer = b.dataset.v) })[b.dataset.k]();
    all();
    // zmiany są poza pierwszym ekranem: przewijam do zmienionej części
    if (b.dataset.k === "cta") return scrollTo({ top: 0, behavior: "smooth" });
    const el = document.getElementById({ rec: "rec", hist: "hist", tryb: "cupCard", szer: "hist" }[b.dataset.k]);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
  });
  all();
})();

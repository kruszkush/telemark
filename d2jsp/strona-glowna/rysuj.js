// Strona Telemarka (16.12.2026): baner „Skocznie dnia”, tabela pucharów, historia mistrzów, rekordy 23 skoczni, legenda.
// Wygląd: makieta proto/strona-telemark (wersja 5), ustalenia docs/zasady_strona_telemark.md.
// Dane: odczyt /tm/tabele, który robi telemark/strona.js i oddaje tu przez window.tmStrona(j) po każdym odświeżeniu.
// HILLS (23 skocznie z kodu gry) i AVATARS wpisuje skrypt publikacji (scripts/d2jsp-strona.py).
(function () {
  const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const MIES = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
  const MIES_D = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  const plus = (day, n) => new Date(Date.parse(day + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const dow = (day) => new Date(day + "T12:00:00Z").getUTCDay() || 7;
  const mondayOf = (day) => plus(day, 1 - dow(day));
  const isoMonday = (key) => { const [, y, w] = /^w(\d{4})-(\d{2})$/.exec(key); return plus(mondayOf(y + "-01-04"), 7 * (+w - 1)); };
  // tydzień należy do miesiąca swojego czwartku (jak karty mistrzów)
  const weekMonth = (key) => "m" + plus(isoMonday(key), 3).slice(0, 7);
  const dayWords = (day) => `${+day.slice(8, 10)} ${MIES_D[+day.slice(5, 7) - 1]}`;
  const dm2 = (day) => `${+day.slice(8, 10)}.${day.slice(5, 7)}`;
  const mm1 = (m) => (+m).toFixed(1).replace(".", ","); // zawsze jedno miejsce po przecinku: „53,0” (Mateusz 16.12)
  const ski = (t) => `<svg class="cup"><use href="#${{ w: "nartyW", m: "nartyM", y: "nartyY" }[t]}"/></svg>`;
  const avatars = () => (typeof D !== "undefined" && D && D.avatars) || {};
  const av = (p) => {
    const url = p.uid ? avatars()[p.uid] : "";
    return url ? `<span class="rav" style="background-image:url('${E(url)}')"></span>` : `<span class="rav">${E((p.nick || "?")[0].toUpperCase())}</span>`;
  };
  const who = (p) => `<span class="who1">${av(p)}${E(p.nick)}</span>`;
  const mname = (mk) => `${MIES[+mk.slice(6, 8) - 1]} ${mk.slice(1, 5)}`;
  const $ = (id) => document.getElementById(id);

  // Czas do północy w Polsce liczony na miejscu: baner działa też, gdy serwer nie odpowiada.
  const WAW = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  function left() {
    const [h, m] = WAW.format(new Date()).split(":").map(Number);
    const s = 24 * 60 - (h * 60 + m);
    return `${Math.floor(s / 60)} h ${s % 60} min`;
  }

  // --- baner: od razu, bez danych; nazwy skoczni dochodzą z odczytem ---
  $("cta").innerHTML = `<div class="cta1"><div><div class="t">Skocznie dnia</div><div class="hs"></div>` +
    `<div class="s">10 skoków na każdej skoczni · nowe skocznie za <span class="left">${left()}</span></div></div>` +
    `<button type="button" class="playbtn">ZAGRAJ<small>skacz w przeglądarce</small></button></div>`;
  $("cta").querySelector(".playbtn").addEventListener("click", () => { const b = document.querySelector(".tm-play"); if (b) b.click(); });
  setInterval(() => document.querySelectorAll("#cta .left").forEach((x) => (x.textContent = left())), 30000);
  const hillOf = (id) => HILLS.find((h) => h.id === id);
  function drawCta(T) {
    // dzisSkocznie: 3 dzisiejsze skocznie od serwera; starszy serwer: z rekordów dzisiejszych skoczni
    const R = T.rekordy || {};
    const ids = R.dzisSkocznie || (R.skocznia || []).map((r, g) => (r ? r.hill : ((R.dzis || [])[g] || {}).hill));
    const hills = ids.map(hillOf).filter(Boolean);
    if (hills.length) $("cta").querySelector(".hs").innerHTML = hills.map((h) => `<span class="h1n">${E(h.name)}<small>K${h.k}</small></span>`).join("&nbsp;· ");
  }

  // --- tabela pucharów: rok, miesiąc, tydzień; narty obok siebie ---
  function drawCups(titles) {
    const by = new Map();
    for (const t of titles) (by.get(t.p.uid) || by.set(t.p.uid, { p: t.p, y: 0, m: 0, w: 0 }).get(t.p.uid))[t.key[0]]++;
    const list = [...by.values()].sort((a, b) => b.y - a.y || b.m - a.m || b.w - a.w || a.p.nick.localeCompare(b.p.nick));
    let place = 0, prev = "";
    const pl = (e, i) => { const sig = `${e.y}/${e.m}/${e.w}`; if (sig !== prev) place = i + 1; prev = sig; return place; };
    const rep = (t, v) => Array.from({ length: v }, () => ski(t)).join("");
    $("cupTab").innerHTML = !list.length ? '<tbody><tr><td class="note">Jeszcze nikt nie zdobył pucharu.</td></tr></tbody>' :
      `<thead><tr><th>#</th><th>Użytkownik</th><th>Puchary</th><th class="n">Razem</th></tr></thead><tbody>` +
      list.map((e, i) => { const n = pl(e, i);
        return `<tr class="${n === 1 ? "lead" : ""}"><td>${n <= 3 ? `<span class="pos p${n}">${n}</span>` : n}</td><td style="white-space:nowrap">${who(e.p)}</td>` +
          `<td><div class="shelf">${rep("y", e.y)}${rep("m", e.m)}${rep("w", e.w)}</div></td><td class="n">${e.y + e.m + e.w}</td></tr>`; }).join("") + "</tbody>";
  }

  // --- historia: przyznane puchary (zamknięte okresy). Trwający miesiąc ma swój wiersz z zakończonymi tygodniami i kreską
  // zamiast mistrza miesiąca, żeby historia zgadzała się z tabelą pucharów (Mateusz 16.12: 4 złote narty w tabeli, 2 w historii).
  function drawHist(titles) {
    const months = new Map();
    for (const t of titles) {
      if (t.key[0] === "y") continue;
      const mk = t.key[0] === "m" ? t.key : weekMonth(t.key);
      const e = months.get(mk) || months.set(mk, { m: [], w: [] }).get(mk);
      e[t.key[0]].push(t);
    }
    const keys = [...months.keys()].sort().reverse();
    const yrs = titles.filter((t) => t.key[0] === "y").sort((a, b) => (a.key < b.key ? 1 : -1))
      .map((t) => `<div class="hy"><b>Rok ${t.key.slice(1)}</b><span class="chip chy">${ski("y")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span></div>`).join("");
    const chip = (t) => { const mon = isoMonday(t.key);
      return `<span class="chip" title="${E(`tydzień ${dm2(mon)}–${dm2(plus(mon, 6))}: ${t.p.nick}`)}">${ski("w")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span>`; };
    const mchip = (t) => `<span class="chip chm">${ski("m")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span>`;
    const h = keys.map((mk) => { const e = months.get(mk);
      return `<div class="hm"><span class="ml"><b>${mname(mk)}</b>${e.m.length ? e.m.map(mchip).join("") : '<span class="e">–</span>'}</span>` +
        `<span class="chips">${e.w.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)).map(chip).join("")}</span></div>`; }).join("");
    $("hist").innerHTML = yrs + (keys.length ? h : '<p class="note">Jeszcze nikt nie zdobył pucharu.</p>');
  }

  // --- rekordy 23 skoczni: najdłuższy ustany skok ze wszystkich dni; ▶ ogląda go w grze ---
  function drawRec(T) {
    const R = T.rekordy || {};
    const list = R.wszystkie || R.skocznia || []; // „wszystkie” od serwera z 23 skoczniami; wcześniej tylko 3 dzisiejsze
    const rec = new Map(list.filter(Boolean).map((r) => [r.hill, r]));
    const today = new Set((R.dzisSkocznie || (R.skocznia || []).filter(Boolean).map((r) => r.hill)));
    $("rec").innerHTML = [["mała", "Małe"], ["średnia", "Średnie"], ["mamucia", "Mamucie"]].map(([g, name]) =>
      `<p class="gh">${name}</p><ul class="rec">` + HILLS.filter((h) => h.g === g).map((h) => {
        const r = rec.get(h.id), dz = today.has(h.id) ? ' class="dz"' : "";
        if (!r) return `<li${dz}><span class="hn">${E(h.name)}<small>K${h.k}</small></span><span class="by"></span><span class="mm none">–</span><span></span></li>`;
        return `<li${dz} title="${E(`${h.name} K${h.k}: ${mm1(r.m)} m, ${r.nick}, ${dayWords(r.day)}`)}">` +
          `<span class="hn">${E(h.name)}<small>K${h.k}</small></span><span class="by">${who(r)}</span><span class="mm">${mm1(r.m)} m</span>` +
          (r.gid && r.odblok && r.odblok > (T.day || "") ? `<button type="button" class="rpl" disabled title="Skok ze Szczytowania miesiąca, można go obejrzeć od ${dayWords(r.odblok)}" aria-label="Skok można obejrzeć od ${dayWords(r.odblok)}">▶</button>` :
            r.gid ? `<button type="button" class="rpl" data-gid="${E(r.gid)}" title="Obejrzyj skok: ${E(r.nick)}, ${mm1(r.m)} m" aria-label="Obejrzyj rekordowy skok">▶</button>` : "<span></span>") + "</li>";
      }).join("") + "</ul>").join("");
  }
  // ▶ rekordu: ten sam podgląd co ▶ w wyścigach (telemark/strona.js otwiera grę z ?ogladaj=gid)
  $("rec").addEventListener("click", (e) => {
    const b = e.target.closest(".rpl[data-gid]");
    if (b && typeof window.tmOgladaj === "function") window.tmOgladaj(b.dataset.gid);
  });

  // --- legenda ---
  const fire = (cls, sym, a, b, c) => `<svg class="cup fire ${cls}" viewBox="0 -14 64 78"><g class="fl"><path d="M32 -12c5 8 13 12 13 23a13 13 0 0 1-26 0c0-7 4-10 5-16 2 5 4 6 5 8 1-5 1-9 3-15z" fill="${a}"/><path d="M32 0c3 5 8 8 8 14a8 8 0 0 1-16 0c0-4 2-7 4-10 1 2 2 3 3 4z" fill="${b}"/><path d="M32 8c2 3 4 4 4 7a4 4 0 0 1-8 0c0-2 1-4 2-5z" fill="${c}"/></g><use href="#${sym}"/></svg>`;
  $("legendSlot").outerHTML = `<footer class="legend"><h2>Legenda</h2><div class="lg">
    <div><span class="ic">${ski("y")}</span><p><b>Narty roku</b><span>najwięcej punktów z 200 najlepszych dni roku</span></p></div>
    <div><span class="ic">${fire("fm", "nartyM", "#7b3fd1", "#b98cff", "#f0e2ff")}</span><p><b>Narty miesiąca</b><span>najwięcej punktów z 20 najlepszych dni miesiąca</span></p></div>
    <div><span class="ic">${fire("fw", "nartyW", "#c9961a", "#f3c93a", "#fff3b8")}</span><p><b>Płonące złote narty</b><span>każdy tytuł mistrza miesiąca przekształca jedne złote narty w płonące</span></p></div>
    <div><span class="ic">${ski("w")}</span><p><b>Narty tygodnia</b><span>najwięcej punktów z 5 najlepszych dni tygodnia (poniedziałek–niedziela)</span></p></div></div></footer>`;

  // --- wejście: telemark/strona.js po każdym odczycie ---
  window.tmStrona = function (T) {
    const titles = [];
    for (const s of T.slawa || []) for (const k of s.puchary) titles.push({ key: k, p: { nick: s.nick, uid: s.uid } });
    drawCta(T);
    drawCups(titles);
    drawHist(titles);
    drawRec(T);
  };
  drawRec({}); // lista skoczni z kreskami, zanim przyjdą dane
})();

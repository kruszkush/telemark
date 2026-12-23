// Strona Telemarka: wąski baner „Skocznie dnia” z czterema liderami, tabela pucharów, historia mistrzów obok „Za co są
// puchary”, rekordy 23 skoczni (rozwijane). Wygląd: przyjęta makieta proto/walka-o-skocznie, ustalenia
// docs/zasady_walka_o_skocznie.md i docs/zasady_strona_telemark.md. Mapę rysuje szczyt.js.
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
  const ski = (t) => `<svg class="cup"><use href="#${{ w: "nartyW", m: "nartyM", y: "nartyY", s: "szczyt-znak" }[t]}"/></svg>`;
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

  // --- baner: od razu, bez danych; nazwy skoczni i liderzy dochodzą z odczytem ---
  $("cta").innerHTML = `<div class="pas"><div><div class="t">Skocznie dnia</div><div class="hs"></div></div>` +
    `<div class="kiedy">nowe skocznie za <span class="left">${left()}</span></div><button type="button" class="playbtn">ZAGRAJ</button></div><div class="lid" id="lid"></div>`;
  $("cta").querySelector(".playbtn").addEventListener("click", () => window.tmGraj && window.tmGraj());
  setInterval(() => document.querySelectorAll("#cta .left").forEach((x) => (x.textContent = left())), 30000);
  const hillOf = (id) => HILLS.find((h) => h.id === id);
  function drawCta(T) {
    // dzisSkocznie: 3 dzisiejsze skocznie od serwera; starszy serwer: z rekordów dzisiejszych skoczni
    const R = T.rekordy || {};
    const ids = R.dzisSkocznie || (R.skocznia || []).map((r, g) => (r ? r.hill : ((R.dzis || [])[g] || {}).hill));
    const hills = ids.map(hillOf).filter(Boolean);
    if (hills.length) $("cta").querySelector(".hs").innerHTML = hills.map((h) => `<span class="h1n">${E(h.name)}<small>K${h.k}</small></span>`).join("&nbsp;· ");
  }

  // --- czterej liderzy: dziś, tydzień, miesiąc, rok; klik otwiera pełną tabelę w grze ---
  const DNI_T = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const NARTY = { w: "złote narty tygodnia", m: "fioletowe narty miesiąca", y: "niebieskie narty roku" };
  const pp = (x) => x.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" });
  function weekName(key) { // „Grudzień · tydzień 4”: miesiąc czwartku, tydzień 1 = ten z 1. dniem miesiąca
    const mon = isoMonday(key), thu = plus(mon, 3);
    return `${MIES[+thu.slice(5, 7) - 1]} · tydzień ${Math.round((Date.parse(mon) - Date.parse(mondayOf(thu.slice(0, 8) + "01"))) / (7 * 864e5)) + 1}`;
  }
  function drawLid(T) {
    const kon = (ts) => { const s = ts - Date.now() / 1000, d = Math.floor(s / 86400); return `koniec za ${d < 1 ? Math.max(1, Math.floor(s / 3600)) + " h" : d === 1 ? "1 dzień" : d + " dni"}`; };
    const okr = (k) => (T.okresy || []).find((o) => o.k === k);
    const box = (k, nazwa, koniec, r, pkt, opis) => `<button type="button" data-tab="${k}" title="${NARTY[k] ? `Do zdobycia: ${NARTY[k]}. ` : ""}Otwórz pełną tabelę w grze">${NARTY[k] ? `<span class="ik">${ski(k)}</span>` : ""}` +
      `<span class="sr"><span class="g1l"><strong>${nazwa}</strong><span>${koniec}</span></span><span class="g2l">${r ? `${av(r)}<b>${E(r.nick)}</b><span class="p">${pp(pkt)}</span>` : '<span class="p0">jeszcze nikt nie skakał</span>'}</span><span class="g3l">${opis}</span></span></button>`;
    const d = T.day || "", dz = (T.dzis || [])[0];
    $("lid").innerHTML = box("d", `${DNI_T[dow(d) % 7]} ${dayWords(d)}`, "koniec o północy", dz, dz && dz.wynik, "2 najlepsze skoki z każdej skoczni") +
      ["w", "m", "y"].map((k) => { const o = okr(k); if (!o) return ""; const r = o.rows[0], n = r ? Math.max(1, Math.min(r.dni, o.dni)) : 0;
        return box(k, k === "w" ? weekName(o.key) : k === "m" ? mname(o.key) : `Rok ${o.key.slice(1)}`, kon(o.koniecTs), r, r && r.suma,
          `${o.dni} najlepszych dni${r ? ` · ${Math.round(r.suma / n).toLocaleString("pl-PL", { useGrouping: "always" })} na dzień` : ""}`); }).join("");
  }
  $("lid").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b && window.tmTabela) window.tmTabela(b.dataset.tab); });
  // Brak odczytu: napis zostaje tylko, gdy nie ma jeszcze żadnych liderów.
  window.tmBrak = (msg) => { if (!$("lid").querySelector("button")) $("lid").innerHTML = `<p class="note">${E(msg)}</p>`; };

  // --- tabela pucharów: rok, miesiąc, szczyt miesiąca, tydzień; obok siebie ---
  function drawCups(titles) {
    const by = new Map();
    for (const t of titles) (by.get(t.p.uid) || by.set(t.p.uid, { p: t.p, y: 0, m: 0, s: 0, w: 0 }).get(t.p.uid))[t.key[0]]++;
    const list = [...by.values()].sort((a, b) => b.y - a.y || b.m - a.m || b.s - a.s || b.w - a.w || a.p.nick.localeCompare(b.p.nick));
    let place = 0, prev = "";
    const pl = (e, i) => { const sig = `${e.y}/${e.m}/${e.s}/${e.w}`; if (sig !== prev) place = i + 1; prev = sig; return place; };
    const rep = (t, v) => Array.from({ length: v }, () => ski(t)).join("");
    $("cupTab").innerHTML = !list.length ? '<tbody><tr><td class="note">Jeszcze nikt nie zdobył pucharu.</td></tr></tbody>' :
      `<thead><tr><th>#</th><th>Użytkownik</th><th>Puchary</th><th class="n">Razem</th></tr></thead><tbody>` +
      list.map((e, i) => { const n = pl(e, i);
        return `<tr class="${n === 1 ? "lead" : ""}"><td>${n <= 3 ? `<span class="pos p${n}">${n}</span>` : n}</td><td style="white-space:nowrap">${who(e.p)}</td>` +
          `<td><div class="shelf">${rep("y", e.y)}${rep("m", e.m)}${rep("s", e.s)}${rep("w", e.w)}</div></td><td class="n">${e.y + e.m + e.s + e.w}</td></tr>`; }).join("") + "</tbody>";
  }

  // --- historia: przyznane puchary (zamknięte okresy). Trwający miesiąc ma swój wiersz z zakończonymi tygodniami i kreską
  // zamiast mistrza miesiąca, żeby historia zgadzała się z tabelą pucharów (Mateusz 16.12: 4 złote narty w tabeli, 2 w historii).
  function drawHist(titles) {
    const months = new Map();
    for (const t of titles) {
      if (t.key[0] === "y") continue;
      const mk = t.key[0] === "m" ? t.key : t.key[0] === "s" ? "m" + t.key.slice(1) : weekMonth(t.key);
      const e = months.get(mk) || months.set(mk, { m: [], s: [], w: [] }).get(mk);
      e[t.key[0]].push(t);
    }
    const keys = [...months.keys()].sort().reverse();
    const yrs = titles.filter((t) => t.key[0] === "y").sort((a, b) => (a.key < b.key ? 1 : -1))
      .map((t) => `<div class="hy"><b>Rok ${t.key.slice(1)}</b><span class="chip chy">${ski("y")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span></div>`).join("");
    const chip = (t) => { const mon = isoMonday(t.key);
      return `<span class="chip" title="${E(`tydzień ${dm2(mon)}–${dm2(plus(mon, 6))}: ${t.p.nick}`)}">${ski("w")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span>`; };
    const mchip = (t) => `<span class="chip chm">${ski("m")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span>`;
    const gchip = (t) => `<span class="chip chg" title="szczyt miesiąca: ${E(t.p.nick)}">${ski("s")}${av(t.p)}<span class="n">${E(t.p.nick)}</span></span>`;
    const h = keys.map((mk) => { const e = months.get(mk);
      return `<div class="hm"><span class="ml"><b>${mname(mk)}</b>${e.m.length ? e.m.map(mchip).join("") : '<span class="e">–</span>'}</span>` +
        `<span class="mg">${e.s.length ? e.s.map(gchip).join("") : '<span class="e">–</span>'}</span><span class="chips">${e.w.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)).map(chip).join("")}</span></div>`; }).join("");
    $("hist").innerHTML = yrs + (keys.length ? '<div class="hm gl"><span class="ml"><b></b><i>miesiąc</i></span><span class="mg"><i>szczyt miesiąca</i></span><span class="chips"><i>tygodnie</i></span></div>' + h : '<p class="note">Jeszcze nikt nie zdobył pucharu.</p>');
  }

  // --- rekordy 23 skoczni: najdłuższy ustany skok ze wszystkich dni; ▶ ogląda go w grze ---
  function drawRec(T) {
    const R = T.rekordy || {};
    const list = R.wszystkie || R.skocznia || []; // „wszystkie” od serwera z 23 skoczniami; wcześniej tylko 3 dzisiejsze
    const rec = new Map(list.filter(Boolean).map((r) => [r.hill, r]));
    const today = new Set((R.dzisSkocznie || (R.skocznia || []).filter(Boolean).map((r) => r.hill)));
    $("rec").innerHTML = [["mała", "Małe"], ["średnia", "Średnie"], ["mamucia", "Mamucie"]].map(([g, name]) =>
      `<div><p class="gh">${name}</p><ul class="rec">` + HILLS.filter((h) => h.g === g).map((h) => {
        const r = rec.get(h.id), dz = today.has(h.id) ? ' class="dz"' : "";
        if (!r) return `<li${dz}><span class="hn">${E(h.name)}<small>K${h.k}</small></span><span class="by"></span><span class="mm none">–</span><span></span></li>`;
        return `<li${dz} title="${E(`${h.name} K${h.k}: ${mm1(r.m)} m, ${r.nick}, ${dayWords(r.day)}`)}">` +
          `<span class="hn">${E(h.name)}<small>K${h.k}</small></span><span class="by">${who(r)}</span><span class="mm">${mm1(r.m)} m</span>` +
          (r.gid && r.odblok && r.odblok > (T.day || "") ? `<button type="button" class="rpl" disabled title="Skok ze Szczytowania miesiąca, można go obejrzeć od ${dayWords(r.odblok)}" aria-label="Skok można obejrzeć od ${dayWords(r.odblok)}">▶</button>` :
            r.gid ? `<button type="button" class="rpl" data-gid="${E(r.gid)}" title="Obejrzyj skok: ${E(r.nick)}, ${mm1(r.m)} m" aria-label="Obejrzyj rekordowy skok">▶</button>` : "<span></span>") + "</li>";
      }).join("") + "</ul></div>").join("");
  }
  // ▶ rekordu: ten sam podgląd co ▶ w wyścigach (telemark/strona.js otwiera grę z ?ogladaj=gid)
  $("rec").addEventListener("click", (e) => {
    const b = e.target.closest(".rpl[data-gid]");
    if (b && typeof window.tmOgladaj === "function") window.tmOgladaj(b.dataset.gid);
  });

  // --- za co są puchary ---
  $("leg").innerHTML = [["y", "Narty roku", "najwięcej punktów w roku, Skocznie dnia"], ["m", "Narty miesiąca", "najwięcej punktów w miesiącu, Skocznie dnia"],
    ["w", "Narty tygodnia", "najwięcej punktów w tygodniu, Skocznie dnia"], ["s", "Szczyt miesiąca", "najwięcej punktów w miesiącu, Szczytowanie miesiąca"]]
    .map(([t, b, o]) => `<li>${ski(t)}<span><b>${b}</b><br>${o}</span></li>`).join("");

  // --- wejście: telemark/strona.js po każdym odczycie ---
  window.tmStrona = function (T) {
    const titles = [];
    for (const s of T.slawa || []) for (const k of s.puchary) titles.push({ key: k, p: { nick: s.nick, uid: s.uid } });
    drawCta(T);
    drawLid(T);
    drawCups(titles);
    drawHist(titles);
    drawRec(T);
  };
  drawRec({}); // lista skoczni z kreskami, zanim przyjdą dane
})();

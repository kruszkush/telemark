// „Szczytowanie tygodnia” na stronie Telemarka: mapa 23 skoczni, karta skoczni, tabela na żywo, pasek „Na żywo”.
// Wygląd: przyjęte makiety proto/walka-o-skocznie i proto/szczyt-nowe-zasady (makieta.js); plany docs/plan_szczytowanie.md
// i docs/plan_szczyt_nowe_zasady.md. Teren i reflektory rysuje mapa.js, zegary, liczniki i monety liczy zarobek.js.
// Dane: /tm/mapa serwera (lotnik/serwer/telemark-mapa.js) co 60 s i nowy stan od gry po każdym skoku (tmSzczytStan).
// Strzałka przy tabeli pokazuje zamknięty tydzień: jego mapę, tabelę i skoki do obejrzenia (/tm/mapa z kluczem tygodnia).
// Skok otwiera telemark/strona.js (tmSkacz); po zamknięciu okna gry woła tmPoGrze. HILLS, WYG i D.avatars wpisuje skrypt strony.
(function () {
  const PROD = location.hostname === "kruszkush.github.io" && !location.pathname.includes("/test/");
  const API = "https://us-east1-rich-chimera-344319.cloudfunctions.net/" + (PROD ? "lotnik" : "lotnik-test");
  const ODSWIEZ_MS = 60000, WERSJA = 2;   // wersja zasad, którą rozumie ta strona; bez niej serwer nie oddaje mapy
  const Z = ZAROBEK, { odmiana, cal, licz, kupka } = Z;
  const SEKCJA = document.getElementById("szczyt");
  const E = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // 24 kolory graczy (kolor = numer z serwera, stały przez sezon); pierwsze jak na makiecie
  const KOLORY = ["#e5484d", "#4a90ff", "#f5b52e", "#3fbf6f", "#ff8a3d", "#ff6fb5", "#a970ff", "#35c4d4", "#c3d94e", "#b5651d", "#7fa8d9", "#d62fd0",
    "#1f9e8f", "#ffd9a0", "#6b5bd6", "#9be8b0", "#b03060", "#ffe34d", "#5c8a2e", "#c9a6ff", "#ff9d8a", "#2f6fb0", "#a89060", "#f4f4f4"];
  const BIERNIK = { Zajęcza: "Zajęczą", Polana: "Polanę", Wrzosowa: "Wrzosową", Mroźna: "Mroźną", Słoneczna: "Słoneczną", Ćwiczebna: "Ćwiczebną", Wieczorna: "Wieczorną", Lodowa: "Lodową", Halna: "Halną", Sokola: "Sokolą", Orla: "Orlą", Jodłowa: "Jodłową", Turnia: "Turnię", Kozica: "Kozicę", Smrekowa: "Smrekową", Lawina: "Lawinę", Wichura: "Wichurę", Olbrzym: "Olbrzyma" };
  const NA = { Zajęcza: "Zajęczej", Polana: "Polanie", Wrzosowa: "Wrzosowej", Mroźna: "Mroźnej", Słoneczna: "Słonecznej", Ćwiczebna: "Ćwiczebnej", Wieczorna: "Wieczornej", Lodowa: "Lodowej", Halna: "Halnej", Sokola: "Sokolej", Orla: "Orlej", Jodłowa: "Jodłowej", Grań: "Grani", Turnia: "Turni", Kozica: "Kozicy", Przełęcz: "Przełęczy", Smrekowa: "Smrekowej", Szczyt: "Szczycie", Lawina: "Lawinie", Wichura: "Wichurze", Lodowiec: "Lodowcu", Grzmot: "Grzmocie", Olbrzym: "Olbrzymie" };
  const MIES_D = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  const bier = (h) => BIERNIK[h.name] || h.name;
  const p1 = (x) => x.toFixed(1).replace(".", ",");
  const zapis = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const KONTO = (PROD ? "p." : "") + "lotnik.konto";
  const sesja = () => { try { const s = JSON.parse(zapis(KONTO) || "null"); return s && s.token ? s : null; } catch (e) { return null; } };
  const ja = () => { const s = sesja(); return (s && s.konto && s.konto.uid) || null; };
  const graOtwarta = () => document.body.classList.contains("tm-on");

  SEKCJA.innerHTML = `<div class="zyb"><div class="zywo"><span class="l"><i></i>NA ŻYWO</span><div class="w" id="szZywo"></div></div><div class="cie"><div class="pol dop"><span class="l">${kupka(100)}DORZUCILI</span><div class="w" id="szPula"></div></div><div class="pol cek" id="szCieR" hidden><span class="l">CIEKAWOSTKI</span><div id="szCie"></div></div></div></div>
<div class="gram"><div class="ram"><div class="tyt px"><b>Szczytowanie tygodnia</b><span id="szKoniec"></span></div>
<div class="map flagi lad-ob" id="szMap"><canvas id="szC1"></canvas><canvas id="szC2"></canvas><canvas id="szC4"></canvas><canvas id="szC3"></canvas><div class="snop" id="szSnop" hidden></div></div><ul class="zas" id="szZas"></ul>
<div class="kar" id="szKar" hidden></div></div>
<div class="obok"><div class="obwn"><div class="card tz"><h2 class="mies"><span id="szTyt">Kto wygrywa</span><span id="szMies" hidden><button type="button" id="szPop" aria-label="Poprzedni tydzień" title="Poprzedni tydzień">‹</button><button type="button" id="szNas" aria-label="Następny tydzień" title="Następny tydzień">›</button></span></h2><p class="nagr" id="szNagr"></p><ol id="szTz"></ol></div><div class="card tw" id="szTw"></div></div></div></div>
<details class="card lista"><summary>Lista wszystkich skoczni</summary><ul id="szLista"></ul></details>`;
  const $ = (i) => document.getElementById(i);

  const S = HILLS.slice().sort((a, b) => a.k - b.k).map((h) => ({ ...h, wiatr: 0, pod: true, tab: [], wl: null, pula: null, swieci: [] }));
  const sk = (id) => S.find((h) => h.id === id);
  let ST = null, odebrano = 0; // stan, który widać na mapie, i kiedy przyszedł (zegar strony)
  let AKT = null; // { j, t }: ostatni stan trwającego tygodnia; przy oglądaniu poprzedniego ST to stary tydzień
  const przeszly = () => !!ST && !!AKT && ST !== AKT.j;
  let M = null, ruch = null, wyb = null, swoje = null, zmienione = new Map();

  // --- czas i punkty: serwer daje wynik na chwilę `czas`, dalej liczy strona ---
  const teraz = () => (ST ? ST.czas + (performance.now() - odebrano) / 1000 : 0);
  // punkty skoczni od chwili odczytu: tylko w jej godzinach świecenia
  const przybylo = (h) => Z.przyrost(h.swieci, ST.czas, teraz());
  // sezon z godziną startu: mapę już widać, ale do tej chwili nie da się skakać
  const przed = () => !!ST && !ST.zamkniety && teraz() < ST.sezon.od;
  const odKtorej = () => `${Z.waw(ST.sezon.od)[0] === Z.waw(teraz())[0] ? "" : "jutro "}od ${Z.waw(ST.sezon.od)[1]}`;
  const swieci = (h) => !!Z.teraz(h.swieci, teraz());
  const jego = (uid) => S.filter((h) => h.wl && h.wl.uid === uid);
  const biezace = (g) => jego(g.uid).reduce((s, h) => s + przybylo(h), 0), naGodz = (g) => jego(g.uid).reduce((s, h) => s + Z.tempo(h.swieci, teraz()), 0);
  const pktG = (g) => g.pkt + biezace(g), zarS = (h) => h.wl.zar + przybylo(h);
  // „Dziś”: z godzin i z nagród; po północy od zera, zanim przyjdzie nowy odczyt
  const dzisG = (g) => (Z.waw(teraz())[0] === ST.day ? { zar: g.dzisZar + biezace(g), nag: g.dzisNag } : { zar: 0, nag: 0 });
  const gracz = (uid) => ST.gracze.find((g) => g.uid === uid);
  const kol = (uid) => KOLORY[(gracz(uid) || {}).kolor % KOLORY.length] || "#8a90b4";
  const dzis = () => { const g = ja() && AKT && AKT.j.gracze.find((x) => x.uid === ja()); return g ? g.dzis : 0; };
  const slabsza = (w) => Math.round((w.p0 - w.p) * 10) / 10;

  // --- awatary ---
  const adres = (uid) => (typeof D !== "undefined" && D.avatars && D.avatars[uid]) || "";
  const av = (g) => { const u = g.uid && adres(g.uid); return u ? `<span class="rav" style="--k:${kol(g.uid)};background-image:url('${E(u)}')"></span>` : `<span class="rav" style="--k:${kol(g.uid)}">${E((g.nick || "?")[0].toUpperCase())}</span>`; };
  const OBR = {}, NP = 20;
  // awatar w pikselach mapy: 20 na 20 punktów, każdy tak duży jak punkt gór
  function pikseluj(c, o) {
    const g = c.getContext("2d"), url = o.uid && adres(o.uid);
    c.width = c.height = NP;
    if (!url) { g.fillStyle = "#252a55"; g.fillRect(0, 0, NP, NP); g.fillStyle = kol(o.uid); g.font = "16px Silkscreen, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText((o.nick || "?")[0].toUpperCase(), NP / 2 + 1, NP / 2 + 1); return; }
    g.fillStyle = "#e4e2dc"; g.fillRect(0, 0, NP, NP);
    const rys = (i) => { const a = Math.min(i.naturalWidth, i.naturalHeight); if (!a) return; let z = i, b = a, x = (i.naturalWidth - a) / 2, y = (i.naturalHeight - a) / 2; while (b > NP * 2) { const t = document.createElement("canvas"), m = Math.max(NP * 2, Math.round(b / 2)); t.width = t.height = m; t.getContext("2d").drawImage(z, x, y, b, b, 0, 0, m, m); z = t; b = m; x = y = 0; } g.imageSmoothingQuality = "high"; g.filter = "contrast(1.12) saturate(1.1)"; g.drawImage(z, x, y, b, b, 0, 0, NP, NP); };
    const i = (OBR[o.uid] ||= Object.assign(new Image(), { src: url }));
    if (i.complete) rys(i); else i.addEventListener("load", () => rys(i));
  }

  // --- mapa ---
  const PION = matchMedia("(max-width:700px)");
  PION.addEventListener("change", () => { zamknijKarte(); mapa(); });
  const RGB = KOLORY.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  const koloryMapy = () => M.koloruj((id) => { const w = sk(id).wl, g = w && gracz(w.uid); return g ? RGB[g.kolor % RGB.length] : null; }, 0.62);
  const guzik = (id) => SEKCJA.querySelector(`.sk[data-id="${id}"]`);
  function mapa() {
    M = MAPA.rysuj($("szC1"), $("szC2"), S, "noc", WYG, true, PION.matches ? "pionowy" : "szeroki");
    ruch = MAPA.ruch($("szC3"), M.gdzie, true);
    ruch(performance.now() / 1000);
    SEKCJA.querySelectorAll(".sk").forEach((b) => b.remove());
    for (const h of S) {
      const p = M.poz[h.id], b = document.createElement("button");
      b.type = "button"; b.className = "sk"; b.dataset.id = h.id;
      b.style.cssText = `left:${p.x - p.w / 2}%;top:${p.gora}%;width:${p.w}%;height:${p.dol - p.gora}%;--fy:${((p.stok - p.gora) / (p.dol - p.gora)) * 100}%`;
      $("szMap").append(b); znak(h);
    }
    swiatla();
    if (ST) koloryMapy();
  }
  // zapalone reflektory tylko na skoczniach, które teraz zarabiają; pozostałe są przygaszone
  let palaSie = "", czekal = false;
  const ktorePala = () => (ST ? S.map((h) => +swieci(h)).join("") : "");
  function swiatla() { palaSie = ktorePala(); czekal = przed(); M.swiatla($("szC4"), (id) => !!ST && swieci(sk(id))); }
  function zegHTML(h) { if (!ST || ST.zamkniety) return ""; const q = Z.zegar(h.swieci, teraz()); return `<i class="czas ${q.k}" style="--w:${q.w.toFixed(1)}%"><small>${q.podpis}</small>${q.tekst ? ` <b>${q.tekst}</b>` : ""}</i>`; }
  function znak(h) {
    const b = guzik(h.id), w = h.wl, on = !!ST && swieci(h);
    b.classList.toggle("nicz", !w); b.classList.toggle("moja", !!w && !!w.uid && w.uid === ja()); b.classList.toggle("swieci", on);
    b.setAttribute("aria-label", `${h.name} K${h.k}, ${w ? `ma ją ${w.nick}, skok na ${p1(w.m)} m` : "niczyja"}${ST && !ST.zamkniety ? `${h.pula ? `, nagroda za przejęcie ${h.pula.ile}` : ""}, zarabia ${Z.godziny(h.swieci, teraz())}` : ""}`);
    const naz = `<span class="naz"><span>${h.name}<small>K${h.k}</small>${w ? `<em>${p1(w.m)} m</em>` : ""}</span>${zegHTML(h)}</span>`;
    if (!w) { b.innerHTML = naz; return; }
    // obwódka awatara dopełnia się, gdy skocznia zarabia kolejny punkt (przy 200 na godzinę co 18 s); zaczyna od prawdziwego miejsca
    const pt = 3600 / (Z.tempo(h.swieci, teraz()) || 200);
    b.style.setProperty("--k", kol(w.uid)); b.style.setProperty("--pt", pt.toFixed(2) + "s"); b.style.setProperty("--od", `-${((zarS(h) % 1) * pt).toFixed(2)}s`);
    b.innerHTML = `<span class="flaga"><span class="kol"><canvas class="pix"></canvas></span></span>${on ? '<span class="plus1 px">+1</span><span class="plus01 px">+0,1</span>' : ""}${h.pula && !ST.zamkniety ? `<span class="bon ${Z.nagroda(h.pula.ile).k}">${Z.nagroda(h.pula.ile).html}</span>` : ""}${naz}`;
    pikseluj(b.querySelector(".pix"), w);
  }
  // nieudany skok: monety spadają na stosik skoczni, potem rośnie liczba
  const WPAD = new Map();   // skocznia → { uid, nick, ile } od ostatniego rysowania mapy
  function wpada(id, x) {
    const h = sk(id), b = guzik(id), s = b.querySelector(".bon");
    if (!s || !h.pula) return;
    const ma = (n) => { const q = Z.nagroda(n); s.className = "bon " + q.k; s.innerHTML = q.html; };
    ma(Math.max(h.pula.start, h.pula.ile - x.ile));
    b.insertAdjacentHTML("beforeend", `<span class="wpad"><i></i><i></i><i></i><b>${av(x)}+${x.ile}</b></span>`);
    const w = b.querySelector(".wpad"); b.classList.add("rzuca");
    setTimeout(() => { if (s.isConnected) { ma(h.pula ? h.pula.ile : 0); s.classList.add("rosnie"); } }, 650);
    setTimeout(() => { w.remove(); b.classList.remove("rzuca"); }, 3600);
  }
  // wskazana skocznia: reszta mapy ciemnieje, flaga pulsuje
  function wskaz(id) {
    SEKCJA.querySelectorAll(".sk.wyb").forEach((x) => x.classList.remove("wyb"));
    const s = $("szSnop"); s.hidden = !id; if (!id) return;
    const p = M.poz[id]; s.style.setProperty("--x", p.x + 2 + "%"); s.style.setProperty("--y", (p.gora + p.dol) / 2 - 1 + "%"); guzik(id).classList.add("wyb");
  }
  $("szMap").addEventListener("click", (e) => { const b = e.target.closest(".sk"); if (b && ST) karta(b.dataset.id); else zamknijKarte(); });

  // --- karta skoczni ---
  // chorągiewka wiatru: ten sam wzór co rękaw w grze (src/render/scene-extras.ts, drawWindSock)
  function rekaw(c, h, t) {
    const g = c.getContext("2d"), k = Math.min(1, h.wiatr / 4.5), kat = (h.pod ? Math.PI : 0) + 0.35, til = Math.hypot(k, 1 - k), lev = k / til, down = (1 - k) / til, sx = h.pod ? 14 : 3; if (c.width !== 18) { c.width = 18; c.height = 17; }
    let x = lev * Math.cos(kat), y = down + lev * (0.25 - Math.sin(kat) * 0.15); const sh = Math.hypot(x, y), sc = Math.min(1, Math.max(0.5, sh)) / sh; x *= sc; y *= sc;
    const f = 0.12 * k * Math.sin(t * 9), ux = x - f * y, uy = y + f * x, ac = Math.hypot(ux, uy) || 1, full = 0.55 + 0.45 * k, tail = 0.5 * Math.min(1, k / 0.5);
    g.clearRect(0, 0, 18, 17); g.fillStyle = "#9aa0c0"; g.fillRect(sx, 2, 1, 15);
    for (let q = 0; q <= 11; q += 0.25) { const s = q / 11, ha = (2 + (tail - 2) * s) * full; g.fillStyle = Math.min(4, Math.floor(s * 5)) % 2 ? "#f4f4fa" : "#e0382e"; for (let w = -ha; w <= ha; w += 0.25) g.fillRect(Math.floor(sx + 0.5 + ux * q - (uy / ac) * w), Math.floor(3 + uy * q + (ux / ac) * w), 1, 1); }
  }
  const gdz = (n) => `${n} ${n === 1 ? "godziny" : "godzin"}`;
  function odKiedy(od) {
    const min = Math.max(1, Math.floor((teraz() - od) / 60)), g = Math.floor(min / 60), d = Math.floor(g / 24);
    if (min < 60) return `od ${min} ${min === 1 ? "minuty" : "minut"}`;
    if (g < 24) return `od ${gdz(g)}`;
    return `od ${d} ${d === 1 ? "dnia" : "dni"}${g % 24 ? ` i ${gdz(g % 24)}` : ""}`;
  }
  const stary = (w) => (slabsza(w) > 0 ? `<span class="st"><s>${p1(w.p0)}</s> −${String(slabsza(w)).replace(".", ",")}</span>` : "");
  function zamknijKarte() { $("szKar").hidden = true; wyb = null; wskaz(null); }
  function karta(id) {
    zamknijKarte(); wyb = id; wskaz(id); trescKarty();
    const k = $("szKar"), b = guzik(id); k.hidden = false;
    if (innerWidth <= 900) { // telefon: karta leży na dole ekranu, więc skocznia jedzie nad nią
      scrollTo({ top: b.getBoundingClientRect().top + scrollY - Math.max(60, (innerHeight - k.offsetHeight) / 2 - 20), behavior: "smooth" }); return;
    }
    const r = SEKCJA.querySelector(".ram").getBoundingClientRect(), q = [b, ...b.querySelectorAll(".naz,.kol")].map((e) => e.getBoundingClientRect()).reduce((a, c) => ({ left: Math.min(a.left, c.left), top: Math.min(a.top, c.top), right: Math.max(a.right, c.right), bottom: Math.max(a.bottom, c.bottom) })), sz = k.offsetWidth, w = k.offsetHeight;
    let x = q.right - r.left + 14; if (x + sz > r.width - 8) x = q.left - r.left - sz - 14;
    k.style.left = Math.max(8, x) + "px"; k.style.top = Math.max(8, Math.min(r.height - w - 8, innerHeight - r.top - w - 8, (q.top + q.bottom) / 2 - r.top - w / 2)) + "px";
  }
  // dwie linie na karcie: co dostaję za przejęcie i co potem; niczyja skocznia nie ma jeszcze nagrody
  function linie(h, moja) {
    const on = swieci(h), p = h.pula, sa = Z.teraz(h.swieci, teraz()) || Z.nastepny(h.swieci, teraz()), R = p ? p.kto.length : 0;
    const kd = R ? `<span class="kd">Dorzucili ${p.kto.slice(0, 3).map((k) => `<span>${av(k)}${E(k.nick)} ${k.pkt}</span>`).join("")}${R > 3 ? `<span>i ${R - 3} ${R === 4 ? "inny" : "innych"}</span>` : ""}</span>` : "";
    return `<div class="dwie">${p ? `<div>${kupka(p.ile)}<span>${moja ? "Za pobicie swojego wyniku od razu" : "Za przejęcie od razu"}<b class="mon"><span class="px">+${p.ile}</span> pkt</b><u>${Z.skad(p)}</u>${kd}</span></div>` : ""}<div class="${on ? "on" : ""}">${Z.obrazZegara(on)}<span>${sa ? `${moja ? (on ? "Zarabia Ci" : "Zarobi Ci") : p ? "Potem zarabia" : on ? "Zarabia" : "Zarobi"} ${sa.naGodzine} pkt na godzinę` : "Godziny zarabiania"}<b id="szKiedy">${Z.godziny(h.swieci, teraz())}</b></span></div></div>`;
  }
  function trescKarty() {
    const h = sk(wyb), k = $("szKar"), w = h.wl, me = ja(), n = dzis(), moja = !!w && !!me && w.uid === me, L = ST.sezon.limit, lista = k.querySelector(".nast"), przew = lista ? lista.scrollTop : 0;
    if (w) k.style.setProperty("--k", kol(w.uid));
    const reszta = h.tab.filter((t) => !w || t.uid !== w.uid);
    k.innerHTML = `<button type="button" class="x" aria-label="Zamknij">✕</button><div class="gk"><h3 class="px">${h.name} <small>K${h.k}</small></h3><div class="wia" title="Wiatr ${h.pod ? "pod narty" : "w plecy"}, przez cały sezon taki sam"><canvas id="szRek"></canvas><span><b><span class="px">${p1(h.wiatr)}</span> m/s</b>${h.pod ? "pod narty" : "w plecy"}</span></div></div>
    ${w ? `<div class="wl"><canvas class="pix2"></canvas><span><b>${E(w.nick)}</b>${ST.zamkniety ? "na koniec tygodnia" : odKiedy(w.od)}<br><span id="szZar" class="${swieci(h) ? "biegnie" : ""}">${licz(zarS(h), swieci(h))}</span> pkt zarobku</span></div>
    <div class="li2"><div><i>Odległość</i><b><span class="px">${p1(w.m)}</span> m</b></div><div><i>Punkty ${stary(w)}</i><b><span class="px">${p1(w.p)}</span> pkt</b></div></div>`
      : `<div class="wl"><span class="pix2 nicz"></span><span><b>Niczyja</b>${reszta.length ? "nikt jej jeszcze nie zdobył" : "nikt tu jeszcze nie skakał"}</span></div>`}
    <ol class="nast${ST.zamkniety ? " og" : ""}" aria-label="Kolejne miejsca na tej skoczni">${reszta.map((t, q) => `<li class="${me && t.uid === me ? "ja" : ""}"><span>${q + (w ? 2 : 1)}.</span>${av(t)}<b>${E(t.nick)}</b><span class="n">${t.m == null ? "–" : p1(t.m) + " m"}</span><span class="n">${t.m == null ? "–" : p1(t.p) + " pkt"}</span>${ST.zamkniety ? (t.gid ? `<button type="button" class="ogl" data-gid="${E(t.gid)}" aria-label="Obejrzyj skok ${E(t.nick)}" title="Obejrzyj skok">▶</button>` : "<span></span>") : ""}</li>`).join("")}</ol>
    ${ST.zamkniety ? "" : linie(h, moja)}
    ${ST.zamkniety ? (w && w.gid ? `<button type="button" class="playbtn px" data-gid="${E(w.gid)}">Obejrzyj skok</button>` : "") : przed() ? `<button type="button" class="playbtn px" disabled>Można ${odKtorej()}<small id="szStart">za ${Z.zaIle(ST.sezon.od - teraz())}</small></button>` : n < L ? `<button type="button" class="playbtn px" data-skacz="${h.id}">${moja ? "Popraw" : "Skacz"}${me ? `<small>skok ${n + 1} z ${L}</small>` : ""}</button>` : `<button type="button" class="playbtn px" disabled>Wróć jutro<small>${L} z ${L} skoków</small></button>`}`;
    if (w) pikseluj(k.querySelector(".pix2"), w);
    k.querySelector(".nast").scrollTop = przew; rekaw($("szRek"), h, performance.now() / 1000);
  }
  $("szKar").addEventListener("click", (e) => {
    if (e.target.closest(".x")) return zamknijKarte();
    const o = e.target.closest("[data-gid]");
    if (o) { zamknijKarte(); return window.tmOgladaj(o.dataset.gid); }
    const s = e.target.closest("[data-skacz]");
    if (s) { zamknijKarte(); window.tmSkacz(s.dataset.skacz); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !graOtwarta()) zamknijKarte(); });

  // --- tabela, Twoje skoki, pasek, zasady ---
  // 30 kwadracików; miejsca liczone w całych pikselach ekranu, żeby przy każdym powiększeniu strony były równe
  function kwad(n, szer) {
    const d = devicePixelRatio || 1, r = (v) => Math.max(1, Math.round(v * d)), C = Math.floor(szer * d + 0.01), G = r(2), A = Math.max(1, Math.floor((C - 27 * G - 2 * r(11)) / 30)), P = Math.floor((C - 30 * A - 27 * G) / 2), K = Math.max(2, r(3) - ((A - r(3)) % 2)), px = (v) => v / d + "px";
    let x = 0, o = "";
    for (let i = 0; i < 30; i++) { if (i && i % 10 === 0) { o += `<b style="left:${px(x - G + Math.round((P - K) / 2))};top:${px((A - K) / 2)};width:${px(K)};height:${px(K)}"></b>`; x += P - G; } o += `<i class="${i < n ? "z" : ""}" style="left:${px(x)};width:${px(A)};height:${px(A)}"></i>`; x += A + G; }
    return `<span class="dz30" style="height:${px(A)}" title="${n} z 30 skoków dziś">${o}</span>`;
  }
  const CZAPKA = `<svg class="czapka" viewBox="-1 -1 29 23" stroke="#5b1a22" stroke-width="1"><path d="M3 15C5 5 13 1 23 9l-2 2c-2-2-3-2-4-1l4 6z" fill="#d6283a"/><rect x="1" y="14" width="22" height="6" rx="3" fill="#fff"/><circle cx="23" cy="10" r="3.4" fill="#fff"/></svg>`;
  const kolej = () => ST.gracze.slice().sort((a, b) => pktG(b) - pktG(a) || b.ile - a.ile || a.nick.localeCompare(b.nick));
  // „Dziś 3 713 = 2 863,46 + monety 850”: razem, zielony licznik z godzin i nagrody za przejęcia
  const dzisRazem = (d) => cal(Math.floor(d.zar + 1e-9) + d.nag);
  const dzisHTML = (g) => { const d = dzisG(g), on = naGodz(g) > 0; return `<small class="bz">Dziś <b class="ra">${dzisRazem(d)}</b> = <b class="gd${on ? " biegnie" : ""}" title="Punkty za godziny">${licz(d.zar, on)}</b> + <span title="Nagrody za przejęcia">${kupka(200)}${cal(d.nag)}</span></small>`; };
  let kolejnosc = "";
  function tabela(zm = {}) {
    const me = ja(), L = kolej(), ol = $("szTz"), przew = ol.scrollTop, szer = ol.clientWidth - (innerWidth > 900 ? 16 : 0) - 68;
    kolejnosc = L.map((g) => g.uid).join();
    ol.classList.toggle("kon", !!ST.zamkniety);
    ol.innerHTML = ST.zamkniety ? L.map((g, i) => `<li data-u="${E(g.uid)}" style="--k:${kol(g.uid)}" class="${g.uid === me ? "ja" : ""}"><span class="m">${i + 1}</span>${av(g)}<span class="n">${E(g.nick)}<small>${i ? `${cal(pktG(L[0]) - pktG(g))} straty` : g.pkt > 0 ? "zdobywa szczyt tygodnia" : ""}</small></span><span class="pk"><span>${cal(pktG(g))}</span></span></li>`).join("") : L.map((g, i) => `<li data-u="${E(g.uid)}" style="--k:${kol(g.uid)}" class="${g.uid === me ? "ja" : ""} ${zm[g.uid] > 0 ? "plus" : zm[g.uid] < 0 ? "minus" : ""}"><span class="m">${i + 1}</span>${av(g)}${i ? "" : CZAPKA}<span class="n">${E(g.nick)}<small>${odmiana(g.ile, "skocznia", "skocznie", "skoczni")}</small></span><span class="pk"><span>${cal(pktG(g))}</span><small class="${naGodz(g) ? "" : "zero"}">+${naGodz(g)} na godz.</small></span>${dzisHTML(g)}${kwad(g.dzis, szer)}<i class="pas3"></i></li>`).join("") || '<li style="display:block;cursor:default" class="pusto">Jeszcze nikt nie skakał.</li>';
    ol.scrollTop = przew;
    const L30 = ST.sezon.limit, n = dzis(), tw = $("szTw");
    const sl = !przeszly() && S.filter((h) => h.wl && me && h.wl.uid === me && slabsza(h.wl) > 0).sort((a, b) => slabsza(b.wl) - slabsza(a.wl))[0];
    tw.innerHTML = sesja()
      ? `<h2>Twoje skoki dziś <span>zostało ${Math.max(0, L30 - n)} z ${L30}</span></h2>${kwad(n, tw.clientWidth - 28)}${sl ? `<button type="button" class="uw" data-id="${sl.id}">${bier(sl)} zabierze Ci skok za ponad ${p1(sl.wl.p)}&nbsp;pkt</button>` : ""}`
      : `<h2>Twoje skoki dziś</h2><p>Kliknij skocznię na mapie i skacz. Do zdobywania potrzebne jest konto.</p>`;
  }
  $("szTw").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) karta(b.dataset.id); });
  const filtr = (u) => { $("szMap").classList.toggle("filtr", !!u); SEKCJA.querySelectorAll(".sk").forEach((b) => { const w = sk(b.dataset.id).wl; b.classList.toggle("jego", !!w && w.uid === u); }); };
  $("szTz").addEventListener("mouseover", (e) => { const l = e.target.closest("li[data-u]"); if (l) filtr(l.dataset.u); });
  $("szTz").addEventListener("mouseleave", () => filtr(null));

  const waw = Z.waw;
  // tydzień od poniedziałku do niedzieli, w której kończy się sezon: „28.12–3.01”, w jednym miesiącu „21–27.12”
  function tydzien() {
    const nd = waw(ST.sezon.do - 1)[0], pn = new Date(Date.parse(nd + "T12:00:00Z") - 6 * 864e5).toISOString().slice(0, 10), m = (d) => d.slice(5, 7);
    return `${+pn.slice(8)}${m(pn) === m(nd) ? "" : "." + m(pn)}–${+nd.slice(8)}.${m(nd)}`;
  }
  function kiedy(t) { const [d, g] = waw(t), dz = waw(teraz())[0]; return (d === dz ? "" : d === waw(teraz() - 86400)[0] ? "wczoraj " : `${+d.slice(8)}.${d.slice(5, 7)} `) + g; }
  let ostatniNr = 0, ostatniW = 0;
  function pasek() {
    const L = AKT.j.zywo.slice().sort((a, b) => b.nr - a.nr).slice(0, 12), nowy = ostatniNr && L[0] && L[0].nr > ostatniNr;
    ostatniNr = L[0] ? L[0].nr : 0;
    $("szZywo").innerHTML = L.map((z, i) => `<button type="button" data-id="${E(z.hill)}" class="${nowy && !i ? "nowy" : ""}"><small>${kiedy(z.t)}</small><b>${E(z.kto)}</b> ${z.komu === z.kto ? `poprawia swój wynik na <b>${NA[sk(z.hill).name]}</b>` : `${z.komu ? "zabiera" : "zajmuje"} <b>${bier(sk(z.hill))}</b>${z.komu ? ` graczowi ${E(z.komu)}` : ""}`}${z.nag ? `<em>${kupka(z.nag)}+${z.nag}</em>` : ""}</button>`).join("") || '<p class="pusto">Wszystkie skocznie są jeszcze niczyje.</p>';
    const W = AKT.j.dorzuty.slice().sort((a, b) => b.nr - a.nr), nowyW = ostatniW && W[0] && W[0].nr > ostatniW;
    ostatniW = W[0] ? W[0].nr : 0;
    $("szPula").innerHTML = W.map((x, i) => `<button type="button" data-id="${E(x.hill)}" class="${nowyW && !i ? "nowy" : ""}"><small>${kiedy(x.t)}</small>${av(x)}<b>${E(x.nick)}</b> <em>+${x.ile}</em> na ${NA[sk(x.hill).name]}<small class="jest">już ${x.pula}</small></button>`).join("") || '<p class="pusto">Nikt jeszcze nie dorzucił do nagrody.</p>';
  }
  // Pasek, ciekawostki i lista mówią o trwającym tygodniu: klik wraca do niego ze starej mapy.
  for (const el of [$("szZywo"), $("szPula"), $("szCie")]) {
    el.addEventListener("mouseover", (e) => { const b = e.target.closest("button"); if (b && !wyb && !przeszly()) wskaz(b.dataset.id); });
    el.addEventListener("mouseleave", () => { if (!wyb) wskaz(null); });
  }
  for (const el of [$("szZywo"), $("szPula"), $("szCie"), $("szLista")]) el.addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) { terazTydz(); karta(b.dataset.id); } });

  // --- ciekawostki o próbach, liczone z tabel skoczni; jedna naraz ---
  const skokow = (n) => odmiana(n, "skok", "skoki", "skoków");
  let FK = [], fk = 0;
  function fakty() {
    if (przeszly()) return;
    const w = S.flatMap((h) => h.tab.map((t, q) => ({ h, ...t, q: h.wl ? q : q + 1, br: h.wl ? h.wl.p - t.p : 0 })));
    const gorsze = w.filter((x) => x.q && x.h.wl), up = gorsze.filter((x) => x.l >= 5).sort((a, b) => b.l - a.l);
    const bl = gorsze.filter((x) => x.m != null && x.p > 0 && x.br > 0 && x.br <= 10).sort((a, b) => a.br - b.br)[0];
    const naj = S.filter((h) => h.wl && h.wl.uid && teraz() - h.wl.od >= 86400).sort((a, b) => a.wl.od - b.wl.od)[0], dni = naj && Math.floor((teraz() - naj.wl.od) / 86400);
    const ile = S.map((h) => [h, h.tab.reduce((s, t) => s + t.d, 0)]).sort((a, b) => b[1] - a[1])[0], raz = w.find((x) => !x.q && x.h.wl && x.l <= 3 && x.h.tab.length > 1);
    const prob = (x, dop) => [x.h, `<b>${E(x.nick)}</b> ma ${dop}${skokow(x.l)} na ${NA[x.h.name]} i ${dop ? "dopiero " : ""}${x.q + 1}. miejsce`];
    const bog = S.filter((h) => h.pula && h.pula.ile > h.pula.start).sort((a, b) => b.pula.ile - a.pula.ile)[0];
    FK = [bog && [bog, `Na ${NA[bog.name]} czeka już <b>${bog.pula.ile} punktów</b> nagrody`], up[0] && prob(up[0], "już "), bl && [bl.h, `<b>${E(bl.nick)}</b> traci na ${NA[bl.h.name]} tylko ${p1(bl.br)} pkt do pierwszego miejsca`],
      naj && [naj, `<b>${E(naj.wl.nick)}</b> ma ${bier(naj)} od ${dni} ${dni === 1 ? "dnia" : "dni"} i nikt nie daje rady`],
      ile[1] >= 3 && [ile[0], `Najwięcej skoków dziś jest na ${NA[ile[0].name]}: ${ile[1]}`], up[1] && prob(up[1], ""),
      raz && [raz.h, `<b>${E(raz.nick)}</b> ma ${bier(raz.h)} po zaledwie ${raz.l === 1 ? "jednym skoku" : raz.l + " skokach"}`]].filter(Boolean);
    $("szCieR").hidden = !FK.length;
    fakt();
  }
  function fakt() { if (!FK.length) return; const [h, t] = FK[fk % FK.length]; $("szCie").innerHTML = `<button type="button" data-id="${h.id}">${t}</button>`; }
  setInterval(() => { if (FK.length > 1 && !document.hidden && !graOtwarta() && !$("szCie").matches(":hover")) { fk++; fakt(); } }, 7000);

  // lista skoczni na telefonie, od największej
  function lista() {
    if (przeszly()) return;
    $("szLista").innerHTML = S.slice().reverse().map((h) => `<li><span>${h.name}<small>K${h.k}</small></span><span class="kto">${h.wl ? av(h.wl) + E(h.wl.nick) : "niczyja"}</span><span>${h.wl ? p1(h.wl.p) : "–"}</span><button type="button" data-id="${h.id}">Skacz</button></li>`).join("");
  }

  let zasady = "";
  // mała oświetlona skocznia przy zasadach, rysowana tak samo jak na mapie
  function obrazek(c) {
    const g = c.getContext("2d"), put = (x, y, k) => { g.fillStyle = `rgb(${k.map(Math.round)})`; g.fillRect(x, y, 1, 1); }, b = MAPA.skocznia(put, 19, 26, 34, WYG["own-27"], true, () => 28);
    for (const [x, y] of b.lampy) { for (const [r, a] of [[7, 0.12], [5, 0.2], [3, 0.35]]) { g.fillStyle = `rgba(255,222,120,${a})`; for (let q = -r; q <= r; q++) { const w = Math.floor(Math.sqrt(r * r - q * q)); g.fillRect(x - w, y - 6 + q, 2 * w + 1, 1); } } g.fillStyle = "#fffff0"; g.fillRect(x - 1, y - 7, 3, 1); }
  }
  function napisy() {
    const st = ST.zamkniety, L = st ? kolej() : [];
    $("szTyt").textContent = st ? `Tydzień ${tydzien()}, koniec` : "Kto wygrywa";
    $("szMies").hidden = !przeszly() && !ST.poprzedni; $("szPop").disabled = !ST.poprzedni; $("szNas").disabled = !przeszly();
    if (st) {
      $("szKoniec").textContent = `Tydzień ${tydzien()}, koniec`;
      $("szNagr").innerHTML = `<svg class="cup"><use href="#szczyt-znak"/></svg><span>Szczyt tygodnia: <b>${L[0] && L[0].pkt > 0 ? E(L[0].nick) : "nikt"}</b></span>`;
      return;
    }
    const z = ST.sezon, d = waw(z.do - 1)[0], koniec = `${+d.slice(8)} ${MIES_D[+d.slice(5, 7) - 1]}`;
    const zost = z.do - teraz(), dni = Math.floor(zost / 86400), godz = Math.max(0, Math.floor(zost / 3600));
    $("szKoniec").textContent = z.proba ? "Sezon próbny, widzisz go tylko Ty" : przed() ? `Skakać można ${odKtorej()}` : dni >= 1 ? `Koniec za ${dni} ${dni === 1 ? "dzień" : "dni"}` : `Koniec za ${godz} h`;
    $("szNagr").innerHTML = `<svg class="cup"><use href="#szczyt-znak"/></svg><span><b>Szczyt tygodnia</b>, gramy do ${new Date(d + "T12:00:00Z").getUTCDay() ? "" : "niedzieli "}${koniec}</span>`;
    const zas = [[kupka(130), `<b>Odbierz komuś skocznię, dostaniesz nagrodę</b> od razu, co najmniej ${z.start} punktów. Tak samo za pobicie swojego wyniku na własnej skoczni.`], [kupka(300), `<b>Każdy nieudany skok</b> dorzuca do nagrody ${z.dorzut} punktów.`],
      ['<canvas class="obr" width="39" height="30"></canvas>', `<b>Oświetlona skocznia</b> zarabia właścicielowi ${z.naGodzine} punktów na godzinę. Każda świeci 4 godziny dziennie, codziennie o innej porze. W nocy nie świeci żadna.`],
      ['<svg class="lam" viewBox="0 0 13 13" shape-rendering="crispEdges"><path d="M5 1h3v6h3v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7h3z" fill="#ff8b7a"/></svg>', "<b>Wynik do pobicia powoli słabnie</b>, więc każdą skocznię da się odebrać."]].map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join("");
    if (zas !== zasady) { zasady = zas; $("szZas").innerHTML = zas; obrazek($("szZas").querySelector(".obr")); }
  }

  // --- stan z serwera ---
  // Serwer trzyma dane graczy do 2 minut, więc zwykły odczyt może nie znać jeszcze własnego świeżego skoku:
  // własne liczniki z odpowiedzi po skoku zostają, dopóki serwer nie poda co najmniej tylu skoków.
  function zapamietajSwoje(j) {
    const me = ja(); if (!me) return;
    swoje = { me, key: j.key, day: j.day, wersja: j.wersja, dzis: (j.gracze.find((g) => g.uid === me) || { dzis: 0 }).dzis, tab: {} };
    for (const h of j.skocznie) { const t = h.tab.find((x) => x.uid === me); if (t) swoje.tab[h.id] = { ...t }; }
  }
  function dolozSwoje(j) {
    if (!swoje || swoje.me !== ja() || swoje.key !== j.key || swoje.day !== j.day || swoje.wersja !== j.wersja) { swoje = null; return; }
    const g = j.gracze.find((x) => x.uid === swoje.me);
    if (g) g.dzis = Math.max(g.dzis, swoje.dzis);
    for (const h of j.skocznie) {
      const s = swoje.tab[h.id], i = h.tab.findIndex((x) => x.uid === swoje.me), t = h.tab[i];
      if (!s || (t && t.l >= s.l)) continue;
      if (t) h.tab.splice(i, 1);
      h.tab.push({ ...s });
      const wl = h.wl && h.wl.uid;
      h.tab.sort((a, b) => (b.uid === wl) - (a.uid === wl) || (b.m == null ? -1 : b.p) - (a.m == null ? -1 : a.p));
    }
  }
  function przyjmij(j, poSkoku) {
    if (!j || !j.start) return;
    const A = AKT && AKT.j, sez = (k) => /^[mw]/.test(k);
    if (A && A.key === j.key && (j.wersja < A.wersja || (j.wersja === A.wersja && j.nr < A.nr))) return; // starszy od tego, co już widać
    if (A && sez(A.key) && sez(j.key) && j.key < A.key) return; // skok dosłany po końcu tygodnia: nowy tydzień zostaje
    if (poSkoku) zapamietajSwoje(j); else dolozSwoje(j);
    const stary = przeszly(), nowy = !A || A.key !== j.key;
    // świeże dorzuty (cudze i własne) spadną na mapę przy najbliższym rysowaniu; te sprzed przejęcia skoczni już nie
    const bylNr = nowy ? Infinity : Math.max(0, ...A.dorzuty.map((x) => x.nr)), wziete = (id) => Math.max(0, ...j.zywo.filter((x) => x.hill === id).map((x) => x.nr));
    if (nowy) WPAD.clear();
    for (const [id] of WPAD) if (wziete(id) > (A ? A.nr : 0)) WPAD.delete(id);
    for (const x of j.dorzuty.slice().reverse()) if (x.nr > bylNr && x.nr > wziete(x.hill)) { const w = WPAD.get(x.hill); WPAD.set(x.hill, { uid: x.uid, nick: x.nick, ile: x.ile + (w ? w.ile : 0) }); }
    AKT = { j, t: performance.now() };
    SEKCJA.hidden = false;
    try { localStorage.setItem("szczyt.byl", "1"); } catch (e) {}
    if (stary) { if (!graOtwarta()) pasek(); return; }
    wczytaj(AKT, nowy);
    if (!graOtwarta()) rysuj();
  }
  // Stan na mapę i do tabeli; `nowy`: inny tydzień niż widoczny, więc zmiany właścicieli nie błyskają.
  function wczytaj({ j, t }, nowy) {
    ST = j; odebrano = t;
    if (nowy) zmienione.clear();
    for (const x of j.skocznie) {
      const h = sk(x.id); if (!h) continue;
      const byl = h.wl && h.wl.uid, jest = x.wl && x.wl.uid;
      if (!nowy && byl !== jest && !zmienione.has(h.id)) zmienione.set(h.id, byl);
      Object.assign(h, { wiatr: Math.abs(x.wiatr), pod: x.wiatr < 0, tab: x.tab, wl: x.wl, pula: x.pula, swieci: x.swieci });
    }
  }
  // --- poprzednie tygodnie ---
  const STARE = new Map();
  let prosba = 0;
  function terazTydz() { prosba++; if (przeszly()) { zamknijKarte(); wczytaj(AKT, true); rysuj(); } }
  async function tydzienStary(key) {
    if (!AKT || key === AKT.j.key) return terazTydz();
    const moja = ++prosba;
    if (!STARE.has(key)) { try { STARE.set(key, { j: await pytaj({ key }), t: performance.now() }); } catch (e) { return; } }
    const s = STARE.get(key);
    if (!s.j.start) { STARE.delete(key); return; }
    if (moja !== prosba || !AKT) return;
    zamknijKarte(); wczytaj(s, true); rysuj();
  }
  // następny po oglądanym: ten, który wskazuje na niego jako poprzedni (do starych tygodni wchodzi się po kolei wstecz)
  const nastepny = (k) => { const s = [...STARE.values()].find((x) => x.j.poprzedni === k); return s ? s.j.key : AKT.j.key; };
  $("szPop").addEventListener("click", () => tydzienStary(ST.poprzedni));
  $("szNas").addEventListener("click", () => tydzienStary(nastepny(ST.key)));

  function rysuj() {
    if (!ST) return;
    $("szMap").classList.toggle("kon", !!ST.zamkniety);
    if (!M) mapa(); else { S.forEach(znak); swiatla(); koloryMapy(); if (wyb) { wskaz(wyb); trescKarty(); } }
    const zm = {};
    for (const [id, byl] of zmienione) { // przejęte skocznie błyskają, gracze w tabeli na zielono i czerwono
      const h = sk(id), b = guzik(id), jest = h.wl && h.wl.uid;
      if (byl === jest) continue;
      b.classList.remove("zmiana"); void b.offsetWidth; b.classList.add("zmiana");
      if (jest) zm[jest] = 1;
      if (byl && !(zm[byl] > 0)) zm[byl] = -1;
    }
    zmienione.clear();
    if (!przeszly()) { for (const [id, x] of WPAD) wpada(id, x); WPAD.clear(); }
    napisy(); tabela(zm); pasek(); fakty(); lista();
  }
  async function pytaj(body) {
    const headers = { "Content-Type": "application/json" };
    if (!PROD && zapis("lotnik.haslo")) headers["X-Lotnik-Haslo"] = zapis("lotnik.haslo");
    const r = await fetch(API + "/tm/mapa", { method: "POST", headers, body: JSON.stringify({ v: WERSJA, ...body }) });
    if (!r.ok) throw Object.assign(new Error(), { status: r.status });
    return r.json();
  }
  // Konto zapisuje się w przeglądarce przy zakładaniu, jeszcze bez numeru uid; po weryfikacji na forum trzeba je wziąć od nowa,
  // bo bez numeru strona nie wie, które skoki i skocznie są gracza (osk4rr 25.12: „zostało 30 z 30” po 25 skokach).
  async function odswiezKonto() {
    const s = sesja();
    if (!s || ja()) return;
    const headers = { "Content-Type": "application/json" };
    if (!PROD && zapis("lotnik.haslo")) headers["X-Lotnik-Haslo"] = zapis("lotnik.haslo");
    try {
      const r = await fetch(API + "/sessions", { method: "POST", headers, body: JSON.stringify({ token: s.token }) }), j = await r.json(), t = sesja();
      if (!r.ok || !j.konto || !j.konto.uid || !t || t.token !== s.token) return; // w tym czasie mógł się wylogować
      localStorage.setItem(KONTO, JSON.stringify({ ...t, konto: j.konto }));
      if (!graOtwarta()) rysuj();
    } catch (e) {} // brak sieci: następna próba przy kolejnym odczycie mapy
  }
  let timer = 0, ostatnio = 0;
  async function pobierz() {
    clearTimeout(timer);
    timer = setTimeout(pobierz, ODSWIEZ_MS);
    if (document.hidden || graOtwarta()) return;
    ostatnio = Date.now();
    odswiezKonto();
    try {
      const s = sesja(), proba = AKT && AKT.j.sezon.proba;
      // Token idzie tylko przed startem sezonu: sezon próbny widzi jedynie swoje konto.
      let j = await pytaj(proba && s ? { token: s.token } : {});
      if (!j.start && s && !proba) j = await pytaj({ token: s.token });
      if (j.start) przyjmij(j, false); else schowaj();
    } catch (e) {
      if (e.status && e.status < 500 && e.status !== 429) schowaj(); // serwer bez mapy albo strona testowa bez hasła
      // brak sieci: zostaje ostatni widok, punkty liczą się dalej
    }
  }
  function schowaj() { SEKCJA.hidden = true; ST = AKT = null; zamknijKarte(); try { localStorage.removeItem("szczyt.byl"); } catch (e) {} }
  window.tmSzczytStan = (j) => przyjmij(j, true);
  // Wyjście na belkę zużywa skok od razu, także gdy gracz zamknie okno przed końcem.
  window.tmSzczytBilet = (n) => {
    const me = ja(), g = me && AKT && AKT.j.gracze.find((x) => x.uid === me);
    if (g) { g.dzis = Math.max(g.dzis, n); if (swoje) swoje.dzis = Math.max(swoje.dzis, n); }
  };
  window.tmPoGrze = () => {
    const pokaz = WPAD.size || zmienione.size;
    rysuj();
    // Stan po skoku jest świeży: nowy odczyt narysowałby mapę od nowa i zgasił spadające monety i błysk przejęcia.
    if (pokaz) { clearTimeout(timer); timer = setTimeout(pobierz, 4000); } else if (Date.now() - ostatnio > 10000 || !ST) pobierz();
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - ostatnio > ODSWIEZ_MS) pobierz(); });

  // --- zegar: rosnące punkty, odliczanie, zapalanie i gaszenie skoczni, śnieg, chorągiewka ---
  const wpisz = (el, t) => { if (el && el.textContent !== t) { el.textContent = t; return true; } return false; };
  setInterval(() => {
    if (!ST || !M || ST.zamkniety || document.hidden || graOtwarta()) return;
    if (ktorePala() !== palaSie || przed() !== czekal) return rysuj();   // zaczęły się albo skończyły czyjeś godziny albo ruszył sezon
    if (czekal) wpisz($("szStart"), `za ${Z.zaIle(ST.sezon.od - teraz())}`);
    if (wyb) { const h = sk(wyb); if (h.wl) wpisz($("szZar"), licz(zarS(h), swieci(h))); wpisz($("szKiedy"), Z.godziny(h.swieci, teraz())); }
    for (const h of S) {
      const x = guzik(h.id).querySelector(".czas"), q = Z.zegar(h.swieci, teraz());
      if (!x) continue;
      if (!x.classList.contains(q.k)) x.outerHTML = zegHTML(h); else if (wpisz(x.querySelector("b"), q.tekst)) x.style.setProperty("--w", q.w.toFixed(1) + "%");
    }
    if (kolej().map((g) => g.uid).join() !== kolejnosc) tabela();
    $("szTz").querySelectorAll("li[data-u]").forEach((l) => {
      const g = gracz(l.dataset.u), p = pktG(g), s = l.querySelector(".pk span"), d = dzisG(g);
      if (wpisz(l.querySelector(".gd"), licz(d.zar, naGodz(g) > 0))) wpisz(l.querySelector(".ra"), dzisRazem(d));
      if (wpisz(s, cal(p))) { s.classList.remove("hop"); void s.offsetWidth; s.classList.add("hop"); }
      l.querySelector(".pas3").style.width = `calc(${(p % 1) * 100}% - ${(p % 1) * 16}px)`;
    });
  }, 100);
  setInterval(() => { if (ST && !document.hidden && !graOtwarta()) napisy(); }, 60000);
  const spokojnie = matchMedia("(prefers-reduced-motion:reduce)");
  let klatka = 0;
  requestAnimationFrame(function k(t) {
    if (t - klatka > 60 && ruch && !SEKCJA.hidden && !graOtwarta() && !spokojnie.matches) { klatka = t; ruch(t / 1000); if (wyb && $("szRek")) rekaw($("szRek"), sk(wyb), t / 1000); }
    requestAnimationFrame(k);
  });
  let bylo = "";
  addEventListener("resize", () => { const q = devicePixelRatio + " " + $("szTw").clientWidth; if (ST && q !== bylo) { bylo = q; tabela(); } });
  if (document.fonts) document.fonts.load("16px Silkscreen").then(() => ST && S.forEach((h) => h.wl && M && pikseluj(guzik(h.id).querySelector(".pix"), h.wl)));

  // Kto już widział mapę, dostaje od razu góry w swoim miejscu, a flagi i tabela dochodzą z odczytem (strona nie skacze).
  if (zapis("szczyt.byl")) { SEKCJA.hidden = false; mapa(); }
  pobierz();
})();

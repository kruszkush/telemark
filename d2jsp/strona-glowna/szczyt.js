// „Szczytowanie miesiąca” na stronie Telemarka: mapa 23 skoczni, karta skoczni, tabela na żywo, pasek „Na żywo”.
// Wygląd: przyjęta makieta proto/walka-o-skocznie (makieta.js); plan docs/plan_szczytowanie.md. Teren rysuje mapa.js.
// Dane: /tm/mapa serwera (lotnik/serwer/telemark-mapa.js) co 60 s i nowy stan od gry po każdym skoku (tmSzczytStan).
// Strzałka przy tabeli pokazuje zamknięty miesiąc: jego mapę, tabelę i skoki do obejrzenia (/tm/mapa z kluczem miesiąca).
// Skok otwiera telemark/strona.js (tmSkacz); po zamknięciu okna gry woła tmPoGrze. HILLS, WYG i D.avatars wpisuje skrypt strony.
(function () {
  const PROD = location.hostname === "kruszkush.github.io" && !location.pathname.includes("/test/");
  const API = "https://us-east1-rich-chimera-344319.cloudfunctions.net/" + (PROD ? "lotnik" : "lotnik-test");
  const ODSWIEZ_MS = 60000;
  const SEKCJA = document.getElementById("szczyt");
  const E = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // 24 kolory graczy (kolor = numer z serwera, stały przez sezon); pierwsze jak na makiecie
  const KOLORY = ["#e5484d", "#4a90ff", "#f5b52e", "#3fbf6f", "#ff8a3d", "#ff6fb5", "#a970ff", "#35c4d4", "#c3d94e", "#b5651d", "#7fa8d9", "#d62fd0",
    "#1f9e8f", "#ffd9a0", "#6b5bd6", "#9be8b0", "#b03060", "#ffe34d", "#5c8a2e", "#c9a6ff", "#ff9d8a", "#2f6fb0", "#a89060", "#f4f4f4"];
  const BIERNIK = { Zajęcza: "Zajęczą", Polana: "Polanę", Wrzosowa: "Wrzosową", Mroźna: "Mroźną", Słoneczna: "Słoneczną", Ćwiczebna: "Ćwiczebną", Wieczorna: "Wieczorną", Lodowa: "Lodową", Halna: "Halną", Sokola: "Sokolą", Orla: "Orlą", Jodłowa: "Jodłową", Turnia: "Turnię", Kozica: "Kozicę", Smrekowa: "Smrekową", Lawina: "Lawinę", Wichura: "Wichurę", Olbrzym: "Olbrzyma" };
  const NA = { Zajęcza: "Zajęczej", Polana: "Polanie", Wrzosowa: "Wrzosowej", Mroźna: "Mroźnej", Słoneczna: "Słonecznej", Ćwiczebna: "Ćwiczebnej", Wieczorna: "Wieczornej", Lodowa: "Lodowej", Halna: "Halnej", Sokola: "Sokolej", Orla: "Orlej", Jodłowa: "Jodłowej", Grań: "Grani", Turnia: "Turni", Kozica: "Kozicy", Przełęcz: "Przełęczy", Smrekowa: "Smrekowej", Szczyt: "Szczycie", Lawina: "Lawinie", Wichura: "Wichurze", Lodowiec: "Lodowcu", Grzmot: "Grzmocie", Olbrzym: "Olbrzymie" };
  const MIES = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
  const MIES_D = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  const bier = (h) => BIERNIK[h.name] || h.name;
  const p1 = (x) => x.toFixed(1).replace(".", ","), cal = (x) => Math.floor(x).toLocaleString("pl-PL", { useGrouping: "always" });
  const odmiana = (n, a, b, c) => `${n} ${n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? b : c}`;
  const zapis = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const sesja = () => { try { const s = JSON.parse(zapis((PROD ? "p." : "") + "lotnik.konto") || "null"); return s && s.token ? s : null; } catch (e) { return null; } };
  const ja = () => { const s = sesja(); return (s && s.konto && s.konto.uid) || null; };
  const graOtwarta = () => document.body.classList.contains("tm-on");

  SEKCJA.innerHTML = `<div class="zyb"><div class="zywo"><span class="l"><i></i>NA ŻYWO</span><div class="w" id="szZywo"></div></div><div class="cie" id="szCieR" hidden><span class="l">CIEKAWOSTKI</span><div id="szCie"></div></div></div>
<div class="gram"><div class="ram"><div class="tyt px"><b>Szczytowanie miesiąca</b><span id="szKoniec"></span></div>
<div class="map flagi lad-ob" id="szMap"><canvas id="szC1"></canvas><canvas id="szC2"></canvas><canvas id="szC3"></canvas><div class="snop" id="szSnop" hidden></div></div>
<div class="kar" id="szKar" hidden></div></div>
<div class="obok"><div class="obwn"><div class="card tz"><h2 class="mies"><span id="szTyt">Kto wygrywa</span><span id="szMies" hidden><button type="button" id="szPop" aria-label="Poprzedni miesiąc" title="Poprzedni miesiąc">‹</button><button type="button" id="szNas" aria-label="Następny miesiąc" title="Następny miesiąc">›</button></span></h2><p class="nagr" id="szNagr"></p><p class="od12" id="szOd" hidden></p><ol id="szTz"></ol></div><div class="card tw" id="szTw"></div></div></div></div>
<details class="card lista"><summary>Lista wszystkich skoczni</summary><ul id="szLista"></ul></details>
<ul class="zas" id="szZas"></ul>`;
  const $ = (i) => document.getElementById(i);

  const S = HILLS.slice().sort((a, b) => a.k - b.k).map((h) => ({ ...h, wiatr: 0, pod: true, tab: [], wl: null }));
  const sk = (id) => S.find((h) => h.id === id);
  let ST = null, odebrano = 0; // stan, który widać na mapie, i kiedy przyszedł (zegar strony)
  let AKT = null; // { j, t }: ostatni stan trwającego miesiąca; przy oglądaniu poprzedniego ST to stary miesiąc
  const przeszly = () => !!ST && !!AKT && ST !== AKT.j;
  let M = null, ruch = null, wyb = null, swoje = null, zmienione = new Map();

  // --- czas i punkty: serwer daje wynik na chwilę `czas`, dalej liczy strona ---
  const teraz = () => (ST ? ST.czas + (performance.now() - odebrano) / 1000 : 0);
  const naSek = () => ST.sezon.naGodzine / 3600;
  // sekundy zarabiania od chwili odczytu: nie przed początkiem zarabiania i nie po końcu sezonu
  const uplyw = () => Math.max(0, Math.min(teraz(), ST.sezon.do) - Math.max(ST.czas, ST.sezon.zarabiaOd));
  // przed 12:00 pierwszego dnia skocznie można zajmować, ale jeszcze nie zarabiają
  const przed12 = () => !ST.zamkniety && teraz() < ST.sezon.zarabiaOd, odGodz = () => "od " + waw(ST.sezon.zarabiaOd)[1];
  const zarabia = () => !ST.zamkniety && !przed12();
  const pktG = (g) => g.pkt + g.ile * naSek() * uplyw(), zarS = (h) => h.wl.zar + naSek() * uplyw();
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
    if (ST) { koloryMapy(); $("szMap").classList.toggle("lad-ob", zarabia()); }
  }
  function znak(h) {
    const b = guzik(h.id), w = h.wl;
    b.classList.toggle("nicz", !w); b.classList.toggle("moja", !!w && !!w.uid && w.uid === ja());
    b.setAttribute("aria-label", w ? `${h.name} K${h.k}, ma ją ${w.nick}, skok na ${p1(w.m)} m` : `${h.name} K${h.k}, niczyja`);
    const naz = `<span class="naz">${h.name}<small>K${h.k}</small>${w ? `<em>${p1(w.m)} m</em>` : ""}</span>`;
    if (!w) { b.innerHTML = naz; return; }
    // obwódka awatara dopełnia się, gdy skocznia zarabia kolejny punkt (co 36 s); zaczyna od prawdziwego miejsca
    b.style.setProperty("--k", kol(w.uid)); b.style.setProperty("--od", `-${((zarS(h) % 1) / naSek()).toFixed(1)}s`);
    b.innerHTML = `<span class="flaga"><span class="kol"><canvas class="pix"></canvas></span></span>${zarabia() ? '<span class="plus1 px">+1</span>' : ""}${naz}`;
    pikseluj(b.querySelector(".pix"), w);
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
  function trescKarty() {
    const h = sk(wyb), k = $("szKar"), w = h.wl, me = ja(), n = dzis(), L = ST.sezon.limit, lista = k.querySelector(".nast"), przew = lista ? lista.scrollTop : 0;
    if (w) k.style.setProperty("--k", kol(w.uid));
    const reszta = h.tab.filter((t) => !w || t.uid !== w.uid);
    k.innerHTML = `<button type="button" class="x" aria-label="Zamknij">✕</button><div class="gk"><h3 class="px">${h.name} <small>K${h.k}</small></h3><div class="wia" title="Wiatr ${h.pod ? "pod narty" : "w plecy"}, przez cały sezon taki sam"><canvas id="szRek"></canvas><span><b><span class="px">${p1(h.wiatr)}</span> m/s</b>${h.pod ? "pod narty" : "w plecy"}</span></div></div>
    ${w ? `<div class="wl"><canvas class="pix2"></canvas><span><b>${E(w.nick)}</b>${ST.zamkniety ? "na koniec miesiąca" : odKiedy(w.od)}<br>${przed12() ? `punkty naliczają się ${odGodz()}` : `<span id="szZar">${cal(zarS(h))}</span> pkt zarobku`}</span></div>
    <div class="li2"><div><i>Odległość</i><b><span class="px">${p1(w.m)}</span> m</b></div><div><i>Punkty ${stary(w)}</i><b><span class="px">${p1(w.p)}</span> pkt</b></div></div>`
      : `<div class="wl"><span class="pix2 nicz"></span><span><b>Niczyja</b>${reszta.length ? "nikt jej jeszcze nie zdobył" : "nikt tu jeszcze nie skakał"}</span></div>`}
    <ol class="nast${ST.zamkniety ? " og" : ""}" aria-label="Kolejne miejsca na tej skoczni">${reszta.map((t, q) => `<li class="${me && t.uid === me ? "ja" : ""}"><span>${q + (w ? 2 : 1)}.</span>${av(t)}<b>${E(t.nick)}</b><span class="n">${t.m == null ? "–" : p1(t.m) + " m"}</span><span class="n">${t.m == null ? "–" : p1(t.p) + " pkt"}</span>${ST.zamkniety ? (t.gid ? `<button type="button" class="ogl" data-gid="${E(t.gid)}" aria-label="Obejrzyj skok ${E(t.nick)}" title="Obejrzyj skok">▶</button>` : "<span></span>") : ""}</li>`).join("")}</ol>
    ${ST.zamkniety ? (w && w.gid ? `<button type="button" class="playbtn px" data-gid="${E(w.gid)}">Obejrzyj skok</button>` : "") : n < L ? `<button type="button" class="playbtn px" data-skacz="${h.id}">${w && me && w.uid === me ? "Popraw" : "Skacz"}${me ? `<small>skok ${n + 1} z ${L}</small>` : ""}</button>` : `<button type="button" class="playbtn px" disabled>Wróć jutro<small>${L} z ${L} skoków</small></button>`}`;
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
  let kolejnosc = "";
  function tabela(zm = {}) {
    const me = ja(), L = kolej(), ol = $("szTz"), przew = ol.scrollTop, szer = ol.clientWidth - (innerWidth > 900 ? 16 : 0) - 68;
    kolejnosc = L.map((g) => g.uid).join();
    ol.classList.toggle("kon", !!ST.zamkniety);
    const m = `${MIES_D[+ST.key.slice(6, 8) - 1]}`;
    ol.innerHTML = ST.zamkniety ? L.map((g, i) => `<li data-u="${E(g.uid)}" style="--k:${kol(g.uid)}" class="${g.uid === me ? "ja" : ""}"><span class="m">${i + 1}</span>${av(g)}<span class="n">${E(g.nick)}<small>${i ? `${cal(pktG(L[0]) - pktG(g))} straty` : g.pkt > 0 ? `zdobywa szczyt ${m}` : ""}</small></span><span class="pk"><span>${cal(pktG(g))}</span></span></li>`).join("") : L.map((g, i) => `<li data-u="${E(g.uid)}" style="--k:${kol(g.uid)}" class="${g.uid === me ? "ja" : ""} ${zm[g.uid] > 0 ? "plus" : zm[g.uid] < 0 ? "minus" : ""}"><span class="m">${i + 1}</span>${av(g)}${i ? "" : CZAPKA}<span class="n">${E(g.nick)}<small>${odmiana(g.ile, "skocznia", "skocznie", "skoczni")}</small></span><span class="pk"><span>${cal(pktG(g))}</span><small>+${g.ile * ST.sezon.naGodzine}${przed12() ? "/h " + odGodz() : " na godz."}</small></span>${kwad(g.dzis, szer)}<i class="pas3"></i></li>`).join("") || '<li style="display:block;cursor:default" class="pusto">Jeszcze nikt nie skakał.</li>';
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

  const WAW = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw", dateStyle: "short", timeStyle: "short" });
  const waw = (t) => WAW.format(new Date(t * 1000)).split(" ");
  function kiedy(t) { const [d, g] = waw(t), dz = waw(teraz())[0]; return (d === dz ? "" : d === waw(teraz() - 86400)[0] ? "wczoraj " : `${+d.slice(8)}.${d.slice(5, 7)} `) + g.replace(/^0/, ""); }
  let ostatniNr = 0;
  function pasek() {
    const Z = AKT.j.zywo.slice().sort((a, b) => b.nr - a.nr).slice(0, 12), nowy = ostatniNr && Z[0] && Z[0].nr > ostatniNr;
    ostatniNr = Z[0] ? Z[0].nr : 0;
    $("szZywo").innerHTML = Z.map((z, i) => `<button type="button" data-id="${E(z.hill)}" class="${nowy && !i ? "nowy" : ""}"><small>${kiedy(z.t)}</small><b>${E(z.kto)}</b> ${z.komu ? "zabiera" : "zajmuje"} <b>${bier(sk(z.hill))}</b>${z.komu ? ` graczowi ${E(z.komu)}` : ""}</button>`).join("") || '<p class="pusto">Wszystkie skocznie są jeszcze niczyje.</p>';
  }
  // Pasek, ciekawostki i lista mówią o trwającym miesiącu: klik wraca do niego ze starej mapy.
  for (const el of [$("szZywo"), $("szCie")]) {
    el.addEventListener("mouseover", (e) => { const b = e.target.closest("button"); if (b && !wyb && !przeszly()) wskaz(b.dataset.id); });
    el.addEventListener("mouseleave", () => { if (!wyb) wskaz(null); });
  }
  for (const el of [$("szZywo"), $("szCie"), $("szLista")]) el.addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) { terazMies(); karta(b.dataset.id); } });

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
    FK = [up[0] && prob(up[0], "już "), bl && [bl.h, `<b>${E(bl.nick)}</b> traci na ${NA[bl.h.name]} tylko ${p1(bl.br)} pkt do pierwszego miejsca`],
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

  function napisy() {
    const st = ST.zamkniety, mi = +ST.key.slice(6, 8) - 1, L = st ? kolej() : [];
    $("szTyt").textContent = st ? `${MIES[mi]}, koniec` : "Kto wygrywa";
    $("szMies").hidden = !przeszly() && !ST.poprzedni; $("szPop").disabled = !ST.poprzedni; $("szNas").disabled = !przeszly();
    $("szOd").hidden = true;
    if (st) {
      $("szKoniec").textContent = `${MIES[mi]}, koniec`;
      $("szNagr").innerHTML = `<svg class="cup"><use href="#szczyt-znak"/></svg><span>Szczyt ${MIES_D[mi]}: <b>${L[0] && L[0].pkt > 0 ? E(L[0].nick) : "nikt"}</b></span>`;
      return;
    }
    const z = ST.sezon, d = waw(z.do - 1)[0], koniec = `${+d.slice(8)} ${MIES_D[+d.slice(5, 7) - 1]}`, szczyt = `szczyt ${MIES_D[+d.slice(5, 7) - 1]}`;
    const zost = z.do - teraz(), dni = Math.floor(zost / 86400), godz = Math.max(0, Math.floor(zost / 3600));
    const przed = przed12();
    $("szKoniec").textContent = przed ? `Punkty ${odGodz()}` : z.proba ? "Miesiąc próbny, widzisz go tylko Ty" : dni >= 1 ? `Koniec za ${dni} ${dni === 1 ? "dzień" : "dni"}` : `Koniec za ${godz} h`;
    $("szNagr").innerHTML = `<svg class="cup"><use href="#szczyt-znak"/></svg><span><b>${szczyt[0].toUpperCase() + szczyt.slice(1)}</b>, gramy do ${koniec}</span>`;
    if (przed) {
      const min = Math.max(1, Math.ceil((z.zarabiaOd - teraz()) / 60)), g = Math.floor(min / 60);
      $("szOd").innerHTML = `<b>Naliczanie punktów zaczyna się o ${waw(z.zarabiaOd)[1]}</b>, za ${g ? g + "&nbsp;h&nbsp;" : ""}${min % 60}&nbsp;min. Skocznie można zajmować już teraz.`;
    }
    $("szOd").hidden = !przed;
    $("szZas").innerHTML = [
      `<b>Każda skocznia daje ${z.naGodzine} punktów na godzinę</b> temu, kto ma na niej najlepszy skok${przed ? `, ${odGodz()}` : ""}.`,
      "<b>O północy wyniki słabną</b> o 2 punkty, na mamucich o 4, więc każdą skocznię da się odebrać.",
      `<b>Masz ${z.limit} skoków dziennie</b> na dowolne skocznie, osobno od Skoczni dnia.`,
      `<b>Gramy do ${koniec}.</b> Kto ma wtedy najwięcej punktów, zdobywa ${szczyt}.`,
    ].map((t) => `<li>${t}</li>`).join("");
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
    const A = AKT && AKT.j, sez = (k) => /^m/.test(k);
    if (A && A.key === j.key && (j.wersja < A.wersja || (j.wersja === A.wersja && j.nr < A.nr))) return; // starszy od tego, co już widać
    if (A && sez(A.key) && sez(j.key) && j.key < A.key) return; // skok dosłany po końcu miesiąca: nowy miesiąc zostaje
    if (poSkoku) zapamietajSwoje(j); else dolozSwoje(j);
    const stary = przeszly(), nowy = !A || A.key !== j.key;
    AKT = { j, t: performance.now() };
    SEKCJA.hidden = false;
    try { localStorage.setItem("szczyt.byl", "1"); } catch (e) {}
    if (stary) { if (!graOtwarta()) pasek(); return; }
    wczytaj(AKT, nowy);
    if (!graOtwarta()) rysuj();
  }
  // Stan na mapę i do tabeli; `nowy`: inny miesiąc niż widoczny, więc zmiany właścicieli nie błyskają.
  function wczytaj({ j, t }, nowy) {
    ST = j; odebrano = t;
    if (nowy) zmienione.clear();
    for (const x of j.skocznie) {
      const h = sk(x.id); if (!h) continue;
      const byl = h.wl && h.wl.uid, jest = x.wl && x.wl.uid;
      if (!nowy && byl !== jest && !zmienione.has(h.id)) zmienione.set(h.id, byl);
      Object.assign(h, { wiatr: Math.abs(x.wiatr), pod: x.wiatr < 0, tab: x.tab, wl: x.wl });
    }
  }
  // --- poprzednie miesiące ---
  const STARE = new Map();
  let prosba = 0;
  function terazMies() { prosba++; if (przeszly()) { zamknijKarte(); wczytaj(AKT, true); rysuj(); } }
  async function miesiac(key) {
    if (!AKT || key === AKT.j.key) return terazMies();
    const moja = ++prosba;
    if (!STARE.has(key)) { try { STARE.set(key, { j: await pytaj({ key }), t: performance.now() }); } catch (e) { return; } }
    const s = STARE.get(key);
    if (!s.j.start) { STARE.delete(key); return; }
    if (moja !== prosba || !AKT) return;
    zamknijKarte(); wczytaj(s, true); rysuj();
  }
  const nastepny = (k) => { const d = new Date(Date.UTC(+k.slice(1, 5), +k.slice(6, 8), 1)); return "m" + d.toISOString().slice(0, 7); };
  $("szPop").addEventListener("click", () => miesiac(ST.poprzedni));
  $("szNas").addEventListener("click", () => miesiac(nastepny(ST.key)));

  function rysuj() {
    if (!ST) return;
    if (M) $("szMap").classList.toggle("lad-ob", zarabia());
    if (!M) mapa(); else { S.forEach(znak); koloryMapy(); if (wyb) { wskaz(wyb); trescKarty(); } }
    const zm = {};
    for (const [id, byl] of zmienione) { // przejęte skocznie błyskają, gracze w tabeli na zielono i czerwono
      const h = sk(id), b = guzik(id), jest = h.wl && h.wl.uid;
      if (byl === jest) continue;
      b.classList.remove("zmiana"); void b.offsetWidth; b.classList.add("zmiana");
      if (jest) zm[jest] = 1;
      if (byl && !(zm[byl] > 0)) zm[byl] = -1;
    }
    zmienione.clear();
    napisy(); tabela(zm); pasek(); fakty(); lista();
  }
  async function pytaj(body) {
    const headers = { "Content-Type": "application/json" };
    if (!PROD && zapis("lotnik.haslo")) headers["X-Lotnik-Haslo"] = zapis("lotnik.haslo");
    const r = await fetch(API + "/tm/mapa", { method: "POST", headers, body: JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error(), { status: r.status });
    return r.json();
  }
  let timer = 0, ostatnio = 0;
  async function pobierz() {
    clearTimeout(timer);
    timer = setTimeout(pobierz, ODSWIEZ_MS);
    if (document.hidden || graOtwarta()) return;
    ostatnio = Date.now();
    try {
      const s = sesja(), proba = AKT && AKT.j.sezon.proba;
      // Token idzie tylko przed startem sezonu: miesiąc próbny widzi jedynie swoje konto.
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
  window.tmPoGrze = () => { rysuj(); if (Date.now() - ostatnio > 10000 || !ST) pobierz(); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - ostatnio > ODSWIEZ_MS) pobierz(); });

  // --- zegar: rosnące punkty, śnieg, chorągiewka ---
  setInterval(() => {
    if (!ST || ST.zamkniety || document.hidden || graOtwarta()) return;
    if (wyb && $("szZar")) $("szZar").textContent = cal(zarS(sk(wyb)));
    if (kolej().map((g) => g.uid).join() !== kolejnosc) tabela();
    $("szTz").querySelectorAll("li[data-u]").forEach((l) => {
      const p = pktG(gracz(l.dataset.u)), s = l.querySelector(".pk span"), n = cal(p);
      if (s.textContent !== n) { s.textContent = n; s.classList.remove("hop"); void s.offsetWidth; s.classList.add("hop"); }
      l.querySelector(".pas3").style.width = `calc(${(p % 1) * 100}% - ${(p % 1) * 16}px)`;
    });
  }, 200);
  setInterval(() => { if (ST && !document.hidden && !graOtwarta()) napisy(); }, 60000);
  // W południe mapa i tabela same przechodzą na liczenie punktów.
  let czekal = false;
  setInterval(() => { if (!ST || document.hidden || graOtwarta()) return; const p = przed12(); if (czekal && !p) rysuj(); czekal = p; }, 1000);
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

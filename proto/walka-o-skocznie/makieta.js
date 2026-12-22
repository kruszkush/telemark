// Makieta: stan zmyślony, zegar i przejęcia udawane. Każda skocznia daje 100 punktów na godzinę.
document.querySelectorAll("style").forEach((s) => { if (s.textContent.includes("url(BANER)")) s.textContent = s.textContent.replaceAll("url(BANER)", `url(${BANER})`); });
const JA = "Mateusz", $ = (i) => document.getElementById(i), NA_H = 100, SLAB = 2;
const KOL = { "Unknown-X": "#e5484d", sasax: "#4a90ff", osk4rr: "#f5b52e", hef: "#3fbf6f", Kupcia: "#ff8a3d", Grzegorz_Braun: "#ff6fb5", Kryste_Panie: "#a970ff", James_On: "#35c4d4", [JA]: "#f4f4f4" };
const PKT = { "Unknown-X": 189420, sasax: 173160, osk4rr: 120480, hef: 74230, Kupcia: 65590, Grzegorz_Braun: 43140, [JA]: 32610, Kryste_Panie: 31870, James_On: 16410 };
const MA = { "own-35": "Unknown-X", "own-34": "sasax", "own-33": "Unknown-X", "own-32": "sasax", "own-31": "Unknown-X", "own-30": "Unknown-X", "own-29": "sasax", "own-28": "osk4rr", "own-27": "sasax", "own-26": "osk4rr", "own-25": "osk4rr", "own-24": "Unknown-X", "own-23": "sasax", "own-22": "osk4rr", "own-21": "hef", "own-20": "Kupcia", "own-19": "Grzegorz_Braun", "own-3": "Unknown-X", "own-18": JA, "own-17": "Kryste_Panie", "own-16": "hef", "own-15": "Kupcia", "own-14": "James_On" };
const BIERNIK = { Zajęcza: "Zajęczą", Polana: "Polanę", Wrzosowa: "Wrzosową", Mroźna: "Mroźną", Słoneczna: "Słoneczną", Ćwiczebna: "Ćwiczebną", Wieczorna: "Wieczorną", Lodowa: "Lodową", Halna: "Halną", Sokola: "Sokolą", Orla: "Orlą", Jodłowa: "Jodłową", Turnia: "Turnię", Kozica: "Kozicę", Smrekowa: "Smrekową", Lawina: "Lawinę", Wichura: "Wichurę", Olbrzym: "Olbrzyma" };
const bier = (h) => BIERNIK[h.name] || h.name;
const p1 = (x) => x.toFixed(1).replace(".", ","), cal = (x) => Math.floor(x).toLocaleString("pl-PL", { useGrouping: "always" });
const av = (n) => (AVATARS[n] ? `<span class="rav" style="--k:${KOL[n]};background-image:url('${AVATARS[n]}')"></span>` : `<span class="rav" style="--k:${KOL[n]}">${n[0].toUpperCase()}</span>`);
const nar = (t) => `<svg class="cup"><use href="#${{ w: "nartyW", m: "nartyM", y: "nartyY", g: "szczyt" }[t]}"/></svg>`;
const S = HILLS.map((h, i) => ({ ...h, kto: MA[h.id], dni: (i * 7) % 5, godz: ((i * 7) % 5) * 24 + 3 + ((i * 5) % 17), baza: (h.k < 100 ? 121 : h.k < 145 ? 138 : 202) + ((i * 13) % 9) * 0.7, zar: (((i * 7) % 5) * 24 + 3 + ((i * 5) % 17)) * NA_H, wiatr: 0.4 + ((i * 11) % 23) / 10, pod: i % 3 !== 0 }));
const sk = (id) => S.find((h) => h.id === id), prog = (h) => h.baza - SLAB * h.dni, ile = (n) => S.filter((h) => h.kto === n).length;
const metry = (h, p) => (Math.round((h.k + (p - (h.k < 145 ? 117 : 177)) / (h.k <= 90 ? 2 : h.k < 145 ? 1.8 : 1.2)) * 2) / 2);
const skoczni = (n) => `${n} ${n === 1 ? "skocznia" : n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20) ? "skocznie" : "skoczni"}`;
const SKOKI = { "Unknown-X": 24, sasax: 30, osk4rr: 17, hef: 11, Kupcia: 5, Grzegorz_Braun: 0, [JA]: 7, Kryste_Panie: 20, James_On: 0 };
// 30 kwadracików; miejsca liczone w całych pikselach ekranu, żeby przy każdym powiększeniu strony były równe
const kwad = (n, szer) => { const d = devicePixelRatio || 1, r = (v) => Math.max(1, Math.round(v * d)), C = Math.floor(szer * d + 0.01), G = r(2), A = Math.floor((C - 27 * G - 2 * r(11)) / 30), P = Math.floor((C - 30 * A - 27 * G) / 2), K = Math.max(2, r(3) - ((A - r(3)) % 2)), px = (v) => v / d + "px"; let x = 0, o = "";
  for (let i = 0; i < 30; i++) { if (i && i % 10 === 0) { o += `<b style="left:${px(x - G + Math.round((P - K) / 2))};top:${px((A - K) / 2)};width:${px(K)};height:${px(K)}"></b>`; x += P - G; } o += `<i class="${i < n ? "z" : ""}" style="left:${px(x)};width:${px(A)};height:${px(A)}"></i>`; x += A + G; }
  return `<span class="dz30" style="height:${px(A)}" title="${n} z 30 skoków dziś">${o}</span>`; };
// Dzisiejsze przejęcia [kto, komu, skocznia, minut temu]; z nich bierze się też „od kiedy” na karcie, więc pasek i karta mówią to samo.
const ZD = [["sasax", "hef", "own-23", 12], ["Unknown-X", "osk4rr", "own-31", 34], ["Kupcia", "James_On", "own-15", 71], ["osk4rr", "sasax", "own-26", 128], ["Kryste_Panie", JA, "own-17", 190], ["hef", "Kupcia", "own-16", 245]];
S.forEach((h) => { const z = ZD.find((q) => q[2] === h.id); if (z) Object.assign(h, { godz: z[3] / 60, dni: 0 }); else if (h.godz < 19) Object.assign(h, { godz: h.godz + 24, dni: 1 }); h.zar = Math.floor(h.godz * NA_H); });
// Tabela każdej skoczni: najlepszy skok gracza (punkty już po osłabieniu, każdy wynik traci tyle samo dziennie, więc właściciel zawsze jest pierwszy), skoki dziś i łącznie.
const GR = Object.keys(PKT), los = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, TAB = {};
S.forEach((h, i) => { TAB[h.id] = { [h.kto]: { p: prog(h), m: metry(h, h.baza), d: 0, l: 2 + Math.floor(los(i, 1) * 9) } }; let r = 0; const byl = ZD.find((q) => q[2] === h.id)?.[1];
  GR.filter((n) => n !== h.kto).sort((a, b) => (b === byl) - (a === byl) || los(i, GR.indexOf(a) + 20) - los(i, GR.indexOf(b) + 20)).slice(0, 3 + Math.floor(los(i, 2) * 5)).forEach((n, q) => { r += 0.9 + los(i, q + 40) * 5.5; const p = Math.round((prog(h) - r) * 10) / 10; TAB[h.id][n] = { p, m: metry(h, p + SLAB * Math.floor(los(i, q + 60) * 4)), d: 0, l: 1 + Math.floor(los(i, q + 80) ** 2 * 22) }; }); });
TAB["own-23"] = { sasax: { p: 140.8, m: 133, d: 0, l: 9 }, hef: { p: 139.1, m: 132, d: 0, l: 14 }, Kupcia: { p: 136.6, m: 131.5, d: 0, l: 25 }, "Unknown-X": { p: 134.2, m: 129.5, d: 0, l: 6 }, [JA]: { p: 131.9, m: 128, d: 0, l: 4 }, Grzegorz_Braun: { p: 118.4, m: 121.5, d: 0, l: 3 } };
GR.forEach((n, g) => { const gdzie = S.filter((h) => TAB[h.id][n]), dzis = ZD.filter((q) => q[0] === n).map((q) => sk(q[2])); if (n === "Kupcia") gdzie.unshift(sk("own-23"), sk("own-23"), sk("own-23")); for (let k = 0; k < SKOKI[n]; k++) { const t = TAB[(dzis[k] || gdzie[Math.floor(los(g, Math.floor(k / 4) + 5) * gdzie.length)]).id][n]; t.d++; t.l++; } });
const tabS = (id) => Object.entries(TAB[id]).sort(([, a], [, b]) => b.p - a.p);
const wpisz = (id, n, p, m) => { const t = (TAB[id][n] ||= { p: -1, m, d: 0, l: 0 }); t.d++; t.l++; if (p > t.p) { t.p = p; t.m = m; } };
// chorągiewka wiatru: ten sam wzór co rękaw w grze (src/render/scene-extras.ts, drawWindSock)
function rekaw(c, h, t) {
  const g = c.getContext("2d"), v = h.wiatr, k = Math.min(1, v / 4.5), kat = (h.pod ? Math.PI : 0) + 0.35, til = Math.hypot(k, 1 - k), lev = k / til, down = (1 - k) / til; const sx = h.pod ? 14 : 3; if (c.width !== 18) { c.width = 18; c.height = 17; }
  let x = lev * Math.cos(kat), y = down + lev * (0.25 - Math.sin(kat) * 0.15); const sh = Math.hypot(x, y), sc = Math.min(1, Math.max(0.5, sh)) / sh; x *= sc; y *= sc;
  const f = 0.12 * k * Math.sin(t * 9), ux = x - f * y, uy = y + f * x, ac = Math.hypot(ux, uy) || 1, full = 0.55 + 0.45 * k, tail = 0.5 * Math.min(1, k / 0.5);
  g.clearRect(0, 0, 18, 17); g.fillStyle = "#9aa0c0"; g.fillRect(sx, 2, 1, 15);
  for (let q = 0; q <= 11; q += 0.25) { const s = q / 11, ha = (2 + (tail - 2) * s) * full; g.fillStyle = Math.min(4, Math.floor(s * 5)) % 2 ? "#f4f4fa" : "#e0382e"; for (let w = -ha; w <= ha; w += 0.25) g.fillRect(Math.floor(sx + 0.5 + ux * q - (uy / ac) * w), Math.floor(3 + uy * q + (ux / ac) * w), 1, 1); }
}
const gdz = (n) => `${n} ${n === 1 ? "godziny" : "godzin"}`;
const stary = (h) => (h.dni ? `<span class="st"><s>${p1(h.baza)}</s> −${h.dni * SLAB}</span>` : "");
let ozdoby = true, wyb = null, M = null, tryb = "noc", proba = 0;

// --- główna gra: liderzy i ekran w grze ---
const T4 = { Dziś: [["sasax", 1064.7], ["Unknown-X", 1057.8], ["osk4rr", 1050.4], ["Kupcia", 1041.4], ["hef", 1029.5], ["James_On", 1016.6], [JA, 1009.3], ["Kryste_Panie", 1005.2], ["Grzegorz_Braun", 996.3]],
  Tydzień: [["osk4rr", 2121.3], ["Unknown-X", 2118.9], ["sasax", 2110.2], ["hef", 2040.6], ["Kupcia", 2031.7], ["James_On", 1988], [JA, 1971.4], ["Grzegorz_Braun", 1960.1], ["Kryste_Panie", 1902.5]],
  Miesiąc: [["Unknown-X", 16702.4], ["sasax", 16655.1], ["osk4rr", 16490.8], ["hef", 15988.3], ["Kupcia", 15764], ["Grzegorz_Braun", 15702.6], [JA, 15411.9], ["Kryste_Panie", 15012.2], ["James_On", 14870.5]],
  Rok: [["Unknown-X", 48911.7], ["sasax", 48230.9], ["osk4rr", 47715.3], ["hef", 46102.8], ["Grzegorz_Braun", 45388.1], ["Kupcia", 45120.6], ["Kryste_Panie", 43870.4], [JA, 42655.2], ["James_On", 41002.7]] };
const pp = (x) => x.toLocaleString("pl-PL", { minimumFractionDigits: 1, useGrouping: "always" });
const OKR = { // nazwa okresu, narty, zasada, koniec, liczone dni do średniej
  Dziś: ["Wtorek 16 lutego", "", "2 najlepsze skoki z każdej skoczni", "koniec o północy", 0], Tydzień: ["Luty · tydzień 3", "w", "5 najlepszych dni", "koniec za 5 dni", 2],
  Miesiąc: ["Luty 2027", "m", "20 najlepszych dni", "koniec za 12 dni", 16], Rok: ["Rok 2027", "y", "200 najlepszych dni", "koniec za 318 dni", 47] };
const NARTY = { w: "złote narty tygodnia", m: "fioletowe narty miesiąca", y: "niebieskie narty roku" };
$("lid").innerHTML = Object.entries(T4).map(([o, r]) => { const [n, t, z, k, d] = OKR[o]; return `<button data-o="${o}" title="${t ? `Do zdobycia: ${NARTY[t]}. ` : ""}Otwórz pełną tabelę w grze">${t ? `<span class="ik">${nar(t)}</span>` : ""}<span class="sr"><span class="g1l"><strong>${n}</strong><span>${k}</span></span><span class="g2l">${av(r[0][0])}<b>${r[0][0]}</b><span class="p">${pp(r[0][1])}</span></span><span class="g3l">${z}${d ? ` · ${cal(r[0][1] / d)} na dzień` : ""}</span></span></button>`; }).join("");
function ekranDnia(o) {
  const dni = { Dziś: "Skoki", Tydzień: "Dni", Miesiąc: "Dni", Rok: "Dni" }[o], d = { Dziś: "30/30", Tydzień: "2 z 5", Miesiąc: "16 z 20", Rok: "47 z 200" }[o];
  $("gra").innerHTML = `<div class="gs px"><div class="g1"><b>Telemark</b><span>Wtorek 16.02 · skaczesz jako ${JA}</span></div><div class="zak">${Object.keys(T4).map((k) => `<button class="px ${k === o ? "on" : ""}" data-zak="${k}">${k}</button>`).join("")}</div>
  <div class="okr">${OKR[o][1] ? nar(OKR[o][1]) : ""}<span><b>${OKR[o][0]}</b>${OKR[o][1] ? `Do zdobycia ${NARTY[OKR[o][1]]}<br>` : ""}Liczy się ${OKR[o][2]} · ${OKR[o][3]}</span></div>
  <table><thead><tr><th>#</th><th>Gracz</th>${o === "Dziś" ? '<th class="n kk">Mała</th><th class="n kk">Średnia</th><th class="n kk">Mamucia</th>' : ""}<th class="n">${dni}</th>${OKR[o][4] ? '<th class="n">Na dzień</th><th class="n kk">Skoki dziś</th>' : ""}<th class="n">Punkty</th></tr></thead><tbody>${T4[o].map(([n, p], i) => `<tr class="${n === JA ? "ja" : ""}"><td>${i + 1}.</td><td>${av(n)}${n}</td>${o === "Dziś" ? [0.231, 0.379].map((q, k) => Math.round((p * q - ((i * (k + 3)) % 4)) * 10) / 10).concat(0).map((x, k, a) => `<td class="n kk">${pp(k < 2 ? x : Math.round((p - a[0] - a[1]) * 10) / 10)}</td>`).join("") : ""}<td class="n">${n === JA && o === "Dziś" ? "12/30" : d}</td>${OKR[o][4] ? `<td class="n ${i ? "" : "naj"}">${cal(p / OKR[o][4])}</td><td class="n kk">${n === JA ? 12 : 30}/30</td>` : ""}<td class="n">${pp(p)}</td></tr>`).join("")}</tbody></table>
  <h4>Skocznie dnia</h4><div class="k3"><div>Mała<b>Wrzosowa <i>K70</i></b><span>Czeka w kolejce</span></div><div class="akt">Średnia<b>Lodowa <i>K100</i></b><span>Skacz</span></div><div>Mamucia<b>Smrekowa <i>K200</i></b><span>Czeka w kolejce</span></div></div></div>`;
  $("okno").hidden = false; zamknijKarte();
}
$("lid").onclick = (e) => { const b = e.target.closest("button"); if (b) ekranDnia(b.dataset.o); };
$("zagraj").onclick = () => ekranDnia("Dziś");

// --- mapa ---
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), RGB = Object.fromEntries(Object.entries(KOL).map(([n, c]) => [n, rgb(c)]));
let ruch = null; const FAZA = {};
let flagi = true;
const kolory = () => M.koloruj((id) => RGB[sk(id).kto], flagi ? 0.62 : 1);
// awatar w pikselach mapy: 20 na 20 punkty, każdy tak duży jak punkt gór
const OBR = {}, NP = 20;
function pikseluj(c, n) {
  const g = c.getContext("2d"); c.width = c.height = NP; g.fillStyle = "#e4e2dc"; g.fillRect(0, 0, NP, NP);
  if (!AVATARS[n]) { g.fillStyle = "#252a55"; g.fillRect(0, 0, NP, NP); g.fillStyle = KOL[n]; g.font = "16px Silkscreen, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n[0].toUpperCase(), NP / 2 + 1, NP / 2 + 1); return; }
  const rys = (i) => { const a = Math.min(i.naturalWidth, i.naturalHeight); if (!a) return; let z = i, b = a, x = (i.naturalWidth - a) / 2, y = (i.naturalHeight - a) / 2; while (b > NP * 2) { const t = document.createElement("canvas"), m = Math.max(NP * 2, Math.round(b / 2)); t.width = t.height = m; t.getContext("2d").drawImage(z, x, y, b, b, 0, 0, m, m); z = t; b = m; x = y = 0; } g.imageSmoothingQuality = "high"; g.filter = "contrast(1.12) saturate(1.1)"; g.drawImage(z, x, y, b, b, 0, 0, NP, NP); };
  const i = (OBR[n] ||= Object.assign(new Image(), { src: AVATARS[n] })); i.complete ? rys(i) : i.addEventListener("load", () => rys(i));
}
const PION = matchMedia("(max-width:700px)"); PION.onchange = () => { zamknijKarte(); mapa(); };
function mapa() {
  M = MAPA.rysuj($("c1"), $("c2"), HILLS, tryb, WYG, ozdoby, PION.matches ? "pionowy" : "szeroki"); ruch = MAPA.ruch($("c3"), M.gdzie, ozdoby); kolory();
  document.querySelectorAll(".sk").forEach((b) => b.remove());
  for (const h of S) { const p = M.poz[h.id], b = document.createElement("button"); b.className = "sk"; b.dataset.id = h.id;
    b.style.cssText = `left:${p.x - p.w / 2}%;top:${p.gora}%;width:${p.w}%;height:${p.dol - p.gora}%;--fy:${(p.stok - p.gora) / (p.dol - p.gora) * 100}%`; $("map").append(b); znak(h); }
}
function znak(h) { const b = document.querySelector(`.sk[data-id="${h.id}"]`); FAZA[h.id] ??= Math.random() * 36; b.style.setProperty("--k", KOL[h.kto]); b.style.setProperty("--od", `-${FAZA[h.id]}s`);
  b.innerHTML = `<span class="flaga"><span class="kol">${av(h.kto)}<canvas class="pix"></canvas></span></span><span class="plus1 px">+1</span><span class="naz">${h.name}<small>K${h.k}</small><em>${p1(metry(h, h.baza))} m</em></span>`; pikseluj(b.querySelector(".pix"), h.kto); b.classList.toggle("moja", h.kto === JA); b.setAttribute("aria-label", `${h.name} K${h.k}, ma ją ${h.kto}, skok na ${p1(metry(h, h.baza))} m`); return b; }
// wskazana skocznia (kliknięta albo najechana na pasku na żywo): reszta mapy ciemnieje, flaga pulsuje
function wskaz(id) { document.querySelectorAll(".sk.wyb").forEach((x) => x.classList.remove("wyb")); const s = $("snop"); s.hidden = !id; if (!id) return; const p = M.poz[id]; s.style.setProperty("--x", p.x + 2 + "%"); s.style.setProperty("--y", (p.gora + p.dol) / 2 - 1 + "%"); document.querySelector(`.sk[data-id="${id}"]`).classList.add("wyb"); }
$("map").onclick = (e) => { const b = e.target.closest(".sk"); b ? karta(b.dataset.id) : zamknijKarte(); };
function zamknijKarte() { $("kar").hidden = true; wyb = null; wskaz(null); }
function karta(id) {
  zamknijKarte(); wyb = id; const h = sk(id), b = document.querySelector(`.sk[data-id="${id}"]`), k = $("kar"), moja = h.kto === JA; wskaz(id);
  const mi = Math.max(1, Math.floor(h.godz * 60)), czas = h.godz < 1 ? `od ${mi} ${mi === 1 ? "minuty" : "minut"}` : h.godz < 24 ? `od ${gdz(Math.floor(h.godz))}` : `od ${Math.floor(h.godz / 24)} ${h.godz < 48 ? "dnia" : "dni"}${h.godz % 24 ? ` i ${gdz(h.godz % 24)}` : ""}`;
  k.style.setProperty("--k", KOL[h.kto]);
  k.innerHTML = `<button class="x" aria-label="Zamknij">✕</button><div class="gk"><h3 class="px">${h.name} <small>K${h.k}</small></h3><div class="wia" title="Wiatr ${h.pod ? "pod narty" : "w plecy"}, przez cały miesiąc taki sam"><canvas id="rek"></canvas><span><b><span class="px">${p1(h.wiatr)}</span> m/s</b>${h.pod ? "pod narty" : "w plecy"}</span></div></div>
  <div class="wl"><canvas class="pix2"></canvas><span><b>${h.kto}</b>${czas}<br><span id="zar">${cal(h.zar)}</span> pkt zarobku</span></div>
  <div class="li2"><div><i>Odległość</i><b><span class="px">${p1(metry(h, h.baza))}</span> m</b></div><div><i>Punkty ${stary(h)}</i><b><span class="px">${p1(prog(h))}</span> pkt</b></div></div>
  <ol class="nast" aria-label="Kolejne miejsca na tej skoczni">${tabS(id).slice(1).map(([n, t], q) => `<li class="${n === JA ? "ja" : ""}"><span>${q + 2}.</span>${av(n)}<b>${n}</b><span class="n">${p1(t.m)} m</span><span class="n">${p1(t.p)} pkt</span></li>`).join("")}</ol>
  ${SKOKI[JA] < 30 ? `<button class="playbtn px" data-skacz="${id}">${moja ? "Popraw" : "Skacz"}<small>skok ${SKOKI[JA] + 1} z 30</small></button>` : `<button class="playbtn px" disabled>Wróć jutro<small>30 z 30 skoków</small></button>`}`;
  pikseluj(k.querySelector(".pix2"), h.kto); rekaw($("rek"), h, 0);
  k.hidden = false;
  if (innerWidth <= 900) { // telefon: karta leży na dole ekranu, więc skocznia jedzie nad nią
    scrollTo({ top: b.getBoundingClientRect().top + scrollY - Math.max(60, (innerHeight - k.offsetHeight) / 2 - 20), behavior: "smooth" }); return;
  }
  const r = document.querySelector(".ram").getBoundingClientRect(), q = [b, b.querySelector(".naz"), b.querySelector(".kol")].map((e) => e.getBoundingClientRect()).reduce((a, c) => { const l = Math.min(a.left, c.left), t = Math.min(a.top, c.top), r = Math.max(a.right, c.right), d = Math.max(a.bottom, c.bottom); return { left: l, top: t, right: r, bottom: d, height: d - t }; }), sz = k.offsetWidth, w = k.offsetHeight;
  let x = q.right - r.left + 14; if (x + sz > r.width - 8) x = q.left - r.left - sz - 14;
  k.style.left = Math.max(8, x) + "px"; k.style.top = Math.max(8, Math.min(r.height - w - 8, innerHeight - r.top - w - 8, q.top - r.top + q.height / 2 - w / 2)) + "px";
}
$("kar").onclick = (e) => { if (e.target.closest(".x")) zamknijKarte(); const s = e.target.closest("[data-skacz]"); if (s) { proba = 0; skok(s.dataset.skacz); } };

// --- tabela, Twoje skoki, pasek, lista ---
const CZAPKA = `<svg class="czapka" viewBox="-1 -1 29 23" stroke="#5b1a22" stroke-width="1"><path d="M3 15C5 5 13 1 23 9l-2 2c-2-2-3-2-4-1l4 6z" fill="#d6283a"/><rect x="1" y="14" width="22" height="6" rx="3" fill="#fff"/><circle cx="23" cy="10" r="3.4" fill="#fff"/></svg>`;
const kolej = () => Object.keys(PKT).sort((a, b) => PKT[b] - PKT[a]);
function tabela(zm = {}) {
  $("tz").innerHTML = kolej().map((n, i) => `<li data-n="${n}" style="--k:${KOL[n]}" class="${n === JA ? "ja" : ""} ${zm[n] > 0 ? "plus" : zm[n] < 0 ? "minus" : ""}"><span class="m">${i + 1}</span>${av(n)}${!i && ozdoby ? CZAPKA : ""}<span class="n">${n}<small>${skoczni(ile(n))}</small></span><span class="pk"><span>${cal(PKT[n])}</span><small>+${ile(n) * NA_H} na godz.</small></span>${kwad(SKOKI[n], $("tw").clientWidth - 28 - 68)}<i class="pas3"></i></li>`).join("");
  const moje = S.filter((h) => h.kto === JA), sl = moje.slice().sort((a, b) => b.dni - a.dni)[0];
  $("tw").innerHTML = `<h2>Twoje skoki dziś <span>zostało ${30 - SKOKI[JA]} z 30</span></h2>${kwad(SKOKI[JA], $("tw").clientWidth - 28)}${sl && sl.dni ? `<button class="uw" data-id="${sl.id}">${bier(sl)} zabierze Ci skok za ponad ${p1(prog(sl))}&nbsp;pkt</button>` : ""}`;
  $("lista").innerHTML = S.slice().reverse().map((h) => `<li><span>${h.name}<small>K${h.k}</small></span><span class="kto">${av(h.kto)}${h.kto}</span><span>${p1(prog(h))}</span><button data-id="${h.id}">Skacz</button></li>`).join("");
}
$("tw").onclick = $("lista").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) karta(b.dataset.id); };
const filtr = (n) => { $("map").classList.toggle("filtr", !!n); document.querySelectorAll(".sk").forEach((b) => b.classList.toggle("jego", sk(b.dataset.id).kto === n)); };
$("tz").onmouseover = (e) => { const l = e.target.closest("li"); if (l) filtr(l.dataset.n); }; $("tz").onmouseleave = () => filtr(null);
const kiedy = (m) => { const t = 18 * 60 + 48 - Math.floor(m), q = ((t % 1440) + 1440) % 1440; return (t < 0 ? "wczoraj " : "") + Math.floor(q / 60) + ":" + String(q % 60).padStart(2, "0"); };
function pasek(nowy) { $("zywo").innerHTML = ZD.map(([a, b, h, m], i) => `<button data-id="${h}" class="${nowy && !i ? "nowy" : ""}"><small>${kiedy(m)}</small><b>${a}</b> zabiera <b>${bier(sk(h))}</b> graczowi ${b}</button>`).join(""); }
$("zywo").onmouseover = (e) => { const b = e.target.closest("button"); if (b && !wyb) wskaz(b.dataset.id); }; $("zywo").onmouseleave = () => { if (!wyb) wskaz(null); };
$("zywo").onclick = (e) => { const b = e.target.closest("button"); if (b) karta(b.dataset.id); };
// ciekawostki liczone z tabel skoczni, jedna naraz
const NA = { Zajęcza: "Zajęczej", Polana: "Polanie", Wrzosowa: "Wrzosowej", Mroźna: "Mroźnej", Słoneczna: "Słonecznej", Ćwiczebna: "Ćwiczebnej", Wieczorna: "Wieczornej", Lodowa: "Lodowej", Halna: "Halnej", Sokola: "Sokolej", Orla: "Orlej", Jodłowa: "Jodłowej", Grań: "Grani", Turnia: "Turni", Kozica: "Kozicy", Przełęcz: "Przełęczy", Smrekowa: "Smrekowej", Szczyt: "Szczycie", Lawina: "Lawinie", Wichura: "Wichurze", Lodowiec: "Lodowcu", Grzmot: "Grzmocie", Olbrzym: "Olbrzymie" };
let FK = [], fk = 0; const skokow = (n) => `${n} ${n === 1 ? "skok" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? "skoki" : "skoków"}`;
function fakty() {
  const w = S.flatMap((h) => tabS(h.id).map(([n, t], q) => ({ h, n, ...t, q, br: tabS(h.id)[0][1].p - t.p }))), prze = w.filter((x) => x.q);
  const up = prze.slice().sort((a, b) => b.l - a.l), bl = prze.slice().sort((a, b) => a.br - b.br)[0], naj = S.slice().sort((a, b) => b.godz - a.godz)[0], ile2 = S.map((h) => [h, tabS(h.id).reduce((s, [, t]) => s + t.d, 0)]).sort((a, b) => b[1] - a[1])[0], raz = w.find((x) => !x.q && x.l <= 3);
  FK = [[up[0].h, `<b>${up[0].n}</b> ma już ${skokow(up[0].l)} na ${NA[up[0].h.name]} i dopiero ${up[0].q + 1}. miejsce`], [bl.h, `<b>${bl.n}</b> traci na ${NA[bl.h.name]} tylko ${p1(bl.br)} pkt do pierwszego miejsca`], [naj, `<b>${naj.kto}</b> ma ${bier(naj)} od ${Math.floor(naj.godz / 24)} dni i nikt nie daje rady`], [ile2[0], `Najwięcej skoków dziś jest na ${NA[ile2[0].name]}: ${ile2[1]}`], [up[1].h, `<b>${up[1].n}</b> ma ${skokow(up[1].l)} na ${NA[up[1].h.name]} i ${up[1].q + 1}. miejsce`]];
  if (raz) FK.push([raz.h, `<b>${raz.n}</b> ma ${bier(raz.h)} po zaledwie ${raz.l === 1 ? "jednym skoku" : raz.l + " skokach"}`]); fakt();
}
const fakt = () => { const [h, t] = FK[fk % FK.length]; $("cie").innerHTML = `<button data-id="${h.id}">${t}</button>`; };
$("cie").onmouseover = () => { if (!wyb) wskaz($("cie").firstChild.dataset.id); }; $("cie").onmouseleave = () => { if (!wyb) wskaz(null); }; $("cie").onclick = (e) => { const b = e.target.closest("button"); if (b) karta(b.dataset.id); };
setInterval(() => { if (!$("cie").matches(":hover")) { fk++; fakt(); } }, 7000);
function przejmij(id, kto, wynik) {
  const h = sk(id), byl = h.kto; SKOKI[kto] = Math.min(30, kto === JA ? SKOKI[JA] : SKOKI[kto] + 1); Object.assign(h, { kto, dni: 0, baza: wynik }, byl === kto ? {} : { godz: 0, zar: 0 });
  if (kto !== JA) wpisz(id, kto, wynik, metry(h, wynik)); fakty();
  if (byl !== kto) { ZD.unshift([kto, byl, id, -performance.now() / 60000]); ZD.length = 6; pasek(true); }
  if (byl !== kto) FAZA[id] = 0; kolory(); znak(h); const zm = byl === kto ? {} : { [kto]: 1, [byl]: -1 }; blysk(id, zm); return zm;
}
const blysk = (id, zm) => { const b = document.querySelector(`.sk[data-id="${id}"]`); b.classList.remove("zmiana"); void b.offsetWidth; b.classList.add("zmiana"); tabela(zm); };

// --- skok w oknie gry: udawane wyniki wobec tego, co jest do pobicia; druga próba zdobywa skocznię, potem można skakać dalej ---
const ROZN = [-1.8, 2.4, -3.3, -0.6, -7.2, 0.9, -4.1, -2.2, -11.5, -1.3];
let czeka = 0, zdobyte = null; // zdobyte: co ma błysnąć na mapie po powrocie
function skok(id) {
  const h = sk(id), cel = prog(h), moja = h.kto === JA; if (SKOKI[JA] >= 30) return; SKOKI[JA]++; const w = Math.round((cel + ROZN[proba++ % ROZN.length]) * 10) / 10, ok = w > cel, g = $("gra");
  zamknijKarte(); $("okno").hidden = false; clearTimeout(czeka);
  g.innerHTML = `<div class="lot"><span class="nz px">${h.name} K${h.k}</span><div class="pd px"><span>${JA}</span><span>tu leci prawdziwy skok</span><span>skok ${SKOKI[JA]} z 30</span></div></div>`;
  czeka = setTimeout(() => {
    const m = metry(h, w), kto0 = h.kto, bylo = h.baza; wpisz(id, JA, w, m);
    const wyc = tabS(id).map(([n, t], q) => `<tr class="${n === JA ? "ja" : ""}"><td>${q + 1}.</td><td>${av(n)}${n}</td><td class="n">${p1(t.m)}<span class="dl"> m</span></td><td class="n">${p1(t.p)}</td><td class="n">${t.d}</td><td class="n">${t.l}</td></tr>`).join("");
    g.firstChild.classList.add("po"); g.querySelector(".pd").children[1].textContent = "";
    const kon = SKOKI[JA] >= 30, jesz = kon ? "" : `<button class="px ${ok ? "" : "gl"}" data-jesz="${id}">Jeszcze raz<small>skok ${SKOKI[JA] + 1} z 30</small></button>`;
    g.firstChild.insertAdjacentHTML("beforeend", `<div class="wyn px ${ok ? "ok" : ""}"><h5>${ok ? (moja ? "Wynik poprawiony!" : "Skocznia jest Twoja!") : `Zabrakło ${p1(cel - w)} punktu`}</h5><div class="dw"><span>Twój skok<b>${p1(w)} <small>pkt</small></b><u>${p1(m)} m</u></span><span>${moja ? "Twój najlepszy" : "Do pobicia"} ${stary(h)}<b>${p1(cel)} <small>pkt</small></b><u>${p1(metry(h, bylo))} m${moja ? "" : ` · ${kto0}`}</u></span></div><table><thead><tr><th>#</th><th>Gracz</th><th class="n"><span class="dl">Odległość</span><span class="kr">Metry</span></th><th class="n">Punkty</th><th class="n"><span class="dl">Skoki dziś</span><span class="kr">Dziś</span></th><th class="n"><span class="dl">Łącznie</span><span class="kr">Razem</span></th></tr></thead><tbody>${wyc}</tbody></table><div class="pr">${jesz}<button class="px ${ok || kon ? "gl" : ""}" data-wroc>Wróć na mapę${kon ? "<small>30 z 30 skoków</small>" : ""}</button></div></div>`);
    tabela(); if (ok) zdobyte = [id, { ...zdobyte?.[1], ...przejmij(id, JA, w) }];
  }, 1500);
}
const zamknij = () => { clearTimeout(czeka); $("okno").hidden = true; if (zdobyte) { blysk(...zdobyte); zdobyte = null; } };
$("okno").onclick = (e) => { const z = e.target.closest("[data-zak]"), j = e.target.closest("[data-jesz]"); if (z) ekranDnia(z.dataset.zak); else if (j) skok(j.dataset.jesz); else if (e.target.closest("[data-wroc],.xx")) zamknij(); };
addEventListener("keydown", (e) => { if (e.key === "Escape") { zamknij(); zamknijKarte(); } });

// --- historia, puchary, rekordy ---
const HIS = [["Luty 2027", null, null, ["sasax", "osk4rr"]], ["Styczeń 2027", "sasax", "osk4rr", ["Unknown-X", "sasax", "osk4rr", "Grzegorz_Braun"]], ["Grudzień 2026", "Unknown-X", "", ["Unknown-X", "Unknown-X", "Unknown-X", "sasax", "Kryste_Panie"]], ["Listopad 2026", "Unknown-X", "", ["Unknown-X", "Unknown-X"]]];
const chip = (t, n, c = "") => `<span class="chip ${c}">${nar(t)}${av(n)}<span class="n">${n}</span></span>`;
$("hist").innerHTML = `<div class="hy"><b>Rok 2026</b>${chip("y", "Unknown-X", "chy")}</div><div class="hm gl"><span class="ml"><b></b><i>miesiąc</i></span><span class="mg"><i>szczyt miesiąca</i></span><span class="chips"><i>tygodnie</i></span></div>` + HIS.map(([m, a, g, w]) => `<div class="hm"><span class="ml"><b>${m}</b>${a ? chip("m", a, "chm") : '<span class="e">–</span>'}</span><span class="mg">${g ? chip("g", g, "chg") : '<span class="e">–</span>'}</span><span class="chips">${w.map((n) => chip("w", n)).join("")}</span></div>`).join("");
const L = {}; const dod = (n, t) => { (L[n] ||= { y: 0, m: 0, g: 0, w: 0 })[t]++; };
dod("Unknown-X", "y"); HIS.forEach(([, a, g, w]) => { if (a) dod(a, "m"); if (g) dod(g, "g"); w.forEach((n) => dod(n, "w")); });
$("cupTab").innerHTML = `<thead><tr><th>#</th><th>Użytkownik</th><th>Puchary</th><th class="n">Razem</th></tr></thead><tbody>` + Object.entries(L).sort(([, a], [, b]) => b.y - a.y || b.m - a.m || b.g - a.g || b.w - a.w).map(([n, c], i) => `<tr class="${i ? "" : "lead"}"><td>${i < 3 ? `<span class="pos p${i + 1}">${i + 1}</span>` : i + 1}</td><td style="white-space:nowrap">${av(n)}${n}</td><td><div class="shelf">${["y", "m", "g", "w"].map((t) => nar(t).repeat(c[t])).join("")}</div></td><td class="n">${c.y + c.m + c.g + c.w}</td></tr>`).join("") + "</tbody>";
const R = new Map(REKORDY.filter(Boolean).map((r) => [r.hill, r]));
$("rec").innerHTML = [["mała", "Małe"], ["średnia", "Średnie"], ["mamucia", "Mamucie"]].map(([g, n]) => `<div><p class="gh">${n}</p><ul class="rec">${HILLS.filter((h) => h.g === g).map((h) => { const r = R.get(h.id); return `<li><span class="hn">${h.name}<small>K${h.k}</small></span><span class="by">${r ? av(r.nick) + r.nick : ""}</span><span class="mm">${r ? p1(r.m) + " m" : "–"}</span></li>`; }).join("")}</ul></div>`).join("");

$("leg").innerHTML = [["y", "Narty roku", "najwięcej punktów w roku, Skocznie dnia"], ["m", "Narty miesiąca", "najwięcej punktów w miesiącu, Skocznie dnia"], ["w", "Narty tygodnia", "najwięcej punktów w tygodniu, Skocznie dnia"], ["g", "Szczyt miesiąca", "najwięcej punktów w miesiącu, Szczytowanie miesiąca"]].map(([t, b, o]) => `<li>${nar(t)}<span><b>${b}</b><br>${o}</span></li>`).join("");

// --- start, zegar, udawane przejęcia ---
mapa(); tabela(); pasek(); fakty();
// poprzedni miesiąc mapy: końcowa tabela
const STY = { osk4rr: 402318, sasax: 371540, "Unknown-X": 334906, hef: 187220, Kupcia: 131475, Kryste_Panie: 98310, Grzegorz_Braun: 84060, [JA]: 61215, James_On: 43156 };
$("tzS").innerHTML = Object.entries(STY).map(([n, p], i) => `<li style="--k:${KOL[n]}" class="${n === JA ? "ja" : ""}"><span class="m">${i + 1}</span>${av(n)}<span class="n">${n}<small>${i ? `${cal(STY.osk4rr - p)} straty` : "zdobywa szczyt stycznia"}</small></span><span class="pk"><span>${cal(p)}</span></span></li>`).join("");
function miesiac(stary) { $("tz").hidden = stary; $("tzS").hidden = !stary; $("mPop").disabled = stary; $("mNas").disabled = !stary; $("tzT").textContent = stary ? "Styczeń, koniec" : "Kto wygrywa w lutym";
  $("nagr").innerHTML = nar("g") + (stary ? "<span>Szczyt stycznia: <b>osk4rr</b></span>" : "<span>Do zdobycia <b>szczyt lutego</b> · zostało 12 dni</span>"); }
$("mPop").onclick = () => miesiac(true); $("mNas").onclick = () => miesiac(false); miesiac(false);
let bylo = ""; addEventListener("resize", () => { const q = devicePixelRatio + " " + $("tw").clientWidth; if (q !== bylo) { bylo = q; tabela(); } });
document.querySelectorAll("[data-aw]").forEach((b) => (b.onclick = () => { flagi = b.dataset.aw === "flagi"; $("map").classList.toggle("flagi", flagi); document.querySelectorAll("[data-aw]").forEach((x) => x.classList.toggle("on", x === b)); kolory(); })); $("map").classList.add("flagi", "lad-ob");
document.fonts?.load("16px Silkscreen").then(() => S.forEach((h) => pikseluj(document.querySelector(`.sk[data-id="${h.id}"] .pix`), h.kto)));
let t0 = performance.now();
setInterval(() => { const t = performance.now(), d = (t - t0) / 3.6e6; t0 = t; for (const n in PKT) PKT[n] += ile(n) * NA_H * d; for (const h of S) h.zar += NA_H * d; if (wyb && $("zar")) $("zar").textContent = cal(sk(wyb).zar);
  document.querySelectorAll("#tz li").forEach((l) => { const s = l.querySelector(".pk span"), n = cal(PKT[l.dataset.n]); if (s.textContent !== n) { s.textContent = n; s.classList.remove("hop"); void s.offsetWidth; s.classList.add("hop"); } l.querySelector(".pas3").style.width = `calc(${(PKT[l.dataset.n] % 1) * 100}% - ${(PKT[l.dataset.n] % 1) * 16}px)`; }); }, 100);
let kl = 0; requestAnimationFrame(function k(t) { if (t - kl > 60 && ruch && $("okno").hidden) { kl = t; ruch(t / 1000); if (wyb && $("rek")) rekaw($("rek"), sk(wyb), t / 1000); } requestAnimationFrame(k); });
const SCEN = [["own-22", "hef"], ["own-31", "sasax"], ["own-14", "Kupcia"], ["own-24", "osk4rr"], ["own-20", "Kryste_Panie"], ["own-35", "sasax"], ["own-26", "Unknown-X"], ["own-17", "Grzegorz_Braun"]]; let nr = 0;
function udaj() { for (let q = 0; q < SCEN.length; q++) { const [id, kto] = SCEN[nr++ % SCEN.length], h = sk(id); if (h.kto === kto || h.kto === JA) continue; przejmij(id, kto, prog(h) + 1.7); return; } }
$("pokaz").onclick = () => { zamknijKarte(); udaj(); };
if (!location.hash.includes("stop")) setInterval(() => { if ($("okno").hidden && !wyb && !document.hidden) udaj(); }, 25000);

// podgląd telefonu: ta sama makieta w ramce 390 na 844
if (location.hash.includes("ramka")) document.body.classList.add("ramka");
$("tel").onclick = () => { const d = document.createElement("div"); d.className = "telo"; d.innerHTML = `<iframe title="Telefon"></iframe><button>Zamknij telefon</button>`; d.firstChild.src = location.href.split("#")[0] + "#ramka"; d.onclick = (e) => { if (e.target !== d.firstChild) d.remove(); }; document.body.append(d); };

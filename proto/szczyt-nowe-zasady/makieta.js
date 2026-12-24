// Makieta nowych zasad punktów (docs/zasady_walka_o_skocznie.md, „Nowe zasady punktów”), na bazie proto/walka-o-skocznie.
// Stan zmyślony, zegar i przejęcia udawane. Skocznia zarabia 200 na godzinę tylko w swoich 4 godzinach; za przejęcie jest nagroda.
document.querySelectorAll("style").forEach((s) => { if (s.textContent.includes("url(BANER)")) s.textContent = s.textContent.replaceAll("url(BANER)", `url(${BANER})`); });
const JA = "Mateusz", $ = (i) => document.getElementById(i), NA_H = 200, slab = (h) => (h.g === "mamucia" ? 4 : 2), dz1 = (x) => Math.round(x * 10) / 10;
// zegar makiety: godzina wybrana na górnym pasku i dalej prawdziwe minuty
let doba = 0, baza0 = 17 * 60 + 45, start0 = performance.now(); const teraz = () => (baza0 + (performance.now() - start0) / 60000) % 1440;
// godziny zarabiania: cztery pory od 8:00, codziennie o jedną dalej (dzien: 0 dziś, 1 jutro, −1 wczoraj)
const pora = (h, dzien = 0) => (((h.pora + doba + dzien) % 4) + 4) % 4, od = (h, dzien) => 8 + 4 * pora(h, dzien), swieci = (h) => { const t = teraz() / 60; return t >= od(h) && t < od(h) + 4; };
const godziny = (h, dzien) => `od ${od(h, dzien)}:00 do ${od(h, dzien) + 4}:00`;
const zaIle = (m) => { const q = Math.max(1, Math.ceil(m)), g = Math.floor(q / 60); return `${g ? g + " h " : ""}${q % 60 || !g ? (q % 60) + " min" : ""}`.trim(); };
// co się stanie z zarabianiem: [zaświecona?, tekst na kartę, godziny na mapę]
const zakres = (h, d) => `${od(h, d)}:00–${od(h, d) + 4}:00`, zarabia = (h) => { const t = teraz(), a = od(h) * 60; return t < a ? [0, `dziś ${godziny(h)}, za ${zaIle(a - t).replaceAll(" ", " ")}`, `zarabia ${zakres(h)}`] : t < a + 240 ? [1, `${godziny(h)}, jeszcze ${zaIle(a + 240 - t)}`.replace(/(jeszcze .*)/, (x) => x.replaceAll(" ", "\u00a0")) + ``, `zarabia ${zakres(h)}`] : [0, `jutro ${godziny(h, 1)}, za ${zaIle(doStartu(h)).replaceAll(" ", " ")}`, `jutro ${zakres(h, 1)}`]; };
// zegar na mapie: świeci → odlicza sekundy do końca; nie świeci → za ile się zapali (im bliżej, tym jaśniej: z1 < 1 h, z2 < 4 h, z3 dalej)
const doStartu = (h) => { const t = teraz(), a = od(h) * 60; return t < a ? a - t : 1440 - t + od(h, 1) * 60; };
const zegar = (h) => { if (swieci(h)) { const s = Math.max(0, Math.ceil(((od(h) + 4) * 60 - teraz()) * 60)), d = (x) => String(x).padStart(2, "0"); return ["z0", `${Math.floor(s / 3600)}:${d(Math.floor(s / 60) % 60)}:${d(s % 60)}`, s / 144]; } const m = doStartu(h); return [m < 60 ? "z1" : m < 240 ? "z2" : "z3", `${m >= 240 ? Math.round(m / 60) + " h" : zaIle(m)}`, 0]; };
const PODPIS = ["start zarobku za", "zarabia jeszcze"];
const zegHTML = (h) => { const [k, t, w] = zegar(h); return `<i class="czas ${k}" style="--w:${w.toFixed(1)}%"><small>${PODPIS[+(k === "z0")]}</small> <b>${t}</b></i>`; };
// dzisiejszy zarobek z godzin: skocznie, które ma, i te, które dziś stracił (UTR)
const UTR = {}, dzisZ = (h) => { const k = teraz(), a = od(h) * 60; return (Math.max(0, Math.min(k, a + 240) - Math.max(0, k - h.godz * 60, a)) / 60) * NA_H; }, zGodzin = (n) => S.filter((h) => h.kto === n).reduce((s, h) => s + dzisZ(h), UTR[n] || 0);
const bonD = (n) => (doba ? 0 : BON[n]), dzisR = (n) => bonD(n) + Math.floor(zGodzin(n));
// zarobek z godzin od przejęcia: minuty posiadania, które wpadły w godziny skoczni
const zarobek = (h) => { let s = 0; const k = teraz(), p = k - h.godz * 60; for (let d = 0; d * 1440 > p - 1440; d--) { const a = d * 1440 + od(h, d) * 60; s += Math.max(0, Math.min(k, a + 240) - Math.max(p, a)); } return (s / 60) * NA_H; };
const KOL = { "Unknown-X": "#e5484d", sasax: "#4a90ff", osk4rr: "#f5b52e", hef: "#3fbf6f", Kupcia: "#ff8a3d", Grzegorz_Braun: "#ff6fb5", Kryste_Panie: "#a970ff", James_On: "#35c4d4", [JA]: "#f4f4f4" };
const PKT = { "Unknown-X": 37884, sasax: 34632, osk4rr: 24096, hef: 14846, Kupcia: 13118, Grzegorz_Braun: 8628, [JA]: 6522, Kryste_Panie: 6374, James_On: 3282 };
const MA = { "own-35": "Unknown-X", "own-34": "sasax", "own-33": "Unknown-X", "own-32": "sasax", "own-31": "Unknown-X", "own-30": "Unknown-X", "own-29": "sasax", "own-28": "osk4rr", "own-27": "sasax", "own-26": "osk4rr", "own-25": "osk4rr", "own-24": "Unknown-X", "own-23": "sasax", "own-22": "osk4rr", "own-21": "hef", "own-20": "Kupcia", "own-19": "Grzegorz_Braun", "own-3": "Unknown-X", "own-18": JA, "own-17": "Kryste_Panie", "own-16": "hef", "own-15": "Kupcia", "own-14": "James_On" };
const BIERNIK = { Zajęcza: "Zajęczą", Polana: "Polanę", Wrzosowa: "Wrzosową", Mroźna: "Mroźną", Słoneczna: "Słoneczną", Ćwiczebna: "Ćwiczebną", Wieczorna: "Wieczorną", Lodowa: "Lodową", Halna: "Halną", Sokola: "Sokolą", Orla: "Orlą", Jodłowa: "Jodłową", Turnia: "Turnię", Kozica: "Kozicę", Smrekowa: "Smrekową", Lawina: "Lawinę", Wichura: "Wichurę", Olbrzym: "Olbrzyma" };
const bier = (h) => BIERNIK[h.name] || h.name;
const p1 = (x) => x.toFixed(1).replace(".", ","), cal = (x) => Math.floor(x).toLocaleString("pl-PL", { useGrouping: "always" });
const av = (n) => (AVATARS[n] ? `<span class="rav" style="--k:${KOL[n]};background-image:url('${AVATARS[n]}')"></span>` : `<span class="rav" style="--k:${KOL[n]}">${n[0].toUpperCase()}</span>`);
const nar = (t) => `<svg class="cup"><use href="#${{ w: "nartyW", m: "nartyM", y: "nartyY", g: "szczyt" }[t]}"/></svg>`;
const S = HILLS.map((h, i) => ({ ...h, pora: i % 4, kto: MA[h.id], dni: (i * 7) % 5, godz: ((i * 7) % 5) * 24 + 3 + ((i * 5) % 17), baza: (h.k < 100 ? 121 : h.k < 145 ? 138 : 202) + ((i * 13) % 9) * 0.7, wiatr: 0.4 + ((i * 11) % 23) / 10, pod: i % 3 !== 0 }));
const sk = (id) => S.find((h) => h.id === id), strata = (h) => dz1((slab(h) * (h.wiek ?? h.godz)) / 24), prog = (h) => dz1(h.baza - strata(h)), ile = (n) => S.filter((h) => h.kto === n).length, ileS = (n) => S.filter((h) => h.kto === n && swieci(h)).length;
const metry = (h, p) => (Math.round((h.k + (p - (h.k < 145 ? 117 : 177)) / (h.k <= 90 ? 2 : h.k < 145 ? 1.8 : 1.2)) * 2) / 2);
const skoczni = (n) => `${n} ${n === 1 ? "skocznia" : n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20) ? "skocznie" : "skoczni"}`;
const SKOKI = { "Unknown-X": 24, sasax: 30, osk4rr: 17, hef: 11, Kupcia: 5, Grzegorz_Braun: 0, [JA]: 7, Kryste_Panie: 20, James_On: 0 };
// 30 kwadracików; miejsca liczone w całych pikselach ekranu, żeby przy każdym powiększeniu strony były równe
const kwad = (n, szer) => { const d = devicePixelRatio || 1, r = (v) => Math.max(1, Math.round(v * d)), C = Math.floor(szer * d + 0.01), G = r(2), A = Math.floor((C - 27 * G - 2 * r(11)) / 30), P = Math.floor((C - 30 * A - 27 * G) / 2), K = Math.max(2, r(3) - ((A - r(3)) % 2)), px = (v) => v / d + "px"; let x = 0, o = "";
  for (let i = 0; i < 30; i++) { if (i && i % 10 === 0) { o += `<b style="left:${px(x - G + Math.round((P - K) / 2))};top:${px((A - K) / 2)};width:${px(K)};height:${px(K)}"></b>`; x += P - G; } o += `<i class="${i < n ? "z" : ""}" style="left:${px(x)};width:${px(A)};height:${px(A)}"></i>`; x += A + G; }
  return `<span class="dz30" style="height:${px(A)}" title="${n} z 30 skoków dziś">${o}</span>`; };
// Dzisiejsze przejęcia [kto, komu, skocznia, minut temu]; z nich bierze się też „od kiedy” na karcie, więc pasek i karta mówią to samo.
const ZD = [["sasax", "hef", "own-23", 12, 125], ["Unknown-X", "osk4rr", "own-31", 34, 100], ["Kupcia", "James_On", "own-15", 71, 200], ["osk4rr", "sasax", "own-26", 128, 125], ["Kryste_Panie", JA, "own-17", 190, 100], ["hef", "Kupcia", "own-16", 245, 150]];
S.forEach((h) => { const z = ZD.find((q) => q[2] === h.id); if (z) Object.assign(h, { godz: z[3] / 60, dni: 0 }); else if (h.godz < 19) Object.assign(h, { godz: h.godz + 24, dni: 1 }); });
// nagroda za przejęcie: 100 i po 25 (DORZUT) za każdy nieudany skok od ostatniego przejęcia
const DORZUT = 25, NAG = { "own-27": 150, "own-23": 225, "own-34": 650, "own-31": 100, "own-15": 125, "own-26": 100, "own-17": 150, "own-16": 100 };
// dzisiejsze bonusy za przejęcia
const BON = { "Unknown-X": 850, sasax: 1150, osk4rr: 475, hef: 225, Kupcia: 325, Grzegorz_Braun: 0, [JA]: 100, Kryste_Panie: 250, James_On: 0 };
S.forEach((h, i) => { h.nag = NAG[h.id] || 100 + DORZUT * Math.floor(((i * 37) % 13) * Math.min(1, h.godz / 60)); }); Object.assign(S.find((h) => h.id === "own-27"), { godz: 9.2, dni: 0 });
// Tabela każdej skoczni: najlepszy skok gracza (punkty już po osłabieniu, każdy wynik traci tyle samo dziennie, więc właściciel zawsze jest pierwszy), skoki dziś i łącznie.
const GR = Object.keys(PKT), los = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, TAB = {};
S.forEach((h, i) => { TAB[h.id] = { [h.kto]: { p: prog(h), m: metry(h, h.baza), d: 0, l: 2 + Math.floor(los(i, 1) * 9) } }; let r = 0; const byl = ZD.find((q) => q[2] === h.id)?.[1];
  GR.filter((n) => n !== h.kto).sort((a, b) => (b === byl) - (a === byl) || los(i, GR.indexOf(a) + 20) - los(i, GR.indexOf(b) + 20)).slice(0, 3 + Math.floor(los(i, 2) * 5)).forEach((n, q) => { r += 0.9 + los(i, q + 40) * 5.5; const p = Math.round((prog(h) - r) * 10) / 10; TAB[h.id][n] = { p, m: metry(h, p + slab(h) * Math.floor(los(i, q + 60) * 4)), d: 0, l: 1 + Math.floor(los(i, q + 80) ** 2 * 22) }; }); });
TAB["own-23"] = { sasax: { p: 140.8, m: 133, d: 0, l: 9 }, hef: { p: 139.1, m: 132, d: 0, l: 14 }, Kupcia: { p: 136.6, m: 131.5, d: 0, l: 25 }, "Unknown-X": { p: 134.2, m: 129.5, d: 0, l: 6 }, [JA]: { p: 131.9, m: 128, d: 0, l: 4 }, Grzegorz_Braun: { p: 118.4, m: 121.5, d: 0, l: 3 } };
GR.forEach((n, g) => { const gdzie = S.filter((h) => TAB[h.id][n]), dzis = ZD.filter((q) => q[0] === n).map((q) => sk(q[2])); if (n === "Kupcia") gdzie.unshift(sk("own-23"), sk("own-23"), sk("own-23")); for (let k = 0; k < SKOKI[n]; k++) { const t = TAB[(dzis[k] || gdzie[Math.floor(los(g, Math.floor(k / 4) + 5) * gdzie.length)]).id][n]; t.d++; t.l++; } });
const tabS = (id) => Object.entries(TAB[id]).sort(([, a], [, b]) => b.p - a.p);
// kto ile razy dorzucił do nagrody od ostatniego przejęcia (nieudane skoki); suma zgadza się z nagrodą
S.forEach((h, i) => { h.wrz = {}; const kto = Object.keys(TAB[h.id]).filter((n) => n !== h.kto); for (let q = 0; q < (h.nag - 100) / DORZUT; q++) { const n = kto[Math.floor(los(i + 3, q + 7) ** 1.6 * kto.length)]; h.wrz[n] = (h.wrz[n] || 0) + 1; } for (const n in h.wrz) TAB[h.id][n].l = Math.max(TAB[h.id][n].l, h.wrz[n]); });
const nieud = (n) => `${n} ${n === 1 ? "nieudany skok" : n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20) ? "nieudane skoki" : "nieudanych skoków"}`, ileW = (h) => Object.values(h.wrz).reduce((a, b) => a + b, 0);
const skad = (h) => (ileW(h) ? `100 na start + ${nieud(ileW(h))} po ${DORZUT}` : "100 na start, nikt jeszcze nie dorzucił");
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
const stary = (h) => (strata(h) ? `<span class="st"><s>${p1(h.baza)}</s> −${p1(strata(h))}</span>` : "");
let ozdoby = true, wyb = null, M = null, tryb = "noc", proba = 0;

// stosik monet w pikselach mapy: im większa nagroda, tym wyższy
const STOS = [[2, 1, 0], [3, 2, 1], [4, 3, 2], [5, 4, 3], [6, 5, 4]], stopien = (n) => (n <= 100 ? 0 : n < 200 ? 1 : n < 300 ? 2 : n < 450 ? 3 : 4);
const kupka = (n) => { let r = ""; const w = STOS[stopien(n)], px = (x, y, s, c) => { r += `<rect x="${x}" y="${y}" width="${s}" height="1" fill="${c}"/>`; };
  [[6, 1], [0, 0], [11, 2]].forEach(([x, k]) => { for (let q = 0; q < w[[1, 0, 2][k]]; q++) { const y = 12 - q * 2 - (k === 1 ? 1 : 0); px(x, y, 6, "#8a5a0c"); px(x, y - 1, 6, q === w[[1, 0, 2][k]] - 1 ? "#fff0a0" : "#ffcf3a"); px(x + 4, y - 1, 2, "#e8a820"); } });
  return `<svg class="kup" style="aspect-ratio:${w[2] ? 17 : 12}/13" viewBox="0 0 ${w[2] ? 17 : 12} 13" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`; };
const ZEGAR = (on) => `<svg class="zeg" viewBox="0 0 13 13" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 0h5v1h2v1h1v2h1v5h-1v2h-1v1H9v1H4v-1H2v-1H1V9H0V4h1V2h1V1h2z" fill="${on ? "#ffd84d" : "#8f94b0"}"/><path d="M4 1h5v1h2v2h1v5h-1v2H9v1H4v-1H2V9H1V4h1V2h2z" fill="${on ? "#fffbe0" : "#20284e"}"/><path d="M6 3h1v3h3v1H6z" fill="${on ? "#3a2c06" : "#c3c9e6"}"/></svg>`;
// licznik punktów z godzin: gdy skocznia zarabia, biegną setne; gdy nie, stoi pełna liczba
const licz = (x, on) => cal(x) + (on ? "," + String(Math.floor((x % 1) * 100)).padStart(2, "0") : "");
// dwie linie: co dostaję za przejęcie i co potem
const linie = (h, moja) => { const [on, kiedy] = zarabia(h); return `<div class="dwie"><div>${kupka(h.nag)}<span>${moja ? "Nagroda dla tego, kto Ci ją zabierze" : "Za przejęcie od razu"}<b class="mon"><span class="px">+${h.nag}</span> pkt</b><u>${skad(h)}</u>${ileW(h) ? `<span class="kd">Dorzucili ${Object.entries(h.wrz).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, q]) => `<span>${av(n)}${n} ${q * DORZUT}</span>`).join("")}${Object.keys(h.wrz).length > 3 ? `<span>i ${Object.keys(h.wrz).length - 3} ${Object.keys(h.wrz).length === 4 ? "inny" : "innych"}</span>` : ""}</span>` : ""}</span></div><div class="${on ? "on" : ""}">${ZEGAR(on)}<span>${moja ? (on ? "Zarabia Ci" : "Zarobi Ci") : "Potem zarabia"} ${NA_H} pkt na godzinę<b>${kiedy}</b></span></div></div>`; };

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
  M = MAPA.rysuj($("c1"), $("c2"), HILLS, tryb, WYG, ozdoby, PION.matches ? "pionowy" : "szeroki"); swiatla(); ruch = MAPA.ruch($("c3"), M.gdzie, ozdoby); kolory();
  document.querySelectorAll(".sk").forEach((b) => b.remove());
  for (const h of S) { const p = M.poz[h.id], b = document.createElement("button"); b.className = "sk"; b.dataset.id = h.id;
    b.style.cssText = `left:${p.x - p.w / 2}%;top:${p.gora}%;width:${p.w}%;height:${p.dol - p.gora}%;--fy:${(p.stok - p.gora) / (p.dol - p.gora) * 100}%`; $("map").append(b); znak(h); }
}
let bylyS = ""; const swiatla = () => { bylyS = S.map((h) => +swieci(h)).join(""); M.swiatla($("c4"), (id) => swieci(sk(id))); };
function znak(h) { const b = document.querySelector(`.sk[data-id="${h.id}"]`); FAZA[h.id] ??= ((S.indexOf(h) * 0.618034) % 1) * 18; b.style.setProperty("--k", KOL[h.kto]); b.style.setProperty("--od", `-${FAZA[h.id]}s`);
  b.innerHTML = `<span class="flaga"><span class="kol">${av(h.kto)}<canvas class="pix"></canvas></span></span><span class="plus1 px">+1</span><span class="plus01 px">+0,1</span><span class="bon">${kupka(h.nag)}+${h.nag}</span><span class="naz"><span>${h.name}<small>K${h.k}</small><em>${p1(metry(h, h.baza))} m</em></span>${zegHTML(h)}</span>`; b.classList.toggle("swieci", swieci(h)); pikseluj(b.querySelector(".pix"), h.kto); b.classList.toggle("moja", h.kto === JA); b.setAttribute("aria-label", `${h.name} K${h.k}, ma ją ${h.kto}, skok na ${p1(metry(h, h.baza))} m, nagroda za przejęcie ${h.nag}, zarabia ${zarabia(h)[1]}`); return b; }
// wskazana skocznia (kliknięta albo najechana na pasku na żywo): reszta mapy ciemnieje, flaga pulsuje
function wskaz(id) { document.querySelectorAll(".sk.wyb").forEach((x) => x.classList.remove("wyb")); const s = $("snop"); s.hidden = !id; if (!id) return; const p = M.poz[id]; s.style.setProperty("--x", p.x + 2 + "%"); s.style.setProperty("--y", (p.gora + p.dol) / 2 - 1 + "%"); document.querySelector(`.sk[data-id="${id}"]`).classList.add("wyb"); }
$("map").onclick = (e) => { const b = e.target.closest(".sk"); b ? karta(b.dataset.id) : zamknijKarte(); };
function zamknijKarte() { $("kar").hidden = true; wyb = null; wskaz(null); }
function karta(id) {
  zamknijKarte(); wyb = id; const h = sk(id), b = document.querySelector(`.sk[data-id="${id}"]`), k = $("kar"), moja = h.kto === JA; wskaz(id);
  const mi = Math.max(1, Math.floor(h.godz * 60)), czas = h.godz < 1 ? `od ${mi} ${mi === 1 ? "minuty" : "minut"}` : h.godz < 24 ? `od ${gdz(Math.floor(h.godz))}` : `od ${Math.floor(h.godz / 24)} ${h.godz < 48 ? "dnia" : "dni"}${Math.floor(h.godz % 24) ? ` i ${gdz(Math.floor(h.godz % 24))}` : ""}`;
  k.style.setProperty("--k", KOL[h.kto]);
  k.innerHTML = `<button class="x" aria-label="Zamknij">✕</button><div class="gk"><h3 class="px">${h.name} <small>K${h.k}</small></h3><div class="wia" title="Wiatr ${h.pod ? "pod narty" : "w plecy"}, przez cały miesiąc taki sam"><canvas id="rek"></canvas><span><b><span class="px">${p1(h.wiatr)}</span> m/s</b>${h.pod ? "pod narty" : "w plecy"}</span></div></div>
  <div class="wl"><canvas class="pix2"></canvas><span><b>${h.kto}</b>${czas}<br><span id="zar" class="${swieci(h) ? "biegnie" : ""}">${licz(zarobek(h), swieci(h))}</span> pkt zarobku</span></div>
  <div class="li2"><div><i>Odległość</i><b><span class="px">${p1(metry(h, h.baza))}</span> m</b></div><div><i>Punkty ${stary(h)}</i><b><span class="px">${p1(prog(h))}</span> pkt</b></div></div>
  <ol class="nast" aria-label="Kolejne miejsca na tej skoczni">${tabS(id).slice(1).map(([n, t], q) => `<li class="${n === JA ? "ja" : ""}"><span>${q + 2}.</span>${av(n)}<b>${n}</b><span class="n">${p1(t.m)} m</span><span class="n">${p1(t.p)} pkt</span></li>`).join("")}</ol>
  ${linie(h, moja)}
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
  $("tz").innerHTML = kolej().map((n, i) => `<li data-n="${n}" style="--k:${KOL[n]}" class="${n === JA ? "ja" : ""} ${zm[n] > 0 ? "plus" : zm[n] < 0 ? "minus" : ""}"><span class="m">${i + 1}</span>${av(n)}${!i && ozdoby ? CZAPKA : ""}<span class="n">${n}<small>${skoczni(ile(n))}</small></span><span class="pk"><span>${cal(PKT[n])}</span><small class="${ileS(n) ? "" : "zero"}">+${ileS(n) * NA_H} na godz.</small></span><small class="bz">Dziś <b class="ra">${cal(dzisR(n))}</b> = <b class="gd${ileS(n) ? " biegnie" : ""}" title="Punkty za godziny">${licz(zGodzin(n), ileS(n))}</b> + <span title="Nagrody za przejęcia">${kupka(200)}${cal(bonD(n))}</span></small>${kwad(SKOKI[n], $("tw").clientWidth - 28 - 68)}<i class="pas3"></i></li>`).join("");
  const moje = S.filter((h) => h.kto === JA), sl = moje.slice().sort((a, b) => b.godz - a.godz)[0];
  $("tw").innerHTML = `<h2>Twoje skoki dziś <span>zostało ${30 - SKOKI[JA]} z 30</span></h2>${kwad(SKOKI[JA], $("tw").clientWidth - 28)}${sl ? `<button class="uw" data-id="${sl.id}">${bier(sl)} zabierze Ci skok za ponad ${p1(prog(sl))}&nbsp;pkt</button>` : ""}`;
  $("lista").innerHTML = S.slice().reverse().map((h) => `<li><span>${h.name}<small>K${h.k}</small></span><span class="kto">${av(h.kto)}${h.kto}</span><span>${p1(prog(h))}</span><button data-id="${h.id}">Skacz</button></li>`).join("");
}
$("tw").onclick = $("lista").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) karta(b.dataset.id); };
const filtr = (n) => { $("map").classList.toggle("filtr", !!n); document.querySelectorAll(".sk").forEach((b) => b.classList.toggle("jego", sk(b.dataset.id).kto === n)); };
$("tz").onmouseover = (e) => { const l = e.target.closest("li"); if (l) filtr(l.dataset.n); }; $("tz").onmouseleave = () => filtr(null);
const kiedy = (m) => { const t = Math.floor(teraz() - m), q = ((t % 1440) + 1440) % 1440; return (t < 0 ? "wczoraj " : "") + Math.floor(q / 60) + ":" + String(q % 60).padStart(2, "0"); };
function pasek(nowy) { $("zywo").innerHTML = ZD.map(([a, b, h, m, z], i) => `<button data-id="${h}" class="${nowy && !i ? "nowy" : ""}"><small>${kiedy(m)}</small><b>${a}</b> zabiera <b>${bier(sk(h))}</b> graczowi ${b}<em>${kupka(z)}+${z}</em></button>`).join(""); }
$("zywo").onmouseover = (e) => { const b = e.target.closest("button"); if (b && !wyb) wskaz(b.dataset.id); }; $("zywo").onmouseleave = () => { if (!wyb) wskaz(null); };
$("zywo").onclick = (e) => { const b = e.target.closest("button"); if (b) karta(b.dataset.id); };
// ciekawostki liczone z tabel skoczni, jedna naraz
const NA = { Zajęcza: "Zajęczej", Polana: "Polanie", Wrzosowa: "Wrzosowej", Mroźna: "Mroźnej", Słoneczna: "Słonecznej", Ćwiczebna: "Ćwiczebnej", Wieczorna: "Wieczornej", Lodowa: "Lodowej", Halna: "Halnej", Sokola: "Sokolej", Orla: "Orlej", Jodłowa: "Jodłowej", Grań: "Grani", Turnia: "Turni", Kozica: "Kozicy", Przełęcz: "Przełęczy", Smrekowa: "Smrekowej", Szczyt: "Szczycie", Lawina: "Lawinie", Wichura: "Wichurze", Lodowiec: "Lodowcu", Grzmot: "Grzmocie", Olbrzym: "Olbrzymie" };
let FK = [], fk = 0; const skokow = (n) => `${n} ${n === 1 ? "skok" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? "skoki" : "skoków"}`;
function fakty() {
  const w = S.flatMap((h) => tabS(h.id).map(([n, t], q) => ({ h, n, ...t, q, br: tabS(h.id)[0][1].p - t.p }))), prze = w.filter((x) => x.q);
  const up = prze.slice().sort((a, b) => b.l - a.l), bl = prze.slice().sort((a, b) => a.br - b.br)[0], naj = S.slice().sort((a, b) => b.godz - a.godz)[0], ile2 = S.map((h) => [h, tabS(h.id).reduce((s, [, t]) => s + t.d, 0)]).sort((a, b) => b[1] - a[1])[0], raz = w.find((x) => !x.q && x.l <= 3);
  FK = [[up[0].h, `<b>${up[0].n}</b>: ${skokow(up[0].l)} na ${NA[up[0].h.name]} i dopiero ${up[0].q + 1}. miejsce`], [bl.h, `<b>${bl.n}</b> traci na ${NA[bl.h.name]} tylko ${p1(bl.br)} pkt do 1. miejsca`], [naj, `<b>${naj.kto}</b> ma ${bier(naj)} od ${Math.floor(naj.godz / 24)} dni i nikt nie daje rady`], [ile2[0], `Najwięcej skoków dziś jest na ${NA[ile2[0].name]}: ${ile2[1]}`], [up[1].h, `<b>${up[1].n}</b> ma ${skokow(up[1].l)} na ${NA[up[1].h.name]} i ${up[1].q + 1}. miejsce`]];
  const bog = S.slice().sort((a, b) => b.nag - a.nag)[0]; FK.unshift([bog, `Na ${NA[bog.name]} czeka już <b>${bog.nag} punktów</b> nagrody`]);
  if (raz) FK.push([raz.h, `<b>${raz.n}</b> ma ${bier(raz.h)} po zaledwie ${raz.l === 1 ? "jednym skoku" : raz.l + " skokach"}`]); fakt();
}
const fakt = () => { const [h, t] = FK[fk % FK.length]; $("cie").innerHTML = `<button data-id="${h.id}">${t}</button>`; };
$("cie").onmouseover = () => { if (!wyb) wskaz($("cie").firstChild.dataset.id); }; $("cie").onmouseleave = () => { if (!wyb) wskaz(null); }; $("cie").onclick = (e) => { const b = e.target.closest("button"); if (b) karta(b.dataset.id); };
setInterval(() => { if (!$("cie").matches(":hover")) { fk++; fakt(); } }, 7000);
function przejmij(id, kto, wynik) {
  const h = sk(id), byl = h.kto; if (byl !== kto) { UTR[byl] = (UTR[byl] || 0) + dzisZ(h); h.wrz = {}; } SKOKI[kto] = Math.min(30, kto === JA ? SKOKI[JA] : SKOKI[kto] + 1); Object.assign(h, { kto, dni: 0, baza: wynik, wiek: 0, godz: byl === kto ? h.godz : 0 }, byl === kto ? {} : { godz: 0 });
  if (kto !== JA) wpisz(id, kto, wynik, metry(h, wynik)); fakty();
  if (byl !== kto) { ZD.unshift([kto, byl, id, 0, h.nag]); PKT[kto] += h.nag; BON[kto] += h.nag; h.nag = 100; ZD.length = 6; pasek(true); }
  if (byl !== kto) FAZA[id] = 0; kolory(); znak(h); const zm = byl === kto ? {} : { [kto]: 1, [byl]: -1 }; blysk(id, zm); return zm;
}
// nieudany skok: do nagrody wpada 25, wpis „Dorzucili”, monety spadają na stosik na mapie
const czekaM = {}, WR = ["own-23", "own-27", "own-34", "own-21", "own-24", "own-22"].map((id, i) => [Object.keys(sk(id).wrz)[0], id, sk(id).nag, [2, 6, 9, 17, 25, 38][i]]).filter((q) => q[0]);
function pasekW(nowy) { $("pula").innerHTML = WR.map(([n, id, s, m], i) => `<button data-id="${id}" class="${nowy && !i ? "nowy" : ""}"><small>${kiedy(m)}</small>${av(n)}<b>${n}</b> <em>+${DORZUT}</em> na ${NA[sk(id).name]}<small class="jest">już ${s}</small></button>`).join(""); }
function dorzuc(h, n) { h.nag += DORZUT; h.wrz[n] = (h.wrz[n] || 0) + 1; WR.unshift([n, h.id, h.nag, 0]); WR.length = Math.min(WR.length, 8); pasekW(true); if (wyb === h.id) document.querySelector("#kar .dwie").outerHTML = linie(h, h.kto === JA); }
function wpada(id, n, ile = DORZUT) { const h = sk(id), b = document.querySelector(`.sk[data-id="${id}"]`), s = b.querySelector(".bon"); b.querySelector(".wpad")?.remove(); b.insertAdjacentHTML("beforeend", `<span class="wpad"><i></i><i></i><i></i><b>${av(n)}+${ile}</b></span>`);
  setTimeout(() => { s.innerHTML = kupka(h.nag) + "+" + h.nag; s.classList.remove("rosnie"); void s.offsetWidth; s.classList.add("rosnie"); }, 650); setTimeout(() => b.querySelector(".wpad")?.remove(), 3600); }
let nrN = 0; function udajNieudany() { for (let q = 0; q < 40; q++) { nrN++; const h = S[Math.floor(los(nrN, 71) * S.length)], g = Object.keys(TAB[h.id]).filter((n) => n !== h.kto && n !== JA && SKOKI[n] < 30); if (!g.length) continue; const n = g[Math.floor(los(nrN, 72) * g.length)]; SKOKI[n]++; const p = dz1(prog(h) - 0.4 - los(nrN, 73) * 6); wpisz(h.id, n, p, metry(h, p)); dorzuc(h, n); wpada(h.id, n); tabela(); return h.id; } }
const blysk = (id, zm) => { const b = document.querySelector(`.sk[data-id="${id}"]`); b.classList.remove("zmiana"); void b.offsetWidth; b.classList.add("zmiana"); tabela(zm); };

// --- skok w oknie gry: udawane wyniki wobec tego, co jest do pobicia; druga próba zdobywa skocznię, potem można skakać dalej ---
const ROZN = [-1.8, 2.4, -3.3, -0.6, -7.2, 0.9, -4.1, -2.2, -11.5, -1.3];
let czeka = 0, zdobyte = null; // zdobyte: co ma błysnąć na mapie po powrocie
function skok(id) {
  const h = sk(id), cel = prog(h), moja = h.kto === JA; if (SKOKI[JA] >= 30) return; SKOKI[JA]++; const w = Math.round((cel + ROZN[proba++ % ROZN.length]) * 10) / 10, ok = w > cel, g = $("gra");
  zamknijKarte(); $("okno").hidden = false; clearTimeout(czeka);
  g.innerHTML = `<div class="lot"><span class="nz px">${h.name} K${h.k}</span><div class="pd px"><span>${JA}</span><span>tu leci prawdziwy skok</span><span>skok ${SKOKI[JA]} z 30</span></div></div>`;
  czeka = setTimeout(() => {
    const m = metry(h, w), kto0 = h.kto, bylo = h.baza, nag0 = h.nag, skad0 = skad(h); if (!ok && !moja) { dorzuc(h, JA); czekaM[id] = (czekaM[id] || 0) + DORZUT; } wpisz(id, JA, w, m);
    const wyc = tabS(id).map(([n, t], q) => `<tr class="${n === JA ? "ja" : ""}"><td>${q + 1}.</td><td>${av(n)}${n}</td><td class="n">${p1(t.m)}<span class="dl"> m</span></td><td class="n">${p1(t.p)}</td><td class="n">${t.d}</td><td class="n">${t.l}</td></tr>`).join("");
    g.firstChild.classList.add("po"); g.querySelector(".pd").children[1].textContent = "";
    const kon = SKOKI[JA] >= 30, jesz = kon ? "" : `<button class="px ${ok ? "" : "gl"}" data-jesz="${id}">Jeszcze raz<small>skok ${SKOKI[JA] + 1} z 30</small></button>`;
    g.firstChild.insertAdjacentHTML("beforeend", `<div class="wyn px ${ok ? "ok" : ""}"><h5>${ok ? (moja ? "Wynik poprawiony!" : "Skocznia jest Twoja!") : `Zabrakło ${p1(cel - w)} punktu`}</h5><div class="dw"><span>Twój skok<b>${p1(w)} <small>pkt</small></b><u>${p1(m)} m</u></span><span>${moja ? "Twój najlepszy" : "Do pobicia"} ${stary(h)}<b>${p1(cel)} <small>pkt</small></b><u>${p1(metry(h, bylo))} m${moja ? "" : ` · ${kto0}`}</u></span></div>${moja ? "" : ok ? `<div class="nagw zdob">${kupka(nag0)}<span><b>+${nag0}</b> za przejęcie<small>${skad0}</small></span></div><p class="ptm">${ZEGAR(swieci(h))}<span>${swieci(h) ? `Zarabia Ci ${NA_H} na godzinę, dziś do ${od(h) + 4}:00` : `Zarobi Ci ${NA_H} na godzinę, ${zarabia(h)[1]}`}</span></p>` : `<div class="nagw dorz"><span class="stos">${kupka(h.nag)}<i></i><i></i><i></i></span><span>Dorzucasz <b>+${DORZUT}</b> do nagrody<small>Za przejęcie ${h.name} daje teraz&nbsp; <b id="lnag">${nag0}</b></small></span></div>`}<table><thead><tr><th>#</th><th>Gracz</th><th class="n"><span class="dl">Odległość</span><span class="kr">Metry</span></th><th class="n">Punkty</th><th class="n"><span class="dl">Skoki dziś</span><span class="kr">Dziś</span></th><th class="n"><span class="dl">Łącznie</span><span class="kr">Razem</span></th></tr></thead><tbody>${wyc}</tbody></table><div class="pr">${jesz}<button class="px ${ok || kon ? "gl" : ""}" data-wroc>Wróć na mapę${kon ? "<small>30 z 30 skoków</small>" : ""}</button></div></div>`);
    if (ok && !moja) monety(g.querySelector(".wyn"), nag0); else { znak(h); if (!moja) setTimeout(() => { const l = $("lnag"); if (l) { l.textContent = h.nag; l.classList.add("hopn"); } }, 900); } tabela(); if (ok) zdobyte = [id, { ...zdobyte?.[1], ...przejmij(id, JA, w) }];
  }, 1500);
}
// monety wysypują się po przejęciu: im większa nagroda, tym więcej
function monety(w, n) { const d = document.createElement("div"); d.className = "syp"; d.innerHTML = Array.from({ length: Math.min(60, Math.round(n / 5)) }, (_, i) => `<i style="left:${los(i, 3) * 100}%;animation-delay:${(los(i, 4) * 0.7).toFixed(2)}s;--o:${Math.round(los(i, 5) * 60 - 30)}px"></i>`).join(""); w.parentElement.append(d); setTimeout(() => d.remove(), 2600); }
const zamknij = () => { clearTimeout(czeka); $("okno").hidden = true; for (const id in czekaM) { if (sk(id).kto !== JA) wpada(id, JA, czekaM[id]); delete czekaM[id]; } if (zdobyte) { blysk(...zdobyte); zdobyte = null; } };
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
mapa(); tabela(); pasek(); pasekW(); fakty();
// poprzedni miesiąc mapy: końcowa tabela
const STY = { osk4rr: 80463, sasax: 74308, "Unknown-X": 66981, hef: 37444, Kupcia: 26295, Kryste_Panie: 19662, Grzegorz_Braun: 16812, [JA]: 12243, James_On: 8631 };
$("tzS").innerHTML = Object.entries(STY).map(([n, p], i) => `<li style="--k:${KOL[n]}" class="${n === JA ? "ja" : ""}"><span class="m">${i + 1}</span>${av(n)}<span class="n">${n}<small>${i ? `${cal(STY.osk4rr - p)} straty` : "zdobywa szczyt stycznia"}</small></span><span class="pk"><span>${cal(p)}</span></span></li>`).join("");
function miesiac(stary) { $("tz").hidden = stary; $("tzS").hidden = !stary; $("mPop").disabled = stary; $("mNas").disabled = !stary; $("tzT").textContent = stary ? "Styczeń, koniec" : "Kto wygrywa w lutym";
  $("nagr").innerHTML = nar("g") + (stary ? "<span>Szczyt stycznia: <b>osk4rr</b></span>" : "<span>Do zdobycia <b>szczyt lutego</b> · zostało 12 dni</span>"); }
$("mPop").onclick = () => miesiac(true); $("mNas").onclick = () => miesiac(false); miesiac(false);
let bylo = ""; addEventListener("resize", () => { const q = devicePixelRatio + " " + $("tw").clientWidth; if (q !== bylo) { bylo = q; tabela(); } });
$("map").classList.add("flagi", "lad-ob");
document.fonts?.load("16px Silkscreen").then(() => S.forEach((h) => pikseluj(document.querySelector(`.sk[data-id="${h.id}"] .pix`), h.kto)));
let t0 = performance.now();
setInterval(() => { const t = performance.now(), d = (t - t0) / 3.6e6; t0 = t; for (const n in PKT) PKT[n] += ileS(n) * NA_H * d; for (const h of S) { h.godz += d; if (h.wiek != null) h.wiek += d; } document.querySelectorAll("#tz li").forEach((l) => { const n = l.dataset.n, x = l.querySelector(".gd"), v = licz(zGodzin(n), ileS(n)); if (x.textContent !== v) { x.textContent = v; l.querySelector(".ra").textContent = cal(dzisR(n)); } }); S.forEach((h) => { const x = document.querySelector(`.sk[data-id="${h.id}"] .czas`), [k, t, w] = zegar(h), y = x && x.querySelector("b"); if (y && y.textContent !== t) { if (!x.classList.contains(k)) { x.outerHTML = zegHTML(h); return; } y.textContent = t; x.style.setProperty("--w", w.toFixed(1) + "%"); } }); if (wyb && $("zar")) $("zar").textContent = licz(zarobek(sk(wyb)), swieci(sk(wyb))); if (S.map((h) => +swieci(h)).join("") !== bylyS) odswiez();
  document.querySelectorAll("#tz li").forEach((l) => { const s = l.querySelector(".pk span"), n = cal(PKT[l.dataset.n]); if (s.textContent !== n) { s.textContent = n; s.classList.remove("hop"); void s.offsetWidth; s.classList.add("hop"); } l.querySelector(".pas3").style.width = `calc(${(PKT[l.dataset.n] % 1) * 100}% - ${(PKT[l.dataset.n] % 1) * 16}px)`; }); }, 100);
let kl = 0; requestAnimationFrame(function k(t) { if (t - kl > 60 && ruch && $("okno").hidden) { kl = t; ruch(t / 1000); if (wyb && $("rek")) rekaw($("rek"), sk(wyb), t / 1000); } requestAnimationFrame(k); });
const SCEN = [["own-22", "hef"], ["own-31", "sasax"], ["own-14", "Kupcia"], ["own-24", "osk4rr"], ["own-20", "Kryste_Panie"], ["own-35", "sasax"], ["own-26", "Unknown-X"], ["own-17", "Grzegorz_Braun"]]; let nr = 0;
function udaj() { for (let q = 0; q < SCEN.length; q++) { const [id, kto] = SCEN[nr++ % SCEN.length], h = sk(id); if (h.kto === kto || h.kto === JA) continue; przejmij(id, kto, prog(h) + 1.7); return; } }
// zasady pod mapą i zmiana godziny w makiecie
const odswiez = () => { swiatla(); S.forEach(znak); tabela(); pasek(); pasekW(); };
$("zas").innerHTML = [[kupka(130), "<b>Przejmij skocznię, dostaniesz nagrodę</b> od razu, co najmniej 100 punktów."], [kupka(300), `<b>Każdy nieudany skok</b> dorzuca do nagrody ${DORZUT} punktów.`], [`<canvas class="obr" id="obr" width="39" height="30"></canvas>`, `<b>Oświetlona skocznia</b> zarabia właścicielowi ${NA_H} punktów na godzinę. Każda świeci 4 godziny dziennie, codziennie o innej porze. W nocy nie świeci żadna.`], ['<svg class="lam" viewBox="0 0 13 13" shape-rendering="crispEdges"><path d="M5 1h3v6h3v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7h3z" fill="#ff8b7a"/></svg>', "<b>Wynik do pobicia powoli słabnie</b>, więc każdą skocznię da się odebrać."]].map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join("");
{ const g = $("obr").getContext("2d"), put = (x, y, c) => { g.fillStyle = `rgb(${c.map(Math.round)})`; g.fillRect(x, y, 1, 1); }, b = MAPA.skocznia(put, 19, 26, 34, WYG["own-27"], true, () => 28);
  for (const [x, y] of b.lampy) { for (const [r, a] of [[7, 0.12], [5, 0.2], [3, 0.35]]) { g.fillStyle = `rgba(255,222,120,${a})`; for (let q = -r; q <= r; q++) { const w = Math.floor(Math.sqrt(r * r - q * q)); g.fillRect(x - w, y - 6 + q, 2 * w + 1, 1); } } g.fillStyle = "#fffff0"; g.fillRect(x - 1, y - 7, 3, 1); } }
document.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { baza0 = +b.dataset.g % 1440; doba = +b.dataset.g >= 1440 ? 1 : 0; start0 = performance.now(); document.querySelectorAll("[data-g]").forEach((x) => x.classList.toggle("on", x === b)); const w = wyb; odswiez(); if (w) karta(w); }));
$("pula").onclick = (e) => { const b = e.target.closest("button"); if (b) karta(b.dataset.id); }; $("pula").onmouseover = (e) => { const b = e.target.closest("button"); if (b && !wyb) wskaz(b.dataset.id); }; $("pula").onmouseleave = () => { if (!wyb) wskaz(null); };
$("nieud").onclick = () => { zamknijKarte(); udajNieudany(); };
$("pokaz").onclick = () => { zamknijKarte(); udaj(); };
if (!location.hash.includes("stop")) setInterval(() => { if ($("okno").hidden && !wyb && !document.hidden) udaj(); }, 25000), setInterval(() => { if ($("okno").hidden && !document.hidden) udajNieudany(); }, 8000);

// podgląd telefonu: ta sama makieta w ramce 390 na 844
if (location.hash.includes("ramka")) document.body.classList.add("ramka");
$("tel").onclick = () => { const d = document.createElement("div"); d.className = "telo"; d.innerHTML = `<iframe title="Telefon"></iframe><button>Zamknij telefon</button>`; d.firstChild.src = location.href.split("#")[0] + "#ramka"; d.onclick = (e) => { if (e.target !== d.firstChild) d.remove(); }; document.body.append(d); };

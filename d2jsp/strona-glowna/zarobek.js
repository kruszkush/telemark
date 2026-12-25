// Zarabianie skoczni „Szczytowania tygodnia” jako czyste funkcje (bez strony, bazy i zegara): zegar skoczni, biegnące liczniki,
// stosik monet i rozpiska nagrody. Używa ich szczyt.js; test: scripts/zarobek.test.mjs. Wzór wyglądu: proto/szczyt-nowe-zasady/makieta.js.
// `odc`: odcinki świecenia skoczni z serwera [{ od, do, naGodzine }] na dziś, jutro i pojutrze, chwile w sekundach.
// Strona nie zna pór ani wspólnej stawki: wszystko wynika z odcinków.
const ZAROBEK = (function () {
  const odmiana = (n, a, b, c) => `${n} ${n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? b : c}`;
  const teraz = (odc, t) => odc.find((o) => o.od <= t && t < o.do) || null;
  const nastepny = (odc, t) => odc.find((o) => o.od > t) || null;
  const tempo = (odc, t) => (teraz(odc, t) || { naGodzine: 0 }).naGodzine;
  // punkty zarobione między chwilami a i b
  const przyrost = (odc, a, b) => odc.reduce((s, o) => s + (Math.max(0, Math.min(b, o.do) - Math.max(a, o.od)) * o.naGodzine) / 3600, 0);
  const zaIle = (sek) => { const q = Math.max(1, Math.ceil(sek / 60)), g = Math.floor(q / 60); return `${g ? g + " h " : ""}${q % 60 || !g ? (q % 60) + " min" : ""}`.trim(); };

  // Zegar pod skocznią: świeci (z0) → sekundy do końca, `w` to procent pozostałego czasu; nie świeci → za ile się zapali
  // (z1 do godziny, z2 do 4 godzin, z3 dalej); k4: w tym tygodniu już nie zarabia.
  function zegar(odc, t) {
    const o = teraz(odc, t), n = nastepny(odc, t), dd = (x) => String(x).padStart(2, "0");
    if (o) { const s = Math.max(0, Math.ceil(o.do - t)); return { k: "z0", podpis: "zarabia jeszcze", tekst: `${Math.floor(s / 3600)}:${dd(Math.floor(s / 60) % 60)}:${dd(s % 60)}`, w: (s / (o.do - o.od)) * 100 }; }
    if (!n) return { k: "z4", podpis: "już nie zarabia", tekst: "", w: 0 };
    const m = (n.od - t) / 60;
    return { k: m < 60 ? "z1" : m < 240 ? "z2" : "z3", podpis: "start zarobku za", tekst: m >= 240 ? Math.round(m / 60) + " h" : zaIle(n.od - t), w: 0 };
  }
  // Czas polski: [dzień RRRR-MM-DD, godzina bez zera na początku]
  const WAW = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw", dateStyle: "short", timeStyle: "short" });
  const waw = (t) => { const [d, g] = WAW.format(new Date(t * 1000)).split(" "); return [d, g.replace(/^0/, "")]; };
  // Godziny na kartę: „dziś od 16:00 do 20:00, za 2 h 5 min”, a gdy świeci: „od 16:00 do 20:00, jeszcze 1 h 3 min”.
  function godziny(odc, t) {
    const o = teraz(odc, t), n = o || nastepny(odc, t);
    if (!n) return "w tym tygodniu już nie zarabia";
    const nbsp = (s) => s.replaceAll(" ", "\u00a0"), kon = waw(n.do)[1], zakres = `od ${waw(n.od)[1]} do ${kon === "0:00" ? "24:00" : kon}`;
    if (o) return `${zakres}, ${nbsp("jeszcze " + zaIle(o.do - t))}`;
    const d = waw(n.od)[0], dzien = d === waw(t)[0] ? "dziś" : d === waw(t + 86400)[0] ? "jutro" : "pojutrze";
    return `${dzien} ${zakres}, ${nbsp("za " + zaIle(n.od - t))}`;
  }

  // Licznik punktów: gdy skocznia zarabia, biegną setne; gdy nie, stoi pełna liczba.
  const cal = (x) => Math.floor(x + 1e-9).toLocaleString("pl-PL", { useGrouping: "always" });
  const licz = (x, biegnie) => cal(x) + (biegnie ? "," + String(Math.floor(((x + 1e-9) % 1) * 100)).padStart(2, "0") : "");

  // stosik monet w pikselach mapy: im większa nagroda, tym wyższy
  const STOS = [[2, 1, 0], [3, 2, 1], [4, 3, 2], [5, 4, 3], [6, 5, 4]], stopien = (n) => (n <= 100 ? 0 : n < 200 ? 1 : n < 300 ? 2 : n < 450 ? 3 : 4);
  function kupka(n) {
    let r = "";
    const w = STOS[stopien(n)], px = (x, y, s, c) => { r += `<rect x="${x}" y="${y}" width="${s}" height="1" fill="${c}"/>`; };
    [[6, 1], [0, 0], [11, 2]].forEach(([x, k]) => { const ile = w[[1, 0, 2][k]]; for (let q = 0; q < ile; q++) { const y = 12 - q * 2 - (k === 1 ? 1 : 0); px(x, y, 6, "#8a5a0c"); px(x, y - 1, 6, q === ile - 1 ? "#fff0a0" : "#ffcf3a"); px(x + 4, y - 1, 2, "#e8a820"); } });
    return `<svg class="kup" style="aspect-ratio:${w[2] ? 17 : 12}/13" viewBox="0 0 ${w[2] ? 17 : 12} 13" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }
  // duża nagroda na mapie (Mateusz 25.12.2026, wersja A z proto/nagrody-pulapy): ponad 300 skrzynia, ponad 500 wielka skrzynia z iskrami
  const FARBY = { k: "#2b1606", b: "#7a3f14", l: "#b3692a", y: "#ffcf3a", w: "#fff6c0", g: "#d99a1c" };
  const SKRZYNIA = ["...kkkkkkkkkkkk...", "..klllllgglllllk..", ".kbbbbbbggbbbbbbk.", ".kbkkkkkkkkkkkkbk.", ".kk..wy.wyy.w..kk.", "..kwyygyyywyygyk..", ".kyygwyygyygwyyyk.", ".kkkkkkkkkkkkkkkk.", ".kllllllggllllllk.", ".kbbbbbgwwgbbbbbk.", ".kllllllggllllllk.", ".kbbbbbbbbbbbbbbk.", ".kkkkkkkkkkkkkkkk."];
  const WIELKA = ["....kkkkkkkkkkkkkk....", "...klllllgggglllllk...", "..kbbbbbbggggbbbbbbk..", "..kbkkkkkkkkkkkkkkbk..", "..kk...wyy.wy..w..kk..", "...k.wyygywyygwyy.k...", "..kwyygyyyygyyyygyyk..", ".kyygywyygwyyygwyygyk.", ".kkkkkkkkkkkkkkkkkkkk.", ".klllllllgggglllllllk.", "ykbbbbbbbgwwgbbbbbbbkw", "gklllllllgggglllllllky", "ykbbbbbbbbbbbbbbbbbbkg", "gkkkkkkkkkkkkkkkkkkkky"];
  const obraz = (l) => `<svg class="kup" style="aspect-ratio:${l[0].length}/${l.length}" viewBox="0 0 ${l[0].length} ${l.length}" shape-rendering="crispEdges" aria-hidden="true">${l.flatMap((r, y) => [...r].map((c, x) => (FARBY[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${FARBY[c]}"/>` : ""))).join("")}</svg>`;
  const ISKRA = '<i class="isk"><svg viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z" fill="#fffbe0"/></svg></i>';
  // znak nagrody przy skoczni: `k` to klasa wielkości („”, d1, d2), `html` obrazek z liczbą
  const nagroda = (n) => (n > 500 ? { k: "d2", html: `${obraz(WIELKA)}+${n}${ISKRA.repeat(3)}` } : n > 300 ? { k: "d1", html: `${obraz(SKRZYNIA)}+${n}` } : { k: "", html: `${kupka(n)}+${n}` });
  const obrazZegara = (on) => `<svg class="zeg" viewBox="0 0 13 13" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 0h5v1h2v1h1v2h1v5h-1v2h-1v1H9v1H4v-1H2v-1H1V9H0V4h1V2h1V1h2z" fill="${on ? "#ffd84d" : "#8f94b0"}"/><path d="M4 1h5v1h2v2h1v5h-1v2H9v1H4v-1H2V9H1V4h1V2h2z" fill="${on ? "#fffbe0" : "#20284e"}"/><path d="M6 3h1v3h3v1H6z" fill="${on ? "#3a2c06" : "#c3c9e6"}"/></svg>`;

  // Skąd nagroda: „100 na start + 5 nieudanych skoków po 25”; po zmianie stawki skoki mają różne kwoty, więc bez „po”.
  const nieudane = (n) => odmiana(n, "nieudany skok", "nieudane skoki", "nieudanych skoków");
  function skad(pula) {
    const n = pula.kto.reduce((s, k) => s + k.n, 0), ile = pula.ile - pula.start;
    if (!n) return `${pula.start} na start, nikt jeszcze nie dorzucił`;
    const rowne = pula.kto.every((k) => k.pkt * n === ile * k.n);
    return `${pula.start} na start + ${nieudane(n)} ${rowne ? "po " + ile / n : `za ${ile}`}`;
  }
  return { odmiana, teraz, nastepny, tempo, przyrost, zaIle, zegar, waw, godziny, cal, licz, kupka, nagroda, obrazZegara, skad };
})();
if (typeof module !== "undefined") module.exports = ZAROBEK;

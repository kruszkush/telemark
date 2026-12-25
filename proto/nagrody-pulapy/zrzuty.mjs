// Szkic: jak wyróżnić skocznie z nagrodą ponad 300 i ponad 500. Trzy wersje na prawdziwej mapie z przykładowym stanem.
// Użycie: python3 scripts/d2jsp-strona.py /tmp/x.html test 99.9 x && node proto/nagrody-pulapy/zrzuty.mjs /tmp/x.html <folder>
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import * as Z from "../../../lotnik/serwer/telemark-mapa-zasady.js";
const HTML = readFileSync(process.argv[2], "utf8"), OUT = resolve(process.argv[3]); mkdirSync(OUT, { recursive: true });
const HILLS = JSON.parse(/const HILLS = (\[.*?\]);/s.exec(HTML)[1]), chw = (d, h) => Z.polnoc(d) + h * 3600, t = chw("2027-01-12", 17.75);
const GR = ["mała", "średnia", "mamucia"].map((g) => ({ ids: HILLS.filter((h) => h.g === g).map((h) => h.id) })), ZAS = { ...Z.zasadySezonu("m2027-01", GR, chw("2026-12-24", 20)), do: Z.polnoc("2027-01-18") };
const N = ["Unknown-X", "sasax", "osk4rr", "hef", "Kupcia"], ILE = [100, 125, 150, 200, 275];
const DUZE = { Smrekowa: 325, Grzmot: 650, Orla: 400, Lodowa: 525, Mroźna: 350 };
const kto = (i) => ({ uid: "u" + i, nick: N[i] });
const stan = { start: true, key: "w2027-02", wersja: 0, nr: 1, czas: t, day: "2027-01-12", zamkniety: false, poprzedni: null, zywo: [], dorzuty: [],
  sezon: { od: ZAS.od, do: ZAS.do, naGodzine: 100, start: 100, dorzut: 25, limit: 30, proba: false },
  skocznie: HILLS.map((h, i) => ({ id: h.id, wiatr: 2, tab: [], swieci: Z.odcinki(ZAS, h.id, "2027-01-12"), pula: { ile: DUZE[h.name] ?? ILE[i % 5], start: 100, kto: [] }, wl: { ...kto(i % 5), p: 120, p0: 120, m: h.k + 6, od: t - 9e4, zar: 300 } })),
  gracze: N.map((_, i) => ({ ...kto(i), kolor: i, pkt: 3000 - i * 300, nag: 0, dzisZar: 0, dzisNag: 0, ile: 4, dzis: 9 })) };
const KOL = { k: "#2b1606", b: "#7a3f14", l: "#b3692a", m: "#8f97b8", y: "#ffcf3a", w: "#fff6c0", g: "#d99a1c", s: "#a88450", t: "#d8b67c", r: "#c8322b" };
const obraz = (l, k) => `<svg class="kup" style="height:${l.length * 2}px;aspect-ratio:${l[0].length}/${l.length}" viewBox="0 0 ${l[0].length} ${l.length}" shape-rendering="crispEdges">${l.flatMap((r, y) => [...r].map((c, x) => (KOL[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${KOL[c]}"/>` : ""))).join("")}</svg>`;
const WOREK = ["......kk........", ".....kttk.......", "......rr........", ".....kttk.......", "....ksttsk......", "...ksttttsk.....", "..ksttyyttsk....", "..kstywwyttk....", "..kstyyyyttk.wy.", "..ksttyyttsk.yg.", "...ksttttskwyygy", "....kkkkkk.ygygg"];
const SKRZ = ["...kkkkkkkkkkkk...", "..klllllgglllllk..", ".kbbbbbbggbbbbbbk.", ".kbkkkkkkkkkkkkbk.", ".kk..wy.wyy.w..kk.", "..kwyygyyywyygyk..", ".kyygwyygyygwyyyk.", ".kkkkkkkkkkkkkkkk.", ".kllllllggllllllk.", ".kbbbbbgwwgbbbbbk.", ".kllllllggllllllk.", ".kbbbbbbbbbbbbbbk.", ".kkkkkkkkkkkkkkkk."];
const PELNA = ["....kkkkkkkkkkkkkk....", "...klllllgggglllllk...", "..kbbbbbbggggbbbbbbk..", "..kbkkkkkkkkkkkkkkbk..", "..kk...wyy.wy..w..kk..", "...k.wyygywyygwyy.k...", "..kwyygyyyygyyyygyyk..", ".kyygywyygwyyygwyygyk.", ".kkkkkkkkkkkkkkkkkkkk.", ".klllllllgggglllllllk.", "ykbbbbbbbgwwgbbbbbbbkw", "gklllllllgggglllllllky", "ykbbbbbbbbbbbbbbbbbbkg", "gkkkkkkkkkkkkkkkkkkkky"];
const ISKRA = '<svg viewBox="0 0 7 7" shape-rendering="crispEdges"><path d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z" fill="#fffbe0"/></svg>';
const CSS = `.isk{position:absolute;width:11px;height:11px;animation:isk 1.6s infinite}.isk svg{display:block}@keyframes isk{0%,100%{opacity:.35;transform:scale(.6)}40%{opacity:1;transform:scale(1.15)}}
#szczyt .sk .bon.d1,#szczyt .sk .bon.d2{z-index:5}#szczyt .sk .bon.d1{font-size:15px}#szczyt .sk .bon.d2{font-size:19px;color:#fff0a0}
#szczyt .sk .bon.tab1 span,#szczyt .sk .bon.tab2 span{background:#ffd84d;color:#1c1604;text-shadow:none;padding:1px 5px;border-radius:3px;box-shadow:0 0 0 1px #1c1604}#szczyt .sk .bon.tab2 span{background:#ff5a36;color:#fff;font-size:18px}`;
const WERSJE = { dzis: null,
  A: (n) => (n > 500 ? [obraz(PELNA), "d2", 3] : [obraz(SKRZ), "d1", 0]),
  B: (n) => (n > 500 ? [obraz(SKRZ), "d2", 2] : [obraz(WOREK), "d1", 0]),
  C: (n) => (n > 500 ? [null, "d2 tab2", 4] : [null, "d1 tab1", 2]) };
const b = await chromium.launch({ executablePath: "/opt/brave.com/brave/brave", headless: true });
for (const [n, f] of Object.entries(WERSJE)) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1300 } });
  p.on("pageerror", (e) => console.log(n, "BŁĄD", e.message));
  await p.route("**/*", (r) => { const u = r.request().url(); if (u.endsWith("/tm/mapa")) return r.fulfill({ status: 200, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, contentType: "application/json", body: JSON.stringify(stan) }); return u === "http://localhost:8821/" ? r.fulfill({ contentType: "text/html", body: HTML }) : r.abort(); });
  await p.goto("http://localhost:8821/", { waitUntil: "domcontentloaded" }); await p.waitForSelector("#szczyt .bon"); await p.waitForTimeout(700);
  if (f) {
    const lista = await p.$$eval("#szczyt .bon", (l) => l.map((x) => Number(x.textContent.slice(1))));
    await p.addStyleTag({ content: CSS });
    await p.evaluate(([zm, iskra]) => document.querySelectorAll("#szczyt .bon").forEach((x, i) => { const z = zm[i]; if (!z) return; const ile = x.textContent; x.className = "bon " + z[1]; if (z[0]) x.querySelector("svg").outerHTML = z[0]; const tx = [...x.childNodes].find((q) => q.nodeType === 3); tx.remove(); x.insertAdjacentHTML("beforeend", `<span>${ile}</span>` + [[-6, 14], [26, 22], [12, 30], [38, 6]].slice(0, z[2]).map(([a, c], q) => `<i class="isk" style="left:${a}px;bottom:${c}px;animation-delay:-${0.6 + q * 0.1}s">${iskra}</i>`).join("")); }), [lista.map((q) => (q > 300 ? f(q) : null)), ISKRA]);
    await p.waitForTimeout(300);
  }
  await p.screenshot({ path: join(OUT, n + ".png"), clip: { x: 316, y: 500, width: 800, height: 450 } });
  await p.close();
}
await b.close();

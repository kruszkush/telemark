// Czy „Twoje skoki dziś” działa u gracza, którego przeglądarka pamięta konto sprzed weryfikacji (bez numeru uid; osk4rr 25.12.2026).
// Użycie: python3 scripts/d2jsp-strona.py /tmp/x.html test 99.9 x && node scripts/szczyt-konto.mjs /tmp/x.html <folder zrzutów>
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";
import * as Z from "../../lotnik/serwer/telemark-mapa-zasady.js";
const HTML = process.argv[2], OUT = resolve(process.argv[3]);
mkdirSync(OUT, { recursive: true });
const HILLS = JSON.parse(/const HILLS = (\[.*?\]);/s.exec(readFileSync(HTML, "utf8"))[1]);
const T = JSON.parse(readFileSync("proto/walka-o-skocznie/tabele-2026-12-22.json", "utf8"));
const GRUPY = ["mała", "średnia", "mamucia"].map((g) => ({ ids: HILLS.filter((h) => h.g === g).map((h) => h.id) }));
const czas = Z.polnoc("2026-12-25") + 12 * 3600 + 23 * 60, ZAS = Z.zasadySezonu("m2027-01", GRUPY, czas - 1380);
const ja = { uid: "652823", nick: "osk4rr" };
const STAN = { start: true, key: "m2027-01", wersja: 3, nr: 172, czas, day: "2026-12-25", zamkniety: false, poprzedni: null, zywo: [], dorzuty: [],
  sezon: { od: ZAS.od, do: ZAS.do, naGodzine: 200, start: 100, dorzut: 25, limit: 30, proba: false },
  skocznie: HILLS.map((h) => ({ id: h.id, wiatr: 1, tab: [], swieci: Z.odcinki(ZAS, h.id, "2026-12-25"), pula: null, wl: null })),
  gracze: [{ ...ja, kolor: 6, pkt: 915, nag: 825, dzisZar: 90, dzisNag: 825, ile: 0, dzis: 25 }] };
const server = createServer((q, r) => { const p = new URL(q.url, "http://x").pathname, f = p === "/" ? HTML : p === "/telemark/strona.js" ? "d2jsp/strona.js" : p === "/telemark/baner.png" ? "d2jsp/strona-glowna/baner.png" : "";
  if (!f || !existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "Content-Type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".png") ? "image/png" : "text/html" }).end(readFileSync(f)); });
await new Promise((ok) => server.listen(8823, ok));
const b = await chromium.launch({ executablePath: "/opt/brave.com/brave/brave", headless: true });
const swieze = { id: "a1", ...ja, verified: true, kod: null, created: null }, dawne = { ...swieze, verified: false, uid: null, kod: "LOT-TEST" };
let zle = 0;
// nazwa, konto w przeglądarce, konto na serwerze (null: serwer nie odpowiada), oczekiwany napis, ile pytań o konto
for (const [n, lokalne, serwer, ma, pytan] of [["stare", dawne, swieze, "zostało 5 z 30", 1], ["swieze", swieze, swieze, "zostało 5 z 30", 0],
  ["niezweryfikowane", dawne, dawne, "zostało 30 z 30", 1], ["bez-sieci", dawne, null, "zostało 30 z 30", 1]]) {
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 } }), p = await c.newPage();
  let ile = 0;
  p.on("pageerror", (e) => { zle++; console.log(n, "BŁĄD", e.message); });
  await p.addInitScript((s) => { if (!localStorage.getItem("lotnik.konto")) localStorage.setItem("lotnik.konto", s); }, JSON.stringify({ token: "x", konto: lokalne }));
  const odp = (r, j) => r.fulfill({ status: 200, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, contentType: "application/json", body: JSON.stringify(j) });
  await p.route("**/tm/*", (r) => odp(r, r.request().url().endsWith("/mapa") ? STAN : T));
  await p.route("**/sessions", (r) => { if (r.request().method() === "POST") ile++; return serwer ? odp(r, { konto: serwer, sessions: [] }) : r.abort(); });
  await p.goto("http://localhost:8823/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#szTw h2 span"); await p.waitForTimeout(1200);
  const jest = await p.textContent("#szTw h2 span"), uid = await p.evaluate(() => JSON.parse(localStorage.getItem("lotnik.konto")).konto.uid);
  const ok = jest === ma && ile === pytan && uid === (serwer ? serwer.uid : null);
  if (!ok) zle++;
  console.log(ok ? "PASS" : "FAIL", n, "|", jest, "| ma być:", ma, "| pytań o konto:", ile, "| numer w przeglądarce:", uid);
  if (n === "stare") await p.locator("#szczyt").screenshot({ path: join(OUT, "stare.png") });
  await c.close();
}
await b.close(); server.close();
process.exit(zle ? 1 : 0);

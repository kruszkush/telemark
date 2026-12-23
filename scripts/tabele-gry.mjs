// Zrzuty tabel w grze (Dziś, Tydzień, Miesiąc, Rok) na prawdziwych liczbach z proto/walka-o-skocznie, bez serwera.
// Użycie: node node_modules/vite/bin/vite.js build -c vite.d2jsp.config.ts && node scripts/tabele-gry.mjs <folder zrzutów>
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";
const OUT = resolve(process.argv[2]);
mkdirSync(OUT, { recursive: true });
const T = JSON.parse(readFileSync("proto/walka-o-skocznie/tabele-2026-12-22.json", "utf8"));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname, f = join("dist-d2jsp", p === "/" ? "index.html" : p);
  if (!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f));
});
await new Promise((ok) => server.listen(8821, ok));
const b = await chromium.launch({ executablePath: "/opt/brave.com/brave/brave", headless: true });
let zle = 0;
const ok = (w, co) => { if (!w) { zle++; console.log("ŹLE", co); } };
async function run(n, vp) {
  const p = await (await b.newContext(vp)).newPage();
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => ok(false, `${n}: ${e.message}`));
  await p.route("**/tm/*", (r) => r.fulfill({ status: r.request().url().endsWith("/tabele") ? 200 : 503, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, contentType: "application/json", body: JSON.stringify(r.request().url().endsWith("/tabele") ? T : { error: "próba" }) }));
  await p.goto("http://localhost:8821/?tab=w");
  await p.waitForSelector(".d2-okr");
  ok((await p.textContent('.d2-tab[aria-pressed="true"]')) === "Tydzień", n + ": zakładka z adresu");
  for (const t of ["Dziś", "Tydzień", "Miesiąc", "Rok"]) {
    await p.click(`.d2-tab:text-is("${t}")`);
    await p.waitForTimeout(150);
    await p.screenshot({ path: join(OUT, `gra-${n}-${t}.png`) });
    const s = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    ok(s[0] <= s[1], `${n} ${t}: szersze niż ekran ${s}`);
  }
  await p.click('.d2-nick >> nth=1');
  await p.waitForTimeout(400);
  await p.screenshot({ path: join(OUT, `gra-${n}-gracz.png`) });
  await p.click('button:has-text("Wróć")');
  ok((await p.textContent('.d2-tab[aria-pressed="true"]')) === "Rok", n + ": powrót do tej samej zakładki");
}
await Promise.all([run("pc", { viewport: { width: 1862, height: 1000 } }), run("tel", { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })]);
console.log(zle ? "PROBLEMÓW: " + zle : "bez błędów");
await b.close(); server.close(); process.exit(zle ? 1 : 0);

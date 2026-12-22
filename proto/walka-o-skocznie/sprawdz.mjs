// Klika przez makietę i robi zrzuty: node sprawdz.mjs <folder>. Pisze błędy strony i poziome przewijanie.
import { chromium } from "@playwright/test"; import { mkdirSync, existsSync } from "node:fs";
const F = process.argv[2]; mkdirSync(F, { recursive: true });
const b0 = ["/opt/brave.com/brave/brave", "/usr/bin/brave-browser"].find(existsSync), b = await chromium.launch({ executablePath: b0, headless: true });
const url = new URL("index.html", import.meta.url).href + "#stop";
async function run(n, vp, kroki) { const c = await b.newContext(vp), p = await c.newPage(); p.setDefaultTimeout(5000); p.on("pageerror", (e) => console.log(n, "BŁĄD", e.message)); await p.goto(url); await p.waitForTimeout(1800);
  await kroki(p, (x, o) => p.screenshot({ path: `${F}/${n}-${x}.png`, ...o })); console.log(n, "szerokość", await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth])); await c.close(); }
const PC = { viewport: { width: 1920, height: 950 } }, TEL = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
await Promise.all([
  run("pc", PC, async (p, z) => { await p.click('[data-id="own-23"].sk'); await z("karta"); await p.click("[data-skacz]"); await p.waitForTimeout(1900); await z("zabraklo");
    await p.click("[data-jesz]"); await p.waitForTimeout(1900); await z("zdobyta"); await p.waitForTimeout(3000); await z("po");
    await p.click('[data-tryb="dzien"]'); await p.waitForTimeout(900); await p.hover('#tz li[data-n="Unknown-X"]'); await p.waitForTimeout(300); await z("dzien");
    await p.click('#lid [data-o="Miesiąc"]'); await p.waitForTimeout(200); await z("gra"); await p.click('[data-zak="Dziś"]'); await z("gra-dzis"); await p.click(".xx"); await p.click('[data-tryb="noc"]'); await p.waitForTimeout(800); await z("calosc", { fullPage: true }); }),
  run("ciemny", { ...PC, colorScheme: "dark" }, async (p, z) => { await p.click('[data-id="own-31"].sk'); await p.click(".side summary"); await z("calosc", { fullPage: true }); }),
  run("tel", TEL, async (p, z) => { await z("calosc", { fullPage: true }); await p.locator("#map").scrollIntoViewIfNeeded(); await p.locator('[data-id="own-21"].sk').tap(); await p.waitForTimeout(900); await z("karta");
    await p.locator("[data-skacz]").tap(); await p.waitForTimeout(1900); await z("zabraklo"); await p.locator("[data-wroc]").tap(); await p.evaluate(() => scrollTo(0, 0)); await p.locator("#zagraj").tap(); await p.waitForTimeout(200); await z("gra"); }),
  ...[1, 1.25, 1.3333, 1.5, 1.75].map(async (d) => { // prawdziwe powiększenie ekranu (nie emulacja), każde w osobnej przeglądarce
    const q = await chromium.launch({ executablePath: b0, headless: true, args: ["--force-device-scale-factor=" + d, "--window-size=1600,1300"] }), p = await (await q.newContext({ viewport: null })).newPage(); await p.goto(url); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const e = document.querySelectorAll("#tz .dz30")[1].getBoundingClientRect(); return [e.left, e.top, e.width, e.height, devicePixelRatio]; }), s = (await p.screenshot({ path: `${F}/kwad-${d}.png` })).toString("base64");
    console.log("ekran", d, "dpr", r[4], "szerokości kwadracików", await p.evaluate(async ([s, r]) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const k = i.width / innerWidth, c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); const w = Math.round(r[2] * k) + 4, a = g.getImageData(Math.round(r[0] * k) - 2, Math.round((r[1] + r[3] / 2) * k), w, 1).data, o = {}; let n = 0; for (let x = 0; x <= w; x++) { if (x < w && a[x * 4] < 150 && a[x * 4 + 2] > 60) n++; else if (n) { o[n] = (o[n] || 0) + 1; n = 0; } } return JSON.stringify(o); }, [s, r])); await q.close(); }),
  run("lad", { viewport: { width: 1920, height: 1100 }, deviceScaleFactor: 1.5 }, async (p, z) => { await p.locator("#map").screenshot({ path: `${F}/lad-ob.png` }); await p.click('[data-lad="aw"]'); await p.waitForTimeout(200); await p.locator("#map").screenshot({ path: `${F}/lad-aw.png` }); await p.click("#mPop"); await z("styczen"); }),
]); await b.close();

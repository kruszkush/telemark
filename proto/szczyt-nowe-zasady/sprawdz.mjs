// Klika przez makietę nowych zasad i robi zrzuty: node sprawdz.mjs <folder>. Pisze błędy strony, przewijanie w bok i nachodzące napisy.
import { chromium } from "@playwright/test"; import { mkdirSync, existsSync } from "node:fs";
const F = process.argv[2]; mkdirSync(F, { recursive: true });
const b = await chromium.launch({ executablePath: ["/opt/brave.com/brave/brave", "/usr/bin/brave-browser"].find(existsSync), headless: true }), url = new URL("index.html", import.meta.url).href + "#stop";
const PC = { viewport: { width: 1920, height: 1080 } }, TEL = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
async function run(n, vp, kroki) { const c = await b.newContext(vp), p = await c.newPage(); p.setDefaultTimeout(5000); p.on("pageerror", (e) => console.log(n, "BŁĄD", e.message)); await p.goto(url); await p.waitForTimeout(700);
  try { await kroki(p, (x, o) => p.screenshot({ path: `${F}/${n}-${x}.png`, ...o })); } catch (e) { console.log(n, "PRZERWANE", e.message.split("\n")[0]); }
  console.log(n, "szerokość", await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), "nachodzą:", await p.evaluate(() => { const r = (e) => e.getBoundingClientRect(), z = [], L = [...document.querySelectorAll(".sk")], el = L.flatMap((a) => [".naz", ".kol", ".gz"].map((q) => [a, q, a.querySelector(q)]).filter((x) => x[2]));
    for (let i = 0; i < el.length; i++) for (let j = i + 1; j < el.length; j++) { const A = r(el[i][2]), B = r(el[j][2]), w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (w > 1 && h > 1) z.push(`${el[i][0].dataset.id}${el[i][1]}/${el[j][0].dataset.id}${el[j][1]} ${Math.round(w)}x${Math.round(h)}`); }
    const m = r(document.getElementById("map")); for (const [a, q, e] of el) { const A = r(e); if (A.left < m.left - 1 || A.right > m.right + 1) z.push(a.dataset.id + q + " poza mapą"); } return z.join(", ") || "nic"; })); await c.close(); }
const dwa = async (p, z, id) => { await p.click(`[data-id="${id}"].sk .naz`); await p.waitForTimeout(500); await z("karta"); await p.click("[data-skacz]"); await p.waitForSelector(".wyn"); await p.waitForTimeout(700); await z("zabraklo"); await p.click("[data-jesz]"); await p.waitForTimeout(300); await p.waitForSelector(".wyn"); await p.waitForTimeout(650); await z("zdobyta"); await p.click("[data-wroc]"); await p.waitForTimeout(1900); await z("po"); };
await Promise.all([
  run("pc", PC, async (p, z) => { await z("calosc", { fullPage: true }); await dwa(p, z, "own-27"); }),
  run("rano", PC, async (p, z) => { await p.click('[data-g="600"]'); await p.waitForTimeout(300); await p.locator(".ram").screenshot({ path: `${F}/rano-mapa.png` }); await p.click('[data-id="own-27"].sk .naz'); await p.waitForTimeout(400); await z("karta"); }),
  run("wieczor", PC, async (p, z) => { await p.click('[data-g="1260"]'); await p.waitForTimeout(300); await p.locator(".ram").screenshot({ path: `${F}/wieczor-mapa.png` }); await p.click('[data-id="own-27"].sk .naz'); await p.waitForTimeout(400); await z("karta"); }),
  run("moja", PC, async (p, z) => { await p.click('[data-id="own-18"].sk .naz'); await p.waitForTimeout(400); await z("karta"); await p.click(".kar .x"); await p.evaluate(() => { for (let q = 0; q < 6; q++) udaj(); }); await p.waitForTimeout(1900); await z("po-przejeciach"); }),
  run("noc", PC, async (p) => { await p.click('[data-g="180"]'); await p.waitForTimeout(300); await p.locator(".ram").screenshot({ path: `${F}/noc-mapa.png` }); }),
  run("tel", TEL, async (p, z) => { await p.locator(".ram").screenshot({ path: `${F}/tel-mapa.png` }); await p.locator("#zas").screenshot({ path: `${F}/tel-zasady.png` }); await dwa(p, z, "own-27"); }),
]); await b.close();

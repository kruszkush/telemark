// Próba skoku z mapy „Szczytowanie tygodnia” (docs/plan_szczytowanie.md, krok 6): gra z dist-d2jsp w oknie strony
// (d2jsp/strona.js) na localhost:8801, serwer lotnik-test, konto próbne z lotnik/out. Prawdziwe skoki myszą albo palcem.
// Użycie: node scripts/szczyt-proba.mjs <folder zrzutów> mysz|palec|siec|gosc|strona|stronatel|wyjscie|wyjscietel [skocznia]
// wyjscie, wyjscietel: „X” w trakcie skoku pyta, po skoku zamyka od razu; też w Skoczniach dnia
// strona, stronatel: cała droga przez prawdziwą stronę (scripts/d2jsp-strona.py zapisana w STRONA=plik.html), z przejęciem skoczni
// Wcześniej: node node_modules/vite/bin/vite.js build -c vite.d2jsp.config.ts
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const [OUT, TRYB, HILL = "own-14"] = [resolve(process.argv[2] ?? "test-results/szczyt"), process.argv[3] ?? "mysz", process.argv[4]];
const VC = join(homedir(), "Vibe coding");
const ENV = readFileSync(join(VC, "lotnik-serwer.env"), "utf8");
const HASLO = /TEST_HASLO=([^\s"\\]+)/.exec(ENV)?.[1] ?? "";
const API = "https://us-east1-rich-chimera-344319.cloudfunctions.net/lotnik-test";
const PALEC = TRYB === "palec" || TRYB === "stronatel" || TRYB === "wyjscietel", MAPA = TRYB.startsWith("strona");
const LAD = Number(process.env.LAD ?? 30); // ile metrów za progiem przygotować lądowanie
mkdirSync(OUT, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png" };
// Najprostsza strona z oknem gry: strona.js nad pustą stroną, bez mapy.
const HOST = '<!doctype html><meta name="viewport" content="width=device-width"><body style="background:#ddd"><div id="telemark"></div><script>var D={avatars:{}}</script><script src="telemark/strona.js?v=proba"></script>';
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === "/") return res.writeHead(200, { "Content-Type": "text/html" }).end(MAPA ? readFileSync(process.env.STRONA) : HOST);
  const file = path === "/telemark/baner.png" ? resolve("d2jsp/strona-glowna/baner.png") : path === "/telemark/strona.js" ? resolve("d2jsp/strona.js") : resolve("dist-d2jsp", path.replace(/^\/telemark\//, ""));
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
// Serwer testowy dopuszcza localhost:88xx; osobny port na tryb, żeby próby mogły iść naraz.
const PORT = { mysz: 8811, palec: 8812, siec: 8813, gosc: 8814, strona: 8815, stronatel: 8816, wyjscie: 8817, wyjscietel: 8818 }[TRYB];
await new Promise((ok) => server.listen(PORT, ok));

const post = async (path, body) => {
  const headers = { "Content-Type": "application/json", Origin: `http://localhost:${PORT}`, "X-Lotnik-Haslo": HASLO };
  const r = await fetch(API + path, { method: "POST", headers, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(path + ": " + j.error);
  return j;
};
// Konto próbne tylko na serwerze testowym; zapisane w lotnik/out (poza repo), zakładane przy pierwszym użyciu.
const PLIK = join(VC, "lotnik/out", `_szczyt-konto-${TRYB}.log`);
if (!existsSync(PLIK)) {
  const { adminSecret } = await import("../../lotnik/serwer/konta.js");
  const nick = "Skoczek" + randomBytes(2).toString("hex"), password = "Tm" + randomBytes(8).toString("hex");
  const r = await post("/register", { nick, password });
  await post("/admin", { secret: adminSecret(/LOTNIK_SECRET=(\w+)/.exec(ENV)[1]), action: "verify", nick: r.konto.id });
  writeFileSync(PLIK, JSON.stringify({ nick, password }));
}
const { nick, password } = JSON.parse(readFileSync(PLIK, "utf8"));
const login = await post("/login", { nick, password });

const browser = await chromium.launch({ executablePath: "/opt/brave.com/brave/brave", headless: true });
const ctx = await browser.newContext(
  PALEC ? { viewport: MAPA ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1920, height: 1080 } },
);
await ctx.addInitScript(
  ([haslo, sesja]) => {
    localStorage.setItem("lotnik.haslo", haslo);
    if (sesja) localStorage.setItem("lotnik.konto", sesja);
  },
  [HASLO, TRYB === "gosc" ? "" : JSON.stringify({ token: login.token, konto: login.konto })],
);
const page = await ctx.newPage();
const bledy = [];
page.on("pageerror", (e) => bledy.push(String(e)));
const zle = [];
const ok = (co, warunek) => {
  console.log(warunek ? "ok  " : "ZLE ", co);
  if (!warunek) zle.push(co);
};
page.on("response", (r) => r.status() >= 400 && console.log("     odpowiedź", r.status(), new URL(r.url()).pathname));
process.on("uncaughtException", async (e) => {
  console.log("PRZERWANE:", e.message.split("\n")[0], bledy.join("; "), "| adresy:", page.frames().map((f) => f.url()).join(" "));
  await page.screenshot({ path: join(OUT, `${TRYB}-blad.png`) }).catch(() => 0);
  process.exit(1);
});
const shot = (n) => page.screenshot({ path: join(OUT, `${TRYB}-${n}.png`) });
const cdp = await ctx.newCDPSession(page);
await page.goto(`http://localhost:${PORT}/`);
await page.waitForFunction(() => typeof window.tmSkacz === "function");
const flaga = () => page.getAttribute(`.sk[data-id="${HILL}"]`, "aria-label");
const klikMapa = async () => {
  const s = page.locator(`.sk[data-id="${HILL}"]`);
  await s.scrollIntoViewIfNeeded();
  if (PALEC) await s.tap(); else await s.click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(OUT, `${TRYB}-karta.png`) });
  const b = page.locator("[data-skacz]");
  console.log("     przycisk karty:", await b.textContent());
  if (PALEC) await b.tap(); else await b.click();
};
if (MAPA) {
  await page.locator(`.sk[data-id="${HILL}"]`).waitFor({ timeout: 20000 });
  await page.waitForTimeout(1500);
  console.log("     przed:", await flaga());
  await klikMapa();
} else await page.evaluate((h) => window.tmSkacz(h), HILL);
const gra = page.frameLocator(".tm-okno iframe");
const frame = () => page.frames().find((f) => f.url().includes("mapa="));

const probe = async (kind, v) => {
  await frame().waitForFunction(([k, x]) => { const p = window.telemarkJumpProbe; return p && (k === "edge" ? p.toEdgeM <= x : p.frame >= x); }, [kind, v], { polling: 10, timeout: 60000 });
  return frame().evaluate(() => window.telemarkJumpProbe.frame);
};
const mow = () => frame().evaluate(() => document.querySelector("p[aria-live]")?.textContent ?? "");
async function skok({ przedLadowaniem } = {}) {
  await gra.locator("canvas").waitFor({ timeout: 10000 });
  await page.waitForTimeout(800);
  const box = await gra.locator("canvas").boundingBox();
  const vp = page.viewportSize();
  const L = { x: vp.width * 0.08, y: vp.height * 0.8 }, P = { x: vp.width * 0.92, y: vp.height * 0.8 };
  const dol = async (b) => PALEC ? cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [b === "left" ? L : P] }) : page.mouse.down({ button: b });
  const gora = async (b) => PALEC ? cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }) : page.mouse.up({ button: b });
  const klik = async (b) => { await dol(b); await page.waitForTimeout(60); await gora(b); };
  if (!PALEC) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 0; i < 40 && (await mow()) !== "Skok rozpoczęty."; i++) { await klik("left"); await page.waitForTimeout(250); }
  const zlapana = await frame().evaluate(() => document.pointerLockElement !== null);
  await probe("edge", 4.5);
  if (PALEC) await klik("right"); // prawy palec to oba przyciski: wybicie
  else { await dol("left"); await dol("right"); await page.waitForTimeout(60); await gora("right"); await gora("left"); }
  await page.waitForTimeout(500);
  await shot("lot");
  await przedLadowaniem?.();
  const k = await probe("edge", -LAD);
  await klik("right"); await probe("frame", k + 7).catch(() => 0); await klik("left");
  await gra.locator(".mw").waitFor({ timeout: 60000 });
  return zlapana;
}
const wynik = async () => {
  await frame().waitForFunction(() => document.querySelector(".mw tbody tr"), null, { timeout: 30000 });
  return (await gra.locator(".mw h2").textContent()).trim();
};
const nacisnij = async (nazwa) => {
  const b = await gra.getByRole("button", { name: nazwa }).boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.waitForTimeout(500);
  if (PALEC) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
};
const numer = () => gra.locator(".mw-act small").first().textContent();

if (TRYB === "gosc") {
  await gra.getByRole("button", { name: "Skacz na próbę" }).waitFor({ timeout: 20000 });
  await page.waitForTimeout(1500);
  await shot("wejscie");
  await gra.getByRole("button", { name: "Skacz na próbę" }).click();
  await gra.locator("canvas").waitFor(); await page.waitForTimeout(800);
  await page.click(".tm-x"); await gra.getByRole("alertdialog").waitFor({ timeout: 3000 }); await shot("pytanie");
  ok("gość: X w trakcie próby pyta", (await gra.getByRole("alertdialog").innerText()).toLowerCase().includes("na próbę"));
  await nacisnij("Skacz dalej"); await page.waitForTimeout(300);
  await skok();
  await shot("okno");
  ok("gość: okno próby", (await gra.locator(".mw h2").textContent()).includes("na próbę"));
  ok("gość: nic nie czeka w kolejce", (await page.evaluate(() => localStorage.getItem("telemark.doWyslania") ?? "{}")) === "{}");
} else if (TRYB === "siec") {
  const kolejka = () => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("telemark.doWyslania") ?? "{}")));
  const end = "**/tm/mapa-end";
  await skok({ przedLadowaniem: () => ctx.route(end, (r) => r.abort()) });
  await frame().waitForFunction(() => document.querySelector(".mw h2")?.textContent.includes("Brak połączenia"), null, { timeout: 10000 });
  await shot("brak-sieci");
  ok("bez sieci: okno mówi o braku połączenia", true);
  await ctx.unroute(end);
  console.log("     po powrocie sieci:", await wynik());
  ok("sieć wróciła: kolejka pusta", (await kolejka()).length === 0);
  // Okno zamknięte bez sieci, potem otwarte Skocznie dnia: skok dochodzi na swoją trasę.
  await nacisnij("Jeszcze raz");
  await gra.locator(".mw").waitFor({ state: "detached", timeout: 20000 });
  await skok({ przedLadowaniem: () => ctx.route(end, (r) => r.abort()) });
  await nacisnij("Wróć na mapę");
  await page.waitForFunction(() => document.querySelector(".tm-okno").hidden);
  const k = await kolejka();
  ok("zamknięte okno: skok czeka z trasą mapy", k.length === 1 && k[0].trasa === "/tm/mapa-end");
  await ctx.unroute(end);
  const odp = page.waitForResponse((r) => r.url().endsWith("/tm/mapa-end"), { timeout: 40000 });
  await page.click(".tm-play", { force: true }).catch(() => page.evaluate(() => window.tmGraj()));
  const r = await odp;
  ok("otwarte Skocznie dnia: skok doszedł (" + r.status() + ")", r.status() === 200);
  await page.waitForTimeout(500);
  ok("kolejka pusta", (await kolejka()).length === 0);
} else if (TRYB.startsWith("wyjscie")) {
  const X = async () => { const b = page.locator(".tm-x"); if (PALEC) await b.tap(); else await b.click(); };
  const pytanie = gra.getByRole("alertdialog"), okno = () => page.evaluate(() => !document.querySelector(".tm-okno").hidden);
  const klatka = () => frame().evaluate(() => window.telemarkJumpProbe?.frame);
  const stoi = async () => { const a = await klatka(); await page.waitForTimeout(600); return a === (await klatka()); };
  await gra.locator("canvas").waitFor(); await page.waitForTimeout(800);
  await X(); await pytanie.waitFor({ timeout: 3000 }); await shot("belka");
  console.log("     pytanie:", (await pytanie.innerText()).replace(/\s+/g, " "));
  ok("belka: X pyta, okno zostaje", await okno());
  ok("adres gry ma wersję strony", frame().url().includes("v=proba"));
  await X(); await page.waitForTimeout(200); ok("belka: drugi X nie zamyka", (await okno()) && (await pytanie.count()) === 1);
  await nacisnij("Skacz dalej"); await pytanie.waitFor({ state: "detached", timeout: 3000 });
  await X(); await pytanie.waitFor({ timeout: 3000 }); await page.keyboard.press("Escape");
  await pytanie.waitFor({ state: "detached", timeout: 3000 });
  ok("belka: Esc zostaje w skoku, bez menu", (await okno()) && !(await gra.locator(".game.menu-open").count()));
  // Palcem „X” da się trafić także w locie: skok ma stać pod pytaniem i lecieć dalej po odpowiedzi.
  await skok({ przedLadowaniem: PALEC ? async () => {
    await X(); await pytanie.waitFor({ timeout: 3000 }); await shot("lot-pytanie");
    ok("lot: skok stoi pod pytaniem", await stoi());
    await gra.getByRole("button", { name: "Skacz dalej" }).tap(); await page.waitForTimeout(150);
    ok("lot: po odpowiedzi leci dalej", !(await stoi()));
  } : undefined });
  console.log("     tytuł:", await wynik());
  await X(); await page.waitForTimeout(300); ok("po skoku: X zamyka bez pytania", !(await okno()));
  await page.evaluate((h) => window.tmSkacz(h), HILL); await gra.locator("canvas").waitFor(); await page.waitForTimeout(800);
  await X(); await pytanie.waitFor({ timeout: 3000 }); await nacisnij("Wyjdź"); await page.waitForTimeout(300);
  ok("Wyjdź: okno zamknięte", !(await okno()));
  // Skocznie dnia: ten sam „X”.
  await page.evaluate(() => window.tmGraj()); const skacz = gra.locator(".d2-hill.d2-next button").first();
  await skacz.waitFor({ timeout: 15000 }); await page.waitForTimeout(500);
  await X(); await page.waitForTimeout(300); ok("ekran dnia: X zamyka bez pytania", !(await okno()));
  await page.evaluate(() => window.tmGraj()); await skacz.waitFor({ timeout: 15000 }); await skacz.click();
  await gra.locator("canvas").waitFor(); await page.waitForTimeout(800);
  await X(); await pytanie.waitFor({ timeout: 3000 }); await shot("dzien");
  console.log("     pytanie:", (await pytanie.innerText()).replace(/\s+/g, " "));
  await nacisnij("Skacz dalej"); await page.waitForTimeout(300); ok("skocznie dnia: zostaje w skoku", await okno());
  await X(); await nacisnij("Wyjdź"); await page.waitForTimeout(300); ok("skocznie dnia: Wyjdź zamyka", !(await okno()));
} else if (MAPA) {
  await skok();
  const w = await wynik();
  await shot("okno");
  console.log("     tytuł:", w);
  ok("skocznia zdobyta", w === "Skocznia jest Twoja!" || w === "Wynik poprawiony!");
  await nacisnij("Wróć na mapę");
  await page.waitForFunction(() => document.querySelector(".tm-okno").hidden, null, { timeout: 5000 });
  await page.waitForTimeout(700);
  await shot("powrot");
  console.log("     po:", await flaga());
  ok("mapa pokazuje nowego właściciela", (await flaga()).includes(`ma ją ${nick}`));
  const pkt = () => page.evaluate((n) => [...document.querySelectorAll("#szTz li")].find((l) => l.textContent.includes(n))?.querySelector(".pas3").style.width, nick);
  const a = await pkt();
  await page.waitForTimeout(1500);
  // Punkty lecą tylko w godzinach skoczni.
  const swieci = (await page.locator(`.sk[data-id="${HILL}"] .z0`).count()) > 0;
  ok(swieci ? "skocznia zarabia: punkty rosną" : "skocznia nie zarabia: punkty stoją", ((await pkt()) !== a) === swieci);
} else {
  const zlapana = await skok();
  if (!PALEC) ok("w locie myszka schowana", zlapana);
  ok("po skoku myszka wolna", await frame().evaluate(() => document.pointerLockElement === null));
  const w = await wynik();
  await shot("okno");
  const n1 = await numer();
  console.log("     tytuł:", w, "| przycisk:", n1);
  await nacisnij("Jeszcze raz");
  await gra.locator(".mw").waitFor({ state: "detached", timeout: 20000 });
  ok("Jeszcze raz: nowy skok", true);
  await skok();
  const w2 = await wynik(), n2 = await numer();
  await shot("okno2");
  console.log("     tytuł:", w2, "| przycisk:", n2);
  ok("numer skoku wzrósł o 1", parseInt(n2.slice(5)) === parseInt(n1.slice(5)) + 1);
  await nacisnij("Wróć na mapę");
  await page.waitForFunction(() => document.querySelector(".tm-okno").hidden, null, { timeout: 5000 });
  ok("Wróć na mapę: okno zamknięte", true);
}
ok("bez błędów strony " + bledy.join("; "), bledy.length === 0);
await browser.close();
server.close();
console.log(zle.length ? "NIEPOWODZENIE: " + zle.join(" | ") : "wszystko ok");
process.exit(zle.length ? 1 : 0);

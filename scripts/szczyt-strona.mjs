// Zrzuty strony ze „Szczytowaniem miesiąca” na przykładowym stanie (gracze z proto/walka-o-skocznie), bez serwera.
// Użycie: python3 scripts/d2jsp-strona.py /tmp/x.html test 99.9 x && node scripts/szczyt-strona.mjs /tmp/x.html <folder zrzutów>
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";
const [HTML, OUT] = [process.argv[2], resolve(process.argv[3])];
mkdirSync(OUT, { recursive: true });
const T = JSON.parse(readFileSync("proto/walka-o-skocznie/tabele-2026-12-22.json", "utf8"));
T.day = new Date().toLocaleDateString("sv-SE");
T.slawa[0].puchary.push("s2026-12", "y2026"); const drugi = T.okresy[0].rows[1];
T.slawa.push({ nick: drugi.nick, uid: drugi.uid, puchary: ["s2026-11"] });
const uid = Object.fromEntries(T.okresy.flatMap((o) => o.rows.map((r) => [r.nick, r.uid])));
const N = ["Unknown-X", "sasax", "osk4rr", "hef", "Kupcia", "Grzegorz_Braun", "Kryste_Panie", "James_On"];
const HILLS = JSON.parse(/const HILLS = (\[.*?\]);/s.exec(readFileSync(HTML, "utf8"))[1]);
const kto = (i) => ({ uid: uid[N[i]] ?? "u" + i, nick: N[i] });
const teraz = Date.now() / 1000;
// Ile sekund do 12:00 dnia próby (po południu: 3 godziny, żeby zrzut był taki sam).
const doPoludnia = Date.parse(T.day + "T12:00:00+01:00") / 1000 - teraz, POLUDNIE = doPoludnia > 60 ? doPoludnia : 10800;
function stan({ pusty = false, przed = 0, nr = 40 } = {}) {
  const skocznie = HILLS.map((h, i) => {
    const w = pusty || i % 9 === 4 ? null : (i * 5) % 8, b = (h.k < 100 ? 121 : h.k < 145 ? 138 : 202) + ((i * 13) % 9) * 0.7, dni = (i * 7) % 4, s = h.k > 150 ? 4 : 2;
    const tab = w === null ? [] : [w, (w + 1) % 8, (w + 3) % 8, (w + 4) % 8, (w + 6) % 8].slice(0, 2 + (i % 4)).map((q, r) => ({ ...kto(q), p: Math.round((b - dni * s - r * 2.7) * 10) / 10, m: h.k + 6 - r * 1.5, d: r % 3, l: 2 + r * 3 }));
    return { id: h.id, wiatr: (i % 3 ? -1 : 1) * (1 + ((i * 11) % 23) / 10), tab, wl: w === null ? null : { ...kto(w), p: tab[0].p, p0: Math.round(b * 10) / 10, m: h.k + 6, od: teraz - 3600 * (2 + i * 3), zar: 100 * (2 + i * 3) + i * 0.13 } };
  });
  const gracze = pusty ? [] : N.map((n, i) => ({ ...kto(i), kolor: i, pkt: przed ? 0 : 9000 - i * 777.3, ile: skocznie.filter((h) => h.wl?.nick === n).length, dzis: [24, 30, 17, 11, 7, 0, 20, 3][i] }));
  const zywo = pusty ? [] : [[1, 3, "own-23", 12], [0, 2, "own-31", 34], [4, null, "own-15", 71], [2, 1, "own-26", 1500], [6, 4, "own-17", 3000]].map(([a, b, hill, m], i) => ({ nr: nr - i, hill, t: teraz - m * 60, kto: N[a], komu: b === null ? null : N[b] }));
  return { start: true, key: "m2027-01", wersja: 0, nr, czas: teraz, day: "2026-12-23", sezon: { od: teraz - 1e5, do: Date.parse("2027-02-01T00:00:00+01:00") / 1000, zarabiaOd: przed ? teraz + przed : teraz - 1e5, naGodzine: 100, limit: 30, proba: false }, skocznie, gracze, zywo, zamkniety: false, poprzedni: "m2026-12" };
}
// Zamknięty miesiąc: inni właściciele, skoki z numerami, bez skoków dzisiaj.
function stary() {
  const s = stan();
  for (const h of s.skocznie) { h.tab.forEach((t, i) => { t.gid = "2612" + h.id.slice(-2) + "a".repeat(9) + i; t.d = 0; }); if (h.wl) h.wl.gid = h.tab[0].gid; }
  s.gracze = s.gracze.map((g, i) => ({ ...g, pkt: 41210 - i * 3150.4, dzis: 0 }));
  return { ...s, key: "m2026-12", zamkniety: true, poprzedni: null };
}
const server = createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname, f = p === "/" ? HTML : p === "/telemark/strona.js" ? "d2jsp/strona.js" : p === "/telemark/baner.png" ? "d2jsp/strona-glowna/baner.png" : "";
  if (!f || !existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": { ".js": "text/javascript", ".png": "image/png" }[extname(f)] ?? "text/html" }).end(readFileSync(f));
});
await new Promise((ok) => server.listen(8820, ok));
const b = await chromium.launch({ executablePath: "/opt/brave.com/brave/brave", headless: true });
let zle = 0;
async function run(n, vp, kroki, dane = stan(), sesja = true) {
  const c = await b.newContext(vp), p = await c.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => { zle++; console.log(n, "BŁĄD", e.message); });
  await p.addInitScript((s) => { if (s) localStorage.setItem("lotnik.konto", s); }, sesja ? JSON.stringify({ token: "x", konto: { nick: "Kupcia", uid: uid.Kupcia } }) : "");
  await p.route("**/tm/*", (r) => r.fulfill({ status: 200, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, contentType: "application/json", body: JSON.stringify(r.request().url().endsWith("/mapa") ? (r.request().postDataJSON()?.key ? stary() : dane) : T) }));
  await p.goto("http://localhost:8820/");
  await p.waitForTimeout(1800);
  await kroki(p, (x, o) => p.screenshot({ path: join(OUT, `${n}-${x}.png`), ...o }));
  const tlo = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if (tlo !== "rgb(20, 20, 19)") { zle++; console.log(n, "strona nie jest ciemna:", tlo); } // przeglądarka próby zgłasza jasny motyw
  const s = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  if (s[0] > s[1]) { zle++; console.log(n, "strona szersza niż ekran", s.join(" > ")); }
  await c.close();
}
const TEL = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
await Promise.all([
  run("2560", { viewport: { width: 2560, height: 1440 } }, async (p, z) => { await z("strona"); }),
  run("dol", { viewport: { width: 1920, height: 1080 } }, async (p, z) => { await p.click("details.side summary"); await p.waitForTimeout(200); await z("calosc", { fullPage: true }); }),
  run("pc", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    await z("strona");
    await p.click('.sk[data-id="own-23"]'); await p.waitForTimeout(400); await z("karta"); await p.keyboard.press("Escape");
    const nowy = stan({ nr: 41 }), h = nowy.skocznie.find((x) => x.id === "own-23"); h.wl = { ...kto(4), p: 150, p0: 150, m: 135, od: teraz, zar: 0 }; nowy.gracze[4].ile++;
    await p.evaluate((j) => window.tmSzczytStan(j), nowy); await p.waitForTimeout(600); await z("przejecie");
    await p.evaluate((j) => window.tmSzczytStan(j), stan({ nr: 40 }));
    if (!(await p.getAttribute('.sk[data-id="own-23"]', "aria-label")).includes("Kupcia")) { zle++; console.log("starszy stan cofnął przejęcie"); }
    await p.click('.sk[data-id="own-18"]'); await p.waitForTimeout(300); await z("niczyja");
  }),
  run("stary", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    const ok = (w, co) => { if (!w) { zle++; console.log("stary:", co); } }, tyt = () => p.textContent("#szTyt");
    ok(await p.isDisabled("#szNas"), "strzałka w przód działa bez poprzedniego miesiąca");
    await p.click("#szPop"); await p.waitForFunction(() => document.getElementById("szTyt").textContent === "Grudzień, koniec");
    await z("strona");
    ok(await p.isDisabled("#szPop"), "strzałka wstecz przed pierwszy miesiąc");
    await p.evaluate((j) => window.tmSzczytStan(j), stan({ nr: 42 })); ok((await tyt()) === "Grudzień, koniec", "nowy stan zabrał oglądany miesiąc");
    await p.click('.sk[data-id="own-23"]'); await p.waitForTimeout(400); await z("karta");
    ok(!(await p.$("#szczyt [data-skacz]")), "na karcie zamkniętego miesiąca jest Skacz");
    await p.click("#szczyt .nast [data-gid]"); await p.waitForTimeout(300); ok(await p.$('iframe[src*="ogladaj=2612"]'), "▶ nie otwiera skoku");
    await p.evaluate(() => document.querySelectorAll(".tm-okno").forEach((x) => x.remove()));
  }),
  run("przed", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    const ok = (w, co) => { if (!w) { zle++; console.log("przed 12:00:", co); } };
    ok(await p.isVisible("#szOd"), "brak informacji o godzinie"); ok(!(await p.$("#szczyt .plus1")), "+1 przed 12:00");
    await z("strona"); await p.click('.sk[data-id="own-23"]'); await p.waitForTimeout(300); await z("karta"); await p.keyboard.press("Escape");
    await p.evaluate((j) => window.tmSzczytStan(j), { ...stan({ przed: 3, nr: 41 }), czas: teraz }); ok(await p.isVisible("#szOd"), "informacja zniknęła za wcześnie");
    await p.waitForTimeout(5500);
    ok(!(await p.isVisible("#szOd")), "informacja została po godzinie"); ok(await p.$("#szczyt .plus1"), "mapa nie zaczęła liczyć");
    ok((await p.textContent("#szZas")).includes("na godzinę temu"), "zdanie pod mapą dalej mówi o godzinie");
  }, stan({ przed: POLUDNIE })),
  run("przedtel", TEL, async (p, z) => { await (await p.$("#szOd")).scrollIntoViewIfNeeded(); await z("strona"); }, stan({ przed: POLUDNIE })),
  run("powrot", { viewport: { width: 1920, height: 1080 } }, async (p) => {
    await p.click("#szPop"); await p.waitForTimeout(400); await p.click("#szNas"); await p.waitForTimeout(400);
    if ((await p.textContent("#szTyt")) !== "Kto wygrywa") { zle++; console.log("nie wraca do trwającego miesiąca"); }
    await p.click('#lid [data-tab="w"]'); await p.waitForTimeout(300);
    if (!(await p.$('iframe[src*="tab=w"]'))) { zle++; console.log("lider nie otwiera tabeli tygodnia"); }
  }),
  run("pusty", { viewport: { width: 1920, height: 1080 } }, async (p, z) => { await z("gosc"); }, stan({ pusty: true, przed: POLUDNIE }), false),
  run("bezmapy", { viewport: { width: 1920, height: 1080 } }, async (p, z) => { await z("strona"); if (await p.isVisible("#szczyt")) { zle++; console.log("sekcja widoczna bez mapy"); } }, { start: false }),
  run("tel", TEL, async (p, z) => { await z("calosc", { fullPage: true }); await p.tap("#szczyt .lista summary"); await p.waitForTimeout(200); await (await p.$("#szczyt .lista")).scrollIntoViewIfNeeded(); await z("lista"); await p.tap('.sk[data-id="own-21"]'); await p.waitForTimeout(900); await z("karta"); }),
]);
console.log(zle ? "PROBLEMÓW: " + zle : "bez błędów");
await b.close(); server.close(); process.exit(zle ? 1 : 0);

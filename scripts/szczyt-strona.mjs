// Zrzuty strony ze „Szczytowaniem tygodnia” na przykładowym stanie (gracze z proto/walka-o-skocznie), bez serwera.
// Użycie: python3 scripts/d2jsp-strona.py /tmp/x.html test 99.9 x && node scripts/szczyt-strona.mjs /tmp/x.html <folder zrzutów>
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";
// godziny świecenia liczy ten sam kod co na serwerze
import * as Z from "../../lotnik/serwer/telemark-mapa-zasady.js";
const [HTML, OUT] = [process.argv[2], resolve(process.argv[3])];
mkdirSync(OUT, { recursive: true });
const T = JSON.parse(readFileSync("proto/walka-o-skocznie/tabele-2026-12-22.json", "utf8"));
T.day = new Date().toLocaleDateString("sv-SE");
T.slawa[0].puchary.push("s2026-49", "s2026-51", "s2026-52", "w2026-49", "w2026-50", "w2026-51", "w2026-52", "w2026-53", "y2026"); const drugi = T.okresy[0].rows[1];
T.slawa.push({ nick: drugi.nick, uid: drugi.uid, puchary: ["s2026-50", "s2026-53", "s2027-01"] });
const uid = Object.fromEntries(T.okresy.flatMap((o) => o.rows.map((r) => [r.nick, r.uid])));
const N = ["Unknown-X", "sasax", "osk4rr", "hef", "Kupcia", "Grzegorz_Braun", "Kryste_Panie", "James_On"];
const HILLS = JSON.parse(/const HILLS = (\[.*?\]);/s.exec(readFileSync(HTML, "utf8"))[1]);
const kto = (i) => ({ uid: uid[N[i]] ?? "u" + i, nick: N[i] });
// Chwila próby jest umowna (strona liczy czas od `czas` ze stanu), więc zrzuty nie zależą od pory dnia.
const chwila = (day, h, m = 0) => Z.polnoc(day) + h * 3600 + m * 60;
const DZIEN = "2027-01-12", teraz = chwila(DZIEN, 17, 45);
const GRUPY = ["mała", "średnia", "mamucia"].map((g) => ({ ids: HILLS.filter((h) => h.g === g).map((h) => h.id) }));
// tydzień 11–17.01; zaczęty wcześniej, żeby właściciele mieli skocznie od kilku dni
const ZAS = { ...Z.zasadySezonu("m2027-01", GRUPY, chwila("2026-12-24", 20)), do: Z.polnoc("2027-01-18") };
const NAG = { "own-21": 275, "own-28": 325, "own-25": 400, "own-30": 500, "own-27": 150, "own-23": 225, "own-34": 650, "own-31": 100, "own-15": 125, "own-26": 100, "own-17": 150 };
function stan({ pusty = false, nr = 40, t = teraz } = {}) {
  const day = Z.dzienChwili(t);
  const skocznie = HILLS.map((h, i) => {
    const w = pusty || i % 9 === 4 ? null : (i * 5) % 8, b = (h.k < 100 ? 121 : h.k < 145 ? 138 : 202) + ((i * 13) % 9) * 0.7, godz = 2 + i * 3, s = ((h.k > 180 ? 4 : 2) * godz) / 24;
    const tab = w === null ? [] : [w, (w + 1) % 8, (w + 3) % 8, (w + 4) % 8, (w + 6) % 8].slice(0, 2 + (i % 4)).map((q, r) => ({ ...kto(q), p: Math.round((b - s - r * 2.7) * 10) / 10, m: h.k + 6 - r * 1.5, d: r % 3, l: 2 + r * 3 }));
    const od = t - 3600 * godz, ile = NAG[h.id] ?? 100 + 25 * ((i * 5) % 9), kto2 = [];
    for (let q = 0, zost = (ile - 100) / 25; zost > 0; q++) { const n = q === 4 ? zost : Math.ceil(zost / 2); kto2.push({ ...kto((w + 1 + q) % 8), n, pkt: n * 25 }); zost -= n; }
    return { id: h.id, wiatr: (i % 3 ? -1 : 1) * (1 + ((i * 11) % 23) / 10), tab, swieci: Z.odcinki(ZAS, h.id, day), pula: w === null ? null : { ile, start: 100, kto: kto2 },
      wl: w === null ? null : { ...kto(w), p: tab[0].p, p0: Math.round(b * 10) / 10, m: h.k + 6, od, zar: Z.zarobek(ZAS, h.id, od, t) } };
  });
  const gracze = pusty ? [] : N.map((n, i) => { const moje = skocznie.filter((h) => h.wl?.nick === n), nag = [850, 1150, 475, 225, 325, 0, 250, 0][i];
    return { ...kto(i), kolor: i, pkt: 9000 - i * 777.3, nag, dzisZar: moje.reduce((s, h) => s + Z.zarobek(ZAS, h.id, Math.max(h.wl.od, Z.polnoc(day)), t), 0), dzisNag: nag, ile: moje.length, dzis: [24, 30, 17, 11, 7, 0, 20, 3][i] }; });
  const zywo = pusty ? [] : [[1, 3, "own-23", 12, 125], [0, 2, "own-31", 34, 100], [4, null, "own-15", 71, 0], [2, 1, "own-26", 1500, 125], [6, 4, "own-17", 3000, 100], [4, 4, "own-27", 3600, 150]].map(([a, b, hill, m, nag], i) => ({ nr: nr - 20 - i, hill, t: t - m * 60, nag, kto: N[a], komu: b === null ? null : N[b] }));
  const dorzuty = pusty ? [] : [[3, "own-23", 2, 225], [4, "own-27", 6, 150], [5, "own-34", 9, 650], [0, "own-21", 17, 275], [6, "own-24", 25, 200]].map(([a, hill, m, pula], i) => ({ nr: nr - i, hill, t: t - m * 60, ile: 25, pula, ...kto(a) }));
  return { start: true, key: "w2027-02", wersja: 0, nr, czas: t, day, sezon: { od: ZAS.od, do: ZAS.do, naGodzine: 200, start: 100, dorzut: 25, limit: 30, proba: false }, skocznie, gracze, zywo, dorzuty, zamkniety: false, poprzedni: "w2027-01" };
}
// Zamknięty tydzień: inni właściciele, skoki z numerami, bez skoków dzisiaj.
function stary() {
  const s = stan();
  for (const h of s.skocznie) { h.tab.forEach((t, i) => { t.gid = "2741" + h.id.slice(-2) + "a".repeat(9) + i; t.d = 0; }); if (h.wl) h.wl.gid = h.tab[0].gid; h.swieci = []; }
  s.gracze = s.gracze.map((g, i) => ({ ...g, pkt: 41210 - i * 3150.4, dzis: 0, dzisZar: 0, dzisNag: 0 }));
  return { ...s, key: "w2027-01", sezon: { ...s.sezon, do: ZAS.do - 7 * 86400 }, zamkniety: true, poprzedni: null };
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
  p.setDefaultTimeout(20000);
  p.on("pageerror", (e) => { zle++; console.log(n, "BŁĄD", e.message); });
  await p.addInitScript((s) => { if (s) localStorage.setItem("lotnik.konto", s); }, sesja ? JSON.stringify({ token: "x", konto: { nick: "Kupcia", uid: uid.Kupcia } }) : "");
  await p.route("**/tm/*", (r) => r.fulfill({ status: 200, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, contentType: "application/json", body: JSON.stringify(r.request().url().endsWith("/mapa") ? (r.request().postDataJSON()?.key ? stary() : dane) : T) }));
  await p.goto("http://localhost:8820/", { waitUntil: "domcontentloaded" }); // bez czekania na awatary z internetu
  await p.waitForTimeout(1800);
  await kroki(p, (x, o) => p.screenshot({ path: join(OUT, `${n}-${x}.png`), ...o }));
  const tlo = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if (tlo !== "rgb(20, 20, 19)") { zle++; console.log(n, "strona nie jest ciemna:", tlo); } // przeglądarka próby zgłasza jasny motyw
  const s = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  if (s[0] > s[1]) { zle++; console.log(n, "strona szersza niż ekran", s.join(" > ")); }
  await c.close();
}
const TEL = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
// po 5 stron naraz: przy wszystkich od razu przeglądarka nie nadążała z ładowaniem
const PROBY = [
  () => run("2560", { viewport: { width: 2560, height: 1440 } }, async (p, z) => { await z("strona"); }),
  () => run("dol", { viewport: { width: 1920, height: 1080 } }, async (p, z) => { await p.click("details.side summary"); await p.waitForTimeout(200); await z("calosc", { fullPage: true }); }),
  () => run("pc", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    await z("strona");
    await p.click('.sk[data-id="own-23"]'); await p.waitForTimeout(400); await z("karta"); await p.keyboard.press("Escape");
    const nowy = stan({ nr: 41 }), h = nowy.skocznie.find((x) => x.id === "own-23"); h.wl = { ...kto(4), p: 150, p0: 150, m: 135, od: teraz, zar: 0 }; h.pula = { ile: 100, start: 100, kto: [] }; nowy.gracze[4].ile++; nowy.zywo.unshift({ nr: 41, hill: h.id, t: teraz, nag: 225, kto: N[4], komu: N[3] });
    await p.evaluate((j) => window.tmSzczytStan(j), nowy); await p.waitForTimeout(600); await z("przejecie");
    await p.evaluate((j) => window.tmSzczytStan(j), stan({ nr: 40 }));
    if (!(await p.getAttribute('.sk[data-id="own-23"]', "aria-label")).includes("Kupcia")) { zle++; console.log("starszy stan cofnął przejęcie"); }
    await p.click('.sk[data-id="own-18"]'); await p.waitForTimeout(300); await z("niczyja");
  }),
  () => run("stary", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    const ok = (w, co) => { if (!w) { zle++; console.log("stary:", co); } }, tyt = () => p.textContent("#szTyt");
    ok(await p.isDisabled("#szNas"), "strzałka w przód działa bez poprzedniego tygodnia");
    await p.click("#szPop"); await p.waitForFunction(() => document.getElementById("szTyt").textContent === "Tydzień 4–10.01, koniec");
    await z("strona");
    ok(await p.isDisabled("#szPop"), "strzałka wstecz przed pierwszy tydzień");
    await p.evaluate((j) => window.tmSzczytStan(j), stan({ nr: 42 })); ok((await tyt()) === "Tydzień 4–10.01, koniec", "nowy stan zabrał oglądany tydzień");
    await p.click('.sk[data-id="own-23"]'); await p.waitForTimeout(400); await z("karta");
    ok(!(await p.$("#szczyt [data-skacz]")), "na karcie zamkniętego tygodnia jest Skacz");
    await p.click("#szczyt .nast [data-gid]"); await p.waitForTimeout(300); ok(await p.$('iframe[src*="ogladaj=2741"]'), "▶ nie otwiera skoku");
    await p.evaluate(() => document.querySelectorAll(".tm-okno").forEach((x) => x.remove()));
  }),
  // te same godziny co przyciski makiety: rano, wieczór, noc; ostatni dzień tygodnia, gdy część skoczni już nie zarobi
  ...[["rano", DZIEN, 10, 0], ["wieczor", DZIEN, 21, 0], ["noc", "2027-01-13", 3, 0], ["ostatni", "2027-01-17", 16, 30]].map(([n, d, h, m]) => () => run(n, { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    const ile = await p.locator("#szczyt .sk.swieci").count(), ma = ZAS.skocznie.filter((id) => Z.odcinki(ZAS, id, d).some((o) => o.od <= chwila(d, h, m) && chwila(d, h, m) < o.do)).length;
    if (ile !== ma || (n === "noc" && ile)) { zle++; console.log(n, "świeci", ile, "powinno", ma); }
    await z("strona");
    if (n === "ostatni") { const id = ZAS.skocznie.find((q) => !Z.odcinki(ZAS, q, d).some((o) => o.do > chwila(d, h, m)) && stan().skocznie.find((x) => x.id === q).wl); await p.click(`.sk[data-id="${id}"]`); await p.waitForTimeout(300); await z("karta"); if (!(await p.textContent("#szKiedy")).includes("już nie zarabia")) { zle++; console.log("ostatni dzień: karta obiecuje godziny"); } }
  }, stan({ t: chwila(d, h, m) }))),
  // skocznie gasną i zapalają się same o 20:00, liczniki biegną, monety spadają tylko za świeże dorzuty
  () => run("zmiana", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    const ok = (w, co) => { if (!w) { zle++; console.log("zmiana:", co); } }, pala = () => p.$$eval("#szczyt .sk.swieci", (l) => l.map((x) => x.dataset.id).join()), gd = () => p.$$eval("#szczyt .gd.biegnie", (l) => l.map((x) => x.textContent).join());
    ok(!(await p.$("#szczyt .wpad")), "monety przy pierwszym odczycie");
    const a = await pala(), l1 = await gd(); await p.waitForTimeout(500); ok(l1 && l1 !== (await gd()), "licznik stoi");
    await p.waitForFunction((x) => [...document.querySelectorAll('#szczyt .sk.swieci')].map((e) => e.dataset.id).join() !== x, a, { timeout: 15000 }).catch(() => {}); const c = await pala(); ok(a && c && a !== c, "o 20:00 nic się nie zmieniło");
    const n = stan({ t: chwila(DZIEN, 20, 0) + 5, nr: 42 }), h = n.skocznie.find((x) => x.id === "own-21"); h.pula.ile += 50; h.pula.kto.unshift({ ...kto(4), n: 2, pkt: 50 }); n.dorzuty = [42, 41].map((q) => ({ nr: q, hill: "own-21", t: n.czas, ile: 25, pula: h.pula.ile, ...kto(4) })).concat(n.dorzuty.slice(2).map((x) => ({ ...x, nr: x.nr - 4 })));
    await p.evaluate((j) => window.tmSzczytStan(j), n); await p.waitForTimeout(300);
    ok((await p.$$eval("#szczyt .wpad b", (l) => l.map((x) => x.textContent).join())) === "+50", "zły opis monet: " + (await p.$$eval("#szczyt .wpad", (l) => l.map((x) => x.parentElement.dataset.id + x.textContent).join())));
    await p.waitForTimeout(700); await z("monety"); ok((await p.textContent('.sk[data-id="own-21"] .bon')) === "+" + h.pula.ile, "stosik nie urósł");
    ok(await p.$('.sk[data-id="own-21"] .bon.d1'), "po dorzuceniu ponad 300 nie ma skrzyni");
  }, stan({ t: chwila(DZIEN, 20, 0) - 10 })),
  // droga gracza: okno gry, stan po skoku, zamknięcie okna; monety mają spaść do końca, choć strona zaraz pyta serwer o świeży stan
  ((dane) => () => run("pogrze", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    await p.waitForTimeout(10500); // świeższego odczytu strona po grze nie powtarza
    const n = stan({ nr: 41 }), h = n.skocznie.find((x) => x.id === "own-21"); h.pula.ile += 25; n.dorzuty.unshift({ nr: 41, hill: "own-21", t: n.czas, ile: 25, pula: h.pula.ile, ...kto(4) });
    Object.assign(dane, n); // serwer zna już ten skok
    await p.evaluate((j) => { window.tmSkacz("own-21"); window.tmSzczytStan(j); window.tmZamknij(); }, n);
    for (const ms of [300, 1200, 1300]) { await p.waitForTimeout(ms); if (!(await p.$('.sk[data-id="own-21"] .wpad'))) { zle++; console.log("po grze: monety zniknęły przed czasem, próba po", ms); break; } }
    await z("monety");
  }, dane))(stan()),
  () => run("powrot", { viewport: { width: 1920, height: 1080 } }, async (p) => {
    await p.click("#szPop"); await p.waitForTimeout(400); await p.click("#szNas"); await p.waitForTimeout(400);
    if ((await p.textContent("#szTyt")) !== "Kto wygrywa") { zle++; console.log("nie wraca do trwającego tygodnia"); }
    await p.click('#lid [data-tab="w"]'); await p.waitForTimeout(300);
    if (!(await p.$('iframe[src*="tab=w"]'))) { zle++; console.log("lider nie otwiera tabeli tygodnia"); }
  }),
  () => run("pusty", { viewport: { width: 1920, height: 1080 } }, async (p, z) => { await z("gosc"); }, stan({ pusty: true, t: chwila(DZIEN, 20, 5) }), false),
  // sezon czeka na 20:00: karta nie wpuszcza na skocznię, a o 20:00 sama się odblokowuje
  () => run("przed", { viewport: { width: 1920, height: 1080 } }, async (p, z) => {
    const ok = (w, co) => { if (!w) { zle++; console.log("przed startem:", co); } }, b = "#szKar .playbtn";
    await p.click('.sk[data-id="own-23"]'); await p.waitForTimeout(400); await z("karta");
    ok((await p.isDisabled(b)) && (await p.textContent(b)).startsWith("Można od 20:00"), "karta: " + (await p.textContent(b)));
    ok(!(await p.$("#szczyt [data-skacz]")) && !(await p.locator("#szczyt .sk.swieci").count()), "da się skakać albo coś świeci");
    await p.waitForFunction(() => document.querySelector("#szKar [data-skacz]"), null, { timeout: 15000 }).catch(() => ok(false, "o 20:00 nic się nie odblokowało"));
    ok((await p.locator("#szczyt .sk.swieci").count()) > 0, "o 20:00 nic nie świeci"); ok((await p.textContent("#szKoniec")).startsWith("Koniec za"), "nagłówek dalej czeka"); await z("po");
  }, stan({ pusty: true, t: ZAS.od - 6 })),
  () => run("przedtel", TEL, async (p, z) => { await z("strona"); await p.tap('.sk[data-id="own-21"]'); await p.waitForTimeout(900); await z("karta"); }, stan({ pusty: true, t: ZAS.od - 5 * 3600 })),
  () => run("bezmapy", { viewport: { width: 1920, height: 1080 } }, async (p, z) => { await z("strona"); if (await p.isVisible("#szczyt")) { zle++; console.log("sekcja widoczna bez mapy"); } }, { start: false }),
  () => run("tel", TEL, async (p, z) => { await z("calosc", { fullPage: true }); await p.tap("#szczyt .lista summary"); await p.waitForTimeout(200); await (await p.$("#szczyt .lista")).scrollIntoViewIfNeeded(); await z("lista"); await (await p.$("#szTz")).scrollIntoViewIfNeeded(); await z("tabela"); await p.tap('.sk[data-id="own-21"]'); await p.waitForTimeout(900); await z("karta"); }),
];
await Promise.all(Array.from({ length: 5 }, async () => { while (PROBY.length) await PROBY.shift()(); }));
console.log(zle ? "PROBLEMÓW: " + zle : "bez błędów");
await b.close(); server.close(); process.exit(zle ? 1 : 0);

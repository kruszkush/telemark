// Zegar, liczniki i nagroda na stronie (d2jsp/strona-glowna/zarobek.js). Uruchom: node --test scripts/zarobek.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const modul = { exports: {} };
new Function("module", readFileSync(new URL("../d2jsp/strona-glowna/zarobek.js", import.meta.url), "utf8"))(modul);
const Z = modul.exports;
const PN = Date.parse("2027-01-12T00:00:00+01:00") / 1000,
  H = 3600;
const odc = [
  [16, 20],
  [44, 48],
].map(([a, b]) => ({ od: PN + a * H, do: PN + b * H, naGodzine: 200 }));
const zwykle = (s) => s.replaceAll("\u00a0", " ");

test("zegar: odlicza do startu, w trakcie sekundy, po ostatnich godzinach nic nie obiecuje", () => {
  assert.deepEqual(Z.zegar(odc, PN + 3 * H), { k: "z3", podpis: "start zarobku za", tekst: "13 h", w: 0 });
  assert.deepEqual([Z.zegar(odc, PN + 13.75 * H).k, Z.zegar(odc, PN + 13.75 * H).tekst], ["z2", "2 h 15 min"]);
  assert.deepEqual([Z.zegar(odc, PN + 15.5 * H).k, Z.zegar(odc, PN + 15.5 * H).tekst], ["z1", "30 min"]);
  assert.deepEqual(Z.zegar(odc, PN + 16 * H), { k: "z0", podpis: "zarabia jeszcze", tekst: "4:00:00", w: 100 });
  assert.equal(Z.zegar(odc, PN + 20 * H - 3).tekst, "0:00:03");
  assert.equal(Z.zegar(odc, PN + 48 * H).k, "z4");
});
test("godziny na kartę: dziś, jutro, w trakcie, 24:00, koniec tygodnia", () => {
  assert.equal(zwykle(Z.godziny(odc, PN + 14 * H)), "dziś od 16:00 do 20:00, za 2 h");
  assert.equal(zwykle(Z.godziny(odc, PN + 19 * H)), "od 16:00 do 20:00, jeszcze 1 h");
  assert.equal(zwykle(Z.godziny(odc, PN + 21 * H)), "jutro od 20:00 do 24:00, za 23 h");
  assert.equal(Z.godziny([], PN), "w tym tygodniu już nie zarabia");
});
test("przyrost liczy tylko godziny świecenia", () => {
  assert.equal(Z.przyrost(odc, PN, PN + 86400), 800);
  assert.equal(Z.przyrost(odc, PN + 19 * H, PN + 45 * H), 400);
  assert.deepEqual([Z.tempo(odc, PN + 17 * H), Z.tempo(odc, PN + 21 * H)], [200, 0]);
});
test("licznik: setne tylko, gdy biegnie", () => {
  assert.equal(zwykle(Z.licz(2863.469, true)), "2 863,46");
  assert.equal(zwykle(Z.licz(2863.469, false)), "2 863");
});
test("skąd nagroda: odmiana i mieszane stawki", () => {
  const p = (...k) => ({
    start: 100,
    ile: 100 + k.reduce((s, [n, x]) => s + n * x, 0),
    kto: k.map(([n, x]) => ({ n, pkt: n * x })),
  });
  assert.equal(Z.skad(p()), "100 na start, nikt jeszcze nie dorzucił");
  assert.equal(Z.skad(p([1, 25])), "100 na start + 1 nieudany skok po 25");
  assert.equal(Z.skad(p([2, 25], [1, 25])), "100 na start + 3 nieudane skoki po 25");
  assert.equal(Z.skad(p([12, 25])), "100 na start + 12 nieudanych skoków po 25");
  assert.equal(Z.skad(p([4, 25], [1, 10])), "100 na start + 5 nieudanych skoków za 110");
});

test("duża nagroda: ponad 300 skrzynia, ponad 500 wielka z iskrami", () => {
  assert.deepEqual([100, 300, 325, 500, 525].map((n) => Z.nagroda(n).k), ["", "", "d1", "d1", "d2"]);
  assert.deepEqual([300, 500, 525].map((n) => Z.nagroda(n).html.split('class="isk"').length - 1), [0, 0, 3]);
});

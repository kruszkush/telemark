// Wyciąga z kodu gry prawdziwy kształt i kolory 23 skoczni do skocznie.json (uruchamiać z folderu gry: node proto/walka-o-skocznie/skocznie.mjs).
import { createServer } from "vite"; import { writeFileSync } from "node:fs";
const s = await createServer({ configFile: false, server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true }, logLevel: "error" });
const { OWN_HILL_SPECS } = await s.ssrLoadModule("/src/hills/own-hills.ts"), P = await s.ssrLoadModule("/src/sim/hill-profile.ts"), B = await s.ssrLoadModule("/src/sim/hill-setup.ts"), D = await s.ssrLoadModule("/src/render/scene-palette.ts");
const out = {};
for (const h of OWN_HILL_SPECS) {
  const p = B.buildHillProfile(h.profile.inrun, h.profile.landing), l = h.look, dac = D.sceneDac(l.skyRgb6), max = Math.max(...dac), rgb = (i) => [0, 1, 2].map((k) => Math.min(255, dac[i * 3 + k] * (max < 64 ? 4 : 1)));
  const a = l.inrun.platformStartXM, t = p.takeoffXM, y = (x) => (x <= t ? P.inrunYM(p, x) : P.landingYM(p, x)), dol = p.outrunStartXM, k = dol + (dol - t) * 0.28, r = (v) => Math.round(v * 10) / 10;
  out[h.id] = { n: h.name, k: h.kPointM, x0: r(a), prog: r(t), koniec: r(k), najazd: Array.from({ length: 25 }, (_, i) => r(P.inrunYM(p, a + ((t - a) * i) / 24))), zeskok: Array.from({ length: 41 }, (_, i) => r(P.landingYM(p, t + ((k - t) * i) / 40 + 0.001))),
    podpory: l.supports.map((q) => [q.fromXM, q.toXM]), gora: l.inrun.nearWallUpPx, dol: l.inrun.nearWallDownPx, sciana: [1, 3, 5].map((q) => rgb(l.inrun.wallColour + q)), belka: rgb(l.inrun.gateColour), banda: [1, 5].map((q) => rgb(l.marks.fenceColour + q)) };
}
writeFileSync(new URL("skocznie.json", import.meta.url), JSON.stringify(out)); for (const h of Object.values(out)) console.log(h.n, h.k, "ściana", h.sciana.join(" | "), "banda", h.banda.join(" | "), "belka", h.belka.join(), "podpory", h.podpory.length, "wys", h.najazd[0] - h.zeskok[40] | 0, "dł", (h.koniec - h.x0) | 0);
await s.close(); process.exit(0);

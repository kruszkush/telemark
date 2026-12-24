// Mapa „Walka o skocznie”: teren z wysokości rysowany od tyłu do przodu, w kolorach gry (src/render/palette.ts).
// Zwraca pozycje skoczni w % i funkcję malującą teren w kolorach właścicieli.
const MAPA = (() => {
  // Dwa układy tej samej mapy: szeroki na komputer i pionowy na telefon (te same 23 skocznie, trzy kolumny).
  let W, H, Y0, Y1, POZ, OZDOBY, U;
  // u: lewo–prawo, v: głębokość (0 tył, 1 przód); mamucie wysoko w górach, małe w dolinie
  const POZ_SZER = {
    "own-35": [0.535, 0.05], "own-34": [0.335, 0.13], "own-33": [0.74, 0.12], "own-32": [0.125, 0.2], "own-31": [0.915, 0.215],
    "own-30": [0.555, 0.255], "own-29": [0.245, 0.325], "own-28": [0.745, 0.33],
    "own-27": [0.082, 0.45], "own-26": [0.41, 0.408], "own-25": [0.9, 0.475], "own-24": [0.585, 0.473], "own-23": [0.245, 0.545],
    "own-22": [0.745, 0.6], "own-21": [0.422, 0.622], "own-20": [0.11, 0.678],
    "own-19": [0.9, 0.735], "own-3": [0.573, 0.678], "own-18": [0.287, 0.768], "own-17": [0.768, 0.832], "own-16": [0.44, 0.868],
    "own-15": [0.152, 0.883], "own-14": [0.63, 0.8835],
  };
  // telefon: [lewo–prawo, wysokość na obrazku w pikselach mapy]; pod skocznią są trzy linie opisu, więc rzędy są coraz niższe ku dołowi (małe skocznie), a środkowa kolumna przesunięta, żeby flagi i nazwy na siebie nie wchodziły
  const kolumna = (u, y, ids) => ids.map((n, i) => ["own-" + n, [u, y + i * 74 - i * (i - 1) * 0.9]]);
  const EKR_PION = Object.fromEntries([...kolumna(0.17, 72, [34, 32, 29, 27, 23, 20, 18, 15]), ...kolumna(0.5, 52, [35, 30, 26, 24, 21, 3, 16, 14]), ...kolumna(0.825, 72, [33, 31, 28, 25, 22, 19, 17])]);
  const PAL = {
    noc: { ramp: [[22, 27, 58], [30, 36, 74], [38, 46, 90], [47, 56, 106], [58, 68, 122], [74, 86, 142], [98, 112, 168]], niebo: [[4, 6, 24], [22, 28, 70]],
      drzewo: [[10, 26, 32], [16, 40, 42]], stok: [206, 214, 236], cien: [128, 140, 180], rozbieg: [40, 176, 200], slup: [52, 56, 72], banda: [176, 112, 44], lampa: [252, 248, 224] },
    dzien: { ramp: [[136, 140, 168], [158, 160, 184], [180, 182, 202], [200, 202, 218], [216, 218, 230], [230, 230, 240], [242, 242, 250]], niebo: [[112, 136, 222], [190, 204, 238]],
      drzewo: [[12, 52, 28], [28, 84, 44]], stok: [250, 250, 254], cien: [168, 172, 196], rozbieg: [40, 156, 180], slup: [92, 92, 104], banda: [168, 100, 36], lampa: [70, 66, 60] },
  };
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const gl = (t) => t * t * (3 - 2 * t);
  const szum = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = gl(x - i), b = gl(y - j);
    return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
  const gran = (x, y) => { let s = 0, a = 0.55, f = 1; for (let k = 0; k < 3; k++) { s += a * (1 - Math.abs(2 * szum(x * f + k * 17, y * f + k * 9) - 1)); a *= 0.5; f *= 2.05; } return s; };
  const garb = (u, c, w, h) => h * Math.max(0, 1 - Math.abs(u - c) / w) ** 1.25;
  function wys(u, v) {
    const e = Math.max(0, 1 - v / 0.42), szczyty = U.szczyty.reduce((q, [c, w, h]) => q + garb(u, c, w, h), 0);
    return e * e * (6 + szczyty) + gran(u * 4.4 * U.su, v * 3.4 * U.sv) * (26 * (1 - v) + 8) + szum(u * 2.6 * U.su + 7, v * 9 * U.sv) * (4 + 15 * Math.min(1, v * 2.2)) - 20;
  }
  const ekrY = (u, v) => Y0 + v * (Y1 - Y0) - wys(u, v);
  const szer = (k) => Math.round(27 + k * 0.083);

  // Skocznia z prawdziwego zapisu gry (skocznie.json z src/hills): kształt, podpory, kolor ścian rozbiegu, band i belki.
  function skocznia(put, x, y, w, G, noc, ziemia) {
    const s = w / (G.koniec - G.x0), H0 = Math.round((G.najazd[0] - G.zeskok[40]) * s), x0 = Math.round(x - w / 2), y0 = y - H0, j = noc ? 0.92 : 1;
    const c = (q) => q.map((v) => v * j), lin = (t, a) => { const q = Math.max(0, Math.min(a.length - 1.001, t * (a.length - 1))), i = Math.floor(q); return a[i] + (a[i + 1] - a[i]) * (q - i); };
    const wiersz = (X) => y0 + Math.round((G.najazd[0] - (X <= G.prog ? lin((X - G.x0) / (G.prog - G.x0), G.najazd) : lin((X - G.prog) / (G.koniec - G.prog), G.zeskok))) * s);
    const prog = wiersz(G.prog - 0.1), snieg = noc ? [214, 222, 242] : [252, 252, 255], cien = noc ? [140, 152, 190] : [188, 192, 212], slup = noc ? [66, 70, 88] : [104, 104, 116], g = w > 40 ? 4 : 3;
    for (const [a, b] of G.podpory) for (let i = Math.round((a - G.x0) * s); i <= Math.max(Math.round((a - G.x0) * s) + 1, Math.round((b - G.x0) * s)); i++)
      for (let q = wiersz(G.x0 + i / s) + 2; q <= Math.max(prog + Math.round((y - prog) * 0.4), ziemia(x0 + i)); q++) put(x0 + i, q, i === Math.round((a - G.x0) * s) ? slup.map((v) => v * 1.35) : slup);
    for (let i = 0; i <= w; i++) {
      const X = G.x0 + i / s, r = wiersz(X);
      if (X <= G.prog) { put(x0 + i, r - 2, c(G.sciana[2])); put(x0 + i, r - 1, c(G.sciana[1])); put(x0 + i, r, snieg); put(x0 + i, r + 1, c(G.sciana[2])); put(x0 + i, r + 2, c(G.sciana[1])); put(x0 + i, r + 3, c(G.sciana[0])); }
      else { put(x0 + i, r - 1, c(G.banda[1])); for (let q = 0; q < g; q++) put(x0 + i, r + q, q < g - 1 ? snieg : cien); put(x0 + i, r + g, c(G.banda[1])); put(x0 + i, r + g + 1, c(G.banda[0])); }
    }
    // reflektory: tu tylko zgaszone maszty, zapala je swiatla()
    const lampy = [0.06, 0.36, 0.66, 0.97].map((t) => [x0 + Math.round(t * w), wiersz(G.x0 + t * (G.koniec - G.x0))]);
    for (const [q, r] of lampy) { for (let k = 2; k < 7; k++) put(q, r - k, [74, 78, 98]); for (let k = -1; k <= 1; k++) put(q + k, r - 7, [58, 62, 84]); }
    return { lampy, x0, y0: y0 - 3, w, h: H0 + 3, stok: wiersz(G.x0 + 0.86 * (G.koniec - G.x0)) };
  }
  // zimowe drobiazgi: b biały, s cień, k czarny, m marchewka, c czerwony, d drewno, z okno, g gwiazda
  const FARBY = { b: [246, 248, 255], s: [186, 194, 222], k: [24, 22, 30], m: [255, 140, 40], c: [214, 40, 48], d: [122, 76, 40], e: [92, 56, 30], z: [255, 214, 96], g: [255, 226, 90] };
  const BALWAN = ["....ccc....", "...ccccb...", "..bbbbbb...", "...bbbbb...", "...bkbkb...", "...bbmmm...", "...bbbbs...", "..ccccccc..", "..bbbbbbcs.", "d.bbbkbbc.d", ".dbbbbbbbd.", "..bbbkbbs..", ".bbbbbbbss.", ".bbbbkbbss.", "..bbbbbss.."];
  const CHATKA = ["..............ee....", "........bb....ee....", "......bbbbbb..bb....", "....bbbbbbbbbbee....", "..bbbbbbbbbbbbbb....", "bbbbbbbbbbbbbbbbbb..", ".eddddddddddddde....", ".eddzzkzzdddeede....", ".eddzzkzzdddeede....", ".eddkkkkkdddeede....", ".eddzzkzzdddeezd....", ".eddzzkzzdddeede....", "bbbbbbbbbbbbbbbbbbb."];
  const CHOINKA = [".......g.......", "......ggg......"];
  const obraz = (put, x, y, w) => w.forEach((l, r) => [...l].forEach((z, i) => FARBY[z] && put(x - (l.length >> 1) + i, y - w.length + 1 + r, FARBY[z])));
  // su, sv: ile razy układ jest węższy i wyższy od szerokiego (żeby góry, plamy i odstępy miały tę samą wielkość w pikselach)
  const UKLADY = {
    szeroki: { W: 464, H: 414, Y0: 96, Y1: 416, su: 1, sv: 1.29, szczyty: [[0.487, 0.235, 64], [0.17, 0.2, 34], [0.86, 0.22, 40]], POZ: POZ_SZER, OZDOBY: [{ u: 0.345, v: 0.955, t: "balwan" }, { u: 0.915, v: 0.925, t: "chatka" }, { u: 0.862, v: 0.965, t: "choinka" }, { u: 0.655, v: 0.36, t: "balwan" }] },
    pionowy: { W: 185, H: 594, Y0: 68, Y1: 596, su: 185 / 464, sv: 520 / 242, szczyty: [[0.47, 0.42, 46], [0.08, 0.36, 22], [0.94, 0.36, 24]], EKR: EKR_PION, OZDOBY: [{ u: 0.36, v: 0.965, t: "balwan" }, { u: 0.88, v: 0.965, t: "chatka" }, { u: 0.73, v: 0.968, t: "choinka" }] },
  };
  function swierk(put, x, y, n, P) { for (let r = 0; r < n; r++) { const s = Math.floor((r % 3 + r / 2.2) / 1.5); for (let q = -s; q <= s; q++) put(x + q, y - n + r, P.drzewo[q < 0 ? 1 : 0]); } put(x, y, P.slup); }

  function rysuj(canvas, warstwa, HILLS, tryb, WYG, ozdoby, uklad = "szeroki") {
    U = UKLADY[uklad]; ({ W, H, Y0, Y1, POZ, OZDOBY } = U);
    if (U.EKR) POZ = Object.fromEntries(Object.entries(U.EKR).map(([id, [u, y]]) => { let v = 0; while (v < 1 && ekrY(u, v) < y) v += 0.002; return [id, [u, v]]; }));
    const P = PAL[tryb], noc = tryb === "noc";
    canvas.width = warstwa.width = W; canvas.height = warstwa.height = H;
    const g = canvas.getContext("2d"), img = g.createImageData(W, H), A = img.data, czyje = new Int8Array(W * H).fill(-1), bryla = new Int8Array(W * H).fill(-1), lampy = [];
    let akt = -1, bud = -1;
    const put = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; A[i] = c[0]; A[i + 1] = c[1]; A[i + 2] = c[2]; A[i + 3] = 255; bryla[y * W + x] = bud; if (akt >= -1) czyje[y * W + x] = akt; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = Math.floor(Math.min(1, y / 110) * 9) / 9; put(x, y, P.niebo[0].map((c, k) => c + (P.niebo[1][k] - c) * t)); }
    if (noc) { for (let k = 0; k < 120; k++) put(Math.floor(hash(k, 1) * W), Math.floor(hash(k, 2) * 90), [150 + 90 * hash(k, 3), 160 + 80 * hash(k, 3), 230]);
      for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y < 66) put(W - (W < 300 ? 20 : 44) + x, 26 + y, x > 3 || (x * 7 + y * 5) % 13 === 0 ? [196, 192, 172] : [236, 232, 208]); }
    const rzedy = 620, h = HILLS.map((q) => ({ ...q, u: POZ[q.id][0], v: POZ[q.id][1] }));
    const drzewa = [];
    for (let k = 0; k < 1500 * U.su * U.sv; k++) { const u = hash(k, 11), v = 0.16 + 0.84 * hash(k, 12); if (szum(u * 9 * U.su, v * 9 * U.sv) < 0.55 || OZDOBY.some((q) => Math.abs(q.u - u) * U.su < 0.045 && Math.abs(v - q.v) * U.sv < 0.07) || h.some((q) => Math.abs(q.u - u) * U.su < 0.058 && (v - q.v) * U.sv < 0.1 && (v - q.v) * U.sv > -0.13)) continue; drzewa.push({ u, v, n: Math.round(4 + v * 6 + hash(k, 13) * 3) }); }
    const rz = [...drzewa.map((d) => ({ v: d.v, d })), ...h.map((q) => ({ v: q.v + 0.04, q })), ...(ozdoby ? OZDOBY.map((o) => ({ v: o.v + 0.03, o })) : [])].sort((a, b) => a.v - b.v);
    let nr = 0; const poz = {}, gdzie = {};
    for (let r = 0; r <= rzedy; r++) {
      const v = r / rzedy;
      for (let x = 0; x < W; x++) {
        const u = x / W, y = Math.round(ekrY(u, v)); if (y >= H) continue;
        const e = 0.011, eu = e / U.su, ev = e / U.sv, du = wys(u + eu, v) - wys(u - eu, v), dv = wys(u, v + ev) - wys(u, v - ev), Q = u * U.su, R = v * U.sv;
        const s = Math.max(0, Math.min(6, Math.floor(3.2 + du * 0.42 - dv * 0.17 + (szum(Q * 70, R * 60) - 0.5) * 0.45)));
        let best = 9, bi = 0; const wu = Q + (szum(Q * 14, R * 14) - 0.5) * 0.05, wv = R + (szum(Q * 14 + 50, R * 14) - 0.5) * 0.07;
        for (let i = 0; i < h.length; i++) { const a = (h[i].u * U.su - wu) * 1.55, b = h[i].v * U.sv - wv - 0.03, d = a * a + b * b; if (d < best) { best = d; bi = i; } }
        akt = bi; for (let q = 0; q < 3; q++) put(x, y + q, P.ramp[s]);
      }
      akt = -1; // skocznie i drzewa zostają w swoich kolorach
      while (nr < rz.length && rz[nr].v <= v) { const o = rz[nr++], m = o.d || o.q || o.o, x = Math.round(m.u * W), y = Math.round(ekrY(m.u, m.v));
        if (o.d) swierk(put, x, y, m.n, P); else if (o.o) { if (m.t === "balwan") obraz(put, x, y, BALWAN); else if (m.t === "chatka") { obraz(put, x, y, CHATKA); gdzie.dym = [x + 5, y - 14]; } else { swierk(put, x, y, 24, P); obraz(put, x, y - 23, CHOINKA); gdzie.choinka = [x, y]; } } else { bud = h.indexOf(m); const b = skocznia(put, x, y, szer(m.k), WYG[m.id], noc, (X) => { let q = H; for (let k = 0; k <= 20; k++) q = Math.min(q, ekrY(X / W, m.v * k / 20)); return Math.round(q) + 2; }); lampy[bud] = b.lampy; bud = -1; poz[m.id] = { x: x / W * 100, gora: b.y0 / H * 100, dol: (y + 6) / H * 100, w: b.w / W * 100, stok: (b.stok + 1) / H * 100 }; } }
    }
    g.putImageData(img, 0, 0);
    const wg = warstwa.getContext("2d");
    function koloruj(kolorSkoczni, moc = 1) { // teren właściciela: lekki kolor w środku, mocna granica
      const o = wg.createImageData(W, H), B = o.data, kol = h.map((q) => kolorSkoczni(q.id));
      const kl = (x, y) => (x < 0 || y < 0 || x >= W || y >= H || czyje[y * W + x] < 0 ? null : kol[czyje[y * W + x]]);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = kl(x, y); if (!c) continue;
        const gr = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const d = kl(x + a, y + b); return d && d !== c; });
        const i = (y * W + x) * 4; B[i] = c[0]; B[i + 1] = c[1]; B[i + 2] = c[2]; B[i + 3] = gr ? 225 : Math.round((noc ? 84 : 78) * moc); }
      wg.putImageData(o, 0, 0);
    }
    // Skocznie, które teraz zarabiają: zapalone reflektory i jasny śnieg. Pozostałe są przygaszone.
    function swiatla(plotno, swieci) {
      plotno.width = W; plotno.height = H; const sg = plotno.getContext("2d"), o = sg.createImageData(W, H), B = o.data;
      const p = (x, y, c, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; if (B[i + 3] >= a && a < 255) return; B[i] = c[0]; B[i + 1] = c[1]; B[i + 2] = c[2]; B[i + 3] = a; };
      const on = h.map((q) => swieci(q.id));
      for (let i = 0; i < bryla.length; i++) if (bryla[i] >= 0 && !on[bryla[i]]) p(i % W, Math.floor(i / W), [8, 11, 40], 150);
      h.forEach((q, n) => { if (!on[n]) return;
        for (const [x, y] of lampy[n]) for (let b = -24; b <= 24; b++) for (let a = -24; a <= 24; a++) { const d = Math.hypot(a, b * 1.15), m = d < 5 ? 190 : d < 9 ? 135 : d < 14 ? 88 : d < 19 ? 50 : d < 24 ? 24 : 0; if (!m) continue; const X = x + a, Y = y - 5 + b; if (X >= 0 && X < W && Y >= 0 && Y < H) p(X, Y, [255, 222, 120], bryla[Y * W + X] === n ? Math.round(m * 0.35) : m); }
        for (const [x, y] of lampy[n]) { for (let k = 2; k < 7; k++) p(x, y - k, [150, 150, 160], 255); for (let k = -1; k <= 1; k++) { p(x + k, y - 7, [255, 255, 240], 255); p(x + k, y - 8, [255, 244, 180], 255); } }
      });
      sg.putImageData(o, 0, 0);
    }
    return { poz, koloruj, gdzie, swiatla };
  }
  // Ruch na mapie: śnieg w dwóch warstwach, dym z chatki, lampki na choince i co jakiś czas sanie Mikołaja.
  function ruch(canvas, gdzie, ozdoby) {
    canvas.width = W; canvas.height = H; const g = canvas.getContext("2d"), pl = Array.from({ length: 150 }, (_, k) => ({ x: hash(k, 21) * W, y: hash(k, 22) * H, v: 9 + 15 * hash(k, 23), f: hash(k, 24) * 6, d: hash(k, 25) > 0.72 ? 2 : 1 }));
    const p = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    function sanie(x, y, t) {
      for (let r = 0; r < 3; r++) { const a = x - r * 11, b = y + Math.round(Math.sin(t * 5 - r) * 1.2), n = Math.floor(t * 8 + r) % 2; p(a, b, 6, 2, "#9a6a3c"); p(a + 5, b - 2, 2, 2, "#9a6a3c"); p(a + 5, b - 4, 1, 2, "#d8c49a"); p(a + 7, b - 4, 1, 1, "#d8c49a"); p(a + (n ? 0 : 1), b + 2, 1, 2, "#6e4a28"); p(a + (n ? 5 : 4), b + 2, 1, 2, "#6e4a28"); if (!r) p(a + 7, b - 1, 1, 1, "#ff3b3b"); p(a - 5, b, 5, 1, "#c9a24a"); }
      const q = x - 42; p(q, y - 1, 11, 4, "#c8283a"); p(q - 1, y - 4, 2, 5, "#c8283a"); p(q - 1, y + 4, 14, 1, "#e8c24a"); p(q + 1, y - 4, 4, 4, "#8a5a2c"); p(q + 6, y - 5, 4, 5, "#e23444"); p(q + 7, y - 8, 3, 2, "#f4d2b4"); p(q + 7, y - 6, 3, 2, "#fff"); p(q + 6, y - 10, 4, 2, "#e23444"); p(q + 5, y - 9, 1, 1, "#fff");
    }
    return (t) => {
      g.clearRect(0, 0, W, H);
      if (ozdoby) {
        const s = t % 48; if (s > 5 && s < 31) { const x = -10 + (s - 5) * 21, q = (a, b) => gl(Math.max(0, Math.min(1, (x - a) / (b - a)))); sanie(x, (W < 300 ? 12 : 40 - 28 * q(185, 250) + 14 * q(330, 420)) + Math.sin(s * 0.7) * 2, t); }
        if (gdzie.dym) for (let k = 0; k < 5; k++) { const a = (t * 0.35 + k / 5) % 1; g.globalAlpha = 0.5 * (1 - a); p(gdzie.dym[0] + Math.sin(a * 6 + k) * 2 + a * 5, gdzie.dym[1] - a * 20, 2 + (a > 0.5), 2, "#dfe4f5"); } g.globalAlpha = 1;
        if (gdzie.choinka) for (let k = 0; k < 11; k++) { const r = 3 + k * 1.75, sz = 1 + r / 3.6; if (Math.floor(t * 1.6 + k * 1.7) % 3) p(gdzie.choinka[0] + Math.sin(k * 2.4) * sz, gdzie.choinka[1] - 22 + r, 1, 1, ["#ff4d4d", "#ffd84d", "#5ad1ff", "#ff8ae2"][k % 4]); }
      }
      g.globalAlpha = 0.85; for (const f of pl) p((f.x + Math.sin(t * 0.7 + f.f) * 5 + t * 3) % W, (f.y + t * f.v) % H, f.d, f.d, "#f4f6fc"); g.globalAlpha = 1;
    };
  }
  return { rysuj, ruch, skocznia };
})();

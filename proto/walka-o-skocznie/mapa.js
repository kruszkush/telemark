// Mapa „Walka o skocznie”: teren z wysokości rysowany od tyłu do przodu, w kolorach gry (src/render/palette.ts).
// Zwraca pozycje skoczni w % i funkcję malującą teren w kolorach właścicieli.
const MAPA = (() => {
  const W = 464, H = 336, Y0 = 96, Y1 = 338;
  // u: lewo–prawo, v: głębokość (0 tył, 1 przód); mamucie wysoko w górach, małe w dolinie
  const POZ = {
    "own-35": [0.535, 0.045], "own-34": [0.335, 0.13], "own-33": [0.74, 0.12], "own-32": [0.125, 0.2], "own-31": [0.915, 0.215],
    "own-30": [0.555, 0.255], "own-29": [0.245, 0.325], "own-28": [0.745, 0.33],
    "own-27": [0.07, 0.45], "own-26": [0.41, 0.42], "own-25": [0.9, 0.475], "own-24": [0.585, 0.485], "own-23": [0.245, 0.545],
    "own-22": [0.745, 0.6], "own-21": [0.425, 0.62], "own-20": [0.085, 0.675],
    "own-19": [0.9, 0.735], "own-3": [0.585, 0.74], "own-18": [0.265, 0.765], "own-17": [0.77, 0.84], "own-16": [0.43, 0.845],
    "own-15": [0.1, 0.855], "own-14": [0.6, 0.895],
  };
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
    const e = Math.max(0, 1 - v / 0.42), szczyty = garb(u, 0.535, 0.24, 62) + garb(u, 0.17, 0.2, 34) + garb(u, 0.86, 0.22, 40);
    return e * e * (6 + szczyty) + gran(u * 4.4, v * 3.4) * (26 * (1 - v) + 8) + szum(u * 2.6 + 7, v * 9) * (4 + 15 * Math.min(1, v * 2.2)) - 20;
  }
  const ekrY = (u, v) => Y0 + v * (Y1 - Y0) - wys(u, v);
  const szer = (k) => Math.round(17 + k * 0.095);

  function skocznia(put, x, y, k, P, noc) { // boczny widok: wieża, rozbieg, próg, zeskok z bandą, wybieg
    const w = szer(k), h = Math.round(w * 0.74), x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
    const prof = (t) => t < 0.36 ? 0.02 + 0.5 * (t / 0.36) ** 0.86 : t < 0.42 ? 0.53 : t < 0.86 ? 0.6 + 0.4 * Math.sin(((t - 0.42) / 0.44) * Math.PI / 2) ** 1.12 : 1;
    for (let i = 0; i <= w; i++) {
      const t = i / w, yy = y0 + Math.round(prof(t) * h);
      if (t < 0.42) {
        for (let q = 0; q < 2; q++) put(x0 + i, yy + q, P.rozbieg);
        put(x0 + i, yy + 2, P.rozbieg.map((c) => c * 0.6));
        if (i === 1 || i === 2 || i === Math.round(w * 0.22)) for (let q = yy + 3; q <= y + 1; q++) put(x0 + i, q, P.slup);
      } else {
        const g = 4 + Math.round(k / 90);
        put(x0 + i, yy - 1, P.banda);
        for (let q = 0; q < g; q++) put(x0 + i, yy + q, q < g - 2 ? P.stok : P.cien);
      }
    }
    for (let q = -3; q < 0; q++) { put(x0, y0 + q, P.slup); put(x0 + 1, y0 + q, P.slup); }
    if (noc) for (const t of [0.05, 0.5, 0.72, 0.95]) put(x0 + Math.round(t * w), y0 + Math.round(prof(t) * h) - 4, P.lampa);
    return { x0, y0: y0 - 3, w, h: h + 3 };
  }
  function swierk(put, x, y, n, P) { for (let r = 0; r < n; r++) { const s = Math.floor((r % 3 + r / 2.2) / 1.5); for (let q = -s; q <= s; q++) put(x + q, y - n + r, P.drzewo[q < 0 ? 1 : 0]); } put(x, y, P.slup); }

  function rysuj(canvas, warstwa, HILLS, tryb) {
    const P = PAL[tryb], noc = tryb === "noc";
    canvas.width = warstwa.width = W; canvas.height = warstwa.height = H;
    const g = canvas.getContext("2d"), img = g.createImageData(W, H), A = img.data, czyje = new Int8Array(W * H).fill(-1);
    let akt = -1;
    const put = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; A[i] = c[0]; A[i + 1] = c[1]; A[i + 2] = c[2]; A[i + 3] = 255; if (akt >= -1) czyje[y * W + x] = akt; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = Math.floor(Math.min(1, y / 110) * 9) / 9; put(x, y, P.niebo[0].map((c, k) => c + (P.niebo[1][k] - c) * t)); }
    if (noc) { for (let k = 0; k < 120; k++) put(Math.floor(hash(k, 1) * W), Math.floor(hash(k, 2) * 90), [150 + 90 * hash(k, 3), 160 + 80 * hash(k, 3), 230]);
      for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y < 66) put(420 + x, 26 + y, x > 3 || (x * 7 + y * 5) % 13 === 0 ? [196, 192, 172] : [236, 232, 208]); }
    const rzedy = 620, h = HILLS.map((q) => ({ ...q, u: POZ[q.id][0], v: POZ[q.id][1] }));
    const drzewa = [];
    for (let k = 0; k < 1500; k++) { const u = hash(k, 11), v = 0.16 + 0.84 * hash(k, 12); if (szum(u * 9, v * 9) < 0.55 || h.some((q) => Math.abs(q.u - u) < 0.058 && v - q.v < 0.1 && v - q.v > -0.13)) continue; drzewa.push({ u, v, n: Math.round(4 + v * 6 + hash(k, 13) * 3) }); }
    const rz = [...drzewa.map((d) => ({ v: d.v, d })), ...h.map((q) => ({ v: q.v + 0.04, q }))].sort((a, b) => a.v - b.v);
    let nr = 0; const poz = {};
    for (let r = 0; r <= rzedy; r++) {
      const v = r / rzedy;
      for (let x = 0; x < W; x++) {
        const u = x / W, y = Math.round(ekrY(u, v)); if (y >= H) continue;
        const e = 0.011, du = wys(u + e, v) - wys(u - e, v), dv = wys(u, v + e) - wys(u, v - e);
        const s = Math.max(0, Math.min(6, Math.floor(3.2 + du * 0.42 - dv * 0.17 + (szum(u * 70, v * 60) - 0.5) * 0.45)));
        let best = 9, bi = 0; const wu = u + (szum(u * 14, v * 14) - 0.5) * 0.05, wv = v + (szum(u * 14 + 50, v * 14) - 0.5) * 0.07;
        for (let i = 0; i < h.length; i++) { const a = (h[i].u - wu) * 1.55, b = h[i].v - wv - 0.03, d = a * a + b * b; if (d < best) { best = d; bi = i; } }
        akt = bi; for (let q = 0; q < 3; q++) put(x, y + q, P.ramp[s]);
      }
      akt = -1; // skocznie i drzewa zostają w swoich kolorach
      while (nr < rz.length && rz[nr].v <= v) { const o = rz[nr++], m = o.d || o.q, x = Math.round(m.u * W), y = Math.round(ekrY(m.u, m.v));
        if (o.d) swierk(put, x, y, m.n, P); else { const b = skocznia(put, x, y, m.k, P, noc); poz[m.id] = { x: x / W * 100, gora: b.y0 / H * 100, dol: (y + 4) / H * 100, w: b.w / W * 100 }; } }
    }
    g.putImageData(img, 0, 0);
    const wg = warstwa.getContext("2d");
    function koloruj(kolorSkoczni) { // teren właściciela: lekki kolor w środku, mocna granica
      const o = wg.createImageData(W, H), B = o.data, kol = h.map((q) => kolorSkoczni(q.id));
      const kl = (x, y) => (x < 0 || y < 0 || x >= W || y >= H || czyje[y * W + x] < 0 ? null : kol[czyje[y * W + x]]);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = kl(x, y); if (!c) continue;
        const gr = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const d = kl(x + a, y + b); return d && d !== c; });
        const i = (y * W + x) * 4; B[i] = c[0]; B[i + 1] = c[1]; B[i + 2] = c[2]; B[i + 3] = gr ? 225 : noc ? 84 : 78; }
      wg.putImageData(o, 0, 0);
    }
    return { poz, koloruj };
  }
  return { rysuj, W, H };
})();

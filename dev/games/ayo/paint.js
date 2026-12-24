// The picture: a carved board on a cloth, seen from above. Opaque paint, cut-paper pattern, ink line (brush.js is a page script, so its
// names -- T, paint, line, dab... -- are shared). The still part is painted once per screen size; seeds are drawn over it.
/* global T, use, paint, line, dab, inside, rect, reseed, lt, dk, mix */
const WOOD = mix(T.earth, T.yellow, .3), CARVED = dk(WOOD, .5);

/** Where everything goes. Portrait stands the board on end, so a house is never smaller than a thumb. */
export function layout(W, H) {
  const tall = H > W, top = tall ? 122 : 78, rim = 14, tray = tall ? Math.max(58, Math.min(110, W * .16)) : Math.max(76, Math.min(150, W * .1)), cols = tall ? 2 : 6, rows = tall ? 6 : 2;
  const cw = Math.min(tall ? 190 : 170, (W - 12 - 2 * tray - 2 * rim) / cols), ch = Math.min(tall ? 150 : 190, (H - top - 8 - 2 * rim) / rows);
  const bw = cw * cols + 2 * tray + 2 * rim, bh = ch * rows + 2 * rim, bx = (W - bw) / 2, by = top + (H - top - 8 - bh) / 2, x0 = bx + rim + tray, y0 = by + rim;
  const cell = (h) => { const mine = h < 6, k = mine ? h : 11 - h; const c = tall ? (mine ? 1 : 0) : k, r = tall ? 5 - k : mine ? 1 : 0; return { x: x0 + c * cw, y: y0 + r * ch, w: cw, h: ch, cx: x0 + (c + .5) * cw, cy: y0 + (r + .5) * ch }; };
  const houses = Array.from({ length: 12 }, (_, h) => cell(h)), pad = 9;
  const trays = [{ x: x0 + cw * cols + pad - 4, y: by + rim, w: tray - pad, h: ch * rows }, { x: bx + rim - 4, y: by + rim, w: tray - pad, h: ch * rows }];
  const rx = cw / 2 - 7, ry = ch / 2 - 7, size = Math.min(rx, ry) * .235;
  return { W, H, tall, top, board: { x: bx, y: by, w: bw, h: bh }, houses, trays, rx, ry, seed: size };
}
const oval = (cx, cy, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + .012 * Math.sin(a * 3 + cx); return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
const slab = (x, y, w, h, r) => [[x + r, y, 1], [x + w - r, y, 1], [x + w, y + r, 1], [x + w, y + h - r, 1], [x + w - r, y + h, 1], [x + r, y + h, 1], [x, y + h - r, 1], [x, y + r, 1]];

/** Cloth: rows of cut-paper leaves and dots in three tins, laid edge to edge. */
function cloth(W, H) {
  const base = mix(T.blue, T.green, .25), pale = lt(T.blue, .62);
  paint(rect(0, 0, W, H), base, { coat: .8, dir: 4, bw: 16 });
  const s = 58;
  for (let r = 0; r * s < H + s; r++) for (let c = 0; c * s < W + s; c++) {
    const x = c * s + (r % 2 ? s / 2 : 0), y = r * s, col = (r + c) % 3 ? pale : T.yellow;
    for (const d of [-1, 1]) paint([[x, y, 1], [x + d * 9, y - 12], [x + d * 24, y - 13, 1], [x + d * 17, y - 2]], col, { coat: 0 });
    for (const d of [-1, 1]) paint([[x, y + 3, 1], [x + d * 6, y + 9], [x + d * 3, y + 19, 1], [x, y + 10]], col, { coat: 0 });
    dab(x, y - 17, 3.2, 3.2, T.white);
  }
}
/** A chip-carved border: small triangles, point to point, along a line. */
function chips(x0, y0, x1, y1, w) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 13)), ux = (x1 - x0) / n, uy = (y1 - y0) / n, m = Math.hypot(ux, uy), nx = -uy / m * w, ny = ux / m * w;
  for (let i = 0; i < n; i++) { const x = x0 + ux * i, y = y0 + uy * i, up = i % 2; paint(up ? [[x, y, 1], [x + ux, y + uy, 1], [x + ux / 2 + nx, y + uy / 2 + ny, 1]] : [[x + nx, y + ny, 1], [x + ux + nx, y + uy + ny, 1], [x + ux / 2, y + uy / 2, 1]], CARVED, { coat: 0 }); }
}
export function still(ctx, L) {
  use(ctx); reseed(11);
  const { x, y, w, h } = L.board, inkW = 4.5;
  cloth(L.W, L.H);
  paint(slab(x + 5, y + 7, w, h, 20), dk(T.blue, .62), { coat: 0 }); // shadow, one hard shape
  const wood = slab(x, y, w, h, 20);
  paint(wood, WOOD, { dir: L.tall ? 90 : 0, bw: 9, coat: 1.3 });
  inside(wood, () => { // grain, following the plank
    const n = 15, along = L.tall ? h : w, across = L.tall ? w : h;
    for (let i = 1; i < n; i++) { const o = across * i / n, b = 5 * Math.sin(i * 2.1), p = [[-5, o], [along * .3, o + b], [along * .65, o - b], [along + 5, o + b * .4]].map(([a, c]) => (L.tall ? [x + c, y + a] : [x + a, y + c])); line(p, dk(WOOD, .2), 1.6); }
  });
  chips(x + 20, y + 4, x + w - 20, y + 4, 6); chips(x + 20, y + h - 10, x + w - 20, y + h - 10, 6);
  line(wood, T.black, inkW, { closed: true, even: true });
  // the ink line round a hollow is a slightly larger black shape under the paint: no join shows
  const hollow = (shape, inner, ring, edge) => {
    paint(edge(0), T.black, { coat: 0 }); paint(shape, ring, { coat: .5 }); paint(edge(1), T.black, { coat: 0 });
    paint(inner(0, 1), CARVED, { coat: .7, dir: 20 }); inside(inner(0, 1), () => paint(inner(5, .86), dk(WOOD, .3), { coat: .6, dir: 20 }));
  };
  L.houses.forEach((c, i) => hollow(oval(c.cx, c.cy, L.rx, L.ry), (d, k) => oval(c.cx, c.cy + d, (L.rx - 7) * k, (L.ry - 7) * k), i < 6 ? T.red : T.blue, (n) => oval(c.cx, c.cy, L.rx + (n ? -5 : 2), L.ry + (n ? -5 : 2))));
  L.trays.forEach((t, p) => hollow(slab(t.x, t.y, t.w, t.h, 16), (d, k) => { const m = 6 + (1 - k) * 40; return slab(t.x + m, t.y + m + d, t.w - 2 * m, t.h - 2 * m, 12); }, p ? T.blue : T.red, (n) => { const m = n ? 4 : -2; return slab(t.x + m, t.y + m, t.w - 2 * m, t.h - 2 * m, n ? 14 : 17); }));
}
/** Six seeds, no two alike: smooth grey-green stones with one hard highlight. */
export function seedSprites(r, dpr) {
  return Array.from({ length: 6 }, (_, i) => {
    const c = document.createElement('canvas'), s = Math.ceil(r * 2.8); c.width = c.height = s * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(s / 2, s / 2); use(g); reseed(31 + i * 7);
    const col = [T.grey, lt(T.grey, .35), mix(T.grey, T.green, .22), mix(T.grey, T.yellow, .16), dk(T.grey, .1), lt(T.grey, .15)][i], turn = i * 47;
    const egg = (a, b, c, x = 0, y = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, 7); g.fill(); };
    egg(r * 1.05, r * .97, T.black); egg(r * .9, r * .82, dk(col, .18)); egg(r * .74, r * .66, col, -r * .1, -r * .12); dab(-r * .3, -r * .34, r * .24, r * .15, T.white, -35);
    return { c, s };
  });
}
/** The rings that say "this one can be played" and "this one is being played". */
export function ring(g, c, L, col, w, grow = 0) { g.strokeStyle = T.black; g.lineWidth = w + 4; g.beginPath(); g.ellipse(c.cx, c.cy, L.rx - 3 + grow, L.ry - 3 + grow, 0, 0, 7); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
export const TIN = T;

// The set: a family compound in the afternoon. A storey house with a balcony, a paved yard, block walls, a green gate.
import { Build, T, lt, dk, mix, rg, front, right, left, box, ground, gline, stand, patch } from './kit.js';
export const EDGE = { x: 2.8, z0: -3.3, z1: 1.55 };
export function stage() {
  const b = new Build(), X = EDGE.x, Z0 = EDGE.z0, Z1 = EDGE.z1, wall = lt(T.yellow, .5), trim = T.white, block = lt(T.earth, .5);
  // sky: long dry strokes, one over another; then the town on its hills
  const sky = lt(T.grey, .42); for (let i = 0; i < 64; i++) { const y = rg(-1, 12), x = rg(-13, 13), w = rg(4, 9), z = -11 + i * .008; b.q([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + rg(.4, 1), z], [x - w / 2, y + rg(.4, 1), z], 'stroke', mix(sky, i % 3 ? T.white : T.blue, rg(.05, .24)), { fx: i % 2 }); }
  for (const s of [-1, 1]) stand(b, 'town', s * 8.6, -.34, -9.6 + s * .02, 2.4, { fx: s > 0 }); stand(b, 'mango', -2.75, .1, -4.6, 1.22); stand(b, 'tank', 2.75, .1, -4.4, 1.95);
  // rough grass all round, so the yard stands on something
  const grass = mix(mix(T.green, T.yellow, .3), T.grey, .45); b.q([-22, -.35, 7], [22, -.35, 7], [22, -.35, -9.7], [-22, -.35, -9.7], 'solid', grass); for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = s * rg(3.2, 9), z = rg(-8.6, 3); gline(b, x, z, x + s * rg(1, 2.6), z + rg(-.1, .1), rg(.2, .5), mix(grass, i % 3 ? T.yellow : T.green, rg(.08, .25)), -.34 + i * .0006, 'stroke'); }
  // the yard and the block it stands on
  const n = 5, m = 5; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) ground(b, -X + 2 * X * i / n, -X + 2 * X * (i + 1) / n, Z0 + (Z1 - Z0) * j / m, Z0 + (Z1 - Z0) * (j + 1) / m, 0, 'pave', mix(T.earth, T.white, .34 + (i + j) % 2 * .05));
  for (let i = 0; i < 16; i++) { const x = rg(-2.3, 2.1), z = rg(-2, 1.3); gline(b, x, z, x + rg(.5, 1.3), z + rg(-.08, .08), rg(.08, .2), mix(T.earth, T.white, i % 2 ? .52 : .2), .004 + i * .0004, 'stroke'); }
  for (const [x0, x1, z0, z1] of [[-X, X, Z1 - .16, Z1], [-X, -X + .14, Z0, Z1], [X - .14, X, Z0, Z1]]) ground(b, x0, x1, z0, z1, .014, 'plaster', trim); gline(b, -X, Z1 - .16, X, Z1 - .16, .03, T.black, .02);
  const F = front(b, -X, -.34, Z1); F.wall(0, 0, 2 * X, .34, mix(T.red, T.earth, .4)).frame(0, 0, 2 * X, .34, .035); right(b, X, -.34, Z1).wall(0, 0, Z1 - Z0, .34, mix(T.red, T.earth, .4)); left(b, -X, -.34, Z0).wall(0, 0, Z1 - Z0, .34, mix(T.red, T.earth, .4));
  // the house: ground floor, balcony, upper floor, long-span roof
  const hx = 2.02, hz = -3.3, H1 = 2.5, H2 = 4.62; const f = front(b, -hx, 0, hz); box(b, -hx, hx, 0, H2, hz - 1.5, hz, wall, { top: 0 });
  f.put('plaster', 0, 0, 2 * hx, .62, { tint: T.red, d: .01 }).ln(0, .62, hx - .46, .62).ln(hx + .46, .62, 2 * hx, .62);
  f.put('door', hx - .44, .2, .88, 1.8).put('window', .28, .84, 1.02, .9).put('window', 2 * hx - 1.3, .84, 1.02, .9); f.put('door', hx - .42, H1 + .02, .84, 1.66).put('window', .3, H1 + .62, 1, .88).put('window', 2 * hx - 1.3, H1 + .62, 1, .88);
  right(b, hx, 0, hz).put('window', .3, H1 + .62, .9, .85); left(b, -hx, 0, hz - 1.5).put('window', .3, H1 + .62, .9, .85);
  box(b, -hx, hx, 0, .2, hz, -2.42, lt(T.grey, .3), { top: mix(T.red, T.earth, .35) }); box(b, -.6, .6, 0, .1, -2.42, -2.16, lt(T.grey, .3)); // the step up
  for (const x of [-1.9, -.68, .68, 1.9]) { box(b, x - .08, x + .08, .2, H1 - .14, -2.62, -2.46, trim, { top: 0, tile: 3, line: .024 }); box(b, x - .13, x + .13, .2, .34, -2.67, -2.41, trim, { line: .022 }); }
  box(b, -hx - .1, hx + .1, H1 - .14, H1, hz, -2.34, trim, { under: 1, top: lt(T.grey, .3) });
  const r = front(b, -hx - .06, H1, -2.4); for (let i = 0; i < 4; i++) r.put('rail', i * (hx * 2 + .12) / 4, 0, (hx * 2 + .12) / 4 + .02, .56, { t: .02 }); left(b, -hx - .06, H1, hz).put('rail', 0, 0, .9, .56); right(b, hx + .06, H1, -2.4).put('rail', 0, 0, .9, .56);
  for (const x of [-hx + .02, hx - .02]) box(b, x - .06, x + .06, H1, H2, -2.5, -2.38, trim, { top: 0, tile: 3, line: .022 });
  const e = .34, y0 = H2, y1 = 5.72, zf = -2.2, zb = hz - 1.7, zr = (zf + zb) / 2, L = hx + e, rx = hx - .75, roof = mix(T.red, T.earth, .15); // four slopes to a ridge
  b.q([-L, y0, zf - .03], [L, y0, zf - .03], [rx, y1, zr - .03], [-rx, y1, zr - .03], 'solid', roof); for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) { const P = (u, w) => [(-L + 2 * L * u) * (1 - w) + (-rx + 2 * rx * u) * w, y0 + (y1 - y0) * w, zf + (zr - zf) * w], u = i / 10, u2 = (i + 1) / 10, w = j / 3, w2 = (j + 1) / 3; b.q(P(u, w), P(u2, w), P(u2, w2), P(u, w2), 'roof', lt(roof, .1), { uv: [i % 2 / 2, i % 2 / 2 + .5] }); }
  b.q([L, y0, zf], [L, y0, zb], [rx, y1, zr], [rx, y1, zr], 'roof', roof, { t: .3 }); b.q([-L, y0, zb], [-L, y0, zf], [-rx, y1, zr], [-rx, y1, zr], 'roof', lt(roof, .2)); b.q([-L, y0, zb], [L, y0, zb], [L, y0, zf], [-L, y0, zf], 'solid', trim, { t: .45 });
  front(b, -L, y0 - .13, zf + .01).put('plaster', 0, 0, 2 * L, .15, { tint: trim }).frame(0, 0, 2 * L, .15, .026); right(b, L, y0 - .13, zf).put('plaster', 0, 0, zf - zb, .15, { tint: trim }); left(b, -L, y0 - .13, zb).put('plaster', 0, 0, zf - zb, .15, { tint: trim }); front(b, -rx, y1, zr).ln(0, 0, 2 * rx, 0, .06, T.black, .02);
  const hip = (x0, x1) => b.q([x0, y0, zf + .01], [x0 + .035, y0, zf + .01], [x1 + .035, y1, zr + .01], [x1, y1, zr + .01], 'solid', T.black); hip(-L, -rx); hip(L - .035, rx - .035);
  // walls round the yard, pierced blocks along the top; the gate in the right one
  const run = (x0, x1, z0, z1, F, len) => { box(b, x0, x1, 0, 1.1, z0, z1, block, {}); for (let i = 0; i < Math.round(len / .4); i++) F.put('breeze', i * len / Math.round(len / .4), 1.1, len / Math.round(len / .4), .4, { d: 0 }); };
  const lw = -X + .16, rw = X - .16, zl = .35; run(-X, lw, Z0, zl, right(b, lw - .03, 0, zl), zl - Z0); box(b, -X, lw, 1.5, 1.6, Z0, zl, trim, { under: 1 });
  run(rw, X, Z0, -2.1, left(b, rw + .03, 0, Z0), 1.2); box(b, rw, X, 1.5, 1.6, Z0, -2.1, trim, { under: 1 });
  for (const z of [-2.1, .18]) { box(b, rw - .06, X + .02, 0, 2.05, z, z + .26, wall, { tile: 3 }); box(b, rw - .12, X + .08, 2.05, 2.16, z - .06, z + .32, trim, { under: 1 }); } left(b, rw + .03, .04, -1.84).put('gate', 0, 0, 2.02, 2.1);
  for (const [x0, x1] of [[-X, -hx], [hx, X]]) { box(b, x0, x1, 0, 1.5, Z0 - .16, Z0, block, {}); box(b, x0, x1, 1.5, 1.6, Z0 - .2, Z0 + .04, trim, { under: 1 }); }
  // what grows and what lies about
  const wash = right(b, lw + .02, 0, -.6); stand(b, 'boug', -2.42, 1.08, -2.95, 1.05); for (const [z, s] of [[-2.1, .9], [-1.1, 1.05], [-.2, .85]]) { const w = 1.24 * s; right(b, lw + .07, 1.02, z + w / 2).put('boug', 0, 0, w, .82 * s, { t: .06 }); }
  for (const [c, x, z, s] of [['croton', -2.3, -1.9, .86], ['tongue', -2.33, -.35, .8], ['croton', 2.28, -2.4, .84], ['tongue', 1.42, -2.55, .62], ['tongue', -1.4, -2.55, .62], ['croton', 2.3, .72, .8]]) { const y = Math.abs(x) < 1.5 ? .205 : .006; patch(b, x + .08, z, .5 * s, .32 * s, y + .004, dk(T.earth, .5)); stand(b, c, x, y, z, s); }
  patch(b, 1.8, 1.05, .24, .14, .008, dk(T.earth, .5)); stand(b, 'ball', 1.76, .008, 1.05, .95);
  // two crates of minerals by the wall, painted boxes
  for (const [x, y, z, c] of [[-2.42, 0, .62, T.red], [-2.4, .27, .64, T.yellow]]) { box(b, x - .2, x + .2, y, y + .25, z - .15, z + .15, c, { line: .022 }); front(b, x - .2, y, z + .15).put('plaster', .1, .08, .2, .09, { tint: T.white, d: .012 }); }
  return b;
}

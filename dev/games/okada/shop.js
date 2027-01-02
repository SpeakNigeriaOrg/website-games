// A shop in Okada Dash. It stands at the kerb and faces the traffic: shelves full of the one thing it sells, more of it in front, and the thing itself, cut out of board and painted,
// standing on the roof as tall as the shop. Over the awning is a plank of lozenges; its other side has the word, and it turns when somebody has stopped.
import { Build, THREE, face, box, gl, material, rn, rg, reseedK } from '../road/kit.js';
import { rib, con, WALL as C } from '../road/world.js';
import { LANE, KERB } from './town.js';
const W = 3.7, D = 2.3, K = T.black, wood = mix(T.earth, T.yellow, .25);
export const SIGN = { w: 4.7, y: 3.76, x: 4.95 }; // the cut-out: how wide, where its foot is, how far from the middle of the road
const PAINT = [[T.blue, T.white, T.red], [T.yellow, T.red, T.white], [C.turq, T.white, T.blue], [mix(T.red, T.white, .12), T.white, T.yellow], [T.green, T.yellow, T.white], [C.pink, T.blue, T.white]]; // wall, two awning colours
const LOW = ['ibusun_bed', 'ilekun_door']; // too big to stand about in front as well
/** The still parts of a shop for a word: { base, goods }, geometry for the road's sheet and for the goods' sheet. side: -1 left of the road, 1 right. */
export function buildShop(id, n, side) {
  const b = new Build(), G = new Build(), [wall, a1, a2] = PAINT[n % 6], x0 = side > 0 ? KERB + .1 : -KERB - .1 - W, x1 = x0 + W; reseedK(31 * (n + 1));
  box(b, x0 - .15, x1 + .15, 0, .26, -D, .95, con, { line: .035 }); box(b, x0, x1, .26, 3.72, -D, 0, wall, { line: .05 });
  const F = face(b, x0, 0, 0, 'z'), g = face(G, x0, 0, 0, 'z'), S = side < 0 ? face(b, x1, 0, 0, 'l') : face(b, x0, 0, -D, 'r'), s = side < 0 ? face(G, x1, 0, 0, 'l') : face(G, x0, 0, -D, 'r');
  for (let i = 0; i < 5; i++) F.put('dry', rg(0, W - 1.6), rg(.3, .8), 1.5, .3, { tint: rn() < .5 ? lt(wall, .25) : dk(wall, .12), d: .012, t: 0 });
  g.put('stock_' + id, .14, 1.06, W - .28, 1.6, { d: .05, t: 0 }); s.put('stock_' + id, .14, 1.06, D - .28, 1.6, { d: .03, uv: [0, 0, .62, 1] }); S.frame(.14, 1.06, D - .28, 1.6, .05, K, .05);
  box(b, x0 - .06, x1 + .06, .94, 1.08, 0, .34, wood, { line: .035, top: lt(wood, .2) });
  const n_ = 9, y0 = 3.02, y1 = 2.72, z1 = 1.05; for (let i = 0; i < n_; i++) { const u0 = x0 - .12 + (W + .24) * i / n_, u1 = x0 - .12 + (W + .24) * (i + 1) / n_, c = i % 2 ? a1 : a2; b.q([u0, y1, z1], [u1, y1, z1], [u1, y0, 0], [u0, y0, 0], 'plaster', c); b.q([u0 + .03, y1 - .24, z1 + .02], [u1 - .03, y1 - .24, z1 + .02], [u1, y1, z1], [u0, y1, z1], 'plaster', c, { t: .14 }); }
  const A = face(b, x0 - .12, 0, z1 + .03, 'z'); A.ln(0, y1, W + .24, y1, .04); for (let i = 0; i < n_; i++) { const u = (W + .24) * i / n_; A.ln(u + .03, y1 - .24, u + (W + .24) / n_ - .03, y1 - .24, .04); A.ln(u, y1 - .2, u, y1, .03); } for (const x of [x0 - .12, x1 + .12]) rib(b, [x, y1, z1], [x, y0, 0], .05);
  for (const x of [x0 - .02, x1 + .02]) { const p = face(b, x - .05, 0, z1 - .1, 'z'); p.put('plank', 0, .2, .1, y1 - .2, { tint: mix(wood, K, .3), uv: [.05, 0, .16, 1], t: 0 }); p.ln(0, .2, 0, y1, .03); p.ln(.1, .2, .1, y1, .03); }
  // what holds the cut-out up
  const c = side * SIGN.x; for (const e of [-.55, 1.1]) { const p = face(b, c + e * side - .07, 0, -.34, 'z'); p.put('solid', -.02, 3.6, .18, 2.3, { tint: K, t: 0 }); p.put('plank', .01, 3.6, .12, 2.27, { tint: wood, uv: [.05, 0, .16, 1], t: 0, d: .03 }); } const r = face(b, c - 1.7, 0, -.3, 'z'); r.put('solid', 0, 3.68, 3.4, .2, { tint: K, t: 0 }); r.put('plank', .03, 3.7, 3.34, .14, { tint: wood, uv: [0, .1, 1, .2], t: 0, d: .03 });
  if (!LOW.includes(id)) { const q = face(G, x0, .2, .8, 'z'); q.put('big_' + id, side > 0 ? .15 : W - 1.15, 0, 1, 1, { t: 0 }); q.put('big_' + id, side > 0 ? 1.15 : W - 2.1, 0, .9, .9, { t: 0, d: -.1, fx: 1 }); }
  return { base: b, goods: G };
}
/** The cut-out, its foot at the origin: the board's black edge thrown down and right, as a sign-writer throws a letter's shade. */
export function buildSign(id) { const G = new Build(), w = SIGN.w, f = face(G, -w / 2, 0, 0, 'z'); for (let i = 3; i > 0; i--) f.put('big_' + id, .035 * i, -.035 * i - .16, w, w, { tint: '#2a2422', t: 0, d: -.03 * i }); f.put('big_' + id, 0, -.16, w, w, { t: 0 }); return G; }
/** Where to stop: a box brushed on the lane. */
export function buildBay(side) { const b = new Build(), x = side * LANE, w = .95, c = T.yellow; reseedK(5); for (const e of [-w, w]) for (let i = 0; i < 2; i++) gl(b, x + e, 9 - i * 3.5, x + e, 5.4 - i * 3.5, .16, c, 'brush'); for (const z of [9, 2]) gl(b, x - w, z, x + w, z, .18, c, 'brush'); for (const z of [7.4, 5.9, 4.4]) for (const e of [0, 1]) { const q = (u, v) => [x + side * u, 0, z - v]; e ? b.q(q(.45, .55), q(.45, .9), q(-.35, 1.45), q(-.35, 1.1), 'solid', c) : b.q(q(-.35, 0), q(-.35, .35), q(.45, .9), q(.45, .55), 'solid', c); } return b; }
// ---- the plank
const made = new Map(), PW = 560, PH = 104;
/** The plank's two faces as materials: lozenges, and a word in the games' own Andika, painted like a sign. */
export function plankMaterial(word, n = 0) {
  const key = word ?? 'blank' + n % 6; if (made.has(key)) return made.get(key); const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const x = cv.getContext('2d'), was = g, [wall, a1] = PAINT[n % 6], ground = word ? T.white : dk(wall, .25), ink = word ? dk(T.blue, .35) : a1; use(x); reseed(n + 9);
  R(0, 0, PW, PH, ground, { dir: 2, bw: 10, coat: 1, k: 0 });
  if (word) { let px = 92; do { x.font = `700 ${px}px Andika`; px -= 2; } while (px > 30 && (x.measureText(word).width > PW - 60 || (() => { const m = x.measureText(word); return m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > PH - 20; })())); const m = x.measureText(word), X = (PW - m.width) / 2, Y = (PH + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; x.fillStyle = T.red; for (let i = 5; i > 0; i--) x.fillText(word, X + i, Y + i); x.fillStyle = ink; x.fillText(word, X, Y); }
  else for (let i = 0; i < 5; i++) { const X = PW / 2 + (i - 2) * 92; paint([[X, 20, 1], [X + 34, 52, 1], [X, 84, 1], [X - 34, 52, 1]], ink, { coat: .4 }); dab(X, 52, 9, 9, ground); }
  line(rect(3, 3, PW - 6, PH - 6), K, 7, { closed: 1, even: 1 }); use(was); const t = new THREE.CanvasTexture(cv); t.generateMipmaps = true; t.minFilter = 1008; t.anisotropy = 4; const mat = material(t); made.set(key, mat); return mat;
}
export const plankShape = () => { const b = new Build(); CELLS.whole = { u0: 0, u1: 1, v0: 1, v1: 0 }; const f = face(b, -1.78, -.33, 0, 'z'); f.put('whole', 0, 0, 3.56, .66, { t: 0 }); return b; };

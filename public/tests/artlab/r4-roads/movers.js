// Vehicles as painted boxes (or as flat boards, ?cars=cut) and people as boards (or as turned blocks, ?people=volume).
import { Build, face, tone, THREE, rn } from './kit.js';
import { rib } from './world.js';
const HOOD = mix(T.black, T.blue, .1);
const V = {
  taxi: { S: .0102, L: 370, lift: 12, side: ['taxiS', u => (9 + .87 * u) / 340, y => (14 + .87 * y) / 142], hw: (u, y) => y < 82 ? .78 : .78 - .2 * (y - 82) / 57, nu: 7, ys: [-12, 40, 82, 112, 140],
    pts: [[4, 4], [1, 44], [8, 60], [34, 70], [82, 80], [122, 127], [142, 137], [250, 138], [280, 131], [326, 86], [352, 78], [362, 62], [365, 4]], f: 6, r: 8, front: ['taxiF', y => (2 + (y + 12) * .77) / 124], back: ['taxiB', y => (2 + (y + 12) * .77) / 124], fw: hw => hw / .78 * .488, roof: T.green },
  keke: { S: .0102, L: 260, lift: 0, side: ['kekeS', u => (4 + .86 * u) / 230, y => (4 + .86 * y) / 160], hw: (u, y) => y > 165 ? .5 : y > 145 ? .57 : .4 + .26 * Math.min(1, u / 60), nu: 6, ys: [0, 50, 92, 145, 165, 180],
    pts: [[10, 26], [7, 44], [12, 70], [34, 92], [58, 158], [74, 174], [150, 179], [226, 173], [250, 156], [255, 122], [255, 60], [250, 18]], f: 4, r: 7, front: ['kekeF', y => (4 + .92 * y) / 164], back: ['kekeB', y => (7.5 + 2.094 * y) / 379], fw: (h, y) => y > 170 ? .3 : y > 150 ? .4 : .46, roof: HOOD }
};
export function vehicle(kind, rev) { // nose toward -z; rev: it will be turned round, so the lit side swaps
  const v = V[kind], b = new Build(), z = u => (u - v.L / 2) * v.S, Y = y => (y + v.lift) * v.S, tn = s => (rev ? -s : s) > 0 ? .27 : 0;
  for (const s of [-1, 1]) for (let i = 0; i < v.nu; i++) for (let j = 0; j < v.ys.length - 1; j++) { const u0 = -4 + (v.L + 8) * i / v.nu, u1 = -4 + (v.L + 8) * (i + 1) / v.nu, y0 = v.ys[j], y1 = v.ys[j + 1], [c, fu, fv] = v.side, P = (u, y) => [s * v.hw(u, y), Y(y), z(u)];
    if (s < 0) b.q(P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1), c, undefined, { uv: [fu(u0), fv(y0), fu(u1), fv(y1)], t: tn(s) }); else b.q(P(u1, y0), P(u0, y0), P(u0, y1), P(u1, y1), c, undefined, { uv: [fu(u1), fv(y0), fu(u0), fv(y1)], t: tn(s) }); }
  for (let i = 0; i < v.pts.length - 1; i++) { const [u0, y0] = v.pts[i], [u1, y1] = v.pts[i + 1], P = (s, u, y) => [s * (v.hw(u, y) - .015), Y(y), z(u)];
    { const glass = kind === 'taxi' && y0 > 60 && y1 > 60 && Math.abs(y1 - y0) > 20, inn = (s, u, y) => [s * (v.hw(u, y) - .02), Y(y) - .012, z(u) + (u < v.L / 2 ? .014 : -.014)]; b.q(inn(-1, u0, y0), inn(1, u0, y0), inn(1, u1, y1), inn(-1, u1, y1), 'solid', glass ? dk(T.green, .15) : kind === 'taxi' ? (y0 + y1 < 60 ? dk(T.grey, .6) : T.green) : (y0 + y1) / 2 > 88 ? HOOD : (y0 + y1) / 2 < 42 ? dk(T.grey, .6) : dk(mix(T.yellow, T.earth, .16), .1)); }
    if (i < v.f) { const w0 = v.fw(v.hw(u0, y0), y0 > y1 ? y0 : y1), [c, f] = v.front; b.q(P(1, u0, y0), P(-1, u0, y0), P(-1, u1, y1), P(1, u1, y1), c, undefined, { uv: [.5 - w0, f(y0), .5 + w0, f(y1)], t: rev ? .02 : 0 }); }
    else if (i >= v.r) { const w0 = v.fw(v.hw(u0, y0), y0 > y1 ? y0 : y1), [c, f] = v.back; b.q(P(-1, u1, y1), P(1, u1, y1), P(1, u0, y0), P(-1, u0, y0), c, undefined, { uv: [.5 - w0, f(y1), .5 + w0, f(y0)], t: .02 }); }
    else { const n = 3; b.q(P(-1, u0, y0), P(1, u0, y0), P(1, u1, y1), P(-1, u1, y1), 'plaster', v.roof); rib(b, P(-1, u0, y0), P(-1, u1, y1), .03); rib(b, P(1, u0, y0), P(1, u1, y1), .03); } }
  const w = v.hw(v.L, 30), z0 = z(0), z1 = z(v.L); // the dark under it, thrown right
  if (kind === 'keke') { const k = CELLS.tyre; for (const s of [-1, 1]) b.q([s * .5 - .09, 0, z(216) + .24], [s * .5 + .09, 0, z(216) + .24], [s * .5 + .09, .45, z(216) + .2], [s * .5 - .09, .45, z(216) + .2], 'solid', T.black); }
  return b;
}
export const cutVehicle = (kind, rev) => { const b = new Build(), v = V[kind], c = CELLS[rev ? v.front[0] : v.back[0]], w = kind === 'taxi' ? 1.62 : 1.36, h = w * c.h / c.w; b.q([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], rev ? v.front[0] : v.back[0]); return b; };
// a person turned out of a block: rings of 8, the painting laid on front and back
const RING = {
  trader: [[0, 0, 70, 50], [44, 0, 112, 80], [260, 0, 118, 96], [420, 0, 112, 90], [520, 0, 86, 66], [556, 0, 34, 34], [574, 0, 40, 44], [630, 0, 41, 50], [680, 0, 42, 46], [698, 0, 24, 30]],
  father: [[0, 4, 84, 60], [150, 4, 82, 62], [300, 0, 98, 78], [480, 0, 112, 84], [600, 0, 92, 64], [644, -2, 34, 34], [668, -6, 38, 44], [716, -6, 40, 48], [745, -6, 30, 36], [757, -6, 10, 12]],
  boy: [[0, 6, 50, 34], [160, 2, 56, 38], [290, 0, 56, 42], [370, 0, 52, 36], [396, 0, 20, 20], [412, 0, 30, 32], [460, 2, 34, 40], [496, 2, 26, 30], [504, 2, 8, 10]]
};
export function volPerson(b, name, x, z) {
  const R = RING[name], k = CELLS[name], M = .0023, n = 8, W = k.mw / M, H = k.mh / M, foot = k.ay / M, uv = (X, y) => [k.ax + X / W, (foot + y) / H];
  const P = (r, a) => [r[1] + Math.cos(a) * r[2], r[0], Math.sin(a) * r[3]];
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const a = (j + .5) / n * 6.283, c = (j + 1.5) / n * 6.283, q = [P(R[i], c), P(R[i], a), P(R[i + 1], a), P(R[i + 1], c)], m = (a + c) / 2, nn = [Math.cos(m), 0, Math.sin(m)], o = b.p.length / 3;
    b.q(...q.map(p => [x + p[0] * M, p[1] * M, z + p[2] * M]), name, undefined, { t: nn[0] > .5 ? .3 : 0 });
    const K = CELLS[name]; for (let e = 0; e < 4; e++) { const [U, V_] = uv(q[e][0] * .96, q[e][1]); b.u[(o + e) * 2] = K.u0 + (K.u1 - K.u0) * U; b.u[(o + e) * 2 + 1] = K.v1 - (K.v1 - K.v0) * V_; } }
}

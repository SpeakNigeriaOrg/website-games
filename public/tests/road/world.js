// The town's buildings as recipes, each painted on flat faces, and what stands far behind. A game lays its own street with them (okada/town.js).
// From artlab/r4-roads/world.js, where the owner chose the look.
import { Build, Fr, face, box, gl, gd, rn, rg, pick, reseedK, tone } from './kit.js';
export const CH = 26, N = 6, ROAD = 2.55, GUT = [2.75, 3.35], FRONT = 5.15;
const earth = T.earth, K = T.black, tar = mix(mix(T.grey, T.earth, .5), T.black, .3), con = mix(T.grey, T.earth, .22);
const wood = mix(T.earth, T.yellow, .25);
export const people = []; // {cell,x,z,chunk,flip,walk,y,s,shadow}

function decals(f, w, h, wall, n = 1) { // r4: a wall somebody looks after. Brush marks of the last coat, and no stains, scabs or cracks
  for (let i = 0; i < w * n * .5; i++) f.put('dry', rg(0, w - 1.6), rg(.8, h - 1), rg(.9, 1.9), rg(.2, .5), { tint: rn() < .5 ? lt(wall, .3) : dk(wall, .1), d: .012 });
}
function hip(b, x0, x1, z0, z1, y, rise, cell, o = {}) { // hip roof, eaves drawn as a wavering black line
  const e = o.eave ?? .5, a = x0 - e, c = x1 + e, n = z1 + e, f = z0 - e, cx = (x0 + x1) / 2, r = Math.min((x1 - x0) / 2 + e, (n - f) / 2 - .4), rn_ = n - r, rf = f + r, Y = y + rise, t = o.tint;
  const slope = (P, Q, R, S, n0, tn) => { const L = Math.hypot(Q[0] - P[0], Q[2] - P[2]), k = Math.max(1, Math.round(L / 2.6)), l = (A, B, u) => A.map((v, i) => v + (B[i] - v) * u); for (let i = 0; i < k; i++) b.q(l(P, Q, i / k), l(P, Q, (i + 1) / k), l(S, R, (i + 1) / k), l(S, R, i / k), cell, t, { t: tn, fx: i % 2 }); };
  slope([a, y, n], [c, y, n], [cx, Y, rn_], [cx, Y, rn_], 0, .1); slope([c, y, n], [c, y, f], [cx, Y, rf], [cx, Y, rn_], 0, .24); slope([a, y, f], [a, y, n], [cx, Y, rn_], [cx, Y, rf], 0, 0);
  b.q([a, y - .02, f], [c, y - .02, f], [c, y - .02, n], [a, y - .02, n], 'solid', dk(earth, .62));
  const E = new Fr(b, [a, y, n], [1, 0, 0], [0, 0, 1]); E.ln(0, -.05, c - a, -.05, .15, dk(earth, .55)); E.ln(0, 0, c - a, 0, .05);
  if (x1 < 0) { const s = face(b, c, y, n, 'l'); s.ln(0, -.05, n - f, -.05, .15, dk(earth, .6)); s.ln(0, 0, n - f, 0, .05); } else { const s = face(b, a, y, f, 'r'); s.ln(0, -.05, n - f, -.05, .15, dk(earth, .5)); s.ln(0, 0, n - f, 0, .05); }
  rib(b, [a, y, n], [cx, Y, rn_], .06); rib(b, [c, y, n], [cx, Y, rn_], .06); rib(b, [cx, Y, rn_], [cx, Y, rf], .07);
}
export function rib(b, p, q, w, tint = K, cell = 'line') { // a line in the air, standing upright
  b.q([p[0], p[1] - w / 2, p[2]], [q[0], q[1] - w / 2, q[2]], [q[0], q[1] + w / 2, q[2]], [p[0], p[1] + w / 2, p[2]], cell, tint); }
const post = (b, x, z, h, w = .1, tint = mix(earth, T.grey, .4)) => { const f = face(b, x - w / 2, 0, z, 'z'); f.put('plank', 0, 0, w, h, { tint, uv: [.05, 0, .16, 1] }); f.ln(0, 0, 0, h, .03); f.ln(w, 0, w, h, .03); };

// facade helpers. side -1 is left. F.at(u,v,d): u runs left to right as you face the wall
const sideOf = (b, s, z0, z1, x = FRONT) => s < 0 ? face(b, -x, 0, z1, 'l') : face(b, x, 0, z0, 'r');
const endOf = (b, s, z1, D, x = FRONT) => face(b, s < 0 ? -x - D : x, 0, z1, 'z');
const wz = (s, z0, z1, u) => s < 0 ? z1 - u : z0 + u; // world z at u along the facade

function leanTo(b, s, z0, z1, u, w, sign, o = {}) { // zinc on poles in front of a shop, with its board
  const F = sideOf(b, s, z0, z1, o.x), d = o.d || 1.5, a = 2.95, c = 2.4, n = Math.max(1, Math.round(w / 2.4)), cell = o.zinc || 'zinc2';
  for (let i = 0; i < n; i++) { const u0 = u + w * i / n, u1 = u + w * (i + 1) / n; b.q(F.at(u0, c, d), F.at(u1, c, d), F.at(u1, a, 0), F.at(u0, a, 0), cell, '#ffffff', { fx: i % 2, t: s < 0 ? .16 : 0 }); }
  b.q(F.at(u, c - .02, d), F.at(u + w, c - .02, d), F.at(u + w, a - .02, 0), F.at(u, a - .02, 0), 'solid', dk(earth, .66));
  F.ln(u - .05, c, u + w + .05, c, .07, K, d); for (const e of [u, u + w]) { const p = F.at(e, c, d), q = F.at(e, a, 0); rib(b, p, q, .06); }
  for (const e of [u + .12, u + w - .12]) { const p = F.at(e, 0, d - .1); post(b, p[0], p[2], c); }
  if (sign) { const K0 = CELLS[sign], sw = Math.min(w * .92, 3.4), sh = sw * K0.h / K0.w; F.put(sign, u + (w - sw) / 2, c - .02, sw, sh, { d: d + .05, skew: rg(-.04, .04), t: 0 }); }
  if (o.strips !== 0) for (let i = 0; i < 3; i++) { const p = F.at(u + .4 + i * w * .3, 0, d - .15); face(b, p[0] - .3, c - 1.02, p[2], 'z').put('strips', 0, 0, .5, 1, { t: 0 }); }
}
const board = (b, x, z, y, w, cell, o = {}) => { // a board on two pipes, facing the traffic
  const h = w * CELLS[cell].h / CELLS[cell].w, f = face(b, x - w / 2, 0, z, 'z'); for (const e of o.hung ? [] : [.12, w - .12]) { f.ln(e, 0, e, y + .1, .09, K, -.02); f.ln(e, 0, e, y, .045, mix(earth, T.grey, .5), -.01); }
  f.put(cell, 0, y, w, h, { t: 0, skew: o.skew ?? rg(-.05, .05) }); return h; };

function shopfront(b, F, u, w, kind) { F.put(kind, u, .12, w, 2.35, { d: .05, t: Math.min(.12, F.t) }); F.put('plank', u - .06, 0, w + .12, .16, { d: .1, tint: con, t: F.t }); }

// ---- buildings. Each fills [z0,z1] on side s
const R_ = {
  storey(b, s, z0, z1, o) { // flats over shops, railed balcony across the front
    const D = 7, W = z1 - z0, H = 6.3, F = sideOf(b, s, z0, z1), E = endOf(b, s, z1, D), wall = o.wall, low = o.low;
    F.wall(0, 0, W, H, wall); E.wall(0, 0, D, H, o.end || wall); F.wall(0, 0, W, .9, low, { d: .008 }); E.wall(0, 0, D, .9, low, { d: .008 }); F.ln(0, .9, W, .9, .04); E.ln(0, .9, D, .9, .04);
    decals(E, D, H, o.end || wall, 1.3); decals(F, W, 2.9, wall, .4);
    E.put('louvre', s < 0 ? 3.7 : 1.2, 3.9, 1.35, 1.6, { d: .05 });  if (o.ac) E.put('ac', s < 0 ? 5.4 : 3.2, 4.4, .75, .56, { d: .2 }); E.put(o.endlow || 'shutter', s < 0 ? 4.6 : 1, 1.05, 1.1, 1.3, { d: .05 });
    // upstairs: dark back wall, doors, louvres
    F.wall(.2, 3.25, W - .4, H - 3.3, dk(wall, .3), { d: .01 }); const bays = Math.round(W / 2.9); for (let i = 0; i < bays; i++) { const u = .5 + i * (W - 1) / bays; F.put(i % 2 ? 'door' : (rn() < .5 ? 'louvre2' : 'louvre'), u, i % 2 ? 3.2 : 3.95, i % 2 ? .95 : 1.3, i % 2 ? 2 : 1.5, { d: .03, tint: i % 2 ? pick([T.yellow, T.green, mix(T.blue, T.grey, .4)]) : undefined }); }
    const d = 1.15, sl = lt(wall, .25); // slab, posts, rail
    b.q(F.at(0, 3.2, d), F.at(W, 3.2, d), F.at(W, 3.2, 0), F.at(0, 3.2, 0), 'solid', con); b.q(F.at(0, 2.98, 0), F.at(W, 2.98, 0), F.at(W, 2.98, d), F.at(0, 2.98, d), 'solid', wall, { t: .62 }); F.wall(0, 2.98, W, .22, sl, { d }); F.ln(0, 2.98, W, 2.98, .05, K, d + .01); F.ln(0, 3.2, W, 3.2, .04, K, d + .01); 
    const n = Math.max(2, Math.round(W / 3)); for (let i = 0; i < n; i++) F.put(o.rail || 'rail', W * i / n, 3.2, W / n, .95, { d: d - .04, t: 0 });
    for (let i = 0; i <= n; i++) { const p = F.at(W * i / n * .985 + .05, 0, d - .08), g0 = face(b, p[0] - .11, 3.2, p[2] + .11, 'z'); g0.put('plaster', 0, 0, .22, H - 3.2, { tint: sl }); g0.ln(0, 0, 0, H - 3.2, .03); g0.ln(.22, 0, .22, H - 3.2, .03); const g1 = new Fr(b, F.at(W * i / n * .985 - .06, 3.2, d - .02), F.u, F.n); g1.put('plaster', 0, 0, .22, H - 3.2, { tint: sl }); g1.ln(0, 0, 0, H - 3.2, .03); g1.ln(.22, 0, .22, H - 3.2, .03); }
    const zc = z1 - .03, ex = s < 0 ? [-FRONT, -FRONT + d] : [FRONT - d, FRONT], en = face(b, ex[0], 0, zc, 'z'); en.put('solid', 0, 2.98, d, .22, { tint: sl }); en.frame(0, 2.98, d, .22, .04); en.put(o.rail || 'rail', 0, 3.2, d, .95, { uv: [0, 0, .4, 1], t: 0, d: 0 });
    F.put('wash', W * .1, 4.35, 3.1, 1.43, { d: d - .2, t: 0 }); if (o.who) { const p = F.at(W * .62, 3.2, d - .35); if (CELLS[o.who]) people.push({ cell: o.who, x: p[0], y: 3.7, z: p[2], still: 1, noshadow: 1 }); }
    // downstairs
    let u = .5; for (const k of o.shops || ['shop', 'door', 'clothshop']) { if (k === 'door') { F.put('door', u, .1, 1, 2.2, { tint: pick([T.green, mix(T.blue, T.grey, .3), T.red]), d: .05 }); u += 1.5; } else { const w = Math.min(3.1, W - u - .4); if (w > 1.5) shopfront(b, F, u, w, k); u += w + .5; } }
    hip(b, Math.min(s * FRONT, s * (FRONT + D)) - (s > 0 ? d : 0), Math.max(s * FRONT, s * (FRONT + D)) + (s < 0 ? d : 0), z0, z1, H, 1.9, o.roof || 'zinc', { eave: .35 });
    E.ln(0, 0, 0, H, .07); E.ln(D, 0, D, H, .07); F.ln(s < 0 ? 0 : W, 0, s < 0 ? 0 : W, 3, .07); F.ln(s < 0 ? W : 0, 0, s < 0 ? W : 0, H, .06);
    if (o.sign) leanTo(b, s, z0, z1, .35, Math.min(3.6, W - 1), o.sign, { zinc: o.lean });
    if (o.sign2) leanTo(b, s, z0, z1, 5, Math.min(3.4, W - 5.3), o.sign2, { zinc: 'zinc3', strips: 0 });
  },
  arcade(b, s, z0, z1, o) { // two floors of arches, cast balusters
    const D = 7, W = z1 - z0, H = 6.6, F = sideOf(b, s, z0, z1), E = endOf(b, s, z1, D), wall = o.wall, n = Math.round(W / 2.6), a = W / n;
    F.wall(0, 0, W, H, dk(wall, .55), { d: -1.1 }); for (let i = 0; i < n; i++) { const k = ['shop', 'clothshop', 'shutter', 'door'][(i * 3 + (o.k || 0)) % 4], u = i * a + a * .14; if (k === 'shop' || k === 'clothshop') F.put(k, u, .1, a * .74, 2.3, { d: -1.05, t: .1 }); else F.put(k, u + a * .16, k === 'door' ? .1 : .9, a * .42, k === 'door' ? 2.2 : 1.4, { d: -1.05, tint: T.green }); F.put(i % 2 ? 'louvre2' : 'door', u + a * .1, i % 2 ? 4.3 : 3.4, a * .5, i % 2 ? 1.3 : 2.1, { d: -1.05, tint: i % 2 ? undefined : T.yellow }); }
    b.q(F.at(0, 3.2, 0), F.at(W, 3.2, 0), F.at(W, 3.2, -1.1), F.at(0, 3.2, -1.1), 'solid', con); b.q(F.at(0, 3.0, -1.1), F.at(W, 3.0, -1.1), F.at(W, 3.0, 0), F.at(0, 3.0, 0), 'solid', wall, { t: .6 }); b.q(F.at(0, .06, 0), F.at(W, .06, 0), F.at(W, .06, -1.1), F.at(0, .06, -1.1), 'solid', con, { t: .2 });
    for (let i = 0; i < n; i++) { F.put('arch', i * a, .05, a, 2.95, { d: 0, tint: wall }); F.put('arch', i * a, 3.2, a, 2.7, { d: 0, tint: wall }); F.put('balusters', i * a + .05, 3.2, a - .1, .95, { d: -.06, t: s < 0 ? .12 : 0 }); if (i % 2 === (o.k || 0) % 2) F.put('wash', i * a + .15, 4.0, a - .3, 1, { d: .02, uv: [i % 4 ? .45 : 0, 0, i % 4 ? 1 : .55, 1], t: 0 }); }
    F.wall(0, 3.0, W, .22, T.white, { d: .06 }); F.ln(0, 3.0, W, 3.0, .05, K, .08); F.ln(0, 3.22, W, 3.22, .05, K, .08); F.wall(0, 5.9, W, H - 5.9 + .5, wall, { d: .02 }); F.ln(0, 5.9, W, 5.9, .04); F.ln(0, H + .5, W, H + .5, .08, K, .05);  
    E.wall(0, 0, D, H + .5, o.end || wall); decals(E, D, H + .4, o.end || wall, 1.4); E.put('louvre2', 1.2, 4, 1.3, 1.5, { d: .05 }); E.put('louvre2', 4.2, 4, 1.3, 1.5, { d: .05 }); E.wall(0, 0, D, .8, mix(T.red, K, .35), { d: .008 }); E.ln(0, .8, D, .8, .04);
    E.ln(0, 0, 0, H + .5, .07); E.ln(D, 0, D, H + .5, .07); E.ln(0, H + .5, D, H + .5, .07); F.ln(s < 0 ? 0 : W, 0, s < 0 ? 0 : W, H + .5, .07);
    if (o.heads) E.put('heads', s < 0 ? D - 3.3 : .4, 1.1, 2.9, 1.4, { d: .06 }); if (o.sign) { const K0 = CELLS[o.sign]; F.put(o.sign, W / 2 - 1.7, 5.75, 3.4, 3.4 * K0.h / K0.w, { d: .12, t: 0, skew: .05 }); } if (o.who) { const p = F.at(a * 1.5, 3.2, -.3); if (CELLS[o.who]) people.push({ cell: o.who, x: p[0], y: 3.7, z: p[2], still: 1, noshadow: 1 }); }
    if (o.lean) leanTo(b, s, z0, z1, a * (n - 2), a * 1.9, null, { zinc: 'zinc2', d: 1.4, strips: 0 });
  },
  modern(b, s, z0, z1, o) { // the new three-storey block: fresh paint, white grilles, split units, painted hoops on the balconies
    const D = 7, W = z1 - z0, H = 8.7, F = sideOf(b, s, z0, z1, FRONT + .5), E = endOf(b, s, z1, D, FRONT + .5), wall = o.wall, trim = o.trim || T.white;
    F.wall(0, 0, W, H, wall); E.wall(0, 0, D, H, wall); for (const f of [[F, W], [E, D]]) { for (const y of [2.85, 5.65]) { f[0].wall(0, y, f[1], .2, trim, { d: .05 }); f[0].ln(0, y, f[1], y, .035, K, .06); f[0].ln(0, y + .2, f[1], y + .2, .03, K, .06); } f[0].wall(0, 0, f[1], .7, dk(wall, .35), { d: .01 }); f[0].ln(0, .7, f[1], .7, .035); for (let i = 0; i < f[1] / 3; i++) f[0].put('dry', rg(0, f[1] - 2), rg(1, H - 1), 1.9, .4, { tint: i % 2 ? lt(wall, .3) : dk(wall, .1) }); }
    for (let fl = 0; fl < 3; fl++) { const y = fl * 2.8 + .95; for (const u of s < 0 ? [1.2, 4.4] : [1.1, 4.4]) { E.put('grille', u, y, 1.2, 1.25, { d: .04 }); } if (fl) E.put('ac', s < 0 ? 2.8 : 2.7, y + .5, .7, .52, { d: .2 }); }
    F.wall(W * .36, 0, W * .62, H - .1, mix(T.blue, T.grey, .25), { d: .012 }); F.ln(W * .36, 0, W * .36, H, .05); for (let fl = 0; fl < 3; fl++) { const y = fl * 2.8; F.put('grille', .5, y + .95, 1.3, 1.25, { d: .04 }); F.wall(W * .44 - .12, y + .15, 1.2, 2.25, trim, { d: .03 }); F.frame(W * .44 - .12, y + .15, 1.2, 2.25, .035, K, .035); F.put('door', W * .44, y + .15, .95, 2.1, { d: .04, tint: mix(earth, K, .35) }); F.put('ac', W * .44 + 1.3, y + 1.9, .7, .52, { d: .18 }); for (let i = 0; i < 5; i++) F.put('dry', W * .38 + rg(0, W * .4), y + rg(.2, 2.4), 1.8, .5, { tint: rn() < .5 ? lt(mix(T.blue, T.grey, .25), .2) : dk(T.blue, .12), d: .016 }); if (fl) F.put('wash', W * .5, y + .75, 2.8, 1.3, { d: .7, t: 0, fx: fl === 2 }); F.put('grille', W * .66, y + .9, 1.4, 1.3, { d: .04 }); if (fl) { const d = 1; b.q(F.at(W * .36, y + .1, 0), F.at(W, y + .1, 0), F.at(W, y + .1, d), F.at(W * .36, y + .1, d), 'solid', wall, { t: .55 }); F.wall(W * .36, y + .05, W * .64, .2, trim, { d }); F.ln(W * .36, y + .05, W, y + .05, .04, K, d + .01); const m = Math.max(1, Math.round(W * .64 / 2.8)); for (let i = 0; i < m; i++) F.put('hoops', W * .36 + W * .64 * i / m, y + .24, W * .64 / m, .9, { d: d - .02, t: 0 }); const zz = wz(s, z0, z1, s < 0 ? W * .36 : W), x0 = s < 0 ? -FRONT - .5 : FRONT - .5; const q = face(b, x0, 0, zz, 'z'); q.put('hoops', 0, y + .24, 1, .9, { uv: [0, 0, .38, 1], t: 0 }); q.put('solid', 0, y + .05, 1, .2, { tint: trim }); q.frame(0, y + .05, 1, .2, .035); } }
    hip(b, Math.min(s * (FRONT + .5), s * (FRONT + .5 + D)), Math.max(s * (FRONT + .5), s * (FRONT + .5 + D)), z0, z1, H, 2.2, 'zinc3', { eave: .7, tint: o.rooftint || '#ffffff' });
    E.ln(0, 0, 0, H, .06); E.ln(D, 0, D, H, .06); F.ln(s < 0 ? 0 : W, 0, s < 0 ? 0 : W, H, .06); if (o.who) { const p = F.at(W * .56, 0, .6); if (CELLS[o.who]) people.push({ cell: o.who, x: p[0], y: 3.65, z: p[2], still: 1, noshadow: 1 }); }
  },
  bungalow(b, s, z0, z1, o) { // one floor, rust roof, a row of doors, veranda poles
    const D = 6, W = z1 - z0, H = 2.9, F = sideOf(b, s, z0, z1, FRONT + .2), E = endOf(b, s, z1, D, FRONT + .2), wall = o.wall, low = o.low || dk(earth, .3);
    F.wall(0, 0, W, H, wall); E.wall(0, 0, D, H, wall); F.wall(0, 0, W, .75, low, { d: .008 }); E.wall(0, 0, D, .75, low, { d: .008 }); F.ln(0, .75, W, .75, .035); E.ln(0, .75, D, .75, .035); decals(E, D, H, wall, 1.4); decals(F, W, H, wall, .6);
    E.put('shutter', 2.2, 1.0, 1.15, 1.3, { d: .04 }); if (o.heads) E.put('heads', s < 0 ? 3.6 : .2, .95, 2.1, 1.02, { d: .06 });
    let u = .5; for (const k of o.row || ['door', 'shutter', 'shop']) { const w = k === 'door' ? .95 : k === 'shutter' ? 1.15 : 2.7; if (u + w > W) break; F.put(k, u, k === 'shutter' ? .9 : .08, w, k === 'door' ? 2.1 : k === 'shutter' ? 1.3 : 2.1, { d: .05, tint: k === 'door' ? pick([T.green, T.blue, T.red]) : undefined, t: k === 'shop' ? .1 : undefined }); u += w + .55; }
    const x = s * (FRONT + .2); hip(b, Math.min(x - (s > 0 ? 1 : 0), x + s * D), Math.max(x + (s < 0 ? 1 : 0), x + s * D), z0, z1, H, 1.7, o.roof || 'zinc2', { eave: .4 }); for (let i = 0; i <= 2; i++) { const p = F.at(.1 + (W - .2) * i / 2, 0, 1.2); post(b, p[0], p[2], H - .1, .1); }
    if (o.dish) face(b, x + s * 2.2 - .5, H + .85, z1 - .8, 'z').put('dish', 0, 0, 1.1, 1.1, { t: 0 }); E.ln(0, 0, 0, H, .06); E.ln(D, 0, D, H, .06); if (o.sign) { const K0 = CELLS[o.sign]; F.put(o.sign, .3, 2.5, 2.9, 2.9 * K0.h / K0.w, { d: 1.45, t: 0, skew: -.05 }); }
  },
  compound(b, s, z0, z1, o) { // a comfortable house behind its wall: painted pillars, black gate with gold lozenges, palm, tank
    const W = z1 - z0, x = FRONT - .3, F = sideOf(b, s, z0, z1, x), wall = o.wall, E = endOf(b, s, z1, 7, x), h = 2.15;
    F.wall(0, 0, W, h, wall); E.wall(0, 0, 7, h, wall); F.wall(0, 0, W, .5, mix(T.red, T.earth, .4), { d: .008 }); E.wall(0, 0, 7, .5, mix(T.red, T.earth, .4), { d: .008 }); F.ln(0, .5, W, .5, .03); E.ln(0, .5, 7, .5, .03);   E.ln(0, h, 7, h, .06); F.ln(0, h, W, h, .06);
    F.put('gate', W * .3, .05, 3.2, 2.35, { d: .06, t: .1 }); if (o.sign) { const K0 = CELLS[o.sign]; F.put(o.sign, W * .3 + 3.7, 1.0, 2.2, 2.2 * K0.h / K0.w, { d: .05, t: 0 }); }
    for (const u of [0, W * .3 - .25, W * .3 + 3.25, W - .1]) { const p = F.at(u, 0, 0); box(b, p[0] - .22, p[0] + .22, 0, 2.5, p[2] - .22, p[2] + .22, wall, { line: .035, tile: 3 }); box(b, p[0] - .3, p[0] + .3, 2.5, 2.68, p[2] - .3, p[2] + .3, T.red, { line: .035, top: lt(T.red, .1) }); }
    for (let i = 0; i < W * 3; i++) { const p = F.at(i / 3, h, -.1), q = F.at(i / 3 + .45, h + .32, -.1); rib(b, p, q, .02); } // wire along the wall
    const X = s * (x + 3.4), hx = [Math.min(X, X + s * 6), Math.max(X, X + s * 6)], zz0 = z0 + 1, zz1 = z1 - 2.2, G = sideOf(b, s, zz0, zz1, x + 3.4), E2 = endOf(b, s, zz1, 6, x + 3.4), hw = o.house; G.wall(0, 0, zz1 - zz0, 6, hw); E2.wall(0, 0, 6, 6, hw); for (const u of [.9, 3.6]) { E2.put('grille', u, 3.7, 1.3, 1.35, { d: .04 }); G.put('grille', u, 3.7, 1.4, 1.35, { d: .04 }); } E2.put('ac', 2.4, 4.4, .7, .52, { d: .2 }); E2.wall(0, 3, 6, .18, T.white, { d: .05 }); E2.ln(0, 0, 0, 6, .06); E2.ln(6, 0, 6, 6, .06); hip(b, hx[0], hx[1], zz0, zz1, 6, 2.1, 'zinc', { eave: .6, tint: o.rooftint });
    face(b, s * (x + 1.6) - 1.7, .2, z1 - 1.2, 'z').put('palm', 0, 0, 3.5, 4.7, { t: 0 });
  },
  kiosk(b, s, z0, z1, o) { // plank box on blocks, zinc lid with a tyre holding it down
    const w = 2.1, zc = (z0 + z1) / 2, d = 2.3, x = s < 0 ? [-FRONT + .1 - w, -FRONT + .1] : [FRONT - .1, FRONT - .1 + w], col = o.wall; box(b, x[0], x[1], .15, 2.35, zc - d / 2, zc + d / 2, col, { cell: 'plank', tile: 1.5 });
    const F = s < 0 ? face(b, x[1], 0, zc + d / 2, 'l') : face(b, x[0], 0, zc - d / 2, 'r'), E = face(b, x[0], 0, zc + d / 2, 'z'); F.put(o.goods || 'slippers', .25, 1.0, 1.75, 1.25, { d: .03, t: .08 }); F.frame(.25, 1, 1.75, 1.25, .04, K, .04); E.put(o.end || 'slippers', .25, .85, 1.55, 1.4, { d: .03 }); E.frame(.25, .85, 1.55, 1.4, .04, K, .04);
    const e = .45, y = 2.35; b.q([x[0] - e, y + (s < 0 ? .4 : 0), zc + d / 2 + e], [x[1] + e, y + (s < 0 ? 0 : .4), zc + d / 2 + e], [x[1] + e, y + (s < 0 ? 0 : .4), zc - d / 2 - e], [x[0] - e, y + (s < 0 ? .4 : 0), zc - d / 2 - e], 'zinc2'); const L = face(b, x[0] - e, 0, zc + d / 2 + e, 'z'); L.ln(0, y + (s < 0 ? .4 : 0), w + 2 * e, y + (s < 0 ? 0 : .4), .13, dk(earth, .4)); L.ln(0, y + .03 + (s < 0 ? .4 : 0), w + 2 * e, y + .03 + (s < 0 ? 0 : .4), .05);
    if (o.sign) board(b, s * (FRONT - .95), zc + d / 2 + .5, 2.5, 1.7, o.sign, { hung: 1 });
  },
  rocks(b, s, z0, z1, o) { // granite between the houses, washing spread on the low one
    const zc = (z0 + z1) / 2; const f = (cell, x, z, w, y = 0) => { const k = CELLS[cell]; face(b, x - w / 2, y, z, 'z').put(cell, 0, -.1, w, w * k.h / k.w, { t: 0, fx: s > 0 }); }; f('tree', s * 12.5, z0 + .5, 7); f('rock', s * 10.5, zc - 1, 8.5); f('rock2', s * 7.6, zc + 2.2, 4.2); for (let i = 0; i < 5; i++) f('weeds', s * rg(5.2, 9), zc + rg(1, 3), rg(.7, 1.2));
    if (o.sign) board(b, s * 5.6, z1 - .8, 1.7, 2.5, o.sign);
  }
};
const cream = lt(mix(T.yellow, T.earth, .22), .5), mint = mix(mix(T.green, T.white, .66), T.grey, .2), pink = mix(mix(T.red, T.white, .55), T.yellow, .16), sky_ = mix(T.blue, T.grey, .55), ochre = lt(T.yellow, .1), turq = mix(mix(T.blue, T.green, .35), T.white, .32), grime = mix(T.green, T.grey, .35);
export const WALL = { cream, mint, pink, sky: sky_, ochre, turq, grime };
export { prop, post, board, R_ as RECIPES, wood, tar, con, earth as EARTH };
export function umbrella(b, x, z, c1, c2, y = 2.5, r = 1.35) { const n = 8, rim = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.283 + .2; rim.push([x + Math.cos(a) * r, y - .02 * (i % 2), z + Math.sin(a) * r]); } const top = [x, y + .55, z]; post(b, x, z, y + .1, .06, T.white);
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.283 + .2, lit = Math.cos(a) > .3 ? .24 : Math.sin(a) > .3 ? .1 : 0; b.q(rim[i], rim[i + 1], top, top, 'plaster', i % 2 ? c1 : c2, { t: lit }); const d = r * .06, lo = p => [p[0] + Math.cos(a) * .02, p[1] - .2, p[2]]; b.q(lo(rim[i]), lo(rim[i + 1]), rim[i + 1], rim[i], 'solid', i % 2 ? c1 : c2, { t: lit + .08 }); rib(b, rim[i], top, .03); rib(b, rim[i], rim[i + 1], .03); rib(b, lo(rim[i]), lo(rim[i + 1]), .035); } }
function prop(b, cell, x, z, w, o = {}) { const k = CELLS[cell]; if (!k) return; face(b, x - w / 2, o.y || 0, z, 'z').put(cell, 0, -.02, w, w * k.h / k.w, { t: 0, fx: o.fx }); }
function drum3(b, x, z, w) { prop(b, 'drum', x, z, .84, { fx: 0 }); }
export function backdrop() { // sky in strokes, Olumo's kind of rock, the town climbing behind. Painted back to front, never moves nearer
  const b = new Build(); reseedK(5); const D = 150, sky = lt(T.grey, .42), at_ = (cell, x, y, w, h, tint, o = {}, k = o.k || 0) => b.q([x - w / 2, y, -D], [x + w / 2, y + k, -D], [x + w / 2, y + h + k, -D], [x - w / 2, y + h, -D], cell, tint, o);
  for (let i = 0; i < 120; i++) { const y = rg(2, 130), w = rg(30, 80); at_(rn() < .3 ? 'dry' : 'brush', rg(-170, 170), y, w, rg(4, 11), rn() < .7 ? lt(sky, rg(.2, .5)) : mix(sky, T.grey, rg(.15, .4)), { fx: rn() < .5, k: rg(-1, 4) }); }
  const kr = CELLS.rock.h / CELLS.rock.w, kt = CELLS.town.h / CELLS.town.w; at_('rock', 30, 0, 74, 74 * kr); at_('rock', -74, -14, 60, 60 * kr, '#ffffff', { fx: 1 }); at_('rock', 118, 0, 70, 50 * kr, '#ffffff', { fx: 1 });
  for (let i = -2; i <= 2; i++) at_('town', i * 88 + 10, 0, 90, 90 * kt, '#ffffff', { fx: i & 1 }); for (let i = -2; i <= 2; i++) at_('town', i * 74 - 12, -6, 76, 76 * kt, '#ffffff', { fx: !(i & 1) }); return b;
}

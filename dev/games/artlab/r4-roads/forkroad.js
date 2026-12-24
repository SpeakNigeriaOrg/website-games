// A road with no end that keeps forking. Used by sketches A and C.
// It is laid ahead of the car a piece at a time: a street, a widening with a hoarding over each way on, the ways themselves,
// and a street at the end of every one. Only the way taken is carried on, so any fork can lead to any other.
import { THREE, Build, box, face, gl, gd, rn, rg, pick, reseedK } from './kit.js';
import { chunk, umbrella, RECIPES, prop, people, tar, con, EARTH, CH } from './world.js';
import { solid, flat, put, geo, drop, cam, hand, clamp, mixN, smooth, ease, wrap, look, tall, onScreen, person, shade, board, log, vehicle, road, sfx, Q, voice } from './core.js';

const LANE = 2.3, FLARE = 18, NEAR = 1.6; // half a road; the widening before the ways part
const KIND = { 2: { o: [-3.1, 3.1], turn: [-.5, .5], R: 30, L: 32 }, 3: { o: [-5.3, 0, 5.3], turn: [-.72, 0, .72], R: 24, L: 32 } };
const widest = n => KIND[n].o[n - 1] + LANE;
const path = (o, turn, R, f0 = FLARE) => f => { const s = Math.sign(turn), a = Math.abs(turn), arc = R * a; if (!s) return [o, -f0 - f, 0]; if (f <= arc) { const q = f / R; return [o + s * R * (1 - Math.cos(q)), -f0 - R * Math.sin(q), s * q]; } const d = f - arc; return [o + s * (R * (1 - Math.cos(a)) + d * Math.sin(a)), -f0 - R * Math.sin(a) - d * Math.cos(a), s * a]; };
const straight = f => [0, -f, 0], pt = (P, f, o, y = 0) => { const [x, z, h] = P(f); return [x + Math.cos(h) * o, y, z + Math.sin(h) * o]; };
export const ways = n => KIND[n].o.map((o, i) => ({ P: path(o, KIND[n].turn[i], KIND[n].R), o, turn: KIND[n].turn[i] }));
const flareHw = n => f => mixN(2.55, widest(n), smooth(f / (FLARE - 1)));

// ---- painting a road along any path
const val = (v, f) => typeof v === 'function' ? v(f) : v;
function ribbon(G, P, f0, f1, a, b, col, cell = 'solid', step = 1.6) { const n = Math.max(1, Math.ceil((f1 - f0) / step)); for (let i = 0; i < n; i++) { const p = f0 + (f1 - f0) * i / n, q = f0 + (f1 - f0) * (i + 1) / n; G.q(pt(P, p, val(a, p)), pt(P, p, val(b, p)), pt(P, q, val(b, q)), pt(P, q, val(a, q)), cell, col); } }
function pull(G, P, f0, f1, o0, o1, w, col, cell) { const a = pt(P, f0, o0), b = pt(P, f1, o1); gl(G, a[0], a[2], b[0], b[2], w, col, cell); }
const inside = (list, x, z, but) => list.some(r => r !== but && r.test(x, z));
function surface(G, P, L, hw, me, all) {
  const w = f => val(hw, f); for (let i = 0; i < L * 2.2; i++) { const f = rg(0, L - 3), o = rg(-.9, .9) * w(f); pull(G, P, f, f + rg(1.4, 3), o, o * w(f + 2) / w(f), rg(.25, .8), pick([lt(tar, .12), dk(tar, .12), lt(tar, .07), mix(tar, EARTH, .2)]), 'dry'); }
  for (const s of [-1, 1]) for (let f = 0; f < L; f += 1.5) { const g = Math.min(L, f + 1.6), p = pt(P, f + .7, s * w(f + .7)); if (inside(all, p[0], p[2], me)) continue; pull(G, P, f, g, s * (w(f) + .12), s * (w(g) + .12), .3, con, 'solid'); pull(G, P, f, g, s * w(f), s * w(g), .05, dk(tar, .6), 'line2'); pull(G, P, f, g, s * (w(f) + .28), s * (w(g) + .28), .05, dk(EARTH, .5), 'line2'); }
}
const testFor = (P, L, hw) => { const S = []; for (let f = 0; f <= L; f += 1.2) { const p = P(f); S.push([p[0], p[1], (val(hw, f) - .05) ** 2]); } return (x, z) => S.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r); };

/** Painted cloth of a quad standing across a path, face to the traffic. */
export function stand(b, P, f, o, y, w, h, cell, tint, d = 0, t = 0) { b.q(pt(P, f - d, o - w / 2, y), pt(P, f - d, o + w / 2, y), pt(P, f - d, o + w / 2, y + h), pt(P, f - d, o - w / 2, y + h), cell, tint, { t }); }
/** Everything another build holds, moved to a place on a path. */
export function merge(b, src, P, f, o = 0) { const [x, z, h] = P(f), c = Math.cos(h), s = Math.sin(h), n0 = b.p.length / 3; for (let i = 0; i < src.p.length; i += 3) { const X = src.p[i] + o, Z = src.p[i + 2]; b.p.push(x + X * c - Z * s, src.p[i + 1], z + X * s + Z * c); } b.c.push(...src.c); b.u.push(...src.u); for (const i of src.i) b.i.push(i + n0); }

const cream = lt(mix(T.yellow, T.earth, .22), .5), mint = mix(mix(T.green, T.white, .66), T.grey, .2), pink = mix(mix(T.red, T.white, .55), T.yellow, .16), blue = mix(T.blue, T.grey, .45);
const HOUSES = [['storey', { wall: cream, low: mix(T.green, T.grey, .35), shops: ['shop', 'door', 'shop'], rail: 'hoops' }], ['arcade', { wall: pink, k: 1 }], ['bungalow', { wall: mint, roof: 'zinc', row: ['door', 'shop', 'shutter'] }], ['storey', { wall: blue, low: dk(blue, .4), shops: ['clothshop', 'door', 'shop'], rail: 'balusters', roof: 'zinc2' }], ['bungalow', { wall: lt(T.yellow, .1), roof: 'zinc2', row: ['door', 'shutter', 'shop'] }]];
function forkPiece(n, seed) {
  reseedK(seed); const G = new Build(), B = new Build(), W = ways(n), K = KIND[n], hw = flareHw(n), roads = [{ P: straight, L: FLARE, hw }, ...W.map(w => ({ P: w.P, L: K.L, hw: LANE }))]; for (const r of roads) r.test = testFor(r.P, r.L, r.hw);
  for (let i = 0; i < 150; i++) { const x = rg(-26, 26), z = -rg(0, FLARE + K.L); gl(G, x, z, x + rg(-.4, .4), z - rg(1.5, 4), rg(.4, 1), pick([lt(EARTH, .2), dk(EARTH, .1), mix(EARTH, T.white, .12), mix(EARTH, T.red, .13)]), 'dry'); }
  for (const w of W) ribbon(G, w.P, 0, K.L + .3, -LANE, LANE, tar); ribbon(G, straight, -.3, FLARE + .2, f => -hw(f), hw, tar);
  for (const r of roads) surface(G, r.P, r.L, r.hw, r, roads);
  // the lane lines part before the road does, so the hand is led
  for (const w of W) { for (let f = 5; f < FLARE; f += 2.4) pull(G, straight, f, f + 1.2, w.o * smooth(f / FLARE), w.o * smooth((f + 1.2) / FLARE), .16, lt(T.yellow, .2), 'brush'); for (let f = 1; f < K.L - 1; f += 3.2) pull(G, w.P, f, f + 1.5, 0, 0, .13, mix(T.white, tar, .2), 'brush'); }
  // where they part: a kerbed bed with something growing in it
  for (let i = 0; i < n - 1; i++) { const m = (W[i].o + W[i + 1].o) / 2, zz = f => (W[i].P(f)[0] + W[i + 1].P(f)[0]) / 2; for (const [f, w, c] of [[8.5, 1.3, 'weeds'], [11.5, 1.8, 'weeds']]) prop(B, c, zz(f), -FLARE - f, w); if (n === 2) prop(B, 'tree', m, -FLARE - 24, 6); }
  for (const s of [-1, 1]) { const w = W[s < 0 ? 0 : n - 1], arc = K.R * Math.abs(w.turn); let f = arc - (n === 2 ? 3 : 1); const h = HOUSES[(seed + (s > 0 ? 2 : 0)) % 5], b2 = new Build(); RECIPES[h[0]](b2, s, -(K.L - f) + .4, 0, h[1]); merge(B, b2, w.P, f, s * .3); const h2 = HOUSES[(seed + (s > 0 ? 4 : 1)) % 5], b3 = new Build(); RECIPES[h2[0]](b3, s, -9, 0, h2[1]); merge(B, b3, straight, 3, s * (widest(n) - 2.2)); prop(B, s < 0 ? 'palm' : 'tree', s * (widest(n) + 3), -FLARE - 4, s < 0 ? 4 : 5.6); }
  if (n === 3) for (const s of [-1, 1]) prop(B, 'tree', s * 11, -FLARE - 30, 6); people.length = 0;
  return { n, g: geo(G, flat), s: geo(B), L: K.L, W, hw };
}

/** opts.next(i, first) gives a fork: { n, dress(b, W, stand) , items }. The game hears leg changes through opts.on. */
export function forkRoad(opts) {
  const streets = []; for (let i = 0; i < 6; i++) { people.length = 0; const c = chunk(i); streets.push({ g: geo(c.ground, flat), s: geo(c.solid), people: people.map(p => ({ ...p, ph: p.x * 9 + p.z })) }); } people.length = 0;
  const forks = { 2: [forkPiece(2, 5), forkPiece(2, 11)], 3: [forkPiece(3, 7), forkPiece(3, 13)] };
  const base = new Build(); base.q([-170, 0, 60], [170, 0, 60], [170, 0, -260], [-170, 0, -260], 'solid', EARTH); const floor = put(geo(base, flat), flat, -5);
  const me = put(geo(vehicle('keke', false)), solid), live = []; let serial = 0;
  const S = { s: 0, x: 0, v: 0, vT: 11, vx: 0, leg: null, h: 0, ch: 0, t: 0, X: 0, Z: 0, hop: 0, fork: null, dist: 0, gz: 0, wide: 0, eye: null };
  const T0 = { x: 0, z: 0, h: 0 }, world = (T_, [x, z, h = 0]) => { const c = Math.cos(T_.h), s = Math.sin(T_.h); return { x: T_.x + x * c - z * s, z: T_.z + x * s + z * c, h: T_.h + h }; };
  function lay(proto, T_, kind, order) { const p = { proto, T: T_, kind, born: S.t, m: [put(proto.g, flat, order), put(proto.s, solid, 0)] }; for (const m of p.m) { m.position.set(T_.x, 0, T_.z); m.rotation.y = -T_.h; } live.push(p); return p; }
  function lift(p) { for (const m of p.m) drop(m, p.own?.includes(m)); live.splice(live.indexOf(p), 1); }
  function layFork(at_, first) { // the fork, what hangs over it, and a street at the end of every way
    const spec = opts.next(first), proto = forks[spec.n][serial % 2], p = lay(proto, at_, 'fork', -3); p.spec = spec; p.id = ++serial;
    p.over = 0; p.own = []; for (const fn of [spec.dress, spec.above]) { const b = new Build(); fn(b, proto.W); const m = put(geo(b), solid, 0); m.position.copy(p.m[0].position); m.rotation.y = -at_.h; p.m.push(m); p.own.push(m); }
    p.ends = proto.W.map((w, i) => { const q = lay(streets[(serial * 2 + i) % 6], world(at_, w.P(proto.L)), 'street', -4); q.of = p; q.way = i; q.born += .12 * i; return q; }); return p;
  }
  const first = lay(streets[0], T0, 'street', -4); S.leg = { kind: 'street', P: straight, L: CH, T: T0, hw: () => 2.55, piece: first }; S.fork = layFork(world(T0, straight(CH)), true); S.s = opts.startAt ?? 2;
  function onward() {
    const l = S.leg; S.s -= l.L;
    if (l.kind === 'street') { const f = S.fork; S.leg = { kind: 'flare', P: straight, L: FLARE, T: f.T, hw: f.proto.hw, piece: f }; opts.on('flare', f); }
    else if (l.kind === 'flare') { const f = S.fork, W = f.proto.W; let i = 0; for (let j = 1; j < W.length; j++) if (Math.abs(W[j].o - S.x) < Math.abs(W[i].o - S.x)) i = j; S.x -= W[i].o; hand.u = clamp(S.x / (LANE - .8), -1, 1) * .5; S.leg = { kind: 'way', P: W[i].P, L: f.proto.L, T: f.T, hw: () => LANE, piece: f, way: i }; const was = f; f.took = S.t; opts.choose?.(f, i); opts.on('commit', f, i); S.old = was; S.fork = layFork(world(f.ends[i].T, straight(CH)), false); S.end = f.ends[i]; }
    else { S.leg = { kind: 'street', P: straight, L: CH, T: S.end.T, hw: () => 2.55, piece: S.end }; opts.on('street', S.end); for (const p of [...live]) if (p !== S.end && p !== S.fork && !S.fork.ends.includes(p) && p !== S.old && !(S.old?.ends.includes(p))) lift(p); }
  }
  const api = { S, ways, LANE, FLARE, CH, world, live, me, streets,
    /** How far ahead the parting of the ways is, in metres (0 or less once chosen). */
    toFork() { const l = S.leg; return l.kind === 'street' ? l.L - S.s + FLARE : l.kind === 'flare' ? l.L - S.s : l.L - S.s + CH + FLARE; },
    step(dt) {
      S.t += dt; S.v += clamp(S.vT - S.v, -20 * dt, 12 * dt); S.s += S.v * dt; S.dist += S.v * dt; while (S.s >= S.leg.L) onward();
      const hw = S.leg.hw(S.s) - .82, to = hand.u * hw, dx = (to - S.x) * ease(6.2, dt); S.vx = mixN(S.vx, dt ? dx / dt : 0, .4); S.x = clamp(S.x + dx, -hw, hw);
      const w = world(S.leg.T, S.leg.P(S.s)); S.h = w.h; S.X = w.x + Math.cos(w.h) * S.x; S.Z = w.z + Math.sin(w.h) * S.x; S.cx = w.x; S.cz = w.z; const ahead = S.leg.kind === 'way' ? world(S.leg.T, S.leg.P(Math.min(S.leg.L, S.s + 3))).h : w.h; S.ch += wrap(ahead - S.ch) * ease(4, dt); S.hop = Math.max(0, S.hop - dt * 2.6);
      const n3 = S.leg.kind === 'flare' && S.fork.proto.n === 3 ? 3.4 * smooth(S.s / FLARE) : 0; S.wide += (n3 - S.wide) * ease(4, dt);
      let gz = 0; if (S.eye) gz = clamp(wrap(Math.atan2(S.eye.x - S.X, -(S.eye.z - S.Z)) - S.ch), -.6, .6) * (S.eye.k ?? .7); S.gz += (gz - S.gz) * ease(3.6, dt); // the head turns to what is happening beside the road
      road(S.v);
    },
    draw() { // once a way is taken its hoardings swing up out of sight
      const k = S.leg.kind === 'flare' ? mixN(.72, .9, S.s / FLARE) : .72, over = S.leg.kind === 'way' ? mixN(.9, .72, smooth(S.s / 12)) : k, fx = Math.cos(S.h), fz = Math.sin(S.h), off = S.x * over; look(S.cx + fx * off, 0, S.cz + fz * off, S.ch, { back: S.v * .06 + S.wide, yaw: -S.vx * .006 - S.gz, up: S.leg.kind === 'flare' ? .2 : 0 });
      floor.position.set(S.cx, 0, S.cz); floor.rotation.y = -S.ch;
      const hop = Math.abs(Math.sin(S.hop * 6)) * S.hop * .3; me.position.set(S.X, hop + Math.abs(Math.sin(S.dist * 1.9)) * .012 * Math.min(1, S.v / 6), S.Z); me.rotation.set(0, -S.h - S.vx * .05, S.vx * .014 + (S.tilt || 0)); shade(S.X + .1, 0, S.Z, 2, 3.2, -S.h);
      for (const p of live) { const up = smooth((S.t - p.born) / .55), y = p.born <= 0.2 ? 1 : Math.max(.02, up); for (const m of p.m) if (m !== p.m[0]) m.scale.y = y; if (p.own) { if (S.leg.kind === 'way' && S.leg.piece === p) p.over += (S.t - p.took) * 1.5 * Math.min(1, S.v / 8); p.own[1].position.y = p.over; } if (p.kind === 'street') for (const q of p.proto.people) { if (!q.y && q.walk) q.at = (q.at ?? q.z); const w = world(p.T, [q.x, q.walk ? q.z - Math.sin(S.t * .12 + q.ph) * 2 : q.z]), d = (w.x - S.X) * Math.sin(S.ch) - (w.z - S.Z) * Math.cos(S.ch); if (d < -7 || d > 62 || y < .9) continue; person(q, w.x, 0, w.z, p.T.h, S.t); } }
      opts.draw?.();
    } };
  return api;
}
/** Hoardings over the mouths of the ways: posts, a frame and a panel of colour. The picture is the game's own. */
export function gantry(b, w, o = {}) {
  const f = NEAR, W_ = o.w || 4.7, y = o.y ?? 3.15, P = w.P, wood = mix(T.earth, T.black, .35);
  for (const s of [-1, 1]) { stand(b, P, f, s * (LANE + .1), 0, .2, y + W_ + .15, 'solid', T.black, -.02); stand(b, P, f, s * (LANE + .1), 0, .12, y + W_ + .12, 'solid', wood, 0); }
  stand(b, P, f, 0, y - .16, W_ + .32, W_ + .32, 'solid', T.black, .02); stand(b, P, f, 0, y - .08, W_ + .16, W_ + .16, 'plaster', T.white, .04); return { f, y, w: W_ };
}
export { stand as standOn, umbrella, prop, pt, THREE, KIND };

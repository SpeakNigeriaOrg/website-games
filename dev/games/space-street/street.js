// The diorama: a street seen from a veranda, what stands on it, what goes by on it, the turn of the head, and what a touch lands on. Knows nothing about words.
// Traffic is a set of belts: everything on a belt keeps its distance, so when one thing is stopped by a touch the rest of its belt waits behind it.
import { THREE, Build, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { T, lt, dk, mix, hex } from './art/core.js';
import { CELLS, paintSheet } from './sheet.js';
import { reducedMotion } from '../engine/engine.js';

const END = 6.6, LIMIT = .66, PAN = 2.75; // the wings stand at +-END; how far the head turns (radians) and how far along the road it then looks
const canvas = document.getElementById('c'), t0 = performance.now(), tick = () => new Promise((r) => setTimeout(r));
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear'; // colours go to the screen exactly as mixed
const SKY = mix(mix(T.blue, '#5fa8e0', .5), T.white, .55); gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1.5, 60);
let one, two, sky, stage, elder, elderB, yes = false; const things = [], byId = {}, turners = [], solids = [];

// ---- what never moves
function ground() {
  const b = new Build(), W = END + .1, road = mix(T.grey, T.black, .5), slab = lt(T.earth, .55), kerb = lt(T.grey, .35);
  const strip = (z0, z1, cell, tint, y, n) => { const m = Math.max(1, Math.round((z1 - z0) / 1.1)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const w = 2 * W / n, d = (z1 - z0) / m; b.q([-W + w * i, y, z0 + d * (j + 1)], [-W + w * (i + 1), y, z0 + d * (j + 1)], [-W + w * (i + 1), y, z0 + d * j], [-W + w * i, y, z0 + d * j], cell, tint, { fx: i % 2, fy: j % 2 }); } };
  strip(-3.4, -1.2, 'pave', slab, .06, 11); strip(-1.2, 1.1, 'road', road, 0, 8); strip(1.1, 2.15, 'pave', slab, .06, 11);
  for (const [z, s] of [[-1.2, 1], [1.1, -1]]) { b.q([-W, .068, z], [W, .068, z], [W, .068, z - .1 * s], [-W, .068, z - .1 * s], 'solid', kerb); if (s > 0) b.q([-W, 0, z], [W, 0, z], [W, .068, z], [-W, .068, z], 'solid', dk(kerb, .35)); for (let i = 0; i < 9; i++) gl(b, -W + i * W * 2 / 9, z, -W + (i + 1) * W * 2 / 9, z, .025, T.black, 'line', .072); }
  for (let i = 0; i < 11; i++) gd(b, 'dry', -6 + i * 1.2, -.05, .6, .1, T.white, .008);
  // the veranda the child stands on: a step up, warm boards, a painted edge
  box(b, -W, W, 0, .16, 2.15, 6.4, T.earth, { tile: 3 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const w = 2 * W / 9; b.q([-W + w * i, .17, 2.3 + (j + 1) * 1.4], [-W + w * (i + 1), .17, 2.3 + (j + 1) * 1.4], [-W + w * (i + 1), .17, 2.3 + j * 1.4], [-W + w * i, .17, 2.3 + j * 1.4], 'plank', lt(mix(T.earth, T.yellow, .25), .18), { fx: i % 2 }); } b.q([-W, .172, 2.3], [W, .172, 2.3], [W, .172, 2.15], [-W, .172, 2.15], 'solid', T.white); for (let i = 0; i < 6; i++) gl(b, -W + i * W / 3, 2.3, -W + (i + 1) * W / 3, 2.3, .02, T.black, 'line', .178);
  // the two sides of the stage: the road painted going on
  for (const [x, dir, z] of [[-END, 'l', 2.1], [END, 'r', -3.4]]) face(b, x, .0, z, dir).put('wing', 0, 0, 5.5, 3.93, { t: 0, d: 0, fx: dir === 'r' });
  // buildings
  const B = -1.95, D = -3.3, blk = (x0, x1, h, c, o = {}) => { const f = box(b, x0, x1, .06, h, D, B, c, { top: o.roof ?? lt(T.grey, .3), line: .026 }); return f.z; };
  const wins = (f, xs, y) => xs.forEach((x) => f.put('win', x, y, .5, .54));
  let f = blk(-2.35, -.55, 2.75, lt(T.yellow, .3)); wins(f, [.2, 1.1], 1.98); f = blk(1.75, 3.55, 2.75, mix(T.blue, T.white, .62)); wins(f, [.2, 1.1], 1.98);
  f = blk(3.62, 4.62, 2.05, lt(T.red, .35)); f = blk(4.7, 6.55, 2.75, mix(T.green, T.white, .55)); wins(f, [.22, 1.12], 1.98);
  // a garden wall with its gate, and one behind the bus stop; what grows over them
  f = blk(-.55, 1.75, 1.0, lt(T.white, .3)); f.put('gate', 1.36, .0, .82, .9, { d: .02 }); f = blk(-6.55, -4.55, 1.1, lt(T.earth, .5));
  for (const [x, w] of [[-6.1, 1.1], [-5.1, 1.2], [-.1, 1]]) b.q([x - w / 2, .98, B - .3], [x + w / 2, .98, B - .3], [x + w / 2, .98 + w * .58, B - .3], [x - w / 2, .98 + w * .58, B - .3], 'bush');
  // awnings, thrown forward over the shop doors
  for (const [x0, w] of [[-2.35, 1.8], [1.75, 1.8], [4.76, 1.8]]) { b.q([x0, 1.3, B + .42], [x0 + w, 1.3, B + .42], [x0 + w, 1.52, B], [x0, 1.52, B], 'awning'); }
  const sh = dk(slab, .35); for (const [x, z, w, d] of [[.55, -1.7, 1.5, .5], [-.3, -1.62, .9, .4], [-5.5, -1.75, 1.9, .5]]) gd(b, 'blot', x + .1, z, w, d, sh, .064);
  return b.mesh(one);
}

// ---- the things: each is a group whose origin is its foot
function thing(key, at, w, h, o = {}) { const G = new THREE.Group(); G.position.set(...at); scene.add(G); const t = { key, g: G, y0: at[1], w, h, cy: o.cy ?? h / 2, ox: o.ox ?? 0, lift: 0, ...o }; things.push(t); byId[key] = t; return t; }
const own = (t, ...ms) => { for (const m of ms) { t.g.add(m); m.traverse((n) => { if (n.isMesh) { n.userData.thing = t; solids.push(n); } }); } return t; };
const B0 = (fn, mat = one) => { const b = new Build(); fn(b); return b.mesh(mat); };
const shadow = (w, d, tint) => { const m = B0((b) => gd(b, 'blot', w * .06, 0, w, d, tint, .012)); return m; };
const ONROAD = mix(mix(T.grey, T.black, .5), T.black, .5), ONPAVE = dk(lt(T.earth, .55), .38);
/** Somebody or something flat: painted pictures on one spot, turned most of the way toward us. */
function flat(key, at, pics, o = {}) {
  const K = CELLS[pics[0]], s = o.s ?? 1, W = o.w ?? K.mw * s * .8, H = o.h ?? K.mh * s, t = thing(key, at, W, H, { flat: 1, ox: K.mw * s / 2 - K.ax * s, cy: K.mh * s / 2 - K.ay * s, ...o }), p = board(pics, two, { s }), turn = new THREE.Group(); turn.add(p); own(t, turn); t.pic = p; t.turn = turn; turners.push(turn);
  if (!o.noShade) t.g.add(shadow(W * 1.05, .3, o.road ? ONROAD : ONPAVE)); return t;
}
/** The outline of each vehicle, going right, hundredths of a metre from its tail; dy: height of the painting. c: the colour of each stretch, tail to nose. */
const VEH = {
  car: { L: 212, z: .4, nose: ['carN', 208, 24, 58], back: T.blue, pts: [[4, 24], [4, 52], [12, 62], [50, 66], [74, 102], [84, 108], [142, 108], [152, 102], [176, 66], [200, 58], [208, 46], [208, 24]], c: ['b', 'b', 'b', 'w', 'b', 'b', 'b', 'w', 'b', 'b', 'b'], body: T.blue },
  pickup: { L: 262, z: .43, nose: ['pickN', 254, 26, 66], back: T.yellow, pts: [[4, 26], [4, 64], [12, 66], [14, 100], [30, 122], [72, 122], [100, 96], [138, 92], [144, 66], [146, 110], [154, 116], [196, 116], [206, 110], [222, 74], [246, 66], [254, 54], [254, 26]], c: ['y', 'y', 's', 's', 's', 's', 's', 's', 'b', 'b', 'b', 'b', 'w', 'b', 'b', 'b'], body: lt(T.white, .3) },
  fire: { L: 298, z: .46, nose: ['fireN', 290, 26, 84], back: mix(T.red, '#c8281e', .5), pts: [[4, 26], [4, 126], [206, 126], [206, 144], [214, 150], [262, 150], [276, 138], [286, 94], [290, 82], [290, 26]], c: ['b', 'b', 'b', 'b', 'b', 'b', 'w', 'b', 'b'], body: mix(T.red, '#c8281e', .5) },
};
function vehicle(key, at, dir, s) {
  const v = VEH[key], K = CELLS[key], t = thing(key, at, v.L / 100 * s, K.mh * s, { d: v.z * 2 * s, road: 1 }), X = (u) => (u - v.L / 2) / 100 * s * dir, Z = v.z * s, tint = { b: v.body, y: T.yellow, s: mix(T.earth, T.white, .4), w: '#ffffff' };
  own(t, B0((b) => {
    const h = K.mh * s, w = K.mw * s / 2; b.q([-w, 0, Z], [w, 0, Z], [w, h, Z], [-w, h, Z], key);
    v.pts.slice(1).forEach(([u1, y1], i) => { const [u0, y0] = v.pts[i], q = (u, y, z) => [X(u) - Math.sign(u - v.L / 2) * dir * .012, y / 100 * s - (y > 60 ? .012 : 0), z], up = Math.abs(u1 - u0) > Math.abs(y1 - y0); b.q(q(u0, y0, Z - .005), q(u0, y0, -Z), q(u1, y1, -Z), q(u1, y1, Z - .005), v.c[i] === 'w' ? 'pane' : 'plaster', tint[v.c[i]], { t: up ? 0 : .12 }); b.q(q(u0, y0 + .8, -Z), q(u1, y1 + .8, -Z), q(u1, y1 + .8, -Z + .03), q(u0, y0 + .8, -Z + .03), 'solid', T.black); });
    const end = (cell, u, y0, y1, c) => { const x = X(u) + (u > v.L / 2 ? 1 : -1) * dir * .006; b.q([x, y0 / 100 * s, Z], [x, y0 / 100 * s, -Z], [x, y1 / 100 * s, -Z], [x, y1 / 100 * s, Z], cell, c); }; end(...v.nose); end('tail', 4, v.pts[0][1], Math.min(64, v.pts[1][1]), v.back);
  }, two)); t.g.add(B0((b) => gd(b, 'blot', .12, .05, v.L / 100 * s * 1.08, Z * 2.5, ONROAD, .012))); return t;
}

// ---- belts, and those who move about by themselves
const belts = {
  near: { z: .52, dir: 1, v: .66, span: 18, on: [] }, far: { z: -.62, dir: -1, v: .62, span: 17.4, on: [] },
  farPath: { z: -1.42, dir: -1, v: .42, span: 14.8, on: [] }, nearPath: { z: 1.36, dir: 1, v: .9, span: 16, on: [] },
}; for (const b of Object.values(belts)) { b.s = 0; b.holds = new Set(); }
const ride = (belt, key, at, step = null) => { const t = byId[key], b = belts[belt]; t.belt = b; t.at = at * b.span; t.step = step; b.on.push(t); };
const mod = (a, n) => ((a % n) + n) % n, beltX = (t, s = t.belt.s) => t.belt.dir * (mod(t.at + s, t.belt.span) - t.belt.span / 2);
const holds = new Set(); // things standing still because they were touched
export const hold = (key, on) => { const t = byId[key], h = t.belt?.holds; if (on) { holds.add(key); h?.add(key); } else { holds.delete(key); h?.delete(key); } };
export const free = () => { for (const k of [...holds]) hold(k, false); };
const FLY = 23; let flyT = 9, henT = 0, clock = 0;
/** Where the bird is, t seconds into its round: in from the right, down onto the tree, a rest, and away to the left. */
function fly(t) { const top = [.45, 2.5], e = (u) => u * u * (3 - 2 * u); if (t < 7.5) { const u = t / 7.5; return [6.9 + (top[0] - 6.9) * u, 1.75 + Math.sin(u * Math.PI) * .45 + (top[1] - 1.75) * e(u), 1]; } if (t < 14) return [...top, 0]; if (t < 21) { const u = (t - 14) / 7; return [top[0] - 7.4 * u, top[1] - .7 * e(u) + Math.sin(u * Math.PI) * .3, 1]; } return [-20, 2, 0]; }
function live(dt) {
  clock += dt; const calm = reducedMotion();
  for (const b of Object.values(belts)) { if (!b.holds.size) b.s += b.v * dt; for (const t of b.on) { const x = beltX(t); t.g.position.x = x; t.g.visible = Math.abs(x) < END + t.w / 2 + .1; if (t.step) t.pic.userData.show((b.s + t.at) / t.step); if (t.road && !calm) t.lift = b.holds.size ? 0 : Math.abs(Math.sin((b.s + t.at) * 7)) * .012; } }
  const bird = byId.bird; if (!holds.has('bird')) flyT = (flyT + dt) % FLY; { const [x, y, up] = fly(flyT); bird.g.position.x = x; bird.fy = y; bird.g.visible = Math.abs(x) < END + .3; bird.pic.userData.show(holds.has('bird') ? (up ? 1 : 2) : up ? Math.floor(clock * 5) % 2 : 2); }
  const hen = byId.hen; if (!holds.has('hen')) henT += dt; { const T_ = 22, u = mod(henT, T_) / T_, k = u < .5 ? u * 2 : 2 - u * 2, st = k * 9, go = Math.min(1, (st % 1) / .6), x = -3.9 + (Math.floor(st) + go) / 9 * 2.6; hen.g.position.x = x; hen.pic.scale.x = u < .5 ? -1 : 1; hen.pic.userData.show(go < 1 ? Math.floor(henT * 6) % 2 : 2); }
  const pl = byId.player, ph = (holds.has('player') ? 0 : clock % 1.5) / 1.5; pl.pic.userData.show(ph < .22 ? 1 : 0); pl.ball.position.set(-.42 - Math.sin(ph * Math.PI) * .22, Math.sin(ph * Math.PI) * .95, .03);
  const bk = byId.barker, c = clock % 2.6; bk.pic.userData.show(c < 1.1 && (c % .36) < .18 ? 1 : 0); byId.dozer.pic.scale.y = 1 + (calm ? 0 : Math.sin(clock * 1.7) * .035); byId.caller.pic.userData.show(Math.floor(clock * 2.6) % 5 < 2 ? 1 : 0);
}
/** Seconds until this can be seen well from where the head is turned now; 0 if it can be already. Things that stand still: 0 in view, 3 out of it (a turn away). */
export function eta(key) { const t = byId[key], cx = aimX(), R = (halfW() - t.w * .3); if (t.belt) { for (let s = 0; s < t.belt.span / t.belt.v; s += .5) if (Math.abs(beltX(t, t.belt.s + s * t.belt.v) - cx) < R && t.belt.span / 2 > 0) return s; return 99; } if (key === 'bird') { for (let s = 0; s < FLY; s += .5) if (Math.abs(fly((flyT + s) % FLY)[0] - cx) < R) return s; return 99; } return Math.abs(t.g.position.x - cx) < R ? 0 : 3; }

// ---- one clock for everything else that moves
const jobs = new Set(), EASE = { io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
export function run(ms, fn, { ease = 'lin', key = null } = {}) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } const j = { t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res }; jobs.add(j); }); }
export const wait = (ms) => new Promise((r) => setTimeout(r, ms)); // real time: a round must go on when frames are slow or not drawn
export const hop = (id, big = 1) => { const t = byId[id]; return run(520, (k) => { const u = Math.min(1, k / .72), a = Math.sin(u * Math.PI), l = k > .72 ? Math.sin((k - .72) / .28 * Math.PI) : 0; t.up = k >= 1 ? 0 : a * .2 * big; t.g.scale.set(1 + l * .07 - a * .03, 1 - l * .1 + a * .05, 1); if (k >= 1) t.g.scale.set(1, 1, 1); }, { key: 'pose' + id }); };
export const shake = (id) => { const t = byId[id]; return run(420, (k) => { t.g.rotation.z = Math.sin(k * Math.PI * 5) * .05 * (1 - k); }, { key: 'pose' + id }); };
export const elderNo = () => run(620, (k) => { elderB.rotation.z = k >= 1 ? 0 : Math.sin(k * Math.PI * 4) * .06 * (1 - k * .5); }, { key: 'elder' });
export const elderYes = () => run(560, (k) => { elderB.position.y = k >= 1 ? 0 : Math.abs(Math.sin(k * Math.PI * 2)) * .1 * (1 - k * .5); }, { key: 'elder' });
/** Speaking: rocks in small steps, ten a second, and the mouth moves. */
export const elderTalk = (ms) => run(ms, (k) => { const s = Math.floor(k * ms / 100); elderB.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * .022; elderB.userData.show(k < 1 && s % 3 !== 2 ? 2 : yes ? 1 : 0); }, { key: 'elder' });
export const elderHush = () => run(1, () => {}, { key: 'elder' });
/** Turns from the road to the child (true) or back to watching the road (false). */
export const elderTurn = (to) => { if (yes === to) return Promise.resolve(); yes = to; return run(420, (k) => { elderB.scale.x = Math.max(.06, Math.abs(1 - 2 * k)); elderB.position.y = k >= 1 ? 0 : Math.sin(k * Math.PI) * .07; if (k >= .5) elderB.userData.show(to ? 1 : 0); }, { key: 'elder' }); };
export function elderHead() { const p = new THREE.Vector3(elder.position.x, elder.position.y + 1.72, elder.position.z).project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }

// ---- turning the head
const V = { yaw: 0, to: 0, v: 0, drag: null };
export const view = { get yaw() { return V.yaw; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) V.yaw = V.to; }, LIMIT };
/** The turn that puts this place on the road in the middle. */
export const yawAt = (x) => Math.asin(Math.max(-1, Math.min(1, -x / PAN * Math.sin(LIMIT)))); export const placeOf = (id) => byId[id].g.position.x;
const aimX = () => -PAN * Math.sin(V.yaw) / Math.sin(LIMIT), halfW = () => Math.tan(cam.fov * Math.PI / 360) * cam.aspect * dist;
let dist = 10, pitch = .5, aim = .8, aimZ = 0, wide = false, ratio = Math.min(2, devicePixelRatio || 1);
function resize() {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.1; wide = !tall; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 40 : 32; cam.updateProjectionMatrix();
  const half = Math.tan(cam.fov * Math.PI / 360); pitch = tall ? .5 : .4; dist = tall ? Math.max(4.7 / 2 / (half * cam.aspect), 4.4 / 2 / half) : 5.1 / 2 / half; aim = tall ? .75 : .72; aimZ = tall ? .1 : .1;
}
const P0 = new THREE.Vector3(), P2 = new THREE.Vector2();
function place() {
  const y = V.yaw, ax = aimX(); cam.position.set(ax + Math.sin(y) * Math.cos(pitch) * dist, aim + Math.sin(pitch) * dist, aimZ + Math.cos(y) * Math.cos(pitch) * dist); cam.lookAt(ax, aim, aimZ); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; sky.rotation.y = y; sky.position.set(ax - Math.sin(y) * 14, 0, -Math.cos(y) * 14);
  // the elder keeps beside the child: always at the same place in the picture, the feet where the look through that place meets the floor
  P0.set(-.6, wide ? -1.3 : -.46, .5).unproject(cam).sub(cam.position).normalize(); const k = (.17 - cam.position.y) / P0.y; elder.position.copy(P0).multiplyScalar(k).add(cam.position); if (elder.position.z < 2.15) elder.position.y = .06; elder.rotation.y = y * .85;
}

// ---- what can be seen from here, and where it is on the screen
const ray = new THREE.Raycaster(), SAMPLE = [[0, 0], [-.55, -.45], [.55, -.45], [-.55, .45], [.55, .45]];
const point = (t, u, v) => { const p = t.g.position, c = t.flat ? Math.cos(V.yaw * .85) : 1, s = t.flat ? Math.sin(V.yaw * .85) : 0, X = t.ox + u * t.w / 2; return P0.set(p.x + X * c, p.y + t.cy + v * t.h / 2, p.z + (t.d ?? 0) / 2 - X * s); };
const up = (n) => { for (let o = n; o; o = o.parent) if (!o.visible) return false; return true; };
function first(ndc) { ray.setFromCamera(ndc, cam); return ray.intersectObjects(solids, false).find((h) => up(h.object))?.object ?? null; }
const project = () => { P0.project(cam); return P2.set(P0.x, P0.y); };
/** Which things can be seen (and so touched) now. */
export function visibleNow() { scene.updateMatrixWorld(); return things.filter((t) => { if (!t.g.visible) return false; const r = rectOf(t.key), cx = r.x + r.w / 2; if (cx < 4 || cx > innerWidth - 4) return false; let n = 0; for (const [u, v] of SAMPLE) { point(t, u, v); project(); if (Math.abs(P2.x) < 1 && Math.abs(P2.y) < 1 && first(P2)?.userData.thing === t) n++; } return n >= 2; }).map((t) => t.key); }
/** The box a thing fills on the screen, in px. */
export function rectOf(id) { const t = byId[id]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { point(t, u, v); project(); const x = (P2.x + 1) / 2 * innerWidth, y = (1 - P2.y) / 2 * innerHeight; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; }
export const TOUCH = 92; // px: 15 mm on a phone. Everything takes a touch at least this wide and high, however small it is drawn
export const zoneOf = (id) => { const r = rectOf(id), w = Math.max(TOUCH, r.w), h = Math.max(TOUCH, r.h); return { x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h }; };
/** What is under a touch: the thing itself, 'elder', or the nearest thing in view whose touching area it is in. Small things win from big ones behind them. */
export function pick(x, y, seen) {
  scene.updateMatrixWorld(); const o = first(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)), hit = o?.userData.thing; if (o?.userData.elder) return 'elder'; if (hit && !hit.big) return hit.key;
  let best = null, bd = 1e9; for (const id of seen) { if (byId[id].big) continue; const z = zoneOf(id); if (x < z.x || y < z.y || x > z.x + z.w || y > z.y + z.h) continue; const r = rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd) { bd = d; best = id; } } return best ?? hit?.key ?? null;
}

// ---- the loop
export const STAT = { paintMs: 0, ppm: 0, frames: [], ratio: () => ratio, info: () => gl_.info.render,
  /** For the checks: ms to move everything and draw one frame to the last pixel, n frames through the whole turn. */
  bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); live(.016); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); out.push(performance.now() - t); } V.yaw = was; place(); return out.sort((a, b) => a - b); } };
let last = 0, onFrame = () => {}, slow = 0; export const eachFrame = (fn) => { onFrame = fn; };
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(60, gap); last = t; const c0 = performance.now();
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 130));
  live(Math.min(300, gap) / 1000); for (const j of [...jobs]) { j.t += Math.min(300, gap); const k = Math.min(1, j.t / j.ms); if (jobs.has(j)) { if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); } }
  for (const o of things) o.g.position.y = (o.fy ?? o.y0) + o.lift + (o.up ?? 0); place(); gl_.render(scene, cam); onFrame(t);
  STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift();
  slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); } // a slow phone gets fewer pixels, not fewer frames
}

// ---- the hand: a drag turns the head, a touch that does not travel is a touch on a thing: whatever was there when
// the finger came down, since things move on while it is lifted
export function hand(node, { onDown, onTouch, onTurn }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false, on: onDown(e.clientX, e.clientY) }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 1.7 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; onTurn(); } if (!d.far) return; V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw + (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 + (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const end = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup') onTouch(d.on, e); }; node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
}

/** Paints the sheet and puts the street together. words: rows of content.json by id, for the shop boards. */
export async function build(words) {
  const sheet = await paintSheet(words, tick), tex = texture(sheet.canvas); one = material(tex, false); two = material(tex, true); STAT.ppm = sheet.ppm;
  stage = ground(); scene.add(stage); solids.push(stage);
  { const b = new Build(), f = face(b, -16, -10, 0, 'z'); for (let i = 0; i < 40; i++) f.put('dry', rg(-2, 28), rg(8, 24), rg(5, 9), rg(.5, 1.3), { t: 0, tint: i % 3 ? mix(SKY, T.white, rg(.15, .5)) : mix(SKY, T.blue, rg(.03, .08)), d: i * .002 }); sky = b.mesh(two); sky.renderOrder = -1; scene.add(sky); }
  const B = -1.95, deco = (cell, x, y, z, s) => { const G = new THREE.Group(), p = board(cell, two, { s }); G.position.set(x, y, z); G.add(p); scene.add(G); turners.push(G); return G; };
  // shops and the big house: the open front and its board take the touch
  const shop = (key, x, cell, sign) => { const S = CELLS[sign], w = Math.min(1.62, S.mw), h = w * S.mh / S.mw; own(thing(key, [x, .06, B], 1.8, 1.85, { big: 1 }), B0((b) => { const f = face(b, -.9, 0, .03, 'z'); f.put(cell, .03, .02, 1.74, 1.26, { t: 0, d: 0 }); f.put(sign, .9 - w / 2, 1.5, w, h, { t: 0, d: .03 }); })); };
  shop('food', -1.45, 'shopFood', 'sFood'); shop('cloth', 2.65, 'shopCloth', 'sCloth'); shop('shoes', 5.66, 'shopShoes', 'sShoes');
  { const m = B0((b) => { const f = face(b, 3.62, .06, B + .03, 'z'); f.put('shopPhone', .06, .02, .88, 1.1, { t: 0, d: 0 }); f.put('sPhone', .25, 1.3, .5, .37, { t: 0, d: 0 }); }); scene.add(m); solids.push(m); }
  own(thing('house', [-3.45, .06, B], 2, 3.9, { big: 1, h: 3.9 }), B0((b) => { const w = mix(T.red, T.white, .5), f = box(b, -1, 1, 0, 3.9, D_(), 0, w, { top: T.red, line: .03 }).z; f.put('door', .72, 0, .56, 1.08, { d: .02 }); for (const x of [.1, 1.4]) f.put('win', x, .42, .5, .54, { d: .02 }); for (const y of [1.5, 2.75]) { for (const x of [.12, .75, 1.38]) f.put('win', x, y + .12, .5, .62, { d: .02 }); f.put('solid', 0, y - .1, 2, .09, { tint: T.white, d: .06 }); f.put('rail', .02, y - .02, 1.96, .4, { t: 0, d: .16 }); } b.q([-1.1, 3.9, .14], [1.1, 3.9, .14], [.95, 4.35, -.7], [-.95, 4.35, -.7], 'plank', T.red); }));
  // the bus stop, the tree, plants on the veranda
  const stop = B0((b) => { const f = face(b, -6.35, .06, -1.72, 'z'); f.put('stop', 0, 0, 1.6, 1.68, { t: 0, d: 0 }); f.put('busSign', 1.62, 0, .5, 1.7, { t: 0, d: .2 }); }, two); scene.add(stop); solids.push(stop);
  const tr = deco('tree', .5, .06, -1.74, .95); solids.push(...tr.children[0].children); const bn = deco('bench', -.3, .06, -1.66, .8); void bn; deco('pot', 2.6, .17, 2.5, 1); deco('pot', -3.6, .17, 2.5, 1.1); deco('pot', 5.6, .17, 2.5, 1);
  // those who stay
  flat('sitter', [-.3, .06, -1.56], ['elder']); flat('caller', [-4.85, .06, -1.5], ['phone0', 'phone1']); flat('barker', [3.55, .06, -1.5], ['bark0', 'bark1']);
  flat('dozer', [1.2, .06, 1.75], ['doze'], { w: .7 }); const pl = flat('player', [-.75, .06, 1.72], ['play0', 'play1'], { w: .7 }); pl.ball = board('ball', two); pl.turn.add(pl.ball); pl.ball.children[0].userData.thing = pl; solids.push(pl.ball.children[0]);
  flat('hen', [-2.6, .06, -1.36], ['hen0', 'hen1', 'hen2']); flat('bird', [0, 2, -1.2], ['bird0', 'bird1', 'bird2'], { noShade: 1 });
  // those who go by
  const ST = 1.14; vehicle('car', [0, 0, belts.near.z], 1, ST); vehicle('fire', [0, 0, belts.far.z], -1, ST); vehicle('pickup', [0, 0, belts.far.z], -1, ST);
  flat('okada', [0, 0, belts.near.z], ['okada0', 'okada1'], { road: 1, s: 1.05 }); flat('bike', [0, 0, belts.near.z], ['bike0', 'bike1', 'bike2', 'bike3'], { road: 1, s: 1.05 });
  flat('runner', [0, .06, belts.nearPath.z], ['run0', 'run1', 'run2', 'run3']); flat('farmer', [0, .06, belts.farPath.z], ['farm0', 'farm1', 'farm2', 'farm3']);
  ride('near', 'bike', .46, .14); ride('near', 'okada', .13, .5); ride('near', 'car', .8); ride('far', 'pickup', .42); ride('far', 'fire', .92); ride('farPath', 'farmer', .62, .19); ride('nearPath', 'runner', .15, .22);
  elder = new THREE.Group(); elderB = board(['gran0', 'gran1', 'gran2'], two); elder.add(elderB); elderB.traverse((n) => { if (n.isMesh) { n.userData.elder = true; solids.push(n); } }); scene.add(elder);
  addEventListener('resize', resize); resize(); live(0); place(); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);
}
const D_ = () => -1.35;
export const keys = () => things.map((t) => t.key);

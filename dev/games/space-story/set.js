// The diorama: a compound with its gate, the front of a house, and a bedroom whose near wall is cut away. The people and the dog are the story's own puppets
// (paint/), each drawn on its own small canvas and stood up as a flat board. Knows where things are and what a touch lands on; knows no sentence and no turn.
import { THREE, Build, Fr, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { reducedMotion } from '../engine/engine.js';
const t0 = performance.now(), canvas = document.getElementById('c'), view = document.getElementById('view'), LIMIT = .95, U = .0027; // U: metres to a painter's unit
PX = .9; for (const w of ['kid', 'dad']) castCels(w); dogCels();
const sheet = paintSheet(), tex = texture(sheet.canvas), gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear';
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .5, 60);
const outM = material(tex, false), out2 = material(tex, true), inM = material(tex, false), in2 = material(tex, true); // outside goes dark at night, the rooms are lit
export const SPOT = { gate: [-1.5, .55], door: [-.48, -.12], bed: [1.3, -.55], under: [1.3, -.5], window: [-1.5, -.1], table: [.5, -.9] };
const L = -2.1, R1 = 2.1, W0 = .12, B = -1.7, F0 = -.55, H = 2.1, FZ = 1.75, UB = .48, MT = .64, X0b = .7, X1b = 2, ZB = -.95; // left, right, bedroom's left wall, back, house front, height, front edge; under the bed, its top
const wall = lt(T.yellow, .5), bedW = mix(mix(T.red, T.white, .72), T.yellow, .12), wood = mix(T.earth, T.black, .12), leafC = mix(T.earth, T.white, .5);

function outside() {
  const b = new Build(); box(b, L - .06, R1 + .06, -.18, -.006, B - .05, FZ, mix(T.earth, T.black, .25), { line: .03 });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const w = (R1 - L) / 6, d = (FZ - F0) / 5; gd(b, 'paving', L + w * (i + .5), F0 + d * (j + .5), w, d, '#ffffff', 0); }
  const h = box(b, L, W0, 0, H, B, F0, wall, { top: leafC }), f = h.z; void h;
  f.put('solid', 0, 0, W0 - L, .16, { tint: T.red, d: .012 }); f.ln(0, .16, W0 - L, .16, .02);
  box(b, L - .07, W0 + .05, H, H + .1, B - .04, F0 + .16, T.white, { top: lt(T.grey, .3) }); // the roof slab, its edge over the door
  for (const [x, z] of [[-1.5, -1.25], [-.72, -1.25]]) b.q([x - .33, H + .14, z + .24], [x + .33, H + .14, z + .24], [x + .33, H + .34, z - .2], [x - .33, H + .34, z - .2], 'panel', '#ffffff');
  f.frame(1.22, 0, .8, 1.86, .03, T.black, .03); f.put('solid', 1.18, 1.86, .88, .07, { tint: T.white, d: .05 }); gd(b, 'solid', -.48, F0 + .17, .9, .3, mix(T.grey, T.white, .3), .02); // the door's frame and step
  const lw = face(b, L, 0, FZ - .02, 'l'), gl1 = FZ - .02 - 1.15, W = FZ - .02 - F0; // the compound wall, with the gate in it
  for (const [u, w] of [[0, gl1 - .5], [gl1 + .5 + .1, W - gl1 - .6]]) { lw.wall(u, 0, w, 1.05, T.white); lw.put('solid', u, 1.0, w, .08, { tint: T.red, d: .02 }); lw.frame(u, 0, w, 1.08, .022); }
  for (const u of [gl1 - .56, gl1 + .5]) { lw.put('solid', u, 0, .14, 1.26, { tint: wall, d: .03 }); lw.frame(u, 0, .14, 1.26, .02, T.black, .04); }
  const sh = mix(leafC, T.black, .4); gd(b, 'blot', -1.72, 1.52, .5, .24, sh, .008); return b.mesh(outM);
}
function inside() {
  const b = new Build(); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const w = (R1 - W0) / 4, d = (0 - B) / 3; gd(b, 'floor', W0 + w * (i + .5), B + d * (j + .5), w, d, '#ffffff', .012); }
  gl(b, W0, 0, R1, 0, .035, T.black, 'line', .016);
  const back = face(b, W0, 0, B, 'z'), left = face(b, W0 + .004, 0, F0, 'l'), right = face(b, R1, 0, B, 'r');
  for (const [f, w] of [[back, R1 - W0], [left, F0 - B], [right, -B]]) { f.wall(0, 0, w, H, bedW); f.put('solid', 0, 0, w, .1, { tint: T.white, d: .012 }); f.ln(0, .1, w, .1, .016); f.ln(0, H, w, H, .045); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .03); }
  back.put('nightwin', .95, 1.12, .78, .64, { t: 0, d: .02 }); back.put('art', .2, 1.3, .44, .36, { t: 0, d: .02 }); right.put('art', .5, 1.15, .5, .4, { t: 0, d: .02 });
  const fr = face(b, L, 0, F0, 'z'); fr.put('window', .28, .82, .72, .72, { t: 0, d: .02 }); fr.put('solid', .22, .74, .84, .08, { tint: T.white, d: .06 }); fr.ln(.22, .74, 1.06, .74, .02, T.black, .07); fr.put('hall', 1.22, 0, .8, 1.86, { t: 0, d: .016 });
  // the bed: two boards, a mattress, and the dark underneath
  box(b, X0b - .06, X0b, 0, 1.0, B + .02, ZB, wood, { cell: 'plank' }); box(b, X1b, X1b + .05, 0, .78, B + .02, ZB, wood, { cell: 'plank' }); box(b, X0b, X1b, UB, MT, B + .02, ZB, T.white); face(b, X0b, 0, B + .1, 'z').put('solid', 0, .01, X1b - X0b, UB, { tint: dk(bedW, .6), d: 0 }); gd(b, 'solid', (X0b + X1b) / 2, (B + ZB) / 2, X1b - X0b, ZB - B, dk(mix(T.earth, T.white, .3), .45), .02);
  const p = box(b, X0b + .03, X0b + .3, MT, MT + .1, B + .1, ZB - .08, lt(T.yellow, .4)); void p;
  box(b, .2, .56, 0, .5, B + .02, B + .36, wood, { cell: 'plank' }); return b.mesh(inM); // the table by the bed
}
const outMesh = outside(), inMesh = inside(); scene.add(outMesh, inMesh);
const M1 = (fn, m = inM) => { const b = new Build(); fn(b); return b.mesh(m); }, turners = [];
const deco = (cell, x, y, z, w, m) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(board(cell, w, m)); scene.add(g); turners.push(g); return g; };
deco('plant', -1.72, 0, 1.5, .42, out2); deco('lamp', .4, .5, -1.5, .3, in2);
const quilt = M1((b) => box(b, X0b + .36, X1b - .01, MT, MT + .3, ZB - .42, ZB - .02, T.blue, { cell: 'quilt', tile: .5, topCell: 'quilt', top: '#ffffff' }).z.wall(0, 0, X1b - X0b - .37, .3, '#ffffff', { cell: 'quilt', tile: .5, d: .004 })), spread = M1((b) => { box(b, X0b + .36, X1b - .01, MT, MT + .05, B + .04, ZB + .01, T.blue, { top: '#ffffff', topCell: 'quilt' }).z.put('solid', 0, 0, 1, .05, { tint: T.blue, d: .003 }); }); scene.add(quilt, spread); quilt.visible = false;
const hung = (cell, x, y, z, w, h) => { const g = new THREE.Group(); g.position.set(x, y, z); const m = M1((b) => face(b, -w / 2, -h, 0, 'z').put(cell, 0, 0, w, h, { t: 0, d: 0 }), in2); g.add(m); scene.add(g); return g; };
const valance = hung('valance', (X0b + X1b) / 2, UB + .02, ZB + .02, X1b - X0b, UB), tcloth = hung('tcloth', .38, .53, B + .4, .42, .5);
const hinge = (x, y, z, m) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(m); scene.add(g); return g; };
const leaf = hinge(L + 1.22, 0, F0 + .035, M1((b) => face(b, 0, 0, 0, 'z').put('door', 0, .01, .8, 1.84, { t: 0, d: 0 }), out2)); // white by day and by night: it is lit by the lamp inside
const gateG = hinge(L + .02, 0, .6, M1((b) => face(b, 0, 0, .5, 'l').put('gate', 0, .03, 1, 1.1, { t: 0, d: 0 }), out2)); void gateG;
const SKY = ['#cfdcd6', '#33425f'].map((c) => hex(c).map((v) => v / 255)), NIGHTLIGHT = [.76, .74, .94], sky = (() => { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 40; i++) { const s = rg(.1, .22); f.put('star', rg(0, 27), rg(4, 19), s, s, { t: 0, tint: T.white, d: 0 }); } f.put('moon', 10.6, 15.2, 1.5, 1.5, { t: 0, d: .02 }); const m = b.mesh(material(tex, true)); m.renderOrder = -1; scene.add(m); return m; })();

// ---- the people and the dog
export const FIG = {}, S = { talking: null, dirty: true };
const FRAME = { kid: [-135, -16, 135, 452, .85], dad: [-190, -16, 190, 676, .64], dog: [-172, -16, 150, 262, .85] };
class Figure {
  constructor(id, flip) {
    const [x0, y0, x1, y1, k] = FRAME[id], c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * k); c.height = Math.round((y1 - y0) * k); this.ctx = c.getContext('2d');
    Object.assign(this, { id, flip, k, w: { kid: .5, dad: .66, dog: .7 }[id], h: { kid: 1.18, dad: 1.74, dog: .66 }[id], turn: .85, L: { a: 0, ear: 0, tail: 0, blink: 0, breath: 0, say: '' }, blinkAt: 900 + Math.random() * 2000, wag: 0, clock: 0, drawn: -1e9, stale: true, person: id !== 'dog' });
    this.t = new Track(id === 'dog' ? { ...DOG0, s: 1 } : { ...standing(id), s: 1, x: 0, y: 0 }); this.tex = texture(c); this.g = new THREE.Group(); const b = new Build(); CELLS['fig-' + id] = { u0: 0, v0: 1, u1: 1, v1: 0, w: c.width, h: c.height }; const u = id === 'dog' ? U * 1.16 : U; b.q([x0 * u, y0 * u, 0], [x1 * u, y0 * u, 0], [x1 * u, y1 * u, 0], [x0 * u, y1 * u, 0], 'fig-' + id); this.mesh = b.mesh(material(this.tex, true)); this.g.add(this.mesh); scene.add(this.g); FIG[id] = this;
  }
  step(dt) {
    this.clock += dt; const busy = this.t.busy || this.walking; this.t.step(dt); const talk = S.talking === this.id; let hot = busy || talk || this.was; this.was = busy || talk;
    if (this.clock > this.blinkAt) { const on = this.clock < this.blinkAt + 110 ? 1 : 0; if (on !== this.L.blink) { this.L.blink = on; hot = true; } if (!on) this.blinkAt = this.clock + 1800 + Math.random() * 3200; }
    if (this.wag && !reducedMotion()) hot = true; if (!(hot || this.stale) || this.clock - this.drawn < 80 && !this.stale) return false;
    this.L.tail = this.wag ? Math.sin(this.clock / 90) * 16 : 0; this.L.say = talk ? ['oh', 'press', 'oh', 'calm'][Math.floor(this.clock / 125) % 4] : ''; this.draw(); return true;
  }
  draw() {
    this.stale = false; this.drawn = this.clock; const [x0, , , y1] = FRAME[this.id], c = this.ctx, k = this.k; use(c); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(k, 0, 0, k, -x0 * k, y1 * k);
    const p = this.t.p; if (this.person) { const a = CAST[this.id], q = { ...p, y: -(a.foot - a.hip[1]) }; if (p.run || p.go) this.legs(q); drawPerson(this.id, q, this.L, this.flip); } else drawDog(p, this.L, this.flip); this.tex.needsUpdate = true;
  }
  legs(q) { if (this.id === 'dad') { stride(q); return; } const l = (ph) => [Math.cos(ph) * 46, 288 - Math.max(0, Math.sin(ph)) * 44], [a, b] = l(q.ph), [c, d] = l(q.ph + Math.PI); Object.assign(q, { lx: a - 8, ly: b, rx: c + 8, ry: d, fx: -44 + Math.cos(q.ph + Math.PI) * 30, fy: 92, nx: 34 + Math.cos(q.ph) * 30, ny: 92, hF: 'fist', hN: 'fist' }); }
  pose(o) { this.t.cut().set(o); this.stale = true; return this.t; }
}
new Figure('kid', 1); new Figure('dad', -1); new Figure('dog', 1);
class Thing { constructor(id, w, h, cells) { this.id = id; this.w = w; this.h = h; this.turn = .85; this.g = new THREE.Group(); this.m = {}; for (const [n, cell, cw, y, z] of cells) { const m = board(cell, cw, in2); m.position.set(0, y, z); this.g.add(m); this.m[n] = m; } scene.add(this.g); FIG[id] = this; } step() { return false; }
  show(...names) { for (const n in this.m) this.m[n].visible = names.includes(n); S.dirty = true; } }
new Thing('old', .56, .3, [['pair', 'oldshoes', .56, 0, 0]]);
new Thing('neu', .56, .48, [['box', 'box', .54, 0, 0], ['open', 'boxopen', .54, 0, .012], ['pair', 'newshoes', .5, .18, 0], ['worn', 'newshoes', .42, 0, 0]]);
const bark = board('bark', .3, in2); bark.visible = false; scene.add(bark);

// ---- one clock
const jobs = new Set(), E = { io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t, out: (t) => 1 - (1 - t) ** 3 };
/** fn(0..1) over ms. A new job with the same key replaces the old one where it stands. */
export function run(ms, fn, { ease = 'io', key = null } = {}) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) jobs.delete(j); if (reducedMotion()) ms = Math.min(ms, 60); jobs.add({ t: 0, ms, fn: (t) => fn(E[ease](t)), key, res }); }); }
export const cut = () => { for (const j of [...jobs]) if (!j.key?.startsWith('set')) jobs.delete(j); for (const f of Object.values(FIG)) { if (f.walking) { f.walking = false; Object.assign(f.t.p, { run: 0, go: 0 }); f.stale = true; } } bark.visible = false; };
/** Walks there. at: [x, z, y]. */
export function go(id, at, { ms, hop = 0, face: turnTo } = {}) {
  const f = FIG[id], p = f.g.position, a = [p.x, p.z, p.y], b = [at[0], at[1], at[2] ?? 0], d = Math.hypot(b[0] - a[0], b[1] - a[1]); f.rest = b[2]; f.g.rotation.z = 0; f.turn = .85; ms ??= Math.max(260, Math.min(1500, d / 1.7 * 1000)); const legs = f.t && d > .1 && !f.lying; f.lying = false;
  if (legs) { if (Math.abs(b[0] - a[0]) > .06) f.flip = b[0] > a[0] ? -1 : 1; f.walking = true; f.t.cut(); Object.assign(f.t.p, f.person ? (id === 'dad' ? { go: 1, ph: 0 } : { run: 1, ph: 0 }) : { st: 'stand', run: 1, ph: 0, eyes: 'open' }); }
  const steps = d / (id === 'dad' ? .55 : .4) * Math.PI; return run(ms, (k) => { p.set(a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k + (legs ? Math.abs(Math.sin(k * steps)) * .035 : Math.sin(k * Math.PI) * hop), a[1] + (b[1] - a[1]) * k); if (legs) f.t.p.ph = k * steps; if (k >= 1 && legs) { f.walking = false; f.t.p.run = f.t.p.go = 0; if (turnTo) f.flip = turnTo; f.stale = true; } }, { ease: legs ? 'lin' : 'io', key: 'go' + id });
}
export const put3 = (id, at, turnTo) => { const f = FIG[id]; for (const j of jobs) if (j.key === 'go' + id) jobs.delete(j); f.walking = false; f.lying = false; if (f.t) f.t.p.run = f.t.p.go = 0; f.rest = at[2] ?? 0; f.g.position.set(at[0], f.rest, at[1]); f.g.rotation.z = 0; f.turn = .85; if (turnTo) f.flip = turnTo; f.stale = true; S.dirty = true; };
/** Down to where it was last put or walked to (rest), never to the height it happened to have in the air when a second hop began. */
export const hop = (id, n = 1, h = .16) => { const f = FIG[id], g = f.g; return run(330 * n, (k) => { const y = f.rest ?? 0; g.position.y = k >= 1 ? y : y + Math.abs(Math.sin(k * Math.PI * n)) * h; }, { ease: 'lin', key: 'hop' + id }); };
export const shake = (id) => { const m = FIG[id].mesh ?? FIG[id].g.children[0], y = 0; return run(560, (k) => { m.position.x = k >= 1 ? y : Math.sin(k * Math.PI * 5) * .045 * (1 - k); }, { ease: 'lin', key: 'shake' + id }); };
/** On the bed, under the quilt. */
export function lie(id = 'kid') { const f = FIG[id]; put3(id, [X1b - .1, ZB - .45, MT + .13]); f.lying = true; f.turn = 0; f.g.rotation.z = 1.52; quilt.visible = true; spread.visible = false; }
export const unlie = () => { quilt.visible = false; spread.visible = true; S.dirty = true; };
let doorV = 0, liftV = 0, tV = 0, nightV = 0;
export const door = (v, ms = 420) => { const a = doorV; return run(ms, (k) => { doorV = a + (v - a) * k; leaf.rotation.y = -1.75 * doorV; }, { key: 'set-door' }); };
export const lift = (v, ms = 320) => { const a = liftV; return run(ms, (k) => { liftV = a + (v - a) * k; valance.scale.y = 1 - .86 * liftV; }, { key: 'set-lift' }); };
export const tlift = (v, ms = 260) => { const a = tV; return run(ms, (k) => { tV = a + (v - a) * k; tcloth.scale.y = 1 - .6 * tV; }, { key: 'set-t' }); };
export const night = (v, ms = 900) => { const a = nightV; return run(ms, (k) => { nightV = a + (v - a) * k; const m = NIGHTLIGHT.map((c) => 1 + (c - 1) * nightV); for (const x of [outM, out2]) x.color.setRGB(...m); const s = SKY[0].map((c, i) => c + (SKY[1][i] - c) * nightV); gl_.setClearColor(new THREE.Color().setRGB(...s), 1); sky.visible = nightV > .6; }, { key: 'set-night' }); };
export function barks(id = 'dog') { const f = FIG[id], p = f.g.position; f.t.to(60, { hr: 16, ear: -10 }, 'out').to(130, { hr: 6, ear: 4 }, 'in'); bark.scale.x = f.flip; return run(260, (k) => { bark.visible = k < 1; bark.position.set(p.x - .36 * f.flip * Math.cos(V.yaw * .85), .42, p.z + .04 + .36 * f.flip * Math.sin(V.yaw * .85)); bark.rotation.y = V.yaw * .85; bark.scale.y = .7 + .3 * k; }, { ease: 'out', key: 'bark' }); }

// ---- where a figure can be put: a painted ring on each place
const ringAt = { gate: [-1.62, .6, .02], door: [-.48, -.08, .035], bed: [1.32, ZB - .32, MT + .07], under: [1.32, -.68, .03], window: [-1.47, -.25, .02], table: [.4, -1.02, .03] }, rings = {};
const ringM = material(tex, true); for (const id of ['gate', 'door', 'bed', 'under', 'kid', 'dad', 'dog', 'old', 'neu', 'window', 'table']) { const b = new Build(), w = { window: .72, table: .5, gate: .8, door: .72, bed: .95, under: .8, dad: .74, kid: .62, dog: .7 }[id] ?? .56; gd(b, 'ring', 0, 0, w, w * (id === 'bed' ? .5 : .66), lt(T.yellow, .25), 0); const m = b.mesh(ringM); m.visible = false; scene.add(m); rings[id] = m; if (ringAt[id]) m.position.set(ringAt[id][0], ringAt[id][2], ringAt[id][1]); }
let ringing = []; export function ring(ids) { ringing = ids; for (const id in rings) rings[id].visible = ids.includes(id); S.dirty = true; }

// ---- turning, and following the story
const V = { yaw: -.2, to: -.2, v: 0, drag: null, at: [0, .75, 0, 1], go: [0, .75, 0, 1] };
export const look = (yaw, x = 0, y = .75, z = 0, zoom = 1) => { V.v = 0; if (!V.drag) V.to = yaw; V.go = [x, y, z, zoom]; if (reducedMotion()) { V.yaw = V.to; V.at = [...V.go]; } S.dirty = true; };
let dist = 10, pitch = .5, ratio = Math.min(2, devicePixelRatio || 1), box_ = { left: 0, top: 0, width: 1, height: 1 };
export function resize() { box_ = view.getBoundingClientRect(); const { width: w, height: h } = box_, tall = h > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 38 : 30; cam.updateProjectionMatrix(); const half = Math.tan(cam.fov * Math.PI / 360); pitch = tall ? .56 : .44; dist = Math.max(4.65 / 2 / (half * cam.aspect), (tall ? 4.4 : 4) / 2 / half); S.dirty = true; }
function place() {
  const y = V.yaw, [tx, ty, tz, zoom] = V.at, d = dist * (1 + .08 * Math.abs(Math.sin(2 * y))) / zoom; cam.position.set(tx + Math.sin(y) * Math.cos(pitch) * d, ty + Math.sin(pitch) * d, tz + Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; for (const f of Object.values(FIG)) f.g.rotation.y = y * f.turn; sky.rotation.y = y; sky.position.set(tx - Math.sin(y) * 14, -2, tz - Math.cos(y) * 14);
}
const P0 = new THREE.Vector3(), page = (x, y, z) => { P0.set(x, y, z).project(cam); return [box_.left + (P0.x + 1) / 2 * box_.width, box_.top + (1 - P0.y) / 2 * box_.height]; };
const FIXED = { gate: [L, 0, .1, L, 1.15, 1.1], door: [L + 1.22, 0, F0, L + 2.02, 1.86, F0], window: [L + .28, .8, F0, L + 1, 1.55, F0], bed: [X0b, UB + .02, ZB, X1b, 1.2, ZB], under: [X0b, -.05, -.72, X1b, UB, ZB], table: [.18, 0, B + .4, .58, .82, B + .4] };
/** The box something fills on the page. */
export function rectOf(id) {
  const q = FIXED[id]; let P; if (q) P = [[q[0], q[1], q[2]], [q[3], q[4], q[5]], [q[0], q[4], q[5]], [q[3], q[1], q[2]], [q[0], q[1], q[5]], [q[3], q[4], q[2]]]; else { const f = FIG[id], p = f.g.position, c = Math.cos(V.yaw * f.turn) * f.w / 2, s = Math.sin(V.yaw * f.turn) * f.w / 2; P = f.lying ? [[X0b, MT, p.z], [X0b + .5, MT + .5, p.z]] : [[p.x - c, p.y, p.z + s], [p.x + c, p.y, p.z - s], [p.x - c, p.y + f.h, p.z + s], [p.x + c, p.y + f.h, p.z - s]]; }
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const v of P) { const [x, y] = page(...v); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b };
}
const ray = new THREE.Raycaster(), P2 = new THREE.Vector3();
/** Is it hidden behind the house, turned as we are? */
export function hidden(id) { const q = FIXED[id], p = FIG[id]?.g.position; P2.set(...(q ? [(q[0] + q[3]) / 2, (q[1] + q[4]) / 2, (q[2] + q[5]) / 2] : [p.x, p.y + FIG[id].h * .5, p.z])); const d = P2.clone().sub(cam.position), l = d.length(); ray.set(cam.position, d.normalize()); ray.far = l - .25; return ray.intersectObject(outMesh, false).length > 0; }
/** What a finger landed on, out of these: the smallest thing under it (nothing is less than 56 px across to a finger), or the nearest within a finger's width. */
export function pick(x, y, ids) {
  let best = null, area = 1e9, near = null, nd = 34; for (const id of ids) { if ((FIG[id] && !FIG[id].g.visible) || hidden(id)) continue; const r = rectOf(id), gx = Math.max(0, 56 - r.w) / 2, gy = Math.max(0, 56 - r.h) / 2, d = Math.hypot(Math.max(r.x - gx - x, 0, x - r.x - r.w - gx), Math.max(r.y - gy - y, 0, y - r.y - r.h - gy)), a = r.w * r.h * (FIG[id] ? .5 : 1); if (d === 0 && a < area) { area = a; best = id; } if (d < nd) { nd = d; near = id; } } return best ?? near;
}
export function headOf(id) { const f = FIG[id], p = f.g.position, [x, y] = f.lying ? page(X0b + .25, MT + .5, p.z) : page(p.x, p.y + f.h, p.z); return { x, y }; }
/** Where on the stage a dragged finger is: on the ground (or as high as `y`). */
export function ground(x, y, h = 0) { P2.set((x - box_.left) / box_.width * 2 - 1, 1 - (y - box_.top) / box_.height * 2, .5).unproject(cam).sub(cam.position).normalize(); const k = (h - cam.position.y) / P2.y; return [Math.max(L + .2, Math.min(R1 - .1, cam.position.x + P2.x * k)), Math.max(F0 + .1, Math.min(FZ - .1, cam.position.z + P2.z * k))]; }

// ---- the loop: draws only when something moved
export const STAT = { frames: [], paintMs: 0, info: () => gl_.info.render, bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; FIG.kid.draw(); place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); out.push(performance.now() - t); } V.yaw = was; place(); S.dirty = true; return out.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, slow = 0; export const whenTurned = (fn) => { onView = fn; };
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(50, gap); last = t; const c0 = performance.now(); let moved = S.dirty; S.dirty = false;
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 260)); moved = true; }
  for (let i = 0; i < 4; i++) { const d = V.go[i] - V.at[i]; if (Math.abs(d) > .002) { V.at[i] += d * Math.min(1, dt / 300); moved = true; } }
  if (jobs.size) moved = true; for (const j of [...jobs]) { j.t += Math.min(600, gap); const k = Math.min(1, j.t / j.ms); if (jobs.has(j)) { if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); } }
  for (const f of Object.values(FIG)) if (f.g.visible && f.step(dt)) moved = true;
  if (ringing.length) { const k = 1 + Math.sin(t / 260) * .07; for (const id of ringing) { const r = rings[id], f = FIG[id]; r.scale.set(k, 1, k); if (f) r.position.set(f.g.position.x, Math.max(.02, f.lifted ? .02 : f.g.position.y + .02), f.g.position.z); } moved = true; }
  if (!moved) return; place(); gl_.render(scene, cam); onView(); STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 1500) STAT.frames.shift();
  slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); } // a slow phone gets fewer pixels, not fewer frames
}
export const yaw = () => V.yaw;
export const turnBy = (d) => { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + d)); };
/** The hand. grab(x, y): the figure under a finger that may be carried off, or null; otherwise a drag turns the stage. */
export function hand({ grab, onTouch, onCarry, onDrop, onTurn }) {
  view.addEventListener('pointerdown', (e) => { if (e.button > 0 || V.drag) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false, fig: grab(e.clientX, e.clientY) }; V.v = 0; try { view.setPointerCapture(e.pointerId); } catch {} });
  view.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.4 / Math.min(box_.width, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) { d.far = true; if (d.fig) onCarry(d.fig, e.clientX, e.clientY, true); else onTurn(); } if (!d.far) return; if (d.fig) { onCarry(d.fig, e.clientX, e.clientY); return; } V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80 || d.fig) V.v = 0; if (d.far && d.fig) onDrop(d.fig, e.clientX, e.clientY, e.type === 'pointerup'); else if (!d.far && e.type === 'pointerup') onTouch(d.x, d.y); }; view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
}
export function begin() { while (WAITING.size) pump(50); for (const f of Object.values(FIG)) f.stale = true; night(0, 1); addEventListener('resize', resize); resize(); V.yaw = V.to; V.at = [...V.go]; place(); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame); }

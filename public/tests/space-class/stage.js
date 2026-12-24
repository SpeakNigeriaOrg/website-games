// The stage every room of this kind stands on: the turn of it, the light, what a touch lands on, threads through the air, and one clock for everything that moves.
// It knows nothing about words, and nothing about which room it carries: room.js (the classroom) and ../space-yard/room.js furnish it. Taken out of room.js on
// 23 December 2026, line for line, when the yard became the second room; the stage and its hand were first made for ../room3d/room.js.
//   createStage({ SKY, LIMIT, fit, tall, wide, yaw, back, front, hideWhen, furnish })   furnish(A) builds the place with A's helpers and returns { room, extra, speaker, body, mouth, does, plays }
import { THREE, Build, Fr, board, material, texture, rg } from './kit.js';
import { roomFit } from '../engine/roomfit.js';
import { reducedMotion } from '../engine/engine.js';
export function createStage(O) {
const LIMIT = O.LIMIT ?? 1.08, SKY = O.SKY; // how far it turns, radians either side
const canvas = document.getElementById('c'), t0 = performance.now(), sheet = paintSheet(), tex = texture(sheet.canvas);
const one = material(tex, false), two = material(tex, true);
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear'; // colours go to the screen exactly as mixed
gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1.5, 60);
let sky = null;
const paintSky = () => { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 46; i++) f.put('dry', rg(-2, 24), rg(0, 20), rg(5, 9), rg(.5, 1.3), { t: 0, tint: i % 3 ? mix(SKY, T.white, rg(.1, .35)) : mix(SKY, T.blue, rg(.03, .09)), d: i * .002 }); const m = b.mesh(two); m.raycast = () => {}; m.renderOrder = -1; scene.add(m); sky = m; };

// ---- the things: each is a group whose origin is its foot, so it can hop, shake and be carried
const things = [], turners = []; // turners: flat boards, turned most of the way toward us
function thing(id, at, w, h, meshes, o = {}) { const g = new THREE.Group(); g.position.set(...at); g.add(...meshes); scene.add(g); const t = { id, g, home: at, w, h, d: o.d ?? 0, cy: o.cy ?? h / 2, ox: o.ox ?? 0, oz: o.oz ?? 0, anim: null, open: 0, ...o }; for (const m of meshes) m.userData.thing = t; if (o.flat) turners.push(g); things.push(t); return t; }
const B0 = (fn, mat = one) => { const b = new Build(); fn(b); return b.mesh(mat); };
const deco = (cell, x, z, w) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(board(cell, w, two)); scene.add(g); turners.push(g); return g; };
const A = { scene, one, two, turners, things, thing, deco, B0, paintSky, run: (...a) => run(...a), wait: (ms) => wait(ms), get byId() { return byId; } }, F = O.furnish(A), byId = Object.fromEntries(things.map((t) => [t.id, t]));

// ---- the one who speaks is a thing too: he can be touched, named and heard about
const dadT = F.speaker, dadM = F.body, dad = dadT.g, mouth = F.mouth, BACK = O.back, FRONT = O.front;
const solids = [F.room, ...(F.extra ?? []), ...things.flatMap((t) => t.g.children)];

// ---- the light: some things keep theirs, the rest of the stage goes down
const DIM = .5, oneL = material(tex, false), twoL = material(tex, true); let level = 1;
function light(ids) {
  const on = ids?.length > 0, from = level, to = on ? DIM : 1; for (const t of things) { const l = on && ids.includes(t.id); t.g.traverse((m) => { if (m.isMesh) m.material = m.material === two || m.material === twoL ? (l ? twoL : two) : (l ? oneL : one); }); }
  if (from !== to) run(260, (k) => { level = from + (to - from) * k; one.color.setScalar(level); two.color.setScalar(level); const c = hex(SKY).map((v) => v / 255 * level); gl_.setClearColor(new THREE.Color().setRGB(...c), 1); }, { key: 'light' });
}

// ---- one clock for everything that moves
const jobs = new Set(); let dirtyView = true;
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
/** Runs fn(0..1) over ms; resolves at the end. key: a new job with the same key replaces the old one, which is finished off first. */
function run(ms, fn, { ease = 'lin', key = null } = {}) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } const j = { t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res }; jobs.add(j); }); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); // real time: a round must go on when frames are slow or not drawn
const hop = (id, big = 1) => { const t = byId[id], y = t.home[1]; return run(520, (k) => { const u = Math.min(1, k / .72), a = Math.sin(u * Math.PI), land = k > .72 ? Math.sin((k - .72) / .28 * Math.PI) : 0; t.g.position.y = k >= 1 ? y : y + a * .24 * big; t.g.scale.set(1 + land * .1 - a * .04, 1 - land * .14 + a * .07, 1 + land * .1); if (k >= 1) t.g.scale.set(1, 1, 1); }, { key: 'pose' + id }); };
const shake = (id) => { const t = byId[id]; return run(420, (k) => { t.g.rotation.z = Math.sin(k * Math.PI * 5) * .07 * (1 - k); }, { key: 'pose' + id }); };
const dadNo = () => run(620, (k) => { dadM.rotation.z = Math.sin(k * Math.PI * 4) * .06 * (1 - k * .5); dadM.position.x = Math.sin(k * Math.PI * 4) * .04 * (1 - k); if (k >= 1) dadM.rotation.z = dadM.position.x = 0; }, { key: 'dad' });
const dadYes = () => run(560, (k) => { dadM.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * .12 * (1 - k * .5); if (k >= 1) dadM.position.y = 0; }, { key: 'dad' });
/** He is the one speaking: rocks in small steps, ten a second, as the boards in the street do. */
const dadTalk = (ms) => run(ms, (k) => { const s = Math.floor(k * ms / 100); dadM.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * .03; dadM.position.y = k >= 1 ? 0 : Math.abs(Math.sin(s * .9)) * .035; mouth.visible = k < 1 && s % 3 !== 2; }, { key: 'dad' });
const dadHush = () => run(1, () => {}, { key: 'dad' });
const walk = (to, y = 0, ms = 620) => { const [x, z] = [dad.position.x, dad.position.z], h = dad.position.y; return run(ms, (k) => { dad.position.set(x + (to[0] - x) * k, h + (y - h) * k + Math.abs(Math.sin(k * Math.PI * 3)) * .07, z + (to[1] - z) * k); }, { ease: 'io', key: 'walk' }); };
/** His turn: he steps out into the room (true) or goes back to the board (false). */
const dadStep = (out) => walk(out ? FRONT : BACK);
/** The top of his head on the screen, px. */
function dadHead() { const p = new THREE.Vector3(dad.position.x - .02, dad.position.y + 1.76, dad.position.z).project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }

// ---- what a thing does when it is spoken of
const DO = F.does ?? {}, PLAY = F.plays ?? {}, busy = new Set();
async function act(id) { if (byId[id] === dadT) return dadYes(); const does = PLAY[id]; if (!does || busy.has(id)) return hop(id); busy.add(id); try { hop(id, .5); await DO[does](byId[id]); } finally { busy.delete(id); } }

// ---- turning the stage
const V = { yaw: O.yaw ?? -.42, to: O.yaw ?? -.42, v: 0, drag: null };
const view = { get yaw() { return V.yaw; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) { V.yaw = V.to; dirtyView = true; } }, LIMIT };
let dist = 10, pitch = .5, aim = .8, ratio = Math.min(2, devicePixelRatio || 1);
function resize() {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); dist = roomFit(cam, O.fit);
  [pitch, aim] = tall ? O.tall : O.wide; dirtyView = true;
}
function place() {
  const y = V.yaw, spread = 1 + .2 * Math.abs(Math.sin(2 * y)), d = dist * spread; cam.position.set(Math.sin(y) * Math.cos(pitch) * d, aim + Math.sin(pitch) * d, Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(0, aim, 0); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; sky.rotation.y = y; sky.position.set(-Math.sin(y) * 12, 0, -Math.cos(y) * 12);
  for (const [id, seen] of Object.entries(O.hideWhen ?? {})) byId[id].g.visible = seen(cam.position); // seen from behind a wall that is not drawn, what hangs on it would float in the air
}

// ---- what can be seen from here, and where it is on the screen
const ray = new THREE.Raycaster(), P0 = new THREE.Vector3(), P2 = new THREE.Vector2();
const SAMPLE = [[0, 0], [-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]];
const point = (t, u, v) => { const c = Math.cos(V.yaw * .85), s = Math.sin(V.yaw * .85), p = t.g.position; return t.flat ? P0.set(p.x + u * t.w / 2 * c, p.y + t.cy + v * t.h / 2, p.z - u * t.w / 2 * s) : t.d > t.w ? P0.set(p.x + t.ox, p.y + t.cy + v * t.h / 2, p.z + t.oz + u * t.d / 2) : P0.set(p.x + u * t.w / 2, p.y + t.cy + v * t.h / 2, p.z); };
// clear: many of these pieces are people cut out of a wide board, and the ray stops at the board. Where a place asks for it, the empty part of a board is no obstacle:
// what is seen through it is what is touched.
let ink = null; const empty = (h) => { if (!O.clear || !h.uv || !h.object.userData.thing) return false; ink ??= sheet.canvas.getContext('2d').getImageData(0, 0, sheet.canvas.width, sheet.canvas.height); const x = Math.min(ink.width - 1, Math.max(0, h.uv.x * ink.width | 0)), y = Math.min(ink.height - 1, Math.max(0, (1 - h.uv.y) * ink.height | 0)); return ink.data[(y * ink.width + x) * 4 + 3] < 90; };
function first(ndc, own) { ray.setFromCamera(ndc, cam); return ray.intersectObjects(solids, false).find((h) => h.object.visible && h.object.parent.visible && (h.object.userData.thing === own && own || !empty(h)))?.object ?? null; }
const project = () => { P0.project(cam); return P2.set(P0.x, P0.y); };
/** Which things can be seen (and so touched) with the stage turned as it is now. */
function visibleNow() { scene.updateMatrixWorld(); return things.filter((t) => SAMPLE.reduce((n, [u, v]) => { point(t, u, v); return n + (first(project(), t)?.userData.thing === t ? 1 : 0); }, 0) >= 2 && broad(t.id) >= 12).map((t) => t.id); }
const broad = (id) => { const r = rectOf(id); return Math.min(r.w, r.h); }; // a thing seen edge on is a sliver: nobody finds it there
/** Can it be seen well enough to read what it is? */
const plain = (id) => visibleNow().includes(id) && broad(id) >= 26;
/** The same, for a turn of the stage it has not made yet. */
function visibleAt(yaw) { const was = V.yaw; V.yaw = yaw; place(); const l = visibleNow(); V.yaw = was; place(); return l; }
/** The box a thing fills on the screen, in px. */
function rectOf(id) { const t = byId[id]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { point(t, u, v); project(); const x = (P2.x + 1) / 2 * innerWidth, y = (1 - P2.y) / 2 * innerHeight; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; }
/** What is under a touch: the thing itself, or the nearest thing in view within a finger's width. Small things win a near miss. */
function pick(x, y, seen) {
  scene.updateMatrixWorld(); const hit = first(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2))?.userData.thing; if (hit) return hit.id;
  let best = null, bd = 26; for (const id of seen) { const r = rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)) + Math.min(6, Math.min(r.w, r.h) / 20); if (d < bd) { bd = d; best = id; } } return best;
}
/** Where a thread is tied to a thing (its upper middle), and points on an arc through the air between two things, on the screen. */
const knot = (id) => { const t = byId[id], p = t.g.position; return new THREE.Vector3(p.x + (t.ox || 0), p.y + (t.cy ?? t.h / 2) + t.h * .22, p.z + (t.oz || 0)); };
function arc(a, b, n = 18) { const A = knot(a), B = knot(b), top = Math.max(A.y, B.y) + .25 + A.distanceTo(B) * .16, M = new THREE.Vector3((A.x + B.x) / 2 * .8, 2 * top - (A.y + B.y) / 2, (A.z + B.z) / 2 * .8), out = []; for (let i = 0; i <= n; i++) { const k = i / n, u = 1 - k, p = new THREE.Vector3().addScaledVector(A, u * u).addScaledVector(M, 2 * u * k).addScaledVector(B, k * k).project(cam); out.push([(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]); } return out; }
/** The turn from which most of these can be seen, the first of them above all; near to where we are, all else equal. */
function yawForAll(ids) { const was = V.yaw; let best = was, n = -1; for (const y of [was, 0, -.3, .3, -.55, .55, -.8, .8, -1, 1]) { V.yaw = y; place(); const l = visibleNow(), s = ids.reduce((q, id, i) => q + (l.includes(id) ? 4 + (i ? 0 : 1) + Math.min(26, broad(id)) / 26 : 0), 0) - Math.abs(y - was) * .8; if (s > n) { n = s; best = y; } } V.yaw = was; place(); return best; }
/** A turn of the stage from which this thing can be seen. */
function yawFor(id) { const was = V.yaw; let best = 0, n = -1; for (const y of [0, -.3, .3, -.6, .6, -.9, .9]) { V.yaw = y; place(); const s = visibleNow().includes(id) ? 2 - Math.abs(y - was) + Math.min(26, broad(id)) / 8 : -1; if (s > n) { n = s; best = y; } } V.yaw = was; place(); return best; }

// ---- the loop: draws only when something moved
const STAT = { paintMs: 0, frames: [], ratio: () => ratio, info: () => gl_.info.render,
  /** For the checks: ms to draw one frame to the last pixel, n frames through the whole turn. */
  bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); out.push(performance.now() - t); } V.yaw = was; place(); dirtyView = true; return out.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, viewT = 0, slow = 0; 
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(50, gap); last = t; const c0 = performance.now();
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 110)); dirtyView = true; }
  const live = jobs.size > 0; for (const j of [...jobs]) { j.t += dt; const k = Math.min(1, j.t / j.ms); if (jobs.has(j)) { if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); } }
  if (!dirtyView && !live) { slow = 0; return; }
  const turned = dirtyView; dirtyView = false; if (turned) { place(); viewT = t; } gl_.render(scene, cam); if (turned || live) onView(turned);
  STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift();
  slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); } // a slow phone gets fewer pixels, not fewer frames
}
addEventListener('resize', resize); resize(); place(); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);

// ---- the hand: a drag turns the stage, a touch that does not travel is a touch on a thing
function hand(node, { onTouch, onTurn }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; onTurn(); } if (!d.far) return; V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup') onTouch(d.x, d.y, e); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}
return { stage: A, light, run, wait, hop, shake, dadNo, dadYes, dadTalk, dadHush, dadStep, dadHead, act, view, visibleNow, plain, visibleAt, rectOf, pick, arc, yawForAll, yawFor, STAT, whenTurned: (fn) => { onView = fn; }, hand };
}

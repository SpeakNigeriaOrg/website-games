// The bedroom: what stands in it, the places a thing can go, the turn of the stage, and what a touch lands on. Knows nothing about words or rounds.
// Started from room3d/room.js. What is new here: SLOTS (places on, under, beside, behind the furniture) and a thing that can be carried to one.
import { THREE, Build, Fr, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { roomFit } from '../engine/roomfit.js';
import { reducedMotion } from '../engine/engine.js';
const X = 1.9, Z = 1.9, H = 2.25, LIMIT = 1.08; // half width, half depth, wall height (m); how far it turns, radians either side
const canvas = document.getElementById('c'), t0 = performance.now(), sheet = paintSheet(), tex = texture(sheet.canvas), one = material(tex, false), two = material(tex, true);
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear'; // colours go to the screen exactly as mixed
const SKY = '#d3dcd2'; gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1.5, 60);
const wallB = lt(T.green, .66), wallS = lt(T.yellow, .6), wood = mix(T.earth, T.yellow, .2), white = lt(T.grey, .75);

// ---- what never moves: one mesh
function shell() {
  const b = new Build(); box(b, -X - .06, X + .06, -.16, -.004, -Z, Z + .06, mix(T.earth, T.black, .25), { line: .03 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = X / 2; gd(b, 'floor', -X + s * (i + .5), -Z + s * (j + .5), s, s, '#ffffff', 0); }
  const B = face(b, -X, 0, -Z, 'z'), L = face(b, -X, 0, Z, 'l'), R_ = face(b, X, 0, -Z, 'r'); B.wall(0, 0, 2 * X, H, wallB); L.wall(0, 0, 2 * Z, H, wallS); R_.wall(0, 0, 2 * Z, H, wallS);
  for (const [f, w] of [[B, 2 * X], [L, 2 * Z], [R_, 2 * Z]]) { f.put('solid', 0, 0, w, .12, { tint: T.white, d: .012 }); f.ln(0, .12, w, .12, .018); f.ln(0, 0, w, 0, .025); f.ln(0, H, w, H, .05); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .025); }
  // window onto the street, over the head of the bed
  B.put('street', .3, 1.1, 1.06, .86, { t: 0, d: .01 }); B.frame(.3, 1.1, 1.06, .86, .04, T.black, .02); B.put('solid', .22, 1.03, 1.22, .07, { tint: T.white, d: .05 }); B.ln(.22, 1.03, 1.44, 1.03, .02, T.black, .06);
  B.ln(.04, 2.08, 1.62, 2.08, .045, mix(T.earth, T.black, .4), .16); B.put('curtain', .04, .86, .32, 1.22, { t: 0, d: .14 }); B.put('curtain', 1.3, .86, .32, 1.22, { t: 0, d: .14, fx: 1 });
  // a shelf of books and toys, high on the back wall
  box(b, .12, 1.5, 1.5, 1.555, -Z, -Z + .24, wood, { cell: 'plank' }); const S = new Fr(b, [.12, 1.56, -Z + .13], [1, 0, 0], [0, 0, 1]); S.put('books', .06, 0, .46, .32, { t: 0, d: 0 }); S.put('bear', .62, 0, .31, .34, { t: 0, d: 0 }); S.put('ball', 1.02, 0, .24, .24, { t: 0, d: 0 });
  gd(b, 'rug', .05, .92, 2, 1.25, '#ffffff', .006); gd(b, 'mat', .3, -.32, .74, .6, '#ffffff', .008);
  const sh = mix('#d9c7a4', T.black, .42); for (const [x, z, w, d] of [[-.5, -1.5, .7, .5], [.86, -1.32, .95, .34], [-1.3, -.9, 1.2, 1.9]]) gd(b, 'blot', x + .05, z, w, d, sh, .012); gd(b, 'blot', .05, .95, 1.6, .7, dk(T.red, .45), .013);
  // the doorway: what is outside
  R_.put('yard', 2.2, .02, .86, 1.86, { t: 0, d: .01 }); for (const f of [[2.14, 0, .07, 1.94], [3.05, 0, .07, 1.94], [2.14, 1.88, .98, .08]]) { R_.put('solid', ...f, { tint: T.white, d: .035 }); R_.frame(...f, .014, T.black, .04); }
  return b.mesh(one);
}
const room = shell(); scene.add(room);
const sky = (() => { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 46; i++) f.put('dry', rg(-2, 24), rg(0, 20), rg(5, 9), rg(.5, 1.3), { t: 0, tint: i % 3 ? mix(SKY, T.white, rg(.1, .35)) : mix(SKY, T.yellow, rg(.03, .09)), d: i * .002 }); const m = b.mesh(two); m.raycast = () => {}; m.renderOrder = -1; scene.add(m); return m; })();

// ---- places. p: where the foot of the thing stands. f: how far in front of a flat board, toward us, it is kept. h: height of the middle of its mark above p
export const SLOTS = {
  bed_on: { p: [-1.34, .665, -1.18] }, bed_under: { p: [-1.08, .005, -.2] }, bed_beside: { p: [-.42, .005, -.72] },
  table_on: { p: [.48, .505, .8] }, table_under: { p: [.06, .012, 1.12] }, table_beside: { p: [-1.2, .005, 1.08] }, plate_on: { p: [-.38, .525, 1], h: .06 }, plate_beside: { p: [.18, .505, 1.1], h: .08 },
  tree_on: { p: [.78, .62, -1.35], f: .07 }, tree_under: { p: [.84, .06, -1.35], f: .22 }, tree_beside: { p: [.0, .005, -1.24] },
  door_behind: { p: [1.4, .005, -.68] }, door_front: { p: [1.16, .005, .16] }, door_beside: { p: [1.6, .005, 1.5] },
};
export const MAT = [.3, .02, -.3];

// ---- the things: each is a group whose origin is its foot, so it can hop, shake and be carried
const things = [], turners = []; // turners: flat boards, turned most of the way toward us
function thing(id, at, w, h, meshes, o = {}) { const g = new THREE.Group(); g.position.set(...at); g.add(...meshes); scene.add(g); const t = { id, g, home: { p: at, f: o.f ?? 0 }, spot: { p: at, f: o.f ?? 0 }, w, h, d: o.d ?? 0, cy: o.cy ?? h / 2, ox: 0, oz: 0, ...o, f: undefined }; for (const m of meshes) m.userData.thing = t; if (o.flat) turners.push(g); things.push(t); return t; }
const B0 = (fn, mat = one) => { const b = new Build(); fn(b); return b.mesh(mat); };
const flat = (id, cell, slot, w, h) => thing(id, SLOTS[slot]?.p ?? slot, w, h, [board(cell, w, two)], { flat: 1, small: 1, f: SLOTS[slot]?.f });

thing('ibusun_bed', [-1.35, 0, -.85], 1, .66, [B0((b) => {
  const c = mix(T.blue, T.white, .12), d = dk(c, .2); box(b, -.5, .5, 0, 1.0, -.96, -.88, c); // head
  box(b, -.5, .5, .4, .54, -.88, .84, c); const q = box(b, -.49, .51, .54, .66, -.87, .83, T.white, { cell: 'quilt', topCell: 'quilt', top: '#ffffff', tile: .6 }); void q; b.q([-.49, .667, -.42], [.51, .667, -.42], [.51, .667, -.87], [-.49, .667, -.87], 'plaster', T.white);
  for (const x of [-.5, .42]) box(b, x, x + .08, 0, .5, .84, .92, d, { line: .012 }); // open under the foot and under both sides: what is under the bed can be seen whichever way the stage is turned
  const f = box(b, -.5, .5, .46, .86, .84, .92, c); f.z.put('solid', .1, .08, .8, .24, { tint: lt(c, .25), d: .012 }); f.z.frame(.1, .08, .8, .24, .016);
  gd(b, 'solid', 0, -.02, 1, 1.72, mix('#d9c7a4', T.black, .5), .014); })], { d: 1.8 });
const table = thing('tabili_table', [.05, 0, .92], 1.5, .5, [B0((b) => { for (const x of [-.7, .62]) for (const z of [-.32, .25]) box(b, x, x + .08, 0, .44, z, z + .08, dk(wood, .25), { line: .012 }); box(b, -.77, .77, .43, .5, -.38, .38, wood, { cell: 'plank', top: lt(wood, .12), topCell: 'plank' }); })], { d: .72 }); void table;
thing('aga_chair', [-.52, 0, -1.55], .46, .82, [B0((b) => { const c = T.red; for (const x of [-.22, .16]) for (const z of [-.2, .16]) box(b, x, x + .06, 0, .36, z, z + .06, dk(c, .25), { line: .01 }); box(b, -.24, .24, .36, .42, -.22, .24, c); box(b, -.24, .24, .42, .84, -.22, -.17, c).z.put('solid', .08, .1, .32, .18, { tint: lt(T.yellow, .2), d: .012 }); })], { d: .46 });
const treeT = thing('tree', [.78, 0, -1.35], .98, 1.27, [board('tree', .98, two)], { flat: 1 }); void treeT;
thing('aworan_picture', [-X + .01, 1.2, .05], .06, .56, [B0((b) => { const f = face(b, 0, 0, .55, 'l'); f.put('photo', .02, 0, .68, .54, { t: .04, d: .03 }); f.put('photo2', .76, .1, .34, .42, { t: .04, d: .03 }); })], { d: 1.1 });
const paneL = board('pane', .53, two), paneR = board('pane', .53, two); for (const [p, s] of [[paneL, 1], [paneR, -1]]) { p.geometry.translate(s * .265, 0, 0); p.scale.y = .86 / (.53 * 200 / 110); p.position.set(-s * .53, 0, 0); }
const win = thing('ferese_window', [-X + .83, 1.1, -Z + .05], 1.06, .86, [paneL, paneR]);
// The door stands open into the room. In the opening view its leaf covers about half of what is behind it; a turn to either side uncovers the rest.
const OPEN = -2.25, HALF = [Math.sin(OPEN) * .43, Math.cos(OPEN) * .43], leaf = B0((b) => face(b, 0, 0, 0, 'r').put('door', 0, 0, .86, 1.86, { t: .1, d: 0 })), leafB = B0((b) => face(b, .012, 0, .86, 'l').put('door', 0, 0, .86, 1.86, { t: 0, d: 0, fx: 1 }));
const door = thing('ilekun_door', [X - .03, .02, .3], .49, 1.86, [leaf, leafB], { d: 0, ox: HALF[0], oz: HALF[1] }); leaf.rotation.y = leafB.rotation.y = OPEN;
flat('irori_pillow', 'pillow', 'bed_on', .6, .35); flat('bata_shoe', 'shoes', 'bed_under', .5, .26); thing('awo_plate', [-.38, .505, 1], .42, .19, [board('plate', .42, two)], { flat: 1, small: 1 });
flat('ife_cup', 'cup', 'plate_beside', .27, .27); flat('aso_cloth', 'folded', 'table_on', .42, .28); flat('ero_asoromagbesi_radio', 'radio', 'table_on', .4, .28); flat('kokoro_key', 'key', 'table_on', .4, .21);
flat('ketekete_donkey', 'donkey', 'tree_beside', .5, .45); flat('okere_squirrel', 'squirrel', 'tree_on', .42, .395); flat('agba_adult', 'elder', 'tree_under', .4, .565); flat('broom', 'broom', 'door_behind', .32, 1); flat('ikole_dustpan', 'pan', [1.62, .005, -.78], .36, .36);
const unseen = material(tex, true); unseen.visible = false; { const m = B0((b) => face(b, -.53, 0, 0, 'z').put('solid', 0, 0, 1.06, .86, { d: 0 }), unseen); m.userData.thing = win; win.g.add(m); } // an open window is still the window to a finger
const byId = Object.fromEntries(things.map((t) => [t.id, t]));

const bro = new THREE.Group(), TALL = 1.24, broM = board('brother', CELLS.brother.mw * TALL, two); bro.add(broM); scene.add(bro); turners.push(bro); broM.userData.bro = true;
const BACK = [1.6, .74], FRONT = [1.66, 1]; bro.position.set(BACK[0], 0, BACK[1]);
const solids = [room, broM, ...things.flatMap((t) => t.g.children)];

// ---- one clock for everything that moves
const jobs = new Set(); let dirtyView = true; const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
/** Runs fn(0..1) over ms; resolves at the end. key: a new job with the same key replaces the old one, which is finished off first. */
export function run(ms, fn, { ease = 'lin', key = null } = {}) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } const j = { t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res }; jobs.add(j); }); }
export const wait = (ms) => new Promise((r) => setTimeout(r, ms)); // real time: a round must go on when frames are slow or not drawn
export const hop = (id, big = 1) => { const t = byId[id]; return run(520, (k) => { const u = Math.min(1, k / .72), a = Math.sin(u * Math.PI), land = k > .72 ? Math.sin((k - .72) / .28 * Math.PI) : 0; t.g.scale.set(1 + land * .1 - a * .04, 1 - land * .14 + a * .07, 1 + land * .1); t.lift = k >= 1 ? 0 : a * .2 * big; if (k >= 1) t.g.scale.set(1, 1, 1); set(t); }, { key: 'pose' + id }); };
/** Stands a thing on its spot. Something set against a flat board is kept just in front of it, whichever way the stage is turned. */
function set(t) { if (t.carried) return; const { p, f = 0 } = t.spot, y = V.yaw * .85; t.g.position.set(p[0] + Math.sin(y) * f, p[1] + (t.lift || 0), p[2] + Math.cos(y) * f); }
export const broYes = () => run(560, (k) => { broM.position.y = k >= 1 ? 0 : Math.abs(Math.sin(k * Math.PI * 2)) * .12 * (1 - k * .5); }, { key: 'bro' });
export const broNo = () => run(620, (k) => { broM.rotation.z = k >= 1 ? 0 : Math.sin(k * Math.PI * 4) * .06 * (1 - k * .5); }, { key: 'bro' });
/** He is the one speaking: rocks in small steps, ten a second, as the boards in the street do. */
export const broTalk = (ms) => run(ms, (k) => { const s = Math.floor(k * ms / 100); broM.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * .03; broM.position.y = k >= 1 ? 0 : Math.abs(Math.sin(s * .9)) * .035; }, { key: 'bro' });
export const broHush = () => run(1, () => {}, { key: 'bro' });
/** His turn: he comes in from the doorway (true) or goes back to it (false). */
export const broStep = (out) => { const to = out ? FRONT : BACK, { x, z } = bro.position; return run(700, (k) => bro.position.set(x + (to[0] - x) * k, k >= 1 ? 0 : Math.abs(Math.sin(k * Math.PI * 3)) * .07, z + (to[1] - z) * k), { ease: 'io', key: 'walk' }); };
export function broHead() { const p = new THREE.Vector3(bro.position.x, bro.position.y + CELLS.brother.mw * TALL * CELLS.brother.h / CELLS.brother.w, bro.position.z).project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }
const busy = new Set();
/** What a thing does when it is touched. The window and the door move; everything else hops. */
export async function act(id) { if (busy.has(id)) return; const f = id === 'ferese_window' ? (v) => { paneL.rotation.y = -1.9 * v; paneR.rotation.y = 1.9 * v; } : id === 'ilekun_door' ? (v) => { leaf.rotation.y = leafB.rotation.y = OPEN + .45 * v; } : null; if (!f) return byId[id].small ? hop(id) : hop(id, .15); busy.add(id); await run(420, f, { ease: 'io', key: id }); await wait(900); await run(420, (v) => f(1 - v), { ease: 'io', key: id }); busy.delete(id); }

// ---- showing, putting away, carrying
export const show = (id, on) => { byId[id].g.visible = on; dirtyView = true; };
const out = new Set(); /** Is this thing in the room today? */
export const visibleHome = (id) => !out.has(id); export const home = (id, on) => { on ? out.delete(id) : out.add(id); };
/** Puts a thing at a place at once (a slot's name, a point, or nothing for its home). */
export function stand(id, at) { const t = byId[id]; t.carried = false; t.lift = 0; t.g.scale.set(1, 1, 1); t.spot = !at ? t.home : Array.isArray(at) ? { p: at } : SLOTS[at]; set(t); dirtyView = true; }
export function appear(id) { const t = byId[id]; stand(id, MAT); show(id, true); return run(340, (k) => { t.g.scale.setScalar(Math.max(.02, k < .7 ? k / .7 * 1.12 : 1.12 - (k - .7) / .3 * .12)); }, { key: 'pose' + id }); }
export const vanish = (id) => { const t = byId[id]; return run(260, (k) => { t.g.scale.setScalar(Math.max(.02, 1 - k)); if (k >= 1) t.g.visible = false; }, { key: 'pose' + id }); };
const PT = new THREE.Vector3(), DIR = new THREE.Vector3();
/** Carries a thing under the finger, nearer to us than anything else in the room and drawn at the size it has on the mat. */
export function carry(id, x, y) { const t = byId[id]; run(1, () => {}, { key: 'pose' + id }); t.carried = true; const far = cam.position.distanceTo(PT.set(...MAT)), near = Math.max(2, dist - 3.2); DIR.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(cam).sub(cam.position).normalize(); const s = near / far * 1.08; t.g.scale.setScalar(s); t.g.position.copy(cam.position).addScaledVector(DIR, near); t.g.position.y -= t.h * s * .5; dirtyView = true; }
/** From wherever it is to a place, in an arc. */
export async function goTo(id, at, ms = 380) {
  const t = byId[id], a = t.g.position.clone(), s = t.g.scale.x, to = Array.isArray(at) ? { p: at } : SLOTS[at]; t.carried = true;
  await run(ms, (k) => { const y = V.yaw * .85, f = to.f ?? 0, b = [to.p[0] + Math.sin(y) * f, to.p[1], to.p[2] + Math.cos(y) * f]; t.g.position.set(a.x + (b[0] - a.x) * k, a.y + (b[1] - a.y) * k + (k >= 1 ? 0 : Math.sin(k * Math.PI) * .18), a.z + (b[2] - a.z) * k); t.g.scale.setScalar(s + (1 - s) * k); if (k >= 1) stand(id, at); }, { ease: 'io', key: 'pose' + id });
}

// ---- turning the stage
const V = { yaw: -.3, to: -.3, v: 0, drag: null, edge: 0 };
export const view = { get yaw() { return V.yaw; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) { V.yaw = V.to; dirtyView = true; } }, get to() { return V.to; }, LIMIT };
let dist = 10, pitch = .5, aim = .8, ratio = Math.min(2, devicePixelRatio || 1);
function resize() {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); dist = roomFit(cam, { span: 4.35, up: 4.4, across: 4.1 });
  pitch = tall ? .56 : .46; aim = tall ? .72 : .84; dirtyView = true;
}
function place() {
  const y = V.yaw, spread = 1 + .15 * Math.abs(Math.sin(2 * y)), d = dist * spread; cam.position.set(Math.sin(y) * Math.cos(pitch) * d, aim + Math.sin(pitch) * d, Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(0, aim, 0); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; for (const t of things) if (t.spot.f) set(t); sky.rotation.y = y; sky.position.set(-Math.sin(y) * 12, 0, -Math.cos(y) * 12);
}

// ---- what can be seen from here, and where it is on the screen
const ray = new THREE.Raycaster(), P0 = new THREE.Vector3(), P2 = new THREE.Vector2(), SAMPLE = [[0, 0], [-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]];
const point = (t, u, v) => { const c = Math.cos(V.yaw * .85), s = Math.sin(V.yaw * .85), p = t.g.position; if (t === door) return P0.set(p.x + t.ox + u * HALF[0], p.y + t.cy + v * t.h / 2, p.z + t.oz + u * HALF[1]); return t.flat ? P0.set(p.x + u * t.w / 2 * c, p.y + t.cy + v * t.h / 2, p.z - u * t.w / 2 * s) : t.d > t.w ? P0.set(p.x, p.y + t.cy + v * t.h / 2, p.z + u * t.d / 2) : P0.set(p.x + u * t.w / 2, p.y + t.cy + v * t.h / 2, p.z); };
const drawn = (h) => h.object.visible && h.object.parent.visible;
function first(ndc) { ray.setFromCamera(ndc, cam); return ray.intersectObjects(solids, false).find(drawn)?.object ?? null; }
const project = () => { P0.project(cam); return P2.set(P0.x, P0.y); }, px = () => ({ x: (P2.x + 1) / 2 * innerWidth, y: (1 - P2.y) / 2 * innerHeight });
/** Which things can be seen (and so touched) with the stage turned as it is now. */
export function visibleNow() { scene.updateMatrixWorld(); return things.filter((t) => t.g.visible && SAMPLE.reduce((n, [u, v]) => { point(t, u, v); return n + (first(project())?.userData.thing === t ? 1 : 0); }, 0) >= 2 && broad(t.id) >= 12).map((t) => t.id); }
const broad = (id) => { const r = rectOf(id); return Math.min(r.w, r.h); }; // a thing seen edge on is a sliver: nobody finds it there
const at_ = (yaw, fn) => { const was = V.yaw; V.yaw = yaw; place(); const r = fn(); V.yaw = was; place(); return r; };
export function rectOf(id) { const t = byId[id]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { point(t, u, v); project(); const q = px(); a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x); d = Math.max(d, q.y); } return { x: a, y: b, w: c - a, h: d - b }; }
/** Where the mark of a place is on the screen, and whether the place can be seen from here. A place that is partly covered has its mark on the part that shows. through: a thing to look through. */
const ACROSS = [0, -.07, .07, -.14, .14];
export function slotAt(name, through = null) {
  const s = SLOTS[name], y = V.yaw * .85, f = s.f ?? 0, c = Math.cos(y), n = Math.sin(y); let clear = 0, x = 0, q = 0, mid = null; scene.updateMatrixWorld();
  for (const u of ACROSS) {
    P0.set(s.p[0] + n * f + c * u, s.p[1] + (s.h ?? .12), s.p[2] + c * f - n * u); const far = cam.position.distanceTo(P0); project(); const p = px(); mid ??= p; ray.setFromCamera(P2, cam);
    const h = ray.intersectObjects(solids, false).find((k) => drawn(k) && k.object.userData.thing?.id !== through && !k.object.userData.bro && !k.object.userData.thing?.small); if (!h || h.distance > far - .12) { clear++; x += p.x; q += p.y; }
  }
  return clear >= 2 && clear < 5 ? { x: x / clear, y: q / clear, seen: true } : { ...mid, seen: clear === 5 };
}
/** The nearest turn of the stage from which all these places can be seen, or as many as can be, the first of them for certain. */
export function yawForSlots(names, through) { let best = V.yaw, n = -1; for (let y = -1.05; y <= 1.06; y += .15) { const s = at_(y, () => names.reduce((a, m, i) => a + (slotAt(m, through).seen ? (i ? 1 : 10) : 0), 0)) - Math.abs(y - V.to) * .3; if (s > n) { n = s; best = y; } } return best; }
/** What is under a touch: the thing itself, 'bro', or the nearest small thing in view within a finger's width. */
export function pick(x, y, seen) {
  scene.updateMatrixWorld(); const o = first(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)), hit = o?.userData.thing; if (hit?.small) return hit.id;
  let best = null, bd = hit ? 9 : 26; for (const id of seen) { if (!byId[id].small) continue; const r = rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd) { bd = d; best = id; } } // small things win a near miss
  return best ?? hit?.id ?? (o?.userData.bro ? 'bro' : null);
}

// ---- the loop: draws only when something moved
export const STAT = { paintMs: 0, frames: [], ratio: () => ratio, info: () => gl_.info.render,
  /** For the checks: ms to draw one frame to the last pixel, n frames through the whole turn. */
  bench(n = 40) { const p = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, p); out.push(performance.now() - t); } V.yaw = was; place(); dirtyView = true; return out.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, slow = 0; export const whenTurned = (fn) => { onView = fn; };
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(100, gap); last = t; const c0 = performance.now();
  if (V.edge) V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.edge * dt / 1000 * 1.1)); // something carried to the side of the screen turns the stage
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 110)); dirtyView = true; }
  const live = jobs.size > 0; for (const j of [...jobs]) { j.t += Math.min(400, gap); const k = Math.min(1, j.t / j.ms); if (jobs.has(j)) { if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); } }
  if (!dirtyView && !live) { slow = 0; return; }
  const turned = dirtyView; dirtyView = false; if (turned) place(); if (turned && Math.abs(dy) > .0008 && V.drag?.id2) carry(V.drag.id2, V.drag.cx, V.drag.cy); gl_.render(scene, cam); if (turned || live) onView(Math.abs(dy) > .0008);
  STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift();
  slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); } // a slow phone gets fewer pixels, not fewer frames
}
addEventListener('resize', resize); resize(); place(); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);

// ---- the hand. A drag that begins on the loose thing carries it; any other drag turns the stage; a touch that does not travel is a touch.
const LIFT = 34; // px a carried thing is held above the finger, so the finger does not cover it
export function hand(node, { grab, onTouch, onTurn, onCarry, onDrop }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0 || V.drag) return; const id2 = grab(e.clientX, e.clientY); V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false, own: id2 }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => {
    const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; if (d.own) d.id2 = d.own; else onTurn(); } if (!d.far) return;
    if (d.id2) { d.cx = e.clientX; d.cy = e.clientY - LIFT; carry(d.id2, d.cx, d.cy); V.edge = e.clientX < 34 ? -1 : e.clientX > innerWidth - 34 ? 1 : 0; onCarry(d.cx, d.cy); return; }
    V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; V.edge = 0; if (d.id2) return onDrop(d.id2, d.cx, d.cy, e.type === 'pointerup'); if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup') onTouch(d.x, d.y, e); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}
/** Lets go of a thing being carried (the turn ended under the finger). */
export const letGo = () => { V.drag = null; V.edge = 0; };

// The kitchen: the room, the things in it, what happens when one is taken to another, the turn of the stage and what a touch lands on. Knows nothing about words
// or rounds. The stage, the camera and the hand are copied from room3d/room.js.
import { THREE, Build, Fr, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { roomFit } from '../engine/roomfit.js';
import { reducedMotion, sfx } from '../engine/engine.js';
import { DISHES } from './fit.js';
const X = 1.9, Z = 1.9, H = 2.25, LIMIT = 1.08, TOP = .865; // half width, half depth, wall height, worktop height (m); how far it turns, radians either side
const canvas = document.getElementById('c'), t0 = performance.now(), sheet = paintSheet(), tex = texture(sheet.canvas), one = material(tex, false), two = material(tex, true);
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear';
const SKY = '#d8e0d2'; gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1.5, 60);
const wallC = lt(T.yellow, .66), wallS = mix(lt(T.green, .62), T.white, .3), wood = mix(T.earth, T.yellow, .2), white = lt(T.grey, .75), cup = lt(T.blue, .3), stone = mix(T.grey, T.black, .3);

function shell() {
  const b = new Build(); box(b, -X - .06, X + .06, -.16, -.004, -Z, Z + .06, mix(T.earth, T.black, .25), { line: .03 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = X / 2; gd(b, 'floor', -X + s * (i + .5), -Z + s * (j + .5), s, s, '#ffffff', 0); }
  const B = face(b, -X, 0, -Z, 'z'), L = face(b, -X, 0, Z, 'l'), R_ = face(b, X, 0, -Z, 'r');
  B.wall(0, 0, 2 * X, H, wallC); L.wall(0, 0, 2 * Z, H, wallS); R_.wall(0, 0, 2 * Z, H, wallS);
  for (const [f, w] of [[B, 2 * X], [L, 2 * Z], [R_, 2 * Z]]) { f.put('solid', 0, 0, w, .12, { tint: T.white, d: .012 }); f.ln(0, .12, w, .12, .018); f.ln(0, 0, w, 0, .025); f.ln(0, H, w, H, .05); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .025); }
  // tiles over the worktops
  B.put('solid', 1.46, .86, 2.34, .44, { tint: T.white, d: .006 }); for (let i = 0; i < 5; i++) B.put('tiles', 1.46 + i * .468, .87, .468, .44, { d: .01 }); B.ln(1.46, 1.31, 3.8, 1.31, .02, T.black, .014); B.ln(1.46, .86, 1.46, 1.31, .02, T.black, .014);
  R_.put('solid', 0, .86, 2.55, .44, { tint: T.white, d: .006 }); for (let i = 0; i < 5; i++) R_.put('tiles', i * .51, .87, .51, .44, { d: .01 }); R_.ln(0, 1.31, 2.55, 1.31, .02, T.black, .014); R_.ln(2.55, .86, 2.55, 1.31, .02, T.black, .014);
  // the window over the sink
  B.put('street', 2.4, 1.36, .94, .68, { t: 0, d: .01, uv: [0, .2, 1, 1] }); B.frame(2.4, 1.36, .94, .68, .045, T.black, .03); B.put('solid', 2.84, 1.36, .05, .68, { tint: T.white, d: .035 }); B.frame(2.84, 1.36, .05, .68, .012, T.black, .04); B.ln(2.22, 2.12, 3.52, 2.12, .045, mix(T.earth, T.black, .4), .12); B.put('curtain', 2.2, 1.3, .28, .83, { t: 0, d: .11 }); B.put('curtain', 3.26, 1.3, .28, .83, { t: 0, d: .11, fx: 1 });
  // worktop along the back, with the cooker in it, and along the right
  const a = box(b, -.44, X, 0, .85, -Z, -1.3, cup, { top: stone }), c = box(b, 1.33, X, 0, .85, -1.3, .65, cup, { top: stone });
  a.z.put('oven', .02, .03, .62, .8, { d: .014 }); gd(b, 'hob', -.11, -1.6, .6, .54, '#ffffff', TOP - .002); for (const u of [.72, 1.2]) { a.z.put('solid', u, .1, .43, .66, { tint: T.white, d: .012 }); a.z.frame(u, .1, .43, .66, .016); a.z.ln(u + .35, .5, u + .35, .64, .03, T.red, .03); }
  for (const u of [.08, .72, 1.36]) { c.r.put('solid', u, .1, .54, .66, { tint: T.white, d: .012 }); c.r.frame(u, .1, .54, .66, .016); c.r.ln(u + .46, .5, u + .46, .64, .03, T.red, .03); }
  gd(b, 'basin', .95, -1.55, .62, .44, '#ffffff', TOP - .001);
  // the hood over the cooker, a cupboard in the corner
  const h = box(b, -.4, .2, 1.62, 1.92, -Z, -1.5, T.red); h.z.ln(.04, .08, .56, .08, .03, T.yellow, .02); box(b, -.24, .04, 1.92, 2.22, -Z, -1.66, T.red);
  // the back door: what is outside, and the broom that stands behind it
  L.put('yard', .5, .02, .86, 1.86, { t: 0, d: .01 }); L.put('broom', .72, .06, .44, 1.32, { t: 0, d: .02 }); for (const f of [[.44, 0, .07, 1.94], [1.35, 0, .07, 1.94], [.44, 1.88, .98, .08]]) { L.put('solid', ...f, { tint: T.white, d: .035 }); L.frame(...f, .014, T.black, .04); }
  const sh = mix('#d9c7a4', T.black, .42); gd(b, 'blot', -.05, .62, 1.6, .85, sh, .01); gd(b, 'blot', 1.55, 1.24, .6, .22, sh, .01); gd(b, 'blot', -1.45, -1.08, .85, .3, sh, .01);
  gd(b, 'solid', -1.45, .97, .5, .84, dk(T.red, .05), .006); for (const z of [.58, 1.36]) gl(b, -1.7, z, -1.2, z, .02, T.black, 'line', .01);
  return b.mesh(one);
}
const room = shell(); scene.add(room);
const shelf = (() => { const b = new Build(), L = face(b, -X, 0, Z, 'l'); box(b, -X, -1.5, 1.02, 1.07, -.62, .42, wood, { cell: 'plank', line: .014 }); for (const z of [-.4, .3]) L.ln(Z - z, .84, Z - z, 1.02, .04, T.black, .06); return b.mesh(one); })(); scene.add(shelf);
const sky = (() => { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 46; i++) f.put('dry', rg(-2, 24), rg(0, 20), rg(5, 9), rg(.5, 1.3), { t: 0, tint: i % 3 ? mix(SKY, T.white, rg(.1, .35)) : mix(SKY, T.green, rg(.03, .09)), d: i * .002 }); const m = b.mesh(two); m.raycast = () => {}; m.renderOrder = -1; scene.add(m); return m; })();

// ---- the things: each a group whose origin is its foot. looks: the faces it can show, one at a time
const things = [], turners = [];
function thing(id, at, w, h, meshes, o = {}) { const g = new THREE.Group(); g.position.set(...at); g.add(...meshes); scene.add(g); const t = { id, g, home: at, w, h, d: 0, cy: h / 2, ox: 0, oz: 0, ...o }; for (const m of meshes) m.userData.thing = t; if (o.flat) turners.push(g); things.push(t); return t; }
function stand(id, at, w, looks, o = {}) { const m = looks.map((c) => board(c, w, two)); m.forEach((x, i) => { x.visible = !i; }); const t = thing(id, at, w, m[0].userData.h, m, { flat: 1, ...o }); t.looks = Object.fromEntries(looks.map((c, i) => [c, m[i]])); t.first = looks[0]; return t; }
const show = (t, look) => { for (const k in t.looks) t.looks[k].visible = k === look; };
const by0 = (id) => things.find((t) => t.id === id).g.children;
const B0 = (fn, mat = one) => { const b = new Build(); fn(b); return b.mesh(mat); };

thing('tabili', [-.12, 0, .6], 1.4, .62, [B0((b) => { for (const x of [-.63, .55]) for (const z of [-.3, .22]) box(b, x, x + .08, 0, .55, z, z + .08, dk(wood, .25), { line: .012 }); box(b, -.7, .7, .55, .62, -.36, .36, wood, { cell: 'plank', top: lt(wood, .12), topCell: 'plank' }); })], { d: .7 });
stand('awo', [-.48, .625, .62], .56, ['used', 'washed']);
stand('abo', [.36, .625, .72], .62, ['bowls', 'bowls_iresi', 'bowls_iyan', 'bowls_isu']);
const SERVED = [.06, .625, .4];
stand('ikoko', [-.1, TOP, -1.55], .56, ['pot']); stand('lid', [.42, TOP, -1.42], .5, ['lid']);
stand('tap', [.98, TOP, -1.76], .46, ['tap']); stand('ose', [1.42, TOP, -1.5], .27, ['ose']); stand('ife', [1.68, TOP, -1.56], .36, ['ife', 'ifefull']);
stand('iresi', [1.6, TOP, -.95], .6, ['iresi', 'empty']); stand('iyan', [1.6, TOP, -.33], .66, ['iyan', 'empty']); stand('isu', [1.6, TOP, .3], .6, ['isu', 'empty']);
stand('aso', [1.46, 0, 1.2], .6, ['asodirty', 'asoclean']); for (const m of by0('aso')) m.position.z = .012; // the rack it hangs on stays where it is
stand('ogede', [-1.7, 1.07, -.36], .5, ['ogede']); stand('buredi', [-1.7, 1.07, .16], .46, ['buredi']);
thing('puddle', [.72, .012, 1.42], .8, .04, [B0((b) => gd(b, 'puddle', 0, 0, .84, .5, '#ffffff', 0), two)], { d: .4, lies: 1 });
// the fridge: a real box with shelves, and a door on the left
const FX = -1.54, FZ = -1.2, FW = .32, fridgeC = lt(T.red, .1);
const pivot = new THREE.Group(); pivot.position.set(-FW, 0, .03); const leafF = B0((b) => { const f = new Fr(b, [0, .05, .03], [1, 0, 0], [0, 0, 1]), n = new Fr(b, [0, .05, 0], [1, 0, 0], [0, 0, 1]); f.wall(0, 0, .64, 1.58, fridgeC); f.frame(0, 0, .64, 1.58, .024); f.ln(0, 1.02, .64, 1.02, .024); f.ln(.56, .6, .56, .94, .045, T.white, .03); f.ln(.56, 1.1, .56, 1.36, .045, T.white, .03); n.wall(0, 0, .64, 1.58, T.white); n.frame(0, 0, .64, 1.58, .024, T.black, -.012); for (const v of [.3, .85, 1.25]) { n.put('solid', .06, v, .52, .1, { tint: lt(T.blue, .45), d: -.014 }); n.frame(.06, v, .52, .1, .014, T.black, -.02); } }, two); pivot.add(leafF);
const cab = B0((b) => { const d = Z + FZ, l = face(b, FW, 0, 0, 'l'), r = face(b, -FW, 0, -d, 'r'), z = face(b, -FW, 0, 0, 'z'), w = lt(T.grey, .85); l.wall(0, 0, d, 1.65, fridgeC); l.frame(0, 0, d, 1.65, .022); r.wall(0, 0, d, 1.65, fridgeC); r.frame(0, 0, d, 1.65, .022); b.q([-FW, 1.65, 0], [FW, 1.65, 0], [FW, 1.65, -d], [-FW, 1.65, -d], 'plaster', lt(fridgeC, .15)); gl(b, -FW, 0, FW, 0, .022, T.black, 'line', 1.655);
  for (const q of [[0, 0, .64, .1], [0, 1.59, .64, .06], [0, .1, .04, 1.49], [.6, .1, .04, 1.49]]) z.put('solid', ...q, { tint: fridgeC, d: 0 }); z.frame(.04, .1, .56, 1.49, .016, T.black, .004); face(b, -FW + .04, .1, -.52, 'z').wall(0, 0, .56, 1.49, w); face(b, -FW + .04, .1, 0, 'l').put('solid', 0, 0, .52, 1.49, { tint: w, d: 0, t: .05 }); face(b, FW - .04, .1, -.52, 'r').put('solid', 0, 0, .52, 1.49, { tint: w, d: 0, t: .16 });
  for (const y of [.5, .92, 1.3]) box(b, -FW + .04, FW - .04, y, y + .025, -.52, -.06, lt(T.blue, .55), { line: .012 }); });
const fridge = thing('fridge', [FX, 0, FZ], .64, 1.65, [cab]); pivot.children[0].userData.thing = fridge; fridge.g.add(pivot);
stand('wara', [FX - .15, .945, FZ - .2], .25, ['wara'], { inside: 1 }); stand('osan', [FX + .13, .945, FZ - .2], .3, ['osan'], { inside: 1 });
const deco = (cell, at, w) => { const g = new THREE.Group(), m = board(cell, w, two); g.position.set(...at); m.raycast = () => {}; g.add(m); scene.add(g); turners.push(g); }; deco('veg', [FX, .525, FZ - .22], .42); deco('rack', [1.46, 0, 1.2], .6);
// the back door
const leaf = B0((b) => { b.q([0, 0, .86], [0, 0, 0], [0, 1.86, 0], [0, 1.86, .86], 'door'); }), leafB = B0((b) => { b.q([-.004, 0, 0], [-.004, 0, .86], [-.004, 1.86, .86], [-.004, 1.86, 0], 'door', '#ffffff', { t: .1, fx: 1 }); }); leaf.add(leafB); leafB.visible = false; leafB.raycast = () => {}; const unseen = material(tex, true); unseen.visible = false;
const hole = B0((b) => { b.q([-.005, 0, .86], [-.005, 0, 0], [-.005, 1.86, 0], [-.005, 1.86, .86], 'solid'); }, unseen); thing('ilekun', [-X + .05, .02, .54], .06, 1.86, [leaf, hole], { d: .86, oz: .43 });
const onShelf = () => ['ogede', 'buredi'].map((id) => by[id]);
const by = Object.fromEntries(things.map((t) => [t.id, t]));
// steam over the pot and every dish; the water that runs
const steams = Object.fromEntries(['ikoko', ...DISHES].map((id) => { const m = board('steam', id === 'ikoko' ? .34 : .26, two); m.position.set(id === 'iyan' ? -.1 : 0, by[id].h * (id === 'ikoko' ? .92 : .8), -.012); m.raycast = () => {}; by[id].g.add(m); return [id, m]; }));
const stream = board('stream', .1, two); stream.position.set(-.155, .02, .02); stream.scale.y = 1.15; stream.visible = false; stream.raycast = () => {}; by.tap.g.add(stream);

const dad = new THREE.Group(), dadM = board('father', CELLS.father.mw * .98, two); dad.add(dadM); scene.add(dad); turners.push(dad); dadM.userData.dad = true;
const mouth = board('mouth', .075, two); mouth.position.set(-.052, 1.49, .012); mouth.visible = false; mouth.raycast = () => {}; dadM.add(mouth);
const BACK = [-.8, -1.3], FRONT = [-.8, -.55]; dad.position.set(BACK[0], 0, BACK[1]); dadM.scale.x = -1; // at the cooker, his back half to us; he turns round when he has something to say
const solids = [room, dadM, leafF, ...things.flatMap((t) => t.g.children.filter((c) => c.isMesh))];

// ---- one clock for everything that moves
const jobs = new Set(); let dirtyView = true;
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
export function run(ms, fn, { ease = 'lin', key = null } = {}) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } jobs.add({ t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res }); }); }
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const hop = (id, big = 1) => { const t = by[id]; if (t.lies) return run(420, (k) => { t.g.scale.set(1 + Math.sin(k * Math.PI) * .12, 1, 1 + Math.sin(k * Math.PI) * .12); }, { key: 'pose' + id }); const c = t.g.children, tall = t.h > 1 ? .3 : 1; return run(480, (k) => { const u = Math.min(1, k / .72), a = Math.sin(u * Math.PI), land = k > .72 ? Math.sin((k - .72) / .28 * Math.PI) : 0; for (const m of c) m.userData.y0 ??= m.position.y; for (const m of c) m.position.y = m.userData.y0 + a * .16 * big * tall; t.g.scale.set((1 + land * .1 - a * .04 - 1) * tall + 1, 1 - land * .12 * tall + a * .06 * tall, 1); if (k >= 1) { t.g.scale.set(1, 1, 1); for (const m of c) m.position.y = m.userData.y0; } }, { key: 'pose' + id }); };
export const shake = (id) => { const t = by[id]; return run(420, (k) => { t.g.rotation.z = k >= 1 ? 0 : Math.sin(k * Math.PI * 5) * .07 * (1 - k); }, { key: 'pose' + id }); };
export const dadNo = () => run(620, (k) => { dadM.rotation.z = Math.sin(k * Math.PI * 4) * .06 * (1 - k * .5); dadM.position.x = Math.sin(k * Math.PI * 4) * .04 * (1 - k); if (k >= 1) dadM.rotation.z = dadM.position.x = 0; }, { key: 'dad' });
export const dadYes = () => run(560, (k) => { dadM.position.y = k >= 1 ? 0 : Math.abs(Math.sin(k * Math.PI * 2)) * .1 * (1 - k * .5); }, { key: 'dad' });
export const dadTalk = (ms) => run(ms, (k) => { const s = Math.floor(k * ms / 100); dadM.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * .03; dadM.position.y = k >= 1 ? 0 : Math.abs(Math.sin(s * .9)) * .035; mouth.visible = k < 1 && s % 3 !== 2; }, { key: 'dad' });
export const dadHush = () => run(1, () => {}, { key: 'dad' });
let out = false;
/** His turn: he turns round from the cooker and steps out to the table (true), or goes back to his pot (false). */
export async function dadStep(o) { if (o === out) return; out = o; const [x, z] = [dad.position.x, dad.position.z], to = o ? FRONT : BACK; if (o) await run(260, (k) => { dadM.scale.x = -Math.cos(k * Math.PI) || .01; }, { key: 'turn' }); await run(560, (k) => { dad.position.set(x + (to[0] - x) * k, k >= 1 ? 0 : Math.abs(Math.sin(k * Math.PI * 3)) * .07, z + (to[1] - z) * k); }, { ease: 'io', key: 'walk' }); if (!o) await run(260, (k) => { dadM.scale.x = Math.cos(k * Math.PI) || .01; }, { key: 'turn' }); }
export function dadHead() { const p = new THREE.Vector3(dad.position.x - .02, 1.8, dad.position.z).project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }

// ---- hot and cool. The steam goes a few seconds after Father has spoken, whatever he said, so it never tells which sentence it was
let heat = 1, chill = 0, cooling = false; const setHeat = (v) => { heat = v; for (const id of DISHES) steams[id].visible = v > .05; };
export const cooled = () => heat <= .05;
export function hot() { chill++; cooling = false; setHeat(1); dirtyView = true; }
/** By the clock, not by frames, and hearing him again does not start it over: on a slow phone the wait is no longer. */
export async function cool(ms = 3400) { if (cooled() || cooling) return; cooling = true; const c = ++chill, t = performance.now(); for (let k = 0; k < 1;) { await wait(90); if (c !== chill) return; k = Math.min(1, (performance.now() - t) / ms); setHeat(1 - k); dirtyFrame = true; } cooling = false; }
let puff = 0; setInterval(() => { if (document.hidden) return; puff++; for (const [id, m] of Object.entries(steams)) if (m.visible) { const v = id === 'ikoko' ? 1 : heat; m.scale.set((puff + id.length) % 2 ? 1 : -1, .35 * v + .65 * v * (.85 + .15 * ((puff * 7 + id.length) % 3)), 1); } if (covered) by.lid.g.rotation.z = puff % 2 ? .035 : -.03; dirtyFrame = true; }, 170);
let covered = false, dirtyFrame = true;

// ---- doors
const open = { fridge: false, ilekun: false };
export const isOpen = (id) => !!open[id];
export function swing(id, to = !open[id]) { if (open[id] === to) return Promise.resolve(); open[id] = to; const o = id === 'fridge' ? pivot : leaf, a = id === 'fridge' ? -1.75 : 1.2, from = o.rotation.y, end = to ? a : 0; sfx._tone(to ? 170 : 120, .14, 'triangle', .1, to ? 1.4 : .6); if (!to) setTimeout(() => sfx.bump(), 240); dirtyView = true; return run(380, (k) => { o.rotation.y = from + (end - from) * k; if (o === leaf) leafB.visible = leaf.rotation.y > .05; if (k >= 1) dirtyView = true; }, { ease: 'io', key: 'swing' + id }); }

// ---- carrying. gen: a new start (reset) lets go of whatever was still being done
let gen = 0, holding = null; const hand3 = () => [dad.position.x + .06, .95, dad.position.z + .24];
const clink = (f = 1500) => { sfx._tone(f, .16, 'sine', .1, .97); sfx._tone(f * 1.51, .1, 'sine', .05); }, thud = () => { sfx._tone(150, .12, 'sine', .22, .6); sfx._noise(.05, .1, 1400, 300); };
const clank = () => { sfx._tone(620, .2, 'triangle', .14, .93); sfx._tone(1130, .28, 'sine', .08, .96); sfx._noise(.05, .12, 5000, 900); };
function fly(t, to, ms = 520, up = .3) { const p = t.g.position, [x, y, z] = [p.x, p.y, p.z]; return run(ms, (k) => { p.set(x + (to[0] - x) * k, y + (to[1] - y) * k + Math.sin(k * Math.PI) * up, z + (to[2] - z) * k); dirtyFrame = true; }, { ease: 'io', key: 'fly' + t.id }); }
/** Picked up: it lifts off and comes a little toward us, bigger. */
export function take(id) { letGo(); holding = id; const t = by[id], s = Math.sin(V.yaw) * .22, c = Math.cos(V.yaw) * .22; sfx.pop(); run(200, (k) => t.g.scale.setScalar(1 + .16 * k), { key: 'big' + id }); if (t.inside) return fly(t, [t.home[0], t.home[1] + .06, FZ + .3], 260, 0); return fly(t, [t.home[0] + s, t.home[1] + .2, t.home[2] + c], 240, .05); }
export function letGo(quiet) { if (!holding) return null; const t = by[holding]; holding = null; run(200, (k) => t.g.scale.setScalar(1.16 - .16 * k), { key: 'big' + t.id }); return fly(t, t.home, 380, .15).then(() => { if (!quiet) thud(); }); }
export const held = () => holding;
/** Everything back where it lives, at once or gliding. */
export async function reset() { gen++; holding = null; covered = false; stream.visible = false; by.lid.g.rotation.z = 0; const l = []; for (const t of things) { if (t.looks) show(t, t.first); t.g.rotation.z = 0; if (t.g.scale.x !== 1 || t.lies) { run(1, () => {}, { key: 'big' + t.id }); t.g.scale.set(1, 1, 1); } const p = t.g.position; if (Math.hypot(p.x - t.home[0], p.y - t.home[1], p.z - t.home[2]) > .01) l.push(fly(t, t.home, 420, .2)); } hot(); steams.ikoko.visible = true; l.push(swing('fridge', false), swing('ilekun', false)); await Promise.all(l); dirtyView = true; }
const BASIN = [.86, TOP + .01, -1.5];
async function water(on, ms) { stream.visible = true; for (let i = 0; i * 260 < ms; i++) { if (!on()) return; sfx._noise(.34, .1, 5200, 2200); await wait(260); } if (on()) stream.visible = false; }
async function bites(t, on, n = 3) { for (let i = 0; i < n; i++) { if (!on()) return; dadYes(); sfx._noise(.09, .1, 1800, 500); await run(300, (k) => { t.g.position.y = hand3()[1] + Math.sin(k * Math.PI) * .2; t.g.scale.setScalar(1.05 - Math.sin(k * Math.PI) * .08); }, { key: 'bite' }); if (i === n - 2 && t.looks.empty && on()) { show(t, 'empty'); if (steams[t.id]) steams[t.id].visible = false; } } }
const DO = {
  async water(t, on) { await fly(t, BASIN, 520); await water(on, 900); if (!on()) return; show(t, 'ifefull'); clink(900); await fly(t, hand3(), 620); if (!on()) return; await run(620, (k) => { t.g.rotation.z = Math.sin(k * Math.PI) * -.35; t.g.position.y = hand3()[1] + Math.sin(k * Math.PI) * .42; }, { key: 'bite' }); if (on()) { show(t, 'ife'); dadYes(); } },
  /** The cup is filled and stays in the hand; giving it is another touch. */
  async fill(t, on) { await fly(t, BASIN, 520); await water(on, 900); if (!on()) return; show(t, 'ifefull'); clink(900); const s = Math.sin(V.yaw) * .22, c = Math.cos(V.yaw) * .22; await fly(t, [BASIN[0] + s, BASIN[1] + .3, BASIN[2] + c], 300); },
  async drink(t, on) { await fly(t, hand3(), 560); for (let i = 0; i < 2 && on(); i++) await run(760, (k) => { t.g.rotation.z = Math.sin(k * Math.PI) * -.45; t.g.position.y = hand3()[1] + Math.sin(k * Math.PI) * .42; }, { key: 'bite' }); if (on()) { show(t, 'ife'); dadYes(); await wait(250); } },
  async beside(t, on) { const p = by.awo.home; await fly(t, [p[0] + .42, p[1], p[2] + .1], 640); if (on()) { clink(); shake('awo'); } },
  async offer(t, on) { await fly(t, hand3(), 480); if (on()) await wait(120); },
  async washPlate(t, on) { await fly(t, BASIN, 560); await Promise.all([water(on, 1100), run(1100, (k) => { t.g.rotation.z = Math.sin(k * Math.PI * 6) * .12; }, { key: 'rub' })]); if (!on()) return; show(t, 'washed'); clink(1700); await fly(t, t.home, 560); if (on()) clink(1300); },
  async washCloth(t, on) { await fly(t, [.86, .74, -1.32], 620); await Promise.all([water(on, 1200), run(1200, (k) => { t.g.scale.set(1.1 + Math.sin(k * Math.PI * 8) * .08, .9 - Math.sin(k * Math.PI * 8) * .1, 1); }, { key: 'rub' })]); if (!on()) return; show(t, 'asoclean'); sfx.step(4); await fly(t, t.home, 620); },
  async wipe(t, on) { const p = by.puddle.home, q = by.puddle.g; await fly(t, [p[0] - .2, .03, p[2] + .06], 560); for (let i = 0; i < 4; i++) { if (!on()) return; sfx._noise(.2, .12, 1500, 700); await run(230, (k) => { t.g.position.x = p[0] + (i % 2 ? .22 - .44 * k : -.22 + .44 * k); t.g.scale.set(1.1, .72, 1); const s = 1 - (i + k) / 4; q.scale.set(Math.max(.001, s), 1, Math.max(.001, s)); }, { key: 'rub' }); } if (on()) { sfx.step(4); await fly(t, t.home, 520); } },
  async cover(t, on) { const p = by.ikoko, turn = V.yaw * .85; await fly(t, [p.home[0] + Math.sin(turn) * .02, TOP + p.h * .73, p.home[2] + .02], 560); if (!on()) return; clank(); covered = true; steams.ikoko.visible = false; shake('ikoko'); for (let i = 0; i < 9 && on(); i++) { await wait(150); sfx._tone(700 + (i % 3) * 90, .05, 'triangle', .05); } },
  async eat(t, on) { await fly(t, hand3(), 600); if (on()) await bites(t, on); },
  async serve(t, on) { await fly(t, SERVED, 640); if (on()) { thud(); clink(1100); dadYes(); } },
  async share(t, on) { const p = by.abo.home; await fly(t, [p[0] - .16, p[1] + .42, p[2] - .06], 600); if (!on()) return; await run(260, (k) => { t.g.rotation.z = -.4 * k; }, { key: 'rub' }); if (!on()) return; thud(); await wait(160); await run(300, (k) => { t.g.position.x = p[0] - .16 + .36 * k; }, { key: 'rub2' }); if (!on()) return; thud(); show(by.abo, 'bowls_' + t.id); show(t, 'empty'); steams[t.id].visible = false; hop('abo', .4); t.g.rotation.z = 0; await fly(t, t.home, 560); },
  async give(t, on) { await fly(t, hand3(), 600); if (on()) { thud(); dadYes(); } },
};
/** Takes a thing to a place and lets happen what happens there. Leaves everything as it then is: reset() puts it back. */
export async function perform(what, id) { holding = null; const g = gen, t = by[id], on = () => g === gen; if (t.inside && !isOpen('fridge')) await swing('fridge', true); if (!on()) return; run(1, () => t.g.scale.setScalar(1.06), { key: 'big' + id }); await DO[what](t, on); dirtyView = true; }
/** Gone from the room until the page is opened again: it has been eaten. */
export const gone = (id) => { by[id].g.visible = false; if (steams[id]) steams[id].visible = false; dirtyView = true; };
export const hold = (id) => { holding = id; };
/** What a thing does by itself. */
export const SHOW = {
  hop: (id) => hop(id), door: async () => { await swing('ilekun', true); }, shut: () => { swing('ilekun', false); thud(); return shake('ilekun'); },
  async boil() { const on = ((g) => () => g === gen)(gen); for (let i = 0; i < 8 && on(); i++) { sfx._tone(180 + (i % 3) * 60, .07, 'sine', .1, 1.8); hop('ikoko', .25); await wait(230); } },
  async splash() { sfx.splash(); await run(700, (k) => { const s = 1 + Math.sin(k * Math.PI) * .35; by.puddle.g.scale.set(s, 1, s); }, { key: 'poseP' }); },
  async cool() { hot(); await cool(3600); await wait(400); },
  async drip() { const on = ((g) => () => g === gen)(gen); await water(on, 700); },
};
export const act = (id) => (id === 'tap' ? SHOW.drip() : id === 'ilekun' ? swing('ilekun') : id === 'lid' ? (clank(), shake('lid')) : id === 'ikoko' ? SHOW.boil() : hop(id));

// ---- turning the stage
const V = { yaw: -.3, to: -.3, v: 0, drag: null };
export const view = { get yaw() { return V.yaw; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) { V.yaw = V.to; dirtyView = true; } }, LIMIT };
let dist = 10, pitch = .5, aim = .8, ratio = Math.min(2, devicePixelRatio || 1);
function resize() {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); dist = roomFit(cam, { span: 4.35, up: 4.4, across: 4.2 });
  pitch = tall ? .56 : .44; aim = tall ? .72 : .82; dirtyView = true;
}
function place() {
  const y = V.yaw, spread = 1 + .15 * Math.abs(Math.sin(2 * y)), d = dist * spread; cam.position.set(Math.sin(y) * Math.cos(pitch) * d, aim + Math.sin(pitch) * d, Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(0, aim, 0); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; sky.rotation.y = y; sky.position.set(-Math.sin(y) * 12, 0, -Math.cos(y) * 12);
  shelf.visible = cam.position.x > -X; for (const t of onShelf()) t.g.visible = shelf.visible || t.g.position.x > t.home[0] + .02; // seen from behind its wall, which is not drawn, a shelf would hang in the air
}

// ---- what can be seen from here, and where it is on the screen
const ray = new THREE.Raycaster(), P0 = new THREE.Vector3(), P2 = new THREE.Vector2(), SAMPLE = [[0, 0], [-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]];
const point = (t, u, v) => { const c = Math.cos(V.yaw * .85), s = Math.sin(V.yaw * .85), p = t.g.position; return t.lies ? P0.set(p.x + u * t.w / 2, p.y, p.z + v * t.d / 2) : t.flat ? P0.set(p.x + u * t.w / 2 * c, p.y + t.cy + v * t.h / 2, p.z - u * t.w / 2 * s) : t.id === 'tabili' ? P0.set(p.x + u * t.w / 2, .62, p.z + v * t.d / 2) : t.d > t.w ? P0.set(p.x + t.ox, p.y + t.cy + v * t.h / 2, p.z + t.oz + u * t.d / 2) : P0.set(p.x + u * t.w / 2, p.y + t.cy + v * t.h / 2, p.z); };
function first(ndc) { ray.setFromCamera(ndc, cam); return ray.intersectObjects(solids, false).find((h) => h.object.visible && h.object.parent.visible)?.object ?? null; }
const project = () => { P0.project(cam); return P2.set(P0.x, P0.y); };
export function visibleNow() { scene.updateMatrixWorld(); return things.filter((t) => SAMPLE.reduce((n, [u, v]) => { point(t, u, v); return n + (first(project())?.userData.thing === t ? 1 : 0); }, 0) >= (t.id === 'tabili' ? 1 : 2) && broad(t.id) >= 11).map((t) => t.id); }
/** The same, for a turn of the stage it has not made yet. */
export function visibleAt(yaw) { const was = V.yaw; V.yaw = yaw; place(); const l = visibleNow(); V.yaw = was; place(); return l; }
const broad = (id) => { const r = rectOf(id); return Math.min(r.w, r.h); };
export function rectOf(id) { if (id === 'dad') { const p = dad.position; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-.3, .3]) for (const y of [.75, 1.75]) { P0.set(p.x + u * Math.cos(V.yaw * .85), y, p.z - u * Math.sin(V.yaw * .85)); project(); const x = (P2.x + 1) / 2 * innerWidth, q = (1 - P2.y) / 2 * innerHeight; a = Math.min(a, x); b = Math.min(b, q); c = Math.max(c, x); d = Math.max(d, q); } return { x: a, y: b, w: c - a, h: d - b }; }
  const t = by[id]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { point(t, u, v); project(); const x = (P2.x + 1) / 2 * innerWidth, y = (1 - P2.y) / 2 * innerHeight; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; }
const BIG = ['tabili', 'fridge', 'ilekun'];
/** What is under a touch: the thing itself, 'dad', or the nearest small thing in view within a finger's width.. On top of something big a small thing still has a touch 56 px across. */
export function pick(x, y, seen) {
  scene.updateMatrixWorld(); const o = first(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)), hit = o?.userData.thing; if (hit && !BIG.includes(hit.id)) return hit.id;
  const big = hit || o?.userData.dad; let best = null, bd = 1e9; for (const id of seen) { if (BIG.includes(id)) continue; const r = rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd && d < (big ? Math.max(6, 28 - Math.min(r.w, r.h) / 2) : 26)) { bd = d; best = id; } }
  return best ?? hit?.id ?? (o?.userData.dad ? 'dad' : null);
}
/** A turn of the stage from which this thing can be seen. Something in the fridge counts as seen where the fridge is. */
export function yawFor(id) { if (by[id].inside && !isOpen('fridge')) id = 'fridge'; const was = V.yaw; let best = 0, n = -1; for (const y of [0, -.3, .3, -.6, .6, -.9, .9]) { V.yaw = y; place(); const s = visibleNow().includes(id) ? 2 - Math.abs(y - was) + Math.min(26, broad(id)) / 8 : -1; if (s > n) { n = s; best = y; } } V.yaw = was; place(); return best; }
export const inside = (id) => !!by[id]?.inside;

// ---- the loop: draws only when something moved
export const STAT = { paintMs: 0, frames: [], ratio: () => ratio, info: () => gl_.info.render, sheet: sheet.k,
  bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, o = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); o.push(performance.now() - t); } V.yaw = was; place(); dirtyView = true; return o.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, slow = 0; export const whenTurned = (fn) => { onView = fn; };
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(120, gap); last = t; const c0 = performance.now();
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 110)); dirtyView = true; }
  const live = jobs.size > 0; for (const j of [...jobs]) { j.t += dt; const k = Math.min(1, j.t / j.ms); if (jobs.has(j)) { if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); } }
  if (!dirtyView && !live && !dirtyFrame) { slow = 0; return; }
  const turned = dirtyView; dirtyView = dirtyFrame = false; if (turned) place(); gl_.render(scene, cam); if (turned || live) onView(turned);
  STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift();
  slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); }
}
addEventListener('resize', resize); resize(); place(); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);

// ---- the hand: a drag turns the stage, a touch that does not travel is a touch on a thing
export function hand(node, { onTouch, onTurn }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; onTurn(); } if (!d.far) return; V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup') onTouch(d.x, d.y, e); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}

// The diorama: the room, the things in it, the turn of the stage, and what a touch lands on. Knows nothing about words or rounds.
import { THREE, Build, Fr, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { roomFit } from '../engine/roomfit.js';
import { reducedMotion } from '../engine/engine.js';
const X = 1.9, Z = 1.9, H = 2.25, LIMIT = 1.08; // half width, half depth, wall height (m); how far it turns, radians either side
const canvas = document.getElementById('c'), t0 = performance.now(), sheet = paintSheet(), tex = texture(sheet.canvas);
const one = material(tex, false), two = material(tex, true);
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear'; // colours go to the screen exactly as mixed
const SKY = '#cfdcd6'; gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1.5, 60);
const wallC = lt(T.yellow, .62), wallB = mix(lt(T.blue, .6), T.white, .25), wood = mix(T.earth, T.yellow, .2), white = lt(T.grey, .75);

// ---- what never moves: one mesh
function shell() {
  const b = new Build(), base = box(b, -X - .06, X + .06, -.16, -.004, -Z, Z + .06, mix(T.earth, T.black, .25), { line: .03 }); void base;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = X / 2, x = -X + s * (i + .5), z = -Z + s * (j + .5); gd(b, 'floor', x, z, s, s, '#ffffff', 0); }
  const B = face(b, -X, 0, -Z, 'z'), L = face(b, -X, 0, Z, 'l'), R_ = face(b, X, 0, -Z, 'r');
  B.wall(0, 0, 2 * X, H, wallC); L.wall(0, 0, 2 * Z, H, wallB); R_.wall(0, 0, 2 * Z, H, wallB);
  for (const [f, w] of [[B, 2 * X], [L, 2 * Z], [R_, 2 * Z]]) { f.put('solid', 0, 0, w, .12, { tint: T.white, d: .012 }); f.ln(0, .12, w, .12, .018); f.ln(0, 0, w, 0, .025); f.ln(0, H, w, H, .05); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .025); }
  // window onto the street, with its curtains
  B.put('street', .34, .98, 1.06, .98, { t: 0, d: .01 }); B.frame(.34, .98, 1.06, .98, .04, T.black, .02); B.put('solid', .26, .9, 1.22, .07, { tint: T.white, d: .05 }); B.ln(.26, .9, 1.48, .9, .02, T.black, .06);
  B.ln(.08, 2.06, 1.66, 2.06, .045, mix(T.earth, T.black, .4), .16); B.put('curtain', .08, .72, .34, 1.35, { t: 0, d: .14 }); B.put('curtain', 1.32, .72, .34, 1.35, { t: 0, d: .14, fx: 1 });
  // kitchen: worktop, cooker, cupboards, painted tiles, fridge
  const c = box(b, 1.3, X, 0, .85, -Z, .02, white, { top: mix(T.grey, T.black, .28) }), r = c.r; for (const u of [.06, .47, 1.5]) { r.put('solid', u, .1, .37, .66, { tint: T.yellow, d: .012 }); r.frame(u, .1, .37, .66, .016); r.ln(u + .3, .5, u + .3, .64, .03, T.black, .03); }
  r.put('oven', .9, .04, .58, .78, { d: .014 }); gd(b, 'hob', 1.6, -.71, .52, .56, '#ffffff', .862);
  R_.put('solid', 0, .86, 1.92, .58, { tint: T.white, d: .008 }); for (let i = 0; i < 4; i++) R_.put('tiles', i * .48, .87, .48, .56, { d: .014 }); R_.ln(0, 1.44, 1.92, 1.44, .02, T.black, .02); R_.ln(1.92, .86, 1.92, 1.44, .02, T.black, .02);
  const fr = box(b, .78, 1.27, 0, 1.6, -Z, -1.4, lt(T.blue, .3)); fr.z.ln(0, 1.02, .49, 1.02, .022); fr.z.ln(.08, .7, .08, .95, .035, T.white, .02); fr.z.ln(.08, 1.09, .08, 1.3, .035, T.white, .02);
  // the half wall between sitting room and kitchen, and the low stand under the television
  box(b, .56, .7, 0, 1.4, -Z, -.28, T.white, { top: wood }); const st = box(b, .22, .56, 0, .3, -1.5, -.3, wood, { cell: 'plank' }); for (const u of [.1, .65]) { st.r.frame(u, .06, .45, .18, .014); }
  // rug, door mat, the painted shadows (all thrown right)
  gd(b, 'rug', -.32, .5, 1.75, 1.25, '#ffffff', .006); gd(b, 'solid', 1.28, 1.32, .72, .42, dk(T.green, .1), .006); for (const z of [1.11, 1.53]) gl(b, .92, z, 1.64, z, .02, T.black, 'line', .01);
  const sh = mix('#d9c7a4', T.black, .42); for (const [x, z, w, d] of [[-1.62, -.76, .5, .22], [-1.27, 1.25, .8, .34], [-.02, -1.42, .8, .26], [1.36, 1.4, .56, .22], [-1.58, -1.66, .5, .2]]) gd(b, 'blot', x + .05, z, w, d, sh, .012);
  gd(b, 'blot', -.28, .5, 1.1, .6, dk(T.red, .45), .012); gd(b, 'blot', -1, -.74, 1.25, 1.1, sh, .012);
  // a stand by the wall for the turtle's tank, a low stool for the machine
  box(b, -1.87, -1.33, 0, .34, .06, .5, wood, { cell: 'plank' }); box(b, .46, .92, 0, .2, 1.2, 1.54, wood, { cell: 'plank' }); gd(b, 'blot', -1.5, .3, .9, .7, sh, .012); gd(b, 'blot', .76, 1.4, .7, .5, sh, .012);
  // the doorway: what is outside
  R_.put('yard', 2.2, .02, .86, 1.86, { t: 0, d: .01 }); for (const f of [[2.14, 0, .07, 1.94], [3.05, 0, .07, 1.94], [2.14, 1.88, .98, .08]]) { R_.put('solid', ...f, { tint: T.white, d: .035 }); R_.frame(...f, .014, T.black, .04); }
  return b.mesh(one);
}
const room = shell(); scene.add(room);
const sky = (() => { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 46; i++) f.put('dry', rg(-2, 24), rg(0, 20), rg(5, 9), rg(.5, 1.3), { t: 0, tint: i % 3 ? mix(SKY, T.white, rg(.1, .35)) : mix(SKY, T.blue, rg(.03, .09)), d: i * .002 }); const m = b.mesh(two); m.raycast = () => {}; m.renderOrder = -1; scene.add(m); return m; })();

// ---- the things: each is a group whose origin is its foot, so it can hop, shake and be carried
const things = [], turners = []; // turners: flat boards, turned most of the way toward us
function thing(id, at, w, h, meshes, o = {}) { const g = new THREE.Group(); g.position.set(...at); g.add(...meshes); scene.add(g); const t = { id, g, home: at, w, h, d: o.d ?? 0, cy: o.cy ?? h / 2, ox: o.ox ?? 0, oz: o.oz ?? 0, anim: null, open: 0, ...o }; for (const m of meshes) m.userData.thing = t; if (o.flat) turners.push(g); things.push(t); return t; }
const B0 = (fn, mat = one) => { const b = new Build(); fn(b); return b.mesh(mat); };
const deco = (cell, x, z, w) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(board(cell, w, two)); scene.add(g); turners.push(g); return g; };
const plant = deco('plant', -1.6, -1.68, .46);

const chairC = mix(T.green, T.yellow, .12);
thing('aga_chair', [-1.1, 0, -.76], .8, .92, [B0((b) => { box(b, -.4, -.2, 0, .92, -.4, .4, chairC); box(b, -.2, .36, .1, .4, -.26, .26, lt(chairC, .12)); box(b, -.2, .38, 0, .58, -.4, -.25, chairC); box(b, -.2, .38, 0, .58, .25, .4, chairC); face(b, -.19, .42, .24, 'l').put('cushion', .02, 0, .44, .4, { d: .03 }); })], { d: .7 });
const table = thing('tabili_table', [-.32, 0, .5], 1, .46, [B0((b) => { for (const x of [-.44, .37]) for (const z of [-.26, .19]) box(b, x, x + .07, 0, .4, z, z + .07, dk(wood, .25), { line: .012 }); box(b, -.5, .5, .39, .46, -.31, .31, wood, { cell: 'plank', top: lt(wood, .12), topCell: 'plank' }); })], { d: .6 });
const tvOn = B0((b) => face(b, -.05, .015, -.485, 'r').put('tvon', 0, 0, .97, .57, { t: 0, d: .01 })); tvOn.visible = false;
const tv = thing('ero_amohunmaworan_television', [.46, .34, -.86], 1, .6, [B0((b) => { const f = box(b, -.04, .04, 0, .6, -.5, .5, T.black, { line: .012 }); f.r.put('tvoff', .015, .015, .97, .57, { t: 0, d: .006 }); }), tvOn], { d: 1, w: .1 });
thing('aworan_picture', [-X + .01, 1.2, -.42], .06, .56, [B0((b) => { const f = face(b, 0, 0, .55, 'l'); f.put('photo', .02, 0, .68, .54, { t: .04, d: .03 }); f.put('photo2', .76, .1, .34, .42, { t: .04, d: .03 }); })], { d: 1.1 });
const paneL = board('pane', .53, two), paneR = board('pane', .53, two); for (const [p, s] of [[paneL, 1], [paneR, -1]]) { p.geometry.translate(s * .265, 0, 0); p.scale.y = .98 / (.53 * 200 / 110); p.position.set(-s * .53, 0, 0); }
const win = thing('ferese_window', [-X + .87, .98, -Z + .05], 1.06, .98, [paneL, paneR]);
const leaf = B0((b) => face(b, 0, 0, 0, 'r').put('door', 0, 0, .86, 1.86, { t: 0, d: 0 })), leafB = B0((b) => face(b, .01, 0, .86, 'l').put('door', 0, 0, .86, 1.86, { t: .1, d: 0, fx: 1 })); leafB.visible = false;
const door = thing('ilekun_door', [X - .03, .02, .3], .06, 1.86, [leaf, leafB], { d: .86, oz: .43 });
thing('bata_shoe', [1.28, .01, 1.36], .5, .26, [board('shoes', .52, two)], { flat: 1 });
thing('boolu_ball', [-1.7, 0, -.8], .36, .36, [board('ball', .36, two)], { flat: 1 });
const lid = board('lid', .46, two), pot = thing('ikoko_pot', [1.58, .865, -.72], .48, .36, [board('pot', .48, two), lid], { flat: 1 }); lid.position.set(.05, 0, .46);
thing('omi_water', [1.58, .855, -1.42], .42, .37, [board('jug', .42, two)], { flat: 1 });
const steam = board('steam', .24, two, { tint: '#ffffff' }); steam.position.set(0, .22, -.01); steam.raycast = () => {};
const food = thing('ounje_food', [-.56, .465, .52], .46, .27, [board('meal', .46, two), steam], { flat: 1 }); void food;
thing('ero_asoromagbesi_radio', [-.02, .465, .46], .36, .25, [board('radio', .36, two)], { flat: 1 });
const turtle = board('turtle', .24, two); turtle.position.set(-.08, .09, .012); const tank = thing('ijapa_inu_omi_aquatic_turtle', [-1.6, .345, .3], .54, .35, [board('tank', .54, two), turtle], { flat: 1 }); void tank;
const gear = board('gear', .2, two); gear.geometry.translate(0, -.1, 0); gear.position.set(.13, .13, .012); thing('ero_machine', [.69, .205, 1.38], .44, .47, [board('mill', .44, two), gear], { flat: 1 });
const book = B0((b) => { box(b, -.12, .12, 0, .035, -.09, .09, T.white, { line: .01, top: T.blue }); }); book.position.set(.33, .47, -.16); book.visible = false; table.g.add(book); book.raycast = () => {};
const dirty = board('dirty', .7, two), clean = board('clean', .7, two); clean.visible = false;
thing('aso_cloth', [-1.34, 0, 1.24], .68, .58, [dirty, clean], { flat: 1 });
// an open window or door is still the window or the door to a finger: an undrawn sheet stands in the opening
const unseen = material(tex, true); unseen.visible = false;
for (const [t, f] of [[win, (b) => face(b, -.53, 0, 0, 'z').put('solid', 0, 0, 1.06, .98, { d: 0 })], [door, (b) => face(b, .005, 0, 0, 'r').put('solid', 0, 0, .86, 1.86, { d: 0 })]]) { const m = B0(f, unseen); m.userData.thing = t; t.g.add(m); }
const byId = Object.fromEntries(things.map((t) => [t.id, t]));

const dad = new THREE.Group(), dadM = board('father', CELLS.father.mw * .98, two); dad.position.set(-.13, 0, -1.42); dad.add(dadM); scene.add(dad); turners.push(dad); dadM.userData.dad = true;
const mouth = board('mouth', .075, two); mouth.position.set(-.052, 1.49, .012); mouth.visible = false; mouth.raycast = () => {}; dadM.add(mouth);
const BACK = [-.13, -1.42], FRONT = [-.16, -.68]; let spot = BACK;
const solids = [room, dadM, plant.children[0], ...things.flatMap((t) => t.g.children)];

// ---- one clock for everything that moves
const jobs = new Set(); let dirtyView = true;
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
/** Runs fn(0..1) over ms; resolves at the end. key: a new job with the same key replaces the old one, which is finished off first. */
export function run(ms, fn, { ease = 'lin', key = null } = {}) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } const j = { t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res }; jobs.add(j); }); }
export const wait = (ms) => new Promise((r) => setTimeout(r, ms)); // real time: a round must go on when frames are slow or not drawn
/** Always down to the thing's own place: a second hop begun in the middle of the first must not take the height it has in the air for the floor. One that is away from its place is already doing something. */
export const hop = (id, big = 1) => { const t = byId[id], y = t.home[1]; if (t.away) return Promise.resolve(); return run(520, (k) => { const u = Math.min(1, k / .72), a = Math.sin(u * Math.PI), land = k > .72 ? Math.sin((k - .72) / .28 * Math.PI) : 0; t.g.position.y = k >= 1 ? y : y + a * .24 * big; t.g.scale.set(1 + land * .1 - a * .04, 1 - land * .14 + a * .07, 1 + land * .1); if (k >= 1) t.g.scale.set(1, 1, 1); }, { key: 'pose' + id }); };
export const shake = (id) => { const t = byId[id]; return run(420, (k) => { t.g.rotation.z = Math.sin(k * Math.PI * 5) * .07 * (1 - k); }, { key: 'pose' + id }); };
export const dadNo = () => run(620, (k) => { dadM.rotation.z = Math.sin(k * Math.PI * 4) * .06 * (1 - k * .5); dadM.position.x = Math.sin(k * Math.PI * 4) * .04 * (1 - k); if (k >= 1) dadM.rotation.z = dadM.position.x = 0; }, { key: 'dad' });
export const dadYes = () => run(560, (k) => { dadM.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * .12 * (1 - k * .5); if (k >= 1) dadM.position.y = 0; }, { key: 'dad' });
/** He is the one speaking: rocks in small steps, ten a second, as the boards in the street do. */
export const dadTalk = (ms) => run(ms, (k) => { const s = Math.floor(k * ms / 100); dadM.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * .03; dadM.position.y = k >= 1 ? 0 : Math.abs(Math.sin(s * .9)) * .035; mouth.visible = k < 1 && s % 3 !== 2; }, { key: 'dad' });
export const dadHush = () => run(1, () => {}, { key: 'dad' });
const walk = (to, y = 0, ms = 620) => { const [x, z] = [dad.position.x, dad.position.z], h = dad.position.y; return run(ms, (k) => { dad.position.set(x + (to[0] - x) * k, h + (y - h) * k + Math.abs(Math.sin(k * Math.PI * 3)) * .07, z + (to[1] - z) * k); }, { ease: 'io', key: 'walk' }); };
/** His turn: he steps out into the room (true) or goes back to the wall (false). */
export const dadStep = (out) => { spot = out ? FRONT : BACK; return walk(spot); };
/** The top of his head on the screen, px. */
export function dadHead() { const p = new THREE.Vector3(dad.position.x - .02, dad.position.y + 1.8, dad.position.z).project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }

// ---- what comes of each thing. Every one goes back to how it was, so the room never shows what has been asked
const back = (ms, fn, key) => run(ms, fn, { ease: 'io', key });
const DO = {
  open: async (t) => { const f = t === win ? (v) => { paneL.rotation.y = -1.95 * v; paneR.rotation.y = 1.95 * v; } : (v) => { leaf.rotation.y = leafB.rotation.y = -1.25 * v; leafB.visible = v > .04; }; await back(420, f, t.id); await wait(1900); await back(420, (v) => f(1 - v), t.id); },
  cover: async () => { const f = (v) => lid.position.set(.05 * (1 - v), .27 * v + Math.sin(v * Math.PI) * .22, .46 - .45 * v); await back(420, f, 'lid'); await wait(1900); await back(420, (v) => f(1 - v), 'lid'); },
  on: async () => { tvOn.visible = true; await wait(2600); tvOn.visible = false; },
  clean: async () => { clean.visible = true; dirty.visible = false; await wait(2600); clean.visible = false; dirty.visible = true; },
  cool: async () => { await back(700, (v) => steam.scale.set(1, Math.max(.01, 1 - v), 1), 'steam'); await wait(1900); await back(500, (v) => steam.scale.set(1, Math.max(.01, v), 1), 'steam'); },
  bring: async (t) => { const [x, y, z] = t.home, to = [spot[0] + .03, .78, spot[1] + .22], f = (v) => t.g.position.set(x + (to[0] - x) * v, y + (to[1] - y) * v + Math.sin(v * Math.PI) * .7, z + (to[2] - z) * v); await back(620, f, 'pose' + t.id); await wait(1100); await back(620, (v) => f(1 - v), 'pose' + t.id); },
  show: async (t) => { const f = (v) => { t.g.position.x = t.home[0] + .5 * v; t.g.position.y = t.home[1] - .12 * v; t.g.scale.setScalar(1 + .5 * v); }; await back(450, f, 'pose' + t.id); await wait(1500); await back(450, (v) => f(1 - v), 'pose' + t.id); },
  sit: async () => { await walk([-1.04, -.74], -.46, 700); await wait(1500); await walk(spot, 0, 600); }, // he sinks into the chair: its seat hides his legs
  book: async () => { book.visible = true; await run(420, (k) => { book.position.y = .47 + (1 - k) ** 2 * .6; }, { key: 'book' }); await wait(2000); book.visible = false; },
  swim: () => run(3000, (k) => { const a = k * Math.PI * 2, fwd = Math.sin(a) >= 0; turtle.position.x = -.08 + .08 * (1 - Math.cos(a)); turtle.position.y = .09 + Math.sin(a * 2) * .025; turtle.scale.x = fwd ? 1 : -1; if (k >= 1) { turtle.position.set(-.08, .09, .012); turtle.scale.x = 1; } }, { key: 'swim' }),
  work: async (t) => run(2200, (k) => { gear.rotation.z = -k * Math.PI * 4; t.g.position.x = t.home[0] + (k >= 1 ? 0 : Math.sin(k * 160) * .008); if (k >= 1) gear.rotation.z = 0; }, { key: 'work' }),
  roll: async (t) => { const [x, , z] = t.home, f = (v) => { t.g.position.set(x - .02 * v, Math.abs(Math.sin(v * Math.PI * 3)) * .22 * (1 - v), z + .34 * v); t.g.children[0].rotation.z = 0; }; await back(900, f, 'pose' + t.id); await wait(1100); await back(900, (v) => f(1 - v), 'pose' + t.id); },
};
// The ball rolls off only when its sentence is said ("they kicked the ball"): behind the tank it cannot be seen, so a first touch must not send it there.
const PLAY = { ferese_window: 'open', ilekun_door: 'open', ikoko_pot: 'cover', ero_amohunmaworan_television: 'on', ijapa_inu_omi_aquatic_turtle: 'swim', ero_machine: 'work' };
const busy = new Set();
/** The thing does what the sentence said (does), or what it always does when it is only touched. */
export async function act(id, does = PLAY[id]) { if (!does || busy.has(id)) return hop(id); const t = byId[id]; busy.add(id); try { if (['bring', 'roll', 'show'].includes(does)) t.away = true; else hop(id, .5); await DO[does](t); } finally { t.away = false; busy.delete(id); } }

// ---- turning the stage
const V = { yaw: -.42, to: -.42, v: 0, drag: null };
export const view = { get yaw() { return V.yaw; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) { V.yaw = V.to; dirtyView = true; } }, LIMIT };
let dist = 10, pitch = .5, aim = .8, ratio = Math.min(2, devicePixelRatio || 1);
function resize() {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); dist = roomFit(cam, { span: 4.35, up: 4.4, across: 4.2 });
  pitch = tall ? .56 : .42; aim = tall ? .72 : .82; dirtyView = true;
}
function place() {
  const y = V.yaw, spread = 1 + .15 * Math.abs(Math.sin(2 * y)), d = dist * spread; cam.position.set(Math.sin(y) * Math.cos(pitch) * d, aim + Math.sin(pitch) * d, Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(0, aim, 0); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; sky.rotation.y = y; sky.position.set(-Math.sin(y) * 12, 0, -Math.cos(y) * 12);
}

// ---- what can be seen from here, and where it is on the screen
const ray = new THREE.Raycaster(), P0 = new THREE.Vector3(), P2 = new THREE.Vector2();
const SAMPLE = [[0, 0], [-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]];
const point = (t, u, v) => { const c = Math.cos(V.yaw * .85), s = Math.sin(V.yaw * .85), p = t.g.position; return t.flat ? P0.set(p.x + u * t.w / 2 * c, p.y + t.cy + v * t.h / 2, p.z - u * t.w / 2 * s) : t.d > t.w ? P0.set(p.x + t.ox, p.y + t.cy + v * t.h / 2, p.z + t.oz + u * t.d / 2) : P0.set(p.x + u * t.w / 2, p.y + t.cy + v * t.h / 2, p.z); };
function first(ndc) { ray.setFromCamera(ndc, cam); return ray.intersectObjects(solids, false).find((h) => h.object.visible)?.object ?? null; }
const project = () => { P0.project(cam); return P2.set(P0.x, P0.y); };
/** Which things can be seen (and so touched) with the stage turned as it is now. */
export function visibleNow() { scene.updateMatrixWorld(); return things.filter((t) => SAMPLE.reduce((n, [u, v]) => { point(t, u, v); return n + (first(project())?.userData.thing === t ? 1 : 0); }, 0) >= 2 && broad(t.id) >= 12).map((t) => t.id); }
const broad = (id) => { const r = rectOf(id); return Math.min(r.w, r.h); }; // a thing seen edge on is a sliver: nobody finds it there
/** Can it be seen well enough to read what it is? */
export const plain = (id) => visibleNow().includes(id) && broad(id) >= 26;
/** The same, for a turn of the stage it has not made yet. */
export function visibleAt(yaw) { const was = V.yaw; V.yaw = yaw; place(); const l = visibleNow(); V.yaw = was; place(); return l; }
/** The box a thing fills on the screen, in px. */
export function rectOf(id) { const t = byId[id]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { point(t, u, v); project(); const x = (P2.x + 1) / 2 * innerWidth, y = (1 - P2.y) / 2 * innerHeight; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; }
/** What is under a touch: the thing itself, 'dad', or the nearest thing in view within a finger's width. */
export function pick(x, y, seen) {
  scene.updateMatrixWorld(); const o = first(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)); const hit = o?.userData.thing; if (hit && hit.id !== 'tabili_table' && hit.id !== 'aga_chair') return hit.id;
  let best = null, bd = 1e9; for (const id of seen) { const t = byId[id]; if (Math.max(t.w, t.d) > .75) continue; const r = rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd && d < (hit ? Math.min(10, Math.max(7, 28 - Math.min(r.w, r.h) / 2)) : 26)) { bd = d; best = id; } } // small things win a near miss: on top of something big by less, or the table itself could not be touched
  return best ?? hit?.id ?? (o?.userData.dad ? 'dad' : null);
}
/** A turn of the stage from which this thing can be seen. */
export function yawFor(id) { const was = V.yaw; let best = 0, n = -1; for (const y of [0, -.3, .3, -.6, .6, -.9, .9]) { V.yaw = y; place(); const s = visibleNow().includes(id) ? 2 - Math.abs(y - was) + Math.min(26, broad(id)) / 8 : -1; if (s > n) { n = s; best = y; } } V.yaw = was; place(); return best; }

// ---- the loop: draws only when something moved
export const STAT = { paintMs: 0, frames: [], ratio: () => ratio, info: () => gl_.info.render,
  /** For the checks: ms to draw one frame to the last pixel, n frames through the whole turn. */
  bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); out.push(performance.now() - t); } V.yaw = was; place(); dirtyView = true; return out.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, viewT = 0, slow = 0; export const whenTurned = (fn) => { onView = fn; };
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
export function hand(node, { onTouch, onTurn }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; onTurn(); } if (!d.far) return; V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup') onTouch(d.x, d.y, e); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}

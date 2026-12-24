// Her home: the room, the things in it, the people, what each stop does, the turn of the stage, and what a touch lands on. Knows nothing about words.
// Copied from room3d/room.js (the approved look) and changed: another room, people who move and hold things, a view that goes to where something is happening.
import { THREE, Build, Fr, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { addPeople, BOARDS } from './people.js';
import { reducedMotion } from '../engine/engine.js';
const X = 1.9, Z = 1.9, H = 2.25, LIMIT = 1.08; // half width, half depth, wall height (m); how far it turns, radians either side
const t0 = performance.now(); addPeople(); const canvas = document.getElementById('c'), sheet = paintSheet(), tex = texture(sheet.canvas);
const one = material(tex, false), two = material(tex, true);
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear'; // colours go to the screen exactly as mixed
const SKY = '#e6dcc6'; gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .8, 60);
const wallC = lt(T.blue, .72), wallB = lt(T.red, .7), wood = mix(T.earth, T.yellow, .3), white = lt(T.grey, .75);

// ---- what never moves: one mesh
function shell() {
  const b = new Build(); box(b, -X - .06, X + .06, -.16, -.004, -Z, Z + .06, mix(T.earth, T.black, .25), { line: .03 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = X / 2; gd(b, 'floor', -X + s * (i + .5), -Z + s * (j + .5), s, s, '#ffffff', 0); }
  const B = face(b, -X, 0, -Z, 'z'), L = face(b, -X, 0, Z, 'l'), R_ = face(b, X, 0, -Z, 'r');
  B.wall(0, 0, 2 * X, H, wallC); L.wall(0, 0, 2 * Z, H, wallB); R_.wall(0, 0, 2 * Z, H, wallB);
  for (const [f, w] of [[B, 2 * X], [L, 2 * Z], [R_, 2 * Z]]) { f.put('solid', 0, 0, w, .12, { tint: T.white, d: .012 }); f.ln(0, .12, w, .12, .018); f.ln(0, 0, w, 0, .025); f.ln(0, H, w, H, .05); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .025); }
  // the window, wide, over the lagoon
  B.put('lagoon', .34, .9, 1.4, 1.1, { t: 0, d: .01 }); B.frame(.34, .9, 1.4, 1.1, .04, T.black, .02); B.put('solid', .24, .82, 1.6, .07, { tint: T.white, d: .05 }); B.ln(.24, .82, 1.84, .82, .02, T.black, .06);
  B.ln(.06, 2.1, 2.02, 2.1, .045, mix(T.earth, T.black, .4), .16); B.put('curtain', .06, .62, .34, 1.48, { t: 0, d: .14 }); B.put('curtain', 1.68, .62, .34, 1.48, { t: 0, d: .14, fx: 1 });
  // kitchen: worktop, cooker, painted tiles, fridge
  const c = box(b, 1.3, X, 0, .85, -Z, .1, white, { top: mix(T.grey, T.black, .28) }), r = c.r; for (const u of [.06, .47, 1.5]) { r.put('solid', u, .1, .37, .66, { tint: T.green, d: .012 }); r.frame(u, .1, .37, .66, .016); r.ln(u + .3, .5, u + .3, .64, .03, T.white, .03); }
  r.put('oven', .9, .04, .58, .78, { d: .014 }); gd(b, 'hob', 1.6, -.71, .52, .56, '#ffffff', .862);
  R_.put('solid', 0, .86, 2, .58, { tint: T.white, d: .008 }); for (let i = 0; i < 4; i++) R_.put('tiles', i * .5, .87, .5, .56, { d: .014 }); R_.ln(0, 1.44, 2, 1.44, .02, T.black, .02); R_.ln(2, .86, 2, 1.44, .02, T.black, .02);
  const fr = box(b, .78, 1.27, 0, 1.6, -Z, -1.4, white); fr.z.ln(0, 1.02, .49, 1.02, .022); fr.z.ln(.08, .7, .08, .95, .035, T.black, .02); fr.z.ln(.08, 1.09, .08, 1.3, .035, T.black, .02);
  const st = box(b, .22, .56, 0, .3, -1.6, -.5, wood, { cell: 'plank' }); for (const u of [.1, .6]) st.r.frame(u, .06, .4, .18, .014); // under the television
  gd(b, 'solid', 1.42, 1.32, .66, .5, dk(T.blue, .1), .006); // the mat
  const sh = mix('#d9c7a4', T.black, .42); for (const [x, z, w, d] of [[-1.62, -1.62, .5, .22], [-1.5, 1.22, .8, .4], [-1, -.74, 1.25, 1.1]]) gd(b, 'blot', x + .05, z, w, d, sh, .012);
  // the doorway: what is outside
  R_.put('yard', 2.2, .02, .86, 1.86, { t: 0, d: .01 }); for (const f of [[2.14, 0, .07, 1.94], [3.05, 0, .07, 1.94], [2.14, 1.88, .98, .08]]) { R_.put('solid', ...f, { tint: T.white, d: .035 }); R_.frame(...f, .014, T.black, .04); }
  return b.mesh(one);
}
const room = shell(); scene.add(room);
const sky = (() => { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 46; i++) f.put('dry', rg(-2, 24), rg(0, 20), rg(5, 9), rg(.5, 1.3), { t: 0, tint: i % 3 ? mix(SKY, T.white, rg(.1, .5)) : mix(SKY, T.yellow, rg(.04, .12)), d: i * .002 }); const m = b.mesh(two); m.raycast = () => {}; m.renderOrder = -1; scene.add(m); return m; })();

// ---- the things: each is a group whose origin is its foot
const things = [], turners = [], byId = {};
function thing(id, at, w, h, meshes, o = {}) { const g = new THREE.Group(); g.position.set(...at); g.add(...meshes); scene.add(g); const t = { id, g, home: at, w, h, d: o.d ?? 0, cy: o.cy ?? h / 2, oz: o.oz ?? 0, ...o }; for (const m of meshes) m.userData.thing = t; if (o.flat) turners.push(g); if (!o.quiet) things.push(t); byId[id] = t; return t; }
const B0 = (fn, mat = one) => { const b = new Build(); fn(b); return b.mesh(mat); };
{ const g = new THREE.Group(); g.position.set(-1.64, 0, -1.66); g.add(board('plant', .44, two)); scene.add(g); turners.push(g); }
const chairC = mix(T.red, T.yellow, .3);
thing('aga', [-1.1, 0, -.74], .8, .92, [B0((b) => { box(b, -.4, -.2, 0, .92, -.4, .4, chairC); box(b, -.2, .36, .1, .4, -.26, .26, lt(chairC, .16)); box(b, -.2, .38, 0, .58, -.4, -.25, chairC); box(b, -.2, .38, 0, .58, .25, .4, chairC); face(b, -.19, .42, .24, 'l').put('cushion', .02, 0, .44, .4, { d: .03 }); })], { d: .7 });
thing('tabili', [-.32, 0, .5], 1, .46, [B0((b) => { for (const x of [-.44, .37]) for (const z of [-.26, .19]) box(b, x, x + .07, 0, .4, z, z + .07, dk(wood, .25), { line: .012 }); box(b, -.5, .5, .39, .46, -.31, .31, wood, { cell: 'plank', top: lt(wood, .12), topCell: 'plank' }); })], { d: .6 });
thing('rug', [-.3, .006, .55], 2, .02, [B0((b) => gd(b, 'rug', 0, 0, 2, 1.4, '#ffffff', 0))], { d: 1.4, cy: .01 });
const tvOn = B0((b) => face(b, -.05, .015, -.485, 'r').put('tvon', 0, 0, .97, .57, { t: 0, d: .01 })); tvOn.visible = false;
thing('tv', [.4, .3, -1.04], 1, .6, [B0((b) => { const f = box(b, -.04, .04, 0, .6, -.5, .5, T.black, { line: .012 }); f.r.put('tvoff', .015, .015, .97, .57, { t: 0, d: .006 }); }), tvOn], { d: 1, w: .1 });
thing('picture', [-X + .01, 1.2, -.42], .06, .56, [B0((b) => { const f = face(b, 0, 0, .55, 'l'); f.put('photo', .02, 0, .68, .54, { t: .04, d: .03 }); f.put('photo2', .76, .1, .34, .42, { t: .04, d: .03 }); })], { d: 1.1 });
const paneL = board('pane', .7, two), paneR = board('pane', .7, two); for (const [p, s] of [[paneL, 1], [paneR, -1]]) { p.geometry.translate(s * .35, 0, 0); p.scale.y = 1.1 / (.7 * 200 / 110); p.position.set(-s * .7, 0, 0); }
thing('window', [-X + 1.04, .9, -Z + .05], 1.4, 1.1, [paneL, paneR]);
const leaf = B0((b) => face(b, 0, 0, 0, 'r').put('door', 0, 0, .86, 1.86, { t: 0, d: 0 })), leafB = B0((b) => face(b, .01, 0, .86, 'l').put('door', 0, 0, .86, 1.86, { t: .1, d: 0, fx: 1 })); leafB.visible = false;
thing('door', [X - .03, .02, .3], .06, 1.86, [leaf, leafB], { d: .86, oz: .43 });
thing('shoes', [1.42, .01, 1.36], .5, .26, [board('shoes', .5, two)], { flat: 1 });
const lid = board('lid', .46, two); thing('pot', [1.58, .865, -.72], .48, .36, [board('pot', .48, two), lid], { flat: 1 }); lid.position.set(.05, 0, .42);
thing('water', [1.58, .855, -1.55], .4, .35, [board('jug', .4, two)], { flat: 1 });
thing('rice', [1.6, .855, -1.18], .34, .22, [board('rice', .34, two)], { flat: 1 });
thing('cup', [1.52, .855, .02], .19, .18, [board('cup', .19, two)], { flat: 1 });
thing('plate', [1.6, .855, -.27], .36, .18, [board('plate', .36, two)], { flat: 1 });
const meal = board('meal', .4, two), emptied = board('empty', .4, two), steam = board('steam', .2, two); emptied.visible = false; steam.position.set(0, .19, -.01); steam.raycast = () => {};
thing('food', [-.58, .465, .42], .4, .23, [meal, emptied, steam], { flat: 1 });
thing('radio', [.02, .465, .34], .36, .25, [board('radio', .36, two)], { flat: 1 });
thing('key', [.0, .465, .68], .22, .1, [board('key', .22, two)], { flat: 1 });
thing('broom', [-1.66, 0, 1.12], .34, .87, [board('broom', .34, two)], { flat: 1, quiet: 1 });
thing('pan', [-1.32, 0, 1.22], .4, .35, [board('pan', .4, two)], { flat: 1 });
thing('phone', [0, -9, 0], .1, .17, [board('phone', .1, two)], { flat: 1, quiet: 1 });
thing('book', [-.42, .465, .7], .24, .04, [B0((b) => box(b, -.13, .13, 0, .035, -.09, .09, T.white, { line: .01, top: T.green }))], { quiet: 1, d: .18 });
const unseen = material(tex, true); unseen.visible = false; // an open window or door is still the window or the door to a finger
for (const [t, f] of [[byId.window, (b) => face(b, -.7, 0, 0, 'z').put('solid', 0, 0, 1.4, 1.1, { d: 0 })], [byId.door, (b) => face(b, .005, 0, 0, 'r').put('solid', 0, 0, .86, 1.86, { d: 0 })]]) { const m = B0(f, unseen); m.userData.thing = t; t.g.add(m); }

// ---- the people: one group each, one board to a pose
const folk = {};
for (const who of ['ma', 'dad', 'pa', 'guest', 'kid']) {
  const g = new THREE.Group(), set = {}; for (const id of Object.keys(BOARDS)) if (id.startsWith(who + '_')) { const k = BOARDS[id], m = board(id, k.w, two); m.position.set(k.ax, k.ay, 0); m.visible = false; m.userData.who = who; set[id] = m; g.add(m); }
  scene.add(g); turners.push(g); g.visible = false; folk[who] = { who, g, set, pose: 'stand', way: 'l', oh: false, now: null };
}
const ma = folk.ma;
function dress(f) { const id = [`${f.who}_${f.pose}_${f.way}${f.oh ? '_oh' : ''}`, `${f.who}_${f.pose}_${f.way}`, `${f.who}_${f.pose}_l`, `${f.who}_${f.pose}_r`].find((k) => f.set[k]); if (f.now === id) return; if (f.now) f.set[f.now].visible = false; f.set[id].visible = true; f.now = id; dirtyView = true; }
function be(who, pose, way) { const f = folk[who]; f.pose = pose; if (way) f.way = way; f.oh = false; f.g.visible = true; dress(f); if (byWho[who]) f.t = byWho[who]; }
const byWho = {};
/** The father is on the phone in one tour: he can be touched like a thing. */
byWho.dad = { id: 'dad', g: folk.dad.g, home: [0, 0, 0], w: .5, h: 1.6, d: 0, cy: .8, oz: 0, flat: 1, hidden: true }; for (const m of folk.dad.g.children) m.userData.thing = byWho.dad; byId.dad = byWho.dad; things.push(byWho.dad);
const solids = [room, ...Object.values(folk).flatMap((f) => f.g.children), ...Object.values(byId).filter((t) => t.id !== 'dad').flatMap((t) => t.g.children)];

// ---- one clock for everything that moves. A new stop starts a new epoch: whatever the old one was still waiting for never comes, so it stops where it was
const jobs = new Set(); let dirtyView = true, epoch = 0; const never = new Promise(() => {});
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
function run(ms, fn, ease = 'lin', key = null) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } const j = { t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res }; jobs.add(j); }); }
export const wait = (ms) => new Promise((r) => setTimeout(r, ms)); // real time: the tour must go on when frames are slow
const pause = (ms) => { const e = epoch; return wait(ms).then(() => (e === epoch ? undefined : never)); };
/** Ends at once what is moving under this key, so that a height read next is one the thing rests at, not one it had in the air. */
const settled = (key) => { for (const j of jobs) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } };
export const hop = (id, big = 1) => { settled('pose' + id); const t = byId[id], y = t.g.position.y; return run(520, (k) => { const u = Math.min(1, k / .72), a = Math.sin(u * Math.PI), land = k > .72 ? Math.sin((k - .72) / .28 * Math.PI) : 0; t.g.position.y = k >= 1 ? y : y + a * .16 * big; t.g.scale.set(1 + land * .1 - a * .04, 1 - land * .14 + a * .07, 1 + land * .1); if (k >= 1) t.g.scale.set(1, 1, 1); }, 'lin', 'pose' + id); };

// ---- what the room can be put into, each a number from 0 (as it stands at first) to 1
const S = { window: 0, door: 0, lid: 0, steam: 0 }, SET = {
  window: (v) => { paneL.rotation.y = -1.95 * v; paneR.rotation.y = 1.95 * v; }, door: (v) => { leaf.rotation.y = leafB.rotation.y = -1.25 * v; leafB.visible = v > .04; },
  lid: (v) => lid.position.set(.05 * (1 - v), .27 * v + Math.sin(v * Math.PI) * .22, .42 - .41 * v), steam: (v) => steam.scale.set(1, Math.max(.01, 1 - v), 1),
};
const to = (k, v, ms = 450) => { const a = S[k]; return run(ms, (u) => { S[k] = a + (v - a) * u; SET[k](S[k]); }, 'io', 'set' + k); };
const move = (id, at, ms = 500, arc = 0) => { const p = byId[id].g.position, a = [p.x, p.y, p.z]; return run(ms, (u) => p.set(a[0] + (at[0] - a[0]) * u, a[1] + (at[1] - a[1]) * u + Math.sin(u * Math.PI) * arc, a[2] + (at[2] - a[2]) * u), 'io', 'pose' + id); };
let held = []; // [thing, who]
const handOf = (who, dy = 0) => { const f = folk[who], h = BOARDS[f.now].hand, a = f.g.rotation.y, p = f.g.position; return [p.x + Math.cos(a) * h[0] + Math.sin(a) * .06, p.y + h[1] + dy, p.z - Math.sin(a) * h[0] + Math.cos(a) * .06]; };
async function take(id, who = 'ma', ms = 420, dy = -.02) { await move(id, handOf(who, dy), ms, .12); held.push([id, who, dy]); }
const drop = (id) => { held = held.filter((h) => h[0] !== id); };
/** A new stop begins: nothing of the last one goes on, and everything goes back to where it belongs. */
export function tidy(ms = 420) {
  epoch++; for (const j of [...jobs]) { jobs.delete(j); if (j.key === 'yaw') continue; } held = []; tvOn.visible = false; emptied.visible = false; meal.visible = steam.visible = true; ma.oh = false; ma.g.rotation.z = 0; ma.g.position.y = 0;
  for (const w of ['dad', 'pa', 'guest', 'kid']) folk[w].g.visible = false; byId.phone.g.position.y = -9; byWho.dad.hidden = true;
  for (const t of Object.values(byId)) { if (t.id === 'dad' || t.id === 'phone') continue; t.g.scale.set(1, 1, 1); t.g.rotation.z = 0; const p = t.g.position; if (Math.hypot(p.x - t.home[0], p.y - t.home[1], p.z - t.home[2]) > .01) move(t.id, t.home, ms); else p.set(...t.home); }
  for (const k of Object.keys(S)) if (S[k]) to(k, 0, ms); dress(ma); dirtyView = true;
}

// ---- where she stands for each thing, and which way she looks from there
const AT = { aga: [-.52, -.62, 'l'], tabili: [-.32, .02, 'r'], key: [.42, .6, 'l'], picture: [-.98, -.12, 'l'], tv: [-.46, -1.02, 'r'], radio: [.42, .36, 'l'], window: [-.22, -1.5, 'l'], door: [.74, .84, 'r'], shoes: [.86, 1.02, 'r'], cup: [.98, -.02, 'r'], plate: [.98, -.26, 'r'], pan: [-.98, .98, 'l'],
  water: [1, -1.25, 'r'], pot: [.98, -.78, 'r'], rice: [.98, -1.16, 'r'], food: [-1.06, .36, 'r'], rug: [.62, .66, 'l'], dad: [.0, -.08, 'r'], home: [.1, -.08, 'l'] };
/** The view for each thing: how the stage is turned, and what is in the middle of it. */
const SEE = { aga: [.42, -.85, -.6], tabili: [-.1, -.3, .3], key: [-.2, .1, .5], picture: [.62, -1.35, -.35], tv: [-.66, 0, -.95], radio: [-.12, .2, .3], window: [.12, -.7, -1.4], door: [-.62, 1.45, .6], shoes: [-.4, 1.15, 1], cup: [-.52, 1.3, -.1], plate: [-.52, 1.3, -.2], pan: [.3, -1.2, 1],
  water: [-.5, 1.3, -1.3], pot: [-.52, 1.3, -.75], rice: [-.5, 1.3, -1.15], food: [.05, -.75, .4], rug: [-.12, -.2, .2], dad: [-.45, .5, .0], home: [-.3, 0, 0] };
const LANE = -.1; // the clear way between the chair, the television, the table and the kitchen
/** She goes to a thing: into the clear way, along it, and out. */
export async function go(id, ms = 1000) {
  const [x, z, way] = AT[id], p = ma.g.position, far = Math.hypot(x - p.x, z - p.z), e = epoch; if (far > .05) {
    const pts = [[p.x, p.z], ...(far > .75 ? [[p.x, LANE], [x, LANE]] : []), [x, z]], L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), sum = L.reduce((a, b) => a + b, 0); be('ma', 'stand', x < p.x ? 'l' : 'r');
    const T_ = Math.min(ms * 1.5, Math.max(ms * .5, sum * ms * .62)), steps = Math.max(2, Math.round(T_ / 260));
    await run(T_, (u) => { let s = u * sum, i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++]; const k = L[i] ? Math.min(1, s / L[i]) : 1, a = pts[i], b = pts[i + 1]; p.set(a[0] + (b[0] - a[0]) * k, Math.abs(Math.sin(u * Math.PI * steps)) * .035, a[1] + (b[1] - a[1]) * k); ma.g.rotation.z = u >= 1 ? 0 : Math.sin(u * Math.PI * steps) * .035; }, 'lin', 'walk');
    if (e !== epoch) return never; } p.y = 0; be('ma', 'stand', way);
}
/** She points at something, on whichever side of her it is from here. */
export function point(id) { const a = V.yaw * .85, t = byId[id].g.position, p = ma.g.position, s = (t.x - p.x) * Math.cos(a) - (t.z + byId[id].oz - p.z) * Math.sin(a); be('ma', 'point', s < 0 ? 'l' : 'r'); }
export const facing = () => ma.way;
export const settle = (id) => { if (ma.pose !== 'sit') { be('ma', 'stand', id ? AT[id][2] : undefined); } };
/** The one speaking: rocks in small steps, ten a second, and the mouth opens and shuts. */
export function talk(ms) { return run(ms, (k) => { const s = Math.floor(k * ms / 110); ma.g.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * .018; ma.oh = k < 1 && s % 3 !== 2; dress(ma); }, 'lin', 'talk'); }
export const hush = () => run(1, () => { ma.oh = false; dress(ma); }, 'lin', 'talk');

// ---- what is done at each stop, while its sentence is heard (ms: how long the sentence is)
async function sit(who, pose = 'sit') { const f = folk[who]; await run(380, (k) => { f.g.position.y = Math.sin(k * Math.PI) * .05; }, 'lin', 'walk'); f.g.position.set(-.93, .06, -.7); be(who, pose, 'r'); }
const enter = (who, at, pose, way) => { be(who, pose, way); folk[who].g.position.set(...at); };
const ACT = {
  sit: () => sit('ma'),
  book: async () => { be('ma', 'hold', 'r'); byId.book.g.position.set(...handOf('ma')); await pause(500); await move('book', [-.18, .465, .5], 520, .08); be('ma', 'point', 'r'); },
  key: async () => { be('ma', 'hold', 'l'); await take('key', 'ma', 380); await pause(520); drop('key'); await move('key', byId.key.home, 520, .08); be('ma', 'point', 'l'); },
  picture: async () => { point('picture'); const t = byId.picture; await run(520, (v) => { t.g.position.x = t.home[0] + .32 * v; t.g.scale.setScalar(1 + .22 * v); }, 'io'); },
  tv: async () => { point('tv'); tvOn.visible = true; dirtyView = true; },
  watch: async () => { enter('pa', [-.93, .06, -.7], 'sit', 'r'); enter('kid', [-.62, .02, -.2], 'floor', 'l'); tvOn.visible = true; point('tv'); },
  radio: async () => { point('radio'); const t = byId.radio; await run(1500, (k) => { const s = Math.floor(k * 15); t.g.rotation.z = k >= 1 ? 0 : (s % 2 ? .035 : -.035); }); },
  window: async () => { be('ma', 'point', 'l'); await pause(500); await to('window', 1); }, door: async () => { be('ma', 'point', 'r'); await pause(500); await to('door', 1); },
  shut: async () => { await to('door', 1, 1); be('ma', 'point', 'r'); await pause(350); await to('door', 0, 420); hop('door', .12); },
  cup: async () => { be('ma', 'hold', 'r'); await take('cup'); await pause(260); drop('cup'); await move('cup', [1.52, .855, -.02], 480, .06); be('ma', 'point', 'r'); },
  pan: async () => { be('ma', 'hold', 'l'); await take('pan'); await pause(360); drop('pan'); await move('pan', [-1.36, 0, 1.2], 520, .05); be('ma', 'point', 'l'); },
  drink: async () => { be('ma', 'hold', 'r'); byId.cup.g.position.set(1.32, .855, -1.36); await take('cup', 'ma', 380); await pause(420); be('ma', 'sip', 'r'); held[0][2] = -.09; dirtyView = true; await pause(1500); be('ma', 'hold', 'r'); },
  pot: async () => { be('ma', 'point', 'r'); await pause(900); await to('lid', 1); }, rice: async () => { be('ma', 'hold', 'r'); await take('rice'); },
  food: async () => { be('ma', 'hold', 'r'); await take('food'); }, eaten: async () => { meal.visible = steam.visible = false; emptied.visible = true; dirtyView = true; },
  visitor: async () => { enter('guest', [1.5, 0, .74], 'stand', 'l'); to('door', 1, 1); const p = folk.guest.g.position, a = [[1.5, .74], [.75, LANE], [-.62, LANE]], n = 1300; settle('rug'); await run(n, (u) => { const i = u < .4 ? 0 : 1, k = i ? (u - .4) / .6 : u / .4; p.set(a[i][0] + (a[i + 1][0] - a[i][0]) * k, Math.abs(Math.sin(u * Math.PI * 6)) * .035, a[i][1] + (a[i + 1][1] - a[i][1]) * k); }); to('door', 0, 600); await sit('guest'); },
  kidSit: async () => { enter('kid', [-1.0, 0, .12], 'stand', 'r'); await pause(650); be('kid', 'floor', 'l'); }, askSit: async () => { enter('kid', [-1.0, 0, .12], 'floor', 'l'); enter('pa', [-.72, 0, -.35], 'stand', 'l'); await pause(900); await sit('pa'); },
  shoes: async () => { drop('shoes'); enter('kid', [1.42, 0, 1.2], 'carry', 'l'); const p = folk.kid.g.position; be('ma', 'point', 'r'); await take('shoes', 'kid', 300, -.06); await run(900, (u) => p.set(1.42 - .2 * u, Math.abs(Math.sin(u * Math.PI * 3)) * .03, 1.2 - .02 * u)); be('ma', 'hold', 'r'); },
  phone: async () => { byWho.dad.hidden = false; point('dad'); }, sleep: async () => { enter('kid', [-.5, .02, 1.12], 'sleep', 'l'); be('ma', 'point', 'l'); },
};
/** Some stops need somebody in the room before she speaks. */
const READY = { phone: () => { enter('dad', [.78, 0, .02], 'phone', 'l'); byWho.dad.hidden = false; held.push(['phone', 'dad', -.02]); }, sleep: () => enter('kid', [-.5, .02, 1.12], 'sleep', 'l'), askSit: () => enter('kid', [-1.0, 0, .12], 'stand', 'r') };
export const ready = (act) => READY[act]?.();
export const act = (name) => ACT[name]?.();
/** What a thing does when the visitor touches it. */
export async function touchPlay(id) { hop(id, .6); const e = epoch, keep = (k) => S[k] > .5; if (['window', 'door'].includes(id) && !keep(id)) { await to(id, 1); await pause(1200); if (e === epoch) to(id, 0); } else if (id === 'pot' && !keep('lid')) { await to('lid', 1); await pause(1200); to('lid', 0); } else if (id === 'tv' && !tvOn.visible) { tvOn.visible = true; await pause(1800); tvOn.visible = false; dirtyView = true; } }
export const hopWho = (who) => { settled('hop' + who); const p = folk[who].g.position, y = p.y; return run(420, (k) => { p.y = y + Math.sin(k * Math.PI) * .08; if (k >= 1) p.y = y; }, 'lin', 'hop' + who); };

// ---- turning the stage, and going closer
const V = { yaw: -.42, to: -.42, v: 0, drag: null }, F = { x: 0, z: 0, near: 0, tx: 0, tz: 0, tn: 0 };
export const view = { get yaw() { return V.yaw; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) { V.yaw = V.to; dirtyView = true; } }, LIMIT, get close() { return F.tn; } };
/** The view goes to a thing by itself; whole() steps back to see the room. */
export function follow(id) { const [y, x, z] = SEE[id]; view.turnTo(y); F.tx = x; F.tz = z; F.tn = 1; dirtyView = true; }
export function whole(y) { F.tx = F.tz = F.tn = 0; if (y !== undefined) view.turnTo(y); dirtyView = true; }
/** A turn of the whole room from which a thing's front can be seen. */
export const yawTo = (id) => SEE[id][0] * .6;
let dist = 10, pitch = .5, aim = .8, ratio = +new URLSearchParams(location.search).get('px') || Math.min(2, devicePixelRatio || 1), tall = true, foot = 0, head = 0;
/** How much of the screen, px, the words and buttons take at the bottom and top: the stage stands in the middle of what is left. */
export function margins(top, bottom) { if (top === head && bottom === foot) return; head = top; foot = bottom; resize(); }
const VH = () => Math.max(120, innerHeight - foot); // the canvas ends where the words begin: nothing is drawn under them
function resize() {
  const w = innerWidth, h = VH(); canvas.style.height = h + 'px'; tall = innerHeight > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 40 : 30; cam.setViewOffset(w, h, 0, -head / 2, w, h); cam.updateProjectionMatrix();
  const half = Math.tan(cam.fov * Math.PI / 360), free = Math.max(.4, (h - head) / h); pitch = tall ? .52 : .4; dist = Math.max(4.5 / 2 / (half * cam.aspect), 3.7 / 2 / half / free); aim = .8; dirtyView = true;
}
function place() {
  const y = V.yaw, half = Math.tan(cam.fov * Math.PI / 360), free = Math.max(.4, (VH() - head) / VH()), near = Math.max(2.45 / 2 / (half * cam.aspect), 2.25 / 2 / half / free), d = (dist + (Math.min(near, dist) - dist) * F.near) * (1 + .15 * Math.abs(Math.sin(2 * y)) * (1 - F.near)), cx = F.x * F.near, cz = F.z * F.near;
  cam.position.set(cx + Math.sin(y) * Math.cos(pitch) * d, aim + Math.sin(pitch) * d, cz + Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(cx, aim, cz); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; for (const [id, who, dy] of held) byId[id].g.position.set(...handOf(who, dy)); sky.rotation.y = y; sky.position.set(-Math.sin(y) * 12, 0, -Math.cos(y) * 12);
}

// ---- what can be seen from here, and where it is on the screen
const ray = new THREE.Raycaster(), P0 = new THREE.Vector3(), P2 = new THREE.Vector2(), shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const point3 = (t, u, v) => { const c = Math.cos(V.yaw * .85), s = Math.sin(V.yaw * .85), p = t.g.position; return t.flat ? P0.set(p.x + u * t.w / 2 * c, p.y + t.cy + v * t.h / 2, p.z - u * t.w / 2 * s) : t.d > t.w ? P0.set(p.x, p.y + t.cy + v * t.h / 2, p.z + t.oz + u * t.d / 2) : t.id === 'rug' ? P0.set(p.x + u * t.w / 2, p.y, p.z + v * t.d / 2) : P0.set(p.x + u * t.w / 2, p.y + t.cy + v * t.h / 2, p.z); };
function first(ndc) { ray.setFromCamera(ndc, cam); return ray.intersectObjects(solids, false).find((h) => shown(h.object))?.object ?? null; }
const project = () => { P0.project(cam); return P2.set(P0.x, P0.y); }, SAMPLE = [[0, 0], [-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5], [0, .85], [0, -.85]];
export function visibleNow() { scene.updateMatrixWorld(); return things.filter((t) => !t.hidden && SAMPLE.some(([u, v]) => { point3(t, u, v); return first(project())?.userData.thing === t; }) && Math.min(rectOf(t.id).w, rectOf(t.id).h) >= 8).map((t) => t.id); }
export function rectOf(id) { const t = byId[id]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { point3(t, u, v); project(); const x = (P2.x + 1) / 2 * innerWidth, y = (1 - P2.y) / 2 * VH(); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; }
/** What is under a touch: a thing, 'ma', or the nearest small thing in view within a finger's width. */
export function pick(x, y, seen) {
  scene.updateMatrixWorld(); const o = first(P2.set(x / innerWidth * 2 - 1, 1 - y / VH() * 2)), hit = o?.userData.thing; if (hit && !byId[hit.id].quiet && !['tabili', 'aga', 'rug'].includes(hit.id)) return hit.id;
  let best = null, bd = hit ? 7 : 26; for (const id of seen) { const t = byId[id]; if (Math.max(t.w, t.d) > .75) continue; const r = rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd) { bd = d; best = id; } }
  return best ?? (hit && !byId[hit.id].quiet ? hit.id : null) ?? (o?.userData.who === 'ma' ? 'ma' : null);
}
/** The top of her head on the screen, px. */
export function headAt() { const k = BOARDS[ma.now], p = P0.set(ma.g.position.x, ma.g.position.y + k.h + k.ay, ma.g.position.z).project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * VH() }; }
/** A small picture of each thing by itself, for the strip of stops. */
export function pictures(px = 88) {
  const c2 = new THREE.PerspectiveCamera(24, 1, .1, 30), out = {}, vis = scene.children.map((o) => o.visible), v = new THREE.Vector3(), mid = new THREE.Vector3(); place(); gl_.setPixelRatio(1); gl_.setSize(px, px, false); gl_.setClearColor(new THREE.Color().setRGB(...hex('#fbf6e8').map((q) => q / 255)), 1);
  for (const id of [...things.map((t) => t.id), 'ma', 'kid']) {
    const g = folk[id]?.g ?? byId[id].g, f = folk[id]; if (f && !f.now) { f.pose = id === 'kid' ? 'sleep' : id === 'dad' ? 'phone' : 'stand'; dress(f); } for (const o of scene.children) o.visible = o === g; const y = ['tv', 'door'].includes(id) ? -1 : ['aga', 'picture'].includes(id) ? .9 : 0, was = g.rotation.y; if (turners.includes(g)) g.rotation.y = 0;
    scene.updateMatrixWorld(); const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const m of g.children) if (m.visible && m.material !== unseen) { const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); [v.x, v.y, v.z].forEach((c, k) => { lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c); }); } } mid.set(...lo.map((c, k) => (c + hi[k]) / 2)); const r = Math.max(...lo.map((c, k) => hi[k] - c)) * .62, d = r / Math.tan(12 * Math.PI / 180), p = turners.includes(g) ? 0 : id === 'rug' || id === 'tabili' ? .9 : .25;
    c2.position.set(mid.x + Math.sin(y) * Math.cos(p) * d, mid.y + Math.sin(p) * d, mid.z + Math.cos(y) * Math.cos(p) * d); c2.lookAt(mid); gl_.render(scene, c2);
    const cv = document.createElement('canvas'); cv.width = cv.height = px; cv.getContext('2d').drawImage(canvas, 0, 0); out[id] = cv; g.rotation.y = was; if (f && id !== 'ma') { f.set[f.now].visible = false; f.now = null; }
  }
  gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((q) => q / 255)), 1); scene.children.forEach((o, i) => { o.visible = vis[i]; }); resize(); return out;
}

// ---- the loop: draws only when something moved
export const STAT = { paintMs: 0, frames: [], ratio: () => ratio, info: () => gl_.info.render, k: () => sheet.k,
  bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); out.push(performance.now() - t); } V.yaw = was; place(); dirtyView = true; return out.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, slow = 0; export const whenTurned = (fn) => { onView = fn; };
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(140, gap); last = t; const c0 = performance.now(), calm = reducedMotion();
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 300)); dirtyView = true; }
  const s = calm ? 1 : Math.min(1, dt / 320); for (const [a, b] of [['x', 'tx'], ['z', 'tz'], ['near', 'tn']]) { const d = F[b] - F[a]; if (Math.abs(d) > .0008) { F[a] += d * s; dirtyView = true; } }
  const live = jobs.size > 0; for (const j of [...jobs]) { if (!jobs.has(j)) continue; j.t += dt; const k = Math.min(1, j.t / j.ms); if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); }
  if (!dirtyView && !live) { slow = 0; return; }
  const turned = dirtyView; dirtyView = false; place(); gl_.render(scene, cam); onView(turned);
  STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift();
  slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); } // a slow phone gets fewer pixels, not fewer frames
}
be('ma', 'stand', 'l'); ma.g.position.set(AT.home[0], 0, AT.home[1]); addEventListener('resize', resize); resize(); place(); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);

// ---- the hand: a drag turns the stage, a touch that does not travel is a touch on a thing
export function hand(node, { onTouch, onTurn }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; onTurn(); } if (!d.far) return; V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0; if (d.far) onTurn(); else if (e.type === 'pointerup') onTouch(d.x, d.y, e); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}

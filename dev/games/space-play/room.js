// The diorama: a child's room and a bit of yard, the people and things in it, the turn of the stage, and what a finger lands on or drags.
// Look, brush and boards from room3d/room.js. Knows nothing about words; play.js decides what happens.
import { THREE, Build, Fr, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { reducedMotion } from '../engine/engine.js';
const X0 = -2.2, X1 = 2.3, DX = .7, Z0 = -1.6, Z1 = 1.7, H = 2.35, LIMIT = 1.0, TT = .5, BT = .46; // room, yard, depth, wall height (m); table top; bed top
const canvas = document.getElementById('c'), t0 = performance.now(), sheet = paintSheet(), tex = texture(sheet.canvas), one = material(tex, false), two = material(tex, true);
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); gl_.outputColorSpace = 'srgb-linear';
const SKY = '#cfdcd6'; gl_.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1.5, 60), wood = mix(T.earth, T.yellow, .2), wallA = lt(T.blue, .66), wallB = mix(lt(T.yellow, .62), T.white, .2);

function shell() {
  const b = new Build(); box(b, X0 - .06, X1 + .06, -.16, -.004, Z0 - .28, Z1 + .06, mix(T.earth, T.black, .25), { line: .03 });
  const W = DX - X0, D = Z1 - Z0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) gd(b, 'floor', X0 + W / 4 * (i + .5), Z0 + D / 4 * (j + .5), W / 4, D / 4, '#ffffff', 0);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) gd(b, 'grass', DX + .8 * (i + .5), Z0 + D / 4 * (j + .5), .8, D / 4, '#ffffff', 0); gl(b, DX, Z0, DX, Z1, .05, T.black, 'line', .008);
  const B = face(b, X0, 0, Z0, 'z'), L = face(b, X0, 0, Z1, 'l'); B.wall(0, 0, W, H, wallA); L.wall(0, 0, D, H, wallB);
  for (const [f, w] of [[B, W], [L, D]]) { f.put('solid', 0, 0, w, .11, { tint: T.white, d: .012 }); f.ln(0, .11, w, .11, .018); f.ln(0, 0, w, 0, .025); f.ln(0, H, w, H, .05); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .025); }
  // the window over the bed looks on to the new flats
  B.put('street', .22, 1, .86, .86, { t: 0, d: .01 }); B.frame(.22, 1, .86, .86, .04, T.black, .02); B.put('solid', .16, .93, .98, .07, { tint: T.white, d: .05 }); B.ln(.16, .93, 1.14, .93, .02, T.black, .06); B.ln(.02, 1.96, 1.3, 1.96, .04, mix(T.earth, T.black, .4), .16);
  // the doorway
  const du = 2.05, dw = .72; B.put('yard', du, .02, dw, 1.7, { t: 0, d: .01 }); for (const f of [[du - .06, 0, .07, 1.78], [du + dw, 0, .07, 1.78], [du - .06, 1.72, dw + .13, .08]]) { B.put('solid', ...f, { tint: T.white, d: .035 }); B.frame(...f, .014, T.black, .04); }
  // a bit of wall between room and yard, the garden wall with the street over it, the washing line's posts
  box(b, DX - .05, DX + .05, 0, H, Z0, -1.02, T.white, { top: wood }); const Y = new Fr(b, [DX, 0, Z0 - .24], [1, 0, 0], [0, 0, 1]); Y.put('street', 0, .72, X1 - DX, 1.45, { t: 0, d: 0 }); Y.frame(0, .72, X1 - DX, 1.45, .03, T.black, .01);
  const G_ = face(b, DX, 0, Z0, 'z'); for (let i = 0; i < 2; i++) G_.put('wall2', .8 * i, 0, .8, .86, { t: 0, d: 0, fx: i }); G_.put('solid', 0, .86, X1 - DX, .08, { tint: T.red, d: .02 }); G_.ln(0, .86, X1 - DX, .86, .018, T.black, .03); G_.ln(0, .94, X1 - DX, .94, .025, T.black, .03); G_.put('blooms', .86, .62, .74, .46, { t: 0, d: .05 });
  L.put('photo', .3, 1.15, .62, .5, { t: .04, d: .03 }); L.ln(1.14, 1.62, 2.04, 1.62, .06, wood, .03); for (const u of [1.4, 1.8]) L.ln(u, 1.62, u, 1.55, .03, T.black, .05); // pegs
  box(b, 1.39, 1.43, 0, 1.24, -1.12, -1.08, wood, { line: .01 }); box(b, 2.2, 2.24, 0, 1.24, -1.12, -1.08, wood, { line: .01 }); new Fr(b, [1.41, 0, -1.1], [1, 0, 0], [0, 0, 1]).ln(0, 1.2, .8, 1.2, .012, T.black, 0);
  // the lamp's shelf, the bed
  box(b, -1.06, -.78, 1.06, 1.1, Z0, Z0 + .24, wood, { line: .012 });
  for (const x of [-2.1, -1.28]) for (const z of [-1.5, .26]) box(b, x, x + .08, 0, .3, z, z + .08, dk(wood, .25), { line: .012 }); const bd = box(b, -2.1, -1.2, .27, BT, -1.5, .34, wood, { cell: 'plank' }); void bd; gd(b, 'spread', -1.65, -.58, .9, 1.84, '#ffffff', BT + .008); box(b, -2.12, -1.18, 0, .84, -1.56, -1.5, wood, { cell: 'plank' });
  // rug, mud, and the painted shadows (all thrown right)
  gd(b, 'rug', -.35, 1.08, 1.6, 1.02, '#ffffff', .006); gd(b, 'mud', 1.84, -.72, .74, .4, '#ffffff', .007); const sh = mix('#d9c7a4', T.black, .42), gs = dk(mix(T.green, T.yellow, .3), .25);
  for (const [x, z, w, d, c] of [[-1.55, -.5, 1.1, 1.9, sh], [-1.28, .98, .62, .5, sh], [-.45, .02, 1.12, .7, sh], [1.24, -1.28, .66, .2, gs], [1.86, .94, .92, .3, gs], [-1.93, 1.42, .4, .18, sh], [1, 1.36, .34, .16, gs]]) gd(b, 'blot', x + .05, z, w, d, c, .012);
  return b.mesh(one);
}
const room = shell(); scene.add(room);
const sky = (() => { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 46; i++) f.put('dry', rg(-2, 24), rg(0, 20), rg(5, 9), rg(.5, 1.3), { t: 0, tint: i % 3 ? mix(SKY, T.white, rg(.1, .35)) : mix(SKY, T.blue, rg(.03, .09)), d: i * .002 }); const m = b.mesh(two); m.raycast = () => {}; m.renderOrder = -1; scene.add(m); return m; })();

// ---- things: each a group whose origin is its foot. flat: a board that turns most of the way toward us
export const things = {}; const turners = new Set(), solids = [room];
const B0 = (fn, mat = one) => { const b = new Build(); fn(b); return b.mesh(mat); }, ghost = (m) => { m.raycast = () => {}; return m; };
function thing(id, at, w, h, parts, o = {}) { const g = new THREE.Group(); g.position.set(...at); scene.add(g); const t = { id, g, w, h, d: o.d ?? 0, big: !!o.big, flat: !!o.flat, moves: !!o.moves, p: {}, ox: o.ox ?? 0, oz: o.oz ?? 0, oy: o.oy ?? 0 }; for (const [n, m] of Object.entries(parts)) { t.p[n] = m; g.add(m); m.userData.id = id; solids.push(m); } if (o.flat) turners.add(g); things[id] = t; return t; }
const S2 = (cell, w) => board(cell, w, two), pieceOf = (cell) => { const K = CELLS[cell], m = board(cell, K.mw, two); m.geometry.translate(K.ox, K.oy, 0); return m; };
const lift = (m, x, y, z = .01) => { m.position.set(x, y, z); return m; };

const paneL = S2('pane', .43), paneR = S2('pane', .43); for (const [p, s] of [[paneL, 1], [paneR, -1]]) { p.geometry.translate(s * .215, 0, 0); p.scale.y = .86 / (.43 * 200 / 110); p.position.set(-s * .43, 0, 0); }
const unseen = material(tex, true); unseen.visible = false; const pad = (w, h) => B0((b) => new Fr(b, [-w / 2, 0, .01], [1, 0, 0], [0, 0, 1]).put('solid', 0, 0, w, h, { d: 0 }), unseen);
thing('win', [-1.55, 1, Z0 + .05], .86, .86, { l: paneL, r: paneR, pad: pad(.86, .86), c1: lift(S2('curtain', .24), -.5, -.2, .1), c2: lift(S2('curtain', .24), .5, -.2, .1) });
for (const c of ['c1', 'c2']) things.win.p[c].scale.y = 1.16 / (.24 * 250 / 80);
const leaf = S2('door', .72); leaf.geometry.translate(-.36, 0, 0); leaf.scale.y = 1.7 / (.72 * 230 / 110); thing('door', [-.15 + .72, .02, Z0 + .05], .72, 1.7, { leaf, pad: lift(pad(.72, 1.7), -.36, 0, -.02) }, { ox: -.36, big: true });
thing('lamp', [-.92, 1.1, Z0 + .13], .32, .33, { glow: ghost(lift(S2('glow', .8), 0, -.22, -.1)), on: S2('lamp1', .32), off: S2('lamp0', .32) }, { flat: 1 });
thing('clock', [.22, 1.86, Z0 + .03], .36, .36, { face: S2('clock', .36), hand: ghost(lift(S2('hand', .026), 0, .18, .012)) });
thing('table', [-.5, 0, 0], 1, TT, { t: B0((b) => { for (const x of [-.44, .37]) for (const z of [-.26, .19]) box(b, x, x + .07, 0, TT - .06, z, z + .07, dk(wood, .25), { line: .012 }); box(b, -.5, .5, TT - .07, TT, -.31, .31, wood, { cell: 'plank', top: lt(wood, .12), topCell: 'plank' }); }) }, { d: .6, big: true });
const cC = T.red; thing('chair', [-1.32, 0, .92], .5, .86, { t: B0((b) => { for (const x of [-.24, .18]) box(b, x, x + .06, 0, .26, .14, .2, dk(cC, .2), { line: .01 }); box(b, -.25, .25, 0, .86, -.24, -.18, cC, { cell: 'plank' }); box(b, -.25, .25, .24, .31, -.2, .21, cC, { top: lt(cC, .25) }); }) }, { d: .4, big: true });
thing('bed', [-1.65, .3, -.58], .9, .24, { t: lift(B0((b) => { gd(b, 'solid', 0, 0, .9, 1.84, '#ffffff', BT - .28); new Fr(b, [-.45, -.3, .935], [1, 0, 0], [0, 0, 1]).put('solid', 0, .27, .9, .2, { d: 0 }); }, unseen), 0, 0, 0), blanket: ghost(B0((b) => gd(b, 'blanket', 0, .3, .86, 1.2, '#ffffff', .25))) }, { d: 1.7, big: true });
thing('rug', [-.35, .02, 1.08], 1.5, .02, { t: B0((b) => gd(b, 'solid', 0, 0, 1.6, 1.02, '#ffffff', 0), unseen) }, { d: .9, big: true });
thing('toys', [-.05, .01, 1.42], .5, .32, { t: S2('blocks', .5) }, { flat: 1 });
thing('pot', [-.27, TT, -.18], .36, .27, { t: S2('pot', .36) }, { flat: 1 });
const onBoard = { flat: 1, moves: 1 };
thing('plate', [-.52, TT, .06], .4, .23, { full: S2('meal', .4), empty: S2('dish', .4), bits: S2('shards', .5) }, onBoard);
thing('cup', [.1, .01, 1.5], .2, .2, { full: S2('cup1', .2), empty: S2('cup0', .2) }, onBoard);
thing('key', [-.02, .01, .62], .26, .12, { t: S2('key', .26) }, onBoard);
thing('book', [-1, .01, 1.5], .3, .22, { t: S2('bookf', .3) }, onBoard);
thing('pillow', [-.95, .01, .62], .52, .33, { t: S2('pillow', .52) }, onBoard);
thing('shoes', [.68, .01, 1.3], .42, .22, { t: S2('shoes', .42), dirty: S2('shoes_dirty', .42) }, onBoard);
thing('shirt', [X0 + .06, 1.0, .3], .02, .56, { b: board('hang_b', .5, one), a: board('hang_a', .5, one) }, { d: .5 }); thing('hat', [X0 + .07, 1.36, -.1], .02, .24, { pad: pad(.36, .3), t: (() => { return board('hat', .34, one); })() }, { d: .34 }); for (const i of ['shirt', 'hat']) things[i].g.rotation.y = Math.PI / 2;
thing('ball', [.1, .01, .95], .26, .26, { t: (() => { const m = S2('ball', .26); m.geometry.translate(0, -.13, 0); m.position.y = .13; return m; })() }, { flat: 1 });
thing('bowl', [.55, .01, .66], .3, .15, { t: S2('bowl', .3) }, { flat: 1 });
thing('puddle', [.42, .016, 1.24], .95, .02, { t: B0((b) => gd(b, 'puddle', 0, 0, .95, .5, '#ffffff', 0)) }, { d: .4 });
thing('bucket', [.98, .01, 1.34], .28, .34, { t: S2('bucket', .28) }, { flat: 1 });
thing('tub', [1.82, .01, .95], .82, .39, { t: S2('tub', .82) }, { flat: 1 });
thing('tap', [1.2, .01, -1.38], .56, .98, { t: lift(S2('tap', .3), -.06, .46, -.1), water: ghost(lift(S2('stream', .085), .05, .16, .02)), basin: S2('basin', .56), pad: pad(.5, .95) }, { flat: 1 }); things.tap.p.water.scale.y = .36 / (.085 * 150 / 24);
thing('cloth', [1.81, .8, -1.09], .66, .42, { up: S2('cloth_up', .62), down: S2('cloth_down', .62) }, { flat: 1 });
thing('kitten', [2.02, .01, .12], .4, .37, { t: S2('kitten', .4), yarn: lift(S2('yarn', .15), -.3, 0, .03) }, { flat: 1 });
thing('plant', [-1.96, .01, 1.42], .42, .8, { t: S2('plant', .42) }, { flat: 1 });
const snip = ghost(S2('snip', .13)); scene.add(snip); snip.visible = false; turners.add(snip);
const bitsOf = (cell, w, n) => Array.from({ length: n }, () => { const m = ghost(S2(cell, w)); m.visible = false; scene.add(m); turners.add(m); return m; }), DROPS = bitsOf('drop', .07, 9), NOTES = bitsOf('note', .13, 3), ZEDS = bitsOf('zed', .11, 2);

// ---- people and the dog
const child = {}; for (const n of ['leg_stand', 'leg_kick', 'leg_sit', 'leg_cross', ...['a', 'b'].flatMap((s) => Object.keys(ARMS).map((a) => `body_${s}_${a}`)), 'body_n_wide', 'body_n_up', 'body_n_tum', 'head_calm', 'head_glad', 'head_sleep', 'head_cry', 'head_eat', 'hat', ...['c', 'd'].flatMap((d) => ['stand', 'kick', 'sit', 'cross'].map((l) => `lw_${d}_${l}`))]) child[n] = pieceOf(n);
thing('child', [-.6, .01, .98], .42, 1.08, child, { flat: 1 }); const ORDER = (n) => (n[1] === 'w' ? .002 : n[0] === 'l' ? 0 : n[0] === 'b' ? .004 : n === 'hat' ? .012 : .008); for (const n in child) child[n].position.z = ORDER(n);
const dadP = S2('father', CELLS.father.mw * .98); child.hat.userData.id = 'hat'; // worn, it is still the cap to a finger
const shod = (who) => Object.fromEntries(['c', 'd'].map((d) => { const m = pieceOf(`lw_${d}_${who}`); m.position.set(0, who === 'dad' ? 16 * M * .98 : 0, .003); m.visible = false; return ['on_' + d, m]; }));
thing('dad', [-.42, .01, -1.22], .6, 1.78, { t: dadP, ...shod('dad') }, { flat: 1 });
thing('friend', [1.32, .01, .72], .32, .98, { t: pieceOf('friend'), ...shod('friend') }, { flat: 1 });
thing('elder', [.4, .01, -1.2], .4, 1.38, { t: pieceOf('elder'), ...shod('elder') }, { flat: 1 }); // the older sibling, just in at the door with a bag of books
for (const p of ['child', 'dad', 'friend', 'elder']) for (const n in things[p].p) if (/^lw_|^on_/.test(n)) things[p].p[n].userData.id = 'shoes'; // worn, they are still the shoes to a finger
const DOGS = ['dog_stand', 'dog_run0', 'dog_run1', 'dog_curl', 'dog_eat']; thing('dog', [.3, .01, .2], .62, .56, Object.fromEntries(DOGS.map((n) => [n, pieceOf(n)])), { flat: 1 });
export const HOME = Object.fromEntries(Object.values(things).map((t) => [t.id, t.g.position.toArray()]));

const DROP = { cross: .345, sit: .05, none: .24 };
/** How the child looks: legs stand|kick|sit|cross|none, arms (more.js), head, which shirt, with or without the cap, and the red shoes: '' (not on), c or d (clean, dirty). */
export function look(c) { const d = -(DROP[c.legs] ?? 0); for (const n in child) child[n].visible = n === 'leg_' + c.legs || n === `body_${c.shirt}_${c.arms}` || n === 'head_' + c.head || (n === 'hat' && c.hat) || (!!c.shoes && n === `lw_${c.shoes}_${c.legs}`); for (const n in child) if (n[0] !== 'l') child[n].position.y = d; things.child.h = 1.08 + d; dirtyView = true; }
export const dogLook = (n) => { for (const d of DOGS) things.dog.p[d].visible = d === n; things.dog.h = n === 'dog_curl' ? .24 : .56; dirtyView = true; };
/** Which of a thing's pictures shows. */
export const show = (id, on) => { const p = things[id].p; for (const n in on) p[n].visible = on[n]; dirtyView = true; };
let wearer = null, inHand = null; export const holding = () => inHand, wearing = () => wearer; export const setHand = (id) => { inHand = id; dirtyView = true; };
/** Who has the red shoes on (null: nobody, they lie about) and whether they are dirty. While they are worn they go where that person goes. The child's own feet: look(). */
export function wear(who, dirty) { wearer = who; const q = things.shoes.p; q.t.visible = !who && !dirty; q.dirty.visible = !who && dirty; for (const p of ['dad', 'friend', 'elder']) { things[p].p.on_c.visible = who === p && !dirty; things[p].p.on_d.visible = who === p && dirty; } follow(); dirtyView = true; }
const follow = () => { if (wearer) things.shoes.g.position.copy(things[wearer].g.position); };
let lying = false; export const lie = (on) => { lying = on; const g = things.child.g; if (on) { turners.delete(g); g.rotation.set(-Math.PI / 2 + .1, 0, 0); } else { turners.add(g); g.rotation.set(0, V.yaw * .85, 0); } dirtyView = true; };
export const dim = (v) => { for (const m of [one, two]) m.color.setRGB(1 - .3 * v, 1 - .27 * v, 1 - .14 * v); dirtyView = true; };

// ---- one clock for everything that moves
const jobs = new Set(); let dirtyView = true;
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t, in: (t) => t * t, back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2 };
/** Runs fn(0..1) over ms. A new job with the same key takes over from where the old one is (cut: the old one is not finished off). */
export function run(ms, fn, { ease = 'lin', key = null } = {}) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.res(); } const j = { t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res }; jobs.add(j); }); }
export const stop = (key) => { for (const j of jobs) if (j.key === key) { jobs.delete(j); j.res(); } };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Moves a thing or a person to a place. up: how high it flies on the way; hops: small steps. */
export function move(id, to, ms = 420, { up = 0, hops = 0, ease = 'io', spin = 0 } = {}) { const t = things[id], p = t.g.position, a = p.toArray(); return run(ms, (k) => { p.set(a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k + Math.sin(k * Math.PI) * up + Math.abs(Math.sin(k * Math.PI * hops)) * .07, a[2] + (to[2] - a[2]) * k); if (spin) t.p.t.rotation.z = -k * spin; }, { ease, key: 'at' + id }); }
/** Weight: what lands is squashed for a moment and springs back. */
export const squash = (id, big = 1) => { const g = things[id].g; return run(300, (k) => { const v = Math.sin(k * Math.PI * 2) * (1 - k) * .16 * big; g.scale.set(1 + v, 1 - v, 1); if (k >= 1) g.scale.set(1, 1, 1); }, { key: 'sq' + id }); };
export const rock = (id, ms, big = .06, up = .04) => { const g = things[id].g; return run(ms, (k) => { const s = Math.floor(k * ms / 100); for (const m of Object.values(things[id].p)) { m.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * big; } g.scale.y = k >= 1 ? 1 : 1 + Math.abs(Math.sin(s * .9)) * up; }, { key: 'rk' + id }); };
export const still = (id) => { stop('rk' + id); stop('sq' + id); for (const m of Object.values(things[id].p)) m.rotation.z = 0; things[id].g.scale.set(1, 1, 1); };
export const turnWin = (v, ms = 480) => { const a = -paneL.rotation.y; return run(ms, (k) => { const r = a + (1.95 * v - a) * k; paneL.rotation.y = -r; paneR.rotation.y = r; }, { ease: 'back', key: 'win' }); };
export const turnDoor = (v, ms = 520) => { const a = leaf.rotation.y; return run(ms, (k) => { leaf.rotation.y = a + (1.42 * v - a) * k; }, { ease: v ? 'back' : 'in', key: 'door' }); };
export const tick = (on) => { const h = things.clock.p.hand; if (!on) { stop('tick'); return; } let n = Math.round(-h.rotation.z / (Math.PI / 15)); const go = () => run(500, (k) => { h.rotation.z = -(n + Math.min(1, k * 5)) * Math.PI / 15; }, { key: 'tick' }).then(() => { if (ticking) { n++; go(); } }); ticking = true; go(); }; let ticking = false; export const untick = () => { ticking = false; stop('tick'); };
export const flow = (v) => { const w = things.tap.p.water; w.visible = v; dirtyView = true; return v ? run(1400, (k) => { w.scale.x = 1 + Math.sin(k * 60) * .14; }, { key: 'flow' }) : null; };
/** A handful of drops, notes or z's thrown from a place. */
export function burst(kind, [x, y, z], n = 9) { const L = { drop: DROPS, note: NOTES, zed: ZEDS }[kind].slice(0, n), P = L.map((m, i) => { const a = i / L.length * 6.3 + Math.random(), s = .3 + Math.random() * .4; m.visible = true; return kind === 'drop' ? [Math.cos(a) * s, 1.5 + Math.random(), Math.sin(a) * s * .5] : [.12 + i * .13, .55 + i * .12, 0]; }); return run(kind === 'drop' ? 640 : 1500, (k) => L.forEach((m, i) => { const [a, b, c] = P[i]; if (kind === 'drop') m.position.set(x + a * k, y + b * k * .8 - 2.4 * k * k, z + c * k); else m.position.set(x + a + Math.sin(k * 9 + i) * .04, y + b * k, z + .05); m.visible = k < 1; }), { key: 'b' + kind }); }
export function cutLeaf(to) { snip.visible = true; const a = [-1.9, .62, 1.46]; run(700, (k) => { snip.position.set(a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k + Math.sin(k * Math.PI) * .3, a[2] + (to[2] - a[2]) * k); snip.rotation.z = k * 5; }, { key: 'snip' }).then(() => wait(1700)).then(() => { snip.visible = false; dirtyView = true; }); return run(420, (k) => { things.plant.p.t.rotation.z = Math.sin(k * 14) * .09 * (1 - k); }, { key: 'pl' }); }
export const STILL = 16, raise = (id) => { const p = things[id].g.position; move(id, [p.x, p.y + .12, p.z], 140); }; // STILL: px between two clicks on the same spot; raise: picked up by a click
export const placeOf = (id) => things[id].g.position.toArray();

// ---- turning the stage. On a tall screen the turn also carries the view sideways, so room and yard can both be big enough for a finger
const V = { yaw: -.16, to: -.16, v: 0, drag: null };
export const view = { get yaw() { return V.yaw; }, get settled() { return !V.drag && Math.abs(V.to - V.yaw) < .002 && Math.abs(V.v) < .02; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) { V.yaw = V.to; dirtyView = true; } }, LIMIT };
let dist = 10, pitch = .5, aim = .8, slide = 0, ratio = Math.min(2, devicePixelRatio || 1), sides = null, narrow = 3.55;
function resize() {
  const w = innerWidth - (sides ? sides.l + sides.r : 0), h = innerHeight - (sides ? sides.t + sides.b : 0), tall = h > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(innerWidth, innerHeight, false); cam.aspect = w / h; cam.fov = tall ? 40 : 30; cam.updateProjectionMatrix();
  const half = Math.tan(cam.fov * Math.PI / 360); pitch = tall ? .6 : .44; dist = Math.max((tall ? narrow : 4.9) / 2 / (half * cam.aspect), (tall ? 4.4 : 3.95) / 2 / half); aim = tall ? .12 : .7; slide = tall ? .3 : .12; if (sides) cam.setViewOffset(w, h, -sides.l, -sides.t, innerWidth, innerHeight); dirtyView = true;
}
/** For a page with panels of its own (class/): how much of each side they cover, so that the stage fits what is left; and how many metres of it a tall screen shows across. */
export function fitInto(covered, across = 3.55) { sides = covered; narrow = across; resize(); place(); }
function place() {
  const y = V.yaw, d = dist * (1 + .1 * Math.abs(Math.sin(2 * y))), ax = .02 + slide * y / LIMIT; cam.position.set(ax + Math.sin(y) * Math.cos(pitch) * d, aim + Math.sin(pitch) * d, Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(ax, aim, 0); cam.updateMatrixWorld();
  for (const g of turners) g.rotation.y = y * .85; sky.rotation.y = y; sky.position.set(-Math.sin(y) * 12, 0, -Math.cos(y) * 12);
}

// ---- what can be seen, where it is on the screen, what is under a finger
const ray = new THREE.Raycaster(), P0 = new THREE.Vector3(), P2 = new THREE.Vector2(), SAMPLE = [[0, 0], [-.6, -.5], [.6, -.5], [-.6, .5], [.6, .5]];
const point = (t, u, v) => { const c = Math.cos(V.yaw * .85), s = Math.sin(V.yaw * .85), p = t.g.position, y = p.y + t.h / 2 + v * t.h / 2, x = p.x + t.ox; if (t.id === 'child' && lying) return P0.set(p.x + u * .2, p.y + .04, p.z - .54 + v * .54); return t.flat ? P0.set(x + u * t.w / 2 * c, y, p.z - u * t.w / 2 * s) : t.d > t.w ? P0.set(x, y, p.z + u * t.d / 2) : t.d && t.h < .1 ? P0.set(x + u * t.w / 2, p.y, p.z - v * t.d / 2) : P0.set(x + u * t.w / 2, y, p.z + t.d / 2 * (t.id === 'chair' || t.id === 'table' ? 1 : 0)); };
const first = (ndc, but = null) => { ray.setFromCamera(ndc, cam); return ray.intersectObjects(solids, false).find((h) => h.object.visible && h.object.parent.visible && (!but || h.object.userData.id !== but))?.object.userData.id ?? null; };
const project = () => { P0.project(cam); return P2.set(P0.x, P0.y); };
export function visibleNow() { scene.updateMatrixWorld(); return Object.values(things).filter((t) => t.g.visible && SAMPLE.reduce((n, [u, v]) => { point(t, u, v); return n + (first(project()) === t.id ? 1 : 0); }, 0) >= 1).map((t) => t.id); }
export function rectOf(id) { const t = things[id]; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const u of [-1, 1]) for (const v of [-1, 1]) { point(t, u, v); project(); const x = (P2.x + 1) / 2 * innerWidth, y = (1 - P2.y) / 2 * innerHeight; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; }
const BIG = new Set(['table', 'chair', 'bed', 'rug', 'door', 'child', 'dad', 'friend', 'elder', 'tub', 'tap']);
export function pick(x, y, seen) {
  scene.updateMatrixWorld(); const hit = first(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)); if (hit && !BIG.has(hit)) return hit;
  let best = null, bd = 1e9; // on top of something big a small thing still has a touch 56 px across
  for (const id of seen) { if (BIG.has(id) || !things[id].g.visible) continue; const r = rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd && d < (!hit || hit === 'rug' ? 28 : Math.max(6, 28 - Math.min(r.w, r.h) / 2))) { bd = d; best = id; } } return best ?? hit;
}
/** The top of someone or something on the screen, px: where its balloon's tail points. */
export function topOf(id) { const r = rectOf(id); return { x: r.x + r.w / 2, y: r.y }; }
/** Where a finger is, in the room: over the table, over the bed, or on the floor. */
export function under(x, y) {
  ray.setFromCamera(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const o = ray.ray.origin, d = ray.ray.direction, on = (h) => { const k = (h - o.y) / d.y; return [o.x + d.x * k, h, o.z + d.z * k]; };
  const t = on(TT); if (Math.abs(t[0] + .5) < .58 && Math.abs(t[2]) < .4) return { zone: 'table', at: t }; const b = on(BT); if (b[0] > -2.15 && b[0] < -1.15 && b[2] > -1.5 && b[2] < .42) return { zone: 'bed', at: b };
  const f = on(.01); return { zone: 'floor', at: [Math.max(X0 + .25, Math.min(X1 - .2, f[0])), .01, Math.max(-.95, Math.min(Z1 - .12, f[2]))] };
}
export const inMud = ([x, , z]) => x > 1.42 && z > -1.02 && z < -.44;
export const TAKERS = { shoes: ['child', 'dad', 'friend', 'elder', 'tap', 'tub'] }; // who can be given it, and where it can be put besides table, bed and floor
/** Where something carried would go if it were let go here: to somebody, to the water, or where under() says. At somebody's feet, or a little beside them, is near enough. */
export function landing(id, x, y) {
  const u = under(x, y), to = TAKERS[id]; if (!to) return u; scene.updateMatrixWorld(); const hit = first(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), id); if (to.includes(hit)) return { zone: hit, at: u.at }; if (u.zone !== 'floor' || inMud(u.at)) return u;
  let best = null, least = 1e9; for (const p of to) { const r = rectOf(p), dx = Math.max(r.x - x, 0, x - r.x - r.w), dy = Math.max(r.y - y, 0, y - r.y - r.h), d = Math.hypot(dx, dy); if (dx < 14 && dy < (y > r.y ? 22 : 8) && d < least) { least = d; best = p; } } return best ? { zone: best, at: u.at } : u;
}
/** Something in a finger: it hangs under it, in front of whoever it is held up to, and they stir when it comes to them. */
let over = null; export function carryTo(id, x, y) {
  const u = landing(id, x, y), p = things[id].g.position, who = things[u.zone]?.flat ? u.zone : null; stop('at' + id); if (who !== over) { over = who; if (who) squash(who, .5); }
  if (who) { ray.setFromCamera(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const o = ray.ray.origin, d = ray.ray.direction, f = things[who].g.position, s = Math.sin(V.yaw), c = Math.cos(V.yaw), k = ((f.x - o.x) * s + (f.z - o.z) * c + .16) / (d.x * s + d.z * c); p.set(o.x + d.x * k, Math.max(.05, o.y + d.y * k - things[id].h / 2), o.z + d.z * k); } else p.set(u.at[0], u.at[1] + .1, u.at[2]);
  dirtyView = true; return u;
}
export function yawFor(id) { const was = V.yaw; let best = 0, n = -1; for (const y of [0, -.3, .3, -.6, .6, -.9, .9]) { V.yaw = y; place(); const r = rectOf(id), s = visibleNow().includes(id) && r.x > 4 && r.x + r.w < innerWidth - 4 ? 3 - Math.abs(y - was) + Math.min(r.w, 30) / 15 : -1; if (s > n) { n = s; best = y; } } V.yaw = was; place(); return best; }

/** A small picture of what is on the stage round this thing, taken from the next frame drawn. */
let wanted = []; export const snap = (id) => new Promise((r) => { wanted.push([id, r]); dirtyView = true; });
function take([id, done]) { const r = rectOf(id), w = Math.max(150, Math.min(innerWidth, Math.max(r.w * 1.7, r.h * 1.5))), h = w * .74, x = Math.max(0, Math.min(innerWidth - w, r.x + r.w / 2 - w / 2)), y = Math.max(0, Math.min(innerHeight - h, r.y + r.h / 2 - h / 2)), c = document.createElement('canvas'); c.width = 260; c.height = 192; c.getContext('2d').drawImage(canvas, x * ratio, y * ratio, w * ratio, h * ratio, 0, 0, 260, 192); done(c); }

// ---- the loop: draws only when something moved
export const STAT = { paintMs: 0, k: sheet.k, frames: [], ratio: () => ratio, info: () => gl_.info.render, jobs: () => jobs.size,
  bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); out.push(performance.now() - t); } V.yaw = was; place(); dirtyView = true; return out.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, slow = 0; export const whenDrawn = (fn) => { onView = fn; };
function frame(t) { requestAnimationFrame(frame); step(t); }
/** One step by hand, for a page that must go on while nobody can see it (the browser stops drawing a hidden page). */
export const pump = () => { step(performance.now()); slow = 0; };
function step(t) {
  const gap = t - last, dt = Math.min(50, gap), real = Math.min(260, gap); last = t; const c0 = performance.now(); let turned = false;
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 110)); turned = dirtyView = true; }
  const live = jobs.size > 0; for (const j of [...jobs]) { if (!jobs.has(j)) continue; j.t += real; const k = Math.min(1, j.t / j.ms); if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); } follow();
  if (!dirtyView && !live) { slow = 0; return; } const d = dirtyView; dirtyView = false; if (d || turned) place(); gl_.render(scene, cam); if (wanted.length) { const w = wanted; wanted = []; w.forEach(take); } onView(turned);
  STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift();
  slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); }
}
addEventListener('resize', () => { resize(); place(); onView(true); }); resize(); place(); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);

// ---- the hand: a drag that starts on something loose carries it; any other drag turns the stage; a touch that does not travel is a touch
// clicks: with a mouse or a trackpad, where holding down and dragging is hard, one click picks a loose thing up and the next puts it down; a second click on the same spot is a touch
export function hand(node, { pickAt, onTouch, onTurn, onLift, onDrop, clicks = false }) {
  const letGo = () => { const d = V.drag; if (!d?.held) return; V.drag = null; over = null; onDrop(d.on, null); };
  if (clicks) { document.addEventListener('pointerdown', (e) => { if (!node.contains(e.target)) letGo(); }, true); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') letGo(); }); }
  node.addEventListener('pointerdown', (e) => { if (V.drag?.held && e.button === 0) { const d = V.drag; V.drag = null; over = null; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < STILL) { onDrop(d.on, null); onTouch(d.on, d.x, d.y, e); } else onDrop(d.on, landing(d.on, e.clientX, e.clientY)); return; } if (e.button > 0 || V.drag) return; const id = pickAt(e.clientX, e.clientY); V.drag = { id: e.pointerId, on: id, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false, carry: false }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620);
    if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; d.carry = !!(d.on && things[d.on].moves && onLift(d.on)); if (!d.carry) onTurn(); } if (!d.far) return;
    if (d.carry) { carryTo(d.on, e.clientX, e.clientY); return; }
    V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.held || d.id !== e.pointerId) return; if (clicks && !d.far && e.type === 'pointerup' && e.pointerType === 'mouse' && d.on && things[d.on].moves && onLift(d.on)) { d.far = d.carry = d.held = true; raise(d.on); return; } V.drag = null; if (d.carry) { over = null; onDrop(d.on, landing(d.on, e.clientX, e.clientY)); return; } if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup') onTouch(d.on, d.x, d.y, e); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}

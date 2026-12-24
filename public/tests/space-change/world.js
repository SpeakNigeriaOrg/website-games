// The scenes in 3D: small painted stages, what stands on them, the hand that moves one thing, and the turn of the stage. Knows nothing about words.
// Look and helpers copied from room3d/room.js. One stage is drawn at a time.
import { THREE, Build, Fr, face, box, gl, gd, board, material, texture, rg } from './kit.js';
import { reducedMotion } from '../engine/engine.js';
const canvas = document.getElementById('c'), view = document.getElementById('view'), t0 = performance.now(), sheet = paintSheet(), tex = texture(sheet.canvas), one = material(tex, false), two = material(tex, true);
const R3 = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); R3.outputColorSpace = 'srgb-linear';
const SKY = '#cfdcd6', LIMIT = .62; R3.setClearColor(new THREE.Color().setRGB(...hex(SKY).map((v) => v / 255)), 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 60), wood = mix(T.earth, T.yellow, .2), shade = mix('#d9c7a4', T.black, .42);
let turners = [], put = null; // what the stage now being built turns toward us, and its group
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t;
const solid = (fn, mat = one) => { const b = new Build(); fn(b); const m = b.mesh(mat); put.add(m); return m; };
/** A flat board on a foot of its own, turned most of the way toward us. */
function stand(cell, at, w, o = {}) { const g = new THREE.Group(), m = board(cell, w, two); g.position.set(...at); if (o.flip) m.scale.x = -1; g.add(m); put.add(g); turners.push(g); g.userData = { w, h: m.userData.h, m }; return g; }
const piece = (g, cell, w, at) => { const m = board(cell, w, two); m.position.set(...at); g.add(m); return m; };
const KIDS = { boy: ['boy', 1.28, 'lapboy', .262], girl: ['girl', 1.2, 'lapgirl', .29], gran: ['gran', 1.76, 'lapgran', .345], father: ['father', 1.8, null, .33] };
const person = (who, at, o) => { const g = stand(KIDS[who][0], at, CELLS[KIDS[who][0]].mw, o); g.userData.top = KIDS[who][1]; return g; };
const blot = (b, x, z, w, d = w * .42, c = shade) => gd(b, 'blot', x + .04, z, w, d, c, .012);
/** A painted shadow that stays on the ground under something that moves. */
const shadow = (g, w, d, c = shade, y = .012) => { const b = new Build(); gd(b, 'blot', .04, 0, w, d, c, 0); const m = b.mesh(one); g.add(m); m.userData.y = y; return m; };
const hopPath = (a, b, up = .45) => (t) => V3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * up, lerp(a[2], b[2], t));

function room(b, X, Z, H, wall, o = {}) {
  box(b, -X - .06, X + .06, -.16, -.004, -Z, Z + .06, mix(T.earth, T.black, .25), { line: .03 });
  const n = Math.round(X * 2 / .9), m = Math.round(Z * 2 / .9); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) gd(b, 'floor', -X + 2 * X / n * (i + .5), -Z + 2 * Z / m * (j + .5), 2 * X / n, 2 * Z / m, '#ffffff', 0);
  const B = face(b, -X, 0, -Z, 'z'), L = face(b, -X, 0, Z, 'l'), Q = face(b, X, 0, -Z, 'r'), side = lt(wall, .3); B.wall(0, 0, 2 * X, H, wall); L.wall(0, 0, 2 * Z, H, side); Q.wall(0, 0, 2 * Z, H, side);
  for (const [f, w] of [[B, 2 * X], [L, 2 * Z], [Q, 2 * Z]]) { f.put('solid', 0, 0, w, .1, { tint: T.white }); f.ln(0, .1, w, .1, .018); f.ln(0, 0, w, 0, .025); f.ln(0, H, w, H, .045); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .025); }
  if (o.window != null) { const u = X + o.window; B.put('street', u, .95, .8, .74, { t: 0, d: .01 }); B.frame(u, .95, .8, .74, .04, T.black, .02); B.put('solid', u - .06, .88, .92, .06, { tint: T.white, d: .05 }); B.ln(u - .2, 1.79, u + 1, 1.79, .04, mix(T.earth, T.black, .4), .12); B.put('curtain', u - .18, .74, .26, 1.03, { t: 0, d: .1 }); B.put('curtain', u + .72, .74, .26, 1.03, { t: 0, d: .1, fx: 1 }); }
  if (o.photo != null) { const u = X + o.photo; B.put('photo', u, 1.15, .52, .41, { d: .03 }); if (o.photo2) B.put('photo2', u + .62, 1.2, .27, .33, { d: .03 }); }
  if (o.rug) gd(b, 'rug', ...o.rug, '#ffffff', .006); return { B, L, Q };
}
function yard(b, X, Z, H) {
  box(b, -X - .06, X + .06, -.16, -.004, -Z, Z + .06, mix(T.earth, T.black, .25), { line: .03 });
  const n = Math.round(X * 2 / .9), m = Math.round(Z * 2 / .9); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) gd(b, 'grass', -X + 2 * X / n * (i + .5), -Z + 2 * Z / m * (j + .5), 2 * X / n, 2 * Z / m, '#ffffff', 0);
  const w = box(b, -X, X, 0, H, -Z - .1, -Z, lt(T.yellow, .6), { top: T.white }); w.z.put('solid', 0, 0, 2 * X, .12, { tint: T.red }); w.z.ln(0, .12, 2 * X, .12, .018);
}
const tableAt = (b, x0, x1, z0, z1, y, tint = wood) => { for (const x of [x0 + .05, x1 - .12]) for (const z of [z0 + .04, z1 - .11]) box(b, x, x + .07, 0, y - .06, z, z + .07, dk(tint, .25), { line: .012 }); return box(b, x0, x1, y - .07, y, z0, z1, tint, { cell: 'plank', top: lt(tint, .14), topCell: 'plank' }); };
const shelfAt = (b, x0, x1, z0, z1, y, tint) => { const s = box(b, x0, x1, 0, y, z0, z1, tint, { cell: 'plank', top: lt(tint, .2), topCell: 'plank' }), w = x1 - x0, k = Math.max(2, Math.round(w / .5)); for (let i = 0; i < k; i++) { const u = .05 + i * (w - .05) / k; s.z.put('solid', u, .07, (w - .05) / k - .05, y - .17, { tint: lt(tint, .16) }); s.z.frame(u, .07, (w - .05) / k - .05, y - .17, .014); s.z.ln(u + .14, y / 2, u + .24, y / 2, .03, T.black, .03); } return s; };

// Each stage returns: speaker (whose balloon it is), movers [{ g, path, w, h, cy, pose(t) }], track (one mover, two places), aim and span for the camera
const MAKE = {
  eat() {
    let full, empty, steam; const arc = (t) => V3(-1.06 * Math.cos(t * Math.PI), 1.2 + .52 * Math.sin(t * Math.PI), -1.02);
    solid((b) => {
      const { B } = room(b, 1.5, 1.1, 2.05, lt(T.blue, .62)); for (let i = 0; i < 14; i++) { const p = arc(i / 14), q = arc((i + 1) / 14); B.ln(p.x + 1.5, p.y, q.x + 1.5, q.y, .035, T.white, .02); }
      for (const [x, c, h] of [[-1.06, 'meal', .3], [1.06, 'empty', .23]]) { box(b, x - .3, x + .3, .62, .66, -1.1, -.9, wood, { line: .014 }); B.put(c, x + 1.5 - .24, .67, .48, h * .92, { t: 0, d: .1 }); } // what each end of the sun's way leads to
      gd(b, 'rug', 0, .4, 2.1, 1.1, '#ffffff', .006); blot(b, .04, .42, 1.3, .7, dk(T.red, .45)); tableAt(b, -.55, .55, .14, .66, .58);
    });
    const girl = person('girl', [0, 0, -.1]), g = new THREE.Group(); full = stand('meal', [0, .585, .4], .52); empty = stand('empty', [0, .585, .4], .52); steam = piece(full, 'steam', .2, [0, .27, -.01]); g.add(piece(new THREE.Group(), 'sun', .4, [0, -.2, 0])); put.add(g);
    return { speaker: girl, track: true, half: [1.62, 1.12], aim: .85, movers: [{ g, path: arc, w: .42, h: .42, cy: 0, pose(t) { full.visible = steam.visible = t < .5; empty.visible = t >= .5; } }] };
  },
  want() {
    solid((b) => { room(b, 1.5, 1.1, 1.95, lt(T.yellow, .6), { window: -1.2, rug: [-.62, .3, 1.35, 1] }); blot(b, -.62, .1, .8, .34, dk(T.red, .45)); shelfAt(b, .2, 1.45, -.72, -.22, .52, mix(T.green, T.yellow, .12)); });
    const girl = person('girl', [-.62, 0, .1]), hands = [-.62, .5, .24], things = [['meal', .46], ['jug', .36], ['ball', .33]].map(([c, w], i) => { const at = [.43 + i * .4, .525, -.42], g = stand(c, at, w); return { g, path: hopPath(at, hands), w, h: g.userData.h, cy: g.userData.h / 2 }; });
    return { speaker: girl, half: [1.62, 1.12], aim: .8, movers: things };
  },
  /** The same room and the same girl, with this table's food: sliced yam, a tray of everything, and the jug. Only opened by name (scenes.js, hidden). */
  ask() {
    solid((b) => { room(b, 1.5, 1.1, 1.95, lt(T.yellow, .6), { window: -1.2, rug: [-.62, .3, 1.35, 1] }); blot(b, -.62, .1, .8, .34, dk(T.red, .45)); shelfAt(b, .1, 1.46, -.72, -.22, .52, mix(T.green, T.yellow, .12)); });
    const girl = person('girl', [-.62, 0, .1]), hands = [-.62, .5, .24], things = [['yams', .42], ['tray', .54], ['jug', .34]].map(([c, w], i) => { const at = [[.34, .8, 1.25][i], .525, -.42], g = stand(c, at, w); return { g, path: hopPath(at, hands), w, h: g.userData.h, cy: g.userData.h / 2 }; });
    return { speaker: girl, half: [1.62, 1.12], aim: .8, movers: things };
  },
  bought() {
    solid((b) => { room(b, 1.5, 1.1, 1.95, lt(T.green, .66), { photo: .3, photo2: 1, rug: [-.62, .3, 1.35, 1] }); blot(b, -.62, .1, .8, .34, dk(T.red, .45)); shelfAt(b, .1, 1.45, -.72, -.22, .5, mix(T.red, T.earth, .5)); });
    const boy = person('boy', [-.62, 0, .1]), things = [['shoes', .46], ['ball', .33], ['trousers', .36]].map(([c, w], i) => { const at = [.36 + i * .43, .505, -.42], g = stand(c, at, w), h = g.userData.h; return { g, path: hopPath(at, [-.62, i === 2 ? .24 : .46, .24]), w, h, cy: h / 2 }; });
    return { speaker: boy, half: [1.62, 1.12], aim: .8, movers: things };
  },
  hungry() {
    solid((b) => { room(b, 1.5, 1.1, 1.95, lt(T.red, .68), { window: -.4, rug: [0, .35, 2.4, 1.2] }); blot(b, .04, .36, 2, .8, dk(T.red, .45)); tableAt(b, -.98, .98, .08, .64, .58); });
    const boy = person('boy', [-.6, 0, -.14]); person('girl', [.6, 0, -.14]); const L = [-.56, .585, .38], R = [.56, .585, .38], g = stand('meal', R, .48), e = stand('empty', L, .48); piece(g, 'steam', .2, [0, .25, -.01]);
    return { speaker: boy, track: true, half: [1.62, 1.12], aim: .8, movers: [{ g, path: hopPath(R, L, .3), w: .48, h: .28, cy: .14, pose(t) { e.position.set(lerp(L[0], R[0], t), L[1], L[2] - Math.sin(t * Math.PI) * .2); } }] };
  },
  tell() {
    solid((b) => {
      room(b, 1.9, 1.1, 2.1, lt(T.yellow, .58), { window: -1.0, rug: [-.42, .3, 1.7, 1.1] }); blot(b, -.42, 0, 1.6, .8, dk(T.red, .45)); blot(b, -1.42, .1, .75, .3);
      const c = mix(T.red, T.earth, .3); box(b, -.98, .1, 0, .84, -.62, -.46, c); box(b, -.9, .02, 0, .4, -.46, .02, lt(c, .12), { top: lt(c, .24) }); box(b, -1.02, -.9, 0, .56, -.62, .04, c); box(b, .02, .14, 0, .56, -.62, .04, c);
    });
    const father = person('father', [-1.42, 0, .06], { flip: 1 }), seat = (who, home, twins) => {
      const [cell, top, lapc, waist] = KIDS[who], sink = .42 - waist * 2.3 * 1, g = new THREE.Group(), laps = []; put.add(g); turners.push(g);
      for (const s of twins ? [-1, 1] : [0]) { const m = board(cell, CELLS[cell].mw, two); m.position.set(s * .23, 0, 0); if (s > 0) m.scale.x = -1; g.add(m); const l = board(lapc, CELLS[lapc].mw, two); l.position.set(s * .23, 0, .2); l.userData.body = m; g.add(l); laps.push(l); }
      const w = (twins ? .82 : CELLS[cell].mw * .9);
      return { g, shadow: shadow(g, w * 1.05, .28), path: hopPath(home, [-.44, 0, -.16], .3), w, h: top, cy: top / 2, pose(t) { const down = Math.max(0, (t - .8) / .2); for (const l of laps) { l.visible = t > .9; l.userData.body.position.y = sink * down; } } };
    };
    return { speaker: father, half: [2.02, 1.12], aim: .85, movers: [seat('boy', [.62, 0, .5]), seat('gran', [1.02, 0, -.52]), seat('girl', [1.42, 0, .4], true)] };
  },
  sit() {
    const c = mix(T.blue, T.white, .12);
    solid((b) => { room(b, 1.5, 1.1, 1.95, lt(T.yellow, .6), { photo: -.2, photo2: 1 }); blot(b, -.72, -.1, 1.1, .7); box(b, -1.08, -.36, 0, .92, -.52, -.38, c); box(b, -1.04, -.4, 0, .38, -.38, .02, lt(c, .12), { top: lt(c, .3) }); box(b, -1.14, -1.02, 0, .56, -.52, .04, c); box(b, -.42, -.3, 0, .56, -.52, .04, c); });
    const g = new THREE.Group(), body = board('boy', CELLS.boy.mw, two), lap = board('lapboy', CELLS.lapboy.mw, two), legs = board('crossed', CELLS.crossed.mw, two); lap.position.z = .2; legs.position.set(0, 0, .13); g.add(body, lap, legs); put.add(g); turners.push(g); g.userData = { top: 1.28 };
    return { speaker: g, track: true, half: [1.62, 1.12], aim: .75, movers: [{ g, shadow: shadow(g, .8, .36), path: hopPath([-.72, 0, -.16], [.68, 0, .3], .5), w: .5, h: 1.05, cy: .55, pose(t) { const a = Math.max(0, 1 - t / .2), z = Math.max(0, (t - .8) / .2); lap.visible = t < .1; legs.visible = t > .9; body.position.y = -.18 * a - .56 * z; g.userData.top = 1.28 + body.position.y; } }] };
  },
  table() {
    solid((b) => { room(b, 1.5, 1.1, 1.95, lt(T.blue, .62), { window: -.35 }); blot(b, -.3, .36, 1.2, .7); tableAt(b, -.75, .1, .06, .62, .56); blot(b, -1.12, -.12, .7, .3); shelfAt(b, .4, 1.45, -.95, -.45, .56, lt(mix(T.red, T.earth, .4), .1)); });
    const boy = person('boy', [-1.1, 0, -.16], { flip: 1 }), things = [['book', .36], ['key', .34], ['radio', .4]].map(([c, w], i) => { const at = [.58 + i * .35, .565, i === 1 ? -.55 : -.68], g = stand(c, at, w), h = g.userData.h; return { g, path: hopPath(at, [-.32, .565, .36]), w, h, cy: h / 2 }; });
    return { speaker: boy, half: [1.62, 1.12], aim: .75, movers: things };
  },
  home() {
    solid((b) => {
      yard(b, 1.8, 1.1, .7); const x0 = -1.62, x1 = -.1, z0 = -1.02, z1 = -.12, H = 2.02, w = lt(T.yellow, .5); // a house with its front open to us
      box(b, x0, x1, 0, .06, z0, z1 + .1, mix(T.grey, T.white, .3)); face(b, x0, .06, z0 + .03, 'z').wall(0, 0, x1 - x0, H - .06, lt(T.blue, .55)); face(b, x0 + .05, .06, z1, 'l').wall(0, 0, z1 - z0, H, lt(T.blue, .68)); face(b, x1 - .05, .06, z0, 'r').wall(0, 0, z1 - z0, H, lt(T.blue, .68)); face(b, x1, 0, z1, 'l').wall(0, 0, z1 - z0, H, w); face(b, x0, 0, z0, 'r').wall(0, 0, z1 - z0, H, w);
      for (const x of [x0, x1 - .12]) { const f = face(b, x, 0, z1 + .01, 'z'); f.wall(0, 0, .12, H, w); f.frame(0, 0, .12, H, .022); } const f = face(b, x0, .06, z0 + .04, 'z'); f.put('photo2', .16, 1.1, .24, .3, { d: .03 }); f.put('photo2', 1.14, 1.1, .24, .3, { d: .03 });
      const r = box(b, x0 - .14, x1 + .14, H, H + .17, z0 - .05, z1 + .2, T.red); for (let u = .14; u < x1 - x0 + .28; u += .16) r.z.ln(u, .01, u, .16, .014); for (let x = x0; x < x1 + .14; x += .16) gl(b, x, z0, x, z1 + .2, .014, T.black, 'line', H + .178);
      for (const [x, z, w] of [[-.8, .2, .62], [-.72, .5, .7], [-.6, .84, .78]]) gd(b, 'blot', x, z, w, .24, mix(T.grey, T.white, .6), .01);
    });
    stand('flowers', [.22, 0, -.72], .4); stand('flowers', [1.62, 0, .72], .34);
    const mk = (who, home) => { const g = person(who, home), top = KIDS[who][1]; return { g, shadow: shadow(g, CELLS[who].mw * .95, .26, dk(T.green, .1)), path: hopPath(home, [-.86, .065, -.36], .12), w: CELLS[who].mw * .8, h: top, cy: top / 2 }; }, boy = mk('boy', [.5, 0, .46]), dad = mk('father', [1.22, 0, -.1]);
    return { speaker: boy.g, half: [1.92, 1.16], aim: .95, movers: [boy, dad] };
  },
  cloth() {
    solid((b) => { yard(b, 1.5, 1.1, .95); gd(b, 'mud', -.86, .44, 1.05, .74, '#ffffff', .014); blot(b, -.12, -.38, .75, .3, dk(T.green, .15)); blot(b, .86, -.2, 1, .4, dk(T.green, .15)); for (const x of [.24, 1.4]) box(b, x - .03, x + .03, 0, 1.42, -.33, -.27, wood, { line: .012 }); face(b, .24, 1.38, -.3, 'z').ln(0, 0, 1.16, 0, .02, T.black, 0); });
    const girl = person('girl', [-.12, 0, -.42]), g = new THREE.Group(), hung = board('hung', .72, two), heap = board('heap', .74, two); g.add(hung, heap); put.add(g); turners.push(g); stand('flowers', [-1.24, 0, -.8], .4);
    return { speaker: girl, track: true, half: [1.62, 1.12], aim: .72, movers: [{ g, path: hopPath([-.86, .02, .44], [.82, .6, -.28], .35), w: .74, h: .6, cy: .35, pose(t) { hung.visible = t >= .5; heap.visible = t < .5; } }] };
  },
};

// ---- the stages, made once each
const made = {}; let S = null, id = null;
function stage(k) { if (made[k]) return made[k]; put = new THREE.Group(); turners = []; const s = MAKE[k](); Object.assign(s, { root: put, turners }); s.movers.forEach((m) => { m.t = 0; }); put.visible = false; scene.add(put); return (made[k] = s); }
const place1 = (m) => { m.g.position.copy(m.path(m.t)); if (m.shadow) m.shadow.position.y = m.shadow.userData.y - m.g.position.y; m.pose?.(m.t); };
const V = { yaw: 0, to: 0, v: 0, drag: null };
let dirty = true; const jobs = new Set();
/** Runs fn(0..1) over ms. key: a new job with the same key replaces the old one. */
export function run(ms, fn, key = null) { return new Promise((res) => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.res(); } if (reducedMotion()) ms = 1; jobs.add({ t: 0, ms, fn, key, res }); }); }
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const io = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** Put a stage up with its control at position i. */
export function show(k, i = 0) { const s = stage(k); if (S && S !== s) S.root.visible = false; for (const j of [...jobs]) { jobs.delete(j); j.res(); } S = s; id = k; s.root.visible = true; V.yaw = V.to = 0; V.v = 0; V.drag = null; snap(i); resize(); }
const targets = (i) => (S.track ? [i] : S.movers.map((_, n) => (n === i ? 1 : 0)));
function snap(i) { targets(i).forEach((t, n) => { S.movers[n].t = t; S.movers[n].g.rotation.z = 0; place1(S.movers[n]); }); dirty = true; }
/** The control goes to position i from wherever the hand left it. */
export const go = (i) => Promise.all(targets(i).map((t, n) => { const m = S.movers[n], a = m.t; return a === t ? null : run(170 + 330 * Math.abs(t - a), (k) => { m.t = lerp(a, t, io(k)); place1(m); }, 'm' + n); }));
/** The one who speaks rocks in small steps while the recording plays. */
export const talk = (ms) => { const m = S.speaker.children[0], own = S.speaker; return run(ms, (k) => { const s = Math.floor(k * ms / 100); own.rotation.z = k >= 1 ? 0 : Math.sin(s * 1.1) * .022; void m; }, 'talk'); };
export const hush = () => { for (const j of [...jobs]) if (j.key === 'talk') { jobs.delete(j); j.fn(1); j.res(); } dirty = true; };
/** Shows what can be moved: it hops a little where it stands. */
export const nudge = () => { const l = S.movers.map((m, n) => [m, n]).filter(([m]) => S.track || m.t < .5); l.forEach(([m, n], q) => setTimeout(() => { if (S.movers[n] !== m || V.drag) return; const y = m.path(m.t).y; run(460, (k) => { m.g.position.y = y + (k >= 1 ? 0 : Math.sin(k * Math.PI) * .13); }, 'm' + n); }, q * 140)); };

// ---- seeing
let W = 1, H = 1, dist = 8, pitch = .34, ratio = Math.min(2, devicePixelRatio || 1);
function fitCam(w, h) { cam.aspect = w / h; cam.fov = 30; cam.updateProjectionMatrix(); const half = Math.tan(cam.fov * Math.PI / 360), [x] = S.half; const wide = w > h * 1.05; pitch = wide ? .3 : .47; dist = Math.max((x + (wide ? .1 : -.14)) / (half * cam.aspect) + .9, 1.42 / half + .6); }
export function resize() { const r = view.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); R3.setPixelRatio(ratio); R3.setSize(W, H, false); if (S) fitCam(W, H); dirty = true; }
function place(y = V.yaw) { const d = dist * (1 + .1 * Math.abs(Math.sin(y))); cam.position.set(Math.sin(y) * Math.cos(pitch) * d, S.aim + Math.sin(pitch) * d, Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(0, S.aim, 0); cam.updateMatrixWorld(); for (const g of S.turners) g.rotation.y = y * .85; }
const P = new THREE.Vector3(), px = (v) => { P.copy(v).project(cam); return { x: (P.x + 1) / 2 * W, y: (1 - P.y) / 2 * H }; };
/** Where the speaker's head is, px in the view. */
export const head = () => px(V3(S.speaker.position.x, S.speaker.position.y + S.speaker.userData.top, S.speaker.position.z));
function rectAt(m, t) { const c = m.path(t), k = Math.cos(V.yaw * .85), s = Math.sin(V.yaw * .85); let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (const u of [-.5, .5]) for (const v of [-.5, .5]) { const p = px(V3(c.x + u * m.w * k, c.y + m.cy + v * m.h, c.z - u * m.w * s)); a = Math.min(a, p.x); b = Math.min(b, p.y); d = Math.max(d, p.x); e = Math.max(e, p.y); } return { x: a, y: b, w: d - a, h: e - b }; }
/** One area to touch for each position: the two places of a track, or the things themselves wherever they are now. */
export const areas = () => (S.track ? [0, 1].map((t) => rectAt(S.movers[0], t)) : S.movers.map((m) => rectAt(m, m.t)));

// ---- the hand: on the thing that moves it slides it along its way; on one of its places it calls it there; anywhere else it turns the stage
const LEAST = 92, gap = (r, x, y) => { const w = Math.max(LEAST, r.w), h = Math.max(LEAST, r.h), cx = r.x + r.w / 2, cy = r.y + r.h / 2; return Math.max(Math.abs(x - cx) / w, Math.abs(y - cy) / h) * 2; };
const nearest = (l, x, y) => { let b = -1, d = 1; l.forEach((r, i) => { const inside = x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h, k = gap(r, x, y) - (inside ? 1 : 0); if (k < d) { d = k; b = i; } }); return b; };
/** The place along a mover's way nearest to a point on the screen. */
function along(m, x, y, from) { let best = 0, d = 1e9; for (let i = 0; i <= 40; i++) { const t = i / 40, c = m.path(t); c.y += m.cy; const p = px(c), e = Math.hypot(p.x - x, p.y - y) + Math.abs(t - from) * 6; if (e < d) { d = e; best = t; } } return best; }
/** onPick(i): the control has been left at position i, or touched there. onGrab: a hand is on it. */
export function hand({ onPick, onGrab }) {
  const at = (e) => { const r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  view.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || V.drag || !S) return; const [x, y] = at(e), l = S.movers.map((m) => rectAt(m, m.t)), n = nearest(l, x, y), stop = n < 0 && S.track ? nearest(areas(), x, y) : -1;
    V.drag = { id: e.pointerId, x, y, n, stop, far: false, yaw: V.to, lx: x, lt: e.timeStamp, t0: n >= 0 ? S.movers[n].t : 0 }; V.v = 0; try { view.setPointerCapture(e.pointerId); } catch {}
    if (n >= 0) { const m = S.movers[n], c = m.path(m.t); c.y += m.cy; const p = px(c); V.drag.ox = p.x - x; V.drag.oy = p.y - y; for (const j of [...jobs]) if (j.key === 'm' + n) { jobs.delete(j); j.res(); } place1(m); dirty = true; }
  });
  view.addEventListener('pointermove', (e) => {
    const d = V.drag; if (!d || d.id !== e.pointerId) return; const [x, y] = at(e); if (!d.far && Math.hypot(x - d.x, y - d.y) > 9) { d.far = true; if (d.n >= 0) onGrab(); } if (!d.far) return;
    if (d.n >= 0) { const m = S.movers[d.n]; m.t = along(m, x + d.ox, y + d.oy, m.t); place1(m); if (!S.track) S.movers.forEach((o, i) => { if (i !== d.n && o.t > 0 && m.t > .5) go2(i, 0); }); dirty = true; return; } // the thing that was there makes room
    const k = 2 / Math.min(W, 620); V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (x - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (x - d.lx) / ms * 1000 * k * .4; d.lx = x; d.lt = e.timeStamp;
  });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0;
    if (d.n >= 0) { const m = S.movers[d.n]; if (S.track) return onPick(d.far ? Math.round(m.t) : 1 - Math.round(d.t0)); return onPick(!d.far || (d.t0 > .5 ? true : m.t > .4) ? d.n : -1); } // -1: let go too soon, so everything goes back to where it was
    if (d.stop >= 0 && !d.far) onPick(d.stop); };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
}
const going = new Set(); function go2(n, t) { if (going.has(n)) return; going.add(n); const m = S.movers[n], a = m.t; run(260, (k) => { m.t = lerp(a, t, io(k)); place1(m); }, 'm' + n).then(() => going.delete(n)); }

// ---- small pictures of every scene for the list, drawn by the scenes themselves
export async function pictures(ids, w = 360, h = 270) {
  const out = {}, was = id; for (const k of ids) { show(k, 0); R3.setPixelRatio(1); R3.setSize(w, h, false); fitCam(w, h); dist *= .93; place(.12); R3.render(scene, cam); out[k] = canvas.toDataURL('image/jpeg', .85); await wait(0); }
  if (was) show(was); else { S.root.visible = false; S = null; id = null; } resize(); return out;
}

// ---- the loop: draws only when something moved
export const STAT = { paintMs: 0, frames: [], info: () => R3.info.render, ratio: () => ratio, bench(n = 40) { const p = new Uint8Array(4), c = R3.getContext(), out = []; for (let i = 0; i < n; i++) { const t = performance.now(); place(-LIMIT + 2 * LIMIT * i / n); R3.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, p); out.push(performance.now() - t); } dirty = true; return out.sort((a, b) => a - b); } };
let last = 0, slow = 0, onDraw = () => {}; export const whenDrawn = (fn) => { onDraw = fn; }; export const spin = (y) => { V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); dirty = true; };
export const state = () => ({ id, yaw: V.yaw, ts: S?.movers.map((m) => +m.t.toFixed(2)), busy: jobs.size, held: !!V.drag });
function frame(t) {
  requestAnimationFrame(frame); const gapMs = t - last, dt = Math.min(50, gapMs); last = t; if (!S) return; const c0 = performance.now();
  if (!V.drag && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 110)); dirty = true; }
  const live = jobs.size > 0; for (const j of [...jobs]) { j.t += Math.min(300, gapMs); const k = Math.min(1, j.t / j.ms); if (!jobs.has(j)) continue; if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); }
  if (!dirty && !live) { slow = 0; return; } dirty = false; place(); R3.render(scene, cam); onDraw();
  STAT.frames.push([gapMs, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift(); slow = gapMs > 30 && gapMs < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); }
}
addEventListener('resize', resize); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);
void rg; void Fr;

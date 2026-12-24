// The house on its round stage: four rooms back to back, like a revolving set, and everybody in it. Knows the hour, but nothing about words.
import { THREE, Build, Fr, face, box, gl, gd, board, texture, rg } from './kit.js';
import { WHO, paintFigures } from './figures.js';
import { DAY, FROM, TO } from './day.js';
import { reducedMotion } from '../engine/engine.js';
const R = 2.6, DISC = 3.02, H = 1.92, Q = Math.PI / 2, canvas = document.getElementById('c'), t0 = performance.now();
const sheet = paintSheet(), tex = texture(sheet.canvas), figs = paintFigures(), FR = figs.FR, ftex = texture(figs.canvas), paintMs = Math.round(performance.now() - t0);
const gl_ = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); gl_.outputColorSpace = 'srgb-linear';
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 60);

// ---- the hour is paint, not light: each place has one colour that is laid over it, and the sky has its own
const ZONES = ['front', 'kitchen', 'out', 'bed', 'sky'], tint = Object.fromEntries(ZONES.map((z) => [z, new THREE.Color(1, 1, 1)])), mats = {};
function mat(zone, fig = false, both = true, disc = false) {
  const key = zone + fig + both + disc; if (mats[key]) return mats[key];
  const m = new THREE.MeshBasicMaterial({ map: fig ? ftex : tex, vertexColors: !fig, alphaTest: .5, side: both ? THREE.DoubleSide : 0 }); m.alphaToCoverage = true; m.color = tint[zone];
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = min(diffuseColor.rgb / max(diffuseColor.a, .02), diffuse);' + (disc ? `\n if (length(vAt) > ${DISC.toFixed(3)}) discard;` : ''));
    if (disc) { s.vertexShader = 'varying vec2 vAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAt = position.xz;'); s.fragmentShader = 'varying vec2 vAt;\n' + s.fragmentShader; } };
  m.customProgramCacheKey = () => 'day' + disc; return (mats[key] = m);
}
const rgb1 = (h) => hex(h).map((v) => v / 255), KEYS = { // hour: rooms, bedroom, outside, sky
  6: ['#e6d8dc', '#cfc4d6', '#c9bccb', '#efc3a4'], 7.5: ['#fff8ee', '#fff6ea', '#fbeedd', '#e3dcc4'], 9.5: ['#ffffff', '#ffffff', '#ffffff', '#c4dbe0'], 14.5: ['#ffffff', '#ffffff', '#ffffff', '#b4d3de'], 16.8: ['#fff8ea', '#fff8ea', '#fff0d8', '#dcd6b4'], 18.3: ['#fbe3c4', '#e8cdbd', '#e8b699', '#e39a6e'], 19.2: ['#ffeccb', '#a9a3c4', '#8d92bd', '#58608c'], 20.2: ['#ffe8c4', '#ffe9c6', '#7f8abb', '#2d3d68'], 22: ['#efd9b8', '#ffe4bd', '#7884b8', '#202e54'] };
const HRS = Object.keys(KEYS).map(Number).sort((a, b) => a - b), DARK = rgb1('#7a82b2'), CLEAR = new THREE.Color(); let lampOn = 1;
export const skyAt = (h) => { let i = HRS.findIndex((k) => k >= h); if (i < 1) i = 1; const a = HRS[i - 1], b = HRS[i], k = Math.max(0, Math.min(1, (h - a) / (b - a))); return KEYS[a].map((c, n) => { const p = rgb1(c), q = rgb1(KEYS[b][n]); return p.map((v, j) => v + (q[j] - v) * k); }); };
function light(h) { const [front, bed, out, sky] = skyAt(h), dim = Math.max(0, Math.min(1, (h - 20) / .3)); tint.front.setRGB(...front.map((v, i) => v + (DARK[i] - v) * dim * .8)); tint.kitchen.setRGB(...front); tint.bed.setRGB(...bed.map((v, i) => (h > 20 ? DARK[i] + (v - DARK[i]) * lampOn : v))); tint.out.setRGB(...out); tint.sky.setRGB(...sky); gl_.setClearColor(CLEAR.copy(tint.sky).multiplyScalar(.955), 1); }

// ---- the four rooms, each built with its corner at the middle of the stage
const wood = mix(T.earth, T.yellow, .2), white = lt(T.grey, .75), G = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); g.rotation.y = i * Q; scene.add(g); return g; }), ROOMZ = ['front', 'kitchen', 'out', 'bed'], D0 = 1.86, D1 = 2.42, DH = 1.5; // the doorways: from, to, height
const cos4 = [1, 0, -1, 0], sin4 = [0, 1, 0, -1], W = (i, x, z) => [x * cos4[i] + z * sin4[i], -x * sin4[i] + z * cos4[i]], center = (i) => Math.PI / 4 + i * Q;
const add = (i, b, zone = ROOMZ[i], both = false, disc = false) => { const m = b.mesh(mat(zone, false, both, disc)); G[i].add(m); solids.push(m); return m; }, solids = [], turners = [];
function wall(f, c, door) { const base = (u, w) => { f.put('solid', u, 0, w, .1, { tint: T.white, d: .012 }); f.ln(u, .1, u + w, .1, .016); f.ln(u, 0, u + w, 0, .022); }; if (door) { const [a, b] = door; f.wall(0, 0, a, H, c); f.wall(b, 0, R - b, H, c, { tile: 2 }); f.wall(a, DH, b - a, H - DH, c, { tile: 2 }); base(0, a); base(b, R - b); for (const q of [[a - .05, 0, .06, DH + .05], [b - .01, 0, .06, DH + .05], [a - .05, DH, b - a + .1, .06]]) { f.put('solid', ...q, { tint: T.white, d: .02 }); f.frame(...q, .012, T.black, .026); } } else { f.wall(0, 0, R, H, c); base(0, R); } f.ln(0, H, R, H, .045); f.ln(0, 0, 0, H, .02); f.ln(R, 0, R, H, .03); }
/** The left wall read from the corner outward: u is measured from the corner on both walls. */
const leftFace = (b) => { const f = new Fr(b, [0, 0, 0], [0, 0, 1], [1, 0, 0]); const q = f.b.q; f.b = { q: (a, b2, c, d, cell_, t, o = {}) => q.call(b, b2, a, d, c, cell_, t, o) }; return f; };
function floor(i, cell_, s = .87) { const b = new Build(), n = Math.ceil(DISC / s); for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) if (Math.hypot(x * s, z * s) < DISC) gd(b, cell_, s * (x + .5), s * (z + .5), s, s, '#ffffff', 0); add(i, b, ROOMZ[i], false, true); }
const shadow = (b, x, z, w, d, c = mix('#d9c7a4', T.black, .4)) => gd(b, 'blot', x + .05, z, w, d, c, .008);
const deco = (i, cell_, x, y, z, w) => { const g = new THREE.Group(), m = board(cell_, w, mat(ROOMZ[i])); g.position.set(x, y, z); g.add(m); G[i].add(g); turners.push([g, i]); solids.push(m); return g; };
const pane = (b, f, u, v, w, h) => { f.frame(u, v, w, h, .035, T.black, .024); f.put('solid', u - .07, v - .07, w + .14, .06, { tint: T.white, d: .04 }); f.ln(u - .07, v - .07, u + w + .07, v - .07, .018, T.black, .05); };
let tvOn, handH, handM, clockG, leafL, leafR, lampA, lampB, puddle;
{ // 0: sitting room
  floor(0, 'floor'); const b = new Build(), c = lt(T.yellow, .6), B = face(b, 0, 0, 0, 'z'), L = leftFace(b); wall(B, c, [D0, D1]); wall(L, lt(c, .12), [D0, D1]);
  gd(b, 'rug', 1.3, 1.28, 1.5, 1.35, '#ffffff', .006); shadow(b, .4, 1.15, 1, 1.7); shadow(b, 1, .3, 1.3, .6); shadow(b, 1.36, 1.26, .9, .8, dk(T.red, .45));
  const so = mix(T.green, T.yellow, .12); box(b, .03, .22, 0, .66, .36, 1.94, so); box(b, .2, .6, 0, .3, .46, 1.84, lt(so, .1)); box(b, .03, .6, 0, .44, .3, .44, so); box(b, .03, .6, 0, .44, 1.86, 2.0, so); { const f = face(b, .23, .32, 1.8, 'l'); f.put('cushion', .02, 0, .36, .32, { d: .03 }); f.put('cushion', .92, 0, .36, .32, { d: .03 }); }
  box(b, .46, 1.48, 0, .34, .03, .36, wood, { cell: 'plank' }); box(b, .52, 1.42, .38, .96, .1, .15, T.black, { line: .012 }).z.put('tvoff', .012, .012, .876, .556, { t: 0, d: .006 });
  box(b, .98, 1.68, .27, .34, .92, 1.56, wood, { cell: 'plank', topCell: 'plank' }); for (const x of [1.02, 1.58]) for (const z of [.96, 1.46]) box(b, x, x + .06, 0, .27, z, z + .06, dk(wood, .25), { line: .01 });
  L.put('photo', .72, 1.05, .56, .45, { t: .04, d: .03 }); L.put('photo2', 1.38, 1.1, .29, .36, { t: .04, d: .03 }); add(0, b);
  const s = new Build(); face(s, .52, .38, .15, 'z').put('tvon', .012, .012, .876, .556, { t: 0, d: .012 }); tvOn = add(0, s); tvOn.visible = false; deco(0, 'plant', .24, 0, .2, .42);
  clockG = new THREE.Group(); clockG.position.set(.98, 1.42, .02); G[0].add(clockG); const dial = board('dial', .44, mat('front')); dial.geometry.translate(0, -.22, 0); clockG.add(dial); solids.push(dial); const hand = (w, l, c2) => { const h = new Build(); h.q([-w, -.03, 0], [w, -.03, 0], [w, l, 0], [-w, l, 0], 'solid', c2); const m = h.mesh(mat('front')); m.position.z = .012; clockG.add(m); return m; }; handH = hand(.012, .09, T.black); handM = hand(.008, .135, T.red); }
{ // 1: kitchen
  floor(1, 'floor'); const b = new Build(), c = mix(lt(T.blue, .6), T.white, .25), B = face(b, 0, 0, 0, 'z'), L = leftFace(b); wall(B, c, [D0, D1]); wall(L, c, [D0, D1]);
  for (let i = 0; i < 4; i++) B.put('tiles', .06 + i * .435, .66, .435, .5, { d: .014 }); B.ln(.06, 1.17, 1.8, 1.17, .018, T.black, .02); shadow(b, .95, .6, 1.8, .5);
  const r = box(b, .52, 1.76, 0, .66, .02, .52, T.white, { top: mix(T.grey, T.black, .28) }).z; for (const u of [.04, .9]) { r.put('solid', u, .08, .32, .5, { tint: T.yellow, d: .012 }); r.frame(u, .08, .32, .5, .014); r.ln(u + .26, .34, u + .26, .46, .025, T.black, .03); } r.put('oven', .4, .03, .46, .6, { d: .014 }); gd(b, 'hob', 1.2, .27, .46, .42, '#ffffff', .672);
  const fr = box(b, .03, .47, 0, 1.3, .03, .5, lt(T.blue, .3)); fr.z.ln(0, .82, .44, .82, .02); fr.z.ln(.07, .55, .07, .76, .03, T.white, .02); fr.z.ln(.07, .88, .07, 1.06, .03, T.white, .02); fr.l.ln(0, .82, .47, .82, .02);
  box(b, .62, 1.7, 1.38, 1.42, .02, .24, wood, { cell: 'plank', line: .012 });
  for (const [x, c2] of [[.72, T.red], [.9, T.blue], [1.5, T.yellow]]) box(b, x - .04, x + .04, 1.42, 1.51, .09, .17, c2, { line: .01 }); box(b, 1.08, 1.32, 1.42, 1.47, .04, .2, T.white, { line: .01 }); add(1, b); const pot = new THREE.Group(), pm = board('pot', .4, mat('kitchen')); pot.add(pm); pot.position.set(1.22, .68, .3); G[1].add(pot); turners.push([pot, 1]); solids.push(pm);
  // the door stands open against the wall; what is behind it can only be seen from the side
  const d = new Build(); face(d, 0, 0, 0, 'z').put('door', 0, 0, .52, DH - .02, { t: 0, d: 0 }); const leaf = d.mesh(mat('kitchen')); leaf.position.set(.05, .01, D0 - .03); leaf.rotation.y = Math.PI / 2 - .3; G[1].add(leaf); solids.push(leaf);
  const p = new Build(); p.q([-.42, 0, .26], [.42, 0, .26], [.42, 0, -.26], [-.42, 0, -.26], 'spill'); puddle = p.mesh(mat('kitchen')); puddle.position.set(1.42, .012, 1.86); G[1].add(puddle); }
{ // 2: the yard. The house stands on the left; on the right the compound wall, the gate, and the street beyond it
  floor(2, 'paver', .8); const b = new Build(), c = lt(T.yellow, .34), L = leftFace(b), B = face(b, 0, 0, 0, 'z'); wall(L, c, [D0, D1]); L.put('solid', 0, 0, D0 - .06, .3, { tint: mix(T.red, T.earth, .3), d: .014 }); L.ln(0, .3, D0 - .06, .3, .018); L.put('shutter', .98, .72, .56, .66, { t: 0, d: .02 }); pane(b, L, .98, .72, .56, .66);
  B.put('city', 0, .18, R, H - .2, { t: 0, d: .012 }); B.ln(0, 0, 0, H, .03, T.black, .03); B.ln(R, 0, R, H, .03, T.black, .03); B.ln(0, H, R, H, .02, T.black, .02);
  const lawn = (x, z, w, d) => gd(b, 'lawn', x, z, w, d, '#ffffff', .005); lawn(.52, .5, 1.02, .98); for (const q of [[.01, .99, 1.03, .99], [1.03, .99, 1.03, .01]]) gl(b, ...q, .02, T.black, 'line', .01); shadow(b, .56, .52, 1.3, .8, mix(T.green, T.black, .25)); shadow(b, 2.26, .56, .8, .3, mix('#cdb596', T.black, .3));
  const wc = lt(T.red, .46); box(b, .02, 1.08, 0, .84, .03, .12, wc, { top: T.white }); box(b, 2.02, R, 0, .84, .03, .12, wc, { top: T.white }); for (const x of [1.04, 1.92]) box(b, x, x + .13, 0, 1.12, .02, .16, T.white, { top: T.red });
  add(2, b); const s = new Build(); face(s, 0, 0, 0, 'z').put('solid', 0, 0, R, H, { t: 0, d: .006 }); add(2, s, 'sky'); const leaf = (x, sgn) => { const q = new Build(); q.q([0, 0, 0], [sgn * .375, 0, 0], [sgn * .375, .98, 0], [0, .98, 0], 'gate', '#ffffff', { fx: sgn < 0 }); const m = q.mesh(mat('out')); m.position.set(x, .03, .1); G[2].add(m); solids.push(m); return m; }; leafL = leaf(1.17, 1); leafR = leaf(1.92, -1);
  deco(2, 'tree', .52, 0, .5, 1.66); const rk = deco(2, 'rack', 2.28, 0, .5, .82), tw = board('towel', .2, mat('out')); tw.position.set(-.27, .4, .012); rk.add(tw); const sh = figure('shirt', 'out'); sh.position.set(.25, .42, .012); rk.add(sh); }
{ // 3: bedroom
  floor(3, 'board'); const b = new Build(), c = mix(lt(T.green, .62), T.white, .3), B = face(b, 0, 0, 0, 'z'), L = leftFace(b); wall(B, c, [D0, D1]); wall(L, lt(c, .14)); shadow(b, 1.2, .5, 1.5, .5, mix(T.earth, T.black, .4)); shadow(b, .5, 1.3, .7, 1.4, mix(T.earth, T.black, .4));
  const fr = mix(T.earth, T.yellow, .35); for (const y of [.3, .88]) { box(b, .62, 1.78, y, y + .08, .04, .62, fr, { cell: 'plank', line: .014 }); box(b, .66, 1.74, y + .08, y + .14, .06, .6, T.white, { line: .012 }); } for (const x of [.58, 1.74]) for (const z of [.02, .58]) box(b, x, x + .06, 0, 1.36, z, z + .06, fr, { line: .012 }); box(b, .62, 1.76, 1.2, 1.25, .6, .63, fr, { line: .012 }); // bunks
  box(b, .04, .62, .14, .24, .68, 1.88, fr, { cell: 'plank', line: .014 }); box(b, .06, .6, .24, .36, .7, 1.86, T.white, { line: .012 }); box(b, .03, .64, 0, .56, 1.86, 1.92, fr, { line: .014 }); box(b, .03, .64, 0, .62, .62, .68, fr, { line: .014 });
  box(b, .06, .5, 0, .6, .06, .46, wood, { cell: 'plank' }); L.put('solid', 2.0, .02, .5, 1.42, { tint: mix(T.blue, T.white, .3), d: .1 }); L.frame(2.0, .02, .5, 1.42, .02, T.black, .11); L.ln(2.25, .02, 2.25, 1.42, .016, T.black, .11); for (const u of [2.2, 2.3]) L.ln(u, .66, u, .8, .025, T.yellow, .12); gd(b, 'rug', 1.5, 1.6, 1.0, .8, '#ffffff', .006); add(3, b);
  const o = new Build(), Lo = leftFace(o); Lo.put('street', .86, .84, .86, .72, { t: 0, d: .014 }); add(3, o, 'out'); const f = new Build(), Lf = leftFace(f); pane(f, Lf, .86, .84, .86, .72); Lf.ln(1.29, .84, 1.29, 1.56, .025, T.white, .03); Lf.ln(.7, 1.66, 1.88, 1.66, .035, mix(T.earth, T.black, .4), .09); Lf.put('curtain', .68, .72, .24, .96, { t: 0, d: .08 }); Lf.put('curtain', 1.66, .72, .24, .96, { t: 0, d: .08, fx: 1 });
  const bz = face(f, 0, 0, .64, 'z'); bz.put('quilt', .7, 1.0, .72, .24, { d: 0, t: 0 }); bz.put('quilt2', .7, .42, .72, .24, { d: 0, t: 0 }); new Fr(f, [.63, 0, 1.86], [0, 0, -1], [1, 0, 0]).put('quilt', .02, .32, .74, .24, { d: 0, t: 0 }); add(3, f, 'bed', true);
  const lg = new THREE.Group(); lampA = board('lamp', .3, mat('bed')); lampB = board('lampoff', .3, mat('bed')); lg.add(lampA, lampB); lg.position.set(.3, .6, .28); G[3].add(lg); turners.push([lg, 3]); solids.push(lampA); }
{ // the edges of the set: the tops and the ends of the walls, and the rim of the stage
  const b = new Build(); for (let i = 0; i < 4; i++) { const p = (r, s, y) => { const [x, z] = W(i, r, s); return [x, y, z]; }; b.q(p(0, .035, H), p(R, .035, H), p(R, -.035, H), p(0, -.035, H), 'solid', T.white); b.q(p(R + .002, .035, 0), p(R + .002, -.035, 0), p(R + .002, -.035, H), p(R + .002, .035, H), 'solid', lt(T.grey, .5)); }
  const n = 72, e = dk(mix(T.earth, T.black, .25), .1); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, c = (i + 1) / n * 6.2832, P = (q, r, y) => [Math.sin(q) * r, y, Math.cos(q) * r]; b.q(P(a, DISC, -.2), P(c, DISC, -.2), P(c, DISC, 0), P(a, DISC, 0), 'plaster', i % 2 ? e : mix(e, T.earth, .25)); b.q(P(a, DISC, .006), P(c, DISC, .006), P(c, DISC - .035, .006), P(a, DISC - .035, .006), 'solid', T.black); b.q(P(a, DISC + .004, -.2), P(c, DISC + .004, -.2), P(c, DISC + .004, -.17), P(a, DISC + .004, -.17), 'solid', T.black); }
  const m = b.mesh(mat('out')); scene.add(m); solids.push(m); }
// the painted sky, the sun and the moon turn with us, so the hour can be read from every side
const sky = new THREE.Group(); scene.add(sky); { const b = new Build(), f = new Fr(b, [-14, -9, 0], [1, 0, 0], [0, 0, 1]); for (let i = 0; i < 34; i++) { const x = rg(-2, 24), y = rg(0, 20), w = rg(3, 7); for (let k = 0; k < 3; k++) f.put('line', x + rg(-1.2, 1.2), y + k * .3, w * rg(.6, 1), rg(.35, .8), { t: 0, tint: k % 2 ? '#fafafa' : '#ffffff', d: (i * 3 + k) * .002 }); }; const m = b.mesh(mat('sky')); m.renderOrder = -1; sky.add(m); }
const flat1 = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: .5, side: 2 }), orb = (c, w, t) => { const m = board(c, w, flat1, { tint: t }); m.geometry.translate(0, -w / 2, 0); scene.add(m); return m; }, sun = orb('disc', 1.15, '#f0c25a'), moon = orb('moon', 1.05, '#f3ecd6'), stars = Array.from({ length: 26 }, () => { const m = orb('disc', rg(.05, .11), '#f3ecd6'); m.userData.at = [rg(-1, 1), rg(.42, .98)]; return m; }), far = (m, x, y) => { m.position.set(x, y, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(17).add(cam.position); m.quaternion.copy(cam.quaternion); };

// ---- the people and things that move
function geo(n) { const f = FR[n]; if (!f) throw Error('no board ' + n); if (f.g) return f.g; const g = new THREE.BufferGeometry(), A = THREE.Float32BufferAttribute, [u0, v0, u1, v1] = f.uv, a = f.x0, b = f.y0; g.setAttribute('position', new A([a, b, 0, a + f.w, b, 0, a + f.w, b + f.h, 0, a, b + f.h, 0], 3)); g.setAttribute('uv', new A([u0, v0, u1, v0, u1, v1, u0, v1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeBoundingSphere(); return (f.g = g); }
function figure(n, zone) { return new THREE.Mesh(geo(n), mat(zone, true)); }
const people = {}, events = DAY.map((e, n) => ({ ...e, n, p: 0 }));
function person(id) { return (people[id] ??= (() => { const m = new THREE.Mesh(geo('ball'), mat('out', true)); m.visible = false; scene.add(m); solids.push(m); const q = { id, m, on: false, room: 0, x: 0, z: 0, path: [], ev: null, p: 0, h: .4, live: !!WHO[id] }; m.userData.fig = q; return q; })()); }
const hints = {}, hintOf = (e) => (hints[e.n] ??= (() => { const m = board('hint', .23, flat1); m.visible = false; scene.add(m); m.raycast = () => {}; return m; })());
const LINE = { 3: 0, 0: 1, 1: 2, 2: 3 }, AT = [3, 0, 1, 2], DR = 2.14; // bedroom, sitting room, kitchen, yard: a door between each and the next
/** The way from one place to another, through the doors. */
function route(a, b) { const out = []; let i = LINE[a.room]; const j = LINE[b.room], step = Math.sign(j - i); while (i !== j) { const r = AT[i], n = AT[i + step]; out.push(step > 0 ? { room: r, x: DR, z: .06, hall: n } : { room: r, x: .06, z: DR, hall: n }); i += step; } out.push({ room: b.room, x: b.x, z: b.z }); return out; }
export const castOf = (e, id) => e.cast?.[id];
export const S = { hour: FROM, paused: false, focus: null };
const active = (e) => S.hour >= e.from && S.hour < e.to || (e.key === 'broom' && S.hour < 7.1);
/** Who is where at this hour. snap: put them there at once (the day was moved by hand, or has just begun). */
function assign(snap) {
  const want = {}; for (const e of events) if (active(e)) for (const [id, c] of Object.entries(e.cast || {})) if (!c.from || S.hour >= c.from) want[id] = e;
  for (const [id, e] of Object.entries(want)) { const q = person(id); if (q.ev === e) continue; const c = e.cast[id], was = q.on; q.ev = e; q.p = 0; const goal = { room: e.room, x: c.at[0], z: c.at[1] };
    if (snap || !q.live || !was || e.gate && id === e.main || c.act(0).bed) { if (!snap && q.live && !was && !e.gate && !c.act(0).bed && S.hour > FROM + .1) { const side = e.room === 2 ? { x: .06, z: DR } : { x: DR, z: .06 }; Object.assign(q, { room: e.room, ...side }); q.path = [goal]; } else { Object.assign(q, goal); q.path = []; } } else { q.path = route(q, goal); } q.on = true; }
  for (const q of Object.values(people)) if (q.on && !want[q.id]) { q.ev = null; if (snap || !q.live) { q.on = false; q.path = []; } else if (!q.leaving) { q.leaving = true; q.path = q.room === 3 && S.hour > 12 ? [{ room: 3, x: DR, z: .06 }] : route(q, { room: 2, x: 1.55, z: .1 }); } } else q.leaving = false;
}
const DEG = (i, r) => center(i) + (r === 'l' ? Math.PI / 4 : r === 'z' ? -Math.PI / 4 : 0), wrap = (a) => a - Math.round(a / 6.28318) * 6.28318;
function put(q, dt) {
  q.m.visible = q.on; if (!q.on) return; let f, o = {}, x = q.x, z = q.z, y = 0; const e = q.ev;
  if (q.path.length) { // on the way: they walk, and the door does not stop them
    const t = q.path[0], sp = 1.5 * dt, d = Math.hypot(t.x - q.x, t.z - q.z); q.walk = (q.walk || 0) + dt; if (d <= sp) { q.x = t.x; q.z = t.z; q.path.shift(); if (t.hall !== undefined) { const n = t.hall, right = t.x > t.z; q.room = n; q.x = right ? .06 : DR; q.z = right ? DR : .06; } if (!q.path.length) { q.p = 0; if (q.leaving) { q.on = false; q.leaving = false; q.m.visible = false; return; } } } else { q.x += (t.x - q.x) / d * sp; q.z += (t.z - q.z) / d * sp; }
    x = q.x; z = q.z; const nxt = q.path[0] || t, right = (nxt.x - x) - (nxt.z - z); f = `${q.id}_go${right >= 0 ? 'R' : 'L'}${Math.floor(q.walk / .2) % 2}`; y = Math.abs(Math.sin(q.walk * 15.7)) * .02;
  } else if (e) { q.p += dt; const p = e.loop ? q.p % e.loop : q.p, r = e.cast[q.id].act(p); if (typeof r === 'string') f = r; else { o = r; f = r.f; } x += o.x || 0; z += o.z || 0; y = o.y || 0; if (o.bed) { x = o.bed.at[0]; z = o.bed.at[1]; y += o.bed.y; } } else return;
  if (o.hide) { q.m.visible = false; return; }
  const [wx, wz] = W(q.room, x, z), m = q.m; if (q.f !== f) { q.f = f; m.geometry = geo(f); } m.material = mat(ROOMZ[q.room], true); m.position.set(wx, y, wz); m.scale.y = o.sy || 1; const d = wrap(V.yaw - center(q.room)); m.rotation.set(0, o.bed ? DEG(q.room, o.bed.r) : center(q.room) + d * .85, o.r || 0, 'YXZ'); q.top = y + (o.bed ? .28 : FR[f].h + FR[f].y0); q.h = FR[f].h;
}
const walking = (e) => people[e.main]?.path.length > 0;
/** The act again from its beginning, wherever they had got to. */
export function replay(e) { for (const id of Object.keys(e.cast || {})) { const q = people[id]; if (!q || q.ev !== e) continue; if (q.path.length) { const g = q.path.at(-1); q.room = e.room; q.x = g.x; q.z = g.z; q.path = []; } q.p = e.t0 || 0; } e.p = 0; tick0 = 0; }
let tick0 = 9;
function world(dt) {
  for (const q of Object.values(people)) put(q, dt); let spill = 0, lamp = S.hour < 19.6 && S.hour > 6.6 ? 0 : S.hour > 19.6 ? 1 : 0, gate = 0, tv = false;
  for (const e of events) { if (!active(e)) continue; const q = people[e.main]; if (e.spill) spill = q.path.length ? (e.key === 'wipe' ? 1 : 0) : e.spill(q.p); if (e.lamp) lamp = q.path.length ? 1 : e.lamp(q.p); if (e.gate) gate = Math.max(gate, q.p < 2.6 ? Math.min(1, q.p * 3) * Math.min(1, (2.6 - q.p) * 3) : 0); if (e.tv) tv = true; }
  for (const q of Object.values(people)) if (q.leaving && q.room === 2 && q.x > 1.1 && q.z < .7) gate = 1; if (S.hour > 12.55 && S.hour < 12.6) spill = 1;
  puddle.visible = spill > .02; puddle.scale.setScalar(Math.max(.02, spill)); gateA += (gate - gateA) * Math.min(1, dt * 9); leafL.rotation.y = -1.45 * gateA; leafR.rotation.y = 1.45 * gateA; tvOn.visible = tv; lampOn = lamp; lampA.visible = lamp > .5 && S.hour > 12; lampB.visible = !lampA.visible;
  tick0 += dt; const tock = tick0 < 2.4 ? Math.sin(tick0 * 13) * .05 * (1 - tick0 / 2.4) : 0; clockG.rotation.z = tock; handM.rotation.z = -(S.hour % 1) * 6.2832; handH.rotation.z = -(S.hour % 12) / 12 * 6.2832;
  const a = (S.hour - 6) / 12.6; sun.visible = a < 1; moon.visible = S.hour > 18.9; stars.forEach((s, i) => { s.visible = S.hour > 19 + (i % 9) * .1; }); light(S.hour);
}
let gateA = 0;

// ---- turning the stage, and leaning in to somebody
const V = { yaw: center(0) - .5, to: center(0), v: 0, drag: null, near: 0, zoom: 1 }, aimAt = new THREE.Vector3(), look = { x: 0, y: .7, z: 0, k: 0 };
export const view = { get yaw() { return V.yaw; }, jump(y) { V.v = 0; V.yaw = V.to = y; }, turnTo(y) { V.v = 0; V.to = V.yaw + wrap(y - V.yaw); if (reducedMotion()) V.yaw = V.to; }, room: () => ((Math.round((V.yaw - Math.PI / 4) / Q) % 4) + 4) % 4, center, get still() { return !V.drag && Math.abs(V.to - V.yaw) < .01 && Math.abs(look.k - (S.focus ? 1 : 0)) < .02; } };
let dist = 10, pitch = .42, tall = false, ratio = Math.min(2, devicePixelRatio || 1);
function resize() { const w = innerWidth, h = innerHeight; tall = h > w * 1.1; gl_.setPixelRatio(ratio); gl_.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 36 : 27; cam.updateProjectionMatrix(); const half = Math.tan(cam.fov * Math.PI / 360); pitch = tall ? .46 : .4; dist = tall ? Math.min(12.5, 3.55 / 2 / (half * cam.aspect)) : 3.75 / 2 / half; }
function place(dt = 0) { // the camera, and what is painted on the sky behind everything
  const e = S.focus, f = e && spot(e); look.k += ((f ? 1 : 0) - look.k) * (reducedMotion() ? 1 : Math.min(1, dt * 5)); if (f) { const s = look.k < .03 ? 1 : Math.min(1, dt * 6); look.x += (f.x - look.x) * s; look.z += (f.z - look.z) * s; look.y += (f.top * .6 - look.y) * s; }
  const y = V.yaw, k = look.k, r = tall ? 1.4 : 1.15, ax = Math.sin(y) * r, az = Math.cos(y) * r, ay = tall ? .78 : .52; aimAt.set(ax + (look.x - ax) * k * .75, ay + (look.y + (tall ? .3 : .14) - ay) * k, az + (look.z - az) * k * .75); const d = dist * (1 - (tall ? .27 : .16) * k);
  cam.position.set(aimAt.x + Math.sin(y) * Math.cos(pitch) * d, aimAt.y + Math.sin(pitch) * d, aimAt.z + Math.cos(y) * Math.cos(pitch) * d); cam.lookAt(aimAt); cam.updateMatrixWorld(); const a = (S.hour - 6) / 12.6; const w = tall ? .74 : .8, y0 = tall ? .5 : .52, b = (S.hour - 18.9) / 3.1; if (sun.visible) far(sun, -w + 2 * w * a, y0 + Math.sin(a * Math.PI) * .32); if (moon.visible) far(moon, w - w * .8 * b, y0 + .08 + .2 * b); for (const q of stars) if (q.visible) far(q, ...q.userData.at);
  for (const [g, i] of turners) g.rotation.y = Math.PI / 4 + wrap(y - center(i)) * .85; sky.rotation.y = y; sky.position.set(-Math.sin(y) * 9, 0, -Math.cos(y) * 9);
}
/** Where the one a sentence is about is: feet and top, in the set. */
export function spot(e) { if (e.main === 'clock') { const [x, z] = W(0, .98, .22); return { x, z, y: 1.2, top: 1.64, h: .44 }; } const q = people[e.main]; if (!q?.on) return null; const p = q.m.position; return { x: p.x, y: p.y, z: p.z, top: q.top, h: q.h }; }
const P0 = new THREE.Vector3(), P2 = new THREE.Vector2(), ray = new THREE.Raycaster(), scr = (x, y, z) => { P0.set(x, y, z).project(cam); return { x: (P0.x + 1) / 2 * innerWidth, y: (1 - P0.y) / 2 * innerHeight }; };
export const headOf = (e) => { const s = spot(e); return s && scr(s.x, s.top, s.z); };
export function rectOf(e) { const s = spot(e); if (!s) return null; const w = e.main === 'clock' ? .44 : FR[people[e.main].f]?.w ?? .3, a = scr(s.x, s.top, s.z), b = scr(s.x, s.y, s.z), k = Math.abs(b.y - a.y) / Math.max(.05, s.top - s.y), W2 = Math.max(24, Math.min(w, .6) * k); return { x: a.x - W2 / 2, y: a.y, w: W2, h: Math.max(18, b.y - a.y) }; }
const alwaysE = events.find((e) => e.key === 'clock');
function first(x, y) { ray.setFromCamera(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); for (const h of ray.intersectObjects(solids, false)) { if (!h.object.visible) continue; const q = h.object.userData.fig; if (q && figs.clear(h.uv.x, h.uv.y)) continue; if (h.object.parent === clockG) return { e: alwaysE }; return q ? { e: q.ev, q } : { wall: true, d: h.distance }; } return null; }
const live = () => events.filter((e) => active(e) && (e.main === 'clock' || (people[e.main]?.on && people[e.main].ev === e)));
/** What a touch lands on: whoever is there, or the nearest one in view within a finger's width. */
export function pick(x, y) { scene.updateMatrixWorld(); const h = first(x, y); if (h?.e) return h.e; let best = null, bd = 30; for (const e of seen()) { const r = rectOf(e), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd) { bd = d; best = e; } } return best; }
/** What is going on that can be seen from here. */
export function seen() { return live().filter((e) => { const r = rectOf(e); if (!r || r.x + r.w < 6 || r.x > innerWidth - 6) return false; for (const [u, v] of [[.5, .3], [.5, .6], [.5, .85], [.3, .5], [.7, .5]]) if (first(r.x + r.w * u, r.y + r.h * v)?.e === e) return true; return false; }); }
export const showing = live, all = events;
let fresh = () => false; export const markFresh = (fn) => { fresh = fn; };

// ---- a small picture of what is happening, for the shelf
export function snap(e, w = 240, h = 180) { const r = headOf(e), s = spot(e); if (!s) return null; for (const m of Object.values(hints)) m.visible = false; gl_.render(scene, cam); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const k = canvas.width / innerWidth, b = scr(s.x, s.y, s.z), sh = Math.max(tall ? 170 : 150, (b.y - r.y) * 1.35), sw = sh * w / h, cy = (r.y + b.y) / 2; cv.getContext('2d').drawImage(canvas, (r.x - sw / 2) * k, (cy - sh / 2) * k, sw * k, sh * k, 0, 0, w, h); return cv.toDataURL('image/jpeg', .72); }

// ---- the loop
export const STAT = { paintMs, k: figs.k, frames: [], ratio: () => ratio, info: () => gl_.info.render, bench(n = 40) { const px = new Uint8Array(4), c = gl_.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = i / n * 6.2832; world(.016); place(); gl_.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, px); out.push(performance.now() - t); } V.yaw = was; return out.sort((a, b) => a - b); } };
let last = 0, onFrame = () => {}, slow = 0; export const each = (fn) => { onFrame = fn; };
export function setHour(h, snapNow) { S.hour = Math.max(FROM, Math.min(TO - .001, h)); assign(snapNow); }
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(.1, gap / 1000), vt = Math.min(.25, gap / 1000); last = t; const c0 = performance.now(); onFrame(dt);
  if (!V.drag) { if (Math.abs(V.v) > .02) { V.to += V.v * dt; V.v *= Math.exp(-dt / .24); } else if (!S.focus) { const c = center(Math.round((V.to - Math.PI / 4) / Q)), d = c - V.to; if (Math.abs(d) < .24) V.to += d * Math.min(1, dt * 4); } } V.yaw += (V.to - V.yaw) * Math.min(1, vt / (V.drag ? .028 : .11));
  assign(false); world(dt); place(vt); const pulse = 1 + Math.sin(t / 380) * .05; for (const e of events) { const on = active(e) && !e.hidden && !S.focus && fresh(e) && !walking(e) && Math.abs(wrap(V.yaw - center(e.room))) < 1.75, s = on && spot(e); const m = (on || hints[e.n]) && hintOf(e); if (m) { m.visible = !!s; if (s) { m.position.set(s.x, s.top + .05, s.z); m.rotation.y = V.yaw; m.scale.setScalar(pulse); } } }
  gl_.render(scene, cam); STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 1200) STAT.frames.shift(); slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); }
}
addEventListener('resize', resize); resize(); setHour(FROM, true); world(0); place(); requestAnimationFrame(frame);

// ---- the hand: a drag turns the stage, a touch that does not travel is a touch on somebody
export function hand(node, { onTouch, onTurn }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; onTurn(); } if (!d.far) return; V.to = d.yaw - (e.clientX - d.x) * k; const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const end = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup') onTouch(d.x, d.y, e); }; node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
}

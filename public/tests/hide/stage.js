// The room, three sets of furniture, the puppy and the cloths it hides under. Every set has something to be on and under, and something to be in; which side they stand on is drawn afresh.
import { T, model, shadow, makeGL, lights } from '../actor/stage.js';
import { reducedMotion } from '../engine/engine.js';
import { makePuppy } from './puppy.js';
const calm = reducedMotion(), v = new T.Vector3(), ray = new T.Raycaster(), lerp = (a, b, u) => a + (b - a) * u, TAN = Math.tan(Math.PI / 12);

function room() {
  const p = [['box', '#d99a5e', [0, -0.1, 2], [40, 0.2, 24]], ['box', '#fbe3b4', [0, 3, -2.2], [40, 6.4, 0.2]], ['box', '#fff8ec', [0, 0.12, -2.08], [40, 0.24, 0.08]], ['cyl', '#3f8f86', [0, 0.008, 0.35], [1.75, 0.014, 1.2]], ['cyl', '#f7d774', [0, 0.014, 0.35], [1.55, 0.014, 1.02]], ['cyl', '#4fa89d', [0, 0.02, 0.35], [1.38, 0.014, 0.88]]];
  for (let x = -14; x <= 14; x++) p.push(['box', '#c98a50', [x * 0.9, 0.002, 2], [0.025, 0.006, 8.2]]);
  p.push(['box', '#fff', [0.1, 2.15, -2.06], [1.5, 1.15, 0.08]], ['box', '#a9dcf2', [0.1, 2.15, -2.03], [1.34, 1, 0.06]], ['blob', '#62b356', [-0.2, 1.85, -2.0], [0.4, 0.25, 0.02]], ['blob', '#4f9d4a', [0.45, 1.8, -2.0], [0.36, 0.22, 0.02]], ['box', '#fff', [0.1, 2.15, -1.98], [0.05, 1.05, 0.03]], ['box', '#fff', [0.1, 2.15, -1.98], [1.4, 0.05, 0.03]]);
  for (const s of [-1, 1]) p.push(['box', '#e4572e', [0.1 + s * 0.88, 2.1, -1.97], [0.3, 1.4, 0.07]]);
  for (const [x, c] of [[-2.6, '#7f9bd1'], [2.9, '#8f6bb8']]) p.push(['box', '#8a5a36', [x, 2.1, -2.06], [0.8, 0.62, 0.05]], ['box', '#fff8ec', [x, 2.1, -2.03], [0.68, 0.5, 0.03]], ['blob', c, [x, 2.08, -2.01], [0.18, 0.18, 0.02]]);
  return model(...p);
}
const legs = (c, w, d, h, t = 0.05) => [-1, 1].flatMap((x) => [-1, 1].map((z) => ['box', c, [x * (w / 2 - t), h / 2, z * (d / 2 - t)], [t * 1.5, h, t * 1.5]]));
// big: on top is `top` high, the front edge `front` deep. pot: the rim is `rim` high
const BIG = {
  table: { top: 0.66, front: 0.36, parts: [['box', '#c0702f', [0, 0.62, 0], [1.15, 0.08, 0.74]], ['box', '#a85c22', [0, 0.55, 0], [1.0, 0.07, 0.6]], ...legs('#a85c22', 1.08, 0.68, 0.58)] },
  bed: { top: 0.6, front: 0.4, parts: [['box', '#8a5a36', [0, 0.42, 0], [1.3, 0.07, 0.8]], ['box', '#fff', [0, 0.51, 0], [1.24, 0.13, 0.76]], ['box', '#3d7fc9', [0.17, 0.525, 0], [0.92, 0.14, 0.79]], ...[-0.1, 0.17, 0.44].map((x) => ['box', '#ffd66b', [x, 0.53, 0], [0.06, 0.142, 0.795]]), ['box', '#fff5df', [-0.45, 0.61, -0.08], [0.26, 0.09, 0.46]], ['box', '#8a5a36', [-0.66, 0.5, 0], [0.07, 0.98, 0.82]], ['box', '#8a5a36', [0.66, 0.36, 0], [0.07, 0.72, 0.82]]] },
  chair: { top: 0.58, front: 0.33, parts: [['box', '#2f9e8f', [0, 0.54, 0], [0.84, 0.08, 0.66]], ...legs('#20756a', 0.84, 0.66, 0.52), ['box', '#20756a', [-0.37, 0.88, -0.3], [0.07, 0.66, 0.06]], ['box', '#20756a', [0.37, 0.88, -0.3], [0.07, 0.66, 0.06]], ['box', '#2f9e8f', [0, 1.1, -0.3], [0.8, 0.2, 0.06]], ['box', '#2f9e8f', [0, 0.83, -0.3], [0.7, 0.1, 0.05]]] },
};
const POT = {
  basket: { rim: 0.4, parts: [['bowl', '#d8a54a', [0, 0.2, 0], [0.34, 0.4, 0.34]], ...[0.1, 0.2, 0.3].map((y) => ['ring', '#b98232', [0, y, 0], [0.27 + y * 0.17, 0.27 + y * 0.17, 0.1], [Math.PI / 2, 0, 0]]), ['ring', '#b98232', [0, 0.4, 0], [0.33, 0.33, 0.2], [Math.PI / 2, 0, 0]], ['cyl', '#5b3a17', [0, 0.402, 0], [0.3, 0.006, 0.3]]] },
  box: { rim: 0.4, parts: [['box', '#e4572e', [0, 0.2, 0], [0.66, 0.4, 0.58]], ['box', '#ffd66b', [0, 0.2, 0.292], [0.2, 0.2, 0.01]], ...[[0, 0.29, 0.66, 0.05], [0, -0.29, 0.66, 0.05]].map(([x, z, w, d]) => ['box', '#b93d1a', [x, 0.4, z], [w + 0.04, 0.06, d]]), ...[-1, 1].map((s) => ['box', '#b93d1a', [s * 0.33, 0.4, 0], [0.05, 0.06, 0.6]]), ['box', '#57190a', [0, 0.402, 0], [0.62, 0.006, 0.54]]] },
  pot: { rim: 0.42, parts: [['ball', '#9a4a2c', [0, 0.2, 0], [0.37, 0.24, 0.37]], ['cyl', '#9a4a2c', [0, 0.38, 0], [0.29, 0.07, 0.29]], ['ring', '#b8603c', [0, 0.42, 0], [0.3, 0.3, 0.16], [Math.PI / 2, 0, 0]], ['cyl', '#f3d9a8', [0, 0.22, 0], [0.376, 0.035, 0.376]], ['cyl', '#3b170a', [0, 0.424, 0], [0.27, 0.006, 0.27]]] },
};
export const SETS = [['table', 'basket'], ['bed', 'box'], ['chair', 'pot']];

const paw = () => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#ffd23f'; g.strokeStyle = '#2b2118'; g.lineWidth = 5; g.beginPath(); g.arc(48, 48, 43, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2b2118'; g.beginPath(); g.ellipse(48, 60, 17, 14, 0, 0, 7); g.fill(); for (const [x, y] of [[25, 45], [39, 29], [57, 29], [71, 45]]) { g.beginPath(); g.ellipse(x, y, 7.5, 9.5, 0, 0, 7); g.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const zed = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#fff'; g.strokeText('Z', 32, 34); g.fillStyle = '#3d4fa8'; g.fillText('Z', 32, 34); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const sprite = (map, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthTest: false })); s.scale.setScalar(size); s.renderOrder = 6; s.visible = false; return s; };

export function makeStage(canvas) {
  const S = makeGL(canvas), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 80), pup = makePuppy(), sh = shadow(0.2, 0.24); lights(scene, '#fbe3b4'); scene.add(room(), pup.root, sh);
  const made = {}, piece = (kind, def) => (made[kind] ??= (() => { const g = new T.Group(), s = shadow(def.top ? 0.66 : 0.4, def.top ? 0.44 : 0.38); s.position.y = 0.03; g.add(model(...def.parts), s); g.visible = false; scene.add(g); return g; })());
  const F = { set: 0, side: 1, big: null, pot: null, k: 1 }, sideX = () => -0.5 * F.side, potX = () => 0.72 * F.side, HOME = () => [0.16 * F.side, 0, 0.8];
  /** Another set of furniture: it drops in with a bounce. */
  function furnish(set, side = F.side) { for (const k in made) made[k].visible = false; F.set = set; F.side = side; const [b, p] = SETS[set]; F.big = BIG[b]; F.pot = POT[p]; F.gb = piece(b, BIG[b]); F.gp = piece(p, POT[p]); F.gb.visible = F.gp.visible = true; F.gb.position.set(sideX(), 0, 0); F.gp.position.set(potX(), 0, 0.12); F.k = calm ? 1 : 0; dust(8, 0, 0.2); }
  /** Where the puppy is, how it lies, and the middle of each place for a finger. */
  const at = (w) => (w === 'on' ? { p: [sideX() + 0.04 * F.side, F.big.top, 0.02], mid: [sideX(), F.big.top + 0.2, 0.1], pose: 'sleep' } : w === 'under' ? { p: [sideX(), 0, F.big.front - 0.16], mid: [sideX(), 0.19, F.big.front], pose: 'peek' } : { p: [potX(), F.pot.rim, 0.12], mid: [potX(), F.pot.rim + 0.1, 0.25], pose: 'dive' });

  // ---- the puppy's place in the room: put there, hopping there, or under a finger
  const A = { p: HOME0(), from: null, to: null, u: 1, place: null, held: false, T: 0.34, done: null, high: 0.5 }; function HOME0() { return [0.16, 0, 0.8]; }
  function hop(w, quick = false) { const d = w ? at(w) : { p: HOME(), pose: 'ask' }; A.held = false; A.from = [...A.p]; A.to = d.p; A.u = 0; A.place = w; A.T = calm ? 0.16 : quick ? 0.26 : 0.34; A.high = Math.max(0.28, d.p[1] - A.p[1] + 0.3); pup.pose('held'); pup.turn = 0; return new Promise((r) => { A.done?.(false); A.done = r; }); }
  function put(w, pose) { const d = w ? at(w) : { p: HOME(), pose: 'ask' }; A.p = [...d.p]; A.place = w; A.u = 1; A.held = false; A.done?.(false); A.done = null; pup.pose(pose ?? d.pose); }
  function hold(x, y) { A.held = true; A.place = null; A.u = 1; A.done?.(false); A.done = null; const q = world(x, y, 0.75); const k = 0.55; A.vx = q[0] - A.p[0]; A.p = [lerp(A.p[0], q[0], k), lerp(A.p[1], Math.max(0, q[1] - 0.26), k), lerp(A.p[2], 0.75, k)]; if (pup.name !== 'held') pup.pose('held'); }

  // ---- cloths: all three alike
  const cloth = () => { const g = new T.Group(); g.add(model(['ball', '#f7c21c', [0, 0.12, 0], [0.31, 0.19, 0.28]], ['cyl', '#f7c21c', [0, 0.03, 0], [0.32, 0.06, 0.29]], ...[[-0.16, 0.22, 0.17], [0.02, 0.29, 0.1], [0.17, 0.2, 0.18], [-0.03, 0.15, 0.27], [-0.25, 0.11, 0.16], [0.25, 0.1, 0.16]].map((q) => ['gem', '#e4412e', q, 0.035]))); g.visible = false; scene.add(g); return g; }, cloths = { on: cloth(), under: cloth(), in: cloth() }, C = {};
  function cover(list) { for (const w in cloths) { const d = at(w), g = cloths[w]; g.visible = list.includes(w); g.position.set(d.mid[0], w === 'under' ? 0 : w === 'on' ? F.big.top : F.pot.rim - 0.02, w === 'under' ? F.big.front - 0.1 : d.p[2] + 0.02); g.rotation.set(0, 0, 0); C[w] = { off: false, k: 0, base: g.position.clone() }; } }
  const lift = (w, back = false) => { if (C[w]) { C[w].off = !back; if (!back) C[w].seen = true; } };

  // ---- paw prints on the places that can be chosen, Zs, dust
  const PT = paw(), paws = { on: sprite(PT, 0.3), under: sprite(PT, 0.3), in: sprite(PT, 0.3) }, zs = [0, 1].map(() => sprite(zed(), 0.16)); scene.add(...Object.values(paws), ...zs); let marks = [], near = null, clock = 0;
  const bits = Array.from({ length: 14 }, () => { const m = model(['blob', '#fff0d2', [0, 0, 0], 1]); m.visible = false; scene.add(m); return { m, k: 1 }; });
  function dust(n, x, z, y = 0.05) { if (calm) return; for (const b of bits) { if (!n) break; if (b.k < 1) continue; n--; const a = Math.random() * 6.28; b.k = 0; b.at = [x, y, z]; b.v = [Math.cos(a) * 0.9, 0.5 + Math.random() * 0.4, Math.sin(a) * 0.5]; b.s = 0.03 + Math.random() * 0.03; } }

  // ---- the ball, for the picture at the end
  const ball = model(['ball', '#e4412e', [0, 0.16, 0], 0.16], ['ring', '#fff', [0, 0.16, 0], [0.155, 0.155, 0.12], [0.4, 0.5, 0]]); ball.visible = false; scene.add(ball);

  // ---- camera
  const R = { cx: 1, cy: 1, p: 100, to: null }, BOX = [2.5, 1.72], MID = 0.56;
  function region(r, now = false, box = BOX) { R.to = { cx: r.x + r.w / 2, cy: r.y + r.h / 2, p: Math.min(r.w / box[0], r.h / box[1], 330) }; if (now) Object.assign(R, { cx: R.to.cx, cy: R.to.cy, p: R.to.p }); aim(clock); }
  function aim(t) { const d = S.H / (2 * TAN * R.p), b = calm ? 0 : Math.sin(t * 0.5) * 0.02; cam.aspect = S.W / S.H; cam.position.set(b * d, MID + d * 0.24, d * 0.97); cam.lookAt(0, MID, 0); cam.setViewOffset(S.W, S.H, S.W / 2 - R.cx, S.H / 2 - R.cy, S.W, S.H); cam.updateMatrixWorld(); }
  const spot = (q) => { v.set(...q).project(cam); return [(v.x + 1) / 2 * S.W, (1 - v.y) / 2 * S.H]; };
  const world = (x, y, z) => { ray.setFromCamera({ x: x / S.W * 2 - 1, y: 1 - y / S.H * 2 }, cam); const o = ray.ray.origin, d = ray.ray.direction, k = (z - o.z) / d.z; return [o.x + d.x * k, o.y + d.y * k]; };

  let last = 1;
  function draw(dt, t) {
    clock = t; const k = calm ? 1 : 1 - Math.exp(-dt * 9); for (const q of ['cx', 'cy', 'p']) R[q] = lerp(R[q], R.to[q], k); aim(t);
    if (F.k < 1) F.k = Math.min(1, F.k + dt / 0.38); { const u = F.k, b = u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; F.gb?.scale.setScalar(Math.max(0.01, b)); F.gp?.scale.setScalar(Math.max(0.01, b)); }
    if (A.u < 1) { A.u = Math.min(1, A.u + dt / A.T); const u = A.u; A.p = [lerp(A.from[0], A.to[0], u), lerp(A.from[1], A.to[1], u) + A.high * 4 * u * (1 - u) * (A.place === 'under' ? 0.5 : 1), lerp(A.from[2], A.to[2], u)]; if (u >= 1) { A.p = [...A.to]; pup.pose(A.place ? at(A.place).pose : 'ask'); pup.sv -= 3.5; dust(5, A.p[0], A.p[2] + 0.1, A.p[1] + 0.05); S.onLand?.(A.place); const d = A.done; A.done = null; d?.(true); } }
    if (A.place === 'in' && A.u >= 1 && pup.name === 'dive' && pup.t > 1.25) { pup.pose('pop'); pup.sv += 3; }
    if (A.held) pup.now.roll = lerp(pup.now.roll, Math.max(-0.5, Math.min(0.5, -(A.vx ?? 0) * 3)), 0.3); pup.root.position.set(...A.p); pup.update(dt, calm);
    pup.deep(A.place === 'in' && A.u >= 1 && pup.name === 'dive'); const inPot = A.place === 'in' && A.u >= 1; sh.visible = pup.root.visible && !inPot; sh.position.set(A.p[0], (A.place === 'on' && A.u >= 1 ? F.big.top : 0) + 0.035, A.p[2]);
    for (const w in cloths) { const c = C[w], g = cloths[w]; if (!c || !g.visible) continue; c.k = lerp(c.k, c.off ? 1 : 0, 1 - Math.exp(-dt * 11)); g.position.set(c.base.x + F.side * (w === 'in' ? 0.34 : -0.5) * c.k * (w === 'in' ? 1 : 0.9), c.base.y + Math.sin(c.k * Math.PI / 2) * (w === 'under' ? 0.12 : 0.42), c.base.z + c.k * 0.35); g.rotation.z = c.k * 0.9 * F.side; g.scale.setScalar(1 - 0.35 * c.k); }
    for (const w in paws) { const s = paws[w], on = marks.includes(w) && A.place !== w; s.visible = on; if (on) { const d = at(w).mid; s.position.set(d[0], d[1] + (w === 'under' ? 0 : 0.06) + (calm ? 0 : Math.sin(t * 4) * 0.025), d[2] + 0.06); s.scale.setScalar(near === w ? 0.42 : 0.3); } }
    zs.forEach((z, i) => { const on = pup.name === 'sleep' && pup.root.visible && pup.t > 0.25, u = ((pup.t * 0.55) + i * 0.5) % 1; z.visible = on; if (on) { z.position.set(A.p[0] + 0.22 + u * 0.16, A.p[1] + 0.42 + u * 0.34, A.p[2]); z.scale.setScalar(0.1 + 0.1 * u); z.material.opacity = Math.min(1, 4 * u) * Math.min(1, 3 * (1 - u)); } });
    for (const b of bits) { if (b.k >= 1) { b.m.visible = false; continue; } b.k += dt / 0.5; const u = b.k; b.m.visible = true; b.m.position.set(b.at[0] + b.v[0] * u * 0.4, b.at[1] + b.v[1] * u * 0.3, b.at[2] + b.v[2] * u * 0.4); b.m.scale.setScalar(Math.max(0.001, b.s * Math.sin(Math.PI * Math.min(1, u + 0.25)))); }
    last = dt; S.gl.render(scene, cam);
  }
  /** A picture of the scene as it is now, cut square round a point. */
  function snap(q, metres, size = 168) { const cv = document.createElement('canvas'), g = cv.getContext('2d'), k = S.ratio, [x, y] = spot(q), h = metres * R.p / 2; cv.width = cv.height = size; S.gl.render(scene, cam); g.fillStyle = '#fbe3b4'; g.fillRect(0, 0, size, size); g.drawImage(canvas, (x - h) * k, (y - h) * k, 2 * h * k, 2 * h * k, 0, 0, size, size); return cv.toDataURL('image/jpeg', 0.86); }
  return { S, A, F, pup, ball, furnish, at, hop, put, hold, cover, lift, region, spot, world, draw, snap, dust, px: () => R.p, home: HOME, paws: (list) => { marks = list; near = null; }, near: (w) => { near = w; }, cloths, C, get marks() { return marks; }, puppyAt: () => { const d = A.place === 'in' ? 0.1 : 0.24; return spot([A.p[0], A.p[1] + d, A.p[2]]); }, fit: () => S.fit() };
}

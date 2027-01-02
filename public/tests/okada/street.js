// Okada Dash on screen: the painted road (../road), the okada seen from behind, traffic, and the shops (shop.js) as they come. Distance along the road is `s`; world z is -s.
// Nothing here knows which shop is right. Everything that moves is a flat painted board; the far road bends and dips, so shops come up over a rise.
import { THREE, Build, material, texture, U, gl as stroke_ } from '../road/kit.js';
import { backdrop, EARTH } from '../road/world.js';
import { vehicle } from '../road/movers.js';
import { stretch, LANE, CH, N, BACK, KERB } from './town.js';
import { buildShop, buildSign, buildBay, plankMaterial, plankShape, SIGN } from './shop.js';
export { LANE };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixN = (a, b, k) => a + (b - a) * k, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, ease = (r, dt) => 1 - Math.exp(-r * dt), LOOP = CH * N, BIG = 1.16, SEAT = .74;
const STAND = { gran: 'gran', gramps: 'driver', tot: 'boy' }, WALK = ['trader', 'agbada', 'mum', 'student', 'father'];

/** Flat boards cut from one sheet, laid again each frame in one buffer. */
function boards(scene, mat, max, order) {
  const b = new Build(), Z = [0, 0, 0]; for (let i = 0; i < max; i++) b.q(Z, Z, Z, Z, 'solid'); const m = b.mesh(mat); m.renderOrder = order; scene.add(m); const P = m.geometry.attributes.position, V = m.geometry.attributes.uv; let n = 0;
  return { put(cell, x, y, z, o) { if (n >= max) return; const K = CELLS[cell], w = o.w, h = o.h ?? w * K.h / K.w, ax = o.ax ?? .5, ay = o.ay ?? 0, c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), cr = Math.cos(o.rot || 0), sr = Math.sin(o.rot || 0), a = P.array, u = V.array; let i = n * 12; const j = n * 8;
      for (const [p0, q0] of [[-ax * w, -ay * h], [(1 - ax) * w, -ay * h], [(1 - ax) * w, (1 - ay) * h], [-ax * w, (1 - ay) * h]]) { const p = p0 * cr - q0 * sr, q = p0 * sr + q0 * cr; a[i++] = x + p * c; a[i++] = y + q; a[i++] = z - p * s; }
      const l = o.fx ? K.u1 : K.u0, r = o.fx ? K.u0 : K.u1; u[j] = u[j + 6] = l; u[j + 2] = u[j + 4] = r; u[j + 1] = u[j + 3] = K.v1; u[j + 5] = u[j + 7] = K.v0; n++; },
    flush() { P.array.fill(0, n * 12); P.needsUpdate = V.needsUpdate = true; n = 0; } };
}
const SH8 = [[-.34, .1], [-.28, .42], [.1, .5], [.5, .4], [.68, .06], [.56, -.38], [.12, -.5], [-.26, -.4]], SHI = [0, 1, 2, 3, 0, 3, 4, 7, 7, 4, 5, 6];
function shades(scene, mat, max) { const b = new Build(), Z = [0, 0, 0]; for (let i = 0; i < max * 3; i++) b.q(Z, Z, Z, Z, 'solid', dk(T.earth, .46)); const m = b.mesh(mat); m.renderOrder = -1; scene.add(m); const P = m.geometry.attributes.position; let n = 0; return { put(x, z, w, d, y = 0) { if (n >= max) return; let i = n++ * 36; for (const q of SHI) { P.array[i++] = x + SH8[q][0] * w; P.array[i++] = y; P.array[i++] = z + SH8[q][1] * d; } }, flush() { P.array.fill(0, n * 36); P.needsUpdate = true; n = 0; } }; }

export function createStreet(canvas) {
  const A = paintAtlas(LIST, 2048, 1024, 1.6), B = paintAtlas(WARES, 2048, 2048, 1.5), town = texture(A), solid_ = material(town), flat_ = material(town, { flat: 1 }), far = material(town, { flat: 1, far: 1 }), goods = material(texture(B));
  const gl = new THREE.WebGLRenderer({ canvas, context: canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }) }); gl.outputColorSpace = 'srgb-linear'; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .3, 400); cam.rotation.order = 'YXZ'; scene.background = null; gl.setClearColor(new THREE.Color().setRGB(...hex(lt(T.grey, .42)).map((v) => v / 255)), 1);
  const put = (b, m, order = 0, into = scene) => { const x = b.mesh(m); x.renderOrder = order; into.add(x); return x; };
  const back = put(backdrop(), far, -9), backs = [back, ...[1, 3].map((i) => { const m = new THREE.Mesh(back.geometry, far); m.frustumCulled = false; m.rotation.y = i * Math.PI / 2; m.renderOrder = -9 + i; scene.add(m); return m; })];
  const fl = new Build(); for (let i = 0; i < 30; i++) fl.q([-170, 0, 40 - i * 10], [170, 0, 40 - i * 10], [170, 0, 30 - i * 10], [-170, 0, 30 - i * 10], 'solid', EARTH); const floor = put(fl, flat_, -5);
  const rows = Array.from({ length: N }, (_, i) => { const p = stretch(i), g0 = new THREE.Group(); put(p.ground, flat_, -4, g0); put(p.left, solid_, 0, g0).position.x = -BACK; put(p.right, solid_, 0, g0).position.x = BACK; put(p.poles, solid_, 0, g0); scene.add(g0); return g0; });
  const walkers = Array.from({ length: 14 }, (_, i) => ({ cell: WALK[i % 5], s: i * LOOP / 14 + 4, x: (i % 2 ? 1 : -1) * (7.9 + (i * 7 % 5) * .12), v: [0, .5, -.45, .7, 0][i % 5], ph: i * 1.7, fx: i % 3 === 0 }));
  const shade = shades(scene, flat_, 46), paint_ = boards(scene, solid_, 80, 1), ware_ = boards(scene, goods, 12, 1);

  // ---- traffic, going our way but slower; a goat or a hen walks across
  const cars = [['taxi', 2], ['keke', 3], ['okada', 2], ['goat', 1]].flatMap(([kind, n]) => Array.from({ length: n }, () => { const m = kind === 'taxi' || kind === 'keke' ? put(vehicle(kind, false), solid_) : null; if (m) m.visible = false; return { kind, m, on: false, s: 0, lane: 0, v: 0, x: 0, beast: 'goat' }; })), HIT = { taxi: [2.9, 1.15], keke: [2.5, 1.05], okada: [1.5, .8], goat: [1.1, .8] };
  // ---- shops: three at most are on the road at once. What a word's shop looks like is built once and kept
  const kept = new Map(), shopOf = (id, n, side) => { const k = id + side; if (!kept.has(k)) { const p = buildShop(id, n, side); kept.set(k, { base: p.base.mesh(solid_).geometry, goods: p.goods.mesh(goods).geometry }); } return kept.get(k); }, signOf = (id) => { if (!kept.has(id)) kept.set(id, buildSign(id).mesh(goods).geometry); return kept.get(id); };
  const bays = { [-1]: buildBay(-1).mesh(flat_).geometry, 1: buildBay(1).mesh(flat_).geometry }, plankG = plankShape().mesh(solid_).geometry, none = new Build().mesh(solid_).geometry, index = new Map();
  const shops = [0, 1, 2].map(() => { const grp = new THREE.Group(), mk = (geo, m, o = 0) => { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = o; grp.add(q); return q; }; const h = { grp, base: mk(none, solid_), goods: mk(none, goods), sign: mk(none, goods), plank: mk(plankG, solid_), bay: mk(none, flat_, -3), on: false, s: 0, side: 1, w: null, state: '', born: 0, hop: 0, turn: 0, tip: 0, keeper: 'father' }; grp.visible = false; scene.add(grp); return h; });
  const people = Object.fromEntries(Object.keys(STAND).map((n) => [n, { n, show: false, x: 0, y: 0, z: 0, off: null, on: null, has: null, get g() { return this; }, get visible() { return this.show; }, set visible(v) { this.show = v; if (!v) { this.off = null; this.has = null; } }, get position() { return { set: (x, y, z) => Object.assign(this, { x, y, z }) }; } }]));
  const bits = [], flying = [], S = { s: 0, v: 0, want: 20, x: 0, lane: 0, hurt: 0, talk: 0, joy: 0, no: 0, rider: null, parked: false }, V3 = new THREE.Vector3(), eye = { k: 0, to: 0, h: null }; let W_, H_, time = 0, ratio = Math.min(2, devicePixelRatio || 1), slow = 0, roll = 0, keep = 0;
  const wide = () => W_ > H_, project = (x, y, z) => { V3.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const d = -V3.z; V3.x += U.bend.value.x * d * d; V3.y += U.bend.value.y * d * d; V3.applyMatrix4(cam.projectionMatrix); return { x: (V3.x + 1) / 2 * W_, y: (1 - V3.y) / 2 * H_, d }; };
  const hide = (h) => { h.on = false; h.grp.visible = false; if (eye.h === h) eye.h = null; };
  const api = {
    S, cars, shops, people, onHit: null, get W() { return W_; }, get H() { return H_; },
    resize() { W_ = innerWidth; H_ = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W_, H_, false); cam.aspect = W_ / H_; cam.fov = wide() ? 47 : 63; cam.updateProjectionMatrix(); },
    /** A picture of a thing by itself, cut from the sheet, for the strip and the end of a round. */
    picture(id) { const c = document.createElement('canvas'), [x, y, w, h] = CELLS['big_' + id].px; c.width = c.height = 200; c.getContext('2d').drawImage(B.canvas, x + 3, y + 3, w - 6, h - 6, 0, 0, 200, 200); return c.toDataURL(); },
    prepare(w, i) { index.set(w.id, i); for (const side of [-1, 1]) shopOf(w.id, i, side); signOf(w.id); plankMaterial(null, i); plankMaterial(w.display, i); },
    shop(w, s, side) { const h = shops.find((q) => !q.on); if (!h) return null; const n = index.get(w.id) ?? 0, p = shopOf(w.id, n, side); Object.assign(h, { on: true, w, s, side, state: '', born: time, hop: 0, turn: 0, tip: 0, open: false, n, keeper: ['father', 'trader'][keep++ % 2] }); h.base.geometry = p.base; h.goods.geometry = p.goods; h.sign.geometry = signOf(w.id); h.bay.geometry = bays[side]; h.plank.material = plankMaterial(null, n); h.grp.position.z = -s; h.grp.visible = true; return h; },
    visit(h, yes) { eye.h = h; eye.to = 1; h.open = true; if (yes) h.hop = 1; else h.tip = 1; }, leave() { eye.to = 0; },
    /** What was bought comes down off the roof to whoever asked for it, and goes home on their head. */
    give(h, n) { flying.push({ id: h.w.id, h, n, k: 0 }); }, drop: hide,
    getOn(n) { const p = people[n]; p.show = true; p.on = { k: 0, from: [p.x, p.y, p.z] }; p.off = null; p.has = null; S.rider = n; },
    getOff(h) { const p = people[S.rider]; p.off = { k: 0, from: [S.x, SEAT, -S.s + .3], to: [h.side * 3.72, 0, -h.s + 2.3] }; S.rider = null; },
    waitAt(n, h) { const p = people[n], at_ = [h.side * 4.9, 0, -h.s + 3]; p.visible = true; p.has = null; Object.assign(p, { x: at_[0], y: 0, z: at_[2] }); p.off = { k: 1, from: at_, to: at_ }; },
    clearShops() { shops.forEach(hide); flying.length = 0; eye.to = 0; }, clearCars() { for (const c of cars) { c.on = false; if (c.m) c.m.visible = false; } },
    sparkle(x, y, s, n = 24) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = 1 + Math.random() * 3.5; bits.push({ c: i % 3 ? 'star' : 'puff', x, y, z: -s, vx: Math.cos(a) * u, vy: 2 + Math.random() * 4.5, vz: Math.sin(a) * u, r: Math.random() * 6, w: .16 + Math.random() * .2, t: 1 }); } },
    screenOf(h) { const p = project(h.side * SIGN.x, SIGN.y + SIGN.w * .45, -h.s); return [p.x, p.y]; },
    /** The cut-out on a shop's roof, on the page; null behind us. */
    boxOf(h) { const p = project(h.side * SIGN.x, SIGN.y + SIGN.w * .45, -h.s); if (p.d < 1) return null; const r = SIGN.w / 2 * (H_ / 2) / Math.tan(cam.fov * Math.PI / 360) / p.d; return { x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 }; },
    traffic(kind, lane, s, v) { const c = cars.find((q) => !q.on && q.kind === kind) ?? cars.find((q) => !q.on); if (!c) return; Object.assign(c, { on: true, lane, s, v, x: lane * LANE, hop: 0 }); if (c.m) c.m.visible = true; if (c.kind === 'goat') { c.v = 0; c.x = (lane || 1) * 5; c.beast = Math.random() < .6 ? 'goat' : 'hen'; } },
    draw(dt) {
      time += dt; const target = S.parked ? 0 : S.want * (S.hurt > 0 ? .4 : 1); S.v += (target - S.v) * Math.min(1, dt * (S.parked ? 7 : S.hurt > 0 ? 8 : 1.7)); S.s += S.v * dt; S.hurt = Math.max(0, S.hurt - dt); S.joy = Math.max(0, S.joy - dt * .8); S.no = Math.max(0, S.no - dt * 1.5);
      const x0 = S.x; S.x += (S.lane * LANE - S.x) * ease(8.5, dt); const sideways = (S.x - x0) / Math.max(dt, .001); roll += (clamp(sideways * -.032, -.34, .34) - roll) * Math.min(1, dt * 10); U.bend.value.set(calm ? 0 : .00045 * Math.sin(S.s * .008) + .00022 * Math.sin(S.s * .019), -.0005);
      // the eye: behind the okada, or turned to the shop it has stopped at
      eye.k += (eye.to - eye.k) * ease(eye.to ? 5 : 3.2, dt); const k = smooth(eye.k), h = eye.h, rush = calm ? 0 : Math.max(0, (S.v - 18) / 16), w = wide(), Z = -S.s; let px = S.x * .8, py = w ? 3.1 : 3.6, pz = Z + (w ? 6.6 : 7.4) + rush * .6, yaw = 0, pitch = w ? -.03 : -.075;
      if (h && k > .001) { const qx = S.x - h.side * (w ? 1.2 : 1), qy = 3.1, qz = Z + (w ? 7.6 : 8.4), tx = h.side * (w ? 4 : 4.3), ty = w ? 4 : 3.9; px = mixN(px, qx, k); py = mixN(py, qy, k); pz = mixN(pz, qz, k); const dx = tx - qx, dz = qz + h.s; yaw = -Math.atan2(dx, dz) * k; pitch = mixN(pitch, Math.atan2(ty - qy, Math.hypot(dx, dz)), k); }
      cam.position.set(px, py, pz); cam.rotation.set(pitch, yaw, calm ? 0 : roll * .1); const f = (w ? 47 : 63) + rush * 5; if (Math.abs(f - cam.fov) > .1) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
      for (const m of backs) m.position.set(px, -8.2, pz); floor.position.z = Math.round(Z / 10) * 10; rows.forEach((g0, i) => { g0.position.z = -(i * CH + Math.ceil((S.s - 12 - CH - i * CH) / LOOP) * LOOP); });
      const faceMe = (x, z) => clamp(Math.atan2(px - x, pz - z) * .8, -1, 1), person = (cell, x, y, z, o = {}) => { const K = CELLS[cell], st = Math.floor(time * 10) / 10, r = o.walk ? Math.sin(st * 7 + (o.ph || 0)) : 0; paint_.put(cell, x, y + Math.abs(r) * .035, z, { w: K.mw, h: K.mh, ax: K.ax, ay: K.ay / K.mh, yaw: faceMe(x, z), rot: r * .032 + (o.rot || 0), fx: o.fx }); shade.put(x, z, K.mw * 1.3, .42); };
      // people on the pavement, against the houses
      for (const p of walkers) { p.s += p.v * dt; const d = ((p.s - S.s + 12) % LOOP + LOOP) % LOOP - 12; if (d < 74) person(p.cell, p.x, 0, -(S.s + d), { walk: p.v, ph: p.ph, fx: p.fx }); }
      // shops
      for (const h of shops) if (h.on) {
        const d = h.s - S.s; if (d < -9 && eye.h !== h) { hide(h); continue; } h.hop = Math.max(0, h.hop - dt * .9); h.tip = Math.max(0, h.tip - dt * .8); h.turn += ((h.open ? 1 : 0) - h.turn) * ease(7, dt); const up = calm ? 1 : Math.max(.02, 1 + (1 - clamp((time - h.born) / .5)) ** 2 * -1); h.grp.scale.y = up;
        const near = clamp((70 - d) / 50), sway = calm ? 0 : Math.sin(time * 1.6 + h.s) * .018 * near; h.sign.position.set(h.side * SIGN.x, SIGN.y + Math.abs(Math.sin(h.hop * 9.4)) * h.hop * .7, .05); h.sign.rotation.z = sway + Math.sin(h.tip * 19) * .13 * h.tip; const sq = 1 + Math.sin(h.hop * 18.8) * .06 * h.hop; h.sign.scale.set(2 - sq, sq, 1);
        const a = h.turn * Math.PI, word = a > Math.PI / 2; h.plank.material = plankMaterial(word ? h.w.display : null, h.n); h.plank.scale.y = Math.max(.03, Math.abs(Math.cos(a))); h.plank.position.set(h.side * (KERB + .1 + 1.85), 3.4, .12);
        if (d < 80 && up > .9) { const x = h.side * 7.35; person(h.keeper, x, .24, -h.s + .78, { rot: Math.sin(h.tip * 22) * .05 * h.tip }); }
      }
      // the okada and who is on it
      const y = calm ? 0 : Math.abs(Math.sin(S.s * .9)) * .02 + (S.hurt > 0 ? Math.abs(Math.sin(S.hurt * 20)) * .22 : 0), lean = roll + (S.hurt > 0 ? Math.sin(S.hurt * 24) * .13 : 0), ok = CELLS.okada, turn_ = yaw * .55; paint_.put('okada', S.x, y, Z, { w: ok.mw * BIG, h: ok.mh * BIG, ax: ok.ax, ay: ok.ay / ok.mh, yaw: turn_, rot: lean }); shade.put(S.x + .12, Z - .25, .95, 1.5);
      for (const [n, p] of Object.entries(people)) {
        if (!p.show) continue; const j = Math.abs(Math.sin(time * 9)) * .28 * S.joy, riding = n === S.rider && !p.on;
        if (riding || (p.on && p.on.k > .55)) { // sitting: body, then head, nodding with the road and looking round at us while it speaks
          const sit = CELLS['sit_' + n], talk = S.talk && riding, hd = CELLS[(talk ? 'hq_' : 'hb_') + n], kid = n === 'tot' ? .74 : 1, up = SEAT, q = [S.x + .07 - Math.sin(lean) * up, y + Math.cos(lean) * up, Z + .3]; if (p.on) { p.on.k = Math.min(1, p.on.k + dt * 2.6); q[1] += (1 - p.on.k) * 1.2; if (p.on.k === 1) p.on = null; } Object.assign(p, { x: q[0], y: q[1], z: q[2] });
          paint_.put('sit_' + n, ...q, { w: sit.mw * BIG, h: sit.mh * BIG, ax: sit.ax, ay: sit.ay / sit.mh, yaw: turn_, rot: lean }); const nk = 278 * .0023 * BIG * kid, hy = q[1] + Math.cos(lean) * nk, hx = q[0] - Math.sin(lean) * nk, step = Math.floor(time * 9), nod = talk ? [0, .09, .03, -.05, .07][step % 5] : 0, shake = S.no ? Math.sin(S.no * 20) * .3 * S.no : 0;
          paint_.put((talk ? 'hq_' : 'hb_') + n, hx + shake * .25, hy, q[2] + .05, { w: hd.mw * BIG, h: hd.mh * BIG, ax: hd.ax, ay: hd.ay / hd.mh, yaw: turn_, rot: lean + nod + shake }); if (talk) { const arc = ['arcs1', 'arcs2', 'arcs'][Math.floor(time * 5) % 3]; paint_.put(arc, hx - .66, hy - .02, q[2] + .1, { w: .5, yaw: turn_, fx: 1 }); }
          continue; }
        const go = p.on ?? p.off; if (go) { go.k = Math.min(1, go.k + dt * 2); const to = p.on ? [S.x, SEAT, Z + .3] : go.to; p.x = mixN(go.from[0], to[0], go.k); p.y = mixN(go.from[1], to[1], go.k) + Math.sin(go.k * Math.PI) * .9; p.z = mixN(go.from[2], to[2], go.k); } if (p.z > Z + 12) { p.visible = false; continue; }
        const K = CELLS[STAND[n]]; person(STAND[n], p.x, p.y + j, p.z); if (p.has) { const rock = Math.sin(time * 4) * .03; ware_.put('big_' + p.has, p.x, p.y + j + (K.mh - K.ay) * .985, p.z + .04, { w: 1.25, ax: .5, ay: .06, yaw: faceMe(p.x, p.z), rot: rock }); }
      }
      for (let i = flying.length - 1; i >= 0; i--) { const q = flying[i], p = people[q.n], K = CELLS[STAND[q.n]]; q.k = Math.min(1, q.k + dt * 1.7); const e = smooth(q.k), y1 = p.y + K.mh - K.ay, x1 = q.h.side * SIGN.x, yy = mixN(SIGN.y, y1, e) + Math.sin(e * Math.PI) * 1.2; if (q.k >= 1 || !p.show) { if (p.show) p.has = q.id; flying.splice(i, 1); sparkleDust(p); continue; } ware_.put('big_' + q.id, mixN(x1, p.x, e), yy, mixN(-q.h.s + .3, p.z + .04, e), { w: mixN(SIGN.w, 1.25, e), ay: .05, yaw: yaw * .6, rot: Math.sin(e * 6.28) * .25 }); }
      // traffic
      for (const c of cars) { if (!c.on) continue; c.s += c.v * dt; if (c.kind === 'goat' && c.s - S.s < 46) c.x -= Math.sign(c.lane || 1) * 2.7 * dt; const hit = HIT[c.kind], z = -c.s, yb = calm ? 0 : Math.abs(Math.sin(c.s * .7)) * .025; if (c.m) { c.m.position.set(c.x, yb, z); shade.put(c.x + .1, z, 2, 3.4); } else if (c.kind === 'okada') { paint_.put('okada', c.x, yb, z, { w: ok.mw, h: ok.mh, ax: ok.ax, ay: ok.ay / ok.mh, rot: Math.sin(time * 1.3 + c.lane) * .03 }); shade.put(c.x + .1, z - .2, .85, 1.3); } else { paint_.put(c.beast, c.x, Math.abs(Math.sin(Math.floor(time * 12) * .9)) * .07, z, { w: c.beast === 'hen' ? .8 : 1.25, fx: c.lane <= 0 && c.lane !== 0, rot: Math.sin(Math.floor(time * 12) * .9) * .05 }); shade.put(c.x, z, 1.2, .4); }
        if (c.s < S.s - 9) { c.on = false; if (c.m) c.m.visible = false; } else if (!S.parked && S.hurt <= 0 && Math.abs(c.s - S.s) < hit[0] && Math.abs(c.x - S.x) < hit[1]) { S.hurt = .75; c.v = Math.max(c.v, 26); if (c.kind === 'goat') c.x += Math.sign(c.x - S.x || 1) * 1.6; for (let i = 0; i < 7; i++) bits.push({ c: 'puff', x: S.x + (Math.random() - .5), y: .3, z: Z - .8, vx: (Math.random() - .5) * 3, vy: 1 + Math.random() * 2, vz: 0, r: 0, w: .4, t: .7 }); api.onHit?.(c); } }
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t -= dt; if (b.t <= 0) { bits.splice(i, 1); continue; } b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; paint_.put(b.c, b.x, b.y, b.z, { w: b.w * Math.min(1, b.t * 3), ay: .5, rot: b.r + Math.floor(b.t * 8) * .3, yaw: yaw }); }
      paint_.flush(); ware_.flush(); shade.flush(); gl.render(scene, cam); slow = slow * .97 + (dt > .026 ? .03 : 0); if (time > 3 && slow > .6 && ratio > .8) { ratio = Math.max(.8, ratio * .78); slow = 0; api.resize(); }
    }, get info() { return gl.info.render; }
  };
  const sparkleDust = (p) => { for (let i = 0; i < 8; i++) bits.push({ c: 'star', x: p.x, y: p.y + 2.4, z: p.z + .1, vx: (Math.random() - .5) * 4, vy: 1.5 + Math.random() * 2.5, vz: 0, r: i, w: .22, t: .7 }); };
  api.resize(); return api;
}

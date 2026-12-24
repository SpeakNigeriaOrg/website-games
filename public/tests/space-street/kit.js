// Cuts pieces out of the painted sheet and stands them up on the street. Copied from room3d/kit.js: no lights, flat tones by facing, every edge its own
// drawn line. Changed here: a module that takes its paints and pieces by import, and a board knows where its foot is.
import * as THREE from '../engine/vendor/three.js';
import { T, lt, mix } from './art/core.js';
import { CELLS } from './sheet.js';
export { THREE };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), UMBER = [58, 34, 32];
let sd = 11; export const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, rg = (a, b) => a + (b - a) * rn();
export const tone = (n) => (n[1] > .5 ? 0 : n[0] > .45 ? .12 : n[2] > .5 ? .07 : 0); // light from the left

export class Build {
  constructor() { this.p = []; this.c = []; this.u = []; this.i = []; }
  // a b c d: bottom-left, bottom-right, top-right, top-left as you look at it
  q(a, b, c, d, cell, tint = '#ffffff', o = {}) {
    const n = this.p.length / 3, K = CELLS[cell]; if (!K) throw Error('no cell ' + cell);
    const t = o.t || 0, R = rgb(tint).map((v, i) => (v + (UMBER[i] - v) * t) / 255);
    this.p.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) this.c.push(...R);
    let [x0, y0, x1, y1] = o.uv || [0, 0, 1, 1]; if (o.fx) [x0, x1] = [x1, x0]; if (o.fy) [y0, y1] = [y1, y0];
    const U = (x) => K.u0 + (K.u1 - K.u0) * x, V = (y) => K.v1 - (K.v1 - K.v0) * y;
    this.u.push(U(x0), V(y0), U(x1), V(y0), U(x1), V(y1), U(x0), V(y1)); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
    g.setAttribute('position', new F(this.p, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('uv', new F(this.u, 2)); g.setIndex(this.i);
    return new THREE.Mesh(g, mat);
  }
}
export class Fr { // a flat face to paint on: origin o, u to the right as you look at it, up, and n toward you
  constructor(b, o, u, n) { this.b = b; this.o = o; this.u = u; this.n = n; this.t = tone(n); }
  at(u, v, d = 0) { return [this.o[0] + this.u[0] * u + this.n[0] * d, this.o[1] + v, this.o[2] + this.u[2] * u + this.n[2] * d]; }
  put(cell, u, v, w, h, o = {}) { const d = o.d ?? .012; this.b.q(this.at(u, v, d), this.at(u + w, v, d), this.at(u + w, v + h, d), this.at(u, v + h, d), cell, o.tint, { t: this.t, ...o }); return this; }
  wall(u, v, w, h, tint, o = {}) { const T0 = o.tile || 1.2, nx = Math.max(1, Math.round(w / T0)), ny = Math.max(1, Math.round(h / T0)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) this.put(o.cell || 'plaster', u + w * i / nx, v + h * j / ny, w / nx, h / ny, { d: 0, ...o, tint, fx: i % 2, fy: j % 2 }); return this; }
  ln(u0, v0, u1, v1, w = .025, tint = T.black, d = .018) {
    const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / 1.6)), dx = (u1 - u0) / L, dy = (v1 - v0) / L, e = .012;
    for (let i = 0; i < n; i++) { const a = L * i / n - e, b = L * (i + 1) / n + e, j = rg(-.005, .005), j2 = rg(-.005, .005), h = w * rg(1.15, 1.6), P = (s, k, q) => this.at(u0 + dx * s - dy * (k * h + q), v0 + dy * s + dx * (k * h + q), d); this.b.q(P(a, -.5, j), P(b, -.5, j2), P(b, .5, j2), P(a, .5, j), i % 2 ? 'line' : 'line2', tint, { fx: rn() < .5 }); } return this;
  }
  frame(u, v, w, h, k, tint, d) { this.ln(u, v, u + w, v, k, tint, d); this.ln(u, v + h, u + w, v + h, k, tint, d); this.ln(u, v, u, v + h, k, tint, d); this.ln(u + w, v, u + w, v + h, k, tint, d); return this; }
}
/** 'z' faces us, 'l' faces +x (the left wall), 'r' faces -x (the right wall). */
export const face = (b, x, y, z, dir) => (dir === 'z' ? new Fr(b, [x, y, z], [1, 0, 0], [0, 0, 1]) : dir === 'l' ? new Fr(b, [x, y, z], [0, 0, -1], [1, 0, 0]) : new Fr(b, [x, y, z], [0, 0, 1], [-1, 0, 0]));
/** A painted box; z1 is nearest us. The back is never seen (the turn is limited), so it is not made. */
export function box(b, x0, x1, y0, y1, z0, z1, tint, o = {}) {
  const c = o.cell || 'plaster', k = o.line ?? .022, w = x1 - x0, h = y1 - y0, d = z1 - z0, out = {};
  for (const [dir, x, z, W] of [['l', x1, z1, d], ['r', x0, z0, d], ['z', x0, z1, w]]) { const f = (out[dir] = face(b, x, y0, z, dir)); f.wall(0, 0, W, h, (dir === 'z' && o.end) || tint, { cell: c, tile: o.tile }); if (k) f.frame(0, 0, W, h, k); }
  b.q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o.topCell || 'plaster', o.top || lt(tint, .16));
  if (k) for (const [p, q] of [[[x0, z1], [x1, z1]], [[x0, z0], [x1, z0]], [[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]]]) gl(b, ...p, ...q, k, T.black, 'line', y1 + .006);
  return out;
}
/** A brush line lying flat. */
export function gl(b, x0, z0, x1, z1, w, tint, cell = 'line', y = 0) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w * .7, nz = dx / L * w * .7; b.q([x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x0 - nx, y, z0 - nz], cell, tint, { fx: rn() < .5 }); }
/** Something lying on the floor or a table top. */
export const gd = (b, cell, x, z, w, d, tint, y = .004) => b.q([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], cell, tint);
/** A flat painted board standing up in its real size, its foot where the painting says it is. pics: several drawings on one spot (a flip book); show(i) picks one. */
export function board(pics, mat, o = {}) {
  const grp = new THREE.Group(), l = [pics].flat().map((cell, i) => { const K = CELLS[cell]; if (!K) throw Error('no cell ' + cell); const s = o.s ?? 1, x0 = -K.ax * s, y0 = -K.ay * s, w = K.mw * s, h = K.mh * s, b = new Build(); b.q([x0, y0, 0], [x0 + w, y0, 0], [x0 + w, y0 + h, 0], [x0, y0 + h, 0], cell, o.tint); const m = b.mesh(mat); m.visible = !i; grp.add(m); return m; });
  let at = 0; grp.userData.show = (i) => { i = Math.floor(i) % l.length; if (i === at) return; l[at].visible = false; l[at = i].visible = true; }; return grp;
}

export function material(tex, both) {
  const m = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: .5, side: both ? THREE.DoubleSide : 0 }); m.alphaToCoverage = true;
  // the sheet is uploaded premultiplied, so edges of white brush pieces do not pick up black; undone here
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = min(diffuseColor.rgb / max(diffuseColor.a, .02), vec3(1.));'); };
  return m;
}
export function texture(canvas) { const t = new THREE.CanvasTexture(canvas); t.premultiplyAlpha = true; t.anisotropy = 4; t.needsUpdate = true; return t; }

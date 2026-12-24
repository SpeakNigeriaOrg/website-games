// Cuts pieces out of the painted sheet and stands them up. No lights: flat tones by facing. After artlab/r3-3d/kit.js.
import * as THREE from '../../../engine/vendor/three.js';
export { THREE };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), UMBER = [58, 34, 32];
export const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const T = { white: '#ece4d0', yellow: '#dba02c', red: '#a33a2a', earth: '#b1714c', green: '#23523a', blue: '#27609c', grey: '#aebbb6', black: '#211c1b' }, lt = (c, t) => mix(c, T.white, t), dk = (c, t) => mix(c, T.black, t);
let sd = 11; export const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, rg = (a, b) => a + (b - a) * rn();
const tone = n => n[1] > .5 ? 0 : n[0] > .45 ? .3 : n[0] < -.45 ? .06 : .1; // light from the left
let CELLS; export const useCells = c => { CELLS = c; }, cellOf = n => CELLS[n];
export class Build {
  constructor() { this.p = []; this.c = []; this.u = []; this.i = []; }
  // a b c d: bottom-left, bottom-right, top-right, top-left as you look at it
  q(a, b, c, d, cell, tint = '#ffffff', o = {}) {
    const n = this.p.length / 3, K = CELLS[cell]; if (!K) throw Error('no cell ' + cell); const t = o.t || 0, R = rgb(tint).map((v, i) => Math.round(v + (UMBER[i] - v) * t));
    this.p.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) this.c.push(...R); const du = K.u1 - K.u0, [a0, a1] = o.uv || [0, 1], [l, r] = o.fx ? [K.u1, K.u0] : [K.u0 + du * a0, K.u0 + du * a1], [f, h] = o.fy ? [K.v0, K.v1] : [K.v1, K.v0];
    this.u.push(l, 1 - f, r, 1 - f, r, 1 - h, l, 1 - h); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); return this;
  }
  mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c.map(v => v / 255), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m; }
}
export class Fr { // a flat face to paint on: origin, u to the right as you look at it, n toward you
  constructor(b, o, u, n) { Object.assign(this, { b, o, u, n, t: tone(n) }); }
  at(u, v, d = 0) { const { o, u: U, n } = this; return [o[0] + U[0] * u + n[0] * d, o[1] + v, o[2] + U[2] * u + n[2] * d]; }
  put(cell, u, v, w, h, o = {}) { const d = o.d ?? .015; this.b.q(this.at(u, v, d), this.at(u + w, v, d), this.at(u + w, v + h, d), this.at(u, v + h, d), cell, o.tint, { t: this.t, ...o }); return this; }
  wall(u, v, w, h, tint, o = {}) { const S = o.tile || 1.6, nx = Math.max(1, Math.round(w / S)), ny = Math.max(1, Math.round(h / S)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) this.put(o.cell || 'plaster', u + w * i / nx, v + h * j / ny, w / nx, h / ny, { d: 0, tint, fx: i % 2, fy: j % 2, ...o }); return this; }
  ln(u0, v0, u1, v1, w = .03, tint = T.black, d = .025) { // a drawn line; a long one is several pulls of the brush, a little past the corner
    const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / 1.7)), dx = (u1 - u0) / L, dy = (v1 - v0) / L, e = .02;
    for (let i = 0; i < n; i++) { const a = L * i / n - e, b = L * (i + 1) / n + e, j = rg(-.006, .006), k2 = rg(-.006, .006), h = w * rg(.85, 1.2), P = (s, k, q) => this.at(u0 + dx * s - dy * (k * h + q), v0 + dy * s + dx * (k * h + q), d); this.b.q(P(a, -.5, j), P(b, -.5, k2), P(b, .5, k2), P(a, .5, j), i % 2 ? 'line' : 'line2', tint, { fx: rn() < .5 }); } return this; }
  frame(u, v, w, h, k = .03, tint, d) { return this.ln(u, v, u + w, v, k, tint, d).ln(u, v + h, u + w, v + h, k, tint, d).ln(u, v, u, v + h, k, tint, d).ln(u + w, v, u + w, v + h, k, tint, d); }
}
export const front = (b, x, y, z) => new Fr(b, [x, y, z], [1, 0, 0], [0, 0, 1]), right = (b, x, y, z) => new Fr(b, [x, y, z], [0, 0, -1], [1, 0, 0]), left = (b, x, y, z) => new Fr(b, [x, y, z], [0, 0, 1], [-1, 0, 0]); // right: faces +x, from its near edge; left: faces -x, from its far edge
export function box(b, x0, x1, y0, y1, z0, z1, tint, o = {}) { // a painted box with every edge drawn
  const w = x1 - x0, h = y1 - y0, d = z1 - z0, k = o.line ?? .03, f = o.cell ? { cell: o.cell, tile: o.tile } : { tile: o.tile };
  for (const [F, l] of [[right(b, x1, y0, z1), d], [left(b, x0, y0, z0), d], [front(b, x0, y0, z1), w]]) { F.wall(0, 0, l, h, tint, f); if (k) F.frame(0, 0, l, h, k); }
  if (o.top !== 0) b.q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 'plaster', o.top || lt(tint, .25)); if (o.under) b.q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 'solid', tint, { t: .6 });
}
export const ground = (b, x0, x1, z0, z1, y, cell, tint, o) => b.q([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], cell, tint, o);
export function gline(b, x0, z0, x1, z1, w, tint, y, cell = 'line') { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), nx = -dz / L * w / 2, nz = dx / L * w / 2; b.q([x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x0 - nx, y, z0 - nz], cell, tint, { fx: rn() < .5 }); }
export function stand(b, cell, x, y, z, s = 1, o = {}) { const K = CELLS[cell], w = K.w * s, h = K.h * s, l = x - (o.fx ? 1 - K.ax : K.ax) * w, f = y - (o.sink || 0); b.q([l, f, z], [l + w, f, z], [l + w, f + h, z], [l, f + h, z], cell, o.tint, o); }
export const patch = (b, x, z, w, d, y, c) => { for (const [a, e, f, g] of [[[-.5, .1], [-.34, .42], [.2, .5], [.62, .3]], [[-.5, .1], [.62, .3], [.7, -.1], [-.34, -.32]], [[-.34, -.32], [.7, -.1], [.4, -.45], [-.1, -.5]]]) b.q(...[a, e, f, g].map(p => [x + p[0] * w, y, z + p[1] * d]), 'solid', c); };
export const material = tex => { const m = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: .5, side: THREE.DoubleSide }); m.alphaToCoverage = true; return m; };

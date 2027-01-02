// Cuts pieces out of the painted sheet and stands them up in the world. No lights: three flat tones by facing.
import * as THREE from '../engine/vendor/three.js';
export { THREE };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), UMBER = [58, 34, 32];
let sd = 11; export const reseedK = n => { sd = n; }, rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, rg = (a, b) => a + (b - a) * rn(), pick = a => a[rn() * a.length | 0];
export const tone = n => n[1] > .5 ? 0 : n[1] < -.5 ? .58 : n[0] > .45 ? .27 : n[2] > .5 ? .1 : 0; // light from the left: tops and left faces lit, faces to us one step down, right faces in the dark mix

export class Build {
  constructor() { this.p = []; this.c = []; this.u = []; this.i = []; }
  get tris() { return this.i.length / 3; }
  // a b c d: bottom-left, bottom-right, top-right, top-left as you look at it. uv: sub-rectangle of the cell, v measured from its foot
  q(a, b, c, d, cell, tint = '#ffffff', o = {}) {
    const n = this.p.length / 3, K = CELLS[cell]; if (!K) { if (DROPPED.has(cell)) return this; throw Error('no cell ' + cell); } const t = o.t || 0, R = rgb(tint).map((v, i) => Math.round(v + (UMBER[i] - v) * t));
    this.p.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) this.c.push(R[0], R[1], R[2]);
    let [x0, y0, x1, y1] = o.uv || [0, 0, 1, 1]; if (o.fx) [x0, x1] = [x1, x0]; if (o.fy) [y0, y1] = [y1, y0];
    const U = x => K.u0 + (K.u1 - K.u0) * x, V = y => K.v1 - (K.v1 - K.v0) * y;
    if (o.rot) this.u.push(U(x0), V(y1), U(x0), V(y0), U(x1), V(y0), U(x1), V(y1)); else this.u.push(U(x0), V(y0), U(x1), V(y0), U(x1), V(y1), U(x0), V(y1));
    this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); return this;
  }
  mesh(mat, dyn) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c.map((v) => v / 255), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.userData.tris = this.tris; return m; }
}
const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export class Fr { // a flat face to paint on: origin o, u to the right as you look at it, up, and n toward you
  constructor(b, o, u, n) { this.b = b; this.o = o; this.u = u; this.n = n; this.t = tone(n); }
  at(u, v, d = 0) { return [this.o[0] + this.u[0] * u + this.n[0] * d, this.o[1] + v, this.o[2] + this.u[2] * u + this.n[2] * d]; }
  put(cell, u, v, w, h, o = {}) { const d = o.d ?? .015, s = o.skew || 0; this.b.q(this.at(u, v, d), this.at(u + w, v + s, d), this.at(u + w, v + h + s, d), this.at(u, v + h, d), cell, o.tint, { t: (o.t ?? this.t), ...o }); return this; }
  wall(u, v, w, h, tint, o = {}) { const T0 = o.tile || 2.7, nx = Math.max(1, Math.round(w / T0)), ny = Math.max(1, Math.round(h / T0)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) this.put(o.cell || 'plaster', u + w * i / nx, v + h * j / ny, w / nx, h / ny, { d: 0, ...o, tint, fx: i % 2, fy: j % 2 }); return this; }
  ln(u0, v0, u1, v1, w = .05, tint = T.black, d = .03) { // a drawn line; long ones are made of several pulls of the brush
    const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / 3)), dx = (u1 - u0) / L, dy = (v1 - v0) / L, e = .03;
    for (let i = 0; i < n; i++) { const a = L * i / n - e, b = L * (i + 1) / n + e, j = rg(-.012, .012), j2 = rg(-.012, .012), h = w * rg(.85, 1.2); const P = (s, k, q) => this.at(u0 + dx * s - dy * (k * h + q), v0 + dy * s + dx * (k * h + q), d); this.b.q(P(a, -.5, j), P(b, -.5, j2), P(b, .5, j2), P(a, .5, j), i % 2 ? 'line' : 'line2', tint, { fx: rn() < .5 }); } return this; }
  frame(u, v, w, h, k = .05, tint, d) { this.ln(u, v, u + w, v, k, tint, d); this.ln(u, v + h, u + w, v + h, k, tint, d); this.ln(u, v, u, v + h, k, tint, d); this.ln(u + w, v, u + w, v + h, k, tint, d); return this; }
}
export const face = (b, x, y, z, dir) => dir === 'z' ? new Fr(b, [x, y, z], [1, 0, 0], [0, 0, 1]) : dir === 'l' ? new Fr(b, [x, y, z], [0, 0, -1], [1, 0, 0]) : new Fr(b, [x, y, z], [0, 0, 1], [-1, 0, 0]); // 'l': faces +x (left side of the street); 'r': faces -x
export function box(b, x0, x1, y0, y1, z0, z1, tint, o = {}) { // z1 nearest us. Painted on the faces a driver can see
  const c = o.cell || 'plaster', k = o.line ?? .045, w = x1 - x0, h = y1 - y0, d = z1 - z0, T1 = o.tile;
  if (x1 < 0 || o.all) { const f = face(b, x1, y0, z1, 'l'); f.wall(0, 0, d, h, tint, { cell: c, tile: T1 }); if (k) f.frame(0, 0, d, h, k); }
  if (x0 > 0 || o.all) { const f = face(b, x0, y0, z0, 'r'); f.wall(0, 0, d, h, tint, { cell: c, tile: T1 }); if (k) f.frame(0, 0, d, h, k); }
  const f = face(b, x0, y0, z1, 'z'); f.wall(0, 0, w, h, o.end || tint, { cell: c, tile: T1 }); if (k) f.frame(0, 0, w, h, k);
  if (y1 < 2.8 || o.top) b.q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 'plaster', o.top || lt(tint, .15));
  if (y0 > 2.2) b.q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 'solid', tint, { t: .6 });
}
// brush lines and strokes lying on the ground
export function gl(b, x0, z0, x1, z1, w, tint, cell = 'line', y = 0) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w / 2, nz = dx / L * w / 2; b.q([x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x0 - nx, y, z0 - nz], cell, tint, { fx: rn() < .5, fy: rn() < .5 }); }
export const gd = (b, cell, x, z, w, d, tint, y = 0) => b.q([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], cell, tint, { fx: rn() < .5 });

export const U = { bend: { value: new THREE.Vector2(0, 0) } };
export function material(tex, o = {}) {
  const m = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: .5, side: THREE.DoubleSide }); m.alphaToCoverage = true;
  if (o.flat) { m.depthTest = false; m.depthWrite = false; }
  if (!o.far) m.onBeforeCompile = s => { s.uniforms.bend = U.bend; s.vertexShader = 'uniform vec2 bend;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xy += bend * mvPosition.z * mvPosition.z; gl_Position = projectionMatrix * mvPosition;'); };
  m.customProgramCacheKey = () => o.far ? 'far' : 'near'; return m;
}
/** The games' small three.js has no DataTexture, so a canvas texture is told that it is one: the hand-made smaller levels keep thin ink lines whole. */
export function texture(A) { const L = A.levels[0], t = new THREE.CanvasTexture(A.canvas); t.isDataTexture = true; t.image = { data: L.data, width: L.width, height: L.height }; t.mipmaps = A.levels; t.generateMipmaps = false; t.flipY = false; t.format = 1023; t.type = 1018; t.magFilter = 1006; t.minFilter = 1008; t.anisotropy = 4; t.unpackAlignment = 2; t.needsUpdate = true; return t; }

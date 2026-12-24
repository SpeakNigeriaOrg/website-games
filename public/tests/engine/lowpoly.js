// Small 3D things made in code: a model is a list of coloured parts joined into one mesh, so each costs one draw.
import * as T from './vendor/three.js';
const TAU = Math.PI * 2, once = (f) => { let v; return () => (v ??= f()); };
export const GEO = {
  box: once(() => new T.BoxGeometry(1, 1, 1)), ball: once(() => new T.IcosahedronGeometry(1, 2)), gem: once(() => new T.IcosahedronGeometry(1, 0)), blob: once(() => new T.IcosahedronGeometry(1, 1)),
  cyl: once(() => new T.CylinderGeometry(1, 1, 1, 12)), taper: once(() => new T.CylinderGeometry(0.62, 1, 1, 12)), bowl: once(() => new T.CylinderGeometry(1, 0.6, 1, 14)), cone: once(() => new T.ConeGeometry(1, 1, 12)), ring: once(() => new T.TorusGeometry(1, 0.22, 6, 18)), smile: once(() => new T.TorusGeometry(1, 0.2, 5, 10, Math.PI)),
};
const paint = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
export const ghostPaint = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide });
/** model([kind, colour, [x,y,z], [sx,sy,sz] or s, [rx,ry,rz]], ...) */
export function model(...parts) {
  const pos = [], col = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), k = new T.Color();
  for (const [kind, colour, at = [0, 0, 0], size = 1, turn = [0, 0, 0]] of parts) {
    const g0 = GEO[kind](), g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, s = Array.isArray(size) ? size : [size, size, size];
    m.compose(new T.Vector3(...at), q.setFromEuler(e.set(...turn)), new T.Vector3(...s)); k.set(colour);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); col.push(k.r, k.g, k.b); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return new T.Mesh(g, paint);
}
const blot = once(() => new T.CircleGeometry(1, 20)), blotMat = once(() => new T.MeshBasicMaterial({ color: '#4a2412', transparent: true, opacity: 0.26, depthWrite: false }));
/** A soft-looking shadow lying flat; move it with the thing it belongs to. */
export function shadow(rx, rz = rx) { const m = new T.Mesh(blot(), blotMat()); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.y = 0.02; return m; }
export { T, TAU };

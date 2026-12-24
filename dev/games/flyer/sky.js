// The flyer's world. Distance along the river is `s`; world z is -s. The river's bends repeat every LOOP units, so the
// country is built once as a ring of chunks that are moved ahead as they fall behind.
import * as T from '../engine/vendor/three.js';
export const BAND = { low: 4, mid: 9, high: 14 }, COL = { high: '#ffd45c', mid: '#ff7f66', low: '#5b8cff' };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOP = 720, CHUNK = 60, NCH = LOOP / CHUNK, TAU = Math.PI * 2, BACK = 14, EYE = 11;
const wave = (s, k, p = 0) => Math.sin(TAU * k * s / LOOP + p);
/** Where the river's middle is. */
export const bendX = (s) => 14 * wave(s, 2) + 7 * wave(s, 5, 1);
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const SUN = new T.Vector3(0.5, 0.75, 0.42).normalize();

const THEMES = [ // top of the sky, horizon (also the haze), water, light on the land
  ['#2f9fe8', '#d4f1fb', '#3fb6d9', '#ffffff'], ['#3a8fd0', '#ffe2b0', '#4aa6c4', '#ffe9c4'], ['#5a5fc0', '#ffb58a', '#7a7fd0', '#ffc9a8'],
  ['#18a5c9', '#dcfbe8', '#2fc4b8', '#f2fff0'], ['#3b3f9a', '#f79bb0', '#5c66c4', '#e2b8e0'],
];

// ---------------------------------------------------------------- land: every triangle joins one list per chunk, its light painted in
function builder() {
  const pos = [], col = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), e = new T.Vector3(), k = new T.Color();
  const tri = (p, q, r, hex, glow = 0) => {
    n.crossVectors(e.subVectors(q, p), c.subVectors(r, p)).normalize(); k.set(hex);
    const l = glow || 0.62 + 0.42 * Math.max(0, n.dot(SUN)) + 0.1 * n.y; for (const v of [p, q, r]) { pos.push(v.x, v.y, v.z); col.push(k.r * l, k.g * l, k.b * l); }
  };
  const m = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), V = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  return {
    tri,
    add(geo, hex, x, y, z, { sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0 } = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position; m.compose(a.set(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), b.set(sx, sy, sz));
      for (let i = 0; i < P.count; i += 3) { V.forEach((v, j) => v.fromBufferAttribute(P, i + j).applyMatrix4(m)); tri(V[0], V[1], V[2], hex); }
    },
    mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeBoundingSphere(); return new T.Mesh(g, mat); },
  };
}
const OFF = [-170, -120, -80, -54, -36, -24, -16, -11, -7, 7, 11, 16, 24, 36, 54, 80, 120, 170];
function land(off, s) {
  const d = Math.abs(off); if (d <= 7) return -1.6; if (d <= 11) return 0.35;
  const k = Math.min(1, (d - 11) / 95), side = off > 0 ? 2.1 : 0;
  return 0.7 + k * k * (30 + 13 * wave(s, 7, side) + 8 * wave(s, 13, side * 2)) + Math.min(1, (d - 11) / 14) * (0.8 + 0.7 * wave(s, 19, off));
}
const G = {};
function shapes() {
  G.ico = new T.IcosahedronGeometry(1, 0); G.cone = new T.ConeGeometry(1, 1, 6); G.trunk = new T.CylinderGeometry(0.7, 1, 1, 5); G.box = new T.BoxGeometry(1, 1, 1);
  G.hut = new T.CylinderGeometry(1, 1, 1, 8); G.roof = new T.ConeGeometry(1, 1, 8); G.leaf = new T.ConeGeometry(0.5, 1, 3);
}
const PROPS = {
  palm(b, x, y, z, r) { const h = 7 + r * 4, lean = (r - 0.5) * 0.3; b.add(G.trunk, '#9a6a3f', x, y + h / 2, z, { sx: 0.35, sy: h, rz: lean }); const tx = x - Math.sin(lean) * h / 2, ty = y + h * 0.98;
    for (let i = 0; i < 6; i++) { // each leaf rises from the crown, then droops
      const a = i / 6 * TAU + r * 6, c = i % 2 ? '#2f9e4f' : '#46c06a', P = (d, h, w) => new T.Vector3(tx + Math.cos(a) * d - Math.sin(a) * w, ty + h, z + Math.sin(a) * d + Math.cos(a) * w), m1 = P(1.7, 0.75, 0.55), m2 = P(1.7, 0.75, -0.55), o = P(0, 0, 0), e = P(3.7, -1.3 - (i % 3) * 0.4, 0);
      b.tri(o, m1, m2, c); b.tri(m1, e, m2, c); } b.add(G.ico, '#7a4a22', tx, ty - 0.25, z, { sx: 0.5 }); },
  tree(b, x, y, z, r) { const h = 3 + r * 2; b.add(G.trunk, '#7a4a2a', x, y + h / 2, z, { sx: 0.5, sy: h }); b.add(G.ico, '#2f8f4a', x, y + h + 1.4, z, { sx: 2.8, sy: 2.3, ry: r * 6 }); b.add(G.ico, '#45ad5c', x + 0.7, y + h + 3, z + 0.4, { sx: 1.8, sy: 1.5, ry: r * 9 }); },
  hut(b, x, y, z, r) { b.add(G.hut, '#e2a96a', x, y + 1.4, z, { sx: 2.4, sy: 3 }); b.add(G.roof, '#b5763a', x, y + 4.1, z, { sx: 3.5, sy: 2.8, ry: r }); b.add(G.box, '#5a341f', x - Math.sign(x || 1) * 2.2, y + 1.1, z, { sx: 0.7, sy: 2, sz: 1.2 }); },
  bush(b, x, y, z, r) { b.add(G.ico, r > 0.5 ? '#3aa35a' : '#57b84e', x, y + 0.6, z, { sx: 1.7 + r, sy: 1.2, ry: r * 7 }); if (r > 0.6) b.add(G.ico, '#ff7fa8', x + 0.5, y + 1.7, z + 0.5, { sx: 0.45 }); },
  rock(b, x, y, z, r) { b.add(G.ico, '#a89a8c', x, y + 0.3, z, { sx: 1.2 + r, sy: 0.9, ry: r * 5 }); },
};
function chunk(i, mat) {
  const b = builder(), s0 = i * CHUNK, N = 10, p = (o, j) => { const s = s0 + j * CHUNK / N; return new T.Vector3(bendX(s) + o, land(o, s), -(j * CHUNK / N)); };
  for (let j = 0; j < N; j++) for (let k = 0; k < OFF.length - 1; k++) {
    const o = OFF[k], o2 = OFF[k + 1], mid = Math.abs(o + o2) / 2, A = p(o, j), B = p(o2, j), C = p(o2, j + 1), D = p(o, j + 1), h = hash(i * 311 + j * 17 + k);
    if (mid < 7) continue; // under the water
    const c = mid < 12 ? '#efd9a0' : mid > 95 ? (h > 0.5 ? '#4f9f63' : '#5aab6a') : ['#7ccb4f', '#74c247', '#86d257'][Math.floor(h * 3)];
    b.tri(A, B, C, c); b.tri(A, C, D, c);
  }
  // near the bank things stand close together: they are what makes the speed visible
  for (let j = 0; j < 34; j++) {
    const r = hash(i * 91 + j * 7.3), r2 = hash(i * 57 + j * 3.1), side = j % 2 ? 1 : -1, near = j < 20, off = side * (near ? 12.5 + r * 9 : 26 + r * 60), ds = (j / 34 + r2 * 0.03) * CHUNK, s = s0 + ds;
    const village = i % 4 === 1, kind = near ? (village && r2 > 0.55 ? 'hut' : r2 < 0.3 ? 'palm' : r2 < 0.5 ? 'tree' : r2 < 0.85 ? 'bush' : 'rock') : r2 < 0.65 ? 'tree' : 'palm';
    PROPS[kind](b, bendX(s) + off + (kind === 'hut' ? side * 4 : 0), land(off, s) - 0.15, -ds, r);
  }
  // light on the water, streaming past
  for (let j = 0; j < 16; j++) { const o = (hash(i * 13 + j) - 0.5) * 12, ds = hash(i * 29 + j * 5) * (CHUNK - 4), x = bendX(s0 + ds) + o, w = 0.1 + hash(j) * 0.12, len = 2 + hash(j * 3) * 2.5; const v = (dx, dz) => new T.Vector3(x + dx, 0.02, -(ds + dz)); b.tri(v(-w, len / 2), v(0, 0), v(w, len / 2), '#c9f0fa', 1); b.tri(v(-w, len / 2), v(w, len / 2), v(0, len), '#c9f0fa', 1); }
  const m = b.mesh(mat); m.userData.i = i; return m;
}

// ---------------------------------------------------------------- the bird
function makeBird() {
  const L = (c) => new T.MeshLambertMaterial({ color: c, flatShading: true, side: T.DoubleSide }), bird = new T.Group(), part = (g, c, x, y, z, sx, sy, sz, parent = bird) => { const m = new T.Mesh(g, L(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const ball = new T.IcosahedronGeometry(1, 1);
  part(ball, '#16a5a0', 0, 0, 0, 0.62, 0.56, 1.25); part(ball, '#ff9a3c', 0, -0.17, -0.2, 0.52, 0.46, 1.0); part(ball, '#1391a8', 0, 0.34, -1.25, 0.5, 0.48, 0.52);
  const beak = part(new T.ConeGeometry(0.2, 0.8, 5), '#ffcf3f', 0, 0.28, -1.95, 1, 1, 1); beak.rotation.x = -Math.PI / 2;
  for (const x of [-0.34, 0.34]) { part(ball, '#ffffff', x, 0.48, -1.5, 0.15, 0.15, 0.15); part(ball, '#1a2238', x * 1.15, 0.49, -1.6, 0.09, 0.09, 0.09); }
  const flat = (pts) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g; };
  const tail = new T.Group(); tail.position.set(0, 0.05, 1.05); bird.add(tail);
  for (const [a, c] of [[-0.35, '#ff7f3f'], [0, '#ffb23f'], [0.35, '#ff7f3f']]) { const f = part(flat([-0.16, 0, 0, 0.16, 0, 0, 0.26, 0.05, 1.5, -0.16, 0, 0, 0.26, 0.05, 1.5, -0.26, 0.05, 1.5]), c, 0, 0, 0, 1, 1, 1, tail); f.rotation.y = a; }
  const wings = [-1, 1].map((d) => {
    const root = new T.Group(), tip = new T.Group(); root.position.set(d * 0.42, 0.18, -0.15); bird.add(root); tip.position.x = d * 1.35; root.add(tip);
    part(flat([0, 0, -0.65, d * 1.35, 0, -0.75, d * 1.35, 0, 0.55, 0, 0, -0.65, d * 1.35, 0, 0.55, 0, 0, 0.75]), '#18b3ad', 0, 0, 0, 1, 1, 1, root);
    part(flat([0, 0, -0.75, d * 1.5, 0, 0.15, d * 1.1, 0, 0.6, 0, 0, -0.75, d * 1.1, 0, 0.6, 0, 0, 0.55]), '#ffb23f', 0, 0, 0, 1, 1, 1, tip);
    return { root, tip, d };
  });
  return { bird, tail, wings };
}

// ---------------------------------------------------------------- the picture on its balloon
function paintBalloon(cv, img) {
  const g = cv.getContext('2d'); g.clearRect(0, 0, 512, 640); const cx = 256, cy = 250, R = 232;
  g.save(); g.beginPath(); g.arc(cx, cy, R, Math.PI * 0.86, Math.PI * 0.14); g.quadraticCurveTo(410, 470, 318, 520); g.lineTo(194, 520); g.quadraticCurveTo(102, 470, cx + R * Math.cos(Math.PI * 0.86), cy + R * Math.sin(Math.PI * 0.86)); g.closePath(); g.clip();
  ['#e4572e', '#f7b733', '#e4572e', '#f7b733', '#e4572e', '#f7b733', '#e4572e'].forEach((c, i) => { g.fillStyle = c; g.fillRect(24 + i * 67, 0, 68, 540); }); g.restore();
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(cx, cy, 184, 0, TAU); g.fill(); g.save(); g.clip();
  if (img?.naturalWidth) { const k = 290 / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k; g.globalCompositeOperation = 'multiply'; g.drawImage(img, cx - w / 2, cy - h / 2, w, h); } g.restore();
  g.strokeStyle = '#7a4a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 520); g.lineTo(214, 572); g.moveTo(312, 520); g.lineTo(298, 572); g.stroke(); g.fillStyle = '#a8703c'; g.beginPath(); g.roundRect(204, 568, 104, 62, 12); g.fill();
}

export function createSky(canvas) {
  shapes();
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, 0.5, 520);
  const fog = scene.fog = new T.Fog('#d4f1fb', 70, 260); scene.add(new T.HemisphereLight('#ffffff', '#88a070', 2.2)); const sun = new T.DirectionalLight('#fff2d0', 1.8); sun.position.copy(SUN); scene.add(sun);
  const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), chunks = Array.from({ length: NCH }, (_, i) => chunk(i, mat)); chunks.forEach((c) => scene.add(c));
  const water = new T.Mesh(new T.PlaneGeometry(500, 700), new T.MeshBasicMaterial({ color: '#3fb6d9' })); water.rotation.x = -Math.PI / 2; water.position.y = -0.1; scene.add(water);
  const dome = new T.Mesh(new T.SphereGeometry(400, 16, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color() }, low: { value: new T.Color() } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(.02,.55,h)),1.);\n#include <colorspace_fragment>\n}' })); dome.renderOrder = -1; scene.add(dome);
  const clouds = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#8899aa', emissiveIntensity: 0.5, flatShading: true, fog: true }), 36); clouds.frustumCulled = false; scene.add(clouds);
  const { bird, tail, wings } = makeBird(); scene.add(bird);
  const shade = new T.Mesh(new T.CircleGeometry(1, 16), new T.MeshBasicMaterial({ color: '#0b3a4a', transparent: true, opacity: 0.3, depthWrite: false })); shade.rotation.x = -Math.PI / 2; scene.add(shade);
  const wind = new T.InstancedMesh(new T.BoxGeometry(0.05, 0.05, 1), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false, depthWrite: false }), 26); wind.frustumCulled = false; scene.add(wind);
  const bitsN = 90, bitMesh = new T.InstancedMesh(new T.PlaneGeometry(0.34, 0.5), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), bitsN), bits = []; bitMesh.frustumCulled = false; scene.add(bitMesh);
  for (let i = 0; i < bitsN; i++) bitMesh.setColorAt(i, new T.Color(['#ffd45c', '#ff7f66', '#5b8cff', '#ffffff', '#7df0c8'][i % 5]));
  const torus = new T.TorusGeometry(2.25, 0.27, 6, 22), halo = new T.TorusGeometry(2.25, 0.5, 5, 22), seedGeo = new T.IcosahedronGeometry(0.36, 0);
  const balloonCv = document.createElement('canvas'); balloonCv.width = 512; balloonCv.height = 640; const balloonTex = new T.CanvasTexture(balloonCv); balloonTex.colorSpace = T.SRGBColorSpace;
  const balloon = new T.Sprite(new T.SpriteMaterial({ map: balloonTex, fog: false, transparent: true, depthWrite: false })); balloon.visible = false; scene.add(balloon);

  const S = { s: 0, v: 24, y: 9, vy: 0, to: 9, boost: 0, say: 0 }, gates = [], seeds = [], B = { on: false, k: 0, leave: 0 };
  const theme = THEMES[0].map((c) => new T.Color(c)), want = THEMES[0].map((c) => new T.Color(c)); let time = 0, flap = 0, bitAt = 0, W = 1, H = 1, ratio = Math.min(1.75, devicePixelRatio || 1), slow = 0, warm = 0, roll = 0;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), v3 = new T.Vector3(), one = new T.Vector3(1, 1, 1), eu = new T.Euler();
  const ringMat = (c) => new T.MeshBasicMaterial({ color: c, transparent: true, fog: false });

  const api = {
    S, gates, get W() { return W; }, get H() { return H; }, get ratio() { return ratio; },
    resize() { W = innerWidth; H = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); },
    theme(i) { THEMES[i % THEMES.length].forEach((c, k) => want[k].set(c)); },
    /** One syllable's gate at distance s. `open`: only its own ring, in its colour; otherwise three plain ones. */
    gate(s, tone, open) {
      const g = { s, tone, open, rings: {}, done: null, shown: !open };
      for (const t of open ? [tone] : ['high', 'mid', 'low']) { const r = new T.Mesh(torus, ringMat(open ? COL[t] : '#ffffff')); r.add(new T.Mesh(halo, new T.MeshBasicMaterial({ color: open ? COL[t] : '#ffffff', transparent: true, opacity: 0.22, fog: false, depthWrite: false }))); r.position.set(bendX(s), BAND[t], -s); r.rotation.y = -Math.atan((bendX(s + 1) - bendX(s - 1)) / 2); r.userData = { k: open ? 0 : 1, to: 1, pop: 0 }; r.scale.setScalar(open ? 0.001 : 1); scene.add(r); g.rings[t] = r; }
      gates.push(g); return g;
    },
    show(g) { if (g.shown) return; g.shown = true; g.rings[g.tone].userData.pop = 1; },
    pulse(g) { const r = g?.rings[g.tone]; if (r) r.userData.pop = 1; },
    /** The right ring of a plain stack shows itself after a miss. */
    reveal(g) { const r = g.rings[g.tone]; if (r) { r.material.color.set(COL[g.tone]); r.userData.pop = 1.4; } },
    pass(g, t, ok) { const r = g.rings[t]; if (!r) return; if (ok) { r.material.color.set(COL[t]); r.userData.burst = 0.001; } else { r.material.color.set('#8a93a5'); r.userData.fade = 1; } },
    seed(s, y) { const m = new T.Mesh(seedGeo, new T.MeshBasicMaterial({ color: '#fff0a0', fog: false })); m.position.set(bendX(s), y, -s); scene.add(m); seeds.push({ s, y, m }); },
    clear() { for (const g of gates) for (const r of Object.values(g.rings)) { scene.remove(r); r.material.dispose(); r.children[0].material.dispose(); } gates.length = 0; seeds.forEach((d) => { scene.remove(d.m); d.m.material.dispose(); }); seeds.length = 0; },
    balloon(img) { paintBalloon(balloonCv, img); balloonTex.needsUpdate = true; Object.assign(B, { on: true, k: 0, leave: 0 }); balloon.visible = true; },
    letGo() { B.leave = 0.001; },
    confetti(n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = 3 + Math.random() * 8; bits[bitAt++ % bitsN] = { x: bendX(S.s) + Math.cos(a), y: S.y + Math.sin(a), s: S.s + 2, vx: Math.cos(a) * u, vy: Math.sin(a) * u + 3, vs: S.v * S.gain + 4 + Math.random() * 14, life: 1.1, r: Math.random() * 6 }; } },
    /** Height under a point of the screen, at the bird's distance. */
    heightAt(py) { v3.set(0, 1 - 2 * py / H, 0.5).unproject(cam).sub(cam.position); return cam.position.y + v3.y * (Math.abs(BACK / v3.z)); },
    screenY(y) { v3.set(bendX(S.s), y, -S.s).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },
    onPass: null, onSeed: null,
    draw(dt) {
      time += dt; S.boost = Math.max(0, S.boost - dt); const gain = (S.gain = (S.gain ?? 1) + (((S.boost > 0 ? 1.8 : 1) - (S.gain ?? 1)) * Math.min(1, dt * (S.boost > 0 ? 6 : 2.6)))), ds = S.v * gain * dt; S.s += ds;
      const y0 = S.y; S.y += (S.to - S.y) * (1 - Math.exp(-dt * 9)); S.vy += ((S.y - y0) / Math.max(dt, 0.001) - S.vy) * Math.min(1, dt * 14);
      const s = S.s, x = bendX(s), slope = (bendX(s + 2) - bendX(s - 2)) / 4, turn = (bendX(s + 14) - 2 * bendX(s) + bendX(s - 14)) / 196;
      // land
      for (const c of chunks) { const lap = Math.ceil((s - BACK - CHUNK - 6 - c.userData.i * CHUNK) / LOOP); c.position.z = -(c.userData.i * CHUNK + lap * LOOP); c.visible = c.userData.i * CHUNK + lap * LOOP < s + 290; }
      for (let k = 0; k < 4; k++) theme[k].lerp(want[k], Math.min(1, dt * 1.2)); dome.material.uniforms.top.value.copy(theme[0]); dome.material.uniforms.low.value.copy(theme[1]); fog.color.copy(theme[1]); water.material.color.copy(theme[2]); mat.color.copy(theme[3]);
      for (let i = 0; i < 36; i++) { const g = Math.floor(i / 3), at = g * 34 + 17, d = ((at - s * 0.55) % 408 + 408) % 408 - 30, side = g % 2 ? 1 : -1; m4.compose(v3.set(x * 0.4 + side * (34 + hash(g) * 60) + (i % 3 - 1) * 5, 34 + hash(g + 9) * 26 + (i % 3 === 1 ? 1.5 : 0), -(s + d)), q.identity(), one.set(5.5, i % 3 === 1 ? 3.6 : 2.5, 3.8)); clouds.setMatrixAt(i, m4); } clouds.instanceMatrix.needsUpdate = true; one.set(1, 1, 1);
      // bird: beats hard to climb, holds its wings out to fall
      const climb = Math.max(-1, Math.min(1, S.vy / 16)); flap += dt * (7 + 13 * Math.max(0, climb) + (gain - 1) * 9); const amp = climb < -0.15 ? 0.12 : 0.5 + 0.35 * Math.max(0, climb), f = Math.sin(flap) * amp + (climb < -0.15 ? 0.35 : 0.08);
      for (const w of wings) { w.root.rotation.z = w.d * f; w.tip.rotation.z = w.d * (Math.sin(flap - 0.9) * amp * 0.9 - 0.06); w.root.rotation.y = -w.d * (gain - 1) * 0.55; w.tip.rotation.y = -w.d * (gain - 1) * 0.5; }
      roll += (Math.max(-0.7, Math.min(0.7, -turn * 45)) - roll) * Math.min(1, dt * 5); bird.position.set(x, S.y + Math.sin(time * 3) * 0.12, -s); bird.rotation.set(climb * 0.6, -Math.atan(slope), roll, 'YXZ'); tail.rotation.x = -climb * 0.4;
      shade.position.set(x, 0.06, -s); shade.scale.set(2.3 - S.y * 0.07, 1.5 - S.y * 0.05, 1); shade.material.opacity = 0.4 - S.y * 0.014;
      // gates
      for (const g of gates) {
        if (g.done == null && s >= g.s) { g.done = true; api.onPass?.(g); }
        for (const r of Object.values(g.rings)) { const u = r.userData; if (g.shown) u.k += (u.to - u.k) * Math.min(1, dt * 9); u.pop *= Math.exp(-dt * 5); let k = u.k * (1 + 0.35 * u.pop);
          if (u.burst) { u.burst += dt; k *= 1 + u.burst * 3; r.material.opacity = Math.max(0, 1 - u.burst * 3); r.children[0].material.opacity = r.material.opacity * 0.3; r.position.z -= ds * 0.85; } if (u.fade) r.material.opacity = Math.max(0.2, r.material.opacity - dt * 2);
          r.scale.setScalar(Math.max(0.001, k)); r.visible = g.s > s - BACK - 4 || (!!u.burst && u.burst < 0.4); r.children[0].rotation.z = time; }
      }
      for (const d of seeds) if (d.m.visible) { d.m.rotation.y = time * 4; if (s >= d.s - 0.8) { d.m.visible = false; if (Math.abs(S.y - d.y) < 2.3) api.onSeed?.(); } }
      // balloon keeps ahead; on letting go it climbs away
      if (B.on) { B.k = Math.min(1, B.k + dt * 1.9); const e = 1 - (1 - B.k) ** 3; if (B.leave) B.leave += dt; const D = 40 + (1 - e) * 90, up = B.leave ? B.leave * B.leave * 34 : 0, sc = Math.min(15, 27 * W / H) * (1 + 0.07 * Math.sin(time * 16) * S.say) * (1 + (B.leave ? Math.sin(Math.min(1, B.leave * 4) * Math.PI) * 0.25 : 0)); balloon.position.set(cam.position.x + (bendX(s + D * 0.4) - cam.position.x) * 0.5, 27.5 + Math.sin(time * 1.4) * 0.5 + up, -(s + D)); balloon.scale.set(sc, sc * 1.25, 1); if (B.leave > 1.3) { B.on = false; balloon.visible = false; } }
      // air
      const rush = calm ? 0 : Math.max(0, gain - 1.05); wind.material.opacity = Math.min(0.6, rush * 0.9); wind.visible = rush > 0.02;
      if (wind.visible) { for (let i = 0; i < 26; i++) { const a = hash(i) * TAU, r = 6 + hash(i + 50) * 9, d = 60 - ((s * 1.6 + hash(i + 20) * 74) % 74); m4.compose(v3.set(x + Math.cos(a) * r, Math.max(1, 9.5 + Math.sin(a) * r), -(s + d)), q.identity(), one.set(1, 1, 5 + rush * 6)); wind.setMatrixAt(i, m4); } wind.instanceMatrix.needsUpdate = true; one.set(1, 1, 1); }
      for (let i = 0; i < bitsN; i++) { const p = bits[i]; if (p && p.life > 0) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt; p.vy -= 12 * dt; p.vx *= 1 - dt; q.setFromEuler(eu.set(p.r + time * 7, time * 5 + p.r, 0)); m4.compose(v3.set(p.x, p.y, -p.s), q, one.setScalar(Math.min(1, p.life * 2))); } else m4.makeScale(0, 0, 0); bitMesh.setMatrixAt(i, m4); } bitMesh.instanceMatrix.needsUpdate = true; one.set(1, 1, 1);
      // camera: level enough to judge height by, leaning a little into the bends
      const cs = s - BACK - (calm ? 0 : (gain - 1) * 3.5); cam.position.set(bendX(cs) * 0.75 + x * 0.25, EYE + (S.y - 9) * 0.12, -cs); cam.lookAt(bendX(s + 14) * 0.6 + x * 0.4, 9.8 + (S.y - 9) * 0.1, -(s + 14)); if (!calm) cam.rotateZ(roll * 0.22);
      const fov = 62 + (calm ? 0 : (gain - 1) * 16); if (Math.abs(fov - cam.fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
      water.position.set(x, -0.1, -s - 200); dome.position.copy(cam.position);
      gl.render(scene, cam);
      // a phone that falls behind gets a softer picture rather than a jerky one
      warm += dt; if (warm > 2) { slow = slow * 0.97 + (dt > 0.024 ? 0.03 : 0); if (slow > 0.6 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.75); slow = 0; warm = 0; api.resize(); } }
    },
    get info() { return gl.info.render; },
  };
  api.resize(); return api;
}

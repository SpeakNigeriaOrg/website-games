// Driving home. Left and right by arrow keys or by touching either side of the road (or sliding).
import { THREE, Build, material, texture, U } from './kit.js';
import { chunk, people, backdrop, CH, N, ROAD } from './world.js';
import { vehicle, cutVehicle, volPerson } from './movers.js';
const Q = new URLSearchParams(location.search), LOOP = CH * N, canvas = document.getElementById('c'), t0 = performance.now();
const A = paintAtlas(), tex = texture(A), paintMs = performance.now() - t0;
const gl_ = new THREE.WebGLRenderer({ canvas, context: canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }) }); gl_.outputColorSpace = 'srgb-linear'; // colours go to the screen exactly as mixed
const skyC = hex(lt(T.grey, .42)); gl_.setClearColor(new THREE.Color().setRGB(...skyC.map(v => v / 255)), 1); gl_.info.autoReset = true;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .3, 400), solid = material(tex), flat = material(tex, { flat: 1 }), far = material(tex, { flat: 1, far: 1 });
const put = (b, m, o = 0) => { const x = b.mesh(m); x.renderOrder = o; scene.add(x); return x; };
const back = put(backdrop(), far, -3), chunks = [], volume = Q.get('people') === 'volume', cutCars = Q.get('cars') === 'cut';
for (let i = 0; i < N; i++) { const c = chunk(i); if (volume) for (const p of people) if (p.ch === i && !p.still) { const nm = { trader: 'trader', father: 'father', boy: 'boy', home: 'trader', driver: 'father', tray: 'father', student: 'boy', mum: 'trader', sackman: 'father' }[p.cell]; if (nm) { volPerson(c.solid, nm, p.x, p.z); p.gone = 1; } } chunks.push({ g: put(c.ground, flat, -2), s: put(c.solid, solid, 0) }); }

// ---- boards: every person is one flat painted board, turned most of the way toward us and rocked in steps when it walks
const DIR = { home: 1, boy: 1, sackman: 1, tray: -1, pairback: -1, mum: -1, agbada: -1, student: 1, tyreboy: 1 }, YAW = { student: .62, tyreboy: .7 }, SPD = { tyreboy: 2.2, home: .75, tray: .9, pairback: 1, mum: .85, agbada: .8, boy: 1.1, student: 1.1, sackman: .9 };
const riders = [{ cell: 'rider', x: -1.2, s: 58, v: -9, rider: 1 }, { cell: 'riderB', x: 1.5, s: 27, v: 5.6, rider: 1 }, { cell: 'rider', x: -1.6, s: 120, v: -8, rider: 1 }];
const cast = people.filter(p => !p.gone), nP = cast.length + riders.length, pb = new Build(), sb = new Build(), Z = [0, 0, 0];
const blot = c => { for (let i = 0; i < 3; i++) sb.q(Z, Z, Z, Z, 'solid', c); };
for (const p of [...cast, ...riders]) { p.s ??= p.ch * CH - p.z; p.ph = p.s * 1.7; pb.q(Z, Z, Z, Z, p.cell, undefined, { fx: p.fx, t: p.noshadow && p.x < 0 ? .16 : 0 }); if (!p.noshadow) { p.sh = sb.p.length; blot(p.rider ? dk(mix(mix(T.grey, T.earth, .5), T.black, .3), .45) : dk(T.earth, .5)); } }
// ---- things on wheels
const cars = [['taxi', -1, 74, -8.5], ['keke', -1, 104, -7], ['taxi', 1, 40, 6.4], ['taxi', -1, 150, -9]].map(([k, d, s, v]) => ({ k, s, v, rev: v < 0, x: d * 1.27, m: put((cutCars ? cutVehicle : vehicle)(k, v < 0), solid) })), me = put(vehicle('keke', false), solid);
for (const c of [...cars, { me: 1, k: 'keke' }]) { c.sh = sb.p.length; blot(dk(mix(mix(T.grey, T.earth, .5), T.black, .3), .5)); if (c.me) me.userData.c = c; }
const shade = put(sb, flat, -1), boards = put(pb, solid, 1), PP = boards.geometry.attributes.position, SP = shade.geometry.attributes.position; PP.setUsage?.(35048); SP.setUsage?.(35048);
const SH8 = [[-.34, .1], [-.28, .42], [.1, .5], [.5, .4], [.68, .06], [.56, -.38], [.12, -.5], [-.26, -.4]], SHI = [0, 1, 2, 3, 0, 3, 4, 7, 7, 4, 5, 6];
const quad4 = (a, i, x, y, z, w, h, l, ax, yaw, rock) => { const c = Math.cos(yaw), s = Math.sin(yaw), cr = Math.cos(rock), sr = Math.sin(rock); [[-ax * w, -l], [(1 - ax) * w, -l], [(1 - ax) * w, h - l], [-ax * w, h - l]].forEach(([u, v], k) => { const U_ = u * cr - v * sr, V_ = u * sr + v * cr; a[i + k * 3] = x + U_ * c; a[i + k * 3 + 1] = y + V_; a[i + k * 3 + 2] = z - U_ * s; }); };
const flatQ = (a, i, x, z, w, d) => SHI.forEach((q, k) => { const [u, v] = SH8[q]; a[i + k * 3] = x + u * w; a[i + k * 3 + 1] = 0; a[i + k * 3 + 2] = z + v * d; });

const S = { s: +(Q.get('s') || 0), x: +(Q.get('x') || 1.2), vx: 0, to: +(Q.get('x') || 1.2), v: 8, t: +(Q.get('t') || 0), key: 0, still: Q.has('still'), frames: 0 };
const rel = s => { let r = (s - S.s) % LOOP; if (r < -12) r += LOOP; if (r > LOOP - 12) r -= LOOP; return r; };
function resize() { const w = innerWidth, h = innerHeight, tall = h > w; gl_.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl_.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 58 : 44; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
let hold = null; const steer = e => { S.to = Math.max(-1, Math.min(1, (e.clientX / innerWidth - .5) * 2.6)) * (ROAD - .85); };
canvas.addEventListener('pointerdown', e => { hold = 1; canvas.setPointerCapture?.(e.pointerId); steer(e); }); canvas.addEventListener('pointermove', e => hold && steer(e)); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { hold = null; });
const KEY = { ArrowLeft: -1, ArrowRight: 1 }; addEventListener('keydown', e => { if (KEY[e.key]) { S.key = KEY[e.key]; e.preventDefault(); } }); addEventListener('keyup', e => { if (KEY[e.key] === S.key) S.key = 0; });
function step(dt) {
  S.t += dt; S.s += S.v * dt; if (S.key) S.to = Math.max(-ROAD + .85, Math.min(ROAD - .85, S.to + S.key * 5 * dt)); const dx = (S.to - S.x) * Math.min(1, dt * 4.5); S.vx = dt ? dx / dt : 0; S.x += dx;
  for (const c of [...cars, ...riders]) c.s += c.v * dt; for (const p of cast) if (p.walk) p.s -= DIR[p.cell] * SPD[p.cell] * dt;
  for (const c of [...cars, ...riders]) { const r = rel(c.s); if (c.v > 0 && r < 15) c.s += r < 6 ? 15 + c.x - r : (S.v - c.v + 1) * dt; } // same way: never let us run into them
}
const rise = r => Math.max(.02, Math.min(1, (131 - r) / 26)); // the furthest stretch is raised like a stage flat, so nothing pops
function draw() {
  const b = .00115 * Math.sin(S.s / 71 + .9); U.bend.value.set(b, -.00028); back.position.set(cam.position.x + b * 9000 , 0, 0);
  chunks.forEach((c, i) => { let r = (i * CH - S.s) % LOOP; if (r < -CH - 4) r += LOOP; if (r > LOOP - CH - 4) r -= LOOP; c.g.position.z = c.s.position.z = -r; c.s.scale.y = rise(r); });
  const tall = cam.aspect < 1, camx = S.x * .72, yaw = -S.vx * .016; cam.position.set(camx, tall ? 2.9 : 2.5, tall ? 7.6 : 6.6); cam.lookAt(camx + S.vx * .12, tall ? 2.55 : 2.15, -16);
  const a = PP.array, q = SP.array, st = Math.floor(S.t * 10) / 10; let n = 0;
  for (const p of [...cast, ...riders]) {
    const k = CELLS[p.cell], r = rel(p.s), z = -r, sc = 1, face_ = Math.atan2(cam.position.x - p.x, cam.position.z - z), yw = Math.max(-1.05, Math.min(1.05, face_ * .8)) + (YAW[p.cell] || 0) * (p.fx ? -1 : 1);
    const rock = p.walk ? Math.sin(st * SPD[p.cell] * 7 + p.ph) * .032 : p.rider ? Math.sin(st * 3 + p.ph) * .03 : 0, hop = p.walk ? Math.abs(Math.sin(st * SPD[p.cell] * 7 + p.ph)) * .035 : 0, hide = r > 125 || r < -8;
    const up = rise(r); quad4(a, n * 12, p.x, hide ? -99 : (p.y || hop) * up, z, k.mw * sc, k.mh * up, p.y ? 0 : k.ay, k.ax, yw, rock); if (p.sh !== undefined) flatQ(q, p.sh, p.x, hide ? 999 : z, p.rider ? 1.5 : k.mw * 1.35, p.rider ? .75 : .42); n++;
  }
  for (const c of cars) { const r = rel(c.s); c.m.visible = r < 122; c.m.position.set(c.x, 0, -r); c.m.rotation.y = cutCars ? Math.atan2(cam.position.x - c.x, cam.position.z + r) : c.rev ? Math.PI : 0; flatQ(q, c.sh, c.x + .1, r < 122 ? -r : 999, 2.3, c.k === 'taxi' ? 4.7 : 3.3); }
  me.position.set(S.x, 0, 0); me.rotation.set(0, yaw * 4.2, S.vx * .012); flatQ(q, me.userData.c.sh, S.x + .1, 0, 2, 3.2);
  PP.needsUpdate = SP.needsUpdate = true; gl_.render(scene, cam); S.frames++;
}
const info = () => ({ calls: gl_.info.render.calls, tris: gl_.info.render.triangles, atlasScale: +A.k.toFixed(2), gpuTexMB: +(A.levels.reduce((n, l) => n + l.data.byteLength, 0) / 1e6).toFixed(2), paintMs: Math.round(paintMs), readyMs: Math.round(performance.now()) });
let last = 0; function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; const c0 = performance.now(); step(S.still ? 0 : dt); draw(); (window.CPU ??= []).push(performance.now() - c0); (window.FR ??= []).push(t); requestAnimationFrame(loop); }
if (S.still) { step(0); draw(); requestAnimationFrame(() => { draw(); window.DONE = Math.round(performance.now()); console.log(JSON.stringify(info())); }); addEventListener('resize', draw); } else { requestAnimationFrame(loop); setTimeout(() => { window.DONE = 1; }, 300); }
Object.assign(window, { S, info, STEP: dt => { step(dt); draw(); } });

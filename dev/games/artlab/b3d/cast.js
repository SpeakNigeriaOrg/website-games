// Character sheet: one canvas, three stages (line-up, child poses, child expressions).
import { THREE, V3, stage, makeSky, Batch, PAL, mat, cmat, rbox, ball, cyl, limb, blobMat, U } from './core.js';
import { child, granny, father, marketWoman, shadows, bake } from './people.js';

const canvas = document.getElementById('c');
const W = 1200, H = 1720;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false; renderer.setScissorTest(true);
const BG = '#f5e3c8';
const only = new URLSearchParams(location.search).get('only');

function makeRow(rect, cam, build) {
  const st = stage(canvas, { renderer, sunDir: [-0.42, 0.6, 0.78], sunI: 2.75, hemiI: 2.3, shadowBox: cam.box || 4, shadowMap: cam.map || 1024, focus: [0, 0.8, 0], shadowRadius: 3 });
  st.scene.fog = new THREE.Fog(BG, cam.d + 3, cam.d + 16);
  st.scene.add(makeSky(st.sunDir, { top: '#fbf0dc', mid: '#f7e6cc', low: BG, glow: '#000000' }));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#6a4a8c', opacity: 0.3 })); floor.receiveShadow = true; st.scene.add(floor);
  st.camera.fov = cam.fov || 16; st.camera.aspect = rect[2] / rect[3]; st.camera.position.set(cam.x || 0, cam.y, cam.d); st.camera.lookAt(cam.x || 0, cam.ly, 0); st.camera.updateProjectionMatrix();
  const people = build(st.scene) || [];
  for (const p of people) if (!p.userData.head) shadows(p);
  return { ...st, rect, people };
}
const blob = (scene, x, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobMat); m.position.set(x, 0.01, z); m.scale.set(r * 2, 1, r * 1.6); m.renderOrder = -1; scene.add(m); };
const put = (scene, p, x, ry = 0, z = 0) => { p.position.set(x, 0, z); p.rotation.y = ry; const k = bake(p); scene.add(k); return k; };

const rows = [];
// 1. line-up
if (!only || only === '1') rows.push(makeRow([0, 70, W, 640], { d: 9.5, y: 1.25, ly: 1.13, box: 3.6, map: 2048 }, (scene) => {
  const k = put(scene, child({ aR: { abd: 0.3 }, aL: { abd: 0.3 }, head: [0, 0.08, 0.04] }, 'soft'), -1.85, 0.1);
  const g = put(scene, granny({ lean: 0.04, aR: { abd: 0.22, el: 0.5, fwd: 0.2 }, aL: { abd: 0.2, el: 0.3 }, head: [0.04, 0.1, -0.04] }, 'soft'), -0.62, 0.12);
  const f = father({ aR: { abd: 0.12, fwd: 0.75, el: 1.75, hand: { curl: 0.8, spread: 0.1 } }, aL: { abd: 0.14, el: 0.15 }, head: [0.1, -0.14, 0.03] }, 'soft');
  { const ph = new THREE.Mesh(rbox(0.08, 0.16, 0.014, 0.006), mat('#2a2230', { spec: 1 })); ph.position.set(0.03, -0.1, 0.03); ph.rotation.set(0, 0.3, 0); f.userData.hands.aR.add(ph); }
  const f2 = put(scene, f, 0.62, -0.1);
  const w = put(scene, marketWoman({ aR: { abd: 2.62, el: 0.5, elz: 0.25, hy: 1.4, hand: { curl: 0.5 } }, aL: { abd: 0.5, el: 1.0, fwd: 0.1, elz: -0.6 }, head: [0, -0.06, 0], tilt: 0.02 }, 'happy', { tray: true }), 1.85, -0.12);
  [[-1.85, 0.34], [-0.62, 0.44], [0.62, 0.42], [1.85, 0.46]].forEach(([x, r]) => blob(scene, x, 0, r));
  return [k, g, f2, w];
}));
// 2. child poses
if (!only || only === '2') rows.push(makeRow([0, 790, W, 500], { d: 6.6, y: 0.75, ly: 0.63, box: 2.6 }, (scene) => {
  const wave = put(scene, child({ tilt: -0.07, head: [0, 0, -0.1], aR: { abd: 2.05, elz: 0.75, el: 0.1, hy: -1.45, hand: { spread: 0.75, curl: 0.0 } }, aL: { abd: 0.42, el: 0.3 }, lL: { abd: 0.08 }, lR: { abd: 0.05 } }, 'happy'), -1.45, 0.12);
  const run = put(scene, child({ lean: 0.3, lift: 0.07, twist: -0.15, head: [-0.24, -0.25, 0], aL: { fwd: 0.95, el: 1.5, abd: 0.15, hand: { curl: 1.2, spread: 0 } }, aR: { fwd: -0.85, el: 1.3, abd: 0.25, hand: { curl: 1.2, spread: 0 } }, lR: { hip: 1.1, knee: 1.3, foot: 0.2 }, lL: { hip: -1.0, knee: 0.75, foot: 0.7 }, skirtLean: -0.05 }, 'happy'), 0.05, 0.85);
  const sit = child({ sit: true, lift: -0.12, lean: 0.06, head: [0.12, 0, 0], aL: { fwd: 0.25, el: 1.35, abd: 0.0, hy: 0.3, hand: { curl: 0.9, spread: 0.2 } }, aR: { fwd: 0.95, el: 2.3, abd: 0.12, hand: { curl: 1.1, spread: 0 } }, lL: { hip: 1.42, knee: 1.5, abd: 0.1, foot: 0 }, lR: { hip: 1.42, knee: 1.42, abd: 0.1, foot: 0 } }, 'eat', { pack: false });
  { // bowl of jollof rice and a spoon
    const hl = sit.userData.hands.aL, hr = sit.userData.hands.aR;
    sit.updateMatrixWorld(true); const hp = hl.localToWorld(V3(-0.02, -0.07, 0.0));
    const bowl = new THREE.Group(); bowl.position.set(hp.x - 0.06, hp.y + 0.0, hp.z + 0.05); bowl.rotation.set(0.5, 0, 0.1);
    bowl.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 10, 0, 6.3, Math.PI * 0.5, Math.PI * 0.5), cmat('#f6efe2', { spec: 0.5, rim: 0.9 })));
    const rice = new THREE.Mesh(ball(0.092, 16, 8), mat('#e8792b', { rim: 0.8 })); rice.scale.set(1, 0.32, 1); rice.position.y = 0.005; bowl.add(rice);
    const pl = new THREE.Mesh(ball(0.03, 8, 6), mat('#8a5a2a')); pl.position.set(0.03, 0.03, 0.02); pl.scale.set(1.5, 0.6, 1); bowl.add(pl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 20), mat('#2f8c8a', { spec: 0.5 })); rim.rotation.x = Math.PI / 2; bowl.add(rim);
    sit.add(bowl);
    const sp = new THREE.Group(); sp.position.set(0, -0.07, 0.02); sp.rotation.set(0.2, 0, 1.2);
    sp.add(new THREE.Mesh(cyl(0.006, 0.006, 0.13, 6), mat('#d9d4da', { spec: 1 }))); const bw = new THREE.Mesh(ball(0.02, 8, 6), mat('#d9d4da', { spec: 1 })); bw.position.y = 0.075; bw.scale.set(1, 1.3, 0.4); sp.add(bw);
    const bite = new THREE.Mesh(ball(0.014, 6, 4), mat('#e8792b')); bite.position.set(0, 0.078, 0.008); sp.add(bite);
    hr.add(sp);
  }
  const sit2 = put(scene, sit, 1.5, -0.45);
  const stool = new THREE.Group(); stool.position.set(1.5, 0, 0); stool.add(new THREE.Mesh(rbox(0.36, 0.05, 0.3, 0.02), mat(PAL.wood))); stool.children[0].position.y = 0.245;
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(cyl(0.02, 0.025, 0.23, 6), mat(PAL.woodDark)); l.position.set(dx * 0.14, 0.115, dz * 0.11); l.rotation.set(dz * 0.08, 0, -dx * 0.08); stool.add(l); }
  scene.add(stool);
  blob(scene, -1.45, 0, 0.32); blob(scene, 0.15, 0, 0.26); blob(scene, 1.55, 0.05, 0.36);
  return [wave, run, sit2, stool];
}));
// 3. expressions (busts)
if (!only || only === '3') rows.push(makeRow([0, 1350, W, 350], { d: 3.6, y: 0.95, ly: 0.935, box: 2.4 }, (scene) => {
  const xs = [-1.18, -0.39, 0.39, 1.18];
  return [
    put(scene, child({ head: [-0.02, 0.1, 0.06] }, 'happy', { pack: false }), xs[0], 0),
    put(scene, child({ head: [-0.1, -0.05, 0], aL: { abd: 0.5, el: 0.4 }, aR: { abd: 0.5, el: 0.4 }, lift: 0.005 }, 'surprised', { pack: false }), xs[1], 0),
    put(scene, child({ head: [0.2, 0.12, -0.08], lean: 0.05, lift: -0.012 }, 'sad', { pack: false }), xs[2], 0),
    put(scene, child({ head: [-0.06, -0.12, 0.1], aR: { fwd: 1.3, el: 2.62, abd: -0.22, hy: 0.6, hand: { curl: 1.1, spread: 0 } }, aL: { fwd: 0.1, el: 0.5, abd: 0.2 } }, 'thinking', { pack: false }), xs[3], 0),
  ];
}));

function size() {
  const cw = canvas.clientWidth || W; const dpr = Math.min(window.devicePixelRatio || 1, 2) * Math.min(1, cw / W) * (cw < 700 ? 1.6 : 1);
  renderer.setPixelRatio(Math.max(0.6, Math.min(2, dpr))); renderer.setSize(W, H, false);
}
addEventListener('resize', size); size();
let n = 0, nextBlink = 2.5, blinkEnd = 0; const tot = { calls: 0, tris: 0 }, e = new THREE.Euler(), q = new THREE.Quaternion();
renderer.shadowMap.autoUpdate = false;
function tick(ms) {
  const t = ms / 1000; n++;
  let bl = null; if (t > nextBlink) { blinkEnd = t + 0.13; nextBlink = t + 3 + Math.random() * 2; bl = true; } else if (blinkEnd && t > blinkEnd) { blinkEnd = 0; bl = false; }
  tot.calls = 0; tot.tris = 0;
  for (const r of rows) {
    const [x, y, w, h] = r.rect; renderer.setViewport(x, H - y - h, w, h); renderer.setScissor(x, H - y - h, w, h);
    r.people.forEach((p, i) => { const hd = p.userData.head; if (!hd) return; if (bl !== null && p.userData.blink) p.userData.blink(bl); e.set(Math.sin(t * 0.8 + i * 2) * 0.02, Math.sin(t * 0.5 + i) * 0.035, Math.sin(t * 0.7 + i) * 0.02); hd.quaternion.copy(p.userData.head0).multiply(q.setFromEuler(e)); });
    if (n < 8) renderer.shadowMap.needsUpdate = true;
    renderer.setClearColor(BG); renderer.clear(); r.sunView(); renderer.render(r.scene, r.camera);
    tot.calls += renderer.info.render.calls; tot.tris += renderer.info.render.triangles;
  }
  if (n === 14) window.__ready = { ...tot, tex: renderer.info.memory.textures };
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

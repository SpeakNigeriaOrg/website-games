// Hero scene: late-afternoon street, grandmother walking the child home from school.
import { THREE, V3, stage, makeSky, Batch, PAL, mat, cmat, rbox, box, ball, cyl, cloth, canvasTex, ankara, adire, stats, U, rng, blobTex } from './core.js';
import * as W from './world.js';
import { child, granny, father, marketWoman, bake, setLOD } from './people.js';

const T0 = performance.now();
const canvas = document.getElementById('c');
const SUN = [-0.66, 0.5, 0.56];
const { renderer, scene, camera, sun, hemi, sunDir, sunView } = stage(canvas, { sunDir: SUN, focus: [0, 0, -1], shadowBox: 15, sunI: 3.35, hemiI: 1.15, shadowRadius: 2.5, shadeSky: '#7f8df2' });
scene.fog = new THREE.Fog(PAL.haze, 13, 80);
scene.add(makeSky(sunDir));
const m = W.m, b = new Batch(), bg = b;
const GY = 0.14; // pavement height

// ---------- ground ----------
// main street runs along x; a side street opens between the hero block and the mint block
const SX0 = 1.4, SR0 = 3.5, SR1 = 5.9, SX1 = 6.6; // corner, side-road edges, far corner
b.add(box(90, 0.2, 6.2), m(PAL.road, { map: W.tex.road() }), [0, -0.1, -1.6]);
{ const t = W.tex.road().clone(); t.repeat.set(1, 6); t.needsUpdate = true; b.add(box(SR1 - SR0, 0.2, 46), m(PAL.road, { map: t }), [(SR0 + SR1) / 2, -0.1, -27.6]); }
b.add(box(90, 0.34, 16), m(PAL.pave, { map: W.tex.pave() }), [0, GY - 0.17, 9.5]);
const paveStrip = (x0, x1, z0, z1) => { const t = W.tex.pave().clone(); t.repeat.set(x1 - x0, z1 - z0); t.needsUpdate = true; b.add(box(x1 - x0, 0.34, z1 - z0), m(PAL.pave, { map: t }), [(x0 + x1) / 2, GY - 0.17, (z0 + z1) / 2]); };
paveStrip(-45, SR0, -8, -4.7); paveStrip(SR1, 45, -8, -4.7); paveStrip(SX0, SR0, -50, -8); paveStrip(SR1, SX1, -50, -8);
const kerb = (x0, x1, z0, z1) => { const along = x1 - x0 > z1 - z0, L = along ? x1 - x0 : z1 - z0; const t = W.tex.kerb().clone(); t.repeat.set(L / 2.4, 1); t.needsUpdate = true; b.add(box(L, 0.17, 0.26), m('#ffffff', { map: t }), [(x0 + x1) / 2, GY - 0.075, (z0 + z1) / 2], [0, along ? 0 : Math.PI / 2, 0]); };
kerb(-45, 45, 1.42, 1.42); kerb(-45, SR0, -4.62, -4.62); kerb(SR1, 45, -4.62, -4.62); kerb(SR0, SR0, -50, -4.62); kerb(SR1, SR1, -50, -4.62);
for (let i = -8; i < 9; i++) b.add(box(1.5, 0.012, 0.13), m('#efe2c8'), [i * 3.2 + 0.6, 0.006, -1.6]);
for (let i = 0; i < 5; i++) b.add(box(0.34, 0.012, 1.5), m('#efe2c8'), [SR0 + 0.3 + i * 0.47, 0.006, -5.6]); // crossing at the side street
b.add(new THREE.CircleGeometry(1, 20), m('#665a6c'), [2.2, 0.004, 0.2], [-Math.PI / 2, 0, 0], [1.4, 0.7, 1]);
b.add(new THREE.CircleGeometry(1, 20), m('#8f8496'), [-5.5, 0.004, -3.4], [-Math.PI / 2, 0, 0], [1.1, 0.5, 1]);
b.add(new THREE.CircleGeometry(1, 24), m('#f6d3b0', { spec: 1.5, rim: 0 }), [-1.6, 0.007, 0.55], [-Math.PI / 2, 0, 0.3], [0.9, 0.36, 1]);

{ const ch = canvasTex(256, 512, (g) => { g.lineCap = 'round'; g.lineJoin = 'round'; const cols = ['#ffffff', '#ffd6e0', '#cfeaff', '#fff3b0'];
    const cell = (x, y, w, h, n, c) => { g.strokeStyle = c; g.lineWidth = 7; g.globalAlpha = 0.85; g.strokeRect(x, y, w, h); g.fillStyle = c; g.font = '700 46px "Comic Sans MS","Chalkboard SE","Segoe Print",sans-serif'; g.textAlign = 'center'; g.fillText(n, x + w / 2, y + h / 2 + 16); };
    cell(88, 420, 80, 80, '1', cols[0]); cell(88, 340, 80, 80, '2', cols[1]); cell(48, 260, 80, 80, '3', cols[2]); cell(128, 260, 80, 80, '4', cols[3]); cell(88, 180, 80, 80, '5', cols[0]); cell(48, 100, 80, 80, '6', cols[1]); cell(128, 100, 80, 80, '7', cols[2]);
    g.strokeStyle = cols[3]; g.beginPath(); g.arc(128, 100, 80, Math.PI, 0); g.stroke(); const r = rng(3); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { g.globalAlpha = r() * 0.5; g.fillRect(r() * 256, r() * 512, 3, 3); } }, { clamp: true });
  b.add(new THREE.PlaneGeometry(1.1, 2.2), m('#ffffff', { map: ch, transparent: true, depthWrite: false, rim: 0, opacity: 0.9 }), [2.75, GY + 0.006, 4.75], [-Math.PI / 2, 0, 0.3]);
  const r = rng(8), lf = [m('#d98a3a'), m('#c96a3a'), m('#9cae4a')]; for (let i = 0; i < 16; i++) b.add(new THREE.CircleGeometry(0.06, 6), lf[i % 3], [-3 + r() * 5, GY + 0.004 + i * 0.0002, 5.2 + r() * 3.4], [-Math.PI / 2, 0, r() * 6], [1.6, 0.8, 1]); }

// ---------- buildings ----------
const lines = [];
const balconyLife = (X, Z) => (bb, f, i, cx, y0, bw, r) => { if (r() < 0.62) lines.push([X + cx, y0 + 1.5, Z + 0.72, bw - 0.25, (f * 7 + i) | 0]); };
const FZ = -8;
const BX = SX0 - 3.7; // hero block centre
W.block(b, {
  x: BX, z: FZ, w: 7.4, d: 9, floors: 4, groundH: 3.1, color: PAL.cream, trim: PAL.white, seed: 5, bays: 4, lit: 0.3, balcColor: '#8fc9bd', sideWall: 1,
  balc: (f, i) => (i === 1 && f !== 2) || (i === 2 && f === 2) || (i === 3 && f === 1), onBalcony: balconyLife(BX, FZ),
  ground: (bb, w, h) => {
    W.shopBay(bb, -1.9, 2.6, 2.2, { inner: '#4f4058' }); W.shopBay(bb, 1.45, 2.5, 2.2, { inner: '#6a4350' });
    bb.add(rbox(0.9, 2.0, 0.08, 0.04), m('#2f6f9a'), [-0.2, 1.0, 0.03]); bb.add(ball(0.04, 8, 6), m('#f2c14e', { spec: 1 }), [-0.5, 1.0, 0.09]);
    W.awning(bb, -1.9, 2.75, 0.05, 2.9, 1.25, '#c9584a');
    const cols = ['#f2c12e', '#d63a2f', '#2f66c2', '#3aa57a', '#f6ece4', '#f0634c'];
    for (let j = 0; j < 3; j++) { bb.add(box(2.2, 0.04, 0.2), m(PAL.wood), [-1.9, 0.75 + j * 0.45, 0.06]); for (let i = 0; i < 10; i++) bb.add(rbox(0.15, 0.2 + ((i * 7 + j) % 3) * 0.06, 0.12, 0.03, 1), m(cols[(i + j * 2) % 6], { spec: 0.3 }), [-2.85 + i * 0.21, 0.9 + j * 0.45, 0.08]); }
    const a1 = m('#ffffff', { map: ankara(31, ['#28357f', '#f7c948', '#f0634c', '#fbe9d2', '#1b1830']), side: THREE.DoubleSide }), a2 = m('#ffffff', { map: ankara(44, ['#f0634c', '#fbe9d2', '#1f8c8a', '#f7c948', '#2a2230']), side: THREE.DoubleSide }), a3 = m('#ffffff', { map: adire(3), side: THREE.DoubleSide });
    bb.add(cyl(0.015, 0.015, 2.3, 5), m(PAL.metal), [1.45, 1.9, 0.12], [0, 0, Math.PI / 2]);
    [a1, a3, a2, a1].forEach((mm, i) => bb.add(cloth([[0.26, -0.95], [0.2, -0.5], [0.13, -0.2], [0.17, -0.05], [0.05, 0]], { folds: 6, amp: 0.1, sz: 0.3, rows: 8, seg: 16 }), mm, [0.55 + i * 0.6, 1.87, 0.12]));
    W.sign(bb, 'AṢỌ', 1.45, 3.2, 0.14, 2.5, 0.8, { bg: '#17606a', fg: '#fff3d2', border: '#f7d679', seed: 3, tilt: 0.05 });
  },
  roof: (bb, w, H, d) => { W.tank(bb, -2.2, H + 0.42, -1.6, 1.15); W.tank(bb, 2.3, H + 0.42, -2.4, 0.95, '#2f5fa8'); W.dish(bb, 0.6, H + 0.42, -0.9, 0.5, 1.2); bb.add(box(1.6, 1.5, 2), m(PAL.cream, { map: W.tex.plaster() }), [-0.4, H + 0.9, -4.2]); },
});
W.block(b, {
  x: BX - 8.2, z: FZ - 0.3, w: 8.2, floors: 3, color: PAL.terracotta, trim: PAL.white, seed: 9, bays: 4, balcColor: '#f6e6cf', onBalcony: balconyLife(BX - 8.2, FZ - 0.3),
  ground: (bb, w, h) => { W.shopBay(bb, 1.4, 2.4, 2.05); W.awning(bb, 1.4, 2.5, 0.05, 2.9, 1.2, '#8fa0aa'); bb.add(box(2.2, 2.0, 0.1), m('#cfc7d4', { map: W.tex.shutter() }), [-2.2, 1.0, 0.03]); bb.add(rbox(0.9, 1.9, 0.08, 0.04), m('#17606a'), [3.3, 0.95, 0.03]); },
  roof: (bb, w, H) => { W.tank(bb, 1.5, H + 0.42, -1.6, 1.0); W.dish(bb, -1.5, H + 0.42, -0.6, -0.4, 1.1); W.dish(bb, 3.2, H + 0.42, -0.7, 0.8, 0.9); },
});
const CX = SX1 + 4.3;
W.block(b, {
  x: CX, z: FZ - 0.2, w: 8.6, d: 9, floors: 3, color: PAL.mint, trim: PAL.white, seed: 14, bays: 4, balcColor: '#f6e6cf', onBalcony: balconyLife(CX, FZ - 0.2), sideWall: -1,
  ground: (bb, w, h) => { W.shopBay(bb, -1.8, 2.6, 2.05, { inner: '#4f4058' }); bb.add(box(2.2, 2.0, 0.1), m('#cfc7d4', { map: W.tex.shutter() }), [1.6, 1.0, 0.03]); W.awning(bb, -1.8, 2.5, 0.05, 3.0, 1.25, '#3f8f8a'); },
  roof: (bb, w, H) => { W.tank(bb, -2.5, H + 0.42, -1.5, 1.0, '#2f5fa8'); W.dish(bb, 0.5, H + 0.42, -0.6, 0.2, 1.1); },
});
W.block(b, { x: BX - 17, z: FZ, w: 8.6, floors: 4, color: PAL.dustBlue, seed: 21, bays: 4, lo: 1 });
W.block(b, { x: CX + 9, z: FZ - 0.4, w: 8.6, floors: 4, color: PAL.rose, seed: 23, bays: 4, lo: 1 });
// down the side street
W.block(bg, { x: SX0 - 4.2, z: -18.4, w: 8.4, d: 10, floors: 5, color: PAL.dustBlue, seed: 31, bays: 4, sideWall: 1, lo: 1 });
W.block(bg, { x: SX1 + 4.2, z: -18.2, w: 8.4, d: 9, floors: 4, color: '#eccb86', seed: 33, bays: 4, sideWall: -1, lo: 1 });
W.block(bg, { x: SX0 - 4.6, z: -29.5, w: 8.4, d: 9, floors: 3, color: PAL.rose, seed: 35, bays: 4, sideWall: 1, lo: 1 });
W.block(bg, { x: SX1 + 4.4, z: -28.5, w: 8.4, d: 12, floors: 6, color: PAL.cream, seed: 37, bays: 4, sideWall: -1, lo: 1 });
const skyline = [[-24, -24, 7, 15, '#e9b99a'], [-14.5, -21, 6, 12.5, '#f1cfa6'], [-8, -27, 6, 17, '#e3a98f'], [16, -27, 7, 18, '#e0a590'], [24, -23, 8, 14, '#eec4a0'], [-32, -32, 9, 21, '#dba592'], [33, -34, 9, 22, '#dba592'], [1, -62, 8, 26, '#e2b29c'], [8.5, -58, 7, 19, '#e8bda2'], [4.6, -75, 9, 15, '#ecc7ab']];
for (const [x, z, w, h, c] of skyline) { bg.add(box(w, h, 6), m(c, { ao: 4 }), [x, h / 2, z]); for (let j = 0; j < Math.floor(h / 2.2) - 1; j++) for (let i = 0; i < 3; i++) bg.add(box(w * 0.18, 0.9, 0.05), m('#b98f8f'), [x + (i - 1) * w * 0.3, 2.6 + j * 2.2, z + 3.02]); W.tank(bg, x + w * 0.2, h, z, 1.2); }
W.palm(bg, 2.3, -14.5, 7.5, 3); W.palm(bg, 6.3, -24, 8.5, 5); W.palm(bg, 2.4, -38, 9, 8); W.palm(bg, -13.2, -19, 12, 9); W.palm(bg, 19, -18, 12, 12);
{ const mm = [m('#e0523f'), m('#f6ece4')]; for (let i = 0; i < 10; i++) bg.add(box(0.5 - i * 0.03, 2.6, 0.5 - i * 0.03), mm[i % 2], [6.4, 1.3 + i * 2.6, -48]); bg.add(cyl(0.5, 0.5, 0.2, 10), m('#f6ece4'), [6.8, 22, -47.8], [Math.PI / 2, 0, 0]); bg.add(cyl(0.4, 0.4, 0.2, 10), m('#f6ece4'), [6.0, 19.5, -47.8], [Math.PI / 2, 0, 0]); }
W.cloud(bg, -14, 27, -60, 3.4, 1); W.cloud(bg, 12, 30, -80, 4.2, 4); W.cloud(bg, 30, 22, -62, 2.6, 7); W.cloud(bg, -32, 19, -58, 2.4, 9); W.cloud(bg, 2, 44, -70, 3, 12);
// side-street life
W.car(bg, 5.1, -13, Math.PI / 2 + 0.03, '#d9d4da'); W.umbrella(bg, 2.6, -17, ['#f7c948', '#f0634c'], 1, 0.05); W.umbrella(bg, 6.3, -12.2, ['#2f66c2', '#fbf3e4'], 0.95, -0.06);
W.okada(bg, 4.2, -22, 1.4); W.tree(bg, 6.35, -32, 1.3, 15);

// ---------- street life ----------
W.bus(b, -6.1, -3.0, 0);
W.keke(b, 6.0, -0.9, Math.PI - 0.1);
W.okada(b, 5.7, -4.1, 0.6);
W.stall(b, 2.55, -5.75, 0.05);
W.umbrella(b, 1.95, -5.8, ['#f0634c', '#fbf3e4'], 1.08, 0.07, 0.3); W.umbrella(b, 3.25, -6.2, ['#1f8c8a', '#f7c948'], 0.98, -0.09, 0.9);
W.sign(b, 'OÚNJẸ', 4.1, 0.62 + GY, -5.2, 0.95, 0.5, { bg: '#b8372c', fg: '#fff3d2', border: '#f7d679', tilt: -0.22, ry: -0.15, seed: 8 });
b.add(box(0.04, 0.6, 0.04), m(PAL.woodDark), [4.1, 0.45, -5.37], [0.3, 0, 0]);
W.generator(b, -3.0, -6.6, 0.3); W.chair(b, -7.6, -6.6, 0.5, '#2f66c2'); W.chair(b, -8.4, -6.4, -0.3, '#f6ece4');
W.football(b, 1.95, 4.5, 0.11, GY);
W.pole(b, -4.6, 2.1, 7.6, { box: true, ry: 0.5 }); W.pole(b, 7.9, -5.1, 7.4, { ry: 0.1, lamp: true }); W.pole(b, -14.5, -4.95, 7.4, { ry: 0.1 }); W.pole(bg, 3.05, -26, 7.2, { ry: 1.57 });
const wires = [];
for (const dx of [-0.75, 0, 0.75]) { const a = [-14.5 + dx * 0.1, 6.98, -4.95 - dx], c = [7.9 + dx * 0.1, 6.98, -5.1 - dx]; W.wire(b, a, c, 0.55 + Math.abs(dx) * 0.2); wires.push([a, c, 0.55 + Math.abs(dx) * 0.2]); W.wire(b, c, [32, 7.2, -4.95 - dx], 0.6); W.wire(bg, [7.9 + dx, 6.98, -5.1], [3.05 + dx, 6.8, -26], 0.5); }
for (const dx of [-0.6, 0.6]) { W.wire(b, [-4.6 + dx * 0.8, 7.18, 2.1 + dx * 0.5], [7.9, 6.98, -5.1 + dx * 0.3], 0.7 + dx * 0.2); W.wire(b, [-4.6 + dx * 0.8, 7.18, 2.1 + dx * 0.5], [-20, 8.2, 12 + dx], 0.8); }
W.wire(b, [-4.6, 6.3, 2.1], [BX - 1, 6.6, FZ], 0.5, 0.01); W.wire(b, [7.9, 6.2, -5.1], [CX - 3, 5.2, FZ], 0.25, 0.01);
W.tree(b, 14.2, -6.3, 1.25, 4); W.tree(bg, -24, -12, 1.8, 6);
// off-screen tree whose shadow dapples the near pavement
W.tree(b, -11.2, 16.6, 1.9, 11);

// sun flecks through the leaves, on the shaded pavement (additive discs: cheap dapple)
const fleck = new THREE.MeshBasicMaterial({ map: blobTex, color: '#ffb46e', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 });
{ const r = rng(17), fb = new Batch(); for (let i = 0; i < 40; i++) { const x = -3.4 + r() * 7.6, z = 6.0 + r() * 2.4, sz = 0.07 + r() * 0.15; fb.add(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), fleck, [x, GY + 0.01, z], [0, r() * 3, 0], [sz * 1.5, 1, sz]); }
  for (let i = 0; i < 12; i++) { const x = -1.6 + r() * 4.6, z = 5.6 + r() * 0.45, sz = 0.05 + r() * 0.1; fb.add(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), fleck, [x, GY + 0.01, z], [0, r() * 3, 0], [sz * 1.5, 1, sz]); }
  fb.build(scene).forEach((mm) => { mm.renderOrder = 0; }); }
// a bulb under the stall umbrella, already on as the light goes gold
const bulbM = mat('#fff4c8', { emissive: '#ffcf7a', emissiveIntensity: 1.2, solo: true });
b.add(ball(0.06, 8, 6), bulbM, [2.6, 1.95, -5.7]); b.add(cyl(0.004, 0.004, 0.4, 3), m('#3b3344'), [2.6, 2.18, -5.7]);
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: blobTex, color: '#ffc470', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); halo.position.set(2.6, 1.95, -5.6); halo.renderOrder = 3; scene.add(halo);

// ---------- people ----------
const add = (p, x, z, ry, o) => { p.position.set(x, GY, z); p.rotation.y = ry; const k = bake(p, o); scene.add(k); return k; };
const gran = granny({ lean: 0.05, tilt: -0.02, head: [0.2, -0.42, -0.1], aR: { abd: 0.62, fwd: 0.12, el: 0.18, hand: { curl: 0.8, spread: 0.1 } }, aL: { abd: 0.12, fwd: -0.05, el: 0.5 }, lL: { hip: 0.12 }, lR: { hip: -0.1 } }, 'soft');
// shopping bag in her left hand
{ const hg = gran.userData.hands.aL, bagM = cmat('#ffffff', { map: (() => { const t = canvasTex(64, 64, (g) => { g.fillStyle = '#f6ece4'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(214,58,47,.75)'; g.fillRect(0, 0, 24, 64); g.fillRect(0, 0, 64, 24); g.fillStyle = 'rgba(47,102,194,.75)'; g.fillRect(40, 0, 8, 64); g.fillRect(0, 40, 64, 8); }); t.repeat.set(4, 3); return t; })() });
  const bag = new THREE.Mesh(rbox(0.36, 0.3, 0.16, 0.05), bagM); bag.position.set(0, -0.32, 0.02); hg.add(bag);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 5, 12, Math.PI), mat('#f6ece4')); h.position.set(0, -0.16, s * 0.05); h.rotation.y = 0; hg.add(h); }
  const lf = new THREE.Mesh(ball(0.07, 8, 6), mat(PAL.leaf)); lf.position.set(0.08, -0.15, 0); lf.scale.set(1.4, 1, 1); hg.add(lf); const tm = new THREE.Mesh(ball(0.05, 8, 6), mat('#e23c2c')); tm.position.set(-0.08, -0.16, 0.02); hg.add(tm); }
const G1 = add(gran, 1.15, 5.25, -0.12);
const kid = child({ lean: -0.03, tilt: 0.04, head: [-0.3, 0.5, 0.12], aL: { abd: 1.3, fwd: 0.0, el: 0.25, elz: 0.1, hand: { curl: 0.9 } }, aR: { abd: 0.5, fwd: 0.5, el: 1.1, hand: { spread: 0.7, curl: 0.05 } }, lL: { hip: -0.22, knee: 0.3 }, lR: { hip: 0.32, knee: 0.1 }, lift: 0.0 }, 'happy');
const K1 = add(kid, 0.34, 5.32, 0.16);
setLOD(0.5);
const dad = father({ head: [0.25, 0.3, 0], aR: { abd: 0.1, fwd: 0.9, el: 1.5, hand: { curl: 0.7 } }, aL: { abd: 0.1 } }, 'soft');
{ const ph = new THREE.Mesh(rbox(0.075, 0.15, 0.012, 0.005), mat('#2a2230', { spec: 1 })); ph.position.set(0.02, -0.1, 0.04); dad.userData.hands.aR.add(ph); }
add(dad, -7.1, -6.2, 0.6, { liveHead: false });
add(marketWoman({ aR: { abd: 2.55, el: 0.45, elz: 0.3, hy: 1.4, hand: { curl: 0.5 } }, aL: { abd: 0.25, fwd: 0.5, el: 1.0 }, head: [0, -0.25, 0] }, 'happy', { tray: true }), 2.75, -6.6, -0.15, { liveHead: false });
add(child({ aL: { fwd: 0.5, el: 0.6 }, aR: { fwd: -0.4, el: 0.4 }, lL: { hip: -0.35, knee: 0.3 }, lR: { hip: 0.4, knee: 0.5 }, lean: 0.08 }, 'happy'), -3.6, -5.9, 1.25, { liveHead: false });
for (const [x, z, r] of [[1.15, 5.25, 0.42], [0.34, 5.32, 0.3], [-7.1, -6.2, 0.4], [2.75, -6.6, 0.45], [-3.6, -5.9, 0.26]]) b.blob(x, z, r, r * 0.8, GY + 0.012);

for (const [x, y, z, w, s] of lines) W.laundry(b, x, y, z, w, s + 3);
b.build(scene);
// birds: three on the wire, one crossing the sky
for (const t of [0.705, 0.725, 0.78]) { const bd = W.bird('#3a3144', true); const p = W.wirePoint(wires[1][0], wires[1][1], wires[1][2], t); bd.position.copy(p).add(V3(0, 0.1, 0)); bd.rotation.y = 1.2 + t * 90; bd.scale.setScalar(1.15); scene.add(bd); }
const flyer = W.bird('#4a3f58'); flyer.scale.setScalar(2.2); scene.add(flyer);

// ---------- camera ----------
function frame() {
  const w = window.innerWidth, h = window.innerHeight, a = w / h;
  renderer.setSize(w, h, false); camera.aspect = a;
  if (a < 1) { camera.fov = 46; camera.position.set(0.95, 1.08, 9.9); camera.lookAt(0.42, 2.95, -4); }
  else { camera.fov = 31; camera.position.set(2.72, 1.05, 10.6); camera.lookAt(2.62, 1.95, -4); }
  camera.updateProjectionMatrix();
}
addEventListener('resize', frame); frame();
renderer.shadowMap.autoUpdate = false;
let n = 0, nextBlink = 2.2, blinkEnd = 0;
const hq = [G1, K1].map((p) => p.userData.head), e = new THREE.Euler(), q = new THREE.Quaternion();
function tick(ms) {
  const t = ms / 1000;
  if (n++ < 8) renderer.shadowMap.needsUpdate = true;
  U.time.value = t;
  const fl = 1.15 + Math.sin(t * 23) * 0.04 + (Math.sin(t * 2.3) > 0.96 ? -0.35 : 0); bulbM.emissiveIntensity = fl; halo.material.opacity = 0.42 * fl;
  [G1, K1].forEach((p, i) => { const hd = p.userData.head; e.set(Math.sin(t * 0.8 + i * 2) * 0.025, Math.sin(t * 0.5 + i) * 0.05, Math.sin(t * 0.7 + i) * 0.02); hd.quaternion.copy(p.userData.head0).multiply(q.setFromEuler(e)); p.scale.y = 1 + Math.sin(t * 1.6 + i * 1.3) * 0.004; });
  if (t > nextBlink) { blinkEnd = t + 0.13; nextBlink = t + 2.6 + Math.random() * 2.5; G1.userData.blink(true); K1.userData.blink(true); }
  if (blinkEnd && t > blinkEnd) { blinkEnd = 0; G1.userData.blink(false); K1.userData.blink(false); }
  const u = t * 0.25 + 0.6; flyer.position.set(4.3 + Math.cos(u) * 2.2, 10.5 + Math.sin(u * 1.7) * 0.5, -22 + Math.sin(u) * 5); flyer.rotation.set(0, -u - Math.PI / 2 + Math.PI, 0.25); flyer.userData.flap(t * 9);
  sunView(); renderer.render(scene, camera);
  if (n === 14) window.__ready = { ...stats(renderer), buildMs: BUILD }; // steady-state draw calls and triangles, for measuring
  requestAnimationFrame(tick);
}
const BUILD = Math.round(performance.now() - T0); // time to build the whole scene (geometry, textures, baking)
requestAnimationFrame(tick);

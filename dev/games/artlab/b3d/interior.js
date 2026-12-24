// Interior: the sitting room of the flat, same late-afternoon sun, now coming through the louvres.
import { THREE, V3, stage, makeSky, Batch, PAL, mat, cmat, rbox, box, ball, cyl, cloth, limb, lump, canvasTex, ankara, adire, signTex, speckle, rng, stats, U } from './core.js';
import * as W from './world.js';
import { child, father, bake, setLOD } from './people.js';

const canvas = document.getElementById('c');
const { renderer, scene, camera, sun, hemi, sunDir, sunView } = stage(canvas, { sunDir: [-0.2, 0.56, -0.8], focus: [0.1, 0.8, -0.5], shadowBox: 4.2, sunI: 4.2, hemiI: 1.6, shadeSky: '#d9b9d2', shadeGround: '#d99a78', shadowRadius: 1.6 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012;
scene.add(makeSky(sunDir, { top: '#8fb4dc', mid: '#ffe2b8', low: '#ffd39c', glow: '#fff0c8' }));
U.aoTint.value.set('#8a6f9c');
// warm bounce off the sunlit floor (no shadow)
const bounce = new THREE.PointLight('#ffc89a', 1.5, 7, 1.2); bounce.position.set(-0.2, 0.5, 0.9); scene.add(bounce);
const m = W.m, b = new Batch();
const RW = 2.6, RD = 2.3, RH = 2.95, WX = -0.78, W0 = 0.98, W1 = 2.16, WW = 1.56; // room half-width, back wall z, height; window

// ---------- shell ----------
const wallT = W.tex.plaster();
const wall = m('#f4e2c4', { map: wallT, ao: 0.5, rim: 0.2 }), dado = m('#4e9d96', { map: wallT, ao: 0.6, rim: 0.2 }), trimM = m('#fbf3e4', { rim: 0.3 });
const floorT = canvasTex(256, 256, (g) => { const r = rng(6); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { g.fillStyle = ['#e9cdb8', '#d9b3a0', '#f6e6d6', '#c9a08c', '#b98f86'][(r() * 5) | 0]; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 0.5; g.strokeStyle = '#b08a80'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256); });
floorT.repeat.set(9, 9);
b.add(box(RW * 2 + 2, 0.2, 9), m('#e6c7ae', { map: floorT, spec: 0.25, rim: 0.3 }), [0, -0.1, 1.2]);
const backWall = (x0, x1, y0, y1, mm) => y1 - y0 < 0.01 ? 0 : b.add(box(x1 - x0, y1 - y0, 0.24), mm, [(x0 + x1) / 2, (y0 + y1) / 2, -RD - 0.12]);
const DH = 0.98; // dado height
backWall(-RW - 0.4, WX - WW / 2, DH, RH, wall); backWall(WX + WW / 2, RW + 0.4, DH, RH, wall); backWall(WX - WW / 2, WX + WW / 2, W1, RH, wall); backWall(WX - WW / 2, WX + WW / 2, DH, W0, wall);
backWall(-RW - 0.4, RW + 0.4, 0, DH, dado);
b.add(box(RW * 2 + 0.8, 0.05, 0.03), trimM, [0, DH + 0.01, -RD + 0.015]); b.add(box(RW * 2 + 0.8, 0.12, 0.04), m('#3d7f7a'), [0, 0.06, -RD + 0.02]);
for (const s of [-1, 1]) { b.add(box(0.24, RH - DH, 7), wall, [s * (RW + 0.12), (RH + DH) / 2, 1.1]); b.add(box(0.24, DH, 7), dado, [s * (RW + 0.12), DH / 2, 1.1]); b.add(box(0.03, 0.05, 7), trimM, [s * (RW - 0.015), DH + 0.01, 1.1]); }
b.add(box(RW * 2 + 1, 0.2, 9), m('#fbf1de', { rim: 0 }), [0, RH + 0.1, 1.2]); // ceiling (keeps the sun to the window)
b.add(box(RW * 2 + 1, 3.4, 0.2), wall, [0, 1.6, 5.9]); // wall behind the camera, so no light leaks in

// window: frame, louvre blades, burglar bars, curtains
{
  const fr = m('#fbf3e4', { rim: 0.4 }), z = -RD - 0.12;
  b.add(box(WW + 0.16, 0.08, 0.34), fr, [WX, W0 - 0.02, z]); b.add(box(WW + 0.16, 0.08, 0.3), fr, [WX, W1 + 0.02, z]);
  for (const x of [-WW / 2, 0, WW / 2]) b.add(box(0.07, W1 - W0, 0.3), fr, [WX + x, (W0 + W1) / 2, z]);
  const blade = m('#cfe8ee', { spec: 1, rim: 1, side: THREE.DoubleSide });
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) b.add(box(WW / 2 - 0.09, 0.012, 0.15), blade, [WX + side * WW / 4, W0 + 0.09 + i * 0.128, z - 0.02], [0.61, 0, 0]);
  const bar = m('#3b3344', { rim: 0.2 });
  for (let i = 0; i < 9; i++) b.add(box(0.022, W1 - W0, 0.022), bar, [WX - WW / 2 + 0.1 + i * (WW - 0.2) / 8, (W0 + W1) / 2, z + 0.13]);
  for (const y of [W0 + 0.3, W1 - 0.3]) b.add(box(WW, 0.022, 0.022), bar, [WX, y, z + 0.13]);
  for (const x of [-WW / 4, WW / 4]) b.add(new THREE.TorusGeometry(0.16, 0.011, 4, 4), bar, [WX + x, (W0 + W1) / 2, z + 0.13], [0, 0, 0]);
  // curtains and pelmet
  const cu = m('#ffffff', { map: (() => { const t = ankara(52, ['#e9b63c', '#f6dc8a', '#d98a2c', '#fbf0c8', '#b86a24']); t.repeat.set(2, 2); return t; })(), side: THREE.DoubleSide, rim: 1.1 });
  for (const s of [-1, 1]) b.add(cloth([[0.2, -1.5], [0.17, -0.9], [0.1, -0.52], [0.16, -0.2], [0.17, 0]], { folds: 5, amp: 0.2, sz: 0.3, rows: 12, seg: 28, from: 1.2, phase: s }), cu, [WX + s * (WW / 2 + 0.1), W1 + 0.2, -RD + 0.14]);
  for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.105, 0.016, 5, 12), m('#b86a24'), [WX + s * (WW / 2 + 0.1), W1 + 0.2 - 0.52, -RD + 0.14], [Math.PI / 2, 0, 0], [1, 0.45, 1]);
  b.add(rbox(WW + 0.75, 0.2, 0.2, 0.05, 2), m('#b86a24'), [WX, W1 + 0.27, -RD + 0.14]);
  // outside: a neighbour's wall and tank catching the sun, a palm
  b.add(box(5, 5, 3), m(PAL.terracotta, { map: wallT }), [2.4, 0.2, -12]); W.tank(b, 1.6, 2.7, -11.6, 1.1); W.palm(b, -2.1, -10.5, 3.6, 4);
}
{ const gt = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,225,170,.55)'); gr.addColorStop(0.45, 'rgba(255,200,130,.2)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, { clamp: true });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.6), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.position.set(WX, (W0 + W1) / 2, -RD + 0.3); glow.renderOrder = 3; scene.add(glow);
  // light shafts across the room, very faint
  const st = canvasTex(64, 64, (g) => { const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,215,160,0)'); gr.addColorStop(0.5, 'rgba(255,215,160,.5)'); gr.addColorStop(1, 'rgba(255,215,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const g2 = g.createLinearGradient(0, 0, 0, 64); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.25, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = g2; g.fillRect(0, 0, 64, 64); }, { clamp: true });
  const sm = new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.2, side: THREE.DoubleSide, fog: false });
  for (const dx of [-0.42, 0.36]) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 3.3), sm); sh.position.set(WX + dx + 0.42, 0.82, -RD + 1.32); sh.rotation.set(-0.96, 0, 0.0); sh.rotation.order = 'YXZ'; sh.rotation.y = 0.24; sh.renderOrder = 3; scene.add(sh); } }
// sign over the window, family photos, clock, the child's drawing
W.sign(b, 'Ẹ KÁÀBỌ̀', WX + 0.14, 2.75, -RD + 0.04, 1.5, 0.3, { bg: '#7c2f3c', fg: '#fbe9c8', border: '#e9b63c', frame: '#5a3b2a', seed: 4, fs: 62, h: 104 });
{
  const frame = (x, y, w, h, tex, tilt = 0, fc = '#6d4127') => { b.add(rbox(w + 0.07, h + 0.07, 0.04, 0.015), m(fc), [x, y, -RD + 0.03], [0, 0, tilt]); b.add(new THREE.PlaneGeometry(w, h), m('#ffffff', { map: tex, rim: 0.2 }), [x, y, -RD + 0.055], [0, 0, tilt]); };
  const portrait = (seed, bg, skins, cloths) => canvasTex(128, 160, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 128, 160); const n = skins.length; skins.forEach((sk, i) => { const cx = 64 + (i - (n - 1) / 2) * 44, cy = 70 + (i % 2) * 10; g.fillStyle = cloths[i]; g.beginPath(); g.ellipse(cx, cy + 62, 30, 44, 0, 0, 7); g.fill(); g.fillStyle = sk; g.beginPath(); g.arc(cx, cy, 19, 0, 7); g.fill(); g.fillStyle = i % 2 ? '#b52f6c' : '#1d1412'; g.beginPath(); g.ellipse(cx, cy - 13, 20, i % 2 ? 15 : 10, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#3a1a12'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy + 3, 7, 0.2, Math.PI - 0.2); g.stroke(); }); }, { clamp: true });
  frame(1.2, 1.95, 0.36, 0.45, portrait(1, '#cfe0d8', ['#8a5638', '#6e452e'], ['#f6ecd8', '#2f6f9a']), 0.02);
  frame(1.72, 2.02, 0.26, 0.32, portrait(2, '#f0d2b0', ['#a96e48'], ['#1f8f86']), -0.03, '#c8902f');
  frame(1.74, 1.62, 0.3, 0.24, canvasTex(128, 100, (g) => { g.fillStyle = '#9fd0e8'; g.fillRect(0, 0, 128, 100); g.fillStyle = '#f6e6b0'; g.fillRect(0, 62, 128, 38); g.fillStyle = '#4f9c4c'; g.beginPath(); g.arc(30, 62, 22, Math.PI, 0); g.fill(); g.fillStyle = '#f7b71d'; g.beginPath(); g.arc(100, 24, 12, 0, 7); g.fill(); }, { clamp: true }), 0.015, '#fbf3e4');
  // the child's drawing, taped up: a house, with its word
  const draw = canvasTex(256, 200, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 200); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 7;
    g.strokeStyle = '#f0634c'; g.strokeRect(70, 88, 96, 70); g.strokeStyle = '#2f66c2'; g.beginPath(); g.moveTo(58, 90); g.lineTo(118, 44); g.lineTo(178, 90); g.stroke(); g.strokeStyle = '#8a5a2a'; g.strokeRect(106, 118, 24, 40); g.strokeStyle = '#1f8f86'; g.strokeRect(138, 104, 18, 18);
    g.strokeStyle = '#f7b71d'; g.beginPath(); g.arc(214, 40, 16, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(214 + Math.cos(a) * 23, 40 + Math.sin(a) * 23); g.lineTo(214 + Math.cos(a) * 31, 40 + Math.sin(a) * 31); g.stroke(); }
    g.strokeStyle = '#4f9c4c'; g.beginPath(); for (let x = 8; x < 250; x += 12) { g.moveTo(x, 172); g.lineTo(x + 5, 160); } g.stroke();
    g.fillStyle = '#c23a7c'; g.font = '900 44px "Comic Sans MS","Chalkboard SE","Segoe Print","Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.save(); g.translate(42, 62); g.rotate(-0.12); g.fillText('ILÉ', 0, 0); g.restore(); }, { clamp: true });
  b.add(new THREE.PlaneGeometry(0.42, 0.33), m('#ffffff', { map: draw, rim: 0.2 }), [0.6, 1.66, -RD + 0.012], [0, 0, 0.06]);
  for (const [dx, dy] of [[-0.17, 0.14], [0.17, 0.15]]) b.add(box(0.07, 0.03, 0.004), m('#9fd0e8'), [0.6 + dx, 1.66 + dy + dx * 0.06, -RD + 0.016], [0, 0, 0.6 * Math.sign(dx)]);
  // clock
  const ck = canvasTex(128, 128, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#3a2440'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50, i % 3 ? 2.5 : 5, 0, 7); g.fill(); } g.strokeStyle = '#3a2440'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(88, 44); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(60, 22); g.stroke(); g.fillStyle = '#f0634c'; g.beginPath(); g.arc(64, 64, 5, 0, 7); g.fill(); }, { clamp: true });
  b.add(cyl(0.2, 0.2, 0.04, 24), m('#1f8f86'), [2.05, 2.3, -RD + 0.03], [Math.PI / 2, 0, 0]); b.add(new THREE.CircleGeometry(0.175, 24), m('#ffffff', { map: ck, rim: 0.2 }), [2.05, 2.3, -RD + 0.052]);
}
// door on the right wall
b.push([RW - 0.01, 0, 1.3], -Math.PI / 2);
b.add(rbox(0.92, 2.06, 0.06, 0.02), m('#7a4a30'), [0, 1.03, 0.03]); b.add(rbox(1.04, 2.14, 0.04, 0.02), m('#fbf3e4'), [0, 1.05, 0.012]);
for (const y of [0.55, 1.5]) b.add(rbox(0.62, 0.7, 0.02, 0.02), m('#8a583a'), [0, y, 0.065]);
b.add(ball(0.035, 8, 6), m('#f2c14e', { spec: 1 }), [-0.34, 1.02, 0.09]); b.pop();

// ---------- furniture ----------
const sofaM = m('#9a3f52', { rim: 1.1 }), sofaD = m('#7e3044', { rim: 0.8 });
const lace = canvasTex(64, 64, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#d9cdbf'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(8 + i * 16, 8 + j * 16, 3.2, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(8 + i * 16 + Math.cos(k * 1.57) * 6, 8 + j * 16 + Math.sin(k * 1.57) * 6, 1.4, 0, 7); g.fill(); } } });
const cushA = m('#ffffff', { map: ankara(7, ['#f3b62a', '#d8402f', '#1f6f58', '#fff1cf', '#2a2230']), rim: 0.9 }), cushB = m('#ffffff', { map: adire(3), rim: 0.9 });
function sofa(x, z, w, ry = 0) {
  b.push([x, 0, z], ry);
  b.add(rbox(w, 0.34, 0.92, 0.1, 3), sofaM, [0, 0.27, 0]); b.add(rbox(w, 0.66, 0.26, 0.11, 3), sofaM, [0, 0.72, -0.36]);
  for (const s of [-1, 1]) { b.add(rbox(0.24, 0.5, 0.94, 0.1, 3), sofaM, [s * (w / 2 + 0.06), 0.44, 0.01]); for (const dz of [-0.36, 0.36]) b.add(cyl(0.035, 0.028, 0.1, 6), m(PAL.woodDark), [s * (w / 2 - 0.05), 0.05, dz]); }
  const n = Math.round(w / 0.75), cw = (w - 0.06) / n;
  for (let i = 0; i < n; i++) { const cx = -w / 2 + 0.03 + cw * (i + 0.5); b.add(rbox(cw - 0.03, 0.15, 0.68, 0.065, 3), sofaD, [cx, 0.49, 0.08]); b.add(rbox(cw - 0.05, 0.42, 0.16, 0.07, 3), sofaD, [cx, 0.8, -0.2], [-0.12, 0, 0]);
    const lt = lace.clone(); lt.repeat.set(4, 3); lt.needsUpdate = true; b.add(rbox(cw * 0.6, 0.3, 0.03, 0.012), m('#ffffff', { map: lt, rim: 0.9 }), [cx, 0.98, -0.235], [-0.12, 0, 0]); b.add(rbox(cw * 0.6, 0.03, 0.16, 0.012), m('#ffffff', { map: lt, rim: 0.9 }), [cx, 1.07, -0.33]); }
  b.blob(0, 0.1, w * 0.62, 0.62); b.pop();
}
sofa(1.12, -1.72, 2.1);
b.add(rbox(0.4, 0.4, 0.14, 0.06, 3), cushA, [1.82, 0.74, -1.72], [-0.3, -0.25, -0.12]); b.add(rbox(0.36, 0.36, 0.13, 0.06, 3), cushB, [1.25, 0.7, -1.68], [-0.35, 0.2, 0.1]);
sofa(-1.95, 0.75, 0.8, 1.05);
b.add(rbox(0.36, 0.36, 0.13, 0.06, 3), cushA, [-1.97, 0.72, 0.72], [-0.3, 1.05, 0]);
// rug
{ const rt = canvasTex(512, 320, (g) => { g.fillStyle = '#28357f'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#f0634c'; g.fillRect(12, 12, 488, 296); g.fillStyle = '#28357f'; g.fillRect(24, 24, 464, 272); g.fillStyle = '#f6e6c8'; g.fillRect(32, 32, 448, 256);
    g.strokeStyle = '#2c3a8c'; g.fillStyle = '#2c3a8c'; g.lineWidth = 3; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const cx = 78 + i * 89, cy = 76 + j * 84; g.save(); g.translate(cx, cy); if ((i + j) % 2) { for (let q = 1; q <= 3; q++) { g.beginPath(); g.moveTo(0, -q * 11); g.lineTo(q * 11, 0); g.lineTo(0, q * 11); g.lineTo(-q * 11, 0); g.closePath(); g.stroke(); } } else { for (let q = 1; q <= 3; q++) for (let a = 0; a < q * 6; a++) { const t = a / (q * 6) * 6.283; g.beginPath(); g.arc(Math.cos(t) * q * 10, Math.sin(t) * q * 10, 2.6, 0, 7); g.fill(); } } g.restore(); }
    g.fillStyle = '#f7c948'; for (let i = 0; i < 30; i++) { g.fillRect(40 + i * 15, 16, 7, 4); g.fillRect(40 + i * 15, 300, 7, 4); } g.strokeStyle = '#f0634c'; g.lineWidth = 3; g.strokeRect(40, 40, 432, 240); }, { clamp: true });
  b.add(rbox(2.7, 0.03, 1.7, 0.012, 1), m('#ffffff', { map: rt, rim: 0.3 }), [0.1, 0.012, -0.05], [0, 0.04, 0]);
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) b.add(box(0.012, 0.006, 0.09), m('#fbe9d2'), [0.1 + s * 1.38, 0.006, -0.85 + i * 0.064], [0, 0.04 + (i % 3 - 1) * 0.15 + Math.PI / 2, 0]); }
// centre table with the drawing things
const TX0 = 0.5, TZ0 = -0.1;
{ b.push([TX0, 0, TZ0], -0.06); const wood = m('#a86a3c', { spec: 0.4, rim: 0.9 }), wd = m(PAL.woodDark);
  b.add(rbox(1.0, 0.055, 0.62, 0.025, 2), wood, [0, 0.43, 0]); b.add(rbox(0.86, 0.035, 0.5, 0.015), wd, [0, 0.16, 0]);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(cyl(0.028, 0.022, 0.42, 6), wd, [dx * 0.43, 0.21, dz * 0.25]);
  b.add(box(0.34, 0.004, 0.26), m('#fffaf0'), [-0.22, 0.461, 0.04], [0, 0.25, 0]);
  const dr = canvasTex(128, 96, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 128, 96); g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = '#f7b71d'; g.strokeRect(22, 34, 84, 34); g.strokeStyle = '#2a2230'; g.beginPath(); g.arc(40, 72, 9, 0, 7); g.arc(88, 72, 9, 0, 7); g.stroke(); g.strokeStyle = '#2f66c2'; g.strokeRect(34, 40, 16, 12); g.strokeRect(58, 40, 16, 12); }, { clamp: true });
  b.add(new THREE.PlaneGeometry(0.32, 0.24), m('#ffffff', { map: dr, rim: 0 }), [-0.22, 0.4645, 0.04], [-Math.PI / 2, 0, 0.25]);
  const cr = ['#f0634c', '#2f66c2', '#4f9c4c', '#f7b71d', '#c23a7c']; cr.forEach((c, i) => b.add(cyl(0.011, 0.011, 0.085, 6), m(c), [0.03 + i * 0.035, 0.469, 0.16 - (i % 2) * 0.05], [Math.PI / 2, 0, 0.5 + i * 0.5]));
  // plate of puff-puff and two cups
  b.add(cyl(0.15, 0.1, 0.03, 18), m('#fbf3e4', { spec: 0.6 }), [0.28, 0.472, -0.12]); const pf = [m('#d9953c', { rim: 1.1 }), m('#c9803a', { rim: 1.1 })]; const r = rng(3);
  for (let i = 0; i < 9; i++) { const a = i * 0.7, d = i < 6 ? 0.075 : 0.03; b.add(ball(0.036 + r() * 0.006, 8, 6), pf[i % 2], [0.28 + Math.cos(a) * d, 0.512 + (i < 6 ? 0 : 0.04), -0.12 + Math.sin(a) * d]); }
  b.add(cyl(0.04, 0.032, 0.085, 12), m('#1f8f86', { spec: 0.6 }), [0.02, 0.5, -0.2]); b.add(cyl(0.035, 0.028, 0.075, 12), m('#f0634c', { spec: 0.6 }), [0.4, 0.495, 0.14]);
  b.blob(0, 0, 0.62, 0.42); b.pop(); }
// pouffe
const PX = -0.42, PZ = 0.12;
{ const t = ankara(12, ['#c23a7c', '#f7c948', '#28357f', '#fbe9d2', '#2a2230']); t.repeat.set(4, 1); b.add(cyl(0.21, 0.22, 0.24, 20), m('#ffffff', { map: t, rim: 0.9 }), [PX, 0.13, PZ]); b.add(ball(1, 16, 8), m('#c23a7c', { rim: 0.9 }), [PX, 0.245, PZ], null, [0.21, 0.055, 0.21]); b.blob(PX, PZ, 0.3); }
// standing fan in the corner, console with a radio on the left, plant on the right
{ const g = m('#e9e2d6', { spec: 0.4 }), d = m('#4a4054');
  b.add(cyl(0.2, 0.22, 0.05, 16), g, [-2.15, 0.025, -1.75]); b.add(cyl(0.022, 0.022, 1.25, 8), g, [-2.15, 0.65, -1.75]);
  b.push([-2.15, 1.32, -1.72], 0.55, 1, -0.08); b.add(new THREE.TorusGeometry(0.22, 0.012, 5, 22), d); b.add(new THREE.TorusGeometry(0.14, 0.008, 4, 18), d, [0, 0, 0.03]); for (let i = 0; i < 8; i++) b.add(cyl(0.005, 0.005, 0.44, 3), d, [0, 0, 0.03], [0, 0, i * Math.PI / 8]);
  for (let i = 0; i < 3; i++) b.add(ball(1, 8, 5), m('#7fb7c9', { rim: 0.9 }), [Math.cos(i * 2.09) * 0.1, Math.sin(i * 2.09) * 0.1, 0], [0, 0, i * 2.09], [0.1, 0.05, 0.01]); b.add(cyl(0.05, 0.06, 0.1, 10), g, [0, 0, -0.05], [Math.PI / 2, 0, 0]); b.pop();
  b.add(rbox(0.5, 0.62, 1.3, 0.03, 2), m('#8a583a', { spec: 0.3 }), [2.3, 0.31, -0.2]); b.add(rbox(0.52, 0.04, 1.36, 0.015), m(PAL.woodDark), [2.3, 0.63, -0.2]);
  b.add(rbox(0.2, 0.2, 0.36, 0.04, 2), m('#d9953c'), [2.3, 0.75, -0.55]); b.add(cyl(0.06, 0.06, 0.02, 12), m('#3a2440'), [2.195, 0.76, -0.62], [0, 0, Math.PI / 2]); b.add(cyl(0.004, 0.004, 0.3, 4), m(PAL.metal), [2.32, 0.95, -0.42], [0.3, 0, 0]);
  b.add(rbox(0.05, 0.62, 1.0, 0.02), m('#2a2230', { spec: 0.8 }), [2.52, 1.25, -0.1]); // tv on the side wall
  b.add(cyl(0.2, 0.15, 0.36, 14), m('#c9603f'), [2.32, 0.18, 0.75]); for (let i = 0; i < 7; i++) b.add(ball(1, 8, 5), m(i % 2 ? '#4f9c4c' : '#3f7f4a', { side: THREE.DoubleSide, rim: 1.1 }), [2.32 + Math.cos(i * 0.9) * 0.2, 0.75 + (i % 3) * 0.16, 0.75 + Math.sin(i * 0.9) * 0.2], [0.4, i * 0.9, 0.5], [0.3, 0.02, 0.11]);
  b.blob(-2.15, -1.75, 0.3); b.blob(2.32, 0.75, 0.32); }
// school bag and shoes by the sofa arm, football under the table
b.add(rbox(0.26, 0.3, 0.13, 0.055, 3), m(PAL.coral), [-1.5, 0.16, -0.25], [-0.25, 0.9, 0.05]); b.add(rbox(0.16, 0.1, 0.03, 0.014), m('#c9463a'), [-1.44, 0.13, -0.2], [-0.25, 0.9, 0.05]);
W.football(b, 1.3, 0.72, 0.1);

// ---------- people ----------
const SEAT = 0.565;
const dad = father({ sit: true, lift: SEAT + 0.085 - 0.9, lean: 0.34, head: [0.16, 0.55, 0.06], twist: 0.18,
  aL: { fwd: 0.75, el: 0.95, abd: 0.12, hand: { curl: 0.7 } }, aR: { fwd: 0.85, el: 0.8, abd: 0.05, hand: { curl: 0.6 } },
  lL: { hip: 1.5, knee: 1.48, abd: 0.16, foot: 0 }, lR: { hip: 1.5, knee: 1.5, abd: 0.14, foot: 0 } }, 'soft');
dad.position.set(0.62, 0, -1.5); dad.rotation.y = -0.3; const D1 = bake(dad); scene.add(D1);
const kid = child({ sit: true, lift: 0.265 + 0.05 - 0.42, lean: 0.16, twist: -0.2, head: [-0.18, -0.55, 0.1],
  aR: { fwd: 0.95, el: 0.75, abd: 0.05, hand: { curl: 1.0, spread: 0 } }, aL: { fwd: 0.7, el: 0.9, abd: 0.25, hand: { curl: 0.3 } },
  lL: { hip: 1.42, knee: 1.35, abd: 0.12, foot: 0 }, lR: { hip: 1.42, knee: 1.45, abd: 0.1, foot: 0 } }, 'happy', { pack: false });
{ const c = new THREE.Mesh(cyl(0.011, 0.011, 0.085, 6), mat('#c23a7c')); c.position.set(0, -0.07, 0.02); c.rotation.set(0.5, 0, 0.3); kid.userData.hands.aR.add(c); }
kid.position.set(PX, 0, PZ); kid.rotation.y = 1.0; const K1 = bake(kid); scene.add(K1);
b.blob(0.62, -1.05, 0.4); b.blob(PX + 0.25, PZ, 0.34);
b.build(scene);
// ceiling fan (live)
const fan = new THREE.Group(); fan.position.set(0.5, RH - 0.32, 0.2); scene.add(fan);
{ const fb = new Batch(), fm = m('#fbf3e4', { rim: 0.6 }), dk = m('#8a583a'); fb.add(cyl(0.1, 0.12, 0.12, 14), fm); for (let i = 0; i < 3; i++) { fb.push([0, 0, 0], i * 2.094); fb.add(rbox(0.82, 0.014, 0.17, 0.006), dk, [0.56, -0.02, 0], [0.16, 0, 0]); fb.add(box(0.16, 0.012, 0.05), fm, [0.14, -0.02, 0]); fb.pop(); } fb.build(fan, { cast: false });
  const rod = new THREE.Mesh(cyl(0.018, 0.018, 0.32, 6), fm); rod.position.set(0.5, RH - 0.16, 0.2); scene.add(rod); }

// ---------- camera ----------
function frame() {
  const w = window.innerWidth, h = window.innerHeight, a = w / h;
  renderer.setSize(w, h, false); camera.aspect = a;
  if (a < 1) { camera.fov = 43; camera.position.set(0.24, 1.42, 5.5); camera.lookAt(0.04, 1.25, -1.5); }
  else { camera.fov = 33; camera.position.set(0.5, 1.4, 5.3); camera.lookAt(0.15, 1.2, -1.5); }
  camera.updateProjectionMatrix();
}
addEventListener('resize', frame); frame();
renderer.shadowMap.autoUpdate = false;
let n = 0, nextBlink = 2.4, blinkEnd = 0; const e = new THREE.Euler(), q = new THREE.Quaternion(), ppl = [D1, K1];
function tick(ms) {
  const t = ms / 1000;
  if (n++ < 8) renderer.shadowMap.needsUpdate = true;
  U.time.value = t; fan.rotation.y = t * 1.1;
  ppl.forEach((p, i) => { const hd = p.userData.head; e.set(Math.sin(t * 0.8 + i * 2) * 0.02, Math.sin(t * 0.5 + i) * 0.04, Math.sin(t * 0.7 + i) * 0.02); hd.quaternion.copy(p.userData.head0).multiply(q.setFromEuler(e)); });
  if (t > nextBlink) { blinkEnd = t + 0.13; nextBlink = t + 2.6 + Math.random() * 2.5; ppl.forEach((p) => p.userData.blink(true)); }
  if (blinkEnd && t > blinkEnd) { blinkEnd = 0; ppl.forEach((p) => p.userData.blink(false)); }
  sunView(); renderer.render(scene, camera);
  if (n === 14) window.__ready = stats(renderer);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

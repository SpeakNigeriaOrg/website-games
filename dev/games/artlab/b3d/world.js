// Street set pieces. Everything is added to a Batch so the static world is one mesh per material.
import { THREE, V3, mat, cmat, cloth, limb, ball, cyl, rbox, box, lump, canvasTex, rng, ankara, adire, stripes, plaster, speckle, corrugated, signTex, PAL, Batch } from './core.js';

const T = {};
const tx = (k, fn) => T[k] || (T[k] = fn());
const MC = new Map();
// cached materials by key
export const m = (color, o = {}) => { let k = color; for (const q in o) k += '|' + q + ':' + (o[q] && o[q].isTexture ? o[q].uuid : o[q]); if (!MC.has(k)) MC.set(k, mat(color, o)); return MC.get(k); };
const DS = THREE.DoubleSide;

export const tex = {
  plaster: () => tx('pl', () => { const t = plaster(2); t.repeat.set(0.16, 0.16); return t; }),
  louvre: () => tx('lv', () => canvasTex(64, 128, (g) => { for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(0, i * 16, 0, i * 16 + 16); gr.addColorStop(0, '#9fd0d8'); gr.addColorStop(0.75, '#3f6f86'); gr.addColorStop(1, '#213a4e'); g.fillStyle = gr; g.fillRect(0, i * 16, 64, 16); } g.fillStyle = '#e9dcc4'; g.fillRect(30, 0, 4, 128); }, { clamp: true })),
  louvreLit: () => tx('lvl', () => canvasTex(64, 128, (g) => { for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(0, i * 16, 0, i * 16 + 16); gr.addColorStop(0, '#fff0b8'); gr.addColorStop(0.75, '#f6b860'); gr.addColorStop(1, '#b86a34'); g.fillStyle = gr; g.fillRect(0, i * 16, 64, 16); } g.fillStyle = '#e9dcc4'; g.fillRect(30, 0, 4, 128); }, { clamp: true })),
  breeze: () => tx('bz', () => canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#6a5a78'; for (const [x, y] of [[32, 14], [32, 50], [14, 32], [50, 32]]) { g.beginPath(); g.ellipse(x, y, x === 32 ? 12 : 7, x === 32 ? 7 : 12, 0, 0, 7); g.fill(); } g.strokeStyle = 'rgba(90,70,90,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); })),
  road: () => tx('rd', () => { const t = speckle(9, '#ffffff', ['#cfc6d2', '#e9e2ea', '#b9b0c0'], 2600, 1.6, 512); t.repeat.set(10, 4); return t; }),
  pave: () => tx('pv', () => { const t = canvasTex(128, 128, (g) => { const r = rng(4); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128); for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const x = i * 32 + (j % 2) * 16, y = j * 32; g.fillStyle = ['#f6ece4', '#e9d6cc', '#fff7ee', '#ecdcd0'][(r() * 4) | 0]; g.beginPath(); g.roundRect(x + 1.5, y + 1.5, 29, 29, 5); g.fill(); } g.globalAlpha = 0.5; for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(150,110,100,${r() * 0.18})`; g.fillRect(r() * 128, r() * 128, 2, 2); } }); t.repeat.set(90, 16); return t; }),
  kerb: () => tx('kb', () => { const t = canvasTex(64, 8, (g) => { g.fillStyle = '#f4ecdf'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#39313f'; g.fillRect(32, 0, 32, 8); }); return t; }),
  zinc: () => tx('zn', () => { const t = corrugated(); t.repeat.set(14, 1); return t; }),
  shutter: () => tx('sh', () => { const t = canvasTex(16, 32, (g) => { const gr = g.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(0.8, '#c9c2cc'); gr.addColorStop(1, '#8a8296'); g.fillStyle = gr; g.fillRect(0, 0, 16, 32); }); t.repeat.set(1, 10); return t; }),
  umbrella: (cols) => { const t = stripes(cols, 16); t.repeat.set(cols.length > 2 ? 5 / cols.length * 2 : 5, 1); return t; },
  leaves: () => tx('lf', () => { const t = speckle(21, '#ffffff', ['#d7f0b4', '#b5dd8f', '#f4ffd6', '#8fc77a'], 1400, 3.2); t.repeat.set(3, 2); return t; }),
  grill: () => tx('gr', () => canvasTex(32, 32, (g) => { g.fillStyle = '#e6e2ea'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#8a8798'; for (let i = 0; i < 8; i++) g.fillRect(2, i * 4 + 1, 28, 1.6); })),
};

// ---------------- buildings ----------------
const rb1g = (w, h, d, r) => rbox(w, h, d, r, 1);
export function block(b, o) {
  const rb1 = o.lo ? (w, h, d) => box(w, h, d) : rb1g;
  const { x, w, floors, z = 0, d = 6, color, trim = PAL.white, groundH = 2.5, fh = 2.15, seed = 1, shopColor } = o;
  const r = rng(seed), H = groundH + (floors - 1) * fh, wall = m(color, { map: tex.plaster(), ao: 2.6 }), tr = m(trim, { ao: 2.6 }), dark = m('#4a3d55', { ao: 1 });
  b.push([x, 0, z]);
  b.add(box(w, H, d), wall, [0, H / 2, -d / 2]);
  b.add(rb1(w + 0.16, 0.34, 0.2, 0.05), m(shadeHex(color, 0.72), { ao: 1.2 }), [0, 0.17, 0.02]);
  b.add(rb1(w + 0.24, 0.28, d + 0.2, 0.06), tr, [0, H + 0.14, -d / 2]); // parapet cap
  b.add(box(w - 0.3, 0.5, d - 0.3), wall, [0, H + 0.2, -d / 2]);
  const bays = o.bays || Math.max(2, Math.round(w / 1.9)), bw = w / bays;
  for (let f = 1; f < floors; f++) {
    const y0 = groundH + (f - 1) * fh;
    b.add(rb1(w + 0.1, 0.09, 0.14, 0.03), tr, [0, y0, 0.03]);
    for (let i = 0; i < bays; i++) {
      const cx = -w / 2 + bw * (i + 0.5), balc = o.balc ? o.balc(f, i) : (i + f) % 2 === 0, lit = r() < (o.lit ?? 0.22);
      const glass = m('#ffffff', { map: lit ? tex.louvreLit() : tex.louvre(), spec: lit ? 0 : 0.5, emissive: lit ? '#ffb45a' : '#000000', emissiveIntensity: lit ? 0.55 : 0, ao: 0 });
      if (balc) {
        const bwid = Math.min(bw * 0.86, 1.75);
        b.add(box(0.8, 1.6, 0.1), glass, [0 + cx - 0.2, y0 + 0.9, 0.0]); b.add(rb1(0.96, 1.72, 0.1, 0.03), tr, [cx - 0.2, y0 + 0.9, -0.03]);
        b.add(rb1(bwid, 0.1, 0.85, 0.03), tr, [cx, y0 + 0.05, 0.42]);
        const pm = m(o.balcColor || trim, { map: (() => { const t = tex.breeze().clone(); t.repeat.set(Math.round(bwid / 0.28), 2); t.needsUpdate = true; return t; })() });
        b.add(box(bwid, 0.62, 0.07), pm, [cx, y0 + 0.4, 0.81]);
        for (const s of [-1, 1]) b.add(box(0.07, 0.62, 0.8), m(o.balcColor || trim), [cx + s * (bwid / 2 - 0.035), y0 + 0.4, 0.42]);
        b.add(rb1(bwid + 0.06, 0.06, 0.12, 0.02), tr, [cx, y0 + 0.73, 0.81]);
        if (r() < 0.6) plant(b, cx + (r() - 0.5) * bwid * 0.6, y0 + 0.76, 0.81, 0.8 + r() * 0.4);
        if (o.onBalcony) o.onBalcony(b, f, i, cx, y0, bwid, r);
      } else {
        const ww = Math.min(1.0, bw * 0.55), wh = 1.05;
        b.add(rb1(ww + 0.16, wh + 0.16, 0.12, 0.04), tr, [cx, y0 + 1.12, 0.0]);
        b.add(box(ww, wh, 0.05), glass, [cx, y0 + 1.12, 0.05]);
        b.add(rb1(ww + 0.3, 0.07, 0.32, 0.02), tr, [cx, y0 + 1.76, 0.12], [0.18, 0, 0]);
        b.add(rb1(ww + 0.26, 0.07, 0.16, 0.02), tr, [cx, y0 + 0.5, 0.05]);
        if (r() < 0.4) { b.add(rb1(0.56, 0.36, 0.3, 0.05), m('#e6e2ea', { map: tex.grill() }), [cx + 0.1, y0 + 0.24, 0.16]); }
      }
    }
  }
  if (o.ground) o.ground(b, w, groundH, r);
  if (o.roof) o.roof(b, w, H, d, r);
  b.pop();
  if (o.sideWall) {
    const sgn = o.sideWall; b.push([x + sgn * w / 2, 0, z], sgn * Math.PI / 2);
    const n = Math.floor((d - 1) / 2.2), gl = m('#ffffff', { map: tex.louvre(), spec: 0.5 });
    for (let f = 1; f < floors; f++) for (let i = 0; i < n; i++) {
      const lx = sgn * (1.5 + i * 2.2), y0 = groundH + (f - 1) * fh;
      b.add(rb1(1.1, 1.2, 0.12, 0.04), tr, [lx, y0 + 1.12, 0.0]); b.add(box(0.94, 1.04, 0.05), gl, [lx, y0 + 1.12, 0.05]);
      b.add(rb1(1.3, 0.07, 0.3, 0.02), tr, [lx, y0 + 1.76, 0.1], [0.18, 0, 0]);
    }
    for (let f = 1; f < floors; f++) b.add(rb1(d, 0.09, 0.14, 0.03), tr, [sgn * d / 2, groundH + (f - 1) * fh, 0.03]);
    b.add(rb1(d, 0.34, 0.2, 0.05), m(shadeHex(color, 0.72), { ao: 1.2 }), [sgn * d / 2, 0.17, 0.02]);
    b.pop();
  }
}
function shadeHex(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }

export function plant(b, x, y, z, s = 1) {
  b.add(cyl(0.11 * s, 0.085 * s, 0.16 * s, 10), m('#c9603f'), [x, y + 0.08 * s, z]);
  b.add(lump(0.17 * s, 2, 0.16, 5, x * 7), m(PAL.leaf, { rim: 1.1 }), [x, y + 0.3 * s, z], [0, x, 0], [1, 1.1, 1]);
}
export function tank(b, x, y, z, s = 1, color = '#2b2a36') {
  const st = m(PAL.metal);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(box(0.07, 0.9, 0.07), st, [x + dx * 0.45 * s, y + 0.45, z + dz * 0.45 * s]);
  b.add(box(1.1 * s, 0.07, 1.1 * s), st, [x, y + 0.9, z]);
  const tm = m(color, { rim: 0.9, spec: 0.25 });
  b.add(cyl(0.56 * s, 0.56 * s, 0.95 * s, 20), tm, [x, y + 0.94 + 0.475 * s, z]);
  for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(0.565 * s, 0.03 * s, 6, 20), tm, [x, y + 0.94 + (0.2 + i * 0.28) * s, z], [Math.PI / 2, 0, 0]);
  b.add(ball(0.56 * s, 20, 8), tm, [x, y + 0.94 + 0.95 * s, z], null, [1, 0.35, 1]);
  b.add(cyl(0.14 * s, 0.14 * s, 0.08 * s, 10), tm, [x, y + 0.94 + 1.16 * s, z]);
}
export function dish(b, x, y, z, ry = 0.5, s = 1) {
  b.push([x, y, z], ry);
  b.add(cyl(0.025, 0.025, 0.4 * s, 6), m(PAL.metal), [0, 0.2 * s, 0]);
  b.add(new THREE.SphereGeometry(0.42 * s, 18, 6, 0, Math.PI * 2, 0, 0.75), m('#eeeaf0', { side: DS, rim: 0.9 }), [0, 0.42 * s, 0.34 * s], [-1.1, 0, 0]);
  b.add(cyl(0.012, 0.012, 0.4 * s, 4), m(PAL.metal), [0, 0.62 * s, 0.08 * s], [-1.1, 0, 0]);
  b.pop();
}
export function awning(b, x, y, z, w, depth = 1.3, color = PAL.zinc) {
  const t = tex.zinc().clone(); t.repeat.set(Math.round(w * 4), 1); t.needsUpdate = true;
  b.add(box(w, 0.04, depth), m(color, { map: t, side: DS }), [x, y - 0.17, z + depth / 2 - 0.05], [0.26, 0, 0]);
  for (const s of [-1, 1]) b.add(cyl(0.03, 0.03, y - 0.33, 6), m('#5a4b52'), [x + s * (w / 2 - 0.08), (y - 0.33) / 2, z + depth - 0.15]);
}
export function sign(b, text, x, y, z, w, h, o = {}) {
  b.add(rbox(w + 0.1, h + 0.1, 0.07, 0.03), m(o.frame || '#5a3b2a'), [x, y, z], [o.tilt || 0, o.ry || 0, o.rz || 0]);
  b.add(new THREE.PlaneGeometry(w, h), m('#ffffff', { map: signTex(text, { w: 512, h: Math.round(512 * h / w), ...o }), rim: 0.2 }), [x, y, z + 0.04], [o.tilt || 0, o.ry || 0, o.rz || 0]);
}
// open shop bay: dark warm recess, shutter rolled up, a lit bulb
export function shopBay(b, x, w, h, o = {}) {
  b.add(box(w, h, 0.5), m(o.inner || '#5b3d4a', { ao: 0 }), [x, h / 2, -0.2]);
  b.add(box(w + 0.02, 0.34, 0.12), m('#d8d2dc', { map: tex.shutter() }), [x, h - 0.17, 0.06]);
  b.add(rbox(w + 0.2, h + 0.1, 0.1, 0.03), m(o.frame || PAL.white, { ao: 1.5 }), [x, h / 2 + 0.05, -0.02]);
  b.add(box(w, h, 0.1), m(o.inner || '#5b3d4a'), [x, h / 2, 0.0]);
}

// ---------------- vehicles ----------------
function wheel(b, x, y, z, r = 0.34, w = 0.22) {
  b.add(cyl(r, r, w, 18), m('#2b2630'), [x, y, z], [Math.PI / 2, 0, 0]);
  b.add(cyl(r * 0.55, r * 0.55, w + 0.02, 12), m('#c9c4cf', { spec: 0.6 }), [x, y, z], [Math.PI / 2, 0, 0]);
  b.add(cyl(r * 0.18, r * 0.18, w + 0.04, 8), m('#6f6a7a'), [x, y, z], [Math.PI / 2, 0, 0]);
}
export function bus(b, x, z, ry = 0) {
  b.push([x, 0, z], ry);
  const Y = m(PAL.danfo, { rim: 0.9, spec: 0.35 }), K = m(PAL.ink, { spec: 0.3 }), glass = m('#31485c', { spec: 0.9, rim: 1 }), chrome = m('#d9d4da', { spec: 0.8 });
  b.add(rbox(4.3, 1.62, 1.78, 0.3, 5), Y, [0, 1.26, 0]);
  b.add(rbox(4.34, 0.3, 1.82, 0.1), K, [0, 0.52, 0]); // skirt/bumper band
  for (const s of [-1, 1]) {
    for (const yy of [0.98, 1.1]) b.add(box(4.0, 0.06, 0.02), K, [0, yy, s * 0.895]);
    for (let i = 0; i < 4; i++) b.add(rbox(0.74, 0.52, 0.04, 0.1), glass, [-1.52 + i * 0.86, 1.6, s * 0.885]);
    for (const xx of [-1.3, 1.35]) { wheel(b, xx, 0.36, s * 0.8); b.add(rbox(0.9, 0.2, 0.1, 0.09), K, [xx, 0.74, s * 0.87]); }
  }
  b.add(rbox(0.05, 0.62, 1.42, 0.12), glass, [2.14, 1.58, 0], [0, 0, 0.1]); b.add(rbox(0.05, 0.5, 1.3, 0.1), glass, [-2.15, 1.62, 0]);
  for (const s of [-1, 1]) { b.add(ball(0.13, 10, 8), m('#fff4c8', { emissive: '#ffd27a', emissiveIntensity: 0.6, spec: 1 }), [2.14, 0.92, s * 0.6], null, [0.5, 1, 1]); b.add(ball(0.09, 8, 6), m('#e0402f', { emissive: '#e0402f', emissiveIntensity: 0.4 }), [-2.15, 0.95, s * 0.66], null, [0.5, 1, 1]); }
  b.add(rbox(0.1, 0.16, 1.7, 0.05), chrome, [2.18, 0.56, 0]); b.add(rbox(0.06, 0.24, 0.8, 0.03), K, [2.17, 0.9, 0]);
  // roof rack with loads
  b.add(rbox(3.0, 0.05, 1.4, 0.02), K, [-0.3, 2.1, 0]);
  b.add(rbox(0.9, 0.42, 0.9, 0.16), m('#b8763f'), [-1.2, 2.33, 0.1], [0, 0.2, 0]); b.add(rbox(0.7, 0.36, 0.6, 0.14), m(PAL.dustBlue), [-0.3, 2.3, -0.2]);
  for (let i = 0; i < 3; i++) b.add(rbox(0.3, 0.42, 0.22, 0.07), m('#f2c12e', { spec: 0.4 }), [0.45 + i * 0.34, 2.33, 0.25 - (i % 2) * 0.3]);
  // passengers seen at the windows
  const skins = ['#7a4528', '#93552f', '#5f3722'], shirts = [PAL.coral, PAL.white, PAL.teal];
  [[-1.5, 0], [0.2, 1], [1.05, 2]].forEach(([xx, i]) => { b.add(ball(0.15, 12, 10), m(skins[i], { rim: 0.4 }), [xx, 1.63, 0.84]); b.add(ball(0.155, 12, 6), m('#1d1412'), [xx - 0.02, 1.68, 0.82], null, [1, 0.8, 1]); b.add(ball(0.2, 10, 6), m(shirts[i]), [xx, 1.36, 0.83], null, [1.1, 0.5, 0.6]); });
  b.blob(0, 0, 2.6, 1.3); b.pop();
}
export function keke(b, x, z, ry = 0) {
  b.push([x, 0, z], ry);
  const Y = m(PAL.danfo, { rim: 0.9, spec: 0.35 }), K = m(PAL.ink, { spec: 0.3 }), glass = m('#bfe0ec', { spec: 1, rim: 1.2, transparent: true, opacity: 0.5 }), seat = m('#4a3a52');
  b.add(rbox(2.35, 0.14, 1.22, 0.05, 2), K, [0, 0.42, 0]); // chassis
  b.add(rbox(0.62, 0.78, 1.04, 0.22, 4), Y, [0.92, 0.82, 0], [0, 0, -0.1]); // front cowl
  b.add(rbox(0.3, 0.5, 0.6, 0.14, 3), Y, [1.2, 0.7, 0], [0, 0, -0.25]);
  b.add(rbox(1.05, 0.8, 1.3, 0.2, 4), Y, [-0.66, 0.84, 0]); // rear body
  b.add(rbox(2.3, 0.2, 1.38, 0.09, 3), Y, [-0.08, 1.8, 0], [0, 0, 0.025]); // roof
  b.add(rbox(2.34, 0.07, 1.42, 0.03, 1), K, [-0.08, 1.7, 0], [0, 0, 0.025]);
  b.add(rbox(0.3, 0.62, 1.3, 0.1, 2), K, [-1.06, 1.42, 0]); // back panel
  for (const s of [-1, 1]) {
    b.add(cyl(0.028, 0.028, 0.8, 6), K, [0.86, 1.38, s * 0.5], [0, 0, 0.28]); b.add(cyl(0.028, 0.028, 0.6, 6), K, [-0.2, 1.48, s * 0.62]);
    wheel(b, -0.66, 0.25, s * 0.66, 0.25, 0.14); b.add(box(1.02, 0.07, 0.02), K, [-0.66, 0.98, s * 0.655]); b.add(box(1.02, 0.035, 0.02), K, [-0.66, 0.88, s * 0.655]);
    b.add(rbox(0.5, 0.1, 0.2, 0.05), K, [-0.66, 0.53, s * 0.64]);
  }
  b.add(rbox(0.04, 0.62, 0.98, 0.1, 2), glass, [0.92, 1.4, 0], [0, 0, 0.28]);
  wheel(b, 1.12, 0.25, 0, 0.25, 0.12); b.add(rbox(0.56, 0.1, 0.22, 0.05), K, [1.12, 0.53, 0]);
  b.add(ball(0.1, 10, 8), m('#fff4c8', { emissive: '#ffd27a', emissiveIntensity: 0.6, spec: 1 }), [1.26, 0.92, 0], null, [0.5, 1, 1]);
  b.add(rbox(0.5, 0.12, 1.1, 0.05), seat, [-0.5, 1.02, 0]); b.add(rbox(0.14, 0.5, 1.1, 0.06), seat, [-0.86, 1.25, 0]); b.add(rbox(0.36, 0.1, 0.5, 0.05), seat, [0.3, 0.98, 0]);
  // driver and a passenger
  const fig = (px, skin, shirt, hair) => { b.add(ball(0.16, 12, 10), m(skin, { rim: 0.6 }), [px, 1.47, 0.02]); b.add(ball(0.165, 12, 6), m(hair), [px - 0.02, 1.52, 0.02], null, [1, 0.8, 1]); b.add(rbox(0.34, 0.46, 0.44, 0.14, 2), m(shirt), [px, 1.12, 0.02]); };
  fig(0.3, '#6f4027', PAL.teal, '#1d1412'); fig(-0.52, '#9b603c', PAL.magenta, '#1d1412');
  b.add(cyl(0.018, 0.018, 0.5, 5), K, [0.62, 1.12, 0], [0, 0, 0.5]); b.add(cyl(0.015, 0.015, 0.5, 5), K, [0.74, 1.3, 0], [Math.PI / 2, 0, 0]);
  b.blob(0, 0, 1.5, 0.9); b.pop();
}
export function car(b, x, z, ry, color) {
  b.push([x, 0, z], ry); const c = m(color, { spec: 0.5, rim: 0.9 }), glass = m('#31485c', { spec: 0.9, rim: 1 });
  b.add(rbox(3.6, 0.7, 1.6, 0.25, 3), c, [0, 0.68, 0]); b.add(rbox(2.0, 0.6, 1.45, 0.25, 3), c, [-0.2, 1.22, 0]);
  for (const s of [-1, 1]) { b.add(rbox(1.7, 0.36, 0.04, 0.08), glass, [-0.2, 1.24, s * 0.72]); wheel(b, -1.1, 0.32, s * 0.72, 0.32, 0.2); wheel(b, 1.15, 0.32, s * 0.72, 0.32, 0.2); }
  b.blob(0, 0, 2.1, 1.1); b.pop();
}
export function okada(b, x, z, ry = 0, lean = 0.12) {
  b.push([x, 0, z], ry, 1, lean);
  const K = m('#2b2630'), red = m('#d63a2f', { spec: 0.8, rim: 1 }), chrome = m('#c9c4cf', { spec: 1 });
  for (const xx of [-0.62, 0.66]) { b.add(new THREE.TorusGeometry(0.27, 0.065, 8, 18), K, [xx, 0.33, 0]); b.add(cyl(0.2, 0.2, 0.03, 12), chrome, [xx, 0.33, 0], [Math.PI / 2, 0, 0]); }
  b.add(ball(1, 12, 10), red, [0.18, 0.8, 0], null, [0.3, 0.17, 0.16]); b.add(rbox(0.72, 0.1, 0.24, 0.05), m('#3a3038'), [-0.35, 0.82, 0]);
  b.add(rbox(0.4, 0.3, 0.2, 0.08), m('#77737f', { spec: 0.5 }), [0.05, 0.48, 0]);
  b.add(cyl(0.028, 0.028, 0.75, 6), chrome, [0.56, 0.68, 0], [0, 0, -0.4]); b.add(cyl(0.02, 0.02, 0.6, 6), K, [0.42, 1.03, 0], [Math.PI / 2, 0, 0]);
  b.add(ball(0.09, 10, 8), m('#fff4c8', { emissive: '#ffd27a', emissiveIntensity: 0.5, spec: 1 }), [0.52, 0.92, 0]);
  b.add(cyl(0.035, 0.045, 0.7, 6), chrome, [-0.5, 0.42, 0.13], [0, 0, 1.45]); b.add(rbox(0.3, 0.05, 0.22, 0.02), red, [-0.66, 0.66, 0], [0, 0, 0.1]); b.add(rbox(0.3, 0.05, 0.22, 0.02), red, [0.66, 0.64, 0], [0, 0, -0.2]);
  b.pop(); b.blob(x, z, 0.9, 0.4);
}

// ---------------- street furniture ----------------
export function umbrella(b, x, z, cols, s = 1, tiltZ = 0.08, ry = 0) {
  b.push([x, 0, z], ry, s, 0, tiltZ);
  b.add(cyl(0.025, 0.03, 2.3, 6), m('#e9e2d6'), [0, 1.15, 0]);
  b.add(new THREE.ConeGeometry(1.35, 0.5, 10, 1, true), m('#ffffff', { map: tex.umbrella(cols), side: DS, rim: 0.9 }), [0, 2.32, 0]);
  b.add(new THREE.CylinderGeometry(1.35, 1.35, 0.13, 10, 1, true), m('#ffffff', { map: tex.umbrella(cols), side: DS, rim: 0.9 }), [0, 2.01, 0]);
  b.add(ball(0.05, 8, 6), m('#e9e2d6'), [0, 2.6, 0]);
  b.pop();
}
const heap = (b, x, y, z, R, n, mats, size, seed = 1, sy = 1) => { const r = rng(seed); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R, h = (1 - d / R) * R * 0.55; b.add(ball(size * (0.85 + r() * 0.3), 7, 5), mats[(r() * mats.length) | 0], [x + Math.cos(a) * d, y + h + size * 0.5, z + Math.sin(a) * d], null, [1, sy, 1]); } };
export function basin(b, x, y, z, color, kind, s = 1, seed = 1) {
  b.add(cyl(0.3 * s, 0.2 * s, 0.18 * s, 16), m(color, { spec: 0.4, rim: 0.9 }), [x, y + 0.09 * s, z]);
  const K = { tomato: [[m('#e23c2c', { spec: 0.5, rim: 0.9 }), m('#ef5a2e', { spec: 0.5, rim: 0.9 })], 0.075, 0.85], pepper: [[m('#d8281f', { spec: 0.5 }), m('#f0a020', { spec: 0.5 }), m('#4f9c4c', { spec: 0.5 })], 0.045, 1.3], orange: [[m('#7fae3a', { spec: 0.3 }), m('#a6bd3c', { spec: 0.3 }), m('#e2a63a', { spec: 0.3 })], 0.085, 0.95], onion: [[m('#a2466f', { spec: 0.5 }), m('#b9577d', { spec: 0.5 })], 0.07, 0.9], garri: [[m('#f4e3ae')], 0.1, 0.5] }[kind];
  heap(b, x, y + 0.1 * s, z, 0.25 * s, kind === 'garri' ? 10 : 16, K[0], K[1] * s, seed, K[2]);
}
export function stall(b, x, z, ry = 0) {
  b.push([x, 0, z], ry);
  const wood = m(PAL.wood), wd = m(PAL.woodDark);
  b.add(rbox(2.3, 0.07, 1.0, 0.025), wood, [0, 0.8, 0]);
  for (const [dx, dz] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) b.add(box(0.07, 0.8, 0.07), wd, [dx, 0.4, dz]);
  b.add(box(2.1, 0.05, 0.05), wd, [0, 0.3, 0.4]);
  const tc = tx('tablecloth', () => { const t = adire(8, '#1f8c8a', '#d9f2ea'); t.repeat.set(3, 0.5); return t; });
  b.add(box(2.32, 0.3, 0.02), m('#ffffff', { map: tc }), [0, 0.68, 0.51]);
  basin(b, -0.8, 0.84, 0.1, '#2f66c2', 'tomato', 1, 3); basin(b, -0.12, 0.84, 0.16, '#e9e2d6', 'pepper', 0.95, 4); basin(b, 0.56, 0.84, 0.08, '#d63a2f', 'orange', 1, 5);
  basin(b, -0.45, 0.84, -0.28, '#3aa57a', 'onion', 0.8, 6); basin(b, 0.2, 0.84, -0.3, '#f2c12e', 'garri', 0.8, 7);
  // plantain bunch hanging from the umbrella pole side
  const pl = m('#e9c53a', { rim: 0.9 }), plg = m('#9fb53a');
  for (let i = 0; i < 7; i++) b.add(limb(0.035, 0.022, 0.22, 6), i < 2 ? plg : pl, [0.98 + (i % 2) * 0.06, 1.02, -0.1 + i * 0.06], [0.5 - i * 0.13, 0, -0.5 + (i % 3) * 0.2]);
  // crates and a keg on the ground
  b.add(rbox(0.5, 0.3, 0.36, 0.03), m('#c9463a'), [-1.5, 0.15, 0.3], [0, 0.2, 0]); b.add(rbox(0.5, 0.3, 0.36, 0.03), m('#2f66c2'), [-1.52, 0.45, 0.28], [0, -0.1, 0]);
  b.add(rbox(0.26, 0.4, 0.2, 0.06), m('#f2c12e', { spec: 0.4 }), [1.45, 0.2, 0.42], [0, 0.4, 0]);
  b.blob(0, 0.1, 1.5, 0.8); b.pop();
}
export function generator(b, x, z, ry = 0) {
  b.push([x, 0, z], ry);
  const fr = m('#3a3440'), body = m('#e0a11e', { spec: 0.4 });
  b.add(rbox(0.5, 0.3, 0.36, 0.06), body, [0, 0.3, 0]); b.add(rbox(0.36, 0.16, 0.3, 0.05), m('#3a3440'), [0.03, 0.52, 0]);
  for (const s of [-1, 1]) { b.add(new THREE.TorusGeometry(0.24, 0.018, 5, 14), fr, [0, 0.36, s * 0.2], [0, 0, 0], [1.3, 1.1, 1]); }
  b.add(cyl(0.04, 0.04, 0.08, 8), m('#c9463a'), [-0.12, 0.62, 0]);
  b.blob(0, 0, 0.45, 0.35); b.pop();
}
export function chair(b, x, z, ry, color) {
  b.push([x, 0, z], ry); const c = m(color, { spec: 0.3, rim: 0.9 });
  b.add(rbox(0.42, 0.04, 0.42, 0.02), c, [0, 0.42, 0]); b.add(rbox(0.42, 0.46, 0.04, 0.02), c, [0, 0.68, -0.2], [-0.12, 0, 0]);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(box(0.04, 0.42, 0.04), c, [dx * 0.18, 0.21, dz * 0.18]);
  b.blob(0, 0, 0.35); b.pop();
}
export function football(b, x, z, r = 0.11, y0 = 0) {
  const t = tx('ball', () => canvasTex(128, 64, (g) => { g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#2a2230'; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const cx = i * 21.3 + (j % 2) * 10.6 + 6, cy = 10 + j * 22; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; g.lineTo(cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 7); } g.fill(); } }));
  b.add(ball(r, 16, 12), m('#ffffff', { map: t, spec: 0.4, rim: 0.9 }), [x, y0 + r, z], [0.4, 0.5, 0.2]); b.blob(x, z, r * 1.5, r * 1.5, y0 + 0.012);
}
export function pole(b, x, z, h = 7.2, o = {}) {
  const w = m('#6b4a3a', { ao: 1.5 });
  b.add(cyl(0.085, 0.12, h, 8), w, [x, h / 2, z]);
  b.add(box(1.7, 0.09, 0.09), w, [x, h - 0.45, z], [0, o.ry || 0, 0]); b.add(box(1.1, 0.08, 0.08), w, [x, h - 1.1, z], [0, o.ry || 0, 0]);
  for (const dx of [-0.75, -0.25, 0.25, 0.75]) b.add(cyl(0.04, 0.05, 0.12, 6), m('#d9d4da'), [x + dx * Math.cos(o.ry || 0), h - 0.36, z - dx * Math.sin(o.ry || 0)]);
  if (o.box) { b.add(rbox(0.5, 0.62, 0.4, 0.05), m('#8d98a0', { spec: 0.3 }), [x + 0.02, h - 1.75, z + 0.24]); }
  if (o.lamp) { b.add(cyl(0.025, 0.025, 1.1, 5), m(PAL.metal), [x + 0.5, h - 2.0, z], [0, 0, -1.2]); b.add(rbox(0.36, 0.08, 0.16, 0.03), m('#d9d4da'), [x + 1.05, h - 1.83, z]); }
}
export function wire(b, a, c, sag = 0.5, r = 0.009) {
  const A = V3(...a), C = V3(...c), mid = A.clone().add(C).multiplyScalar(0.5); mid.y -= sag * 2;
  b.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, C), 12, r, 3), m('#4a4054', { rim: 0 }));
}
export const wirePoint = (a, c, sag, t) => new THREE.QuadraticBezierCurve3(V3(...a), V3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - sag * 2, (a[2] + c[2]) / 2), V3(...c)).getPoint(t);
export function tree(b, x, z, s = 1, seed = 1, o = {}) {
  const r = rng(seed), tr = m('#7a523c', { ao: 1 }), lf = m(o.leaf || '#5a9c4a', { map: tex.leaves(), rim: 1.2 }), lf2 = m(o.leaf2 || '#3f7f4a', { map: tex.leaves(), rim: 1.0 });
  b.push([x, 0, z], r() * 6, s);
  b.add(cyl(0.16, 0.26, 2.4, 8), tr, [0, 1.2, 0], [0, 0, 0.06]); b.add(cyl(0.09, 0.14, 1.4, 6), tr, [0.35, 2.7, 0], [0, 0, -0.6]); b.add(cyl(0.08, 0.13, 1.3, 6), tr, [-0.35, 2.7, 0.1], [0.2, 0, 0.6]);
  const blobs = [[0, 3.9, 0, 1.5], [1.1, 3.3, 0.3, 1.05], [-1.15, 3.35, 0.2, 1.1], [0.2, 3.3, 0.95, 0.95], [-0.2, 3.4, -0.9, 1.0], [0.75, 4.3, -0.3, 0.85], [-0.7, 4.35, 0.25, 0.8]];
  blobs.forEach(([bx, by, bz, br], i) => b.add(lump(br, 2, 0.11, 4.5, seed + i), i % 3 === 1 ? lf2 : lf, [bx, by, bz], [r() * 3, r() * 3, 0], [1, 0.82, 1]));
  b.pop(); b.blob(x, z, 0.6 * s);
}
export function palm(b, x, z, h = 6, seed = 1) {
  const r = rng(seed), tr = m('#8a6a52'), lf = m('#5e9a4c', { side: DS, rim: 1.1 });
  b.push([x, 0, z], r() * 6);
  b.add(cyl(0.12, 0.2, h, 7), tr, [0.15, h / 2, 0], [0, 0, -0.05]);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + r(), droop = 0.25 + r() * 0.55; b.push([0.3, h, 0], a, 1, 0, 0); b.add(ball(1, 8, 5), lf, [0.95, -droop * 0.45 + 0.25, 0], [0, 0, -droop], [1.15, 0.05, 0.26]); b.add(ball(1, 8, 5), lf, [1.9, -droop * 1.7 + 0.25, 0], [0, 0, -droop * 2.1], [0.75, 0.04, 0.2]); b.pop(); }
  b.add(ball(0.26, 8, 6), m('#6b4a3a'), [0.3, h - 0.1, 0]);
  b.pop();
}
export function cloud(b, x, y, z, s = 1, seed = 1) {
  const c = m('#fff1de', { emissive: '#ffc9a0', emissiveIntensity: 0.55, rim: 1.4 }); const r = rng(seed);
  const n = 4 + ((r() * 3) | 0);
  for (let i = 0; i < n; i++) b.add(lump(1, 2, 0.1, 3, seed + i), c, [x + (i - n / 2) * 1.25 * s, y + (r() - 0.5) * 0.5 * s + (i === ((n / 2) | 0) ? 0.5 * s : 0), z + (r() - 0.5) * s], [0, r() * 6, 0], [s * (1.1 + r() * 0.5), s * (0.62 + r() * 0.3), s]);
}
export function laundry(b, x, y, z, w, seed = 1, n = 4) {
  // goes into a batch; the shared 'sway' material moves it in the vertex shader
  const r = rng(seed);
  b.add(cyl(0.008, 0.008, w, 4), m('#f4ecdf'), [x, y, z], [0, 0, Math.PI / 2]);
  const pal = [() => m('#ffffff', { map: tx('la', () => ankara(31, ['#28357f', '#f7c948', '#f0634c', '#fbe9d2', '#1b1830'])), side: DS, sway: 1 }), () => m(PAL.white, { side: DS, sway: 1 }), () => m('#ffffff', { map: tx('lb', () => ankara(44, ['#f0634c', '#fbe9d2', '#1f8c8a', '#f7c948', '#2a2230'])), side: DS, sway: 1 }), () => m('#f6c8d0', { side: DS, sway: 1 }), () => m('#ffffff', { map: tx('lc', () => adire(3)), side: DS, sway: 1 }), () => m('#9fd0d8', { side: DS, sway: 1 })];
  let cx = x - w / 2 + 0.12;
  for (let i = 0; i < n; i++) {
    const cw = 0.3 + r() * 0.3, ch = 0.45 + r() * 0.3; if (cx + cw > x + w / 2) break;
    const g = new THREE.PlaneGeometry(cw, ch, 3, 3); g.translate(0, -ch / 2, 0);
    const p = g.attributes.position, sw = new Float32Array(p.count); for (let k = 0; k < p.count; k++) { sw[k] = -p.getY(k) / ch; p.setZ(k, Math.sin(p.getX(k) * 9 + i) * 0.03 * sw[k]); } g.computeVertexNormals();
    g.setAttribute('sway', new THREE.BufferAttribute(sw, 1));
    b.add(g, pal[(r() * pal.length) | 0](), [cx + cw / 2, y, z]);
    cx += cw + 0.06 + r() * 0.1;
  }
}
export function bird(color = '#3a3144', folded = false) {
  const g = new THREE.Group(), c = m(color, { rim: 0.8 }), bb = new Batch();
  bb.add(ball(1, 10, 8), c, [0, 0, 0], null, [0.16, 0.1, 0.09]); bb.add(ball(0.065, 8, 6), c, [0.14, 0.06, 0]);
  bb.add(new THREE.ConeGeometry(0.02, 0.07, 5), m('#f2a23a'), [0.22, 0.05, 0], [0, 0, -Math.PI / 2]); bb.add(ball(1, 6, 4), c, [-0.2, 0.02, 0], null, [0.1, 0.012, 0.05]);
  if (folded) for (const s of [-1, 1]) bb.add(ball(1, 8, 5), c, [-0.02, 0.03, s * 0.07], [s * 1.2, 0, 0], [0.12, 0.012, 0.08]);
  bb.build(g, { cast: false });
  const wings = [];
  if (!folded) for (const s of [-1, 1]) { const w = new THREE.Mesh(ball(1, 8, 5), c); w.scale.set(0.1, 0.012, 0.2); const pv = new THREE.Group(); w.position.z = s * 0.18; pv.add(w); pv.position.set(0, 0.04, 0); g.add(pv); wings.push([pv, s]); }
  g.userData.flap = (t, amp = 0.9) => { for (const [pv, s] of wings) pv.rotation.x = s * Math.sin(t) * amp; };
  return g;
}

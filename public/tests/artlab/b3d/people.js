// Characters: sculpted clay-toy figures. Painted faces on a decal, alpha-cut hairlines, cloth lathes with folds.
import { THREE, V3, mat, cmat, cloth as _cloth, fanGeo, limb as _limb, ball as _ball, cyl, rbox, box, lump, canvasTex, rng, ankara, adire, gingham, stripes, speckle, Batch, PAL } from './core.js';

// level of detail for background figures (1 = hero)
let Q = 1; export const setLOD = (q) => { Q = q; };
const ball = (r = 1, w = 20, h = 14) => _ball(r, Math.max(6, Math.round(w * Q)), Math.max(4, Math.round(h * Q)));
const limb = (r0, r1, len, seg = 12) => _limb(r0, r1, len, Math.max(6, Math.round(seg * Q)));
const cloth = (prof, o = {}) => _cloth(prof, { ...o, seg: Math.max(10, Math.round((o.seg || 32) * Q)), rows: Math.max(4, Math.round((o.rows || 14) * (Q < 1 ? 0.7 : 1))) });

const rad = (d) => d * Math.PI / 180;
const M = (g, m, p, r, s) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); if (r) x.rotation.set(...r); if (s) (typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(...s)); return x; };
const G = (p, r) => { const g = new THREE.Group(); if (p) g.position.set(...p); if (r) g.rotation.set(...r); return g; };
const shade = (hex, k) => { const c = new THREE.Color(hex); const h = {}; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * (k < 1 ? 1.08 : 0.9)), Math.min(1, h.l * k)); return '#' + c.getHexString(); };

// ---------------- face painting ----------------
export const EXPR = {
  soft: { mouth: 'smile', lidLow: 0.18 },
  happy: { mouth: 'grin', lidLow: 0.42, browY: -1.2 },
  surprised: { mouth: 'o', open: 1.12, iris: 0.7, browY: -5.5, browIn: -0.5 },
  sad: { mouth: 'sad', open: 0.86, browIn: -4.2, browOut: 2.2, lookY: 1.6, lidTop: 0.38, tear: true },
  thinking: { mouth: 'hmm', lookX: 3.0, lookY: -2.6, browYL: -4.5, browInR: 1.6, browYR: 0.6, lidLow: 0.1 },
  eat: { mouth: 'chew', lidLow: 0.5, browY: -1.5 },
  blink: { closed: true },
};

function drawEye(g, cx, cy, rx, ry, E, side, f) {
  g.lineCap = 'round';
  if (E.closed) {
    g.strokeStyle = f.lash; g.lineWidth = rx * 0.24; g.beginPath(); g.moveTo(cx - rx, cy + ry * 0.05); g.quadraticCurveTo(cx, cy + ry * 0.62, cx + rx, cy + ry * 0.05); g.stroke();
    g.lineWidth = rx * 0.13; for (const k of [0.75, 1.05]) { g.beginPath(); g.moveTo(cx + side * rx * k * 0.92, cy + ry * 0.16); g.lineTo(cx + side * rx * (k * 0.92 + 0.22), cy + ry * 0.42); g.stroke(); }
    return;
  }
  const RY = ry * (E.open ?? 1);
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, RY, 0, 0, 7); g.clip();
  g.fillStyle = f.sclera || '#fff6ea'; g.fillRect(cx - rx, cy - RY, 2 * rx, 2 * RY);
  const ir = rx * (E.iris ?? 0.9), ix = cx + (E.lookX || 0), iy = cy + (E.lookY || 0) + (RY - ir) * 0.3;
  let gr = g.createRadialGradient(ix, iy + ir * 0.45, ir * 0.05, ix, iy, ir);
  gr.addColorStop(0, f.iris2 || '#8a4f2a'); gr.addColorStop(0.5, f.iris || '#44241a'); gr.addColorStop(1, '#1d0f0b');
  g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill();
  g.fillStyle = '#120807'; g.beginPath(); g.arc(ix, iy - ir * 0.03, ir * 0.47, 0, 7); g.fill();
  gr = g.createLinearGradient(0, cy - RY, 0, cy + RY * 0.1); gr.addColorStop(0, 'rgba(45,16,10,.62)'); gr.addColorStop(1, 'rgba(45,16,10,0)');
  g.fillStyle = gr; g.fillRect(cx - rx, cy - RY, 2 * rx, RY * 1.1);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - ir * 0.36, iy - ir * 0.4, ir * 0.3, 0, 7); g.fill();
  g.globalAlpha = 0.85; g.beginPath(); g.arc(ix + ir * 0.42, iy + ir * 0.42, ir * 0.14, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = f.skin;
  if (E.lidLow) { g.beginPath(); g.arc(cx, cy + RY + rx * 3 - E.lidLow * RY * 1.0, rx * 3, 0, 7); g.fill(); }
  if (E.lidTop) { g.fillStyle = shade(f.skin, 0.9); g.beginPath(); g.arc(cx - side * rx * 0.5, cy - RY - rx * 3 + E.lidTop * RY * 1.25, rx * 3, 0, 7); g.fill(); }
  g.restore();
  // lash line follows the upper lid
  g.strokeStyle = f.lash; g.lineWidth = rx * 0.25; g.beginPath();
  if (E.lidTop) { const yy = cy - RY + E.lidTop * RY * 1.05; g.moveTo(cx - rx * 0.98, cy - RY * 0.05 + (side < 0 ? -0.3 : 0.3) * RY * E.lidTop); g.quadraticCurveTo(cx, yy - RY * 0.28, cx + rx * 0.98, cy - RY * 0.05 + (side > 0 ? -0.3 : 0.3) * RY * E.lidTop); }
  else g.ellipse(cx, cy, rx, RY, 0, Math.PI * 1.04, Math.PI * 1.96);
  g.stroke();
  if (f.lashes !== 0) { g.lineWidth = rx * 0.17; g.beginPath(); g.moveTo(cx + side * rx * 0.9, cy - RY * 0.32); g.lineTo(cx + side * rx * 1.28, cy - RY * 0.62); g.stroke(); if (f.lashes === 2) { g.beginPath(); g.moveTo(cx + side * rx * 0.66, cy - RY * 0.72); g.lineTo(cx + side * rx * 0.95, cy - RY * 1.08); g.stroke(); } }
  g.strokeStyle = 'rgba(50,18,10,.35)'; g.lineWidth = rx * 0.09; g.beginPath(); g.ellipse(cx, cy, rx, RY * (1 - (E.lidLow || 0) * 0.5), 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  g.strokeStyle = 'rgba(50,18,10,.22)'; g.lineWidth = rx * 0.11; g.beginPath(); g.ellipse(cx, cy - RY * 0.1, rx * 1.12, RY * 1.22, 0, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
}

function drawMouth(g, f, E) {
  const my = f.mouthY ?? 22, w = f.mouthW ?? 8, line = f.mouthLine || '#4a1614', lw = 1.25;
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = line; g.lineWidth = lw;
  const lip = f.lip;
  const type = E.mouth || 'smile';
  if (type === 'smile') {
    if (lip) { g.fillStyle = lip; g.beginPath(); g.moveTo(-w * 0.8, my + 0.3); g.quadraticCurveTo(0, my + 7.6, w * 0.8, my + 0.3); g.quadraticCurveTo(0, my + 3.2, -w * 0.8, my + 0.3); g.fill(); g.fillStyle = 'rgba(255,220,200,.25)'; g.beginPath(); g.ellipse(0, my + 4.6, w * 0.3, 0.8, 0, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(-w, my - 1.4); g.quadraticCurveTo(0, my + 5.2, w, my - 1.4); g.stroke();
    g.lineWidth = lw * 0.8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (w + 0.4), my - 2.6); g.quadraticCurveTo(s * (w + 1.3), my - 1.4, s * (w + 0.3), my - 0.4); g.stroke(); }
    if (!lip) { g.strokeStyle = 'rgba(255,225,205,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-w * 0.35, my + 5.3); g.quadraticCurveTo(0, my + 6.2, w * 0.35, my + 5.3); g.stroke(); }
  } else if (type === 'grin' || type === 'chew') {
    const d = type === 'chew' ? 5.5 : 9.5, ww = type === 'chew' ? w * 0.8 : w * 1.08;
    const path = () => { g.beginPath(); g.moveTo(-ww, my - 2); g.quadraticCurveTo(0, my + 0.8, ww, my - 2); g.bezierCurveTo(ww * 0.9, my + d * 0.95, ww * 0.45, my + d, 0, my + d); g.bezierCurveTo(-ww * 0.45, my + d, -ww * 0.9, my + d * 0.95, -ww, my - 2); g.closePath(); };
    if (lip) { g.save(); g.fillStyle = lip; g.translate(0, my); g.scale(1.1, 1.22); g.translate(0, -my + 0.2); path(); g.fill(); g.restore(); }
    path(); g.fillStyle = '#5a1719'; g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = '#ee7b83'; g.beginPath(); g.ellipse(0, my + d * 0.98, ww * 0.62, d * 0.42, 0, 0, 7); g.fill();
    g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(-ww, my - 3); g.lineTo(ww, my - 3); g.lineTo(ww, my + 0.2); g.quadraticCurveTo(0, my + 3.4, -ww, my + 0.2); g.fill();
    g.restore(); path(); g.lineWidth = lw * 0.9; g.stroke();
    g.lineWidth = lw * 0.8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (ww + 0.6), my - 3.4); g.quadraticCurveTo(s * (ww + 1.5), my - 2, s * (ww + 0.4), my - 0.8); g.stroke(); }
  } else if (type === 'o') {
    g.fillStyle = '#571618'; g.beginPath(); g.ellipse(0, my + 3.2, 3.5, 4.4, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#ee7b83'; g.beginPath(); g.ellipse(0, my + 5.6, 2.1, 1.5, 0, 0, 7); g.fill();
  } else if (type === 'sad') {
    g.beginPath(); g.moveTo(-w * 0.72, my + 4.6); g.quadraticCurveTo(0, my - 0.6, w * 0.72, my + 4.6); g.stroke();
    g.strokeStyle = 'rgba(60,20,12,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-w * 0.3, my + 6.6); g.quadraticCurveTo(0, my + 5.6, w * 0.3, my + 6.6); g.stroke();
  } else if (type === 'hmm') {
    g.beginPath(); g.moveTo(-1.5, my + 2.4); g.quadraticCurveTo(3, my + 3.6, 6.4, my + 0.6); g.stroke();
    g.lineWidth = lw * 0.8; g.beginPath(); g.moveTo(7.2, my - 0.9); g.quadraticCurveTo(8.3, my + 0.4, 7.3, my + 1.6); g.stroke();
  }
}

export function faceTex(f, E = EXPR.soft) {
  const SZ = Q < 1 ? 256 : 512; // background figures get a quarter-size face
  return canvasTex(SZ, SZ, (g) => {
    g.translate(SZ / 2, SZ / 2); g.scale(SZ / 104, SZ / 104);
    const ex = f.eyeX ?? 17, ey = f.eyeY ?? 4, rx = f.erx ?? 7.2, ry = f.ery ?? 9;
    // soft modelling: warm blush, brow-bone and under-nose shade, forehead light
    const soft = (x, y, R, c0, c1) => { const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); };
    soft(0, -24, 26, 'rgba(255,214,170,.13)', 'rgba(255,214,170,0)');
    for (const s of [-1, 1]) {
      soft(s * (ex + 9), ey + 15, 12.5, f.blush || 'rgba(222,70,60,.46)', 'rgba(222,70,60,0)');
      soft(s * ex, ey - 1, rx * 2.1, 'rgba(60,20,20,.16)', 'rgba(60,20,20,0)');
    }
    soft(0, (f.noseY ?? 12) + 5, 7, 'rgba(60,18,14,.22)', 'rgba(60,18,14,0)');
    if (f.beard) {
      g.fillStyle = f.beard; g.beginPath(); g.moveTo(-50, 2); g.bezierCurveTo(-46, 30, -24, 50, 0, 51); g.bezierCurveTo(24, 50, 46, 30, 50, 2); g.lineTo(53, 60); g.lineTo(-53, 60); g.closePath();
      g.save(); g.clip(); g.fillRect(-60, 0, 120, 60); g.restore();
      g.beginPath(); g.moveTo(-50, 0); g.bezierCurveTo(-40, 18, -26, 33, -12, 36); g.quadraticCurveTo(0, 33.5, 12, 36); g.bezierCurveTo(26, 33, 40, 18, 50, 0); g.lineTo(54, 60); g.lineTo(-54, 60); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-10.5, 20.5); g.quadraticCurveTo(0, 15, 10.5, 20.5); g.quadraticCurveTo(13, 26, 12, 36); g.lineTo(9, 30); g.quadraticCurveTo(0, 17.5, -9, 30); g.lineTo(-12, 36); g.quadraticCurveTo(-13, 26, -10.5, 20.5); g.fill();
    }
    if (f.wrinkles) {
      g.strokeStyle = 'rgba(48,18,12,.34)'; g.lineWidth = 0.75; g.lineCap = 'round';
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(s * 8.5, 14); g.quadraticCurveTo(s * 13.5, 19, s * 12.5, 26); g.stroke();
        for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * (ex + rx + 2.2), ey + k * 1.8); g.lineTo(s * (ex + rx + 5.4), ey + k * 3.6 - 0.6); g.stroke(); }
        g.beginPath(); g.moveTo(s * (ex - 5), ey + ry + 2.6); g.quadraticCurveTo(s * ex, ey + ry + 4.4, s * (ex + 5), ey + ry + 2.4); g.stroke();
      }
      for (const k of [0, 1]) { g.beginPath(); g.moveTo(-13, -19 - k * 5.5); g.quadraticCurveTo(0, -21 - k * 5.5, 13, -19 - k * 5.5); g.stroke(); }
    }
    for (const s of [-1, 1]) drawEye(g, s * ex, ey, rx, ry, E, s, f);
    // brows
    g.strokeStyle = f.brow || '#22130e'; g.lineWidth = f.browW ?? 2.2; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      const sideKey = s < 0 ? 'R' : 'L'; // character's right is viewer's left
      const by = ey - ry - 4.4 + (E.browY || 0) + (E['browY' + sideKey] || 0) + (E.closed ? 1.2 : 0);
      const x0 = s * (ex - rx - 1.2), x1 = s * (ex + rx + 2.4), yi = by + (E.browIn || 0) + (E['browIn' + sideKey] || 0), yo = by + 1.6 + (E.browOut || 0);
      g.beginPath(); g.moveTo(x0, yi); g.quadraticCurveTo((x0 + x1) / 2, Math.min(yi, yo) - 2.6, x1, yo); g.stroke();
    }
    drawMouth(g, f, E);
    if (E.tear) { g.fillStyle = 'rgba(190,230,255,.9)'; g.beginPath(); g.moveTo(-ex - rx * 0.5, ey + ry * 0.75); g.bezierCurveTo(-ex - rx * 0.5 - 2.4, ey + ry + 4, -ex - rx * 0.5 + 2.4, ey + ry + 4, -ex - rx * 0.5, ey + ry * 0.75); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-ex - rx * 0.5 - 0.5, ey + ry + 1.8, 0.5, 0, 7); g.fill(); }
    if (f.mole) { g.fillStyle = 'rgba(40,16,10,.7)'; g.beginPath(); g.arc(13, 18, 0.7, 0, 7); g.fill(); }
  }, { clamp: true, aniso: 8 });
}

// ---------------- hair (equirect texture with an alpha-cut hairline) ----------------
function hairTex(style, o) {
  const W = Q < 1 ? 512 : 1024, H = W / 2;
  return canvasTex(W, H, (g) => {
    const X = (lon) => (0.25 + lon / 360) * W, Y = (lat) => (90 - lat) / 180 * H;
    const r = rng(11);
    g.fillStyle = o.color; g.fillRect(0, 0, W, H);
    // coil texture
    for (let i = 0; i < 5000; i++) { g.strokeStyle = r() < 0.5 ? o.hi : o.lo; g.globalAlpha = 0.35; g.lineWidth = 1.2; const x = r() * W, y = r() * H; g.beginPath(); g.arc(x, y, 1.5 + r() * 2, r() * 6, r() * 6 + 3.5); g.stroke(); }
    g.globalAlpha = 1;
    const each = (fn) => { for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); fn(); g.restore(); } };
    if (style === 'rows') {
      // cornrows gathered to two puffs
      each(() => {
        for (const s of [-1, 1]) {
          const px = X(s * 68), py = Y(60);
          const targets = [];
          for (let k = 0; k < 6; k++) targets.push([s * (2 + k * 11), 46 - k * 1.5]);
          for (let k = 0; k < 4; k++) targets.push([s * (68 + k * 14), 12 - k * 12]);
          for (let k = 0; k < 6; k++) targets.push([s * (118 + k * 12.5), -40]);
          for (const [lon, lat] of targets) {
            g.strokeStyle = o.scalp; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(X(lon), Y(lat)); g.stroke();
          }
          // braid ridges between partings
          for (let k = 0; k < targets.length - 1; k++) {
            const a = targets[k], b = targets[k + 1]; const tx = X((a[0] + b[0]) / 2), ty = Y((a[1] + b[1]) / 2);
            const n = 9; for (let q = 1; q < n; q++) { const t = q / n; const x = px + (tx - px) * t, y = py + (ty - py) * t; g.strokeStyle = q % 2 ? o.hi : o.lo; g.globalAlpha = 0.75; g.lineWidth = 2.2; const ang = Math.atan2(ty - py, tx - px) + Math.PI / 2; const L = 2 + 5.5 * t; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke(); }
            g.globalAlpha = 1;
          }
        }
        g.strokeStyle = o.scalp; g.lineWidth = 3.2; g.beginPath(); g.moveTo(X(0), Y(47)); g.lineTo(X(0), 0); g.moveTo(X(180), 0); g.lineTo(X(180), Y(-40)); g.stroke();
      });
    }
    if (style === 'fade') {
      each(() => { const gr = g.createLinearGradient(0, Y(26), 0, Y(-22)); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, o.skin); g.fillStyle = gr; g.fillRect(X(48), Y(26), X(312) - X(48), Y(-90) - Y(26)); });
      g.fillStyle = o.skin; g.fillRect(0, Y(-22), W, H);
    }
    // cut the face window and the nape
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    const pts = o.line; // right half (lon>0), from forehead centre down to the nape corner
    each(() => {
      g.beginPath(); g.moveTo(X(-pts[pts.length - 1][0]), Y(-60));
      const all = [...pts.map((p) => [-p[0], p[1]]).reverse(), ...pts.slice(pts[0][0] === 0 ? 1 : 0)];
      g.lineTo(X(all[0][0]), Y(all[0][1]));
      for (let i = 1; i < all.length - 1; i++) { const mx = (all[i][0] + all[i + 1][0]) / 2, my = (all[i][1] + all[i + 1][1]) / 2; if (o.sharp) g.lineTo(X(all[i][0]), Y(all[i][1])); else g.quadraticCurveTo(X(all[i][0]), Y(all[i][1]), X(mx), Y(my)); }
      const L = all[all.length - 1]; g.lineTo(X(L[0]), Y(L[1])); g.lineTo(X(L[0]), Y(-60)); g.closePath(); g.fill();
    });
    if (style !== 'fade') g.fillRect(0, Y(o.nape ?? -40), W, H);
    g.globalCompositeOperation = 'source-over';
  }, { clamp: false, aniso: 8 });
}

// ---------------- head ----------------
function sculptGeo(g, K, R) {
  const p = g.attributes.position, v = V3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); const y = v.y, front = Math.max(0, v.z);
    const cheek = Math.exp(-Math.pow((y + 0.4) / 0.34, 2));
    let sx = 1 + K.cheek * cheek * (0.55 + 0.45 * front), sz = K.depth + 0.035 * cheek * front;
    if (y > 0) sx *= 1 - 0.06 * y * y;
    if (y < -0.5) { const t = (-0.5 - y) / 0.5; sx *= 1 - K.jaw * t * t; sz *= 1 - K.jaw * 0.4 * t * t; }
    p.setXYZ(i, v.x * sx * R, v.y * K.tall * R, v.z * sz * R);
  }
  p.needsUpdate = true; return g;
}
// point on the sculpted head at lon/lat degrees (lon + = character's left)
function onHead(K, R, lon, lat, k = 1) {
  const g = new THREE.BufferGeometry(); const a = rad(lon), b = rad(lat);
  g.setAttribute('position', new THREE.Float32BufferAttribute([Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], 3));
  sculptGeo(g, K, R * k); const p = g.attributes.position; return [p.getX(0), p.getY(0), p.getZ(0)];
}

function buildHead(head, S, E) {
  const R = S.R, K = S.K, f = S.face;
  head.add(M(sculptGeo(ball(1, 40, 28), K, R), S.mSkin));
  const dn = Math.round(28 * Math.max(Q, 0.6)); const dg = sculptGeo(new THREE.SphereGeometry(1, dn, dn, Math.PI / 2 - rad(52), rad(104), rad(38), rad(104)), K, R * 1.004);
  const open = faceTex(f, E), shut = (E.closed || Q < 1) ? open : faceTex(f, { ...E, closed: true });
  const fm = mat('#ffffff', { map: open, transparent: true, depthWrite: false, rim: 0.5, offset: 2 });
  const face = M(dg, fm); face.renderOrder = 1; head.add(face);
  head.userData.blink = (b) => { fm.map = b ? shut : open; };
  head.userData.faceMat = fm;
  // ears
  for (const s of [-1, 1]) {
    const p = onHead(K, R, s * 90, -8, 0.97);
    head.add(M(ball(R * 0.2, 12, 10), S.mSkin, p, [0, s * 0.35, s * -0.12], [0.5, 1, 0.72]));
    head.add(M(ball(R * 0.1, 8, 6), S.mSkinDark, [p[0] + s * R * 0.055, p[1] - R * 0.01, p[2] + R * 0.03], null, [0.45, 1, 0.7]));
  }
  // nose: a soft button
  const np = onHead(K, R, 0, -(f.noseY ?? 12), 0.985);
  head.add(M(ball(R * (f.noseR ?? 0.115), 14, 10), S.mSkin, np, null, f.noseS || [1.3, 0.85, 0.8]));
  return face;
}

// ---------------- hands ----------------
function hand(S, side, h = {}) {
  const hs = S.hs, g = G(), sp = h.spread ?? 0.35, curl = h.curl ?? 0.25;
  g.add(M(ball(hs, 12, 10), S.mSkin, [0, -hs * 0.95, 0], null, [0.46, 1.02, 0.88]));
  const zs = [-0.54, -0.18, 0.18, 0.54], ls = [0.6, 0.74, 0.8, 0.7];
  zs.forEach((z, i) => {
    const fg = G([-side * hs * 0.05, -hs * 1.62, z * hs], [-z * sp * 0.9, 0, -side * curl * (1 + (1 - i) * 0.12)]);
    fg.add(M(limb(hs * 0.2, hs * 0.17, hs * ls[i], 8), S.mSkin)); g.add(fg);
  });
  const th = G([-side * hs * 0.1, -hs * 0.62, hs * 0.66], [-0.75 - sp * 0.5, 0, -side * (0.25 + curl * 0.6)]);
  th.add(M(limb(hs * 0.23, hs * 0.19, hs * 0.55, 8), S.mSkin)); g.add(th);
  // paler palm
  g.add(M(ball(hs * 0.86, 10, 8), S.mPalm, [-side * hs * 0.17, -hs * 0.98, 0], null, [0.3, 0.95, 0.8]));
  return g;
}

// ---------------- generic body ----------------
const ARM0 = { abd: 0.16, fwd: 0, el: 0.2, elz: 0, hx: 0, hy: 0, hz: 0 };
const LEG0 = { hip: 0, knee: 0, abd: 0.02 };
export function person(S, pose = {}, E = EXPR.soft) {
  const root = G(); const P = { lean: 0, tilt: 0, twist: 0, lift: 0, head: [0, 0, 0], ...pose };
  const hips = G([0, S.hipY + P.lift, 0]); root.add(hips);
  if (P.hipsRot) hips.rotation.set(...P.hipsRot);
  const upper = G(null, [P.lean, P.twist, P.tilt]); hips.add(upper);
  const sy = S.shY - S.hipY;
  S.torso(upper, hips, S, P);
  upper.add(M(cyl(S.R * 0.3, S.R * 0.34, S.neck + S.R * 0.5, 12), S.mSkin, [0, sy + S.neck * 0.5 + S.R * 0.1, 0]));
  const head = G([0, sy + S.neck + S.R * 0.97, S.R * 0.06], P.head); upper.add(head);
  const face = buildHead(head, S, E); S.hair(head, S);
  const hands = {};
  for (const side of [-1, 1]) {
    const key = side < 0 ? 'aR' : 'aL', a = { ...ARM0, ...(P[key] || {}) };
    const sh = G([side * S.shW, sy - S.arm[2] * 0.7, 0], [-a.fwd, 0, side * a.abd]); upper.add(sh);
    const [ul, ll, r0, r1, r2] = S.arm;
    sh.add(M(limb(r0, r1, ul), S.mArmU || S.mSkin));
    if (S.sleeve) S.sleeve(sh, side, S);
    const el = G([0, -ul, 0], [-a.el, 0, side * a.elz]); sh.add(el);
    el.add(M(limb(r1, r2, ll), S.mArmL || S.mSkin));
    if (S.cuff) S.cuff(el, side, S);
    const hg = G([0, -ll, 0], [a.hx, a.hy, a.hz]); el.add(hg); hg.add(hand(S, side, a.hand)); hands[key] = hg;
  }
  for (const side of [-1, 1]) {
    const l = { ...LEG0, ...(P[side < 0 ? 'lR' : 'lL'] || {}) };
    const hj = G([side * S.hipW, 0, 0], [-l.hip, 0, side * l.abd]); hips.add(hj);
    const [ul, ll, r0, r1, r2] = S.leg;
    hj.add(M(limb(r0, r1, ul), S.mLegU || S.mSkin));
    const kn = G([0, -ul, 0], [l.knee, 0, 0]); hj.add(kn);
    kn.add(M(limb(r1, r2, ll), S.mLegL || S.mSkin));
    const ft = G([0, -ll, 0], [l.foot ?? (-l.knee + l.hip) * 0.6, 0, 0]); kn.add(ft); S.foot(ft, side, S);
  }
  root.userData = { head, face, upper, hips, hands, S, blink: head.userData.blink };
  if (P.yaw) root.rotation.y = P.yaw;
  return root;
}
// merge the posed body into a few meshes; the head stays live (bob, blink)
export function bake(p, o = {}) {
  const out = G(); out.position.copy(p.position); out.rotation.copy(p.rotation); out.scale.copy(p.scale);
  const keepPos = p.position.clone(), keepRot = p.rotation.clone(); p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.updateMatrixWorld(true);
  const head = p.userData.head; const b = new Batch();
  const skip = o.liveHead === false ? [] : [head];
  b.addObject(p, skip); b.build(out);
  if (skip.length) {
    const hw = new THREE.Matrix4().copy(head.matrixWorld); const pivot = G(); hw.decompose(pivot.position, pivot.quaternion, pivot.scale);
    const hb = new Batch(); const inv = new THREE.Matrix4().copy(hw).invert(); hb.stack[0] = inv; const face = p.userData.face;
    hb.addObject(head, [face]); hb.build(pivot);
    face.parent.remove(face); const fw = new THREE.Matrix4().copy(inv).multiply(face.matrixWorld); face.matrix.identity(); face.position.set(0, 0, 0); face.rotation.set(0, 0, 0); fw.decompose(face.position, face.quaternion, face.scale); pivot.add(face);
    pivot.traverse((m) => { if (m.isMesh) { m.castShadow = m !== face && !m.material.alphaTest; m.receiveShadow = m !== face; } });
    out.add(pivot); out.userData.head = pivot; out.userData.head0 = pivot.quaternion.clone();
  }
  out.userData.blink = p.userData.blink; p.position.copy(keepPos); p.rotation.copy(keepRot);
  return out;
}
export function shadows(o) { o.traverse((m) => { if (m.isMesh) { const t = m.material.transparent; m.castShadow = !t && !m.material.alphaTest; m.receiveShadow = !t; } }); return o; }

// ---------------- shared materials ----------------
const skinSet = (hex, S) => {
  S.mSkin = mat(hex, { rim: 1.0 });
  S.mSkinDark = mat(shade(hex, 0.7), { rim: 0.2 });
  S.mPalm = mat(shade(hex, 1.28), { rim: 0.6 });
  S.face.skin = hex; return S;
};
const TX = {};
const tx = (k, fn) => TX[k] || (TX[k] = fn());
const rep = (t, u, v) => { const c = t.clone(); c.repeat.set(u, v); c.needsUpdate = true; return c; };
const hairCols = { color: '#1d1412', hi: '#3b271d', lo: '#0e0908', scalp: '#6a4430' };
const puffTex = () => tx('puff', () => { const t = speckle(4, '#1b1210', ['#3d291e', '#0c0807', '#2a1b15'], 1600, 2.4); t.repeat.set(3, 2); return t; });

let SOLE;
const shoe = (c, sole) => (ft, side, S) => {
  const k = S.fs; sole = sole || SOLE || (SOLE = mat('#f3ead8'));
  ft.add(M(ball(1, 14, 10), c, [0, -k * 0.1, k * 0.55], null, [k * 0.62, k * 0.5, k * 1.12]));
  ft.add(M(rbox(k * 1.08, k * 0.2, k * 2.0, k * 0.09), sole, [0, -k * 0.5, k * 0.52]));
};
const sandal = (strap, sole) => (ft, side, S) => {
  const k = S.fs;
  ft.add(M(ball(1, 14, 10), S.mSkin, [0, -k * 0.12, k * 0.6], null, [k * 0.56, k * 0.4, k * 1.1]));
  ft.add(M(rbox(k * 1.25, k * 0.2, k * 2.4, k * 0.09), sole, [0, -k * 0.5, k * 0.56]));
  ft.add(M(rbox(k * 1.22, k * 0.5, k * 0.36, k * 0.1), strap, [0, -k * 0.16, k * 0.95]));
};

// ---------------- the child ----------------
export function child(pose = {}, expr = 'soft', o = {}) {
  const S = skinSet('#a96e48', {
    R: 0.21, hipY: 0.42, shY: 0.765, shW: 0.107, neck: 0.03, hipW: 0.058, hs: 0.04, fs: 0.062,
    arm: [0.155, 0.14, 0.037, 0.032, 0.028], leg: [0.19, 0.19, 0.052, 0.042, 0.035],
    K: { cheek: 0.075, jaw: 0.2, tall: 1.035, depth: 0.96 },
    face: { eyeX: 17, eyeY: 8, erx: 9.2, ery: 11.6, mouthY: 29, mouthW: 8.5, noseY: 18, noseR: 0.1, brow: '#24140f', browW: 3.1, lash: '#1a0d0a', lashes: 1, blush: 'rgba(226,74,62,.42)' },
  });
  const dressT = tx('gingham', () => gingham('#1f8f86', '#f6f2e4'));
  const dress = cmat('#ffffff', { map: rep(dressT, 14, 6) }), dress2 = cmat('#ffffff', { map: rep(dressT, 6, 3) }), skirtM = cmat('#ffffff', { map: rep(dressT, 20, 5) });
  const white = mat('#fbf5e8'), belt = mat('#16706c'), pack = mat(PAL.coral), packD = mat('#c9463a'), shoeM = mat('#3a2620', { spec: 0.4 }), soleK = mat('#241814'), sock = mat('#fbf5e8');
  const sy = S.shY - S.hipY;
  S.torso = (up, hips, S, P) => {
    up.add(M(cloth([[0.112, 0.1], [0.104, 0.16], [0.108, 0.24], [0.098, 0.3], [0.07, sy + 0.012], [0.05, sy + 0.03]], { sx: 1.1, sz: 0.84, rows: 10 }), dress));
    up.add(M(cyl(0.109, 0.113, 0.03, 24), belt, [0, 0.125, 0], null, [1.1, 1, 0.86]));
    up.add(M(ball(0.014, 8, 6), mat('#f7d679', { spec: 0.6 }), [0, 0.125, 0.1]));
    for (const s of [-1, 1]) up.add(M(ball(1, 12, 8), white, [s * 0.04, sy + 0.012, 0.062], [0.5, s * 0.5, s * 0.18], [0.045, 0.012, 0.032]));
    if (P.sit) {
      const sk = M(cloth([[0.17, -0.2], [0.15, -0.1], [0.13, 0], [0.11, 0.1]], { folds: 7, amp: 0.07, sx: 1.12, sz: 0.8, uRep: 1, rows: 8 }), skirtM, [0, 0.03, 0.02], [-1.15, 0, 0]); hips.add(sk);
    } else {
      hips.add(M(cloth([[0.215, -0.17], [0.19, -0.08], [0.15, 0.02], [0.118, 0.1], [0.108, 0.13]], { folds: 9, amp: 0.085, sx: 1.06, sz: 0.94, uRep: 1, rows: 12, phase: 0.6, lean: P.skirtLean || 0 }), skirtM));
    }
    if (o.pack !== false) {
      up.add(M(rbox(0.2, 0.23, 0.1, 0.045), pack, [0, 0.205, -0.135]));
      up.add(M(rbox(0.13, 0.09, 0.03, 0.014), packD, [0, 0.15, -0.19]));
      for (const s of [-1, 1]) { up.add(M(rbox(0.028, 0.26, 0.012, 0.005), packD, [s * 0.075, 0.24, 0.083], [0.1, 0, s * 0.06])); up.add(M(rbox(0.03, 0.02, 0.2, 0.008), packD, [s * 0.078, sy + 0.012, -0.02], [0.1, 0, 0])); }
    }
  };
  S.sleeve = (sh) => sh.add(M(cloth([[0.06, -0.085], [0.064, -0.045], [0.056, 0.0], [0.04, 0.03], [0.012, 0.04]], { folds: 5, amp: 0.06, rows: 8, seg: 20, uRep: 1 }), dress2));
  S.foot = (ft, side, S) => {
    shoe(shoeM, soleK)(ft, side, S);
    ft.add(M(cyl(S.leg[4] * 1.2, S.leg[4] * 1.12, 0.075, 12), sock, [0, 0.035, 0]));
    ft.add(M(rbox(0.075, 0.014, 0.022, 0.005), shoeM, [0, 0.0, 0.03]));
  };
  S.hair = (head, S) => {
    const R = S.R, K = S.K;
    const ht = hairTex('rows', { ...hairCols, line: [[0, 45], [24, 44], [44, 38], [57, 27], [62, 14], [65, 3], [70, 6], [80, 11], [96, 8], [104, -10], [106, -34]] });
    head.add(M(sculptGeo(ball(1, 40, 28), K, R * 1.022), mat('#ffffff', { map: ht, transparent: true, alphaTest: 0.03, rim: 0.9 })));
    const pm = mat('#ffffff', { map: puffTex(), rim: 1.5 }), bob = [mat(PAL.coral, { spec: 0.7 }), mat('#f7c948', { spec: 0.7 })];
    for (const s of [-1, 1]) {
      const p = onHead(K, R, s * 62, 52, 1.36);
      head.add(M(lump(R * 0.47, 3, 0.085, 6, 2 + s), pm, p, [0, 0, -s * 0.3], [1, 0.95, 1]));
      const b = onHead(K, R, s * 62, 52, 1.0);
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; head.add(M(ball(R * 0.085, 8, 6), bob[i % 2], [b[0] + Math.cos(a) * R * 0.19 * 0.75, b[1] + R * 0.02 + Math.cos(a) * s * R * 0.14, b[2] + Math.sin(a) * R * 0.2])); }
    }
  };
  return person(S, pose, EXPR[expr] || expr);
}

// ---------------- the grandmother ----------------
export function granny(pose = {}, expr = 'soft') {
  const S = skinSet('#94603f', {
    R: 0.2, hipY: 0.7, shY: 1.12, shW: 0.165, neck: 0.012, hipW: 0.085, hs: 0.047, fs: 0.07,
    arm: [0.2, 0.19, 0.05, 0.042, 0.034], leg: [0.33, 0.33, 0.07, 0.055, 0.04],
    K: { cheek: 0.1, jaw: 0.02, tall: 0.98, depth: 0.96 },
    face: { eyeX: 16, eyeY: 2, erx: 6.2, ery: 6.6, mouthY: 23, mouthW: 9, noseY: 11, noseR: 0.14, noseS: [1.45, 0.9, 0.85], brow: '#b9b2ae', browW: 2, lash: '#1c0f0c', lashes: 1, wrinkles: true, lip: '#7c2f2c', blush: 'rgba(190,60,50,.34)', mole: true },
  });
  const ad = tx('adire', () => adire(3));
  const adL = tx('adireL', () => adire(5, '#dbe6f6', '#2c3a8c'));
  const buba = cmat('#ffffff', { map: rep(adL, 5, 2) }), iro = cmat('#ffffff', { map: rep(ad, 5, 3) }), sl = cmat('#ffffff', { map: rep(adL, 2, 1) });
  const geleT = tx('gele', () => stripes(['#b52f6c', '#c23a7c', '#b52f6c', '#c84a86', '#b52f6c', '#f2c14e', '#a0285f', '#bb3574'], 8, true));
  const gele = cmat('#ffffff', { map: rep(geleT, 1, 1.5), rim: 1.1 }), geleV = cmat('#ffffff', { map: tx('geleV', () => stripes(['#b52f6c', '#c23a7c', '#b52f6c', '#c84a86', '#b52f6c', '#f2c14e', '#a0285f', '#bb3574', '#c84a86', '#b52f6c'], 8)), rim: 1.2 }), geleV2 = cmat('#ffe9f2', { map: tx('geleV', () => 0), rim: 1.2 }), geleIn = cmat('#a82c66'), sash = cmat('#ffffff', { map: rep(geleT, 1, 3) });
  const gold = mat('#f2c14e', { spec: 1 }), bead = mat('#e4502f', { spec: 0.7 }), sole = mat('#5a3a2a'), strap = mat('#c9463a');
  const sy = S.shY - S.hipY;
  S.torso = (up, hips, S, P) => {
    up.add(M(cloth([[0.25, -0.04], [0.245, 0.06], [0.232, 0.2], [0.215, 0.32], [0.16, sy], [0.075, sy + 0.035]], { sx: 1.08, sz: 0.86, folds: 4, amp: 0.022, rows: 12, phase: 1 }), buba));
    hips.add(M(cloth([[0.245, -0.63], [0.238, -0.4], [0.25, -0.12], [0.235, 0.06]], { folds: 5, amp: 0.04, sx: 1.04, sz: 0.88, rows: 12, phase: 2.2, from: 1 }), iro));
    hips.add(M(rbox(0.035, 0.6, 0.02, 0.009), iro, [0.09, -0.3, 0.212], [0, 0.3, 0.02]));
    // ipele over the left shoulder
    up.add(M(rbox(0.12, 0.42, 0.022, 0.01), sash, [0.11, sy - 0.2, 0.17], [-0.12, 0.1, 0.05]));
    up.add(M(rbox(0.125, 0.03, 0.3, 0.012), sash, [0.112, sy + 0.01, 0.02], [0, 0, -0.25]));
    up.add(M(rbox(0.12, 0.36, 0.022, 0.01), sash, [0.11, sy - 0.17, -0.15], [0.14, 0, 0.05]));
    // coral beads
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; up.add(M(ball(0.014, 8, 6), bead, [Math.sin(a) * 0.092, sy + 0.022 - Math.cos(a) * 0.022 - (Math.cos(a) > 0 ? 0.02 * Math.cos(a) : 0), Math.cos(a) * 0.085 + 0.01])); }
  };
  S.sleeve = (sh) => sh.add(M(cloth([[0.088, -0.25], [0.084, -0.13], [0.074, -0.02], [0.05, 0.035], [0.015, 0.045]], { folds: 5, amp: 0.07, rows: 9, seg: 20, uRep: 1 }), sl));
  S.foot = sandal(strap, sole);
  S.hair = (head, S) => {
    const R = S.R, K = S.K;
    const ht = hairTex('plain', { color: '#9c9794', hi: '#d9d4cf', lo: '#6f6a68', scalp: '#777', line: [[0, 40], [30, 38], [50, 30], [60, 16], [64, 2], [72, 6], [96, 8], [104, -10], [106, -34]] });
    head.add(M(sculptGeo(ball(1, 32, 20), K, R * 1.018), mat('#ffffff', { map: ht, transparent: true, alphaTest: 0.03 })));
    // gele: tight wrap at the brow, two pleated fans opening behind it, and a side knot
    const g = G([0, R * 0.2, 0], [-0.08, 0, 0.05]); head.add(g);
    g.add(M(ball(1, 24, 16), geleIn, [0, R * 0.22, -R * 0.06], null, [R * 1.07, R * 0.86, R * 1.08]));
    g.add(M(cloth([[R * 1.12, R * 0.5], [R * 1.1, R * 0.22], [R * 1.05, -R * 0.02]], { sx: 1.05, sz: 1.0, rows: 6, uRep: 1, ribs: 2.5, ribAmp: 0.02 }), gele));
    g.add(M(fanGeo(R * 0.3, R * 1.95, -1.32, 1.2, 6.5, R * 0.08, 0.24 / R, 3), geleV, [R * 0.05, R * 0.02, -R * 0.42], [-0.3, 0, 0.08]));
    g.add(M(fanGeo(R * 0.3, R * 1.5, -1.05, 1.25, 5.5, R * 0.07, 0.3 / R, 2.4), geleV2, [-R * 0.08, R * 0.12, R * 0.1], [-0.16, 0, -0.12]));
    g.add(M(ball(R * 0.2, 10, 8), geleIn, [-R * 1.02, R * 0.38, R * 0.5]));
    g.add(M(ball(1, 14, 10), geleIn, [-R * 1.36, R * 0.62, R * 0.4], [0.1, 0.5, 0.9], [R * 0.46, R * 0.26, R * 0.1]));
    // glasses
    const gm = mat('#c8902f', { spec: 1 }), f = S.face;
    for (const s of [-1, 1]) {
      const p = onHead(K, R, s * f.eyeX, -f.eyeY - 1, 1.09);
      head.add(M(new THREE.TorusGeometry(R * 0.235, R * 0.013, 6, 24), gm, p, [0.05, s * 0.26, 0]));
      const e = onHead(K, R, s * 88, 0, 1.02);
      head.add(M(cyl(R * 0.012, R * 0.012, 1, 5), gm, [(p[0] + s * R * 0.235 + e[0]) / 2, p[1], (p[2] + e[2]) / 2 - R * 0.02], [Math.PI / 2 - 0.05, 0, s * -0.18], [1, Math.hypot(e[0] - p[0] - s * R * 0.235, e[2] - p[2]), 1]));
      const ep = onHead(K, R, s * 90, -21, 1.0); head.add(M(ball(R * 0.055, 8, 6), gold, ep));
    }
    const pb = onHead(K, R, 0, -f.eyeY - 1, 1.1); head.add(M(cyl(R * 0.014, R * 0.014, R * 0.2, 5), gm, pb, [0, 0, Math.PI / 2]));
  };
  return person(S, pose, EXPR[expr] || expr);
}

// ---------------- the father ----------------
export function father(pose = {}, expr = 'soft') {
  const S = skinSet('#6e452e', {
    R: 0.195, hipY: 0.9, shY: 1.43, shW: 0.2, neck: 0.02, hipW: 0.09, hs: 0.052, fs: 0.078,
    arm: [0.25, 0.23, 0.062, 0.05, 0.042], leg: [0.42, 0.42, 0.088, 0.07, 0.058],
    K: { cheek: 0.04, jaw: 0.1, tall: 1.06, depth: 0.96 },
    face: { eyeX: 16, eyeY: 2, erx: 6.4, ery: 6.9, mouthY: 25, mouthW: 9.5, noseY: 13, noseR: 0.15, noseS: [1.4, 0.95, 0.9], brow: '#120b09', browW: 3.6, lash: '#150b09', lashes: 0, beard: '#17100e', blush: 'rgba(170,50,40,.25)', mouthLine: '#2c0d0c' },
  });
  const blue = '#2f6f9a';
  const kt = tx('kaftan', () => canvasTex(256, 256, (g) => {
    g.fillStyle = blue; g.fillRect(0, 0, 256, 256);
    const c = '#f4cf6a'; g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 3;
    const x = 64; // front centre is u=0.25
    g.strokeRect(x - 13, -4, 26, 120); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 112); g.stroke();
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x, 12 + i * 18, 3.4, 0, 7); g.fill(); }
    g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x - 13, 10 + i * 22); g.quadraticCurveTo(x - 26, 16 + i * 22, x - 13, 24 + i * 22); g.moveTo(x + 13, 10 + i * 22); g.quadraticCurveTo(x + 26, 16 + i * 22, x + 13, 24 + i * 22); g.stroke(); }
    g.beginPath(); g.moveTo(x - 13, 116); g.lineTo(x, 132); g.lineTo(x + 13, 116); g.stroke();
  }));
  kt.wrapT = THREE.ClampToEdgeWrapping;
  const kaf = cmat('#ffffff', { map: kt }), kafTop = cmat('#ffffff', { map: (() => { const t = kt.clone(); t.offset.set(0, 0.38); t.needsUpdate = true; return t; })() });
  const plain = cmat(blue), plainD = mat(shade(blue, 0.86)), shoeM = mat('#6b3d22', { spec: 0.5 }), sole = mat('#2a1a14'), gold = mat('#f2c14e', { spec: 1 });
  S.mArmU = plain; S.mArmL = plain; S.mLegU = plainD; S.mLegL = plainD;
  S.arm = [0.25, 0.23, 0.07, 0.06, 0.05];
  const sy = S.shY - S.hipY;
  S.torso = (up, hips, S, P) => {
    if (P.sit) {
      up.add(M(cloth([[0.215, -0.06], [0.205, 0.08], [0.225, 0.3], [0.222, 0.43], [0.15, sy + 0.01], [0.078, sy + 0.045]], { sx: 1.1, sz: 0.74, rows: 12, uRep: 1, vRep: 0.62 }), kafTop));
      hips.add(M(cloth([[0.2, -0.36], [0.215, -0.16], [0.215, 0.0]], { sx: 1.12, sz: 0.5, folds: 4, amp: 0.03, rows: 6, uRep: 1 }), plain, [0, 0.02, 0.05], [-1.36, 0, 0]));
    } else {
  up.add(M(cloth([[0.225, -0.34], [0.215, -0.15], [0.205, 0.08], [0.225, 0.3], [0.222, 0.43], [0.15, sy + 0.01], [0.078, sy + 0.045]], { sx: 1.1, sz: 0.74, folds: 5, amp: 0.03, rows: 14, phase: 0.3, uRep: 1, from: 0.6 }), kaf));
    }
    up.add(M(cyl(0.082, 0.086, 0.035, 16), plainD, [0, sy + 0.05, 0]));
  };
  S.cuff = (el, side, S) => { el.add(M(cyl(0.054, 0.056, 0.03, 12), plainD, [0, -0.225, 0])); if (side > 0) el.add(M(cyl(0.05, 0.05, 0.026, 12), gold, [0, -0.243, 0])); };
  S.foot = (ft, side, S) => { shoe(shoeM, sole)(ft, side, S); ft.add(M(cyl(0.066, 0.07, 0.05, 12), plainD, [0, 0.03, 0])); };
  S.hair = (head, S) => {
    const R = S.R, K = S.K;
    const ht = hairTex('fade', { color: '#16100e', hi: '#33241c', lo: '#0a0706', scalp: '#333', skin: S.face.skin, sharp: true, line: [[0, 35], [40, 35], [47, 32], [50, 20], [58, 10], [61, -30], [61, -60]] });
    head.add(M(sculptGeo(ball(1, 40, 28), K, R * 1.016), mat('#ffffff', { map: ht, transparent: true, alphaTest: 0.03, rim: 0.8 })));
    // a little height on top
    head.add(M(sculptGeo(ball(1, 28, 14), K, 1), mat('#ffffff', { map: puffTex(), rim: 0.9 }), [0, R * 0.52, -R * 0.1], [-0.16, 0, 0], [R * 0.82, R * 0.52, R * 0.86]));
  };
  return person(S, pose, EXPR[expr] || expr);
}

// ---------------- the market woman ----------------
export function marketWoman(pose = {}, expr = 'happy', o = {}) {
  const S = skinSet('#9b603c', {
    R: 0.2, hipY: 0.76, shY: 1.22, shW: 0.185, neck: 0.012, hipW: 0.095, hs: 0.05, fs: 0.074,
    arm: [0.22, 0.2, 0.06, 0.048, 0.038], leg: [0.36, 0.36, 0.08, 0.06, 0.045],
    K: { cheek: 0.12, jaw: 0.0, tall: 0.98, depth: 0.96 },
    face: { eyeX: 16, eyeY: 1, erx: 6, ery: 6.8, mouthY: 22.5, mouthW: 9.5, noseY: 10.5, noseR: 0.145, noseS: [1.45, 0.9, 0.85], brow: '#1a0f0c', browW: 2, lash: '#150b09', lashes: 2, lip: '#8e2d33', blush: 'rgba(205,62,52,.4)' },
  });
  const an = tx('ankaraA', () => ankara(7, ['#f3b62a', '#d8402f', '#1f6f58', '#fff1cf', '#2a2230']));
  const an2 = tx('ankaraB', () => ankara(12, ['#c23a7c', '#f7c948', '#28357f', '#fbe9d2', '#2a2230']));
  const blouse = cmat('#ffffff', { map: rep(an, 4, 2) }), wrapM = cmat('#ffffff', { map: rep(an, 4, 3) }), sl = cmat('#ffffff', { map: rep(an, 2, 1) });
  const scarf = cmat('#ffffff', { map: rep(an2, 3, 2), rim: 0.9 }), apron = cmat('#2f9c94'), apronD = mat('#1f7f7a'), gold = mat('#f2c14e', { spec: 1 }), sole = mat('#3a2a2a'), strap = mat('#28357f');
  const sy = S.shY - S.hipY;
  S.torso = (up, hips, S, P) => {
    up.add(M(cloth([[0.31, -0.07], [0.275, 0.0], [0.25, 0.08], [0.245, 0.2], [0.235, 0.34], [0.17, sy], [0.08, sy + 0.035]], { sx: 1.08, sz: 0.88, folds: 9, amp: 0.07, from: 0.3, rows: 14 }), blouse));
    hips.add(M(cloth([[0.26, -0.68], [0.25, -0.42], [0.268, -0.12], [0.25, 0.06]], { folds: 5, amp: 0.035, sx: 1.05, sz: 0.9, rows: 12, phase: 1.2, from: 1 }), wrapM));
    hips.add(M(rbox(0.04, 0.64, 0.02, 0.009), wrapM, [-0.1, -0.33, 0.228], [0, -0.3, 0]));
    // half apron
    hips.add(M(cloth([[0.275, -0.36], [0.272, -0.2], [0.27, -0.03]], { sx: 1.07, sz: 0.93, rows: 6, seg: 40, arc: [0.09, 0.41] }), apron));
    hips.add(M(rbox(0.15, 0.1, 0.02, 0.01), apronD, [0, -0.2, 0.262]));
    hips.add(M(cyl(0.262, 0.262, 0.035, 28), apronD, [0, -0.03, 0], null, [1.07, 1, 0.92]));
  };
  S.sleeve = (sh) => sh.add(M(cloth([[0.095, -0.14], [0.1, -0.07], [0.085, 0.0], [0.055, 0.04], [0.015, 0.05]], { folds: 6, amp: 0.08, rows: 9, seg: 20, uRep: 1 }), sl));
  S.foot = sandal(strap, sole);
  S.hair = (head, S) => {
    const R = S.R, K = S.K;
    const ht = hairTex('plain', { ...hairCols, line: [[0, 38], [30, 37], [50, 30], [60, 16], [64, 2], [72, 6], [96, 8], [104, -10], [106, -34]] });
    head.add(M(sculptGeo(ball(1, 32, 20), K, R * 1.018), mat('#ffffff', { map: ht, transparent: true, alphaTest: 0.03 })));
    const g = G([0, R * 0.1, -R * 0.03], [-0.3, 0, 0]); head.add(g);
    g.add(M(ball(1, 28, 18), scarf, [0, R * 0.3, -R * 0.02], null, [R * 1.1, R * 0.9, R * 1.1]));
    g.add(M(cloth([[R * 1.13, R * 0.5], [R * 1.1, R * 0.25], [R * 1.06, R * 0.02]], { sx: 1.04, sz: 1.02, folds: 9, amp: 0.02, rows: 5, from: 1 }), scarf));
    if (!o.tray) {
      // knot with two ends at the front
      g.add(M(ball(R * 0.17, 10, 8), scarf, [R * 0.1, R * 0.78, R * 0.86]));
      g.add(M(ball(1, 12, 8), scarf, [R * 0.42, R * 0.95, R * 0.8], [0.2, 0.3, -0.7], [R * 0.34, R * 0.1, R * 0.2]));
      g.add(M(ball(1, 12, 8), scarf, [-R * 0.18, R * 1.0, R * 0.82], [0.2, -0.3, 0.9], [R * 0.3, R * 0.1, R * 0.18]));
    }
    for (const s of [-1, 1]) { const ep = onHead(K, R, s * 90, -26, 1.02); head.add(M(new THREE.TorusGeometry(R * 0.13, R * 0.022, 6, 16), gold, [ep[0], ep[1] - R * 0.08, ep[2]], [0, Math.PI / 2 - s * 0.4, 0])); }
    if (o.tray) {
      const t = G([0, R * 1.13, -R * 0.1]); head.add(t);
      t.add(M(new THREE.TorusGeometry(R * 0.42, R * 0.13, 8, 18), scarf, [0, 0, 0], [Math.PI / 2, 0, 0]));
      const tm = mat('#d8dde6', { spec: 0.8 }), tin = mat('#aab2c0');
      t.add(M(cyl(R * 1.75, R * 1.4, R * 0.24, 28), tm, [0, R * 0.22, 0]));
      t.add(M(cyl(R * 1.62, R * 1.62, R * 0.02, 28), tin, [0, R * 0.335, 0]));
      const r = rng(5), tom = [mat('#e23c2c', { spec: 0.6, rim: 0.9 }), mat('#ef5a2e', { spec: 0.6, rim: 0.9 }), mat('#d32f2a', { spec: 0.6, rim: 0.9 })], leafM = mat(PAL.leaf);
      const place = (x, z, y) => { t.add(M(ball(R * 0.3, 12, 9), tom[(r() * 3) | 0], [x, y, z], null, [1, 0.86, 1])); t.add(M(ball(R * 0.07, 6, 4), leafM, [x, y + R * 0.25, z], null, [1.5, 0.5, 1.5])); };
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; place(Math.cos(a) * R * 1.22, Math.sin(a) * R * 1.22, R * 0.55); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.4; place(Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, R * 0.78); }
      for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; place(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, R * 1.08); }
      place(0, 0, R * 1.42);
    }
  };
  return person(S, pose, EXPR[expr] || expr);
}

'use strict';
/* Street world. Units: buildings stand on y=0, up is negative. Far pavement 0..18, road 22..132, near pavement below.
   Sun: low, behind the viewer's left shoulder. Lit planes go warm, shadows go violet. */
const C = {
  skyTop: '#3d6c9c', skyMid: '#86a9bd', skyLow: '#f4c69a', skyHor: '#ffdcae',
  cream: '#f3d9a6', cream2: '#e6c086', salmon: '#eaa482', salmon2: '#d98a70', mint: '#a9cdb4', teal: '#2f8f8c', blue: '#5f8fc0',
  zinc: '#b9836a', zinc2: '#8f5b4a', road: '#a8929a', road2: '#8b7890', pave: '#d9b89a', pave2: '#c19c88',
  shadow: '#6f5fa8', deep: '#3a2f63', glow: '#ffcf7a',
};
function rect(x, y, w, h) { const p = new Path2D(); p.moveTo(x, y); p.lineTo(x, y + h); p.lineTo(x + w, y + h); p.lineTo(x + w, y); p.closePath(); return p; }
function mult(g, path, col, a) { fl(g, path, col || C.shadow, { op: 'multiply', a: a == null ? 0.6 : a }); }
function scr(g, path, col, a) { fl(g, path, col || C.glow, { op: 'screen', a: a == null ? 0.5 : a }); }

function sky(g, V) {
  g.fillStyle = lg(g, 0, V.top, 0, -150, '#2f66a3', [0.4, '#6fa3c4'], [0.72, '#f6c9a0'], '#ffd9a0');
  g.fillRect(V.x0, V.top, V.x1 - V.x0, -V.top + 40);
  // warm bloom low on the left, where the light comes from
  fl(g, rect(V.x0, V.top, V.x1 - V.x0, -V.top), rg(g, V.x0 + (V.x1 - V.x0) * 0.12, -150, 0, (V.x1 - V.x0) * 0.75, '#fff0c4cc', [0.45, '#ffcf9a55'], '#ffcf9a00'), { op: 'screen' });
  const cloud = (x, y, k, seed) => at(g, x, y, 0, k, g => {
    const r = rng(seed), parts = [];
    for (let i = 0; i < 6; i++) parts.push(ell(-58 + i * 23 + r() * 8, -4 - Math.sin((i + 0.5) / 6 * Math.PI) * 15 - r() * 5, 20 + r() * 9, 13 + r() * 6));
    parts.push(rr(-84, -8, 168, 15, 7.5));
    form(g, join.apply(null, parts), lg(g, 0, -34, 0, 8, '#fff6e2', '#f9cfae'), { sd: 9, sb: 13, shade: '#b99ac4', sa: 0.75, rd: 4, rb: 6, rim: '#fff8e0', box: [-96, -46, 192, 60] });
  });
  const span = V.x1 - V.x0, h = -V.top;
  if (V.port) { cloud(V.x0 + span * 0.36, V.top + h * 0.13, 1.25, 3); cloud(V.x0 + span * 0.1, V.top + h * 0.3, 0.7, 8); cloud(V.x0 + span * 0.5, V.top + h * 0.38, 0.5, 12); }
  else { cloud(V.x0 + span * 0.36, V.top + 34, 0.9, 3); cloud(V.x0 + span * 0.93, V.top + 26, 0.7, 5); cloud(V.x0 + span * 0.06, V.top + 22, 0.6, 12); }
}
function palm(g, x, y, k, seed, col) {
  at(g, x, y, 0, k, g => {
    const r = rng(seed);
    form(g, tube([[0, 0], [6, -70], [-3, -150]], 11, 7), col ? col : lg(g, -6, 0, 6, 0, '#b08a68', '#7b5a48'), { sd: 3, sb: 4, in: g => { for (let y = -6; y > -150; y -= 7) ln(g, `M -12,${y} q 14,4 28,-1`, '#5e4238', 0.8, { a: 0.4 }); } });
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.42 + (r() - 0.5) * 0.15, L = 62 + r() * 16, ex = -3 + Math.cos(a) * L, ey = -150 + Math.sin(a) * L * 0.75 + 22;
      const mx = -3 + Math.cos(a) * L * 0.55, my = -150 + Math.sin(a) * L * 0.8 - 12;
      const c = col || (i % 2 ? '#4f8a4a' : '#3b7447');
      fl(g, tube([[-3, -150], [mx, my], [ex, ey]], 3.2, 0.8), c);
      for (let t = 0.15; t < 1; t += 0.07) {
        const u = 1 - t, cx = 2 * mx - (-3 + ex) / 2, cy = 2 * my - (-150 + ey) / 2;
        const px = u * u * -3 + 2 * u * t * cx + t * t * ex, py = u * u * -150 + 2 * u * t * cy + t * t * ey;
        const l = 15 * Math.sin(t * Math.PI) + 5;
        ln(g, `M ${px},${py} l ${-l * 0.25 * Math.sign(Math.cos(a) || 1)},${l}`, c, 1.9, { a: 0.95 });
      }
    }
    if (!col) for (let i = 0; i < 4; i++) form(g, ell(-5 + i * 3.4, -146 + (i % 2) * 4, 3.6), '#8a5a2c', { sd: 1, sb: 2 });
  });
}
function tree(g, x, y, k, seed) {
  at(g, x, y, 0, k, g => {
    const r = rng(seed);
    form(g, tube([[0, 0], [-4, -40], [3, -80]], 15, 9), lg(g, -8, 0, 8, 0, '#8d6a52', '#62463d'), { sd: 4, sb: 5 });
    fl(g, tube([[1, -50], [22, -78]], 6, 4), '#6e5044'); fl(g, tube([[0, -56], [-24, -84]], 6, 4), '#6e5044');
    const blobs = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + r() * 0.3, d = 30 + r() * 14; blobs.push([Math.cos(a) * d * 1.3, -112 + Math.sin(a) * d * 0.7, 20 + r() * 10]); }
    blobs.push([0, -112, 40]); blobs.push([-20, -120, 30]); blobs.push([22, -106, 30]);
    form(g, join.apply(null, blobs.map(b => ell(b[0], b[1], b[2], b[2] * 0.86))), lg(g, -60, -160, 50, -70, '#8dbb52', '#3f7d4a'), {
      sd: 14, sb: 20, shade: '#4b5a9a', rd: 4, rb: 6, rim: '#ffe08a', box: [-95, -170, 190, 120], in: g => {
        for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 40, bx = Math.cos(a) * d * 1.2, by = -112 + Math.sin(a) * d * 0.6, br = 16 + r() * 10; fl(g, ell(bx + br * 0.3, by + br * 0.35, br, br * 0.8), rg(g, bx + br * 0.3, by + br * 0.35, 0, br, '#2f5f5a', '#2f5f5a00'), { op: 'multiply', a: 0.5 }); fl(g, ell(bx - br * 0.2, by - br * 0.25, br * 0.8, br * 0.6), rg(g, bx - br * 0.2, by - br * 0.25, 0, br * 0.8, '#d9e67a', '#d9e67a00'), { op: 'screen', a: 0.4 }); }
        for (let i = 0; i < 11; i++) { const a = r() * TAU, d = 8 + r() * 40, bx = Math.cos(a) * d * 1.25 - 6, by = -116 + Math.sin(a) * d * 0.62, br = 13 + r() * 9; form(g, ell(bx, by, br, br * 0.74), lg(g, bx - br, by - br, bx + br, by + br, '#9cc75a', '#5a9a4e'), { sd: 5, sb: 7, sa: 0.55, shade: '#3f5f8a', rd: 2.4, rb: 3.4, rim: '#fff0a0' }); }
        for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 62, lx = Math.cos(a) * d * 1.2, ly = -112 + Math.sin(a) * d * 0.62; fl(g, ell(lx, ly, 3.4, 1.5, r() * 3), r() > 0.5 ? '#c5e27a' : '#2f6a48', { a: 0.55 }); }
      }
    });
    for (let i = 0; i < 5; i++) { const a = r() * TAU, d = r() * 44; form(g, ell(Math.cos(a) * d * 1.2, -106 + Math.sin(a) * d * 0.7, 3.4, 4.4, 0.4), '#f2a23a', { sd: 1.2, sb: 2 }); }
  });
}
function skyline(g, V) {
  const layer = (seed, col, col2, hMin, hMax, a) => {
    const r = rng(seed); let x = V.x0 - 30;
    while (x < V.x1 + 30) {
      const w = 34 + r() * 50, h = hMin + r() * (hMax - hMin);
      g.fillStyle = lg(g, 0, -h, 0, -80, col, col2); g.fillRect(x, -h, w, h);
      fl(g, rect(x, -h, w * 0.28, h), '#fff0c8', { op: 'screen', a: 0.16 });
      g.fillStyle = '#fff3d0'; g.globalAlpha = a;
      for (let wy = -h + 9; wy < -110; wy += 13) for (let wx = x + 6; wx < x + w - 7; wx += 10) if (r() > 0.3) g.fillRect(wx, wy, 5, 6);
      g.globalAlpha = 1;
      if (r() > 0.55) { fl(g, rr(x + w * 0.3, -h - 12, 13, 12, 3), col); fl(g, rect(x + w * 0.3 + 2, -h - 3, 1.4, 4), col); }
      if (r() > 0.75) { ln(g, `M ${x + w * 0.7},${-h} l 0,-26 M ${x + w * 0.7 - 5},${-h - 18} l 10,0 M ${x + w * 0.7 - 3},${-h - 11} l 6,0`, col, 1.3); }
      x += w + r() * 26 - 8;
    }
  };
  layer(31, '#eec4a8', '#f6d2ae', 250, 420, 0.1);
  // telecom mast
  const mx = V.x0 + (V.x1 - V.x0) * (V.port ? 0.56 : 0.3);
  if (!V.port) {
  ln(g, `M ${mx - 9},-200 L ${mx},-470 L ${mx + 9},-200`, '#d9a694', 1.6);
  for (let y = -220; y > -460; y -= 22) { const w = 9 * (y + 470) / 270; ln(g, `M ${mx - w},${y} L ${mx + w},${y - 11} M ${mx + w},${y} L ${mx - w},${y - 11}`, '#d9a694', 0.9); }
  fl(g, ell(mx, -472, 2.4), '#ff6a4a');
  }
    layer(57, '#d3a394', '#ecc0a2', 180, 330, 0.16);
}

/* ---------- building parts ---------- */
function stains(g, x, y, w, h, seed, o) {
  o = o || {}; const r = rng(seed);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < (o.n || w / 14); i++) {
    const sx = x + r() * w, sw = 2 + r() * 9, sl = h * (0.15 + r() * 0.5);
    fl(g, rect(sx, y, sw, sl), lg(g, 0, y, 0, y + sl, '#8f7682', '#8f768200'), { op: 'multiply', a: 0.16 + r() * 0.2 });
  }
  for (let i = 0; i < 4; i++) { const px = x + r() * w, py = y + r() * h; fl(g, rr(px, py, 18 + r() * 30, 10 + r() * 18, 5), r() > 0.5 ? '#fff4d6' : '#b08f8a', { op: 'soft-light', a: 0.25 }); }
  if (!o.noBase) fl(g, rect(x, y + h - 34, w, 34), lg(g, 0, y + h - 34, 0, y + h, '#a8603c00', '#a8603c'), { op: 'multiply', a: 0.42 });
  g.restore();
}
function wall(g, x, y, w, h, c1, c2, seed, o) {
  form(g, rect(x, y, w, h), lg(g, x, y, x + w * 0.6, y + h, c1, c2), { sd: 10, sb: 26, sa: 0.45, rim: 0, in: g => stains(g, x, y, w, h, seed, o) });
}
function louvre(g, x, y, w, h, o) {
  o = o || {};
  fl(g, rect(x - 3, y - 3, w + 6, h + 6), o.frame || '#fff3d6');
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = o.lit ? lg(g, 0, y, 0, y + h, '#ffdf96', '#f6a24a') : '#3b4664'; g.fillRect(x, y, w, h);
  if (o.curtain) { fl(g, rect(x, y, w, h), o.curtain, { a: o.lit ? 0.55 : 0.8 }); for (let cx = x + 3; cx < x + w; cx += 7) fl(g, rect(cx, y, 2.4, h), '#00000022'); }
  const n = Math.round(h / 7);
  for (let i = 0; i < n; i++) { const sy = y + i * h / n; fl(g, rect(x, sy + 1, w, h / n - 2.2), lg(g, x, sy, x + w, sy + h / n, '#d6ecf2', [0.5, '#8fb5cf'], '#6f8fb5'), { a: o.lit ? 0.3 : 0.62 }); }
  mult(g, rect(x, y, w, 5), C.deep, 0.55); mult(g, rect(x, y, 4, h), C.deep, 0.4);
  ln(g, `M ${x + w / 2},${y} l 0,${h}`, o.frame || '#fff3d6', 2.4);
  g.globalAlpha = 0.5; for (let bx = x + 5; bx < x + w; bx += 6) ln(g, `M ${bx},${y} l 0,${h}`, '#2c2a3c', 0.6);
  g.restore();
  fl(g, rect(x - 5, y + h + 2, w + 10, 4), '#fff6dc');
  mult(g, P(`M ${x - 5},${y + h + 6} l ${w + 10},0 l 5,7 l ${-w - 10},0 Z`), C.shadow, 0.4);
}
function door(g, x, w, h, col, o) {
  o = o || {};
  fl(g, rect(x - 3, -h - 3, w + 6, h + 3), '#fff0cf');
  form(g, rect(x, -h, w, h), col, { sd: 3, sb: 5, in: g => { ln(g, rr(x + 4, -h + 5, w - 8, h * 0.42, 1), '#00000033', 1.2); ln(g, rr(x + 4, -h * 0.5 + 3, w - 8, h * 0.42, 1), '#00000033', 1.2); mult(g, rect(x, -h, w, 7), C.deep, 0.45); } });
  fl(g, ell(x + w - 6, -h * 0.5, 1.8), '#f0c765');
}
function ac(g, x, y) {
  form(g, rr(x, y, 30, 20, 2), lg(g, x, y, x + 30, y + 20, '#f4efe4', '#cfc6c0'), { sd: 3, sb: 4 });
  for (let i = 0; i < 4; i++) ln(g, `M ${x + 4},${y + 5 + i * 3.4} l 14,0`, '#9a93a0', 1);
  ln(g, ell(x + 23.5, y + 10, 4), '#9a93a0', 1);
  mult(g, P(`M ${x},${y + 20} l 30,0 l 6,8 l -30,0 Z`), C.shadow, 0.4);
  fl(g, rect(x + 12, y + 20, 3, 46), lg(g, 0, y + 20, 0, y + 66, '#7f6f8f', '#7f6f8f00'), { op: 'multiply', a: 0.5 });
}
function dish(g, x, y, k, flip) {
  at(g, x, y, 0, k, g => {
    g.scale(flip ? -1 : 1, 1);
    ln(g, 'M 0,0 L 0,-14', '#77707f', 2.4);
    form(g, ell(0, -22, 15, 12, -0.5), lg(g, -12, -30, 12, -12, '#f4efe9', '#bdb3bd'), { sd: 3, sb: 5 });
    ln(g, 'M -2,-21 L -15,-33', '#77707f', 1.4); fl(g, ell(-15, -33, 2), '#55505f');
  });
}
function tank(g, x, y, k, col) {
  at(g, x, y, 0, k, g => {
    for (const lx of [-17, 17]) ln(g, `M ${lx},0 l 0,-26`, '#5e5568', 2.6);
    ln(g, 'M -17,-4 L 17,-22 M 17,-4 L -17,-22', '#5e5568', 1.4); fl(g, rect(-22, -29, 44, 4), '#5e5568');
    form(g, P('M -20,-29 L -20,-66 C -20,-74 -8,-78 0,-78 C 8,-78 20,-74 20,-66 L 20,-29 Z'), lg(g, -20, 0, 20, 0, col || '#4a5873', '#2b3350'), { sd: 6, sb: 8, rd: 2.4, rb: 3, in: g => { for (let ry = -62; ry < -30; ry += 8) ln(g, `M -20,${ry} Q 0,${ry + 3} 20,${ry}`, '#00000040', 1.1); } });
    fl(g, rr(-5, -82, 10, 5, 2), '#2b3350'); ln(g, 'M 20,-36 L 27,-36 L 27,0', '#8b8794', 1.6);
  });
}
function zincRoof(g, x, y, w, h, seed) {
  const r = rng(seed);
  form(g, P(`M ${x - 8},${y + h} L ${x + 2},${y} L ${x + w - 2},${y} L ${x + w + 8},${y + h} Z`), lg(g, 0, y, 0, y + h, '#c9917a', '#9b6453'), {
    sd: 3, sb: 6, in: g => {
      for (let rx = x - 8; rx < x + w + 8; rx += 5) ln(g, `M ${rx},${y} l 0,${h}`, '#6b3f3a', 0.8, { a: 0.4 });
      for (let i = 0; i < w / 22; i++) fl(g, rect(x + r() * w, y, 5 + r() * 14, h), r() > 0.5 ? '#7d4530' : '#d9b09a', { a: 0.35 });
    }
  });
  mult(g, P(`M ${x - 8},${y + h} L ${x + w + 8},${y + h} L ${x + w + 14},${y + h + 12} L ${x - 2},${y + h + 12} Z`), C.shadow, 0.5);
}
function breeze(g, x, y, w, h, col, cell) {
  cell = cell || 11;
  const nx = Math.max(1, Math.round(w / cell)), ny = Math.max(1, Math.round(h / cell)), cw = w / nx, ch = h / ny;
  form(g, rect(x, y, w, h), col, { sd: 2, sb: 4, sa: 0.5, rim: 0 });
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const cx = x + (i + 0.5) * cw, cy = y + (j + 0.5) * ch, q = Math.min(cw, ch) * 0.34;
    fl(g, P(`M ${cx},${cy - q} L ${cx + q},${cy} L ${cx},${cy + q} L ${cx - q},${cy} Z`), '#3c3358', { a: 0.72 });
    fl(g, P(`M ${cx},${cy - q} L ${cx + q},${cy} L ${cx + q - 1.2},${cy} L ${cx},${cy - q + 1.4} L ${cx - q + 1.2},${cy} L ${cx - q},${cy} Z`), '#1f1a38', { a: 0.6 });
  }
}
function railing(g, x, y, w, h, col) {
  for (let bx = x + 3; bx < x + w - 1; bx += 6.5) ln(g, `M ${bx},${y} l 0,${h}`, col, 1.5);
  for (let bx = x + 3 + 13; bx < x + w - 8; bx += 26) ln(g, ell(bx + 3.2, y + h * 0.5, 5, 7), col, 1.3);
  ln(g, `M ${x},${y} l ${w},0`, col, 3.2); ln(g, `M ${x},${y - 1.2} l ${w},0`, '#fff', 0.8, { a: 0.4 }); ln(g, `M ${x},${y + h} l ${w},0`, col, 2);
}
function balconySlab(g, x, y, w) {
  mult(g, P(`M ${x - 2},${y + 6} l ${w + 4},0 l 12,20 l ${-w - 4},0 Z`), C.shadow, 0.48);
  form(g, rect(x - 4, y, w + 8, 7), lg(g, 0, y, 0, y + 7, '#fff3d8', '#d9c0a8'), { sd: 2, sb: 3, rim: 0 });
}
function plant(g, x, y, k, seed, potCol) {
  at(g, x, y, 0, k, g => {
    const r = rng(seed);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.3 + (r() - 0.5) * 0.2, L = 20 + r() * 14; form(g, tube([[0, -12], [Math.cos(a) * L * 0.5, -14 + Math.sin(a) * L * 0.6], [Math.cos(a) * L * 1.05, -12 + Math.sin(a) * L * 0.8 + 8]], 6.5, 1), i % 2 ? '#4f9a55' : '#2f7a4c', { sd: 1.5, sb: 2.5 }); }
    form(g, P('M -9,-14 L 9,-14 L 7,0 L -7,0 Z'), potCol || '#c5613d', { sd: 3, sb: 4 }); fl(g, rr(-10.5, -16.5, 21, 4.5, 2), potCol || '#d9764c');
  });
}
/* ---------- the tailor's block ---------- */
function tailorBlock(g, x) {
  const W = 232, G = 135, U = 118;
  wall(g, x, -G - U, W, G + U, '#f7dfae', '#e9c088', 4);
  fl(g, rect(x, -G - 4, W, 8), '#fff2d2'); mult(g, rect(x, -G + 4, W, 5), C.shadow, 0.3);
  // painted dado
  fl(g, rect(x, -30, W, 30), '#3f8f8c', { a: 0.9 }); stains(g, x, -30, W, 30, 9, { n: 8 }); fl(g, rect(x, -31.5, W, 2), '#fff2d2');
  // shop opening
  const ox = x + 34, ow = 122, oh = 96;
  fl(g, rect(ox - 4, -oh - 4, ow + 8, oh + 4), '#fff0cf');
  g.save(); g.beginPath(); g.rect(ox, -oh, ow, oh); g.clip();
  g.fillStyle = lg(g, 0, -oh, 0, 0, '#5b3550', '#8a4f4a'); g.fillRect(ox, -oh, ow, oh);
  fl(g, rect(ox, -oh, ow, oh), rg(g, ox + ow * 0.56, -oh + 20, 2, 86, '#ffe7a8', [0.3, '#ffb85e99'], '#ffb85e00'), { op: 'screen' });
  // shelves of cloth bolts
  const bolt = ['#c2305a', '#f0902c', '#1e6f8f', '#ffd23f', '#3f9a6a', '#7a4fa3', '#e9603f', '#2a7aa6', '#f6c14b', '#b23a48'];
  for (let sy = 0; sy < 3; sy++) { const yy = -oh + 34 + sy * 17; fl(g, rect(ox + 4, yy, 58, 2.2), '#3a2030'); for (let i = 0; i < 9; i++) form(g, rr(ox + 6 + i * 6, yy - 13, 5.2, 13, 1.6), bolt[(i * 3 + sy * 4) % bolt.length], { sd: 1, sb: 2, rim: 0 }); }
  // tailor at the machine
  at(g, ox + 86, -2, 0, 0.26, g => {
    Lgt.sa = 0.6;
    form(g, P('M -34,-210 C -44,-150 -40,-100 -36,-60 L 36,-60 C 40,-100 44,-150 34,-210 Z'), '#e8f0ea', { sd: 9, sb: 14 });
    at(g, 0, -252, 0.08, 1, g => { headBase(g, SKIN.gran, FACE_DAD); face(g, SKIN.gran, FACE_DAD, { mouth: 'smile', look: [-0.4, 0.8], open: 0.8 }); form(g, P('M -35.6,2 C -39,-24 -24,-43 0,-43 C 24,-43 39,-24 35.6,2 L 33,-14 Q 0,-30 -33,-14 Z'), HAIR, { sd: 3, sb: 5 }); });
    ln(g, 'M -28,-246 Q -40,-240 -30,-232 Q 0,-224 30,-232', '#f2c14e', 3);
    Lgt.sa = 0.85;
  });
  form(g, rr(ox + 60, -52, 58, 6, 2), '#9a6238', { sd: 2, sb: 3 }); fl(g, rect(ox + 64, -46, 4, 46), '#6e4326'); fl(g, rect(ox + 110, -46, 4, 46), '#6e4326');
  form(g, P(`M ${ox + 66},-52 l 0,-9 q 0,-5 5,-5 l 20,0 q 4,0 4,4 l 0,3 l -16,0 l 0,7 Z`), '#22252e', { sd: 1.5, sb: 2 }); fl(g, ell(ox + 68, -62, 3.6), '#c9ccd6'); fl(g, rect(ox + 92, -59, 1.4, 7), '#c9ccd6');
  fl(g, P(`M ${ox + 74},-52 l 34,0 l 6,22 q -20,8 -40,0 Z`), '#f0902c'); mult(g, P(`M ${ox + 90},-52 l 18,0 l 6,22 q -9,4 -18,4 Z`), C.shadow, 0.4);
  // hanging clothes in the doorway
  ln(g, `M ${ox},${-oh + 9} l ${ow},0`, '#2a1a2a', 1);
  const gar = [['#c2305a', '#ffd23f'], ['#1e6f8f', '#f0902c'], ['#f6c14b', '#c2305a'], ['#3f9a6a', '#fff6dc']];
  gar.forEach(([a, b], i) => at(g, ox + 14 + i * 13.5, -oh + 10, 0, 1, g => {
    form(g, P('M -5,2 L 5,2 L 8,9 L 5.4,11 L 7,34 Q 0,37 -7,34 L -5.4,11 L -8,9 Z'), a, { sd: 2, sb: 3, in: g => { for (let k = 0; k < 4; k++) fl(g, ell((k % 2) * 5 - 2.5, 14 + k * 5.5, 1.8), b); } });
  }));
  mult(g, rect(ox, -oh, ow, 16), C.deep, 0.6); mult(g, rect(ox, -oh, 9, oh), C.deep, 0.35);
  g.restore();
  // rolled shutter
  form(g, rect(ox - 2, -oh - 2, ow + 4, 9), lg(g, 0, -oh - 2, 0, -oh + 7, '#c9c2c0', '#8f8794'), { sd: 1.5, sb: 2, rim: 0, in: g => { for (let i = 0; i < 3; i++) ln(g, `M ${ox},${-oh + i * 3} l ${ow},0`, '#6f6878', 0.6); } });
  // sign board (hand painted)
  at(g, ox + ow / 2, -oh - 20, -0.012, 1, g => {
    mult(g, P('M -66,13 l 132,0 l 8,11 l -132,0 Z'), C.shadow, 0.5);
    form(g, rr(-68, -15, 136, 29, 2.5), lg(g, -68, -15, 68, 14, '#fff8e4', '#f3deb4'), { sd: 3, sb: 6, sa: 0.5 });
    ln(g, rr(-65, -12, 130, 23, 1.5), '#c2305a', 1.6);
    sign(g, 'AṢỌ', -8, 0.5, 22, '#1d4f7a', { shadow: '#f0902c' });
    // scissors + thread reel
    at(g, 42, 0, 0.5, 1, g => { ln(g, 'M -9,-4 L 8,4 M -9,4 L 8,-4', '#3a3340', 1.6); ln(g, ell(-11, -5, 3), '#c2305a', 1.8); ln(g, ell(-11, 5, 3), '#c2305a', 1.8); });
    at(g, -46, 0, 0, 1, g => { fl(g, rr(-5, -8, 10, 16, 2), '#f0902c'); fl(g, rect(-6.5, -9.5, 13, 3), '#8a5a2b'); fl(g, rect(-6.5, 6.5, 13, 3), '#8a5a2b'); for (let i = 0; i < 4; i++) ln(g, `M -5,${-4 + i * 3.4} l 10,-1.5`, '#c96a14', 0.7); });
    fl(g, ell(-64, -11, 1.4), '#77707f'); fl(g, ell(64, -11, 1.4), '#77707f');
  });
  // stair door + meter
  door(g, x + 176, 36, 84, '#2a6f8f');
  form(g, rr(x + 6, -86, 20, 26, 2), '#c9c2c0', { sd: 2, sb: 3 }); ln(g, `M ${x + 16},-86 C ${x + 14},-110 ${x + 22},-125 ${x + 10},-140`, '#3a3340', 1); fl(g, ell(x + 16, -73, 5), '#3a3340'); fl(g, ell(x + 16, -73, 3.4), '#e9e4dc');
  // upper floor: balcony with breeze-block front, door, window
  const by = -G;
  fl(g, rect(x + 62, by - 84, 34, 84), '#fff0cf'); form(g, rect(x + 65, by - 81, 28, 81), '#b5673a', { sd: 3, sb: 5, in: g => { for (let i = 0; i < 5; i++) ln(g, `M ${x + 68},${by - 72 + i * 9} l 22,0`, '#00000030', 3); } });
  louvre(g, x + 112, by - 82, 40, 44, { curtain: '#e9603f', frame: '#fff0cf' });
  louvre(g, x + 180, by - 86, 38, 50, { lit: 1, curtain: '#f6c14b', frame: '#fff0cf' });
  ac(g, x + 184, by - 26);
  balconySlab(g, x + 22, by - 1, 142);
  mult(g, P(`M ${x + 26},${by - 38} l 138,0 l 0,-30 l -120,0 Z`), C.shadow, 0.22);
  breeze(g, x + 24, by - 35, 138, 34, '#f7e3bd', 11.5);
  fl(g, rect(x + 22, by - 39, 142, 5), '#fff6dc'); mult(g, rect(x + 22, by - 34, 142, 2), C.shadow, 0.4);
  plant(g, x + 36, by - 39, 0.62, 3); plant(g, x + 150, by - 39, 0.5, 6, '#3f6f9c');
  // roof, tank, dish
  zincRoof(g, x - 4, -G - U - 16, W + 8, 18, 5);
  tank(g, x + 62, -G - U - 15, 0.92); dish(g, x + 196, -G - U - 14, 0.9);
}
/* ---------- the flats ---------- */
function flats(g, x, n) {
  const W = 336, G = 135, U = 118, H = G + n * U;
  wall(g, x, -H - 16, W, H + 16, '#f2b08c', '#dd8d72', 8);
  // stair core with breeze blocks
  const cx = x + 148, cw = 40;
  form(g, rect(cx - 4, -H - 30, cw + 8, H + 30), lg(g, cx, 0, cx + cw, 0, '#f9e6c2', '#ecd0a2'), { sd: 5, sb: 10, sa: 0.5, rim: 0, in: g => stains(g, cx - 4, -H - 30, cw + 8, H + 30, 14) });
  mult(g, P(`M ${cx + cw + 4},${-H - 16} l 13,10 l 0,${H + 6} l -13,0 Z`), C.shadow, 0.3);
  for (let f = 0; f < n; f++) breeze(g, cx + 5, -G - f * U - 96, cw - 10, 78, '#f4dcae', 10);
  // floor bands
  for (let f = 0; f <= n; f++) { const y = -G - f * U; fl(g, rect(x, y - 3, cx - 4 - x, 6), '#ffe9c9'); fl(g, rect(cx + cw + 4, y - 3, x + W - cx - cw - 4, 6), '#ffe9c9'); mult(g, rect(x, y + 3, W, 4), C.shadow, 0.25); }
  fl(g, rect(x - 3, -H - 22, W + 6, 8), '#fff0d2'); mult(g, rect(x, -H - 14, W, 6), C.shadow, 0.35);
  const cur = ['#3f9a6a', '#c2305a', '#5f8fc0', '#f6c14b', '#e9603f', '#7a4fa3'], rail = ['#2a6f8f', '#7b3340', '#2a6f8f', '#3a6a4f'];
  for (let f = 0; f < n; f++) {
    const y = -G - f * U;
    for (const s of [0, 1]) {
      const bx = s ? cx + cw + 12 : x + 12, bw = 124, id = f * 2 + s;
      // recessed balcony: dark opening, door and window inside
      g.save(); g.beginPath(); g.rect(bx, y - 96, bw, 96); g.clip();
      g.fillStyle = lg(g, 0, y - 96, 0, y, '#8a5d6e', '#b57a70'); g.fillRect(bx, y - 96, bw, 96);
      const lit = (id === 1 || id === 4);
      if (lit) fl(g, rect(bx, y - 96, bw, 96), rg(g, bx + 86, y - 50, 2, 70, '#ffe2a0', '#ffb85e00'), { op: 'screen', a: 0.9 });
      fl(g, rect(bx + 12, y - 80, 30, 80), '#fff0cf'); fl(g, rect(bx + 15, y - 77, 24, 77), lit ? '#f6b65a' : ['#2a6f8f', '#6a4a3a', '#3a6a4f'][id % 3]);
      louvre(g, bx + 62, y - 76, 44, 40, { curtain: cur[id % cur.length], lit: lit, frame: '#fff0cf' });
      mult(g, rect(bx, y - 96, bw, 22), C.deep, 0.5); mult(g, P(`M ${bx},${y - 96} l 16,0 l 0,96 l -16,0 Z`), C.deep, 0.3);
      g.restore();
      ln(g, rect(bx, y - 96, bw, 96), '#ffe9c9', 3);
      balconySlab(g, bx - 4, y - 2, bw + 8);
      if (id === 0) at(g, bx + 44, y - 2, 0, 0.27, g => { Lgt.sa = 0.6; dad(g, 'wave', EX.happy, { noShadow: 1 }); Lgt.sa = 0.85; });
      if (id % 3 === 1) breeze(g, bx - 2, y - 36, bw + 4, 34, '#f9e2bd', 11.3);
      else railing(g, bx - 2, y - 36, bw + 4, 33, rail[id % rail.length]);
      if (id === 2 || id === 5) plant(g, bx + 106, y - 3, 0.7, 20 + id);
      if (id === 3) { plant(g, bx + 14, y - 3, 0.55, 2, '#3f6f9c'); plant(g, bx + 30, y - 3, 0.7, 7); }
      if (id === 4 || id === 1) dish(g, bx + bw - 6, y - 36, 0.75, 1);
      if (id === 2 || id === 5) ac(g, bx + bw - 34, y - 122 + 96 + 2 - 96 + 96);
    }
  }
  // ground floor: food kiosk (left bay) and the gate (right bay)
  fl(g, rect(x, -30, W, 30), '#b5573f', { a: 0.85 }); stains(g, x, -30, W, 30, 19, { n: 10 }); fl(g, rect(x, -31.5, W, 2), '#ffe9c9');
  const kx = x + 16, kw = 116;
  g.save(); g.beginPath(); g.rect(kx, -92, kw, 60); g.clip();
  g.fillStyle = lg(g, 0, -92, 0, -32, '#5b3550', '#935a4a'); g.fillRect(kx, -92, kw, 60);
  fl(g, rect(kx, -92, kw, 60), rg(g, kx + 40, -80, 2, 70, '#ffe7a8', '#ffb85e00'), { op: 'screen' });
  for (let sy = 0; sy < 2; sy++) { fl(g, rect(kx, -66 + sy * 20, kw, 2), '#3a2030'); for (let i = 0; i < 14; i++) { const c = ['#e9603f', '#ffd23f', '#3f9a6a', '#fff6dc', '#5f8fc0', '#f0902c'][(i * 5 + sy * 2) % 6]; form(g, rr(kx + 5 + i * 8, -66 + sy * 20 - (9 + (i * 7 % 5)), 6, 9 + (i * 7 % 5), 1.5), c, { sd: 1, sb: 2, rim: 0 }); } }
  for (let i = 0; i < 5; i++) form(g, ell(kx + 70 + i * 9, -37, 5.4, 4), '#d99a4e', { sd: 1.5, sb: 2 });
  at(g, kx + 30, -6, 0, 0.27, g => { Lgt.sa = 0.6; mktSeller(g); Lgt.sa = 0.85; });
  mult(g, rect(kx, -92, kw, 13), C.deep, 0.55);
  g.restore();
  ln(g, rect(kx, -92, kw, 60), '#ffe9c9', 3); form(g, rect(kx - 5, -34, kw + 10, 6), lg(g, 0, -34, 0, -28, '#fff3d8', '#d9c0a8'), { sd: 2, sb: 3, rim: 0 });
  // striped awning
  const aw = P(`M ${kx - 6},-110 L ${kx + kw + 6},-110 L ${kx + kw + 16},-88 L ${kx - 16},-88 Z`);
  mult(g, P(`M ${kx - 16},-88 L ${kx + kw + 16},-88 L ${kx + kw + 30},-66 L ${kx - 2},-66 Z`), C.shadow, 0.42);
  form(g, aw, '#fff3dc', { sd: 3, sb: 6, sa: 0.6, in: g => { for (let i = 0; i < 9; i += 2) fl(g, P(`M ${kx - 6 + i * (kw + 12) / 9},-110 l ${(kw + 12) / 9},0 l ${(kw + 32) / 9 - (kw + 12) / 9 + (i - 4) * 0.4},22 l ${-(kw + 32) / 9},0 Z`), '#d9483b'); } });
  for (let i = 0; i < 9; i++) fl(g, ell(kx - 16 + (i + 0.5) * (kw + 32) / 9, -88, (kw + 32) / 18, 4), i % 2 ? '#fff3dc' : '#d9483b');
  at(g, kx + kw / 2, -123.5, 0.01, 1, g => { form(g, rr(-40, -11.5, 80, 23, 2.5), '#1d4f7a', { sd: 2, sb: 4, sa: 0.5 }); ln(g, rr(-37.5, -9.2, 75, 18.4, 1.5), '#ffd23f', 1); sign(g, 'OÚNJẸ', 0, 1, 13, '#fff6dc', { shadow: '#0d2238' }); });
  // gate with welcome arch
  const gx = cx + cw + 22, gw = 104;
  fl(g, rect(gx - 5, -104, gw + 10, 104), '#fff0cf');
  g.save(); g.beginPath(); g.rect(gx, -99, gw, 99); g.clip();
  g.fillStyle = '#4a3550'; g.fillRect(gx, -99, gw, 99);
  form(g, rect(gx, -80, gw / 2 - 1, 80), '#2a6f8f', { sd: 3, sb: 5 }); form(g, rect(gx + gw / 2 + 1, -80, gw / 2 - 1, 80), '#2a6f8f', { sd: 3, sb: 5 });
  for (let i = 0; i < 8; i++) { ln(g, `M ${gx + 7 + i * 13},-76 l 0,72`, '#1b4a63', 1.4); }
  for (const s of [0, 1]) ln(g, ell(gx + gw * (0.25 + s * 0.5), -44, 15), '#f6c14b', 2);
  for (let i = 0; i < 9; i++) ln(g, `M ${gx + 6 + i * 11.5},-80 l 0,-9`, '#1b4a63', 1.6);
  g.restore();
  at(g, gx + gw / 2, -113, 0, 1, g => { form(g, P('M -58,10 L -58,-6 Q 0,-22 58,-6 L 58,10 Z'), '#fff6dc', { sd: 2, sb: 4, sa: 0.5 }); ln(g, P('M -54,6 L -54,-4 Q 0,-18 54,-4 L 54,6 Z'), '#c2305a', 1.1); sign(g, 'Ẹ KÁÀBỌ̀', 0, -0.5, 12.5, '#1e6f5c', { shadow: '#f6c14b' }); });
  // roof things
  tank(g, x + 60, -H - 22, 1, '#3f6a55'); tank(g, x + 250, -H - 22, 0.9); dish(g, x + 110, -H - 22, 1, 1); dish(g, x + 300, -H - 22, 0.8);
  ln(g, `M ${cx + 20},${-H - 30} l 0,-46 M ${cx + 8},${-H - 66} l 24,0 M ${cx + 12},${-H - 58} l 16,0`, '#5e5568', 1.6);
}
function mktSeller(g) { // small shopkeeper bust for the kiosk
  const sk = SKIN.mkt, F = FACE_MKT;
  form(g, P('M -40,-240 C -50,-200 -46,-150 -44,-100 L 44,-100 C 46,-150 50,-200 40,-240 Z'), '#3f9a6a', { sd: 9, sb: 14 });
  at(g, 0, -278, 0.03, 1, g => { headBase(g, sk, F); face(g, sk, F, EX.warm); form(g, P('M -38.6,3 C -42,-24 -24,-42 0,-42 C 24,-42 42,-24 38.6,3 C 37,-8 32,-17 22,-21 C 10,-26 -10,-27 -22,-21 C -32,-17 -37,-8 -38.6,3 Z'), '#f6c14b', { sd: 4, sb: 6 }); form(g, ell(0, -44, 14, 9), '#f6c14b', { sd: 3, sb: 4 }); });
}
/* ---------- low lots left and right ---------- */
function compound(g, x0, x1, seed, o) {
  o = o || {};
  const w = x1 - x0;
  tree(g, x0 + w * 0.3, -60, 1.5, seed); palm(g, x0 + w * 0.72, -40, 1.25, seed + 1); tree(g, x0 + w * 0.9, -50, 1.1, seed + 5);
  if (o.house) {
    wall(g, x0 + w * 0.42, -150, w * 0.5, 150, '#bfd9c2', '#9cc0aa', seed + 2);
    zincRoof(g, x0 + w * 0.42 - 6, -172, w * 0.5 + 12, 24, seed + 3);
    louvre(g, x0 + w * 0.5, -132, 40, 40, { curtain: '#f6c14b', lit: 1 }); louvre(g, x0 + w * 0.74, -132, 40, 40, { curtain: '#c2305a' });
  }
  wall(g, x0, -78, w, 78, '#f1dcb4', '#dcbc8e', seed + 4);
  fl(g, rect(x0, -84, w, 7), '#fff2d2'); mult(g, rect(x0, -77, w, 4), C.shadow, 0.35);
  for (let px = x0 + 2; px < x1; px += 64) { form(g, rect(px, -90, 11, 90), '#f6e3bd', { sd: 2, sb: 4, sa: 0.5 }); fl(g, rect(px - 2, -94, 15, 5), '#fff2d2'); }
  // broken-bottle-free: a row of little flags of drying cloth instead
  // hand-painted mural stripe
  fl(g, rect(x0, -26, w, 26), o.dado || '#e39a3a', { a: 0.85 }); stains(g, x0, -26, w, 26, seed + 6, { n: 8 });
}
function stall(g, x, y, k, o) {
  o = o || {};
  at(g, x, y, 0, k, g => {
    mult(g, ell(8, 0, 78, 7), C.shadow, 0.5);
    // table
    for (const lx of [-52, 52]) form(g, rect(lx - 3, -42, 6, 42), '#8a5a3a', { sd: 1.5, sb: 2 });
    form(g, rect(-62, -48, 124, 8), lg(g, 0, -48, 0, -40, '#c58a52', '#a86c3c'), { sd: 2, sb: 3 });
    fl(g, rect(-60, -40, 120, 20), o.cloth || '#1e6f8f'); mult(g, rect(-60, -40, 120, 5), C.deep, 0.4);
    for (let i = 0; i < 6; i++) fl(g, P(`M ${-60 + i * 20},-20 l 10,7 l 10,-7 Z`), o.cloth || '#1e6f8f');
    // produce pyramids
    const pile = (px, col, hi, n) => { for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) { const cx = px + (i - (n - row - 1) / 2) * 9.4, cy = -53 - row * 7.6; form(g, ell(cx, cy, 5.2, 4.9), rg(g, cx - 1.5, cy - 2, 0, 7, hi, col), { sd: 1.8, sb: 2.6, rd: 1 }); } };
    pile(-40, '#d6331f', '#ff6a4a', 4); pile(2, '#e8892a', '#ffc15a', 4); pile(40, '#4f8f3d', '#9fcf5a', 3);
    form(g, P('M 46,-48 l 22,0 l -3,-15 l -16,0 Z'), '#f4f7fb', { sd: 2, sb: 3 }); for (let i = 0; i < 4; i++) form(g, ell(51 + i * 4.4, -65 - (i % 2) * 2, 4), '#f2c230', { sd: 1.2, sb: 2 });
    // umbrella
    ln(g, 'M -8,-44 L -4,-150', '#6e5a50', 3);
    const cols = o.um || ['#d9483b', '#fff3dc'];
    g.save(); g.translate(-4, -150);
    const top = P('M -84,6 C -60,-30 -30,-44 0,-46 C 30,-44 60,-30 84,6 Q 70,0 56,6 Q 42,0 28,6 Q 14,0 0,6 Q -14,0 -28,6 Q -42,0 -56,6 Q -70,0 -84,6 Z');
    mult(g, P('M -84,8 L 84,8 L 96,34 L -72,34 Z'), C.shadow, 0.18);
    form(g, top, cols[0], { sd: 8, sb: 12, in: g => { for (const [a, b, c2, d] of [[-56, -28, -14, -30], [0, 28, 14, -2], [56, 84, 60, 40]]) fl(g, P(`M 0,-46 Q ${c2 * 1.1},-32 ${a},7 L ${b},7 Q ${d * 1.2 + 6},-32 0,-46 Z`), cols[1]); } });
    fl(g, ell(0, -47, 3.4), '#6e5a50');
    g.restore();
    if (o.sign) at(g, 0, -30, 0, 1, g => { form(g, rr(-32, -9, 64, 17, 2), '#fff6dc', { sd: 1.5, sb: 3, sa: 0.5 }); sign(g, o.sign, 0, 0, 12.5, '#c2305a', { shadow: '#f6c14b' }); });
  });
}
/* ---------- vehicles (own units, origin at ground centre) ---------- */
function wheel(g, x, r) {
  form(g, ell(x, -r, r), '#2a2630', { sd: 3, sb: 4, rd: 1.5 }); form(g, ell(x, -r, r * 0.55), lg(g, x - r, -2 * r, x + r, 0, '#d9d4d0', '#8f8794'), { sd: 2, sb: 3 }); fl(g, ell(x, -r, r * 0.16), '#4a4452');
  for (let i = 0; i < 5; i++) ln(g, `M ${x + Math.cos(i * TAU / 5) * r * 0.2},${-r + Math.sin(i * TAU / 5) * r * 0.2} L ${x + Math.cos(i * TAU / 5) * r * 0.5},${-r + Math.sin(i * TAU / 5) * r * 0.5}`, '#6f6878', 1.4);
}
function bus(g) { // faces left, ~330 long
  mult(g, ell(10, 0, 178, 10), C.deep, 0.55);
  const body = P('M -160,-22 L -166,-60 C -166,-84 -150,-96 -140,-120 C -134,-136 -122,-142 -104,-142 L 140,-142 C 154,-142 160,-134 160,-120 L 160,-22 Z');
  form(g, body, lg(g, 0, -142, 0, -22, '#ffd24a', [0.55, '#f6b21c'], '#e39a12'), {
    sd: 12, sb: 16, rd: 3, rb: 4, in: g => {
      fl(g, rect(-170, -72, 340, 7), '#22202c'); fl(g, rect(-170, -58, 340, 4), '#22202c');
      // windows
      const glass = lg(g, 0, -132, 0, -84, '#8fb9cf', [0.6, '#f3c9a0'], '#5a5670');
      fl(g, P('M -146,-86 C -142,-104 -136,-126 -126,-132 L -100,-132 L -100,-86 Z'), glass);
      for (let i = 0; i < 4; i++) fl(g, rr(-92 + i * 60, -132, 52, 46, 5), glass);
      // passengers
      const pc = ['#6b4226', '#8a5a3c', '#5a3721', '#a56c43'], hc = ['#c2305a', '#1e6f8f', '#f6c14b', '#3f9a6a'];
      const sks = [SKIN.gran, SKIN.child, SKIN.dad, SKIN.mkt], hat = c => (g => form(g, P('M -38.6,3 C -42,-24 -24,-44 0,-44 C 24,-44 42,-24 38.6,3 C 37,-8 32,-17 22,-21 C 10,-26 -10,-27 -22,-21 C -32,-17 -37,-8 -38.6,3 Z'), c, { sd: 4, sb: 6 })), hair = g => form(g, P('M -36,2 C -40,-26 -24,-43 0,-43 C 24,-43 40,-26 36,2 L 33,-14 Q 0,-30 -33,-14 Z'), HAIR, { sd: 3, sb: 5 });
      for (let i = 0; i < 4; i++) {
        g.save(); g.beginPath(); g.rect(-92 + i * 60, -132, 52, 46); g.clip();
        for (let j = 0; j < 2; j++) { const px = -78 + i * 60 + j * 25, k = (i * 2 + j) % 4; if ((i + j) % 3 === 2) continue; fl(g, P(`M ${px - 14},-84 q 14,-20 28,0 Z`), hc[k]); miniHead(g, px, -105, 0.27, sks[k], k % 2 ? FACE_MKT : FACE_DAD, [EX.calm, EX.happy, EX.warm, EX.calm][(i + j) % 4], k % 2 ? hat(hc[(k + 1) % 4]) : hair, 1); }
        fl(g, rect(-92 + i * 60, -132, 52, 46), '#8fb9cf', { a: 0.16 }); fl(g, P(`M ${-92 + i * 60},-132 l 22,0 l -22,34 Z`), '#fff', { a: 0.2 }); g.restore();
      }
      g.save(); g.beginPath(); g.rect(-146, -132, 46, 46); g.clip(); fl(g, P('M -131,-84 q 15,-20 30,0 Z'), '#e8f0ea'); miniHead(g, -116, -105, 0.27, SKIN.dad, FACE_DAD, { mouth: 'smile', look: [-0.8, 0] }, hair, 0); ln(g, ell(-136, -90, 9, 9), '#22202c', 2.4); g.restore();
      // door lines, dents
      ln(g, 'M -34,-142 L -34,-24 M 26,-142 L 26,-24', '#a8700c', 1.2, { a: 0.6 });
      fl(g, ell(70, -40, 14, 6), '#b86a10', { a: 0.3 }); fl(g, ell(-80, -34, 9, 4), '#fff', { a: 0.2 });
      fl(g, rr(-168, -66, 12, 12, 3), '#fff6dc'); fl(g, rr(154, -66, 8, 14, 2), '#e0433a');
      fl(g, rect(-170, -30, 340, 10), '#22202c');
    }
  });
  // roof rack with loads
  ln(g, 'M -90,-142 l 0,-8 l 200,0 l 0,8', '#3a3340', 2.2);
  form(g, rr(-74, -168, 52, 19, 5), ankaraFlat('#c2305a'), { sd: 3, sb: 5 }); form(g, rr(-16, -172, 40, 23, 6), '#3f6f9c', { sd: 3, sb: 5 }); form(g, rr(30, -165, 60, 16, 5), '#e9dcc0', { sd: 3, sb: 5 });
  for (let i = 0; i < 6; i++) form(g, tube([[44 + i * 6, -164], [42 + i * 7, -175], [48 + i * 7, -182]], 6, 4), i % 2 ? '#8fb53a' : '#a9c44a', { sd: 1.5, sb: 2 });
  ln(g, 'M -70,-150 L -28,-170 M 86,-150 L 60,-166', '#3a3340', 1);
  wheel(g, -104, 24); wheel(g, 98, 24);
  fl(g, P('M -134,-24 q 30,-34 60,0 Z'), '#22202c', { a: 0.0 });
}
function ankaraFlat(c) { return c; }
function miniHead(g, x, y, k, sk, F, ex, hat, flip) { at(g, x, y, 0, k, g => { if (flip) g.scale(-1, 1); const sa = Lgt.sa; Lgt.sa = 0.6; headBase(g, sk, F); face(g, sk, F, ex); if (hat) hat(g); Lgt.sa = sa; }); }
function keke(g) { // faces left, ~175 long
  mult(g, ell(6, 0, 92, 7), C.deep, 0.5);
  wheel(g, 48, 15); wheel(g, -68, 13);
  // cabin interior, passengers, driver
  fl(g, P('M -48,-26 L -40,-108 L 62,-108 L 70,-26 Z'), lg(g, 0, -108, 0, -26, '#3f2d4a', '#6a4658'));
  form(g, rr(8, -70, 54, 44, 8), '#7a3b46', { sd: 4, sb: 6 });
  for (const [px, c, sk, hat] of [[22, '#f6c14b', SKIN.mkt, '#c2305a'], [44, '#5f8fc0', SKIN.child, null]]) {
    form(g, P(`M ${px - 13},-40 C ${px - 14},-58 ${px - 8},-68 ${px},-68 C ${px + 8},-68 ${px + 14},-58 ${px + 13},-40 Z`), c, { sd: 3, sb: 5 });
    miniHead(g, px, -80, 0.26, sk, FACE_MKT, EX.calm, hat ? (g => form(g, P('M -38.6,3 C -42,-24 -24,-44 0,-44 C 24,-44 42,-24 38.6,3 C 37,-8 32,-17 22,-21 C 10,-26 -10,-27 -22,-21 C -32,-17 -37,-8 -38.6,3 Z'), hat, { sd: 4, sb: 6 })) : (g => form(g, P('M -36,2 C -40,-26 -24,-43 0,-43 C 24,-43 40,-26 36,2 L 33,-14 Q 0,-30 -33,-14 Z'), HAIR, { sd: 3, sb: 5 })));
  }
  form(g, P('M -30,-34 C -32,-56 -26,-70 -16,-70 C -6,-70 0,-56 -2,-34 Z'), '#e9603f', { sd: 3, sb: 5 });
  form(g, tube([[-22, -62], [-36, -54], [-50, -60]], 7, 5.5), '#e9603f', { sd: 2, sb: 3 }); fl(g, ell(-52, -61, 3.2), SKIN.dad.b);
  miniHead(g, -17, -82, 0.27, SKIN.dad, FACE_DAD, { mouth: 'smile', look: [-0.8, 0] }, g => form(g, P('M -36,-2 C -40,-30 -24,-46 0,-46 C 24,-46 40,-30 36,-2 Q 0,-20 -46,-8 Z'), '#1e6f8f', { sd: 3, sb: 5 }));
  const body = P('M -84,-22 C -86,-40 -82,-50 -70,-54 L -52,-58 L -50,-26 L 4,-26 L 6,-50 L 76,-58 C 84,-58 88,-50 88,-40 L 88,-22 Z');
  form(g, body, lg(g, 0, -58, 0, -22, '#ffd24a', '#eaa516'), { sd: 6, sb: 9, in: g => { fl(g, rect(-90, -34, 180, 4), '#2d2a36'); fl(g, rr(-84, -46, 9, 8, 2), '#fff6dc'); fl(g, rr(83, -50, 6, 10, 2), '#e0433a'); } });
  ln(g, 'M -52,-58 L -42,-110', '#2d2a36', 3); ln(g, 'M 70,-58 L 66,-110', '#2d2a36', 3.4);
  fl(g, P('M -66,-55 L -53,-58 L -43,-108 Z'), '#bfe0ea', { a: 0.45 }); fl(g, P('M -62,-56 L -55,-58 L -47,-92 Z'), '#fff', { a: 0.25 });
  form(g, P('M -50,-108 Q -44,-123 -28,-124 L 60,-124 Q 74,-123 74,-108 Z'), lg(g, 0, -124, 0, -108, '#4a4458', '#2d2a36'), { sd: 3, sb: 5 });
  fl(g, rect(-42, -110, 110, 4), '#eaa516');
  ln(g, 'M -70,-54 L -64,-70', '#2d2a36', 2); fl(g, ell(-63, -72, 3), '#2d2a36');
}
function okada(g) { // parked motorbike, faces left
  mult(g, ell(4, 0, 54, 5), C.deep, 0.5);
  wheel(g, -36, 15); wheel(g, 36, 15);
  ln(g, 'M -36,-15 L -22,-50 M -22,-50 L -30,-58 M 36,-15 L 8,-22 L -14,-22 L -22,-44', '#3a3340', 3.4);
  form(g, P('M -26,-48 C -14,-58 4,-56 8,-44 L 6,-36 L -22,-36 Z'), '#d9483b', { sd: 3, sb: 4 });
  form(g, rr(4, -48, 40, 9, 4.5), '#2a2630', { sd: 2, sb: 3 });
  form(g, rr(-16, -36, 26, 16, 4), '#8f8794', { sd: 2, sb: 3 }); ln(g, 'M 10,-26 L 46,-22', '#c9ccd6', 2.4);
  fl(g, ell(-32, -54, 4.4), '#fff6dc'); ln(g, 'M 2,-8 L -4,0', '#3a3340', 2);
  form(g, P('M 30,-38 q 12,-6 20,2 l -2,5 l -18,-1 Z'), '#d9483b', { sd: 2, sb: 3 });
}
function generator(g) {
  mult(g, ell(3, 0, 26, 3.5), C.deep, 0.5);
  form(g, rr(-18, -22, 36, 20, 3), '#e9603f', { sd: 3, sb: 4 }); form(g, rr(-12, -30, 22, 10, 3), '#3a3340', { sd: 2, sb: 3 });
  ln(g, rr(-22, -32, 44, 32, 3), '#3a3340', 1.8); fl(g, ell(8, -12, 4), '#22202c'); ln(g, 'M -20,-34 q -3,-8 2,-12', '#77707f', 1.4, { a: 0.6 });
}
function hen(g, k) {
  form(g, P('M -14,-12 C -16,-24 -4,-28 6,-24 C 12,-22 14,-28 13,-34 C 20,-34 24,-28 22,-20 C 20,-10 10,-4 -2,-5 C -8,-5 -12,-8 -14,-12 Z'), lg(g, -14, -30, 20, -4, '#c9713a', '#8f4a28'), { sd: 3, sb: 4 });
  form(g, P('M -12,-14 C -22,-22 -24,-30 -18,-36 C -16,-28 -10,-24 -4,-22 Z'), '#7b3f22', { sd: 2, sb: 3 });
  form(g, ell(16, -35, 6), '#c9713a', { sd: 2, sb: 3 }); fl(g, P('M 21,-36 l 6,2 l -6,2 Z'), '#f2c14e'); fl(g, ell(17.5, -36.5, 1), '#150b08');
  fl(g, P('M 12,-40 q 2,-5 4,-1 q 2,-4 4,0 q 1,2 -1,3 Z'), '#d9483b'); fl(g, ell(19, -30.5, 1.6, 2.4), '#d9483b');
  ln(g, 'M 0,-6 L 0,0 M 6,-6 L 7,0 M -3,0 l 6,0 M 4,0 l 6,0', '#d9a03a', 1.4);
  ln(g, 'M -6,-16 q 6,6 14,2', '#6b3a1e', 1.2, { a: 0.6 });
}
function chick(g) { form(g, ell(0, -6, 6, 5.4), '#ffd95a', { sd: 1.5, sb: 2 }); form(g, ell(5, -11, 3.8), '#ffd95a', { sd: 1, sb: 1.5 }); fl(g, P('M 8,-11.5 l 3.4,1 l -3.4,1.2 Z'), '#e8892a'); fl(g, ell(6, -12, 0.7), '#150b08'); ln(g, 'M -1,-1 l 0,2 M 2,-1 l 0,2', '#e8892a', 0.9); }
function ball(g) {
  mult(g, ell(5, 0, 15, 3.5), C.deep, 0.55);
  form(g, ell(0, -11, 11), rg(g, -3, -15, 1, 14, '#ffffff', '#e2dbe2'), { sd: 4, sb: 5 });
  g.save(); g.beginPath(); g.arc(0, -11, 11, 0, TAU); g.clip();
  const pent = (cx, cy, r, rot) => { const p = new Path2D(); for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; p[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } p.closePath(); return p; };
  fl(g, pent(-1, -12, 4.2, -1.57), '#2a2630'); for (let i = 0; i < 5; i++) { const a = -1.57 + i * TAU / 5; fl(g, pent(-1 + Math.cos(a) * 10.4, -12 + Math.sin(a) * 10.4, 3.8, a), '#2a2630'); ln(g, `M ${-1 + Math.cos(a) * 4.2},${-12 + Math.sin(a) * 4.2} L ${-1 + Math.cos(a) * 7},${-12 + Math.sin(a) * 7}`, '#2a2630', 0.9); }
  g.restore();
}
function pole(g, x, top) {
  mult(g, P(`M ${x - 3},0 l 8,0 l 60,-26 l -6,-2 Z`), C.shadow, 0.3);
  form(g, P(`M ${x - 4.5},0 L ${x - 3},${top} L ${x + 3},${top} L ${x + 4.5},0 Z`), lg(g, x - 4, 0, x + 4, 0, '#b99a86', '#7b6470'), { sd: 2, sb: 3 });
  for (const [dy, w] of [[14, 34], [34, 26]]) { form(g, rr(x - w, top + dy, w * 2, 4.5, 1.5), '#7b6470', { sd: 1, sb: 2 }); for (const s of [-1, -0.45, 0.45, 1]) fl(g, rr(x + s * (w - 3) - 1.6, top + dy - 6, 3.2, 6, 1.4), '#d9d0c9'); }
  form(g, rr(x + 6, top + 56, 17, 24, 3), '#7f8794', { sd: 3, sb: 4 }); for (let i = 0; i < 3; i++) ln(g, `M ${x + 9},${top + 62 + i * 6} l 11,0`, '#5a6070', 1);
  ln(g, `M ${x},${top + 96} q -20,-4 -30,6`, '#7b6470', 2.4); form(g, P(`M ${x - 36},${top + 101} l 12,-2 l 1,5 l -13,1 Z`), '#fff3c9', { sd: 1, sb: 2 });
}
function wires(g, x, top, V) {
  const pts = [[14, 34], [14, -34], [34, 26], [34, -26]];
  let i = 0;
  for (const [dy, dx] of pts) {
    const y = top + dy - 6, r = x + dx;
    ln(g, `M ${r},${y} Q ${(r + V.x1 + 60) / 2},${y + 46 + i * 5} ${V.x1 + 60},${y + 6 + i * 10}`, '#3a2f52', 0.8, { a: 0.7 });
    ln(g, `M ${r},${y} Q ${(r + V.x0 - 60) / 2},${y + 30 + i * 4} ${V.x0 - 60},${y - 8 + i * 8}`, '#3a2f52', 0.8, { a: 0.7 });
    i++;
  }
  ln(g, `M ${x + 3},${top + 44} Q ${x + 60},${top + 120} ${x + 96},-252`, '#3a2f52', 0.7, { a: 0.7 });
}
function bird(g, flap) {
  form(g, P('M -7,0 C -5,-5 3,-6 7,-2 L 11,-3 L 8,1 C 5,4 -3,4 -7,0 Z'), '#3a2f52', { sd: 1, sb: 2, rd: 0.8 });
  fl(g, flap ? P('M -3,-2 Q -6,-13 3,-12 Q 2,-6 4,-2 Z') : P('M -3,-1 Q -8,8 1,9 Q 2,4 4,-1 Z'), '#55497a');
  fl(g, P('M -7,0 l -6,-3 l 1,5 Z'), '#3a2f52');
}

function okadaRider(g) { // moving right
  g.scale(-1, 1);
  okada(g);
  const sk = SKIN.dad;
  const hd = (x, y, sk, F, ex, hat) => at(g, x, y, 0, 0.27, g => { g.scale(-1, 1); const sa = Lgt.sa; Lgt.sa = 0.6; headBase(g, sk, F); face(g, sk, F, ex); hat(g); Lgt.sa = sa; });
  // passenger, then rider
  form(g, tube([[22, -50], [14, -34], [6, -14]], 11, 8), '#283070', { sd: 2, sb: 3 });
  form(g, P('M 14,-50 C 12,-70 16,-84 26,-86 C 36,-84 38,-66 36,-50 Z'), '#c2305a', { sd: 3, sb: 5 });
  hd(26, -95, SKIN.mkt, FACE_MKT, EX.happy, g => form(g, P('M -38.6,3 C -42,-24 -24,-44 0,-44 C 24,-44 42,-24 38.6,3 C 37,-8 32,-17 22,-21 C 10,-26 -10,-27 -22,-21 C -32,-17 -37,-8 -38.6,3 Z'), '#f6c14b', { sd: 4, sb: 6 }));
  form(g, tube([[2, -50], [-8, -36], [-12, -14]], 12, 8.5), '#3a3340', { sd: 2, sb: 3 }); fl(g, rr(-18, -14, 14, 6, 3), '#2a1812');
  form(g, P('M -8,-50 C -12,-72 -8,-88 4,-90 C 14,-88 16,-68 14,-50 Z'), '#3f9a6a', { sd: 3, sb: 5 });
  form(g, tube([[0, -82], [-12, -70], [-26, -60]], 8, 6.5), '#3f9a6a', { sd: 2, sb: 3 }); fl(g, ell(-28, -59, 3.6), SKIN.dad.b);
  hd(2, -100, SKIN.dad, FACE_DAD, EX.calm, g => form(g, P('M -38,2 C -42,-28 -24,-46 0,-46 C 24,-46 42,-28 38,2 L 34,-4 C 20,-16 -20,-16 -34,-4 Z'), '#e9603f', { sd: 4, sb: 6 }));
  for (let i = 0; i < 3; i++) ln(g, `M ${52 + i * 10},${-30 + i * 9} l 22,0`, '#fff', 1.2, { a: 0.35 });
}

function bougain(g, x, y, k) { // foreground framing: a big pot of bougainvillea, in shade, catching a rim of sun
  at(g, x, y, 0, k, g => {
    const r = rng(17);
    mult(g, ell(10, -2, 60, 7), C.deep, 0.5);
    const stems = [[-8, -60, -50, -110, -70, -86], [0, -60, -20, -140, -44, -170], [4, -60, 26, -140, 58, -160], [8, -60, 46, -104, 80, -92], [0, -60, 6, -160, 14, -204], [-4, -60, -44, -150, -66, -146], [2, -60, 30, -90, 50, -60]];
    for (const [x0, y0, mx, my, x1, y1] of stems) fl(g, tube([[x0, y0], [mx, my], [x1, y1]], 3.4, 1.4), '#4a4458');
    form(g, P('M -30,-56 L 30,-56 L 23,0 L -23,0 Z'), lg(g, -30, 0, 30, 0, '#b8623f', '#7d3f33'), { sd: 8, sb: 10 });
    form(g, rr(-34, -64, 68, 11, 5), '#c46e48', { sd: 3, sb: 4 });
    const pts = [];
    for (const [x0, y0, mx, my, x1, y1] of stems) for (let t = 0.12; t <= 1.03; t += 0.035) {
      const u = 1 - t, cx = 2 * mx - (x0 + x1) / 2, cy = 2 * my - (y0 + y1) / 2, sp = 10 + t * 22;
      pts.push([u * u * x0 + 2 * u * t * cx + t * t * x1 + (r() - 0.5) * sp, u * u * y0 + 2 * u * t * cy + t * t * y1 + (r() - 0.5) * sp, r(), t]);
    }
    for (const [px, py, q, t] of pts) { if (q < 0.62 || t < 0.4) form(g, ell(px, py, 8.5, 4.6, q * 9), q < 0.2 ? '#285a55' : (q < 0.45 ? '#357458' : '#4a8a58'), { sd: 2, sb: 3, rd: 1.2, rb: 1.6 }); }
    for (const [px, py, q, t] of pts) { if (q >= 0.62 && t >= 0.4) { const c = q > 0.88 ? '#f47ab2' : (q > 0.74 ? '#e04a96' : '#bb3382'); for (let i = 0; i < 3; i++) { const a = q * 9 + i * TAU / 3; form(g, ell(px + Math.cos(a) * 3.8, py + Math.sin(a) * 3.8, 5.4, 3.7, a), c, { sd: 1.5, sb: 2.4, rd: 1.2, rb: 1.5, shade: '#5a2a8a' }); } fl(g, ell(px, py, 1.1), '#ffe9a8'); } }
  });
}

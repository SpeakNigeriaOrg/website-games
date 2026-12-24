// The place: the shared compound between two blocks of flats in a Nigerian city, late afternoon. Drawn in code, once, onto
// its own canvas: water tanks and dishes on the roofs, washing on the balconies, a painted wall and a gate, a keke parked
// inside, paving, a chalk hopscotch. No picture files.
const TAU = Math.PI * 2;
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const rr = (g, x, y, w, h, r, fill, line, lw = 1) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };

function block(g, x, y, w, h, o, R) { // one block of flats: x, y = top left
  const { wall, band, trim, floors, cols } = o, fh = h / floors, cw = w / cols;
  g.fillStyle = wall; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x + w * 0.86, y, w * 0.14, h); // a shaded side
  g.fillStyle = trim; g.fillRect(x - 3, y - 5, w + 6, 8);
  for (let f = 0; f < floors; f++) {
    const fy = y + f * fh; g.fillStyle = band; g.fillRect(x, fy + fh * 0.82, w, fh * 0.1);
    for (let c = 0; c < cols; c++) {
      const wx = x + c * cw + cw * 0.18, ww = cw * 0.64, wy = fy + fh * 0.2, wh = fh * 0.46, kind = R();
      if (kind < 0.3) { // a balcony: door, railing, sometimes washing
        g.fillStyle = '#4a3b32'; g.fillRect(wx + ww * 0.2, wy - fh * 0.04, ww * 0.6, fh * 0.66); g.fillStyle = '#ffd98e'; g.fillRect(wx + ww * 0.26, wy, ww * 0.48, fh * 0.3);
        g.fillStyle = trim; g.fillRect(wx - cw * 0.1, fy + fh * 0.6, ww + cw * 0.2, fh * 0.05); g.strokeStyle = '#33302e'; g.lineWidth = Math.max(1, cw * 0.02);
        for (let i = 0; i <= 6; i++) { const bx = wx - cw * 0.08 + i * (ww + cw * 0.16) / 6; g.beginPath(); g.moveTo(bx, fy + fh * 0.6); g.lineTo(bx, fy + fh * 0.82); g.stroke(); }
        if (R() < 0.7) ['#e4572e', '#29a36a', '#3f7cd9', '#f2b33d', '#b05ad6'].slice(0, 2 + Math.floor(R() * 2)).forEach((col, i) => { g.fillStyle = [col, '#fff', '#f2b33d', '#3f7cd9'][Math.floor(R() * 4)] === col ? col : col; g.fillRect(wx - cw * 0.04 + i * ww * 0.36, fy + fh * 0.61, ww * 0.3, fh * (0.13 + R() * 0.07)); });
      } else { // a sliding window with a burglar-proof grille, a curtain, sometimes an AC unit under it
        g.fillStyle = trim; g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4); g.fillStyle = kind < 0.5 ? '#ffe3a1' : '#8fc7e8'; g.fillRect(wx, wy, ww, wh);
        g.fillStyle = ['#e76f51', '#2a9d8f', '#f4a261', '#b5179e', '#577590'][Math.floor(R() * 5)]; g.globalAlpha = 0.85; g.fillRect(wx, wy, ww * (0.25 + R() * 0.2), wh); g.globalAlpha = 1;
        g.strokeStyle = 'rgba(40,30,25,.55)'; g.lineWidth = Math.max(1, cw * 0.015); g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(wx + i * ww / 4, wy); g.lineTo(wx + i * ww / 4, wy + wh); } g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke();
        if (R() < 0.35) { rr(g, wx + ww * 0.5, wy + wh + fh * 0.05, ww * 0.42, fh * 0.15, 2, '#f1f1f1', '#9aa', 1); g.fillStyle = '#9aa'; g.fillRect(wx + ww * 0.55, wy + wh + fh * 0.1, ww * 0.32, 1.5); }
      }
    }
  }
}
function tank(g, x, y, s) { // the black water tank every roof has, on its stand
  g.strokeStyle = '#5b5b5b'; g.lineWidth = s * 0.08; g.beginPath(); for (const dx of [-0.35, 0.35]) { g.moveTo(x + dx * s, y); g.lineTo(x + dx * s, y - s * 0.5); } g.moveTo(x - s * 0.45, y - s * 0.5); g.lineTo(x + s * 0.45, y - s * 0.5); g.moveTo(x - s * 0.35, y); g.lineTo(x + s * 0.35, y - s * 0.5); g.stroke();
  rr(g, x - s * 0.42, y - s * 1.45, s * 0.84, s * 0.95, s * 0.14, '#23262b'); g.strokeStyle = '#3c4148'; g.lineWidth = s * 0.05; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x - s * 0.42, y - s * 1.45 + i * s * 0.19); g.lineTo(x + s * 0.42, y - s * 1.45 + i * s * 0.19); g.stroke(); }
  rr(g, x - s * 0.14, y - s * 1.55, s * 0.28, s * 0.12, s * 0.04, '#23262b');
}
function dish(g, x, y, s) { g.strokeStyle = '#666'; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 0.5); g.stroke(); g.save(); g.translate(x, y - s * 0.6); g.rotate(-0.6); g.beginPath(); g.ellipse(0, 0, s * 0.5, s * 0.22, 0, 0, TAU); g.fillStyle = '#e9edf0'; g.fill(); g.strokeStyle = '#8a9299'; g.lineWidth = s * 0.05; g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.4); g.stroke(); g.restore(); }
function keke(g, x, y, s) { // a yellow keke, parked. x, y = the ground under its middle; s = its length
  const k = s / 100; g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 1, 52, 6, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-44, -12); g.lineTo(-44, -44); g.quadraticCurveTo(-42, -66, -18, -68); g.lineTo(22, -68); g.quadraticCurveTo(36, -66, 42, -40); g.lineTo(50, -24); g.lineTo(50, -12); g.closePath(); g.fillStyle = '#ffc914'; g.fill(); g.strokeStyle = '#2a1e16'; g.lineWidth = 2.2; g.stroke();
  g.fillStyle = '#2a1e16'; g.fillRect(-44, -30, 94, 5); rr(g, -34, -60, 26, 24, 4, '#bfe6ff', '#2a1e16', 2); rr(g, -2, -60, 30, 24, 4, '#bfe6ff', '#2a1e16', 2); g.beginPath(); g.moveTo(30, -62); g.lineTo(44, -34); g.lineTo(30, -34); g.closePath(); g.fillStyle = '#bfe6ff'; g.fill(); g.stroke();
  g.fillStyle = '#e4572e'; g.fillRect(46, -22, 5, 6); for (const wx of [-26, 36]) { g.beginPath(); g.arc(wx, -8, 10, 0, TAU); g.fillStyle = '#2a1e16'; g.fill(); g.beginPath(); g.arc(wx, -8, 4, 0, TAU); g.fillStyle = '#c9c9c9'; g.fill(); }
  g.restore();
}
function pot(g, x, y, s, leaf) { g.fillStyle = leaf; for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y - s * 0.55); g.rotate(-1 + i * 0.5); g.beginPath(); g.ellipse(0, -s * 0.5, s * 0.16, s * 0.52, 0, 0, TAU); g.fill(); g.restore(); } g.beginPath(); g.moveTo(x - s * 0.34, y - s * 0.6); g.lineTo(x + s * 0.34, y - s * 0.6); g.lineTo(x + s * 0.24, y); g.lineTo(x - s * 0.24, y); g.closePath(); g.fillStyle = '#c8553d'; g.fill(); g.fillStyle = '#a8432f'; g.fillRect(x - s * 0.37, y - s * 0.66, s * 0.74, s * 0.12); }

/** Paints the compound on g (W x H CSS pixels); gy = where the ground begins. */
export function paintCompound(g, W, H, gy) {
  const R = rng(20261222), u = Math.min(W, H) / 100, wallH = Math.max(36, H * 0.075), wy = gy - wallH;
  let sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#58b7ee'); sky.addColorStop(0.6, '#bfe4f6'); sky.addColorStop(1, '#ffe7c2'); g.fillStyle = sky; g.fillRect(0, 0, W, gy);
  g.fillStyle = 'rgba(255,246,214,.9)'; g.beginPath(); g.arc(W * 0.6, gy * 0.42, u * 9, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,246,214,.35)'; g.beginPath(); g.arc(W * 0.6, gy * 0.42, u * 15, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)'; for (const [cx, cy, s] of [[0.18, 0.1, 1], [0.8, 0.2, 0.8], [0.5, 0.06, 0.6]]) for (const [dx, dy, r] of [[0, 0, 5], [5, 1, 4], [-5, 1, 3.6], [1.5, -3, 3.6]]) { g.beginPath(); g.arc(W * cx + dx * u * s, gy * cy + dy * u * s, r * u * s, 0, TAU); g.fill(); }
  // the far city: towers and a mast
  for (let i = 0, x = -10; x < W; i++) { const w = u * (7 + R() * 9), h = gy * (0.16 + R() * 0.3); g.fillStyle = i % 2 ? '#a7c6dc' : '#b9d3e4'; g.fillRect(x, wy - h, w, h); g.fillStyle = 'rgba(255,255,255,.35)'; for (let yy = wy - h + u * 2; yy < wy - u * 2; yy += u * 3.2) g.fillRect(x + w * 0.2, yy, w * 0.6, u * 1.1); x += w + u * (1 + R() * 4); }
  const mx = W * 0.52, mt = gy * 0.2; g.strokeStyle = '#8a4f4f'; g.lineWidth = Math.max(1, u * 0.5); g.beginPath(); g.moveTo(mx - u * 3.4, wy); g.lineTo(mx, mt); g.lineTo(mx + u * 3.4, wy); for (let i = 1; i < 7; i++) { const k = i / 7, yy = mt + (wy - mt) * k, hw = u * 3.4 * k; g.moveTo(mx - hw, yy); g.lineTo(mx + hw, yy); } g.stroke(); g.fillStyle = '#e4572e'; g.beginPath(); g.arc(mx, mt, u * 0.9, 0, TAU); g.fill();
  // the two blocks of flats
  const lw = W * 0.4, lh = gy * 0.74, rw = W * 0.36, rh = gy * 0.6;
  block(g, -W * 0.03, wy - lh + wallH * 0.5, lw, lh, { wall: '#f6d9a5', band: '#c97b4a', trim: '#8c4a2f', floors: Math.max(3, Math.round(lh / (u * 15))), cols: 3 }, R);
  tank(g, W * 0.1, wy - lh + wallH * 0.5 - 5, u * 9); dish(g, W * 0.27, wy - lh + wallH * 0.5 - 5, u * 5);
  block(g, W * 0.67, wy - rh + wallH * 0.5, rw, rh, { wall: '#9fd8cb', band: '#2a9d8f', trim: '#1f6f66', floors: Math.max(3, Math.round(rh / (u * 15))), cols: 3 }, R);
  tank(g, W * 0.9, wy - rh + wallH * 0.5 - 5, u * 8); dish(g, W * 0.75, wy - rh + wallH * 0.5 - 5, u * 5);
  // the compound wall with its painted band, and the gate
  g.fillStyle = '#f3ead8'; g.fillRect(0, wy, W, wallH); g.fillStyle = '#d8ccb4'; g.fillRect(0, wy, W, wallH * 0.12); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, gy - wallH * 0.12, W, wallH * 0.12);
  const by = wy + wallH * 0.28, bh = wallH * 0.44, tw = bh * 0.9; g.save(); g.beginPath(); g.rect(0, by, W, bh); g.clip(); g.fillStyle = '#1d3a8a'; g.fillRect(0, by, W, bh);
  for (let i = 0, x = -tw; x < W + tw; i++, x += tw) { g.fillStyle = ['#ffd23f', '#e4572e', '#7df0c8', '#fff'][i % 4]; g.beginPath(); if (i % 2) { g.moveTo(x, by + bh); g.lineTo(x + tw / 2, by); g.lineTo(x + tw, by + bh); } else { g.moveTo(x, by); g.lineTo(x + tw / 2, by + bh); g.lineTo(x + tw, by); } g.closePath(); g.fill(); g.fillStyle = '#1d3a8a'; g.beginPath(); g.arc(x + tw / 2, by + bh / 2, bh * 0.13, 0, TAU); g.fill(); } g.restore();
  const gx = W * 0.44, gw = Math.min(W * 0.22, wallH * 2.3), gh = wallH * 1.25; g.fillStyle = '#8c4a2f'; g.fillRect(gx - 6, gy - gh - 6, 8, gh + 6); g.fillRect(gx + gw - 2, gy - gh - 6, 8, gh + 6); rr(g, gx, gy - gh, gw, gh, 3, '#2b2d42');
  g.strokeStyle = '#f2b33d'; g.lineWidth = Math.max(1.5, u * 0.45); g.beginPath(); for (let i = 1; i < 8; i++) { const x = gx + i * gw / 8; g.moveTo(x, gy - gh + 5); g.lineTo(x, gy - 4); } g.moveTo(gx + 3, gy - gh * 0.55); g.lineTo(gx + gw - 3, gy - gh * 0.55); g.stroke();
  // the ground: paving, lighter where the sun falls
  const gr = g.createLinearGradient(0, gy, 0, H); gr.addColorStop(0, '#e2c9a4'); gr.addColorStop(1, '#cfae82'); g.fillStyle = gr; g.fillRect(0, gy, W, H - gy);
  g.strokeStyle = 'rgba(120,84,50,.16)'; g.lineWidth = 1; for (let r = 0, y = gy + 2; y < H; r++) { const rh2 = u * (2.2 + r * 0.55), bw = rh2 * 2.2; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); for (let x = (r % 2) * bw / 2 - bw; x < W; x += bw) { g.moveTo(x, y); g.lineTo(x, y + rh2); } g.stroke(); y += rh2; }
  g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, gy, W, u * 1.6);
  // along the wall: plants, the keke, a washing line
  pot(g, W * 0.37, gy + u * 2, u * 7, '#2d8f5b'); pot(g, W * 0.72, gy + u * 2, u * 6, '#3fa46a'); pot(g, W * 0.95, gy + u * 2.5, u * 7.5, '#2d8f5b');
  keke(g, W * 0.17, gy + u * 4, Math.min(W * 0.3, u * 30));
  const lx0 = W * 0.7, lx1 = W * 1.02, ly = wy - wallH * 0.25; g.strokeStyle = '#5b4636'; g.lineWidth = Math.max(2, u * 0.7); g.beginPath(); g.moveTo(lx0, gy + u); g.lineTo(lx0, ly - u * 2); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(lx0, ly); g.quadraticCurveTo((lx0 + lx1) / 2, ly + u * 2.5, lx1, ly); g.stroke();
  [['#b5179e', '#ffd23f'], ['#1d7ecb', '#fff'], ['#e4572e', '#2b2d42']].forEach(([a, b], i) => { const x = lx0 + u * 2.5 + i * u * 8, y = ly + u * 1.2, w = u * 6.5, h = u * (8 + (i % 2) * 2); g.fillStyle = a; g.fillRect(x, y, w, h); g.fillStyle = b; for (let p = 0; p < 6; p++) { g.beginPath(); g.arc(x + w * (0.25 + 0.5 * (p % 2)), y + h * (0.18 + 0.3 * Math.floor(p / 2)), w * 0.1, 0, TAU); g.fill(); } });
  // chalk hopscotch
  g.save(); g.translate(W * 0.8, gy + (H - gy) * 0.12); g.transform(1, 0, -0.5, 0.42, 0, 0); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(1.5, u * 0.6); const q = u * 6.5; for (const [cx, cy] of [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4]]) g.strokeRect(cx * q - q / 2, cy * q, q, q); g.restore();
}

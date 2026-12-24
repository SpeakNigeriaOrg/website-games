// The family and their courtyard. Each side of the family wears its own cloth, as families do for an occasion (aṣọ ẹbí).
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, INK = '#3a2118';
export const CLOTH = { baba: ['#2f5fb3', '#8fc1f0', '#1f3f7d'], iya: ['#e07b1f', '#ffd768', '#a84a12'] }, SKIN = ['#7a4a30', '#8d5638', '#6a3d28', '#9a6242'];
// The patterned cloth is some forty small shapes: painted once for each size, then reused (it was most of the cost of a frame).
const robes = new Map();
function robe(sex, side, k) {
  const key = sex + side + k; if (robes.has(key)) return robes.get(key);
  const c = document.createElement('canvas'), g = c.getContext('2d'), [main, pat, dark] = CLOTH[side]; c.width = 68 * k; c.height = 74 * k; g.scale(k, k); g.translate(34, 68); g.lineWidth = 2; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round';
  g.beginPath(); if (sex === 'm') { g.moveTo(-12, -62); g.quadraticCurveTo(-29, -38, -24, -7); g.quadraticCurveTo(0, -1, 24, -7); g.quadraticCurveTo(29, -38, 12, -62); g.closePath(); } else { g.moveTo(-11, -62); g.quadraticCurveTo(-19, -48, -14, -40); g.quadraticCurveTo(-23, -20, -19, -5); g.quadraticCurveTo(0, 0, 19, -5); g.quadraticCurveTo(23, -20, 14, -40); g.quadraticCurveTo(19, -48, 11, -62); g.closePath(); } g.fillStyle = main; g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = pat; for (let r = 0; r < 6; r++) for (let c = -3; c <= 3; c++) { const px = c * 10 + (r % 2 ? 5 : 0), py = -57 + r * 10; if (side === 'baba') { g.beginPath(); g.moveTo(px, py - 3); g.lineTo(px + 3, py); g.lineTo(px, py + 3); g.lineTo(px - 3, py); g.fill(); } else { g.beginPath(); g.arc(px, py, 2.7, 0, TAU); g.fill(); } } if (sex === 'f') { g.fillStyle = dark; g.fillRect(-30, -43, 60, 5); } g.restore();
  robes.set(key, c); return c;
}
/** One person, feet at (x, y), h tall. o: { sex, old, side, skin, t, wave 0-1, joy 0-1, blink, glow } */
export function person(g, x, y, h, o) {
  const [main, pat, dark] = CLOTH[o.side], skin = SKIN[o.skin % 4], u = h / 100, b = Math.sin(o.t * 2.2 + o.skin * 2) * 0.6, L = Math.max(1.6, u * 2); g.save(); g.translate(x, y - (o.joy ? Math.abs(Math.sin(o.t * 9)) * 9 * u * o.joy : 0)); g.scale(u, u); g.lineWidth = L / u; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round';
  const f = (c) => { g.fillStyle = c; g.fill(); g.stroke(); }, el = (px, py, rx, ry = rx, r = 0) => { g.beginPath(); g.ellipse(px, py, rx, ry, r, 0, TAU); };
  g.fillStyle = 'rgba(60,30,10,.22)'; el(0, 1, 27, 5); g.fill(); if (o.glow) { g.fillStyle = `rgba(255,244,170,${0.8 * o.glow})`; el(0, -50, 40, 62); g.fill(); }
  for (const d of [-1, 1]) { el(d * 8, -2, 7, 3.6); f('#4a2a1a'); }
  // the arm that waves goes up beside the head
  const arm = (d, up) => { const hx = d * mix(27, 32, up), hy = mix(-30, -78, up) + (up ? Math.sin(o.t * 11) * 3 * up : 0); g.beginPath(); g.moveTo(d * 13, -56); g.quadraticCurveTo(d * mix(30, 32, up), mix(-50, -50, up), hx, hy); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = main; g.stroke(); g.lineWidth = L / u; g.strokeStyle = INK; el(hx, hy, 5); f(skin); };
  arm(-1, 0); if (!o.wave) arm(1, 0);
  { const k = g.getTransform().a, r = robe(o.sex, o.side, Math.min(8, Math.max(1, Math.ceil(k)))); g.drawImage(r, -34, -68, 68, 74); }
  if (o.sex === 'm') { g.beginPath(); g.moveTo(-6, -62); g.lineTo(0, -46); g.lineTo(6, -62); g.strokeStyle = pat; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = INK; g.lineWidth = L / u; }
  if (o.wave) arm(1, o.wave);
  g.translate(0, b); const HY = -77; for (const d of [-1, 1]) { el(d * 15.5, HY + 1, 3.6, 4.4); f(skin); }
  if (o.old && o.sex === 'f') { el(0, HY - 3, 17.4, 16.6); f('#d9d4cd'); } el(0, HY, 15.6, 16); f(skin);
  if (o.sex === 'm') { if (o.old) { g.beginPath(); g.moveTo(-14, HY + 3); g.quadraticCurveTo(-13, HY + 21, 0, HY + 22); g.quadraticCurveTo(13, HY + 21, 14, HY + 3); g.quadraticCurveTo(9, HY + 10, 0, HY + 7.5); g.quadraticCurveTo(-9, HY + 10, -14, HY + 3); f('#f3efe8'); } g.beginPath(); g.moveTo(-15.5, HY - 5); g.lineTo(-13, HY - 19); g.quadraticCurveTo(0, HY - 27, 17, HY - 17); g.lineTo(15.5, HY - 5); g.quadraticCurveTo(0, HY - 10, -15.5, HY - 5); f(dark); g.strokeStyle = pat; g.beginPath(); g.moveTo(-13.6, HY - 9.5); g.quadraticCurveTo(0, HY - 14, 14.6, HY - 9.5); g.stroke(); g.strokeStyle = INK; }
  else { g.beginPath(); g.moveTo(-16.5, HY - 3); g.quadraticCurveTo(-29, HY - 21, -11, HY - 25); g.quadraticCurveTo(2, HY - 37, 14, HY - 25); g.quadraticCurveTo(32, HY - 23, 16.5, HY - 3); g.quadraticCurveTo(0, HY - 12, -16.5, HY - 3); f(main); g.strokeStyle = pat; for (const k of [-0.6, 0, 0.6]) { g.beginPath(); g.moveTo(k * 20, HY - 8.5); g.quadraticCurveTo(k * 26 + 3, HY - 18, k * 16 + 4, HY - 26); g.stroke(); } g.strokeStyle = INK; for (const d of [-1, 1]) { el(d * 16.5, HY + 8, 2.2); f('#ffd23f'); } }
  const shut = o.blink || o.joy > 0.3; for (const d of [-1, 1]) if (shut) { g.beginPath(); g.arc(d * 6, HY + 1.6, 2.7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { el(d * 6, HY, 1.9, 2.5); g.fillStyle = INK; g.fill(); }
  if (o.old) { g.lineWidth = 1.4; for (const d of [-1, 1]) { el(d * 6, HY, 4.9); g.stroke(); } g.beginPath(); g.moveTo(-1.2, HY); g.lineTo(1.2, HY); g.stroke(); g.lineWidth = L / u; }
  g.fillStyle = 'rgba(214,92,70,.35)'; for (const d of [-1, 1]) { el(d * 9.5, HY + 5.4, 2.8, 1.9); g.fill(); } g.beginPath(); if (o.joy > 0.3) { g.moveTo(-5, HY + 6); g.quadraticCurveTo(0, HY + 14, 5, HY + 6); g.closePath(); f('#fff'); } else { g.arc(0, HY + 4.4, 4.4, 0.3, Math.PI - 0.3); g.stroke(); } g.restore();
}
/** The courtyard: a warm wall, bunting, and three steps on each side of the family. L: { W, H, wide, cx: [2], rows: [older, parent, younger], stepW, h } */
export function courtyard(c, L) {
  const g = c.getContext('2d'), { W, H } = L; let k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#fbe7bd'); k.addColorStop(1, '#f0c58a'); g.fillStyle = k; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(190,110,60,.13)'; for (let r = 0; r < H / 34; r++) for (let q = -1; q < W / 74; q++) g.fillRect(q * 74 + (r % 2 ? 37 : 0) + 2, r * 34 + 2, 70, 30);
  const y0 = L.wide ? 64 : H * 0.085; g.strokeStyle = '#8a5a33'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(W / 2, y0 + 44, W, y0); g.stroke(); const n = Math.floor(W / 40); for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, x = q * W, y = y0 + 44 * 2 * q * (1 - q); g.fillStyle = ['#e4572e', '#f2b33d', '#29a36a', '#3f7cd9', '#b05ad6'][i % 5]; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.lineTo(x, y + 24); g.fill(); }
}
export function step(g, x, y, w, side, h, lit) { const [main, pat, dark] = CLOTH[side]; g.fillStyle = dark; g.beginPath(); g.roundRect(x - w / 2, y - 4, w, h, 10); g.fill(); g.fillStyle = lit ? '#fff3a8' : pat; g.beginPath(); g.roundRect(x - w / 2, y - 7, w, 13, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); void main; }

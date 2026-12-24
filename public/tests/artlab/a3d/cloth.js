// Painted things: faces, cloth prints, hand-painted sign letters. All canvas, no fonts, no files.
import { canvasTex, rng, lerp, clamp } from './kit.js';

// ---------------------------------------------------------------- faces. Unit head space: x right, y up, 1 = half a head.
const FW = 2.1, X0 = 1.05, Y0 = 1.15;
export const faceUV = (x, y) => [(x + X0) / FW, (y + Y0) / FW];
const shade = (h, m, a = 1) => { const n = parseInt(h.slice(1), 16), f = v => Math.round(clamp(v * m, 0, 255)); return `rgba(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)},${a})`; };
const rgba = (h, a) => shade(h, 1, a);
export const EXPR = {
  calm: { open: .96, brow: [0, 0, 0], mouth: 'smile', look: [0, 0] },
  happy: { open: .9, low: .34, brow: [.05, .03, .03], mouth: 'open', look: [0, .02] },
  laugh: { open: 0, arc: 1, brow: [.06, .03, .05], mouth: 'big', look: [0, 0] },
  surprised: { open: 1.2, brow: [.15, .1, .05], mouth: 'oh', look: [0, .02], small: .88 },
  sad: { open: .8, brow: [.11, -.07, -.04], mouth: 'sad', look: [0, -.09], wet: 1, slant: -.1 },
  thinking: { open: .9, brow: [.0, .02, .0], browR: [.13, .08, .05], mouth: 'side', look: [.09, .1] },
  chew: { open: .9, low: .22, brow: [.04, .02, .02], mouth: 'chew', look: [0, -.06] },
  blink: { open: 0, brow: [-.01, 0, 0], mouth: 'smile', look: [0, 0] },
  soft: { open: .82, low: .18, brow: [.03, -.01, .02], mouth: 'smile', look: [0, 0] },
};
export function faceTex(F, ex, size = 512) { return canvasTex(size, size, (c) => paintFace(c, size, F, { ...EXPR.calm, ...(typeof ex === 'string' ? EXPR[ex] : ex) })); }
function paintFace(c, S, F, e) {
  const k = S / FW, sk = F.skin; c.fillStyle = sk; c.fillRect(0, 0, S, S); c.setTransform(k, 0, 0, -k, S * X0 / FW, S - S * Y0 / FW); c.lineCap = c.lineJoin = 'round';
  const blob = (x, y, rx, ry, col, a, hard = 0) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, hard, 0, 0, 1); g.addColorStop(0, rgba(col, a)); g.addColorStop(.5, rgba(col, a * .55)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
  const warm = F.warm || '#c4442e', deep = F.deep || '#2a120c', lite = F.lite || '#e0a070';
  // modelling of the skin: warm cheeks and nose, lighter centre, deeper sockets
  blob(0, .42, .62, .34, lite, .20); blob(0, -.2, .17, .26, lite, .22); blob(0, -.80, .26, .14, lite, .16);
  for (const s of [-1, 1]) { blob(s * .55, -.36, .33, .25, warm, F.blush ?? .36); blob(s * F.ex, F.ey + .02, F.ew * 1.75, F.eh * 1.75, deep, .26); blob(s * .5, -.24, .16, .08, lite, .22); }
  blob(0, -.28, .22, .13, warm, .20); blob(0, -.37, .17, .05, deep, .24);
  for (const s of [-1, 1]) blob(s * .075, -.335, .05, .03, '#1a0806', .62); // nostrils
  if (F.age) { c.lineWidth = .016; c.strokeStyle = shade(sk, .55, .55); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .24, -.30); c.quadraticCurveTo(s * .43, -.42, s * .42, -.62); c.stroke(); c.lineWidth = .011; for (const q of [-.05, .0, .05]) { c.beginPath(); c.moveTo(s * (F.ex + F.ew * 1.12), F.ey + q * .8 - .02); c.quadraticCurveTo(s * (F.ex + F.ew * 1.3), F.ey + q * 1.5 - .02, s * (F.ex + F.ew * 1.55), F.ey + q * 2.3 - .03); c.stroke(); } c.beginPath(); c.moveTo(s * (F.ex - F.ew * .7), F.ey - F.eh * 1.35); c.quadraticCurveTo(s * F.ex, F.ey - F.eh * 1.75, s * (F.ex + F.ew * .8), F.ey - F.eh * 1.3); c.stroke(); } c.strokeStyle = shade(sk, .6, .3); for (const q of [.40, .47]) { c.beginPath(); c.moveTo(-.3, q); c.quadraticCurveTo(0, q + .035, .3, q); c.stroke(); } }
  // eyes
  for (const s of [-1, 1]) {
    const w = F.ew, h = F.eh * Math.min(e.open, 1.25), low = (e.low || 0) * F.eh; c.save(); c.translate(s * F.ex, F.ey); c.scale(s, 1); if (e.slant) c.rotate(e.slant);
    if (e.open < .12) { // closed or laughing
      const up = e.arc ? 1 : -1; c.strokeStyle = '#1b0b08'; c.lineWidth = .052; c.beginPath(); c.moveTo(-w * .95, up > 0 ? -.05 : .02); c.quadraticCurveTo(0, up * F.eh * (e.arc ? 1.15 : .75), w * .98, up > 0 ? -.05 : .03); c.stroke();
      if (F.lash) { c.lineWidth = .028; for (const [a, b, d, f] of [[w * .92, 0, w * 1.24, .02 * up - .03], [w * .72, up * .05, w * 1.02, up * .05 - .085]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, f, d, f); c.stroke(); } }
      c.strokeStyle = shade(sk, .5, .5); c.lineWidth = .014; c.beginPath(); c.moveTo(-w * .8, F.eh * .62); c.quadraticCurveTo(0, F.eh * 1.25, w * .95, F.eh * .55); c.stroke(); c.restore(); continue;
    }
    const lid = () => { c.moveTo(-w, -.10 * F.eh); c.bezierCurveTo(-w * .78, h * 1.12, w * .45, h * 1.42, w, .16 * F.eh); }, under = () => c.bezierCurveTo(w * .78, -F.eh * 1.02 + low, -w * .5, -F.eh * 1.2 + low, -w, -.10 * F.eh);
    c.save(); c.beginPath(); lid(); under(); c.closePath(); c.save(); c.clip();
    let g = c.createLinearGradient(0, h, 0, -F.eh); g.addColorStop(0, '#b9a79f'); g.addColorStop(.35, '#efe6dd'); g.addColorStop(1, '#fbf5ec'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); blob(-w * .98, -.02, .07, .07, '#b0564a', .55);
    const lx = (e.look?.[0] || 0) * s - .012, ly = (e.look?.[1] || 0) - .005 + low * .25, R = (F.iris || .165) * (e.small || 1);
    c.save(); c.translate(lx, ly); c.fillStyle = '#160805'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); g = c.createRadialGradient(0, -R * .35, R * .1, 0, 0, R * .94); g.addColorStop(0, F.irisC || '#6e3716'); g.addColorStop(.55, '#3d1b0c'); g.addColorStop(1, '#1a0a06'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * .92, 0, 7); c.fill();
    c.fillStyle = '#0b0403'; c.beginPath(); c.arc(0, 0, R * .5, 0, 7); c.fill(); blob(0, -R * .55, R * .62, R * .32, '#b8682f', .55); c.restore();
    g = c.createLinearGradient(0, h * 1.02, 0, h * .30); g.addColorStop(0, 'rgba(30,10,12,.75)'); g.addColorStop(1, 'rgba(30,10,12,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    c.fillStyle = '#fffdf6'; c.beginPath(); c.ellipse(lx - s * R * .36, ly + R * .40, R * .22, R * .26, 0, 0, 7); c.fill(); c.globalAlpha = .75; c.beginPath(); c.arc(lx + s * R * .42, ly - R * .42, R * .12, 0, 7); c.fill(); c.globalAlpha = 1;
    if (e.wet) { blob(0, -F.eh * .72, w * .8, .06, '#ffffff', .8); }
    c.restore(); c.restore();
    // lids: a weighted upper line, a whisper below
    c.fillStyle = '#1b0b08'; c.beginPath(); c.moveTo(-w * 1.01, -.13 * F.eh); c.bezierCurveTo(-w * .78, h * 1.12, w * .45, h * 1.42, w * 1.02, .14 * F.eh); if (F.lash) c.quadraticCurveTo(w * 1.16, .2 * F.eh, w * 1.34, .42 * F.eh); else c.lineTo(w * 1.09, .2 * F.eh); c.bezierCurveTo(w * .62, h * 1.72, -w * .72, h * 1.45, -w * 1.01, -.13 * F.eh); c.fill();
    if (F.lash) { c.strokeStyle = '#1b0b08'; c.lineWidth = .024; c.beginPath(); c.moveTo(w * .8, h * .62); c.quadraticCurveTo(w * 1.05, h * .78, w * 1.2, h * 1.0); c.stroke(); }
    c.strokeStyle = shade(sk, .42, .65); c.lineWidth = .013; c.beginPath(); c.moveTo(w * .96, .06 * F.eh); under(); c.stroke();
    c.strokeStyle = shade(sk, .5, .7); c.lineWidth = .017; c.beginPath(); c.moveTo(-w * .75, h * .98); c.bezierCurveTo(-w * .3, h * 1.52, w * .5, h * 1.62, w * 1.02, h * .72); c.stroke();
    blob(0, h * 1.5, w * .8, .07, lite, .16); c.restore();
  }
  // brows: tapered strokes
  for (const s of [-1, 1]) { const b = (s < 0 && e.browR) || e.brow, y = F.by, w = F.bw || .2, t = F.bt || .034; c.save(); c.translate(s * F.ex, 0); c.scale(s, 1); c.fillStyle = F.browC || '#1d0f0b'; const a = [-w * 1.0, y - .03 + b[0]], m = [w * .1, y + .075 + b[2] + b[1] * .5], z = [w * 1.12, y - .005 + b[1]]; c.beginPath(); c.moveTo(a[0], a[1] - t * .7); c.quadraticCurveTo(m[0], m[1] - t * .6, z[0], z[1]); c.quadraticCurveTo(m[0], m[1] + t * 1.5, a[0] + .01, a[1] + t * .9); c.quadraticCurveTo(a[0] - .03, a[1], a[0], a[1] - t * .7); c.globalAlpha = .92; c.fill(); c.restore(); }
  // mouth
  const my = F.my, mw = F.mw, lip = F.lip || '#8e3f35', lipD = shade(lip, .55); c.save(); c.translate(0, my); const line = (w) => { c.strokeStyle = '#2a0d0c'; c.lineWidth = w; };
  const teethMouth = (w, top, bot, tongue) => { const p = () => { c.beginPath(); c.moveTo(-w, top); c.quadraticCurveTo(0, top - .055, w, top); c.bezierCurveTo(w * .85, bot * 1.05, -w * .85, bot * 1.05, -w, top); c.closePath(); };
    c.save(); p(); c.strokeStyle = lip; c.lineWidth = .075; c.stroke(); p(); const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#2a0709'); g.addColorStop(1, '#5e1518'); c.fillStyle = g; c.fill(); c.clip(); c.fillStyle = '#c4564f'; c.beginPath(); c.ellipse(0, bot * .86, w * .56, Math.abs(bot) * .42, 0, 0, 7); c.fill(); blob(-.02, bot * .66, w * .3, .04, '#f0a09a', .7);
    c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-w * 1.1, top + .05); c.lineTo(w * 1.1, top + .05); c.lineTo(w * .86, top - .055); c.quadraticCurveTo(0, top - .135, -w * .86, top - .055); c.fill(); if (F.gap) { c.fillStyle = '#5a2320'; c.fillRect(-.009, top - .12, .018, .12); } c.restore();
    for (const s of [-1, 1]) { line(.02); c.beginPath(); c.moveTo(s * w * .97, top - .012); c.quadraticCurveTo(s * w * 1.08, top + .02, s * w * 1.12, top + .055); c.stroke(); } blob(0, bot * .82 - .055, w * .5, .035, '#f0a890', .35); };
  if (e.mouth === 'smile') { blob(0, -.065, mw * .7, .075, lip, .85, .2); blob(0, .03, mw * .75, .05, lip, .6, .2); line(.026); c.beginPath(); c.moveTo(-mw, .045); c.bezierCurveTo(-mw * .5, -.055, mw * .5, -.055, mw, .045); c.stroke(); for (const s of [-1, 1]) { c.lineWidth = .02; c.beginPath(); c.moveTo(s * mw, .045); c.quadraticCurveTo(s * mw * 1.08, .06, s * mw * 1.12, .09); c.stroke(); } blob(0, -.075, mw * .4, .025, '#f0b09a', .4); }
  if (e.mouth === 'open') teethMouth(mw * 1.05, .05, -.2); if (e.mouth === 'big') teethMouth(mw * 1.22, .07, -.29);
  if (e.mouth === 'oh') { c.fillStyle = lip; c.beginPath(); c.ellipse(0, -.03, .125, .15, 0, 0, 7); c.fill(); c.fillStyle = '#35090c'; c.beginPath(); c.ellipse(0, -.03, .08, .105, 0, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#b94c46'; c.beginPath(); c.ellipse(0, -.12, .07, .05, 0, 0, 7); c.fill(); c.restore(); }
  if (e.mouth === 'sad') { blob(0, -.045, mw * .62, .085, lip, .95, .25); blob(0, .03, mw * .6, .05, lip, .6, .2); line(.026); c.beginPath(); c.moveTo(-mw * .74, -.055); c.bezierCurveTo(-mw * .35, .05, mw * .35, .05, mw * .74, -.055); c.stroke(); blob(0, -.15, mw * .5, .03, deep, .4); }
  if (e.mouth === 'side') { c.translate(.07, 0); blob(0, -.05, mw * .5, .06, lip, .9, .2); blob(0, .03, mw * .5, .045, lip, .6, .2); line(.027); c.beginPath(); c.moveTo(-mw * .55, -.01); c.quadraticCurveTo(0, .0, mw * .62, .05); c.stroke(); }
  if (e.mouth === 'chew') { blob(0, -.05, mw * .6, .075, lip, .9, .2); blob(0, .035, mw * .55, .05, lip, .6, .2); line(.026); c.beginPath(); c.moveTo(-mw * .7, .03); c.bezierCurveTo(-mw * .3, -.04, mw * .3, -.04, mw * .75, .055); c.stroke(); c.fillStyle = '#e0702c'; c.beginPath(); c.arc(mw * .72, -.05, .018, 0, 7); c.fill(); }
  c.restore();
}

// ---------------------------------------------------------------- cloth prints (tiling)
const rep = { repeat: true };
export const gingham = (a = '#fdf6ee', b = '#e2574c', n = 4) => canvasTex(256, 256, (c, S) => { c.fillStyle = a; c.fillRect(0, 0, S, S); const s = S / n / 2; c.fillStyle = b; c.globalAlpha = .5; for (let i = 0; i < n; i++) { c.fillRect(i * 2 * s, 0, s, S); c.fillRect(0, i * 2 * s, S, s); } }, rep);
export const adire = (dark = '#22336b', mid = '#4666a6', lite = '#e9ecec') => canvasTex(512, 512, (c, S) => {
  const R = rng(5); c.fillStyle = dark; c.fillRect(0, 0, S, S); for (let i = 0; i < 60; i++) { const x = R() * S, y = R() * S, r = 20 + R() * 50; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, 'rgba(120,150,210,.16)'); g.addColorStop(1, 'rgba(120,150,210,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); } }
  const q = S / 2; c.strokeStyle = lite; c.fillStyle = lite; c.lineCap = 'round'; const wob = () => (R() - .5) * 2.5;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.save(); c.translate(i * q + q / 2, j * q + q / 2); c.lineWidth = 6; c.strokeStyle = mid; c.strokeRect(-q / 2, -q / 2, q, q); c.strokeStyle = lite; for (let d = -q / 2 + 12; d < q / 2; d += 24) { for (const s of [-1, 1]) { c.beginPath(); c.arc(d, s * (q / 2 - 11) + wob(), 4.6, 0, 7); c.arc(s * (q / 2 - 11) + wob(), d, 4.6, 0, 7); c.fill(); } }
    if ((i + j) % 2 === 0) { c.lineWidth = 9; for (const r of [84, 60, 36]) { c.beginPath(); c.arc(wob(), wob(), r, 0, 7); c.stroke(); } c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); for (let a = 0; a < 12; a++) { c.save(); c.rotate(a * Math.PI / 6); c.lineWidth = 5; c.beginPath(); c.moveTo(0, 63); c.lineTo(0, 80); c.stroke(); c.restore(); } }
    else { for (let a = 0; a < 4; a++) { c.save(); c.rotate(a * Math.PI / 2 + Math.PI / 4); c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(44, 40, 34, 96, 0, 122); c.bezierCurveTo(-34, 96, -44, 40, 0, 12); c.lineWidth = 8; c.stroke(); c.lineWidth = 5; for (const y of [38, 58, 78]) { c.beginPath(); c.moveTo(-15, y + 9); c.lineTo(0, y); c.lineTo(15, y + 9); c.stroke(); } c.restore(); } } c.restore(); }
}, rep);
export const ankara = (bg = '#e8843a', a = '#1d6d73', b = '#fbe6bd', d = '#7a2233') => canvasTex(512, 512, (c, S) => {
  c.fillStyle = bg; c.fillRect(0, 0, S, S); const fl = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = b; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.beginPath(); c.ellipse(0, 72, 30, 48, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = a; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.beginPath(); c.ellipse(0, 72, 18, 35, 0, 0, 7); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(0, 86, 6, 0, 7); c.fill(); c.fillStyle = a; c.restore(); } c.fillStyle = d; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.restore(); };
  c.fillStyle = d; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { c.beginPath(); c.arc(i * 32 + 16, j * 32 + (i % 2) * 16 + 8, 4, 0, 7); c.fill(); }
  fl(S / 4, S / 4, .95); fl(S * 3 / 4, S * 3 / 4, .95); for (const [x, y] of [[S * 3 / 4, S / 4], [S / 4, S * 3 / 4]]) { c.save(); c.translate(x, y); c.strokeStyle = a; c.lineWidth = 12; for (const r of [70, 44]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.fillStyle = b; c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fill(); c.restore(); }
}, rep);
export const asoOke = (a = '#dd9a2b', b = '#8c2f4a', d = '#f6d995') => canvasTex(256, 256, (c, S) => { c.fillStyle = a; c.fillRect(0, 0, S, S); for (const [x, w, k] of [[0, 14, b], [18, 4, d], [60, 6, d], [96, 22, b], [102, 3, d], [112, 3, d], [150, 6, d], [186, 10, b], [226, 4, d]]) { c.fillStyle = k; c.fillRect(0, x, S, w); } c.globalAlpha = .10; for (let i = 0; i < S; i += 4) { c.fillStyle = i % 8 ? '#000' : '#fff'; c.fillRect(i, 0, 2, S); } }, rep);
export const asoPlum = () => asoOke('#a92c57', '#f0b63c', '#f7cf7a');
export const leafPrint = (bg = '#2f7f79', a = '#f2c14e', b = '#f7ead0') => canvasTex(256, 256, (c, S) => { c.fillStyle = bg; c.fillRect(0, 0, S, S); for (const [x, y, r] of [[64, 64, .6], [192, 192, .6], [192, 64, -.6], [64, 192, -.6]]) { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = a; c.beginPath(); c.moveTo(0, -50); c.bezierCurveTo(34, -20, 26, 30, 0, 50); c.bezierCurveTo(-26, 30, -34, -20, 0, -50); c.fill(); c.strokeStyle = bg; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, 44); c.stroke(); c.fillStyle = b; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 42, 8, 6, 0, 7); c.fill(); } c.restore(); } }, rep);

// ---------------------------------------------------------------- hand-painted sign letters: strokes in a 0..1 box, drawn with a loaded brush
const G = {
  I: [.34, [[.17, 0], [.17, 1]]], L: [.62, [[.12, 0], [.12, 1], [.56, 1]]], E: [.64, [[.12, 0], [.12, 1], [.58, 1]], [[.12, 0], [.56, 0]], [[.12, .49], [.48, .49]]],
  O: [.86, 'O'], J: [.6, [[.46, 0], [.46, .74], [.4, .93], [.24, 1], [.08, .92], [.04, .78]]], A: [.8, [[.04, 1], [.4, 0], [.76, 1]], [[.17, .68], [.63, .68]]],
  S: [.68, [[.6, .15], [.5, .04], [.34, 0], [.16, .05], [.08, .2], [.14, .36], [.34, .48], [.54, .6], [.61, .77], [.52, .94], [.34, 1], [.15, .96], [.05, .83]]],
  U: [.76, [[.11, 0], [.11, .6], [.13, .9], [.38, 1.05], [.63, .9], [.65, .6], [.65, 0]]], N: [.78, [[.11, 1], [.11, 0], [.67, 1], [.67, 0]]], K: [.72, [[.12, 0], [.12, 1]], [[.62, 0], [.14, .56]], [[.3, .4], [.66, 1]]], B: [.7, [[.12, 0], [.12, 1]], [[.12, 0], [.4, .02], [.54, .14], [.52, .34], [.38, .46], [.12, .48]], [[.36, .47], [.58, .56], [.62, .78], [.48, .96], [.12, 1]]],
};
export const WORDS = { ILE: ['I', 'L', 'E´'], OJA: ['O.', 'J', 'A`'], ASO: ['A', 'S.', 'O.'], OUNJE: ['O', 'U´', 'N', 'J', 'E.'], EKAABO: ['E.', ' ', 'K', 'A´', 'A`', 'B', 'O.`'] };
export function wordWidth(word, h, tr = .14) { return WORDS[word].reduce((s, g) => s + (g === ' ' ? .42 : G[g[0]][0] + tr) * h, 0) - tr * h; }
export function signWord(c, word, x, y, h, col, o = {}) { // x = centre, y = top of the capitals, h = cap height
  const t = (o.weight || .19) * h, tr = o.track ?? .14, W = wordWidth(word, h, tr); let px = x - W / 2;
  for (const g of WORDS[word]) { if (g === ' ') { px += .42 * h; continue; } const [w, ...st] = G[g[0]], run = (ox, oy, colr, lw) => { c.save(); c.translate(px + ox, y + oy); c.scale(h, h); c.lineWidth = lw / h; c.lineCap = o.cap || 'round'; c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = colr;
      if (st[0] === 'O') { c.beginPath(); c.ellipse(.43, .5, .36, .5, 0, 0, 7); c.stroke(); } else for (const s of st) { c.beginPath(); if (s.length > 4) { c.moveTo(...s[0]); for (let i = 1; i < s.length - 1; i++) c.quadraticCurveTo(...s[i], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); c.lineTo(...s[s.length - 1]); } else s.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }
      const m = w / 2; if (g.includes('.')) { c.beginPath(); c.arc(m, 1.31, lw / h * .56, 0, 7); c.fill(); } if (g.includes('´')) { c.beginPath(); c.moveTo(m - .07, -.2); c.lineTo(m + .13, -.40); c.stroke(); } if (g.includes('`')) { c.beginPath(); c.moveTo(m + .07, -.2); c.lineTo(m - .13, -.40); c.stroke(); } c.restore(); };
    if (o.drop) run(h * .07, h * .075, o.drop, t); if (o.edge) run(0, 0, o.edge, t * 1.55); run(0, 0, col, t); if (o.shine) { c.save(); c.globalAlpha = .55; run(-t * .14, -t * .16, o.shine, t * .2); c.restore(); } px += (w + tr) * h; }
}

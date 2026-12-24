// The night the drumming happens in. app.js owns the rules and says what is so; this file only paints it.
import { T, use, rr, reseed, dab, R, line, INK2, roughen } from '../artkit/core.js';
import { bush, roofline, pane } from '../artkit/props.js';
import { actor, calm, paintFrame } from '../artkit/puppet.js';
import { WHO, POSES, painted } from './dancers.js';

export const TONES = ['high', 'mid', 'low'], LANE = { high: 1, mid: 0, low: -1 };
export const COL = { high: '#f0b93a', mid: '#e2724f', low: '#5f9be0' }, PAPER = '#f6ecd2', INK = INK2;
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), blend = (a, b, k) => a + (b - a) * k, ease = (r, dt) => 1 - Math.exp(-dt * r);
const rand = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };

export function makeScene(cv) {
  const x = cv.getContext('2d', { alpha: false }); let W = 0, H = 0, k = 1, L = {}, back = null, folk = [], clock = 0; const bits = [], rings = [], ghosts = [];
  /** What app.js says is so. lanterns: [{ text, tone, at (lane shown), y, glow, state, open }]; ball: { x, y, mine } or null */
  const S = { lanterns: [], ball: null, yours: false, want: null, press: null, tension: 0.5, to: 0.5, tv: 0, heads: { high: 0, mid: 0, low: 0 }, head: 0, beat: 0, level: 0, people: 2, joy: 0, still: 0, flash: 0, dawn: 0, cards: null, quiet: false, laptop: false, aim: null, caps: null, tone: null };
  const folkSoon = []; // pictures still to be painted, a few each frame so nothing stutters

  function layout() {
    W = innerWidth; H = innerHeight; k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); const wide = W > H, css = getComputedStyle(document.documentElement), safe = (n) => parseFloat(css.getPropertyValue(n)) || 0, b = safe('--sb'), l = safe('--sl'), r = safe('--sr');
    if (wide) {
      const pw = clamp(W * 0.14, 96, 150), top = 76, h = H - top - 10 - b; L = { wide, padH: h / 3, pads: [[10 + l, top, pw], [W - 10 - r - pw, top, pw]], x0: pw + 26 + l, x1: W - pw - 26 - r, mid: H * 0.435, gap: H * 0.112, ground: H - 44 - b, high: H * 0.32, lh: Math.min(48, H * 0.12), drum: [W / 2, H - b - 46 - H * 0.085, H * 0.112] };
      if (S.laptop && H >= 500) { const gap = clamp(H * 0.145, 74, 118), mid = 84 + gap * 1.5; Object.assign(L, { mid, gap, padH: gap, pads: [[10, mid - gap * 1.5, 150], [W - 160, mid - gap * 1.5, 150]], x0: 180, x1: W - 180, lh: Math.min(64, gap * 0.7) }); L.high = Math.min(H * 0.32, L.ground - (mid + gap * 1.5) + 24); } // a keyboard and a pointer: each drum stands level with the string its lanterns hang on
    } else {
      const top = Math.round(H * 0.655), h = H - top - 10 - b; L = { wide, padH: h / 3, pads: [[8, top, W - 16]], x0: 14, x1: W - 14, mid: H * 0.348, gap: H * 0.074, ground: top - 16, high: Math.min(H * 0.155, W * 0.36), lh: Math.min(62, H * 0.07), drum: null, small: Math.min(h / 3 * 0.37, W * 0.1) };
    }
    L.W = W; L.H = H; paintFrame(document.createElement('canvas').getContext('2d'), actor('lowcut').items(), k); backdrop(); people(); return L;
  }
  const laneY = (lane) => L.mid - lane * L.gap;
  /** Where lantern i of n hangs, and how wide it can be. */
  const spot = (i, n) => { const room = L.x1 - L.x0, w = Math.min(n > 3 ? room / n : room / 3.1, L.wide ? 92 : 118); return [(L.x0 + L.x1) / 2 + (i - (n - 1) / 2) * w, w - (n > 5 ? 3 : 8)]; };
  const padAt = (px, py) => { const [, top] = L.pads[0]; if (py < top - 10) return null; if (L.wide && !L.pads.some(([a, , w]) => px > a - 14 && px < a + w + 14)) { const [dx, dy, r] = L.drum; if (Math.abs(px - dx) > r * 1.8 || Math.abs(py - dy) > r * 1.25) return null; return TONES[clamp(Math.floor((py - dy + r * 1.25) / (r * 2.5) * 3), 0, 2)]; } return TONES[clamp(Math.floor((py - top) / L.padH), 0, 2)]; };
  /** A pointer aims by its height alone, anywhere across the page: above the middle string's band is high and below it is low, so that both have no far edge to overshoot. */
  const bandAt = (py) => { const top = L.pads[0][1]; return TONES[clamp(Math.floor((py - top) / L.padH), 0, 2)]; };
  const padMid = (tone, side = 0) => { const [a, top, w] = L.pads[Math.min(side, L.pads.length - 1)]; return [a + w / 2, top + (TONES.indexOf(tone) + 0.5) * L.padH]; };

  function backdrop() {
    back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const b = back.getContext('2d'); b.scale(k, k); use(b); reseed(11); const gy = L.ground, wallTop = gy - L.high * 0.86, far = wallTop - L.high * 0.1;
    const sky = b.createLinearGradient(0, 0, 0, wallTop + 20); sky.addColorStop(0, '#161a3d'); sky.addColorStop(0.55, '#2f2557'); sky.addColorStop(0.85, '#6d3b5e'); sky.addColorStop(1, '#b8604c'); b.fillStyle = sky; b.fillRect(0, 0, W, H);
    b.globalAlpha = 0.1; for (let i = 0; i < 60; i++) dab(rr(0, W), rr(0, wallTop), rr(40, 90), rr(5, 12), i % 2 ? '#4a4488' : '#120f30'); b.globalAlpha = 1;
    for (let i = 0; i < 70; i++) { b.fillStyle = `rgba(255,244,214,${rr(0.25, 0.85)})`; b.beginPath(); b.arc(rr(0, W), rr(0, wallTop * 0.8), rr(0.6, 1.5), 0, TAU); b.fill(); }
    // roofs over the wall, their windows lit; a few trees
    const roofs = Math.ceil(W / 130) + 1; for (let i = 0; i < roofs; i++) { const w = 92 + rand(i) * 40, hh = L.high * (0.24 + rand(i + 4) * 0.12), X = i * 130 - 30 + rand(i + 8) * 20, c = ['#5c3550', '#4a3158', '#6a3c48'][i % 3]; bush(X + w + 22, wallTop + 6, 26, 30 + rand(i + 2) * 20, '#2a2340', { hi: '#4a3558' }); R(X, far - hh + 10, w, hh + 30, c, { coat: 0.4 }); pane(X + w * 0.2, far - hh + 20, 15, 15, '#ffc65c'); pane(X + w * 0.62, far - hh + 20, 15, 15, '#ffb347'); roofline(X - 9, X + w + 9, far - hh + 10, 20, ['#7c3f3c', '#3d3f72', '#5a3a52'][i % 3], 8); }
    // the compound wall, lit by the lights strung over it, and the swept ground
    R(-10, wallTop, W + 20, gy - wallTop, '#d99a56', { dir: 88, bw: 12, coat: 0.7, k: 0 }); R(-10, gy - L.high * 0.13, W + 20, L.high * 0.13, '#8d4a35', { coat: 0.4, k: 0 }); R(-10, wallTop - 5, W + 20, 9, '#f0c27c', { dir: 1, coat: 0.3, k: 0 }); line([[-10, wallTop - 5], [W + 10, wallTop - 5]], INK, 1.8, { even: 1 }); line([[-10, wallTop + 4], [W + 10, wallTop + 4]], INK, 1.4, { even: 1 });
    for (let X = 24; X < W; X += 74) { const cy = wallTop + (gy - wallTop) * 0.4, q = 13; line([[X, cy - q, 1], [X + q, cy, 1], [X, cy + q, 1], [X - q, cy, 1]], '#a4532f', 3, { closed: 1, even: 1 }); }
    R(-10, gy, W + 20, H - gy + 10, '#8a4f3c', { dir: 1, bw: 14, coat: 0.7, k: 0 }); line([[-10, gy], [W + 10, gy]], INK, 1.8, { even: 1 }); for (let i = 0; i < 40; i++) { const X = rr(0, W), y = rr(gy + 5, H); line([[X, y], [X + rr(20, 70), y + rr(-1, 1)]], rr(0, 1) < 0.5 ? '#6e3b33' : '#a8674a', rr(1.2, 2.6)); }
    const pool = b.createRadialGradient(W / 2, gy, 20, W / 2, gy, Math.max(W * 0.7, 260)); pool.addColorStop(0, 'rgba(255,205,120,.42)'); pool.addColorStop(1, 'rgba(255,190,100,0)'); b.fillStyle = pool; b.fillRect(0, wallTop - 30, W, H);
    if (!L.wide) { const [, top] = L.pads[0], f = b.createLinearGradient(0, top - 14, 0, H); f.addColorStop(0, 'rgba(30,18,40,0)'); f.addColorStop(0.08, 'rgba(30,18,40,.6)'); f.addColorStop(1, 'rgba(24,14,34,.86)'); b.fillStyle = f; b.fillRect(0, top - 14, W, H); }
    b.setTransform(1, 0, 0, 1, 0, 0); roughen(back, 0.35, 5, 0.8, true);
    const onCard = document.createElement('canvas'); onCard.width = back.width; onCard.height = back.height; onCard.getContext('2d', { alpha: false }).drawImage(back, 0, 0); back.width = 0; back = onCard; // reading its pixels back left it in main memory, to be sent across every frame
  }
  function people() {
    const kept = folk; folk = []; folkSoon.length = 0; const n = WHO.length, half = L.wide ? L.drum[2] * 2.1 : 0, x0 = L.wide ? L.x0 + 10 : 34, x1 = L.wide ? L.x1 - 10 : W - 34;
    // they come in from the middle outwards, tall ones and children turn about
    const order = [3, 4, 2, 5, 1, 6, 0, 7]; WHO.forEach((who, i) => { const p = order[i] / (n - 1); let X = blend(x0, x1, p); if (half) X = p < 0.5 ? blend(x0, W / 2 - half, p * 2 + 0.07) : blend(W / 2 + half, x1, (p - 0.5) * 2 - 0.07); folk.push({ who, x: X, side: p < 0.5 ? -1 : 1, come: kept[i]?.come ?? 0, art: {}, row: i % 2 }); for (const q of POSES) folkSoon.push([folk[i], q]); });
  }

  const lampPath = (w, h) => { const p = new Path2D(); p.moveTo(-w * 0.34, -h / 2); p.lineTo(w * 0.34, -h / 2); p.quadraticCurveTo(w * 0.62, 0, w * 0.34, h / 2); p.lineTo(-w * 0.34, h / 2); p.quadraticCurveTo(-w * 0.62, 0, -w * 0.34, -h / 2); p.closePath(); return p; };
  function glow(X, y, r, c, a) { if (a <= 0.01) return; const q = x.createRadialGradient(X, y, r * 0.15, X, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); x.globalAlpha = a; x.fillStyle = q; x.fillRect(X - r, y - r, r * 2, r * 2); x.globalAlpha = 1; }
  function lanterns(dt) {
    const n = S.lanterns.length; if (!n) return; const a0 = S.lanterns[0].in ?? 1;
    if (S.aim) { const i = TONES.indexOf(S.aim), top = L.pads[0][1] + i * L.padH; if (L.wide) { x.globalAlpha = 0.17; x.fillStyle = COL[S.aim]; x.fillRect(L.x0 - 24, top + 3, L.x1 - L.x0 + 48, L.padH - 6); x.globalAlpha = 1; } } // what a click would strike now
    // three strings to hang on: the heights a voice can be at
    x.lineCap = 'round'; for (const t of TONES) { const y = laneY(LANE[t]); x.strokeStyle = COL[t]; x.globalAlpha = (S.yours || S.showLines ? 0.55 : 0.28) * a0; x.lineWidth = 2; x.setLineDash([2, 9]); x.beginPath(); x.moveTo(L.x0, y); x.lineTo(L.x1, y); x.stroke(); } x.setLineDash([]); x.globalAlpha = 1;
    S.lanterns.forEach((l, i) => {
      const [X, w] = spot(i, n), h = L.lh; l.in = Math.min(1, (l.in ?? 0) + dt * 5); l.y = blend(l.y ?? laneY(l.at), laneY(l.at), calm() ? 1 : ease(16, dt)); l.pop = Math.max(0, (l.pop ?? 0) - dt * 4); l.shake = Math.max(0, (l.shake ?? 0) - dt * 3.2); l.glow = blend(l.glow ?? 0.25, l.state === 'right' ? 1 : l.state === 'off' ? 0.55 : l.state === 'wrong' || l.state === 'miss' ? 0.02 : l.flash > 0 ? 0.9 : 0.3, ease(14, dt)); l.flash = Math.max(0, (l.flash ?? 0) - dt * 3.2);
      const right = l.state === 'right', off = l.state === 'off', miss = l.state === 'miss', wrong = l.state === 'wrong', col = right ? '#ffd65c' : l.flash > 0 && S.tint ? COL[l.tone] : '#ffcf7a', gx = X + (calm() ? 0 : Math.sin(clock * 44) * l.shake * 6), gy = l.y;
      x.strokeStyle = 'rgba(255,226,180,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(gx, gy - h / 2); x.lineTo(gx, laneY(1) - L.gap * 0.62); x.stroke();
      glow(gx, gy, w * (right ? 1.05 : 0.8), col, l.glow * 0.75);
      x.save(); x.globalAlpha = l.in; x.translate(gx, gy); const s = (1 + l.pop * 0.2) * blend(0.7, 1, l.in); x.scale(s, s); x.rotate(calm() ? 0 : Math.sin(clock * 1.4 + i) * 0.025); const p = lampPath(w, h);
      x.fillStyle = l.open ? (right ? '#ffe08a' : off ? '#e9c88e' : miss ? '#4b4163' : wrong ? '#c9bda6' : PAPER) : '#8d7a92'; x.fill(p); if (S.tint && l.open && !right) { x.save(); x.clip(p); x.fillStyle = COL[l.tone]; x.globalAlpha = 0.9 * l.in; x.fillRect(-w, h / 2 - 7, w * 2, 7); x.restore(); }
      x.strokeStyle = miss ? '#cfc4dd' : wrong ? '#a33a2a' : INK; x.lineWidth = 2.6; if (miss) x.setLineDash([5, 6]); x.stroke(p); x.setLineDash([]); x.fillStyle = '#6b2d20'; x.fillRect(-w * 0.27, -h / 2 - 5, w * 0.54, 6); x.fillRect(-w * 0.27, h / 2 - 1, w * 0.54, 6);
      if (l.open) { let z = Math.min(h * 0.6, 36); x.font = `700 ${z}px Andika`; const tw = x.measureText(l.text).width; if (tw > w - 10) z *= (w - 10) / tw; x.font = `700 ${z}px Andika`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = wrong ? '#7d2f22' : miss ? '#e4dcef' : INK; x.fillText(l.text, 0, z * 0.36); } else { x.fillStyle = 'rgba(33,28,27,.55)'; x.beginPath(); x.arc(0, 0, 5, 0, TAU); x.fill(); }
      x.restore();
    });
    // where the hand went instead, and which way the tune really goes from there
    for (let i = ghosts.length - 1; i >= 0; i--) { const q = ghosts[i]; if (!S.lanterns[q.i]) { ghosts.splice(i, 1); continue; } const [X] = spot(q.i, n), y = laneY(LANE[q.tone]), y2 = laneY(LANE[q.want]), d = Math.sign(y2 - y); x.globalAlpha = clamp((1.1 - q.t) * 2.4); x.strokeStyle = x.fillStyle = COL[q.tone]; x.lineWidth = 3; x.beginPath(); x.arc(X, y, 11, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(X - 6, y - 6); x.lineTo(X + 6, y + 6); x.moveTo(X + 6, y - 6); x.lineTo(X - 6, y + 6); x.stroke(); const e = y2 - d * (L.lh / 2 + 9); if (d && (e - y) * d > 16) { x.strokeStyle = '#fff6de'; x.beginPath(); x.moveTo(X, y + d * 14); x.lineTo(X, e); x.moveTo(X - 6, e - d * 7); x.lineTo(X, e); x.lineTo(X + 6, e - d * 7); x.stroke(); } x.globalAlpha = 1; }
    if (S.ball) { const { x: bx, y: by, mine } = S.ball, c = mine ? '#fff2b8' : '#ffb08a'; glow(bx, by, 26, c, 0.9); x.fillStyle = c; x.beginPath(); x.arc(bx, by, mine ? 9 : 7, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 1.5; x.stroke(); }
  }
  /** Which word did the drum say: the pictures to choose between, as big hanging cards. */
  const cardBox = (i, n) => { const room = L.x1 - L.x0, w = Math.min((room - (n - 1) * 10) / n, L.wide ? 176 : 172), h = L.wide ? Math.min(H * 0.42, 170) : Math.min(H * 0.245, 206); return [(L.x0 + L.x1) / 2 + (i - (n - 1) / 2) * (w + 10), L.wide ? 64 + h / 2 : H * 0.335, w, h]; };
  /** One card, painted once: drawing the picture through the paper every frame would cost a hitch the first time, in the middle of a bar. */
  function cardArt(c, w, h) {
    const id = `${w}|${h}|${!!c.right}|${c.img?.width ?? 0}`; if (c.art?.id === id) return c.art; const o = document.createElement('canvas'); o.id = id; o.width = Math.ceil((w + 8) * k); o.height = Math.ceil((h + 8) * k); const y = o.getContext('2d', { willReadFrequently: true }); y.scale(k, k); y.translate(w / 2 + 4, h / 2 + 4);
      y.fillStyle = c.right ? '#ffe9ae' : PAPER; y.strokeStyle = INK; y.lineWidth = 3; y.beginPath(); y.roundRect(-w / 2, -h / 2, w, h, [6, 11, 5, 9]); y.fill(); y.stroke(); const ph = h * 0.58; if (c.img?.width) { const q = Math.min((w - 16) / c.img.width, (ph - 8) / c.img.height), iw = c.img.width * q, ih = c.img.height * q; y.globalCompositeOperation = 'multiply'; y.drawImage(c.img, -iw / 2, -h / 2 + 6 + (ph - ih) / 2, iw, ih); y.globalCompositeOperation = 'source-over'; }
      y.textAlign = 'center'; y.fillStyle = INK; let z = L.wide ? 25 : 32; y.font = `700 ${z}px Andika`; const tw = y.measureText(c.word).width; if (tw > w - 14) z *= (w - 14) / tw; y.font = `700 ${z}px Andika`; y.fillText(c.word, 0, h * 0.27); z = L.wide ? 15 : 18; y.font = `400 ${z}px Andika`; const ew = y.measureText(c.gloss).width; if (ew > w - 12) { z *= (w - 12) / ew; y.font = `400 ${z}px Andika`; } y.fillText(c.gloss, 0, h * 0.42);
    c.art = o; return o;
  }
  function cards(dt) {
    const n = S.cards.length; S.cards.forEach((c, i) => { const [X, y, w, h] = cardBox(i, n); c.in = Math.min(1, (c.in ?? 0) + dt * 4.5); c.shake = Math.max(0, (c.shake ?? 0) - dt * 2.6); c.lit = blend(c.lit ?? 0, c.right ? 1 : 0, ease(10, dt)); glow(X, y, w * 0.95, '#ffd65c', c.lit * 0.8); x.save(); x.translate(X + (calm() ? 0 : Math.sin(clock * 42) * c.shake * 7), y + (1 - c.in) * 24); x.globalAlpha = c.in * (c.out ? 0.35 : 1); x.rotate(calm() ? 0 : Math.sin(clock * 1.2 + i * 2) * 0.012);
      x.strokeStyle = 'rgba(255,226,180,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-w * 0.3, -h / 2); x.lineTo(-w * 0.3, -h); x.moveTo(w * 0.3, -h / 2); x.lineTo(w * 0.3, -h); x.stroke();
      const q = cardArt(c, w, h); x.drawImage(q, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8); x.restore(); });
  }
  /** Morning comes up from behind the roofs as the night is danced through. */
  function dawn() { const top = L.ground - L.high * 0.86, d = S.dawn, q = x.createLinearGradient(0, 0, 0, top); q.addColorStop(0, `rgba(96,130,190,${0.55 * d * d})`); q.addColorStop(0.6, `rgba(240,160,130,${0.6 * d * d})`); q.addColorStop(1, `rgba(255,205,120,${0.75 * d})`); x.fillStyle = q; x.fillRect(0, 0, W, top); }
  function lights() { // two strings of bulbs over the yard; more of them burn as more of the band plays
    const y = L.ground - L.high * 1.13, n = Math.round(W / 44); x.strokeStyle = 'rgba(33,20,30,.8)'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= n * 4; i++) { const p = i / (n * 4), yy = y + Math.abs(Math.sin(p * Math.PI * 3)) * 13; i ? x.lineTo(p * W, yy) : x.moveTo(0, yy); } x.stroke();
    for (let i = 0; i < n; i++) { const p = (i + 0.5) / n, X = p * W, yy = y + Math.abs(Math.sin(p * Math.PI * 3)) * 13 + 6, on = rand(i) * 4.4 < S.level + 0.7, beat = calm() ? 0.6 : 1 - (S.beat % 1); if (on) glow(X, yy, 17, ['#ffd65c', '#ff9c5c', '#ffe9ae'][i % 3], 0.55 + 0.4 * beat); x.fillStyle = on ? '#fff0b8' : '#6d5560'; x.beginPath(); x.arc(X, yy, 4, 0, TAU); x.fill(); }
  }
  function crowd() {
    for (let i = 0; i < 2 && folkSoon.length; i++) { const [f, q] = folkSoon.shift(); f.art[q] = painted(f.who, q, L.high * (L.wide ? 1.02 : 0.94), k); }
    const b = S.beat, phase = b - Math.floor(b), half = Math.floor(b) % 4;
    const drawn = folk.map((f, i) => ({ f, i })).sort((p, q) => p.f.row - q.f.row); for (const { f, i } of drawn) { if (f.come <= 0) continue; const e = f.come * f.come * (3 - 2 * f.come), off = (1 - e) * (f.side < 0 ? -(f.x + 70) : W - f.x + 70), walking = f.come < 1;
      // arms go up for a word just played well and for nothing else; after a mistake they stand and wait
      let name = walking ? (Math.floor(clock * 7) % 2 ? 'left' : 'right') : S.quiet || S.still > 0 ? 'rest' : S.joy > 0.05 ? (half % 2 ? 'up' : 'low') : S.level < 1 ? ['rest', 'rest', 'low', 'low'][(half + i) % 4] : ['left', 'low', 'right', 'low'][(half + (i % 2) * 2) % 4]; if (calm()) name = S.joy > 0.05 ? 'up' : 'rest'; const a = f.art[name] ?? f.art.rest; if (!a) continue;
      const bounce = calm() ? 0 : Math.sin(Math.min(1, phase * 1.6) * Math.PI) * (S.quiet || S.still > 0 ? 0.6 : 3 + S.level * 1.6 + S.joy * 12), squash = calm() || S.quiet ? 0 : Math.max(0, 1 - phase * 5) * 0.045, y = L.ground + 6 + f.row * 9; x.fillStyle = 'rgba(40,20,24,.35)'; x.beginPath(); x.ellipse(f.x + off, y, L.high * 0.13, 4, 0, 0, TAU); x.fill();
      x.save(); x.translate(f.x + off, y - bounce); x.scale(1 + squash, 1 - squash); x.drawImage(a.c, -a.ox, -a.oy, a.w, a.h); x.restore(); }
  }
  function mark(tone, X, y, s, c) { x.strokeStyle = c; x.lineWidth = s * 0.27; x.lineCap = 'round'; if (tone === 'mid') { x.fillStyle = c; x.globalAlpha *= 0.55; x.lineWidth = s * 0.11; x.beginPath(); x.arc(X, y, s * 0.42, 0, TAU); x.setLineDash([s * 0.2, s * 0.24]); x.stroke(); x.setLineDash([]); x.globalAlpha /= 0.55; return; } const d = tone === 'high' ? 1 : -1; x.beginPath(); x.moveTo(X - s * 0.32, y + d * s * 0.36); x.lineTo(X + s * 0.32, y - d * s * 0.36); x.stroke(); }
  /** The key that strikes this drum. */
  function cap(letter, X, y) { x.fillStyle = INK; x.beginPath(); x.roundRect(X - 21, y - 18, 42, 42, 8); x.fill(); x.fillStyle = PAPER; x.beginPath(); x.roundRect(X - 21, y - 22, 42, 40, 8); x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); x.fillStyle = INK; x.textAlign = 'center'; x.font = '700 25px Andika'; x.fillText(letter, X, y + 7); }
  function pads() {
    for (const [px, top, pw] of L.pads) TONES.forEach((t, i) => { const y = top + i * L.padH, on = S.press?.tone === t ? S.press.a : 0, w = S.want === t ? 0.5 + 0.5 * Math.sin(clock * 9) : S.aim === t ? 0.35 : 0, h = L.padH - 6; if (L.wide) { x.globalAlpha = 0.72; x.fillStyle = '#2a1a36'; x.beginPath(); x.roundRect(px, y + 3, pw, h, [14, 18, 13, 17]); x.fill(); } x.globalAlpha = (S.yours ? 0.5 : 0.24) + on * 0.45 + w * 0.4; x.fillStyle = COL[t]; x.beginPath(); x.roundRect(px, y + 3, pw, h, [14, 18, 13, 17]); x.fill(); if (S.flash > 0) { x.globalAlpha = S.flash * 0.6; x.fillStyle = '#fff6de'; x.fill(); } x.globalAlpha = 1; x.lineWidth = w ? 4 : 2.5 + (S.yours && !S.quiet && !calm() ? 2.5 * Math.max(0, 1 - (S.beat % 1) * 2.5) : 0); x.strokeStyle = w ? '#fff6de' : S.yours ? 'rgba(255,246,222,.8)' : 'rgba(255,246,222,.28)'; x.stroke();
      const c = '#fff6de', my = y + h * (L.wide ? 0.36 : 0.36) + 3, mx = L.wide ? px + (S.caps ? pw * 0.32 : pw / 2) : px + 38; x.globalAlpha = S.yours || S.quiet || w ? 1 : 0.7; mark(t, mx, my, Math.min(30, h * 0.36), c); x.fillStyle = c; x.textAlign = 'center'; x.font = `700 ${L.wide ? 17 : 17}px Andika`; x.fillText({ high: 'High', mid: 'Middle', low: 'Low' }[t], mx, y + h * 0.86); if (S.caps) cap(S.caps[t], L.wide ? px + pw - 34 : px + pw - 30, y + h * 0.5 + 3); x.globalAlpha = 1; });
  }
  function drums(dt) {
    S.tv += ((S.to - S.tension) * 620 - S.tv * 30) * dt; S.tension += S.tv * dt; S.head = Math.max(0, S.head - dt * 5); for (const t of TONES) S.heads[t] = Math.max(0, S.heads[t] - dt * 5);
    if (L.wide) drum(...L.drum, S.tension, S.head, S.tone, 1.22); // one drum in the yard, squeezed as it is played
    else TONES.forEach((t, i) => { const [px, top, pw] = L.pads[0]; drum(px + pw * (S.caps ? 0.54 : 0.6), top + (i + 0.5) * L.padH, L.small, { high: 1, mid: 0.5, low: 0 }[t] + (calm() ? 0 : S.heads[t] * 0.08 * Math.sin(clock * 60)), S.heads[t], S.tone, 2.3); }); // the same drum under each hand: cords drawn in tight, held lightly, let go
  }
  function drum(cx, cy, R0, tension, head, tone, long) {
    const s = clamp(tension, -0.12, 1.15), waist = R0 * blend(0.66, 0.24, s), hw = R0 * long * (1 - 0.06 * s), w = hw * 2; x.save(); x.translate(cx, cy + head * 3);
    x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(0, R0 * 1.1, w * 0.56, R0 * 0.13, 0, 0, TAU); x.fill();
    const wood = x.createLinearGradient(0, -R0, 0, R0); wood.addColorStop(0, '#b0643a'); wood.addColorStop(0.5, '#7d3f22'); wood.addColorStop(1, '#4c2414'); x.fillStyle = wood; x.beginPath(); x.moveTo(-hw, -R0 * 0.88); x.bezierCurveTo(-hw * 0.3, -R0 * 0.8, -hw * 0.3, -R0 * 0.22, 0, -R0 * 0.22); x.bezierCurveTo(hw * 0.3, -R0 * 0.22, hw * 0.3, -R0 * 0.8, hw, -R0 * 0.88); x.lineTo(hw, R0 * 0.88); x.bezierCurveTo(hw * 0.3, R0 * 0.8, hw * 0.3, R0 * 0.22, 0, R0 * 0.22); x.bezierCurveTo(-hw * 0.3, R0 * 0.22, -hw * 0.3, R0 * 0.8, -hw, R0 * 0.88); x.fill();
    for (let i = 0; i <= 14; i++) { const q = Math.cos(i / 14 * Math.PI), y = q * R0 * 0.94, m = q * waist * 1.25, sh = calm() ? 0 : Math.sin(clock * 95 + i) * head * 2.4; for (const [c, lw] of [[INK, R0 * 0.055], [i % 2 ? '#f1d9a8' : '#d9b777', R0 * 0.034]]) { x.strokeStyle = c; x.lineWidth = Math.max(1.4, lw); x.beginPath(); x.moveTo(-hw, y); x.quadraticCurveTo(0, 2 * m - y + sh, hw, y); x.stroke(); } }
    x.fillStyle = T.red; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.roundRect(-R0 * 0.1, -waist * 1.32, R0 * 0.2, waist * 2.64, 5); x.fill(); x.stroke();
    for (const d of [-1, 1]) { const X = d * hw, ex = R0 * 0.3; x.fillStyle = '#6b2d20'; x.beginPath(); x.ellipse(X, 0, ex * 1.18, R0 * 1.05, 0, 0, TAU); x.fill(); x.stroke(); const sk = x.createRadialGradient(X, -R0 * 0.2, 2, X, 0, R0); sk.addColorStop(0, '#fff3d9'); sk.addColorStop(1, '#e3bd84'); x.fillStyle = sk; x.beginPath(); x.ellipse(X + d * ex * 0.12, 0, ex * (1 + (d > 0 && !calm() ? head * 0.16 * Math.sin(clock * 80) : 0)), R0 * 0.93, 0, 0, TAU); x.fill(); if (d > 0 && tone && head > 0.02) { x.globalAlpha = head * 0.75; x.fillStyle = COL[tone]; x.fill(); x.globalAlpha = 1; } x.lineWidth = 1.6; x.stroke();
      for (let i = 0; i < 5; i++) { const y = -R0 * 0.8 + i * R0 * 0.4; x.fillStyle = '#ffd45c'; x.beginPath(); x.arc(X - d * ex * 0.97 * Math.sqrt(1 - (y / R0 / 1.05) ** 2), y, R0 * 0.055, 0, TAU); x.fill(); } }
    const hit = head; x.save(); x.translate(hw + R0 * 0.82 - hit * R0 * 0.36, -R0 * 0.62 + hit * R0 * 0.3); x.rotate(0.55 - hit * 0.5); x.lineCap = 'round'; for (const [c, lw] of [[INK, R0 * 0.15], ['#a56c3e', R0 * 0.1]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(R0 * 0.15, -R0 * 0.45); x.quadraticCurveTo(R0 * 0.12, R0 * 0.1, -R0 * 0.34, R0 * 0.3); x.stroke(); } x.fillStyle = '#e9c48c'; x.beginPath(); x.arc(-R0 * 0.36, R0 * 0.3, R0 * 0.1, 0, TAU); x.fill(); x.lineWidth = 1.5; x.strokeStyle = INK; x.stroke(); x.restore(); x.restore();
  }
  const spark = (X, y, c, n, v = 220) => { for (let i = 0; i < (calm() ? 0 : n); i++) { const a = Math.random() * TAU, q = v * (0.35 + Math.random()); bits.push({ x: X + Math.cos(a) * 34, y: y + Math.sin(a) * 26, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 70, l: 0.4 + Math.random() * 0.45, c, r: 1.6 + Math.random() * 3 }); } };
  /** The graphics card meets each kind of drawing for the first time here, under the backdrop on the title page, and not in the middle of a bar. */
  let warm = 0;
  function rehearse(dt) {
    const keep = [S.lanterns, S.cards, S.ball]; S.lanterns = [['right', true], ['wrong', true], ['ahead', false], ['ahead', true]].map(([state, open], i) => ({ text: 'a', tone: TONES[i % 3], at: 0, state, open, shake: 1, flash: 0.6, next: i === 3 })); S.tint = true; S.ball = { x: 50, y: 50, mine: true }; if (!ghosts.length) ghosts.push({ i: 0, tone: 'high', want: 'low', t: 0 }); lanterns(dt);
    const art = document.createElement('canvas'); art.width = art.height = 40; art.getContext('2d').fillRect(0, 0, 40, 40); S.cards = [{ word: 'a', gloss: 'a', img: art, right: true, lit: 1, in: 1 }, { word: 'a', gloss: 'a', img: art, out: true, shake: 1, in: 0.5 }]; cards(dt); [S.lanterns, S.cards, S.ball] = keep; S.tint = false; ghosts.length = 0;
  }
  return {
    S, layout, laneY, spot, padAt, bandAt, padMid, cardBox, spark, get L() { return L; }, get ready() { return !folkSoon.length; },
    ring: (X, y, c, big = 1) => rings.push({ x: X, y, c, k: 0, big }), ghost: (i, tone, want) => ghosts.push({ i, tone, want, t: 0 }),
    /** A drum is struck: the cords are drawn in as far as the note is high. No tone: the drum is asking which word it said, and the eye must not be told. */
    hit(tone) { S.head = 1; S.tone = tone; if (!tone) { for (const t of TONES) S.heads[t] = 0.7; return; } S.heads[tone] = 1; S.to = { high: 1, mid: 0.5, low: 0 }[tone]; S.tv += (S.to - S.tension) * 9; },
    clear() { S.lanterns = []; S.cards = null; S.ball = null; ghosts.length = 0; },
    /** Rings, sparks and the mark of a wrong stroke fade: as the song goes on, so that stepping through it (?still) shows what a player would see. */
    age(dt) {
      S.joy = Math.max(0, S.joy - dt * 0.7); S.still = Math.max(0, S.still - dt); S.flash = Math.max(0, S.flash - dt * 1.8); folk.forEach((f, i) => { f.come = clamp(f.come + (i < S.people ? dt * 0.9 : -dt * 0.7)); });
      for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].k += dt * 3) > 1) rings.splice(i, 1);
      for (let i = ghosts.length - 1; i >= 0; i--) if ((ghosts[i].t += dt) > 1.1) ghosts.splice(i, 1);
      for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; if ((p.l -= dt) <= 0) { bits.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
    },
    draw(dt) {
      clock += dt; if (S.press && !S.press.held) { S.press.a -= dt * 6; if (S.press.a <= 0) S.press = null; } x.setTransform(k, 0, 0, k, 0, 0); if (warm < 12 && warm++ > 1) rehearse(dt); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(back, 0, 0); x.setTransform(k, 0, 0, k, 0, 0); if (S.dawn > 0) dawn();
      lights(); crowd(); if (L.wide) { drums(dt); pads(); } else { pads(); drums(dt); } if (S.cards) cards(dt); else lanterns(dt);
      for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; x.strokeStyle = q.c; x.globalAlpha = (1 - q.k) * 0.9; x.lineWidth = 6 * (1 - q.k) + 1; x.beginPath(); x.arc(q.x, q.y, (22 + q.k * 70) * q.big, 0, TAU); x.stroke(); x.globalAlpha = 1; }
      for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; x.globalAlpha = clamp(p.l * 2.5); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fill(); } x.globalAlpha = 1;
    },
  };
}

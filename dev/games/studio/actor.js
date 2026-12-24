// Sticker actors: any square picture becomes somebody who can act. The picture is the body (a sticker with a white edge);
// arms, legs, props and effects are drawn in code. So "who" and "does what" are composed at run time and no sentence
// needs a picture of its own: 20 pictures x 19 actions = 380 scenes from 20 files.
//
// Everything is a pure function of time: drawActor(ctx, x, y, size, who, act, t). No state is kept, so the same scene can
// be drawn in the yard, in a choice panel, in an action bubble and in the album at once.
//   who  { img, m: [x, y] mouth, e: [x, y] between the eyes, d: half the distance between the eyes, z: [x, y, side] the square shown (optional) }  fractions of the picture
//        or { mini: colour } for the plain little actor inside an action bubble
//   act  a key of ACTS
// Units inside: 1 = the side of the picture; origin = the spot on the ground under the actor; y grows downwards.
const TAU = Math.PI * 2, INK = '#2a1e16', LEG = 0.34, HIP = 0.2, FOOT = 0.83; // FOOT: a standing foot in card units
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, PI = Math.PI;

// ---------------------------------------------------------------- small drawing helpers (all in card units)
function dot(g, x, y, r, fill, line = INK, w = 0.018) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } }
function oval(g, x, y, rx, ry, fill, line = INK, w = 0.018, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } }
function seg(g, x0, y0, x1, y1, col = INK, w = 0.03) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
function box(g, x, y, w, h, r, fill, line = INK, lw = 0.018) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
/** An arm or leg: a rubber-hose curve that bends when its two ends are closer than its length. */
function limb(g, a, b, len, side, w = 0.07) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, h = d < len ? Math.sqrt(len * len - d * d) * 0.5 : 0;
  g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 - dy / d * h * side * 1.5, (a[1] + b[1]) / 2 + dx / d * h * side * 1.5, b[0], b[1]);
  g.strokeStyle = INK; g.lineWidth = w; g.stroke();
}
function drop(g, x, y, r, a = 1) { g.globalAlpha = a; g.beginPath(); g.moveTo(x, y - r * 1.7); g.quadraticCurveTo(x + r * 1.3, y, x, y + r); g.quadraticCurveTo(x - r * 1.3, y, x, y - r * 1.7); g.fillStyle = '#39a9ff'; g.fill(); g.strokeStyle = '#1565c0'; g.lineWidth = 0.012; g.stroke(); dot(g, x - r * 0.25, y, r * 0.25, '#fff', null); g.globalAlpha = 1; }
function star(g, x, y, r, fill = '#ffd23f', rot = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.014; g.stroke(); }
function note(g, x, y, s, col, a) { g.globalAlpha = a; oval(g, x, y, s * 0.42, s * 0.3, col, INK, 0.014, -0.4); seg(g, x + s * 0.36, y - s * 0.05, x + s * 0.36, y - s * 1.15, INK, 0.026); g.beginPath(); g.moveTo(x + s * 0.36, y - s * 1.15); g.quadraticCurveTo(x + s * 0.95, y - s * 0.95, x + s * 0.8, y - s * 0.45); g.strokeStyle = INK; g.lineWidth = 0.03; g.stroke(); g.globalAlpha = 1; }
const loop = (t, rate, i, n) => (((t * rate + i / n) % 1) + 1) % 1; // where particle i of n is in its life, 0 to 1

// ---------------------------------------------------------------- props shared by several actions
function chair(g) { // a plastic chair seen from the side
  g.strokeStyle = '#1b4f9c'; g.lineWidth = 0.065; g.beginPath(); g.moveTo(-0.6, -0.24); g.lineTo(-0.66, 0); g.moveTo(0.28, -0.24); g.lineTo(0.34, 0); g.stroke();
  g.beginPath(); g.moveTo(-0.6, -0.26); g.quadraticCurveTo(-0.7, -0.7, -0.66, -1.08); g.lineWidth = 0.085; g.stroke();
  g.strokeStyle = '#2f7fd6'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.6, -0.26); g.quadraticCurveTo(-0.7, -0.7, -0.66, -1.08); g.stroke();
  box(g, -0.66, -0.3, 1.0, 0.085, 0.04, '#2f7fd6', '#1b4f9c', 0.02);
}
function streaks(g, t, speed) { for (let i = 0; i < 3; i++) { const ph = loop(-t, speed, i, 3), x = lerp(-0.85, 0.85, ph); g.globalAlpha = 0.28 * sin(ph * PI); seg(g, x, 0.05, x + 0.16, 0.05, INK, 0.028); } g.globalAlpha = 1; }

// ---------------------------------------------------------------- the actions
// pose(t, f, e): f = the mouth and e = the eyes in card units from the card's centre. Returns what differs from standing still:
//   bx, by (lift), rot, sx, sy   the card;   feet [[x, height]] on the ground, or [x, y, 'c'] in card units;
//   hands [[x, y]] in card units, or [x, height, 'w'] over the ground;   knee [side, side].
// under(g, t, P) and over(g, t, P) draw props behind and in front. P: c(x, y) card units to ground units, face, eyes, hands, glove(i).
export const ACTS = {
  idle: { pose: (t) => ({ by: 0.012 * sin(t * 2.4), hands: [[-0.62, 0.28 + 0.012 * sin(t * 2.4)], [0.62, 0.28 + 0.012 * sin(t * 2.4)]] }) },

  sleep: {
    pose: (t) => { const k = ease(t / 0.45), b = 0.022 * sin(t * 1.7) * k; return { rot: -k * PI / 2, by: -(LEG - 0.07) * k, bx: 0.1 * k, sx: 1 - b, sy: 1 + b, feet: [[-HIP, FOOT, 'c'], [HIP, FOOT - 0.04 * k, 'c']], hands: [[lerp(-0.62, -0.52, k), 0.28], [lerp(0.62, 0.22, k), lerp(0.28, 0.34, k)]], k }; },
    under(g, t, P) { const k = P.p.k; g.globalAlpha = k; box(g, -0.72, -0.075, 1.72, 0.1, 0.05, '#2a9d8f'); for (let i = 0; i < 8; i++) seg(g, -0.6 + i * 0.21, -0.065, -0.6 + i * 0.21, 0.015, '#e9c46a', 0.03); oval(g, -0.5, -0.12, 0.26, 0.1, '#fff', INK, 0.018); g.globalAlpha = 1; },
    over(g, t, P) { if (P.p.k < 1) return; for (let i = 0; i < 3; i++) { const ph = loop(t, 0.42, i, 3), x = P.face[0] + 0.12 + ph * 0.5 + 0.07 * sin(ph * 7), y = P.face[1] - 0.3 - ph * 0.85, s = 0.05 + 0.08 * ph; g.globalAlpha = sin(ph * PI); for (const [c, w] of [[INK, 0.06], ['#fff', 0.03]]) { g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y - s); g.lineTo(x - s, y + s); g.lineTo(x + s, y + s); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } } g.globalAlpha = 1; },
  },

  cry: {
    pose: (t, f, e) => { const r = 0.03 * sin(t * 9); return { bx: 0.008 * sin(t * 31), by: -0.02 + 0.012 * sin(t * 9), rot: 0.045 * sin(t * 2.2), hands: [[e[0] - 0.2 + r, e[1] + 0.07], [e[0] + 0.2 - r, e[1] + 0.07]] }; },
    under(g, t, P) { const k = min(1, t / 2.2); for (const s of [-1, 1]) oval(g, P.eyes[0] + s * (P.d + 0.52), 0.02, 0.2 * k, 0.045 * k, 'rgba(57,169,255,.8)', '#1565c0', 0.012); },
    over(g, t, P) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const ph = loop(t, 1.25, i + (s > 0 ? 0.5 : 0), 4), x0 = P.eyes[0] + s * (P.d + 0.05), y0 = P.eyes[1]; drop(g, x0 + s * (0.06 + 0.42 * ph), y0 + (0 - y0) * ph * ph - 0.5 * ph * (1 - ph), 0.05, min(1, (1 - ph) * 4)); } },
  },

  eat: {
    handed: true,
    pose: (t, f) => { const u = (t * 1.3) % 1, k = u < 0.4 ? ease(u / 0.4) : u < 0.62 ? 1 : 1 - ease((u - 0.62) / 0.38), ch = u > 0.4 && u < 0.78 ? abs(sin((u - 0.4) / 0.38 * PI * 3)) : 0, bowl = [clamp(f[0] - 0.24, -0.42, 0.2), min(0.46, f[1] + 0.36)];
      return { sy: 1 - 0.04 * ch, sx: 1 + 0.03 * ch, by: -0.012 * ch, hands: [[bowl[0] - 0.03, bowl[1] + 0.1], [lerp(bowl[0] + 0.14, f[0] + 0.13, k), lerp(bowl[1] - 0.08, f[1] + 0.05, k) - 0.08 * sin(k * PI)]], bowl, k, u, ch }; },
    over(g, t, P) { const { bowl, u, k } = P.p, [bx, by] = P.c(bowl[0], bowl[1]), [hx, hy] = P.hands[1];
      // the spoon, with rice on the way up
      seg(g, hx, hy, hx - 0.13, hy - 0.07, '#7d8597', 0.035); oval(g, hx - 0.15, hy - 0.08, 0.055, 0.04, u < 0.45 ? '#f08a24' : '#cfd8e3', INK, 0.014, -0.4); P.glove(1);
      // a bowl of jollof rice
      g.save(); g.translate(bx, by); g.rotate(P.p.rot); oval(g, 0, -0.03, 0.17, 0.085, '#f08a24', INK, 0.016); for (const [x, y, c] of [[-0.07, -0.06, '#d62828'], [0.05, -0.08, '#2d6a4f'], [0.0, -0.03, '#d62828'], [0.09, -0.04, '#ffd23f'], [-0.03, -0.09, '#2d6a4f']]) dot(g, x, y, 0.016, c, null);
      g.beginPath(); g.moveTo(-0.2, -0.02); g.quadraticCurveTo(-0.17, 0.16, 0, 0.16); g.quadraticCurveTo(0.17, 0.16, 0.2, -0.02); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.018; g.stroke(); seg(g, -0.19, 0, 0.19, 0, '#1d7ecb', 0.035); g.restore();
      if (P.p.ch > 0 || (u > 0.4 && u < 0.9)) for (let i = 0; i < 4; i++) { const ph = clamp((u - 0.42 - i * 0.05) / 0.4); if (ph > 0 && ph < 1) dot(g, P.face[0] + (i - 1.5) * 0.07 * (1 + ph), P.face[1] + 0.05 + ph * ph * 0.4, 0.018, i % 2 ? '#f08a24' : '#d62828', null); } },
  },

  drink: {
    handed: true,
    pose: (t, f) => { const k = ease(t / 0.35), a = lerp(0.25, -0.75, k) + 0.09 * sin(t * 7) * k; return { rot: -0.13 * k + 0.012 * sin(t * 7), by: 0.012 * max(0, sin(t * 7)), hands: [[-0.58, 0.36], [f[0] + 0.03 + 0.23 * cos(a), f[1] + 0.04 + 0.23 * sin(a)]], a, k }; },
    over(g, t, P) { const a = P.p.a + P.p.rot, [fx, fy] = P.c(P.f[0] + 0.03, P.f[1] + 0.04);
      g.save(); g.translate(fx, fy); g.rotate(a); box(g, 0, -0.035, 0.1, 0.07, 0.02, '#dff3ff'); box(g, 0.08, -0.085, 0.36, 0.17, 0.05, '#dff3ff');
      g.save(); g.beginPath(); g.roundRect(0.08, -0.085, 0.36, 0.17, 0.05); g.clip(); g.fillStyle = '#39a9ff'; g.fillRect(0.0, -0.1 + 0.07 * (1 + sin(t * 7) * 0.3), 0.3 - 0.06 * sin(t * 3.5), 0.2); g.restore(); box(g, 0.2, -0.085, 0.12, 0.17, 0, '#1d7ecb', null); box(g, 0.08, -0.085, 0.36, 0.17, 0.05, null); g.restore(); P.glove(1);
      for (let i = 0; i < 2; i++) { const ph = loop(t, 1.1, i, 2); drop(g, fx - 0.03 - 0.05 * ph, fy + 0.06 + ph * ph * 0.5, 0.03, 1 - ph); } },
  },

  walk: {
    pose: (t) => { const a = TAU * t * 1.15, foot = (i) => { const q = a + i * PI; return [(i ? 0.07 : -0.07) - 0.22 * cos(q), max(0, 0.12 * sin(q))]; }; return { by: 0.022 * abs(sin(a)), rot: 0.05, bx: 0.02 * sin(a), feet: [foot(0), foot(1)], knee: [-1, -1], hands: [[-0.6 - 0.17 * cos(a), 0.27], [0.6 + 0.17 * cos(a), 0.27]] }; },
    under(g, t) { streaks(g, t, 0.6); },
  },

  carry: {
    pose: (t) => { const a = TAU * t * 0.8, foot = (i) => { const q = a + i * PI; return [(i ? 0.07 : -0.07) - 0.16 * cos(q), max(0, 0.08 * sin(q))]; }; return { by: -0.025 + 0.03 * abs(sin(a)), rot: 0.03, feet: [foot(0), foot(1)], knee: [-1, -1], hands: [[-0.6 - 0.12 * cos(a), 0.27], [0.4, -0.6]], w: 0.05 * sin(a) }; },
    under(g, t) { streaks(g, t, 0.4); },
    over(g, t, P) { const [x, y] = P.c(0, -0.5); g.save(); g.translate(x, y); g.rotate(P.p.rot + P.p.w); // the big checked bag everyone travels with
      g.save(); g.beginPath(); g.roundRect(-0.36, -0.42, 0.72, 0.42, 0.07); g.clip(); g.fillStyle = '#f4f4f4'; g.fillRect(-0.4, -0.45, 0.8, 0.5); g.fillStyle = 'rgba(29,126,203,.75)'; for (let i = 0; i < 4; i++) { g.fillRect(-0.4, -0.4 + i * 0.12, 0.8, 0.05); g.fillRect(-0.33 + i * 0.2, -0.45, 0.07, 0.5); } g.fillStyle = 'rgba(214,40,40,.8)'; for (let i = 0; i < 4; i++) { g.fillRect(-0.4, -0.34 + i * 0.12, 0.8, 0.015); g.fillRect(-0.25 + i * 0.2, -0.45, 0.015, 0.5); } g.restore();
      box(g, -0.36, -0.42, 0.72, 0.42, 0.07, null, INK, 0.022); g.beginPath(); g.moveTo(-0.14, -0.42); g.quadraticCurveTo(0, -0.58, 0.14, -0.42); g.strokeStyle = INK; g.lineWidth = 0.03; g.stroke(); g.restore(); P.glove(1); },
  },

  swim: {
    pose: (t) => { const k = ease(t / 0.4), a = t * 5; return { by: -0.2 * k + 0.03 * sin(t * 3), rot: 0.2 * k + 0.05 * sin(t * 3), bx: 0.04 * sin(t * 1.5), noShadow: true, feet: [[-HIP, 0.72, 'c'], [HIP, 0.72, 'c']], hands: [[-0.56 + 0.26 * cos(a), -0.14 + 0.26 * sin(a)], [0.56 + 0.26 * cos(a + PI), -0.14 + 0.26 * sin(a + PI)]], k }; },
    under(g, t, P) { g.globalAlpha = P.p.k; oval(g, 0, -0.3, 1.0, 0.26, '#4fc3f7', '#ff7096', 0.09); oval(g, 0, -0.3, 1.0, 0.26, null, '#fff', 0.02); g.globalAlpha = 1; },
    over(g, t, P) { const k = P.p.k; g.globalAlpha = k; // water in front of the body, then the near side of the paddling pool
      g.beginPath(); g.moveTo(-0.97, -0.3); for (let i = 0; i <= 20; i++) { const x = -0.97 + i * 0.097; g.lineTo(x, -0.56 + 0.035 * sin(x * 9 + t * 4) + 0.2 * (x * x)); } g.lineTo(0.97, -0.3); g.ellipse(0, -0.3, 0.97, 0.24, 0, 0, PI); g.closePath(); g.fillStyle = 'rgba(79,195,247,.8)'; g.fill();
      g.beginPath(); for (let i = 0; i <= 20; i++) { const x = -0.8 + i * 0.08; g.lineTo(x, -0.5 + 0.03 * sin(x * 9 + t * 4 + 1) + 0.2 * (x * x)); } g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.025; g.stroke();
      g.beginPath(); g.ellipse(0, -0.3, 1.0, 0.26, 0, 0.04, PI - 0.04); g.strokeStyle = INK; g.lineWidth = 0.13; g.stroke(); g.strokeStyle = '#ff7096'; g.lineWidth = 0.1; g.stroke();
      for (let i = 0; i < 7; i++) { const a = 0.25 + i * (PI - 0.5) / 6; g.beginPath(); g.ellipse(0, -0.3, 1.0, 0.26, 0, a - 0.07, a + 0.07); g.strokeStyle = '#fff'; g.lineWidth = 0.1; g.stroke(); }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = loop(t, 1.6, i + (s > 0 ? 0.4 : 0), 3); drop(g, s * (0.5 + 0.3 * ph), -0.62 - 0.5 * ph * (1 - ph) * 2, 0.035, 1 - ph); } g.globalAlpha = 1; },
  },

  bathe: {
    pose: (t) => { const a = t * 6; return { bx: -0.14, by: 0.01 * sin(t * 6), rot: 0.03 * sin(t * 3), hands: [[-0.3, -0.7 + 0.02 * sin(t * 3)], [0.1 + 0.24 * sin(a), 0.12 + 0.15 * cos(a * 0.7)]] }; },
    under(g, t) { // a bucket of water
      g.beginPath(); g.moveTo(0.62, -0.36); g.lineTo(1.0, -0.36); g.lineTo(0.94, 0); g.lineTo(0.68, 0); g.closePath(); g.fillStyle = '#3a86ff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.02; g.stroke(); oval(g, 0.81, -0.36, 0.19, 0.05, '#9bdcff'); g.beginPath(); g.arc(0.81, -0.36, 0.19, PI * 1.05, PI * 1.95); g.strokeStyle = INK; g.lineWidth = 0.022; g.stroke(); },
    over(g, t, P) { const [hx, hy] = P.hands[0], top = P.c(-0.1, -0.5);
      // water poured over the head from a bowl
      g.beginPath(); g.moveTo(hx + 0.1, hy); g.quadraticCurveTo(hx + 0.2, hy + 0.05, top[0] + 0.06 * sin(t * 9), top[1] + 0.02); g.strokeStyle = 'rgba(57,169,255,.85)'; g.lineWidth = 0.07; g.stroke();
      for (let i = 0; i < 5; i++) { const ph = loop(t, 1.1, i, 5), q = P.c(-0.36 + i * 0.18, -0.5 + ph * 0.95); drop(g, q[0], q[1], 0.03, sin(ph * PI)); }
      g.save(); g.translate(hx, hy); g.rotate(0.5); g.beginPath(); g.moveTo(-0.13, -0.02); g.quadraticCurveTo(0, 0.16, 0.13, -0.02); g.closePath(); g.fillStyle = '#ffb703'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.018; g.stroke(); g.restore(); P.glove(0);
      const FOAM = [[-0.3, -0.25, 0.09], [0.28, -0.3, 0.07], [-0.1, 0.05, 0.1], [0.3, 0.1, 0.08], [-0.33, 0.28, 0.07], [0.05, 0.32, 0.09], [0.2, -0.08, 0.06], [-0.2, -0.36, 0.06], [0.36, 0.34, 0.06]];
      FOAM.forEach(([x, y, r], i) => { const k = clamp(t * 1.6 - i * 0.18), q = P.c(x, y), s = r * k * (0.75 + 0.25 * sin(t * 2.4 + i * 1.7) ** 2); if (k > 0) { dot(g, q[0], q[1], s, 'rgba(255,255,255,.92)', '#9bdcff', 0.014); dot(g, q[0] - s * 0.3, q[1] - s * 0.3, s * 0.22, '#fff', null); } });
      const [sx, sy] = P.hands[1]; box(g, sx - 0.09, sy - 0.06, 0.18, 0.12, 0.03, '#ffd23f'); P.glove(1); },
  },

  laugh: {
    pose: (t) => { const a = t * 13, k = ease(t / 0.3); return { by: 0.045 * abs(sin(a)), rot: (-0.13 + 0.035 * sin(a)) * k, sy: 1 + 0.03 * sin(a * 2), hands: [[-0.22 + 0.02 * sin(a), 0.3], [0.22 - 0.02 * sin(a), 0.3]], feet: [[-HIP, max(0, 0.05 * sin(a))], [HIP, max(0, -0.05 * sin(a))]], a }; },
    over(g, t, P) { const k = 0.5 + 0.5 * sin(P.p.a); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const [x, y] = P.c(sd * 0.47, -0.45), a = (sd > 0 ? -PI * 0.25 : -PI * 0.75) + (i - 1) * 0.5 + P.p.rot, r0 = 0.14 + 0.04 * k, r1 = r0 + 0.13 + 0.06 * k; seg(g, x + cos(a) * r0, y + sin(a) * r0, x + cos(a) * r1, y + sin(a) * r1, INK, 0.07); seg(g, x + cos(a) * r0, y + sin(a) * r0, x + cos(a) * r1, y + sin(a) * r1, i % 2 ? '#ffd23f' : '#ff9f1c', 0.04); } },
  },

  sit: {
    pose: (t) => { const k = ease(t / 0.4), tap = k >= 1 ? max(0, sin(t * 5)) * 0.05 : 0; return { by: -0.13 * k + (k < 1 ? 0 : 0.006 * sin(t * 2)), feet: [[lerp(-HIP, 0.06, k), 0], [lerp(HIP, 0.38, k), tap]], knee: [-1, -1], hands: [[lerp(-0.62, -0.08, k), lerp(0.28, 0.44, k)], [lerp(0.62, 0.3, k), lerp(0.28, 0.44, k)]] }; },
    under(g) { chair(g); },
  },

  stand: {
    pose: (t) => { const u = (t / 2.8) % 1, k = u < 0.2 ? 0 : u < 0.42 ? ease((u - 0.2) / 0.22) : u < 0.86 ? 1 : 1 - ease((u - 0.86) / 0.14), st = k >= 1 ? sin((u - 0.42) / 0.44 * PI) : 0, hy = lerp(0.44, lerp(0.2, -0.52, st), k);
      return { by: lerp(-0.13, 0.03 + 0.04 * st, k), feet: [[lerp(0.06, -HIP, k), 0], [lerp(0.38, HIP, k), 0]], knee: k < 0.9 ? [-1, -1] : [1, -1], hands: [[lerp(-0.08, -0.68, k), hy], [lerp(0.3, 0.68, k), hy]], k, st }; },
    under(g) { chair(g); },
    over(g, t, P) { const { k, st } = P.p; if (k <= 0) return; const [x, y] = P.c(0, -0.5); for (let i = 0; i < 2; i++) { const ph = loop(t, 1.4, i, 2); g.globalAlpha = sin(ph * PI) * min(1, k * 2) * (1 - 0.6 * st); for (const [c, w] of [[INK, 0.07], ['#7df0c8', 0.04]]) { g.beginPath(); g.moveTo(x - 0.14, y - 0.12 - ph * 0.3); g.lineTo(x, y - 0.26 - ph * 0.3); g.lineTo(x + 0.14, y - 0.12 - ph * 0.3); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } } g.globalAlpha = 1; },
  },

  play: {
    pose: (t) => { const u = (t * 1.5) % 1, kick = max(0, cos(u * TAU)); return { by: 0.025 * kick, rot: -0.05, bx: -0.14, feet: [[-HIP - 0.14, 0], [0.26 + 0.1 * kick, 0.17 * kick]], knee: [1, -1], hands: [[-0.74, 0.02 + 0.06 * sin(t * 9)], [0.72, 0.08 - 0.06 * sin(t * 9)]], u }; },
    over(g, t, P) { const u = P.p.u, x = 0.38, y = -(0.3 + 0.85 * 4 * u * (1 - u)), r = 0.14; oval(g, x, 0.02, 0.13 * (1 + y * 0.3), 0.03, 'rgba(0,0,0,.16)', null);
      g.save(); g.translate(x, y); g.rotate(t * 5); dot(g, 0, 0, r, '#fff', INK, 0.022); g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.lineTo(cos(a) * r * 0.36, sin(a) * r * 0.36); } g.fill();
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + PI / 5; g.beginPath(); g.arc(cos(a) * r, sin(a) * r, r * 0.34, a + PI * 0.62, a + PI * 1.38); g.closePath(); g.fill(); seg(g, cos(a - PI / 5) * r * 0.36, sin(a - PI / 5) * r * 0.36, cos(a - PI / 5) * r * 0.78, sin(a - PI / 5) * r * 0.78, INK, 0.012); } g.restore(); },
  },

  talk: {
    handed: true,
    pose: (t, f) => { const a = t * 5; return { rot: 0.03 * sin(a), by: 0.008 * sin(a * 2), hands: [[-0.74, 0.02 + 0.13 * sin(a)], [clamp(f[0] + 0.2, -0.3, 0.5), f[1] - 0.02]] }; },
    over(g, t, P) { const [hx, hy] = P.hands[1]; g.save(); g.translate(hx, hy); g.rotate(-0.22 + P.p.rot); box(g, -0.065, -0.17, 0.13, 0.26, 0.03, '#22223b'); box(g, -0.045, -0.145, 0.09, 0.2, 0.015, '#4cc9f0', null); g.restore(); P.glove(1);
      for (let i = 0; i < 3; i++) { const ph = loop(t, 0.5, i, 3), x = P.face[0] - 0.3 - 0.42 * ph, y = P.face[1] - 0.2 - 0.62 * ph, s = 0.1 + 0.12 * ph; g.globalAlpha = min(1, ph * 6) * min(1, (1 - ph) * 3);
        g.beginPath(); g.ellipse(x, y, s * 1.3, s, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.02; g.stroke(); g.beginPath(); g.moveTo(x + s * 0.5, y + s * 0.8); g.lineTo(x + s * 1.25, y + s * 1.5); g.lineTo(x + s * 0.95, y + s * 0.55); g.fillStyle = '#fff'; g.fill(); g.stroke();
        for (let j = 0; j < 2; j++) { g.beginPath(); for (let q = 0; q <= 8; q++) g.lineTo(x - s * 0.8 + q * s * 0.2, y - s * 0.25 + j * s * 0.5 + 0.02 * sin(q * 2.2 + i + j)); g.strokeStyle = ['#e4572e', '#1d7ecb', '#29a36a'][(i + j) % 3]; g.lineWidth = 0.022; g.stroke(); } } g.globalAlpha = 1; },
  },

  cook: {
    pose: (t) => { const a = t * 5.5; return { bx: -0.32, rot: 0.07, by: 0.006 * sin(a), hands: [[-0.56, 0.34], [0.5 + 0.09 * cos(a), 0.86 + 0.03 * sin(a), 'w']], a }; },
    under(g, t) { const x = 0.52; // a gas cylinder with a burner, and a pot of stew on it
      box(g, x - 0.17, -0.3, 0.34, 0.3, 0.1, '#577590'); box(g, x - 0.19, -0.19, 0.38, 0.05, 0.02, '#43566b', null); box(g, x - 0.13, -0.37, 0.26, 0.07, 0.02, '#333');
      for (let i = 0; i < 5; i++) { const fx = x - 0.16 + i * 0.08, h = 0.08 + 0.035 * sin(t * 17 + i * 2.1); g.beginPath(); g.moveTo(fx - 0.035, -0.37); g.quadraticCurveTo(fx, -0.37 - h * 2, fx + 0.035, -0.37); g.fillStyle = i % 2 ? '#ff9f1c' : '#3a86ff'; g.fill(); }
      box(g, x - 0.27, -0.66, 0.54, 0.26, 0.06, '#3d405b'); seg(g, x - 0.27, -0.6, x - 0.35, -0.6, INK, 0.04); seg(g, x + 0.27, -0.6, x + 0.35, -0.6, INK, 0.04); oval(g, x, -0.66, 0.26, 0.06, '#d62828'); },
    over(g, t, P) { const [hx, hy] = P.hands[1], x = 0.52; seg(g, hx, hy, x + 0.1 * cos(P.p.a), -0.64, '#9c6644', 0.04); P.glove(1);
      for (let i = 0; i < 3; i++) { const ph = loop(t, 0.5, i, 3); dot(g, x + 0.09 * sin(ph * 7 + i * 2), -0.74 - 0.6 * ph, 0.06 + 0.08 * ph, `rgba(255,255,255,${0.75 * (1 - ph)})`, null); } },
  },

  fish: {
    pose: (t) => { const u = (t / 3.2) % 1, bite = u > 0.6 && u < 0.92 ? sin((u - 0.6) / 0.32 * PI) : 0; return { bx: -0.36, rot: -0.04 - 0.1 * bite, hands: [[0.34, 0.3], [0.64, 0.12 - 0.14 * bite]], bite, u }; },
    under(g, t) { g.beginPath(); g.moveTo(0.3, -0.24); g.lineTo(0.98, -0.24); g.lineTo(0.88, 0); g.lineTo(0.4, 0); g.closePath(); g.fillStyle = '#06d6a0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.02; g.stroke(); oval(g, 0.64, -0.24, 0.34, 0.07, '#4fc3f7'); },
    over(g, t, P) { const { bite, u } = P.p, [hx, hy] = P.hands[1], tip = [hx + 0.4, hy - 0.62 + 0.12 * bite], bob = 0.02 * sin(t * 4), end = [0.66, bite ? lerp(-0.25, -0.78, bite) : -0.27 + bob];
      seg(g, hx - 0.08, hy + 0.12, tip[0], tip[1], '#7f5539', 0.035); g.beginPath(); g.moveTo(tip[0], tip[1]); g.quadraticCurveTo((tip[0] + end[0]) / 2 + 0.08 * (1 - bite), (tip[1] + end[1]) / 2, end[0], end[1]); g.strokeStyle = INK; g.lineWidth = 0.012; g.stroke(); P.glove(1);
      if (bite) { g.save(); g.translate(end[0], end[1] + 0.1); g.rotate(PI / 2 + 0.35 * sin(t * 22)); oval(g, 0, 0, 0.13, 0.07, '#ff9f1c'); g.beginPath(); g.moveTo(0.1, 0); g.lineTo(0.22, -0.08); g.lineTo(0.22, 0.08); g.closePath(); g.fillStyle = '#ff9f1c'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.016; g.stroke(); dot(g, -0.07, -0.02, 0.014, INK, null); g.restore(); for (let i = 0; i < 3; i++) drop(g, 0.56 + i * 0.1, -0.3 - 0.25 * bite * (1 + i * 0.3), 0.025, bite); }
      else { dot(g, end[0], end[1], 0.035, '#e4572e'); const ph = loop(t, 0.7, 0, 1); oval(g, 0.66, -0.25, 0.06 + 0.16 * ph, 0.015 + 0.03 * ph, null, `rgba(255,255,255,${1 - ph})`, 0.014); } },
  },

  dance: {
    pose: (t) => { const a = TAU * t * 1.15, up = sin(a); return { rot: 0.16 * sin(a), bx: 0.09 * sin(a), by: 0.05 * abs(sin(a)), hands: [[-0.7, 0.1 - 0.52 * max(0, up)], [0.7, 0.1 - 0.52 * max(0, -up)]], feet: [[-HIP, 0.09 * max(0, -up)], [HIP, 0.09 * max(0, up)]], a }; },
    under(g, t, P) { const b = abs(sin(P.p.a)); // a little speaker thumping
      box(g, -1.0, -0.4, 0.27, 0.4, 0.05, '#22223b'); dot(g, -0.865, -0.27, 0.06 + 0.012 * b, '#577590'); dot(g, -0.865, -0.11, 0.085 + 0.02 * b, '#577590'); dot(g, -0.865, -0.11, 0.03, INK, null);
      for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(-0.78, -0.2, 0.16 + i * 0.1 + 0.03 * b, -0.7, 0.7); g.strokeStyle = `rgba(228,87,46,${0.9 - i * 0.35})`; g.lineWidth = 0.028; g.stroke(); }
      [['#ffd23f', -0.45, 0.2], ['#7df0c8', 0.5, 1.3], ['#ff7096', 0.82, 2.5], ['#c9a8ff', -0.2, 3.6]].forEach(([c, x, ph]) => { const k = 0.5 + 0.5 * sin(t * 6 + ph); star(g, x, 0.03 - 0.02 * k, 0.03 + 0.04 * k, c); }); },
  },

  jump: {
    pose: (t) => { const u = (t / 1.15) % 1, air = u > 0.22 && u < 0.82 ? (u - 0.22) / 0.6 : -1, h = air >= 0 ? 0.6 * 4 * air * (1 - air) : 0, cr = u <= 0.22 ? sin(u / 0.22 * PI) : u >= 0.82 ? sin((u - 0.82) / 0.18 * PI) : 0;
      return { by: h - 0.09 * cr, sy: 1 - 0.1 * cr + (air >= 0 ? 0.05 : 0), sx: 1 + 0.08 * cr - (air >= 0 ? 0.03 : 0), feet: [[-HIP, h * 0.94], [HIP, h * 0.94]], hands: air >= 0 ? [[-0.68, -0.36], [0.68, -0.36]] : [[-0.66, 0.3 - 0.2 * cr], [0.66, 0.3 - 0.2 * cr]], land: u >= 0.82 ? (u - 0.82) / 0.18 : -1 }; },
    under(g, t, P) { const l = P.p.land; if (l >= 0) for (const s of [-1, 1]) dot(g, s * (0.4 + 0.3 * l), -0.03 - 0.06 * l, 0.07 * (1 - l) + 0.02, `rgba(255,255,255,${0.8 * (1 - l)})`, null); },
  },

  fall: {
    pose: (t) => { const u = (t / 3) % 1, k = u < 0.12 ? 0 : u < 0.26 ? ease((u - 0.12) / 0.14) : u < 0.78 ? 1 : 1 - ease((u - 0.78) / 0.22), wob = u < 0.12 ? sin(u / 0.12 * PI * 3) * 0.12 : 0, b = u > 0.26 && u < 0.4 ? abs(sin((u - 0.26) / 0.14 * PI * 2)) * 0.05 * (1 - (u - 0.26) / 0.14) : 0;
      return { rot: wob + k * (PI / 2 + 0.06), by: -(LEG - 0.05) * k + b, bx: 0.12 * k, feet: [[-HIP, FOOT, 'c'], [HIP, FOOT, 'c']], hands: k > 0 && k < 1 ? [[-0.7, -0.35], [0.7, -0.35]] : k >= 1 ? [[-0.62, -0.3], [0.64, -0.22]] : [[-0.7, 0.1 - wob], [0.7, 0.1 + wob]], k, u }; },
    under(g) { g.save(); g.translate(-0.42, -0.03); g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 0.016; for (const a of [-0.9, 0, 0.9]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-0.035, 0); g.quadraticCurveTo(-0.05, -0.12, 0, -0.17); g.quadraticCurveTo(0.05, -0.12, 0.035, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore(); },
    over(g, t, P) { if (P.p.k < 1) return; const [x, y] = P.c(0.05, -0.5); for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3; star(g, x + 0.12 + 0.3 * cos(a), y - 0.42 + 0.1 * sin(a), 0.07 + 0.02 * sin(a), '#ffd23f', a); } },
  },

  sing: {
    handed: true,
    pose: (t, f) => { const a = t * 2.6; return { rot: 0.07 * sin(a), sy: 1 + 0.02 * sin(a * 2), by: 0.012 * sin(a * 2), hands: [[-0.74, -0.14 + 0.1 * sin(a)], [f[0] + 0.14, f[1] + 0.2]] }; },
    over(g, t, P) { const [hx, hy] = P.hands[1], m = P.c(P.f[0] + 0.045, P.f[1] + 0.07); seg(g, hx + 0.03, hy + 0.05, m[0], m[1], '#22223b', 0.055); dot(g, m[0], m[1], 0.06, '#adb5bd'); seg(g, m[0] - 0.04, m[1], m[0] + 0.04, m[1], INK, 0.01); seg(g, m[0], m[1] - 0.04, m[0], m[1] + 0.04, INK, 0.01); P.glove(1);
      for (let i = 0; i < 3; i++) { const ph = loop(t, 0.5, i, 3); note(g, P.face[0] + 0.26 + 0.5 * ph + 0.07 * sin(ph * 9 + i * 2), P.face[1] - 0.2 - 0.75 * ph, 0.12, ['#e4572e', '#7b2cbf', '#1d7ecb'][i], min(1, ph * 6) * min(1, (1 - ph) * 3)); } },
  },
};

// ---------------------------------------------------------------- drawing one actor
/** o: { calm: slow, gentle motion (prefers-reduced-motion), glow: colour of a ring around the sticker, pop: 0..1 extra scale } */
export function drawActor(g, x, y, s, who, act, t, o = {}) {
  const A = ACTS[act] ?? ACTS.idle; if (o.calm) t *= 0.4;
  const z = who.z ?? [0, 0, 1], zf = (q) => [(q[0] - z[0]) / z[2] - 0.5, (q[1] - z[1]) / z[2] - 0.5]; // z: the square of the picture that is shown (x, y, side), so a small figure fills the sticker
  const f = who.m ? zf(who.m) : [0, 0.1], e = who.e ? zf(who.e) : [0, -0.1];
  // an action done with one hand at the face uses the hand on the face's side: the whole scene is mirrored and the picture turned back
  const flip = A.handed && f[0] < -0.06; if (flip) { f[0] = -f[0]; e[0] = -e[0]; }
  const p = { bx: 0, by: 0, rot: 0, sx: 1, sy: 1, feet: [[-HIP, 0], [HIP, 0]], hands: [[-0.62, 0.28], [0.62, 0.28]], knee: [1, -1], ...A.pose(t, f, e) };
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.lineCap = g.lineJoin = 'round';
  const cx = p.bx, cy = -(LEG + 0.5) - p.by, cs = cos(p.rot), sn = sin(p.rot);
  const c = (lx, ly) => [cx + lx * p.sx * cs - ly * p.sy * sn, cy + lx * p.sx * sn + ly * p.sy * cs];
  const pt = (q, def) => ((q[2] ?? def) === 'c' ? c(q[0], q[1]) : [q[0], -q[1]]);
  const P = { c, p, f, face: c(f[0], f[1]), eyes: c(e[0], e[1]), d: (who.d ?? 0.1) / z[2], hands: p.hands.map((q) => pt(q, 'c')), feet: p.feet.map((q) => pt(q, 'w')) };
  P.glove = (i) => dot(g, P.hands[i][0], P.hands[i][1], 0.078, '#fff', INK, 0.02);
  if (!p.noShadow) oval(g, cx, 0.02, (0.46 + 0.3 * abs(sn)) * (1 - 0.35 * clamp(p.by)), 0.07 * (1 - 0.35 * clamp(p.by)), 'rgba(0,0,0,.17)', null);
  A.under?.(g, t, P);
  // legs and shoes
  for (let i = 0; i < 2; i++) {
    const hip = c(i ? HIP : -HIP, 0.44), ft = P.feet[i], card = p.feet[i][2] === 'c'; limb(g, hip, ft, LEG + 0.05, p.knee[i]);
    g.save(); g.translate(ft[0], ft[1]); if (card) g.rotate(p.rot); oval(g, 0.035, -0.035, 0.1, 0.06, '#e4572e', INK, 0.02); seg(g, -0.05, 0.012, 0.12, 0.012, '#fff', 0.022); g.restore();
  }
  // the sticker
  g.save(); g.translate(cx, cy); g.rotate(p.rot); g.scale(p.sx, p.sy);
  if (o.glow) { g.beginPath(); g.roundRect(-0.56, -0.56, 1.12, 1.12, 0.17); g.fillStyle = o.glow; g.fill(); }
  g.beginPath(); g.roundRect(-0.5, -0.5, 1, 1, 0.14); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.024; g.stroke();
  g.save(); g.beginPath(); g.roundRect(-0.455, -0.455, 0.91, 0.91, 0.1); g.clip();
  if (who.mini) { g.fillStyle = who.mini; g.fillRect(-0.5, -0.5, 1, 1); for (const sgn of [-1, 1]) dot(g, sgn * 0.15, -0.1, 0.055, INK, null); g.beginPath(); g.arc(0, 0.06, 0.17, 0.15 * PI, 0.85 * PI); g.strokeStyle = INK; g.lineWidth = 0.045; g.stroke(); }
  else if (who.img?.complete && who.img.naturalWidth) { if (flip) g.scale(-1, 1); const n = who.img.naturalWidth, m = who.img.naturalHeight; g.drawImage(who.img, z[0] * n, z[1] * m, z[2] * n, z[2] * m, -0.455, -0.455, 0.91, 0.91); } else { g.fillStyle = '#ffe8c2'; g.fillRect(-0.5, -0.5, 1, 1); }
  g.restore(); g.restore();
  // arms and gloves
  for (let i = 0; i < 2; i++) { limb(g, c(i ? 0.47 : -0.47, 0.02), P.hands[i], 0.5, i ? -1 : 1, 0.065); P.glove(i); }
  A.over?.(g, t, P);
  g.restore();
}
export const ACT_KEYS = Object.keys(ACTS).filter((k) => k !== 'idle');

// Brush, paint and wall. Everything is opaque; tone changes are hard edges.
// A path is written "x,y x,y! x,y": a smooth line through the points, "!" marks a corner.
let seed = 7;
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const rr = (a, b) => a + (b - a) * rnd();
export const reseed = n => { seed = n >>> 0; };

// The tins. Eight colours; everything else is one of these cut with white, black or a neighbour.
export const T = {
  white: '#ece4d0', yellow: '#dba02c', red: '#a33a2a', earth: '#b1714c',
  green: '#23523a', blue: '#27609c', grey: '#aebbb6', black: '#211c1b'
};
export const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const dk = (c, t = .3) => mix(c, T.black, t), lt = (c, t = .3) => mix(c, T.white, t);

export let g; // current 2D context (a live binding: import it, never keep a copy)
let DPR = 1;
export const use = (c, dpr = 1) => { g = c; DPR = dpr; };
// CSS pixels per drawing unit at the current transform. Every mark asks this before it is made, so one drawing
// serves 48 px and 480 px: a line never thins below what a child can see, and a mark too fine to see is not made.
export const px = () => { const m = g.getTransform(); return Math.hypot(m.a, m.b) / DPR; };
const SEE = 1.25, DROP = .42; // px: thinnest line kept, and the width below which a mark is left out

const cache = new Map();
export function pts(d) {
  if (Array.isArray(d)) return d;
  if (cache.has(d)) return cache.get(d);
  const P = [];
  for (const s of d.trim().split(/\s+/)) { const c = s.endsWith('!'), [x, y] = s.replace('!', '').split(',').map(Number); P.push({ x, y, c }); }
  cache.set(d, P); return P;
}
let WARP = null; // optional bend of head coordinates (children carry the features lower)
export const warped = (f, fn) => { const o = WARP; WARP = f; fn(); WARP = o; };
export function flat(d, closed) {
  let P = pts(d).map(p => Array.isArray(p) ? { x: p[0], y: p[1], c: p[2] } : p); if (WARP) P = P.map(p => { const q = WARP(p.x, p.y); return { x: q[0], y: q[1], c: p.c }; });
  const n = P.length, out = [];
  const at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const b = at(i), c = at(i + 1), a = b.c ? b : at(i - 1), e = c.c ? c : at(i + 2), N = Math.max(2, Math.min(12, Math.hypot(c.x - b.x, c.y - b.y) / 5 | 0));
    if (b.c && c.c) { out.push([b.x, b.y]); continue; }
    for (let k = 0; k < N; k++) {
      const t = k / N, t2 = t * t, t3 = t2 * t, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t3);
      out.push([f('x'), f('y')]);
    }
  }
  if (!closed) out.push([P[n - 1].x, P[n - 1].y]);
  return out;
}
export function trace(F, close) { g.beginPath(); F.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); }
export const box = F => F.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);

// Filled shape: one coat, with the bristle tracks of that coat left in it.
export function paint(d, col, o = {}) {
  const F = flat(d, true); trace(F, true); g.fillStyle = col; g.fill();
  const b = box(F), W = b[2] - b[0], H = b[3] - b[1], area = W * H;
  const u = px(); if (o.coat === 0 || W * u < 9 || H * u < 9) return F; // no bristles in a patch smaller than the brush
  g.save(); trace(F, true); g.clip();
  const a = (o.dir ?? 80) * Math.PI / 180, L = Math.hypot(W, H), bw = Math.max(5 / u, o.bw || Math.max(2.5, Math.min(18, Math.sqrt(area) / 7))), n = Math.min(60, L / bw * 1.1 * (o.coat || 1));
  g.translate((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); g.rotate(a);
  for (let i = 0; i < n; i++) {
    const y = rr(-L / 2, L / 2), x = rr(-L / 2, L / 3), l = rr(L * .2, L * .8), up = rnd() < .5;
    tuft(x, y, l, bw * rr(.6, 1.4), up ? lt(col, rr(.05, .17)) : dk(col, rr(.04, .15)));
  }
  g.restore(); return F;
}
// A straight pass of a flat brush along +x, tracks parting as it runs dry.
export function tuft(x, y, l, w, col) {
  const n = Math.max(3, Math.min(14, w / 1.1, w * px() / .8)), s = w / n; g.strokeStyle = col; g.lineCap = 'butt';
  g.beginPath(); g.lineWidth = s * .9;
  for (let i = 0; i < n; i++) { if (rnd() < .22) continue; const yy = y + (i - n / 2) * s, e = l * (1 - rnd() * rnd() * .7); g.moveTo(x + rnd() * l * .08, yy); g.lineTo(x + e, yy + rr(-.4, .4)); }
  g.stroke();
}
export const inside = (d, fn) => { g.save(); trace(flat(d, true), true); g.clip(); fn(); g.restore(); };
export const at = (x, y, s, r, fn, sy) => { g.save(); g.translate(x, y); if (r) g.rotate(r * Math.PI / 180); if (s !== 1) g.scale(s, sy || Math.abs(s)); fn(); g.restore(); };

// A line made with a pointed brush: pressure swells and lifts, and the hand is not steady.
export function line(d, col, w, o = {}) {
  const u = px(); if (w * u < DROP && !o.keep) return; w = Math.max(w, Math.min(SEE / u, w * 2.6));
  const F = flat(d, o.closed); if (F.length < 2) return; if (o.closed) F.push(F[0]);
  let L = 0; const D = [0]; for (let i = 1; i < F.length; i++) D.push(L += Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]));
  const step = Math.max(1.5, Math.min(6, L / 14)), A = [], B = [], ph = rnd() * 9, t0 = o.t0 ?? .35, t1 = o.t1 ?? .15; let j = 1;
  for (let s = 0; s <= L + .01; s += step) {
    while (j < D.length - 1 && D[j] < s) j++;
    const t = (s - D[j - 1]) / ((D[j] - D[j - 1]) || 1), p = F[j - 1], q = F[j], x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1;
    const u = s / L, pr = o.even ? 1 : Math.min(1, t0 + u * 5) * Math.min(1, t1 + (1 - u) * 3.2) * (.84 + .2 * Math.sin(ph + s * .045));
    const h = w * pr / 2 * rr(.9, 1.1), wob = Math.sin(ph * 2 + s * .11) * w * .07;
    A.push([x - dy / m * (h + wob), y + dx / m * (h + wob)]); B.push([x + dy / m * (h - wob), y - dx / m * (h - wob)]);
  }
  trace(A.concat(B.reverse()), true); g.fillStyle = col; g.fill();
}
// A loaded flat brush drawn along a path; the tail breaks into separate hairs.
export function stroke(d, col, w, o = {}) {
  const u = px(); if (w * u < .8) return; const F = flat(d, false), n = Math.max(3, Math.min(34, w / (o.hair || 1.3), w * u / .7)), s = w / n, dry = o.dry ?? .3; g.lineCap = 'butt'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * s, e = Math.max(2, Math.round(F.length * (1 - rnd() * dry))), st = Math.floor(rnd() * (o.rag ? .5 : dry * .25) * F.length);
    g.strokeStyle = rnd() < .3 ? (rnd() < .5 ? lt(col, .08) : dk(col, .08)) : col; g.lineWidth = s * rr(1.05, 1.5); g.beginPath();
    for (let k = st; k < e; k++) {
      const p = F[k], q = F[Math.min(F.length - 1, k + 1)], r = F[Math.max(0, k - 1)], dx = q[0] - r[0], dy = q[1] - r[1], m = Math.hypot(dx, dy) || 1;
      k === st ? g.moveTo(p[0] - dy / m * off, p[1] + dx / m * off) : g.lineTo(p[0] - dy / m * off, p[1] + dx / m * off);
    }
    g.stroke();
  }
}
export const dab = (x, y, rx, ry, col, rot = 0) => { if (WARP) [x, y] = WARP(x, y); g.fillStyle = col; g.beginPath(); const n = 9, p = rnd() * 6; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, k = 1 + .1 * Math.sin(a * 3 + p), c = Math.cos(a) * rx * k, s = Math.sin(a) * ry * k, R = rot * Math.PI / 180, X = x + c * Math.cos(R) - s * Math.sin(R), Y = y + c * Math.sin(R) + s * Math.cos(R); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.fill(); };
export const rect = (x, y, w, h, k = 0) => [[x + rr(-k, k), y + rr(-k, k), 1], [x + w + rr(-k, k), y + rr(-k, k), 1], [x + w + rr(-k, k), y + h + rr(-k, k), 1], [x + rr(-k, k), y + h + rr(-k, k), 1]];

// ---- the wall under the paint -------------------------------------------------
const NS = 256, N0 = (() => { reseed(99); const a = new Float32Array(NS * NS); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; })();
export function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const x0 = X & 255, x1 = (X + 1) & 255, y0 = (Y & 255) * NS, y1 = ((Y + 1) & 255) * NS;
  const a = N0[y0 + x0], b = N0[y0 + x1], c = N0[y1 + x0], d = N0[y1 + x1]; return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
// Last pass: the painted edge takes the roughness of what it is painted on. Alpha is kept, so a loose picture
// stays loose. amp: how far an edge may wander, in CSS px. The surface bites only in patches, never evenly.
export function surface(cv, S, o = {}) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, src = c.getImageData(0, 0, W, H), out = c.createImageData(W, H), s = new Uint32Array(src.data.buffer), d = out.data, D = new Uint32Array(d.buffer), k = 1 / S;
  const amp = (o.amp ?? 1) * S, rel = (o.relief ?? 1) * .3, ox = o.ox ?? 0, oy = o.oy ?? 0, B = W * H > 3e5 ? 2 : 1; // a big picture is worked in 2 x 2 blocks: a quarter of the noise, no visible loss
  for (let y0 = 0; y0 < H; y0 += B) for (let x0 = 0; x0 < W; x0 += B) {
    const X = x0 * k + ox, Y = y0 * k + oy, big = noise(X * .017 + 9, Y * .021 + 5), bite = Math.max(.1, big * 1.9 - .55) * .8;
    const dx = Math.round(((noise(X * .06, Y * .07) - .5) * 1.6 + (noise(X * .5, Y * .5) - .5) * bite) * amp), dy = Math.round(((noise(X * .07 + 70, Y * .06 + 40) - .5) * 1.6 + (noise(X * .5 + 30, Y * .5 + 90) - .5) * bite) * amp);
    const m = 1 + (noise(X * .16 + 50, Y * .13) - noise((X + .9) * .16 + 50, (Y + .9) * .13) + (noise(X * .8 + 11, Y * .8 + 7) - noise((X + .9) * .8 + 11, (Y + .9) * .8 + 7)) * .5) * rel * Math.max(.1, big * 1.6 - .5);
    for (let y = y0; y < y0 + B && y < H; y++) for (let x = x0; x < x0 + B && x < W; x++) {
      const sx = Math.max(0, Math.min(W - 1, x + dx)), sy = Math.max(0, Math.min(H - 1, y + dy)), v = s[sy * W + sx], i = y * W + x, q = i * 4; if (!(v >>> 24)) continue;
      D[i] = v; d[q] *= m; d[q + 1] *= m; d[q + 2] *= m;
    }
  }
  c.putImageData(out, 0, 0);
}
// Rain-streak, bare patch, mildew: the three ways a painted thing shows its age.
export const drips = (x0, x1, y, len, col, n, w = 7) => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), l = len * rr(.25, 1); stroke([[x, y], [x + rr(-1.5, 1.5), y + l * .5], [x + rr(-2, 2), y + l]], col, w * rr(.5, 1.5), { dry: .85, hair: 1.2 }); } };
export const scab = (x, y, w, h, col, edge) => { const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, k = rr(.6, 1.15); p.push([x + Math.cos(a) * w * k, y + Math.sin(a) * h * k, rnd() < .4 ? 1 : 0]); } if (edge) paint(p.map(q => [q[0] + 1.1, q[1] + 1.4, q[2]]), edge, { coat: 0 }); paint(p, col, { coat: .6 }); };
export const mould = (x, y, w, h, col, n, dir = 90) => { for (let i = 0; i < n; i++) { const X = x + rr(0, w), Y = y + rr(-3, h * .35), l = h * rr(.3, .9), a = dir * Math.PI / 180; stroke([[X, Y], [X + Math.cos(a) * l * .5 + rr(-2, 2), Y + Math.sin(a) * l * .5], [X + Math.cos(a) * l, Y + Math.sin(a) * l]], col, rr(8, 18), { dry: .95, hair: 2.2, rag: 1 }); } };
/** Shape in one go: coat, dark side, folds, contour. The usual way to make anything. o.sh dark-side path, o.in more marks, o.w contour */
export function solid(d, col, o = {}) {
  paint(d, col, { dir: o.dir ?? 82, bw: o.bw, coat: o.coat });
  if (o.sh || o.in) inside(d, () => { if (o.sh) { if (o.cloth) { g.globalCompositeOperation = 'multiply'; paint(o.sh, '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; } else paint(o.sh, o.dark || dk(col, .32), { coat: .6 }); } if (o.in) o.in(); });
  if (o.w !== 0) line(d, o.ink || T.black, o.w || 5, { closed: 1, t0: .75, t1: .7 });
}
/** Paints a picture on a canvas. w,h: CSS px. uw: how many drawing units span the width. Returns the canvas. */
export function render(w, h, uw, fn, o = {}) {
  const cv = o.canvas || document.createElement('canvas'), dpr = o.dpr || Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1)), keep = g, kd = DPR, ks = seed;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const c = cv.getContext('2d', { willReadFrequently: true }); use(c, dpr); reseed(o.seed || 7); c.scale(w * dpr / uw, w * dpr / uw); fn(); if (o.surface !== 0) surface(cv, dpr, { amp: o.surface ?? .8, ...o.wall }); g = keep; DPR = kd; seed = ks; return cv;
}

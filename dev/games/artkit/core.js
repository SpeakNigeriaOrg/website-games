// The painter's hand: brush, cloth folds, cels and acting. The brush is window/paint/brush.js, the furniture helpers story/paint/kit.js, the acting
// (Track, Loose) and rough edges window/paint/rig.js, all unchanged but for shade(). New here: a cel is painted either to a small canvas, as in
// those pages, or to SVG, by the same painter. The rules are in artlab/r3-animated/STYLE.md.
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const reseed = n => { seed = n >>> 0; };

// The tins. Eight colours; everything else is one of these cut with white, black or a neighbour.
const T = {
  white: '#ece4d0', yellow: '#dba02c', red: '#a33a2a', earth: '#b1714c',
  green: '#23523a', blue: '#27609c', grey: '#aebbb6', black: '#211c1b'
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t = .3) => mix(c, T.black, t), lt = (c, t = .3) => mix(c, T.white, t);

let g; // current 2D context
const use = c => { g = c; };

const cache = new Map();
function pts(d) {
  if (Array.isArray(d)) return d;
  if (cache.has(d)) return cache.get(d);
  const P = [];
  for (const s of d.trim().split(/\s+/)) { const c = s.endsWith('!'), [x, y] = s.replace('!', '').split(',').map(Number); P.push({ x, y, c }); }
  cache.set(d, P); return P;
}
let WARP = null; // optional bend of head coordinates (children carry the features lower)
const warped = (f, fn) => { const o = WARP; WARP = f; fn(); WARP = o; };
function flat(d, closed) {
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
function trace(F, close) { g.beginPath(); F.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); }
const box = F => F.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);

// Filled shape: one coat, with the bristle tracks of that coat left in it.
function paint(d, col, o = {}) {
  const F = flat(d, true); trace(F, true); g.fillStyle = col; g.fill();
  const b = box(F), W = b[2] - b[0], H = b[3] - b[1], area = W * H;
  if (o.coat === 0) return F;
  g.save(); trace(F, true); g.clip();
  const a = (o.dir ?? 80) * Math.PI / 180, L = Math.hypot(W, H), bw = o.bw || Math.max(2.5, Math.min(18, Math.sqrt(area) / 7)), n = Math.min(60, L / bw * 1.1 * (o.coat || 1));
  g.translate((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); g.rotate(a);
  for (let i = 0; i < n; i++) {
    const y = rr(-L / 2, L / 2), x = rr(-L / 2, L / 3), l = rr(L * .2, L * .8), up = rnd() < .5;
    tuft(x, y, l, bw * rr(.6, 1.4), up ? lt(col, rr(.05, .17)) : dk(col, rr(.04, .15)));
  }
  g.restore(); return F;
}
// A straight pass of a flat brush along +x, tracks parting as it runs dry.
function tuft(x, y, l, w, col) {
  const n = Math.max(3, Math.min(14, w / 1.1)), s = w / n; g.strokeStyle = col; g.lineCap = 'butt';
  g.beginPath(); g.lineWidth = s * .9;
  for (let i = 0; i < n; i++) { if (rnd() < .22) continue; const yy = y + (i - n / 2) * s, e = l * (1 - rnd() * rnd() * .7); g.moveTo(x + rnd() * l * .08, yy); g.lineTo(x + e, yy + rr(-.4, .4)); }
  g.stroke();
}
const inside = (d, fn) => { g.save(); trace(flat(d, true), true); g.clip(); fn(); g.restore(); };
const at = (x, y, s, r, fn, sy) => { g.save(); g.translate(x, y); if (r) g.rotate(r * Math.PI / 180); if (s !== 1) g.scale(s, sy || Math.abs(s)); fn(); g.restore(); };

// A line made with a pointed brush: pressure swells and lifts, and the hand is not steady.
function line(d, col, w, o = {}) {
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
function stroke(d, col, w, o = {}) {
  const F = flat(d, false), n = Math.max(4, Math.min(34, w / (o.hair || 1.3))), s = w / n, dry = o.dry ?? .3; g.lineCap = 'butt'; g.lineJoin = 'round';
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
const dab = (x, y, rx, ry, col, rot = 0) => { if (WARP) [x, y] = WARP(x, y); g.fillStyle = col; g.beginPath(); const n = 9, p = rnd() * 6; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, k = 1 + .1 * Math.sin(a * 3 + p), c = Math.cos(a) * rx * k, s = Math.sin(a) * ry * k, R = rot * Math.PI / 180, X = x + c * Math.cos(R) - s * Math.sin(R), Y = y + c * Math.sin(R) + s * Math.cos(R); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.fill(); };
const rect = (x, y, w, h, k = 0) => [[x + rr(-k, k), y + rr(-k, k), 1], [x + w + rr(-k, k), y + rr(-k, k), 1], [x + w + rr(-k, k), y + h + rr(-k, k), 1], [x + rr(-k, k), y + h + rr(-k, k), 1]];

// ---- which side the dark side is on: 1 as painted, -1 moved over for somebody who will be flipped, so the light stays on the left
let SHADE = 1; const shadeSide = (n) => { SHADE = n; };
const shade = (d) => SHADE > 0 ? d : pts(d).map((p) => Array.isArray(p) ? [-p[0], p[1], p[2]] : { x: -p.x, y: p.y, c: p.c });

const ext = d => box(flat(d, true));
// clothes: base, printed motif, flat dark side, fold strokes, contour
let INK = c => T.black; // contour colour; far things take a dark cut of their own paint
const own = c => dk(c, .66);
function wear(d, col, o = {}) {
  const ink = INK(col);
  paint(d, col, { dir: o.dir ?? 84, bw: o.bw || 11 });
  inside(d, () => { if (o.print) o.print(ext(d)); if (o.sh) { if (o.print) { g.globalCompositeOperation = 'multiply'; paint(shade(o.sh), o.mul || '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; } else paint(shade(o.sh), o.dark || dk(col, .3), { coat: .7, dir: 80 }); } (o.folds || []).forEach(f => line(f, dk(col, .5), o.fw || 4)); (o.hi || []).forEach(f => stroke(f, lt(col, .45), o.hw || 8, { dry: .55 })); });
  if (o.out) o.out.forEach(f => line(f, ink, 3.4, { t0: .3, t1: .4 })); else if (o.line !== 0) at(rr(-1.4, 1.4), rr(-1.2, 1.2), 1, 0, () => line(d, ink, o.line || 3.2, { closed: 1, t0: .6, t1: .5 }));
}
const R = (x, y, w, h, col, o = {}) => paint(rect(x, y, w, h, o.k ?? 1), col, { coat: .5, ...o });
const shirtUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .32, y - 1, 1], [x + w * .5, y + 4], [x + w * .68, y - 1, 1], [x + w, y, 1], [x + w * 1.12, y + h * .36, 1], [x + w * .86, y + h * .4, 1], [x + w * .84, y + h, 1], [x + w * .16, y + h + 1, 1], [x + w * .14, y + h * .4, 1], [x - w * .12, y + h * .36, 1]]; wear(D, col, { print: pr, sh: [[x + w * .6, y - 5, 1], [x + w * .55, y + h * .5], [x + w * .62, y + h + 5, 1], [x + w * 1.3, y + h + 5, 1], [x + w * 1.3, y - 5, 1]], line: 1.8, bw: 4 }); };
const sheetUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .5, y + 2], [x + w, y, 1], [x + w - 1, y + h, 1], [x + w * .5, y + h - 3], [x + 1, y + h + 1, 1]]; wear(D, col, { print: pr, folds: [[[x + w * .3, y + 2], [x + w * .26, y + h]], [[x + w * .66, y + 2], [x + w * .7, y + h]]], fw: 1.8, line: 1.8, bw: 4 }); };
function limb(d, k, sh, hi) { paint(d, k[0], { dir: 80, bw: 7 }); inside(d, () => { if (sh) paint(shade(sh), k[1], { coat: .4 }); (hi || []).forEach(f => stroke(f, k[3], 6, { dry: .5 })); }); at(rr(-1, 1), rr(-1, 1), 1, 0, () => line(d, k[2], 2.6, { closed: 1, t0: .6, t1: .5 })); }

const INK2 = '#1b1210', closed = (d, w = 3.8) => line(d, INK2, w, { closed: 1, t0: .5, t1: .5 });
// one part: paint, a hard dark side, an outline
const part = (d, c, sh, o = {}) => { paint(d, c, { dir: o.dir ?? 80, bw: o.bw || 10, coat: o.coat ?? .8 }); inside(d, () => { if (sh) paint(sh, o.dark || dk(c, .3), { coat: .5, dir: 76 }); o.in && o.in(); }); if (o.line !== 0) closed(d, o.line); };
const mirror = d => d.trim().split(/\s+/).map(s => { const [x, y] = s.split(','); return -x + ',' + y; }).join(' ');

const ell = (r, k = .86, n = 16, x = 0, y = 0) => { const h = rnd() * 6.283; return Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283 + h) * r, y + Math.sin(i / n * 6.283 + h) * r * k]); }; // every ring starts somewhere else
const leaf = (x, y, l, w, r, col) => { const a = r * .0174533, c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + u * c - v * s, y + u * s + v * c]; g.fillStyle = col; g.beginPath(); g.moveTo(...p(0, 0)); g.lineTo(...p(l * .45, -w)); g.lineTo(...p(l, 0)); g.lineTo(...p(l * .45, w)); g.fill(); };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const on = (x, y, r, sx, sy, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r * .0174533); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); };
const EASE = {
  lin: t => t, in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: t => 1 - Math.pow(1 - t, 4),
  back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), // goes past and settles
  whip: t => 1 + 4.2 * Math.pow(t - 1, 3) + 3.2 * Math.pow(t - 1, 2)
};
// A track holds a pose and a queue of poses to reach. Numbers travel; drawings (strings) are swapped at the start of the move.
class Track {
  constructor(p) { this.p = { ...p }; this.q = []; this.c = null; this.t = 0; }
  to(ms, to, e = 'back') { this.q.push({ ms, to, e }); return this; }
  set(to) { return this.to(0, to); }
  hold(ms) { return this.to(ms, {}); }
  do(fn) { this.q.push({ fn }); return this; }
  cut() { this.q.length = 0; this.c = null; return this; }
  get busy() { return !!(this.c || this.q.length); }
  step(dt) {
    let n = 0;
    while (dt >= 0 && n++ < 40) {
      if (!this.c) { const k = this.q.shift(); if (!k) return; if (k.fn) { k.fn(); continue; } this.c = k; this.t = 0; k.from = {}; for (const a in k.to) typeof k.to[a] === 'number' ? k.from[a] = this.p[a] ?? 0 : this.p[a] = k.to[a]; }
      const c = this.c, left = c.ms - this.t, use = Math.min(dt, left); this.t += use; dt -= use;
      const u = c.ms ? this.t / c.ms : 1, v = u >= 1 ? 1 : EASE[c.e](u); for (const a in c.from) this.p[a] = c.from[a] + (c.to[a] - c.from[a]) * v;
      if (u >= 1) this.c = null; else return;
      if (dt <= 0 && !this.q.length) return;
    }
  }
}
// Loose things (ears, beard, bell, tail, plaits) trail behind and swing to a dead stop.
class Loose {
  constructor(k, d, drive) { this.k = k; this.d = d; this.m = drive; this.a = 0; this.v = 0; this.last = null; }
  step(dt, push) { if (this.last === null) this.last = push; const dp = push - this.last; this.last = push; this.v -= dp * this.m; for (let n = 0; n < 2; n++) { this.v += (-this.k * this.a - this.d * this.v) * dt / 2; this.a += this.v * dt / 2; } if (Math.abs(this.a) < .35 && Math.abs(this.v) < 5) { this.a = 0; this.v = 0; } this.a = Math.max(-60, Math.min(60, this.a)); }
  get live() { return this.a !== 0 || this.v !== 0; }
}

let TILE = null;
function makeTile(k) {
  const N = 384, M = N - 1, ox = new Int8Array(N * N), oy = new Int8Array(N * N), re = new Uint8Array(N * N);
  const LS = 128, L = new Float32Array(LS * LS); reseed(99); for (let i = 0; i < L.length; i++) L[i] = rnd();
  const n = (x, y) => { const X = x | 0, Y = y | 0; let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (Y & 127) * LS, b = ((Y + 1) & 127) * LS, p = X & 127, q = (X + 1) & 127; return L[a + p] * (1 - u) * (1 - v) + L[a + q] * u * (1 - v) + L[b + p] * (1 - u) * v + L[b + q] * u * v; };
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const U = x / k, V = y / k, big = n(U * .021 + 9, V * .023 + 5), bite = Math.max(.1, big * 1.8 - .55);
    ox[i] = Math.round(((n(U * .06, V * .06) - .5) * 2 + (n(U * .75, V * .75) - .5) * bite * 1.1) * k);
    oy[i] = Math.round(((n(U * .06 + 40, V * .06 + 70) - .5) * 2 + (n(U * .75 + 30, V * .75 + 90) - .5) * bite * 1.1) * k);
    re[i] = 128 + (n(U * 1.1, V * .9) - .5) * 13 + (n(U * .3 + 20, V * .25) - .5) * 5 * bite; // grain only: broad relief looked like creased paper laid over everything
  }
  TILE = { N, M, ox, oy, re, k };
}
function roughen(c, amt, salt, relief, solid) {
  if (!TILE || TILE.k !== PX) makeTile(PX);
  const W = c.width, H = c.height, x2 = c.getContext('2d'), src = x2.getImageData(0, 0, W, H), out = x2.createImageData(W, H), s = new Uint32Array(src.data.buffer), d = new Uint32Array(out.data.buffer), { N, M, ox, oy, re } = TILE, sx = (salt >>> 0) % 311, sy = (salt >>> 9) % 311, P2 = N * 2;
  for (let y = 0, i = 0; y < H; y++) {
    let v = (y + sy) % P2; if (v > M) v = P2 - 1 - v; const row = v * N;
    for (let x = 0; x < W; x++, i++) {
      let u = (x + sx) % P2; if (u > M) u = P2 - 1 - u; const t = row + u;
      let X = x + (ox[t] * amt | 0), Y = y + (oy[t] * amt | 0); if (solid) { X = X < 0 ? 0 : X >= W ? W - 1 : X; Y = Y < 0 ? 0 : Y >= H ? H - 1 : Y; } else if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const p = s[Y * W + X]; if (!p) continue;
      if (relief) { const m = re[t]; const r = Math.min(255, (p & 255) * m >> 7), G = Math.min(255, (p >> 8 & 255) * m >> 7), b = Math.min(255, (p >> 16 & 255) * m >> 7); d[i] = (p & 0xff000000) | b << 16 | G << 8 | r; } else d[i] = p;
    }
  }
  x2.putImageData(out, 0, 0);
}

// ---- cels -------------------------------------------------------------------------
// cel(name, [x0,y0,x1,y1] in units, painter): declares a part. It is painted when it is first shown, once, and from then on only moved.
const PAINTER = new Map(), CANVAS = new Map(), MARKUP = new Map();
let NS = ''; const as = (ns, fn) => { const o = NS; NS = ns; try { return fn(); } finally { NS = o; } }; // whose part it is: everybody has a 'chead' of their own
function cel(name, b, fn, o = {}) { PAINTER.set(NS + name, [b, fn, o, SHADE]); }
const has = (name) => PAINTER.has(name);
function painting(name, ctx, fn) { const keep = g, ns = NS, sh = SHADE; use(ctx); NS = ''; SHADE = PAINTER.get(name)[3]; reseed(hash(name.slice(name.indexOf(':') + 1))); try { fn(); } finally { g = keep; NS = ns; SHADE = sh; } }
let PX = 0;
/** A part as a small canvas at k pixels a unit, its edges roughened as in the approved pages. */
function celCanvas(name, k) {
  const id = name + '@' + k; let q = CANVAS.get(id); if (q) return q;
  const [b, fn, o] = PAINTER.get(name), pad = 5, c = document.createElement('canvas'); c.width = Math.ceil((b[2] - b[0] + pad * 2) * k); c.height = Math.ceil((b[3] - b[1] + pad * 2) * k);
  const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(k, 0, 0, k, (pad - b[0]) * k, (pad - b[1]) * k); painting(name, x, fn);
  x.setTransform(1, 0, 0, 1, 0, 0); PX = k; roughen(c, o.rough ?? .6, hash(name), o.relief ?? 1);
  const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.getContext('2d').drawImage(c, 0, 0); // the kept copy may live on the graphics card
  q = { c: f, x: b[0] - pad, y: b[1] - pad, w: c.width / k, h: c.height / k }; c.width = 0; CANVAS.set(id, q); return q;
}
/** The same part as SVG markup, painted by the same painter. */
function celMarkup(name) { let s = MARKUP.get(name); if (s === undefined) { const r = new Pen(name); painting(name, r, PAINTER.get(name)[1]); s = r.done(); MARKUP.set(name, s); } return s; }

// ---- a pen that writes SVG and answers to the part of the canvas interface the painters use --------------------
const n1 = (v) => { const s = (Math.round(v * 10) / 10).toString(); return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? '-' + s.slice(2) : s; };
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
let RULER = null;
class Pen {
  constructor(id = 'p') { this.id = 'ak' + hash(id).toString(36); this.k = 0; this.out = []; this.s = { m: [1, 0, 0, 1, 0, 0], fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1, globalCompositeOperation: 'source-over', font: '10px Andika', textAlign: 'start', depth: 0 }; this.stack = []; this.d = ''; this.depth = 0; this.pats = new Map(); }
  save() { this.stack.push({ ...this.s }); }
  restore() { const q = this.stack.pop(); if (!q) return; while (this.depth > q.depth) { this.out.push('</g>'); this.depth--; } this.s = q; }
  apply(m) { this.s.m = mul(this.s.m, m); }
  translate(x, y) { this.apply([1, 0, 0, 1, x, y]); } scale(x, y) { this.apply([x, 0, 0, y, 0, 0]); } rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.apply([c, s, -s, c, 0, 0]); }
  p(x, y) { const m = this.s.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  beginPath() { this.d = ''; this.at = null; }
  to(c, ...xy) { const o = c === 'M' ? null : this.at, P = []; for (let i = 0; i < xy.length; i += 2) { const [X, Y] = this.p(xy[i], xy[i + 1]), x = Math.round(X * 10) / 10, y = Math.round(Y * 10) / 10; P.push(x - (o ? o[0] : 0), y - (o ? o[1] : 0)); this.at = [x, y]; } if (c === 'M') this.start = this.at; this.d += (o ? c.toLowerCase() : c) + P.map((v, i) => { const s = n1(v); return i && s[0] !== '-' ? ' ' + s : s; }).join(''); }
  moveTo(x, y) { this.to('M', x, y); } lineTo(x, y) { this.to(this.d ? 'L' : 'M', x, y); } quadraticCurveTo(a, b, c, d) { this.to('Q', a, b, c, d); } bezierCurveTo(a, b, c, d, e, f) { this.to('C', a, b, c, d, e, f); } closePath() { this.d += 'z'; this.at = this.start; }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  ellipse(x, y, rx, ry, r, a, b, ccw) { const span = Math.min(6.2832, Math.abs(b - a)) * (ccw ? -1 : 1), n = Math.max(6, Math.ceil(Math.abs(span) * Math.max(2, Math.sqrt(Math.max(rx, ry))) * .8)), co = Math.cos(r), si = Math.sin(r); for (let i = 0; i <= n; i++) { const t = a + span * i / n, u = Math.cos(t) * rx, v = Math.sin(t) * ry; this.lineTo(x + u * co - v * si, y + u * si + v * co); } }
  arc(x, y, r, a, b, ccw) { this.ellipse(x, y, r, r, 0, a, b, ccw); }
  ink(c) { // colour and opacity; the one 'multiply' the painters use, a grey laid over a print, is that much black
    const q = this.s; let o = q.globalAlpha; if (q.globalCompositeOperation === 'multiply') { const [r, G, b] = hex(c); return ['#1a0f1c', +(1 - (r + G + b) / 765 + .02).toFixed(2)]; } if (typeof c !== 'string') return [this.pattern(c), o]; return [c, o]; }
  fill(rule) { if (!this.d) return; if (rule instanceof Object) rule = ''; const [c, o] = this.ink(this.s.fillStyle); this.out.push(`<path fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}${rule === 'evenodd' ? ' fill-rule="evenodd"' : ''} d="${this.d}"/>`); }
  stroke() { if (!this.d) return; const q = this.s, m = q.m, [c, o] = this.ink(q.strokeStyle), w = q.lineWidth * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); this.out.push(`<path fill="none" stroke="${c}" stroke-width="${+w.toFixed(2)}"${q.lineCap !== 'butt' ? ` stroke-linecap="${q.lineCap}"` : ''}${q.lineJoin !== 'miter' ? ` stroke-linejoin="${q.lineJoin}"` : ''}${o < 1 ? ` opacity="${o}"` : ''} d="${this.d}"/>`); }
  clip(rule) { const id = this.id + '-' + this.k++; this.out.push(`<clipPath id="${id}"><path${rule === 'evenodd' ? ' clip-rule="evenodd"' : ''} d="${this.d}"/></clipPath><g clip-path="url(#${id})">`); this.depth++; this.s.depth = this.depth; }
  fillRect(x, y, w, h) { this.beginPath(); this.rect(x, y, w, h); this.fill(); }
  pattern(c) { const id = this.id + '-' + this.k++, m = mul(this.s.m, c.m); this.out.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${c.w}" height="${c.h}" patternTransform="matrix(${m.map((v) => +v.toFixed(3)).join(' ')})">${c.markup}</pattern>`); return `url(#${id})`; }
  measureText(t) { RULER ||= document.createElement('canvas').getContext('2d'); RULER.font = this.s.font; return RULER.measureText(t); }
  fillText(t, x, y) { const f = /(\d+) ([\d.]+)px/.exec(this.s.font), m = this.s.m; this.out.push(`<text transform="matrix(${m.map((v) => +v.toFixed(3)).join(' ')})" x="${n1(x)}" y="${n1(y)}" font-family="Andika" font-weight="${f[1]}" font-size="${f[2]}"${this.s.textAlign === 'center' ? ' text-anchor="middle"' : ''} fill="${this.s.fillStyle}">${t.replace(/[<&]/g, (q) => ({ '<': '&lt;', '&': '&amp;' }[q]))}</text>`); }
  done() { while (this.depth--) this.out.push('</g>'); return this.out.join(''); }
}
for (const k of ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha', 'globalCompositeOperation', 'font', 'textAlign']) Object.defineProperty(Pen.prototype, k, { get() { return this.s[k]; }, set(v) { this.s[k] = v; } });

// ---- frames -----------------------------------------------------------------------
// A frame is the list of parts that make one picture, each with where it is: [{ n: part, m: matrix, clip }]. Assembling code draws with on() and put().
class Placer {
  constructor() { this.items = []; this.m = [1, 0, 0, 1, 0, 0]; this.c = null; this.stack = []; }
  save() { this.stack.push([this.m, this.c]); } restore() { [this.m, this.c] = this.stack.pop(); }
  translate(x, y) { this.m = mul(this.m, [1, 0, 0, 1, x, y]); } scale(x, y) { this.m = mul(this.m, [x, 0, 0, y, 0, 0]); } rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.m = mul(this.m, [c, s, -s, c, 0, 0]); }
  beginPath() {} ellipse(x, y, rx, ry) { this.e = [x, y, rx, ry]; } clip() { this.c = { m: this.m, e: this.e }; }
}
function put(n) { const q = NS + n; if (!PAINTER.has(q)) { console.error('artkit: no part ' + q); return; } g.items.push({ n: q, m: g.m, clip: g.c }); }
/** Put a finished frame inside another one, under the current move. */
const place = (items) => { for (const q of items) g.items.push({ n: q.n, m: mul(g.m, q.m), clip: q.clip && { m: mul(g.m, q.clip.m), e: q.clip.e } }); };
const frame = (fn) => { const keep = g, pl = new Placer(); use(pl); try { fn(); } finally { g = keep; } return pl.items; };
/** [x0, y0, x1, y1] of everything in a frame. */
function bounds(items) { let b = [1e9, 1e9, -1e9, -1e9]; for (const { n, m, clip } of items) { if (clip) continue; const q = PAINTER.get(n)[0]; for (const [x, y] of [[q[0], q[1]], [q[2], q[1]], [q[0], q[3]], [q[2], q[3]]]) { const X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; b = [Math.min(b[0], X), Math.min(b[1], Y), Math.max(b[2], X), Math.max(b[3], Y)]; } } return b; }
const mat = (m) => m.map((v) => +v.toFixed(3)).join(' ');
let UID = 0;
/** A frame as SVG markup: one <g data-part="..."> to a part, back to front. */
function markup(items) {
  const u = 'f' + (UID++).toString(36), seen = new Map(); // ids are kept apart, so any number of pictures may share a page
  return items.map(({ n, m, clip }, i) => { let s = celMarkup(n); const id = 'ak' + hash(n).toString(36), own = u + (seen.get(n) || 0); seen.set(n, (seen.get(n) || 0) + 1); s = s.replaceAll(id + '-', id + own + '-');
    s = `<g data-part="${n.slice(n.indexOf(':') + 1)}" transform="matrix(${mat(m)})">${s}</g>`; if (clip) { const [x, y, rx, ry] = clip.e, c = u + 'c' + i; s = `<clipPath id="${c}"><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" transform="matrix(${mat(clip.m)})"/></clipPath><g clip-path="url(#${c})">${s}</g>`; } return s; }).join('');
}
/** A frame as an <svg>. o: view [x, y, w, h] (else just big enough), height or width in px, title (what a screen reader says; without one it is hidden), bare: a <g>. */
function svg(items, o = {}) {
  if (o.bare) return `<g>${markup(items)}</g>`; const b = bounds(items), v = o.view || [b[0] - 4, b[1] - 4, b[2] - b[0] + 8, b[3] - b[1] + 8].map((x) => Math.round(x)), size = o.height ? ` height="${o.height}" width="${Math.round(o.height * v[2] / v[3])}"` : o.width ? ` width="${o.width}" height="${Math.round(o.width * v[3] / v[2])}"` : '';
  const t = o.title && String(o.title).replace(/[<&"]/g, (q) => ({ '<': '&lt;', '&': '&amp;', '"': '&quot;' }[q])); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(' ')}"${size}${t ? ` role="img" aria-label="${t}"` : ' aria-hidden="true"'}>${markup(items)}</svg>`;
}
/** A frame on somebody else's canvas, under its current transform. k: pixels a unit to paint the parts at (as shown: scale x devicePixelRatio). */
function paintFrame(ctx, items, k = 2) {
  for (const { n, m, clip } of items) { const q = celCanvas(n, k); ctx.save(); if (clip) { ctx.save(); ctx.transform(...clip.m); ctx.beginPath(); ctx.ellipse(...clip.e, 0, 0, 7); ctx.restore(); ctx.clip(); } ctx.transform(...m); ctx.drawImage(q.c, q.x, q.y, q.w, q.h); ctx.restore(); }
}

export { seed, rnd, rr, reseed, T, hex, mix, dk, lt, g, use, cache, pts, WARP, warped, flat, trace, box, paint, tuft, inside, at, line, stroke, dab, rect, SHADE, shadeSide, shade, ext, INK, own, wear, R, shirtUp, sheetUp, limb, INK2, closed, part, mirror, ell, leaf, hash, on, EASE, Track, Loose, TILE, makeTile, roughen, PAINTER, CANVAS, MARKUP, NS, as, cel, has, painting, PX, celCanvas, celMarkup, n1, mul, RULER, Pen, Placer, put, place, frame, bounds, mat, UID, markup, svg, paintFrame };

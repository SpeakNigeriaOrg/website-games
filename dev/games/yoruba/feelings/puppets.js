// Made by build.mjs out of ../body/ and girl.js. Change it there.
(() => {
// Brush, paint and wall. Everything is opaque; tone changes are hard edges.
// A path is written "x,y x,y! x,y": a smooth line through the points, "!" marks a corner.
'use strict';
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

// ---- the wall under the paint -------------------------------------------------
const NS = 256, N0 = (() => { reseed(99); const a = new Float32Array(NS * NS); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; })();
function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const x0 = X & 255, x1 = (X + 1) & 255, y0 = (Y & 255) * NS, y1 = ((Y + 1) & 255) * NS;
  const a = N0[y0 + x0], b = N0[y0 + x1], c = N0[y1 + x0], d = N0[y1 + x1]; return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
// Last pass: the edge of every coat wanders where the wall is rough. One displacement table, looked up, so it is
// quick enough for a cheap phone and works on cut-out pictures with alpha.
const RN = 256, RT = (() => { const a = new Float32Array(RN * RN * 3); for (let y = 0; y < RN; y++) for (let x = 0; x < RN; x++) { const f = (ox, k) => noise(ox + x * k / 2, 9 + y * k / 2), e = (v, w) => v * w, i = (y * RN + x) * 3; const u = Math.min(1, Math.min(x, RN - 1 - x) / 10), v = Math.min(1, Math.min(y, RN - 1 - y) / 10), q = Math.min(u, v); a[i] = e((f(0, .11) - .5) * 1.7 + (f(60, .7) - .5) * .7, q); a[i + 1] = e((f(120, .11) - .5) * 1.7 + (f(180, .7) - .5) * .7, q); a[i + 2] = e((f(30, .09) - f(30.6, .09)) * .05 + (f(90, .5) - .5) * .045, q); } return a; })();
function rough(cv, S, amt = 1) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, a = c.getImageData(0, 0, W, H), b = c.createImageData(W, H), s = new Uint32Array(a.data.buffer), d = new Uint32Array(b.data.buffer), o = b.data, k = 1 / S, m = S * amt; let i = 0;
  for (let y = 0; y < H; y++) { const r = (Math.floor(y * k * 2) & 255) * RN; for (let x = 0; x < W; x++, i++) {
    const t = (r + (Math.floor(x * k * 2) & 255)) * 3; let X = Math.round(x + RT[t] * m), Y = Math.round(y + RT[t + 1] * m); X = X < 0 ? 0 : X >= W ? W - 1 : X; Y = Y < 0 ? 0 : Y >= H ? H - 1 : Y;
    d[i] = s[Y * W + X]; const j = i * 4; if (o[j + 3]) { const l = 1 + RT[t + 2]; o[j] *= l; o[j + 1] *= l; o[j + 2] *= l; } } }
  c.putImageData(b, 0, 0);
}

// The painter's small lettering: one flat brush, one pass a stroke. Baseline 0, x-height 10, capitals 15.
// Used for every word of English on the wall. Yorùbá is never written with it: that is Andika (letters.js).
'use strict';
const HG = {
  a: [10, '8.4,-8 5,-10.3 1,-6 2,-1 5,0 8.2,-4', '8.6,-10 8.3,-3 9.6,0'], b: [10, '1.2,-15.5 1,-1', '1.2,-7 5,-10.2 8.8,-6 7.5,-1 4,.2 1,-1.6'], c: [8.6, '7.8,-8.4 4.6,-10.2 1,-6 2.2,-.8 5,.1 8,-1.8'],
  d: [10.2, '8.2,-7.6 5,-10.2 1,-6 2,-.8 5,0 8,-3', '8.6,-15.5 8.4,-4 9.6,0'], e: [9, '1.3,-5! 8,-5.6! 6.8,-9.6 4,-10.2 1,-6 2,-1 5,0 8.2,-2'], f: [7, '7,-14.8 4.4,-15.4 3.2,-12 3,0', '.4,-9.4! 6.2,-9.8!'],
  g: [10, '8.2,-8 5,-10.2 1,-6 2,-1 5,-.4 8.2,-4', '8.6,-10 8.4,1 6,5 1.6,4'], h: [9.8, '1.2,-15.5 1,0', '1.1,-6 4.8,-10 8,-8 8.2,0'], i: [3.6, '1.6,-9.8 1.6,0', '1.6,-14! 1.9,-13.4!'], j: [4.6, '2.6,-9.8 2.6,2 0,4.8', '2.7,-14! 3,-13.4!'],
  k: [9, '1.2,-15.5 1,0', '7.6,-10! 1.6,-4.6!', '3,-5.8! 8.2,0!'], l: [4, '1.5,-15.5 1.4,-2 3,0'], m: [15, '1.1,-9.8 1,0', '1.1,-6 4.2,-10 7,-8 7,0', '7,-6 10.4,-10 13,-8 13.2,0'], n: [9.8, '1.1,-9.8 1,0', '1.1,-6 4.8,-10 8,-8 8.2,0'],
  o: [10, '5,-10.2 1.4,-8 1.2,-3 4.6,.1 8.4,-2.6 8.6,-7.6 5,-10.2'], p: [10, '1.2,-9.8 1,5.4', '1.2,-7 5,-10.2 8.8,-6 7.5,-1 4,.2 1,-1.6'], r: [7, '1.1,-9.8 1,0', '1.1,-6 3.4,-9.4 6.6,-9.4'], s: [8, '6.8,-8.6 4,-10.2 1.4,-8 3.6,-5.6 6.4,-4 6,-.8 3.4,.1 .9,-1.4'],
  t: [7.2, '3.2,-14 3,-2.4 4.8,0 6.6,-.8', '.4,-9.6! 6.2,-10!'], u: [10, '1.2,-9.8 1.3,-2.6 4,0 7.8,-3', '8.2,-9.8 8.2,-3 9.4,0'], v: [8.8, '.8,-9.8! 4.2,0! 8,-10!'], w: [13, '.8,-9.8! 3.6,0! 6.6,-8! 9,0! 12.4,-10!'], x: [8.8, '1,-9.8! 7.8,0!', '7.6,-9.8! .8,0!'], y: [9, '1,-9.8! 4.6,-1!', '8,-9.8! 4.4,.4 2,4.8 .2,4.8'],
  A: [12.4, '.8,0! 6,-15.2! 11.4,0!', '2.8,-5.2! 9.6,-5.6!'], B: [11, '1.4,-15 1.2,0', '.8,-14.8! 6,-14.8 8.4,-11.6 6,-8.2 1.4,-7.8! 6.6,-7.8 9.6,-4 6.6,-.2 .8,0!'], C: [11.4, '10,-12.6 6.4,-15.2 1.4,-10 1.6,-4 6,.1 10.2,-2.6'], E: [10, '1.4,-15 1.3,0', '1,-14.8! 8.8,-15!', '1.4,-7.8! 7.6,-8!', '1,-.2! 9,-.4!'], L: [9.6, '1.4,-15 1.3,0', '1,-.2! 8.8,-.5!'], I: [4, '1.6,-15 1.5,0'], K: [11, '1.4,-15 1.3,0', '9.6,-15! 1.8,-6.6!', '3.8,-8.4! 10,0!'], R: [11, '1.4,-15 1.3,0', '1,-14.8! 6,-14.8 9,-11 6.6,-7.6 1.4,-7!', '4.6,-7.2! 9.8,0!'],
  1: [7, '1,-12! 4.2,-15.2! 4,0!'], 2: [10, '1,-11.6 4.6,-15.2 8.4,-11.6 5,-5.6 .8,-.4! 9,-.6!'], 3: [9.6, '1,-13.4 4.6,-15.2 7.8,-11.8 4,-8.2! 8.6,-4.6 5,.1 .8,-1.6'], 4: [10.4, '7,0! 6.8,-15! .8,-4.4! 9.6,-4.8!'], '-': [7, '1,-5.4! 5.8,-5.8!'],
  D: [12, '1.4,-15 1.2,0', '.8,-14.8! 6,-14.6 10.6,-9 9,-2 4,0 .8,0!'], F: [9.6, '1.4,-15 1.3,0', '1,-14.8! 8.8,-15!', '1.4,-7.8! 7.4,-8!'], G: [12.4, '10.4,-12.4 6.4,-15.2 1.2,-9 3,-1 7,0 10.6,-2.4 10.6,-6.4! 7,-6.4!'], H: [12.4, '1.4,-15 1.3,0', '10.6,-15 10.6,0', '1.4,-7.6! 10.6,-8!'], M: [15, '1.4,0! 2.2,-15! 7.4,-4! 12.6,-15! 13.4,0!'], N: [12.4, '1.4,0! 1.6,-15! 10.4,0! 10.6,-15!'],
  O: [13, '6.4,-15.2 1.6,-11 1.6,-4 6.4,.1 11.2,-4 11.2,-11 6.4,-15.2'], P: [10.6, '1.4,-15 1.3,0', '1,-14.8! 6,-14.8 9,-11 6.6,-7.2 1.4,-6.6!'], S: [10.4, '8.8,-12.8 5.2,-15.2 1.6,-12 4.6,-8.4 8.6,-5.6 7.8,-1.2 4.2,.1 1,-2'], T: [11, '.6,-14.6! 10.4,-15!', '5.6,-14.8 5.4,0'], U: [12, '1.4,-15 1.6,-4 5.4,0 9.8,-3 10.4,-15'], W: [16.4, '.8,-15! 4.2,0! 8,-11.4! 11.6,0! 15.4,-15!'], Y: [11, '.8,-15! 5.4,-7.4! 10.2,-15!', '5.4,-7.4! 5.2,0!'],
  '.': [4, '1.6,-.8! 2,-.4!'], ',': [4, '2.2,-1! 1,3!'], ':': [4.4, '1.8,-1! 2.1,-.6!', '1.8,-8! 2.1,-7.6!'], '?': [9, '1,-12 4.4,-15.2 7.8,-11.6 4.4,-7 4.2,-4.4', '4.2,-1! 4.5,-.6!'], "'": [3.6, '2,-15.4! 1.4,-12!'], ' ': [3.9]
};
const HM = { '\u0301': '3.2,-12.2! 6.6,-15.6!', '\u0300': '2.2,-15.6! 5.4,-12.2!', '\u0323': '4.4,3.4! 4.9,3.9!' };
const chars = s => { const out = []; for (const c of s.normalize('NFD')) HM[c] ? out[out.length - 1][1].push(c) : out.push([c, []]); return out; };
const handW = (s, z) => chars(s).reduce((w, [c]) => w + HG[c][0] + 1.5, -1.5) * z;
// z: size (1 = x-height 10). A flat brush held at a slant: the same stroke laid three times along the nib.
function hand1(d, x, y, z, w) {
  const Q = pts(d).map(p => ({ x: x + p.x * z + rr(-.22, .22) * z, y: y + p.y * z + rr(-.2, .2) * z, c: p.c })), n = Q.length;
  for (const k of [-.5, 0, .5]) { const ox = k * w * .62, oy = -k * w * .34; g.beginPath(); g.moveTo(Q[0].x + ox, Q[0].y + oy); for (let i = 0; i < n - 1; i++) { const b = Q[i], c = Q[i + 1], a = b.c || !i ? b : Q[i - 1], e = c.c || i > n - 3 ? c : Q[i + 2]; g.bezierCurveTo(b.x + (c.x - a.x) / 6 + ox, b.y + (c.y - a.y) / 6 + oy, c.x - (e.x - b.x) / 6 + ox, c.y - (e.y - b.y) / 6 + oy, c.x + ox, c.y + oy); } g.stroke(); }
}
function handText(s, x, y, z, col, w = 1.75) {
  g.lineCap = 'round'; g.lineJoin = 'round'; let word = '', cx = x; const wds = s.split(' ');
  wds.forEach((t, i) => { const yo = /[\u0300\u0301\u0323]|^o[.:]?$/.test(t.normalize('NFD')) && !/^Yor/.test(t); g.strokeStyle = yo ? T.red : col; g.lineWidth = w * z * (yo ? .86 : .66);
    for (const [c, m] of chars(t)) { const G = HG[c]; if (!G) { console.log('no glyph', c); continue; } const by = y + rr(-.35, .35) * z; G.slice(1).forEach(d => hand1(d, cx, by, z, w * z)); m.forEach(k => hand1(HM[k], cx + (c === 'u' ? .2 : 0), by, z, w * z)); cx += (G[0] + 1.5) * z; }
    cx += 5.4 * z; });
  return cx;
}

// The puppet stage. Every part is painted ONCE to its own small canvas (a cel) and from then on only moved.
// The bristle marks belong to the part, so they travel with it and never crawl.
'use strict';
let CELS = new Map(); // one map to a person, swapped before painting or drawing them
let PX = 2, SALT = 0;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

// ---- rough wall, precomputed ---------------------------------------------------
// The same edge-wobble round two put on the finished picture, here baked into each cel from a mirrored tile.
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
// cel(name, [x0,y0,x1,y1] in units, painter): paint once, keep.
function cel(name, b, fn, o = {}) {
  const k = o.px || PX, pad = 5, c = document.createElement('canvas');
  c.width = Math.ceil((b[2] - b[0] + pad * 2) * k); c.height = Math.ceil((b[3] - b[1] + pad * 2) * k);
  const keep = g, x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(k, 0, 0, k, (pad - b[0]) * k, (pad - b[1]) * k);
  use(x); reseed(hash(name) + SALT * 977); fn(); x.setTransform(1, 0, 0, 1, 0, 0); roughen(c, o.rough ?? .6, hash(name) + SALT * 5501, o.relief ?? 1); g = keep;
  // the working canvas lives in main memory; the kept copy is one the compositor may hold on the GPU
  const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.getContext('2d').drawImage(c, 0, 0);
  CELS.set(name, { c: f, x: b[0] - pad, y: b[1] - pad, w: c.width / k, h: c.height / k }); c.width = 0;
}
function put(n) { const q = CELS.get(n); if (q) g.drawImage(q.c, q.x, q.y, q.w, q.h); else console.error('no cel ' + n); }
const on = (x, y, r, sx, sy, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r * .0174533); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); };


// The people's parts: skulls, eyes, lips, plaits, clothes, arms and hands. From the animated trial's child designs; every face has its
// own outline and its own feature positions. Records are in people.js. Origin at the neck joint, up is negative, light from the left.
'use strict';
const HAIR = '#1c1615', HLIT = mix('#1c1615', T.grey, .36), GOLD = lt(T.yellow, .15);
const PINK = mix(T.red, T.white, .45);
const ext = d => box(flat(d, true));
// clothes: base, printed motif, flat dark side, fold strokes, contour
let INK = c => T.black; // contour colour; far things take a dark cut of their own paint
const own = c => dk(c, .66);
function wear(d, col, o = {}) {
  const ink = INK(col);
  paint(d, col, { dir: o.dir ?? 84, bw: o.bw || 11 });
  inside(d, () => { if (o.print) o.print(ext(d)); if (o.sh) { if (o.print) { g.globalCompositeOperation = 'multiply'; paint(o.sh, o.mul || '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; } else paint(o.sh, o.dark || dk(col, .3), { coat: .7, dir: 80 }); } (o.folds || []).forEach(f => line(f, dk(col, .5), o.fw || 4)); (o.hi || []).forEach(f => stroke(f, lt(col, .45), o.hw || 8, { dry: .55 })); });
  if (o.out) o.out.forEach(f => line(f, ink, 3.4, { t0: .3, t1: .4 })); else if (o.line !== 0) at(rr(-1.4, 1.4), rr(-1.2, 1.2), 1, 0, () => line(d, ink, o.line || 3.2, { closed: 1, t0: .6, t1: .5 }));
}
const R = (x, y, w, h, col, o = {}) => paint(rect(x, y, w, h, o.k ?? 1), col, { coat: .5, ...o });
function limb(d, k, sh, hi) { paint(d, k[0], { dir: 80, bw: 7 }); inside(d, () => { if (sh) paint(sh, k[1], { coat: .4 }); (hi || []).forEach(f => stroke(f, k[3], 6, { dry: .5 })); }); at(rr(-1, 1), rr(-1, 1), 1, 0, () => line(d, k[2], 2.6, { closed: 1, t0: .6, t1: .5 })); }
// ---- hair ------------------------------------------------------------------------
// One plaited row: a dark rope with its V stitches. Rows are laid on bare scalp, so the gaps between them are the partings.
function row(d, w) {
  line(d, HAIR, w, { even: 1 }); const F = flat(d, false); let run = 0;
  for (let i = 1; i < F.length; i++) {
    const [x, y] = F[i], dx = x - F[i - 1][0], dy = y - F[i - 1][1], m = Math.hypot(dx, dy) || 1; run += m; if (run < w * .62) continue; run = 0;
    const ux = dx / m, uy = dy / m, h = w * .4; g.strokeStyle = HLIT; g.lineWidth = .95; g.beginPath(); g.moveTo(x - ux * h - uy * h, y - uy * h + ux * h); g.lineTo(x, y); g.lineTo(x - ux * h + uy * h, y - uy * h - ux * h); g.stroke();
  }
}
const nap = (b, n, col) => { for (let i = 0; i < n; i++) { const x = rr(b[0], b[2]), y = rr(b[1], b[3]); line([[x, y], [x + rr(-2, 2), y - rr(1, 2.4)], [x + rr(-1, 3), y - rr(0, 2)]], col, 1.1, { even: 1 }); } }; // short coiled hair
const puff = (n, w, h) => cel(n, [-w - 6, -h - 8, w + 6, 10], () => { // a combed-out bunch, narrow where the band holds it
  const P = [[-5, 4, 1], [-w * .8, -h * .18], [-w, -h * .55], [-w * .62, -h * .95], [0, -h * 1.06], [w * .66, -h * .92], [w, -h * .5], [w * .78, -h * .14], [5, 4, 1]]; paint(P, HAIR, { coat: 0 });
  const F = flat(P, true); for (let i = 0; i < F.length; i += 2) if (F[i][1] < -3) dab(F[i][0], F[i][1], rr(1.6, 3), rr(1.6, 3), HAIR); inside(P, () => { nap([-w, -h, w, 0], 46, HLIT); for (const a of [-.6, -.2, .25, .65]) line([[0, 2], [w * a * .6, -h * .3], [w * a, -h * .6]], HLIT, 1.2); });
}, { relief: 0 });
const bob = (n, c, r = 5) => cel(n, [-r - 3, -r - 3, r + 3, r + 3], () => { dab(0, 0, r, r * .94, c); dab(-r * .2, -r * .2, r * .62, r * .55, lt(c, .3)); line([[-r * .8, r * .4], [0, r * .95], [r * .8, r * .4]], '#1b1210', 1.5); }, { relief: 0 });
const tail = (n, len, w, beads) => cel(n, [-9, -5, 9, len + (beads ? beads.length * 5 : 0) + 10], () => { // a hanging plait, with beads on its end if it has any
  row([[0, -2], [1, len * .4], [0, len]], w); if (!beads) { line([[-1.5, len - 1], [0, len + 5]], HAIR, 3); return; }
  beads.forEach((c, i) => { const y = len + 1 + i * 5; dab(0, y, 4, 2.9, c); line([[-3.6, y + 1.2], [0, y + 2.8], [3.6, y + 1.2]], '#1b1210', 1.1, { even: 1 }); });
}, { relief: 0 });

// ---- the face, in pieces ------------------------------------------------------------
const ear = (k, x, y, s, stud) => at(x, y, s, 0, () => { const E = '-6,-10 1,-14 8,-11 9,-1 4,9 -2,12 -7,8'; paint(E, mix(k[0], k[1], .35), { coat: 0 }); line('-5,-10 1,-14 8,-11 9,-1 4,9 -2,12', k[2], 2.5, { t0: .5, t1: .5 }); line('1,-8 5,-3 1,3', k[2], 1.7); if (stud === 'hoop') line('-1,12 -4,17 1,19 3,14', GOLD, 2.2, { even: 1 }); else if (stud) dab(0, 12.5, 2.7, 2.7, GOLD); });
function skull(k, F, shade, edge, brow) {
  paint(F, k[0], { dir: 76, bw: 9, coat: 0 });
  inside(F, () => { const b = box(flat(F, true)); for (let i = 0; i < 16; i++) tuft(rr(b[0], b[2] - 20), rr(b[1], b[3]), rr(18, 46), rr(4, 9), i % 2 ? mix(k[0], k[3], .13) : mix(k[0], k[1], .14)); paint(shade, mix(k[0], k[1], .62), { dir: 74, bw: 7, coat: .4 }); if (brow) stroke(brow, mix(k[0], k[3], .3), 10, { dry: .35, hair: 2 }); });
  line(edge, k[2], 3, { t0: .4, t1: .5 });
}
// near and far eye. up: how far the outer corner lifts; fold: a second line over the lid
function eye(n, k, e) {
  const { w, h, up = 1, fold } = e, s = n === 'cN' ? 1 : -1, B = [-w - 8, -h - 10, w + 8, h + 8], o = { relief: 0, rough: .3 }, P = a => a.map(([x, y, c]) => [x * s, y, c]);
  const top = P([[-w, 1.6], [-w * .45, -h * .85], [w * .25, -h], [w * .8, -h * .5], [w, -up]]), low = P([[w, -up], [w * .5, h * .75], [-w * .2, h * .95], [-w, 1.6]]), soft = mix(k[1], k[2], .45), lid = mix(k[0], k[1], .45), W = 3.3;
  const lash = () => line(P([[-w - .6, 2.4], [-w * .45, -h * .85], [w * .25, -h], [w * .8, -h * .5], [w + 2.4, -up - .4]]), k[2], W, { t0: .45, t1: .6 }), under = () => line(P([[w * .7, h * .4], [w * .2, h], [-w * .6, h * .75]]), soft, 1.3), crease = () => fold && line(P([[-w * .6, -h - 2.6], [w * .2, -h - 3.8], [w * .95, -h * .5 - 3.4]]), soft, 1.3);
  cel(n + '_ball', B, () => { paint(top.concat(low), mix(T.white, k[0], .12), { coat: 0 }); }, o);
  cel(n + '_open', B, () => { lash(); under(); crease(); }, o);
  cel(n + '_wide', B, () => { at(0, -1.2, 1, 0, lash); under(); }, o);
  cel(n + '_half', B, () => { paint(P([[-w - 1, 1.8, 1], [-w * .45, -h - 1], [w * .25, -h - 1.6], [w * .9, -h * .6], [w + 1.6, -up, 1], [w * .3, -h * .36], [-w * .4, -h * .22]]), lid, { coat: 0 }); line(P([[-w - .6, 2.2], [-w * .4, -h * .2], [w * .3, -h * .36], [w + 2.4, -up - .2]]), k[2], W, { t0: .5, t1: .6 }); under(); crease(); }, o);
  cel(n + '_happy', B, () => { line(P([[-w - .5, 3.2], [-w * .45, -h * .42], [w * .3, -h * .5], [w + 2, 2.4]]), k[2], 3.8, { t0: .5, t1: .5 }); line(P([[-w * .6, h * .95], [w * .1, h * .6], [w * .8, h * .9]]), soft, 1.3); }, o);
  cel(n + '_shut', B, () => line(P([[-w - .5, 0], [-w * .3, h * .55], [w * .4, h * .5], [w + 2, -up]]), k[2], 3.5, { t0: .5, t1: .5 }), o);
  cel(n + '_squeeze', B, () => line(P([[w * .95, -h * .8], [-w * .5, 0, 1], [w * .95, h * .8]]), k[2], 3.3, { t0: .6, t1: .5 }), o);
}
// The seam between the lips decides the feeling; the lips are laid above and below it. up/lo: fullness, bow: dip of the upper lip.
function lips(k, m) {
  const D = mix(k[1], T.red, m.tint ?? .16), L = mix(k[0], T.red, m.tint2 ?? .27), px = u => u * m.w * (u < 0 ? .86 : 1), O = { relief: 0, rough: .3 };
  const draw = (S, wd, th, ends) => {
    const y = u => { const t = (u + 1) * 2, i = Math.min(3, t | 0); return S[i] + (S[i + 1] - S[i]) * (t - i); }, X = u => px(u) * wd, U = m.up * th, V = m.lo * th;
    paint([[X(-1), y(-1), 1], [X(-.5), y(-.5) - U * .8], [X(-.16), y(-.16) - U], [X(.02), y(0) - U * (1 - m.bow)], [X(.2), y(.2) - U], [X(.55), y(.55) - U * .76], [X(1), y(1), 1], [X(.5), y(.5) + 1], [X(0), y(0) + 1], [X(-.5), y(-.5) + 1]], D, { coat: 0 });
    paint([[X(-.82), y(-.82), 1], [X(-.4), y(-.4)], [X(.4), y(.4)], [X(.82), y(.82), 1], [X(.48), y(.48) + V * .85], [X(.05), y(0) + V], [X(-.45), y(-.45) + V * .85]], L, { coat: 0 });
    line([-1, -.5, 0, .5, 1].map((u, i) => [X(u) * 1.04, S[i]]), k[2], 2.5, { t0: .6, t1: .6 }); if (ends) for (const s of [-1, 1]) line([[X(s) + s * 1.5, y(s) - 3.4], [X(s) + s * 3.8, y(s)], [X(s) + s * 2, y(s) + 3]], mix(k[1], k[2], .5), 1.5);
  };
  const M = (n, fn) => cel('m_' + n, [-30, -20, 36, 24], fn, O), chin = (y, w) => line([[-w, y], [0, y + 1.4], [w, y]], mix(k[1], k[2], .3), 1.4);
  M('calm', () => draw([-1.4, .7, .8, .7, -2.2], 1.04, .92)); M('smile', () => draw([-4.4, .4, 2, .4, -5.4], 1.24, .88, 1)); M('beam', () => draw([-7.4, 0, 3.4, .2, -8.6], 1.5, .92, 1));
  M('oh', () => { const e = '-4.4,-4 1,-6 6.4,-4 7,1.6 2,5.6 -3,4.8 -5.4,.6'; paint(e, '#33130f', { coat: 0 }); line(e, D, 3.6, { closed: 1, even: 1 }); });
  M('wince', () => { draw([3.6, -1.4, 2.4, -2, -4.4], 1.16, .7); line([[m.w * 1.3, -8], [m.w * 1.5, -4], [m.w * 1.36, 0]], k[2], 1.6); chin(12, 5); }); M('glum', () => { draw([5, .4, -1.2, .4, 5.4], 1.1, .85); chin(m.lo + 7, 5); });
  M('press', () => { draw([1.4, 0, -.6, -.8, -3.4], .8, .62); line([[m.w + 1, -6.4], [m.w + 3.4, -3], [m.w + 1.6, .4]], mix(k[1], k[2], .5), 1.5); });
  M('puff', () => { const a = m.w; paint([[a, -9], [a + 7, -13], [a + 14, -8], [a + 15, 1], [a + 8, 8], [a, 5]], mix(k[0], k[3], .22), { coat: 0 }); line([[a + 10, -12], [a + 16, -4], [a + 14, 4], [a + 7, 9]], k[2], 2); draw([.6, 0, 0, -.4, -1], .74, 1); });
}
const nose = (k, x, y, w, h, tip) => at(x, y, 1, 0, () => { // no bridge at this age: a soft ball, two wings, a shadow under it
  paint([[-w, 0], [-w * .7, -h * .62], [0, -h], [w * .75, -h * .6], [w * 1.06, .4], [w * .4, 2.6], [-w * .5, 2.4]], mix(k[0], k[1], .5), { coat: 0 }); dab(-w * .12, -h * .42, w * .5, h * .34, mix(k[0], k[3], .42));
  line([[-w * .95, -h * .3], [-w * 1.1, .6], [-w * .55, 2.2]], k[2], 2, { t0: .5, t1: .7 }); line([[-w * .5, 1.6], [0, 2.6 + tip], [w * .5, 1.6]], k[2], 2, { t0: .6, t1: .6 }); line([[w * .5, 2.4], [w * 1.16, .8], [w * .95, -h * .42]], k[2], 2.2, { t0: .7, t1: .4 });
});

// ---- clothes ------------------------------------------------------------------------
const checkCloth = (c1, c2, st) => b => { g.globalAlpha = .62; for (let x = b[0]; x < b[2] + 4; x += st) R(x, b[1] - 4, st * .46, b[3] - b[1] + 40, c1, { coat: 0, k: .4 }); for (let y = b[1]; y < b[3] + 4; y += st) R(b[0] - 4, y, b[2] - b[0] + 40, st * .46, c1, { coat: 0, k: .4 }); g.globalAlpha = 1; if (c2) for (let x = b[0] + st * .7; x < b[2]; x += st) line([[x, b[1]], [x, b[3]]], c2, 1, { even: 1 }); };
const GOWN = '-17,4! 0,18 18,3! 33,7 38,22 34,44 36,66! 46,110 56,176! -58,176! -46,112 -37,66! -36,44 -39,24 -33,8', GSH = '8,0! 14,36 4,70 16,120 8,180! 80,180! 80,0!';
const TEE = '-17,4! 0,14 18,3! 33,7 39,22 37,52 39,104! 0,108 -39,104! -37,52 -40,24 -33,8', NECK_D = '-13,-20! -12,-2 -22,10 0,20 22,10 12,-2 13,-20!';
const neckSkin = k => { limb(NECK_D, [k[0], k[1], k[2], k[3]], '1,-24! 4,0 0,24! 40,24! 40,-24!'); };
const WEAR = {
  sleeve(col, trim, o = {}) { cel('csleeve', [-20, -14, 26, 28], () => { wear('-15,-4 0,-11 17,-2 21,14 10,22 -6,23 -16,12', col, { line: 3, ...o }); if (trim) line('-15,14 -4,24 12,22 21,14', trim, 4, { even: 1 }); }); },
  gown(k, col, print, trim, collar) { cel('cbody', [-62, -22, 62, 178], () => { neckSkin(k); wear(GOWN, col, { print, sh: GSH, folds: ['-20,72 -28,120 -34,170', '4,72 2,120 8,170', '24,74 34,130'], fw: 3 }); line('-37,67 0,73 36,66', trim, 5, { even: 1 }); if (collar) for (const s of [-1, 1]) wear([[0, 17, 1], [s * 7, 13], [s * 17, 2, 1], [s * 29, 9], [s * 24, 24], [s * 8, 27]], collar, { line: 2.2 }); }); },
  tee(k, col, low, print, more) { cel('cbody', [-62, -22, 62, 178], () => { neckSkin(k); paint('-34,100! 34,100! 34,128! -34,128!', low, { coat: 0 }); wear(TEE, col, { print, sh: '14,0! 18,36 12,70 18,110! 60,110! 60,0!', folds: ['-26,84 -18,100', '8,88 2,104'], fw: 2.6 }); more && more(); }); }
};

// arms, hands and the give in a long reach
function armCels(k) {
  const arm = (L, a, b) => [[-4, -a], [L * .4, -a * 1.05], [L + 3, -b, 1], [L + 3, b, 1], [L * .4, a * 1.05], [-4, a]];
  for (const [n, L, a, b] of [['cua', 52, 9.5, 8], ['cfa', 48, 8.5, 6.6]]) for (const lit of [1, 0]) cel(n + (lit ? '' : 'd'), [-9, -14, L + 8, 14], () => { const D = arm(L, a, b), base = lit ? k[0] : mix(k[0], k[1], .55); paint(D, base, { dir: 3, bw: 6 }); inside(D, () => { paint([[-10, 2, 1], [L * .5, 3], [L + 8, 1, 1], [L + 8, 20, 1], [-10, 20, 1]], k[1], { coat: 0 }); if (lit) stroke([[2, -5], [L * .5, -5], [L - 4, -4]], k[3], 4, { dry: .6 }); }); line([[-2, -a], [L * .4, -a * 1.05], [L + 3, -b]], k[2], 2.8, { t0: .3, t1: .8 }); line([[-2, a], [L * .4, a * 1.05], [L + 3, b]], k[2], 3.2, { t0: .3, t1: .8 }); });
  // hands along +x from the wrist
  const H = (n, fn) => cel('h_' + n, [-8, -22, 36, 22], fn), pl = mix(k[0], T.white, .28);
  const fing = (x, y, r, l, w, c) => at(x, y, 1, r, () => { const D = [[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]]; paint(D, c || k[0], { coat: 0 }); line([[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]], k[2], 2, { even: 1 }); });
  const palm = (c, s) => { const D = '-5,-7 6,-9.5 15,-7.5 17,0 15,8 5,9.5 -5,7'; paint(D, c || k[0], { coat: .4 }); if (s) inside(D, () => paint('-8,2! 18,3! 18,16! -8,16!', k[1], { coat: 0 })); line('-5,-7 6,-9.5 14,-8', k[2], 2.4); line('-5,7 5,9.5 14,8', k[2], 2.8); };
  H('open', () => { fing(4, -7, -58, 14, 3); fing(13, -6, -22, 16, 2.8); fing(15, -2, -6, 18, 2.8); fing(15, 3, 9, 16.5, 2.7); fing(12, 7, 26, 13, 2.5); palm(null, 1); });
  H('grip', () => { palm(null, 1); fing(12, 5, 18, 12, 3); fing(13, 1, 6, 13, 3); fing(13, -3, -6, 12, 3); fing(4, -7, -20, 17, 3.4); });
  H('up', () => { fing(3, 7, 74, 12, 3, pl); fing(12, 6, 30, 15, 2.7, pl); fing(15, 2, 10, 17, 2.8, pl); fing(15, -3, -10, 16, 2.7, pl); fing(12, -7, -30, 13, 2.5, pl); palm(pl); line('2,-3 8,0 7,6', k[1], 1.8); });
  H('fist', () => { const D = '-5,-7 5,-11 16,-10 20,-2 18,8 8,11 -5,7'; paint(D, k[0], { coat: .4 }); inside(D, () => paint('-8,3! 26,3! 26,20! -8,20!', k[1], { coat: 0 })); line(D, k[2], 2.6, { closed: 1, even: 1 }); for (const y of [-5, -.5, 4]) line([[10, y], [19, y]], k[2], 1.8); fing(4, -7, 40, 12, 3); });
  H('flat', () => { fing(5, -7, -34, 11, 2.8); fing(14, -4.5, -3, 16, 2.6); fing(15, -.5, 0, 17.5, 2.6); fing(14, 3.4, 3, 16, 2.6); fing(12, 6.6, 8, 13, 2.4); palm(null, 1); });
}
function ik(sx, sy, tx, ty, L1, L2, bend) { // two bones, with a little give when the reach is long
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, k = Math.min(1.45, Math.max(1, d / (L1 + L2 - 1))); L1 *= k; L2 *= k; d = Math.max(d, Math.abs(L1 - L2) + 1);
  const a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), A = a + c * bend, ex = sx + Math.cos(A) * L1, ey = sy + Math.sin(A) * L1; return { A, ex, ey, B: Math.atan2(ty - ey, tx - ex), k };
}

// One boy, in parts that can each move. From design 6, "Low cut", in artlab/r3-animated (by way of ../brother-sister/people.js), with his
// features set further apart so that each can be touched, and leg, foot, ear and nose cut loose. Origin at the neck joint, up is negative.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), HEAD = .93, SOLE = 334;
const BOY = {
  k: ['#7a4b31', '#512e20', '#24130e', '#a66f4b'], F: { X: -28, Y: -50, w: 7.8, h: 5.4, up: 1.4 }, N: { X: 9, Y: -50, w: 9.8, h: 5.8, up: 1.4 }, ir: 5, brow: ['-11,.6 -2,-1.4 10,.2', 4, -12], mouth: [-11, -8.5],
  m: { w: 11.8, up: 4, lo: 5.8, bow: .22, tint: .12, tint2: .2 }, ear: [43, -44], nose: [-13, -28]
};
/** for the close views: only the parts that fill the picture, painted again at its size */
function paintPart(px, part) {
  const k = BOY.k, was = [CELS, PX, g]; CELS = new Map(); PX = px; if (part === 'hand') { armCels(k); handCels(k); } else mouthCels(k);
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
function handCels(k) {
  const pl = mix(k[0], T.white, .28), F = (x, y, r, l, w, c, nail) => at(x, y, 1, r, () => { const D = [[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]]; paint(D, c, { coat: 0 }); line(D, k[2], 1.6, { even: 1 }); if (nail) { const n = [[l * .62, -w * .62], [l * .8, -w * .66], [l * .95, 0], [l * .8, w * .66], [l * .62, w * .62]]; paint(n, mix(k[0], T.white, .62), { coat: 0 }); line(n, k[2], .9, { closed: 1, even: 1 }); } });
  const P = '-5,-7 6,-9.5 15,-7.5 17,0 15,8 5,9.5 -5,7', B = [-8, -22, 36, 22];
  // the back of the hand with its nails, the palm with its lines, and the palm with the fingers half closed
  cel('h_nails', B, () => { F(4, 7, 56, 14, 3.2, k[0], 1); F(12, 6.4, 20, 15.5, 2.9, k[0], 1); F(15, 2.2, 6, 18, 3, k[0], 1); F(15, -2.8, -7, 17, 2.9, k[0], 1); F(12, -7, -20, 13.5, 2.7, k[0], 1); paint(P, k[0], { coat: .4 }); line('-5,-7 6,-9.5 14,-8', k[2], 2); line('-5,7 5,9.5 14,8', k[2], 2); for (const y of [-5, -.5, 4]) line([[11, y - 1], [13, y], [11, y + 1]], k[1], 1.2); });
  for (const [n, s] of [['h_palm', 1], ['h_curl', .62]]) cel(n, B, () => { F(3, 7, 74, 12, 3, pl); F(12, 6, 26, 15 * s, 2.8, pl); F(15, 2, 9, 17.5 * s, 2.9, pl); F(15, -3, -9, 16.5 * s, 2.8, pl); F(12, -7, -26, 13 * s, 2.6, pl); paint(P, pl, { coat: .4 }); line('-5,-7 6,-9.5 14,-8', k[2], 2); line('-5,7 5,9.5 14,8', k[2], 2); line('0,6 5,3 8,-4 7,-8', k[1], 1.2); line('4,6 9,2 15,2', k[1], 1.2); line('9,-6 11,-1 16,-1', k[1], 1.2); });
}
function mouthCels(k) { // o: open; the lips, the teeth and the tongue each large enough to touch
  const D = mix(k[1], T.red, .12), L = mix(k[0], T.red, .24), O = { relief: 0, rough: .3 }, B = [-24, -20, 24, 26], TEETH = '#f6efe0';
  const lipsAround = (out, hole, fill) => { paint(out, L, { coat: 0 }); inside(out, () => paint('-30,-30! 30,-30! 30,-1! -30,-1!', D, { coat: 0 })); line(out, k[2], 1.6, { closed: 1, even: 1 }); paint(hole, '#33130f', { coat: 0 }); inside(hole, fill); line(hole, k[2], 1.5, { closed: 1, even: 1 }); };
  const teeth = (y0, y1, xs) => { paint([[-15, y0, 1], [15, y0, 1], [15, y1, 1], [-15, y1, 1]], TEETH, { coat: 0 }); for (const x of xs) line([[x, y0], [x, y1]], mix(k[1], T.white, .5), .9, { even: 1 }); line([[-15, y1], [15, y1]], mix(k[1], T.white, .3), 1, { even: 1 }); };
  const OUT = '-17,0 -10,-9 -4,-11 0,-9.5 4,-11 10,-9 17,0 11,10 0,13.5 -11,10', IN = '-13,-.5 -8,-5.6 0,-6.4 8,-5.6 13,-.5 8,7 0,8.8 -8,7', X = [-8, -4, 0, 4, 8];
  cel('m_wide', B, () => lipsAround(OUT, IN, () => { paint('-9,9 -8,3 -3,1.4 0,2 3,1.4 8,3 9,9!', mix(T.red, T.white, .32), { coat: 0 }); line('0,3 0,8', mix(T.red, k[1], .4), 1); teeth(-8, -1.6, X); }), O);
  const shut = (out, seam) => () => { paint(out, L, { coat: 0 }); inside(out, () => paint([[-30, -30, 1], [30, -30, 1], ...[...seam].reverse()], D, { coat: 0 })); line(out, k[2], 1.6, { closed: 1, even: 1 }); line(seam, k[2], 1.8, { even: 1 }); line([[-5, 5], [0, 5.8], [5, 5]], mix(k[0], T.white, .3), 1.4); };
  cel('m_lips', B, shut('-16,-.5 -9,-6 -4,-8 0,-6.4 4,-8 9,-6 16,-1 10,6 0,8.8 -10,6', [[-16, -.5], [-6, .6], [0, 0], [6, .6], [16, -1]]), O); cel('m_kiss', B, shut('-8,0 -6,-6 -3,-8 0,-6.6 3,-8 6,-6 8,0 5,7 0,9 -5,7', [[-8, 0], [0, .8], [8, 0]]), O);
  cel('m_teeth', B, () => lipsAround('-18,-3 -10,-8.5 0,-9.5 10,-8.5 18,-3 11,7 0,9.5 -11,7', '-15,-2.6 -8,-5.2 0,-5.8 8,-5.2 15,-2.6 8,4 0,5.6 -8,4', () => { teeth(-8, 8, X); line([[-15, 0], [0, .8], [15, 0]], mix(k[1], T.white, .2), 1.2, { even: 1 }); }), O);
  cel('m_tongue', B, () => { lipsAround(OUT, IN, () => teeth(-8, -2.4, X)); const t = '-7.5,2 -8,10 -6,17 0,20 6,17 8,10 7.5,2 0,.6'; paint(t, mix(T.red, T.white, .32), { coat: 0 }); line(t, k[2], 1.5, { closed: 1, even: 1 }); line('0,4 .4,10 0,15', mix(T.red, k[1], .4), 1.2); }, O);
}
function paintBoy(px) { // -> the parts, painted for one size
  const k = BOY.k, was = [CELS, PX, g]; CELS = new Map(); PX = px;
  armCels(k); handCels(k); mouthCels(k);
  cel('chead', [-58, -120, 66, 14], () => {
    skull(k, '-32,-92 -42,-75 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24 42,-48 45,-72 33,-96 0,-104', '32,-100! 36,-80 30,-60 35,-42 26,-24 9,-8 -1,8! 70,10! 70,-100!', '-38,-84 -42,-72 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24', '-27,-75 -10,-79 8,-76');
    const S = '29,-82! 32,-60! 35,-46! 44,-46 51,-60 52,-78 45,-94!', C = '-36,-83! -20,-85! 10,-85! 28,-80! 31,-68! 38,-66 52,-72 47,-94 29,-108 2,-112 -22,-107 -35,-95';
    paint(S, mix(k[1], HAIR, .5), { coat: 0 }); paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -112, 52, -68], 150, mix(HAIR, T.grey, .24))); inside(S, () => nap([28, -80, 54, -46], 40, HAIR)); line('52,-76 51,-60 45,-47', k[2], 2.4);
  });
  cel('ear', [-10, -18, 14, 16], () => ear(k, 0, 0, 1.12)); cel('nose', [-14, -14, 14, 8], () => nose(k, 0, 0, 8.8, 10.5, 0));
  eye('cF', k, BOY.F); eye('cN', k, BOY.N); lips(k, BOY.m);
  cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, BOY.ir, BOY.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, BOY.ir * .56, BOY.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 });
  cel('cbrow', [-16, -8, 16, 8], () => stroke(BOY.brow[0], k[2], BOY.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 });
  const O = mix(T.yellow, T.red, .42), low = mix(T.blue, T.black, .18);
  WEAR.tee(k, O, low, null, () => { line('-17,5 0,15 18,4', T.blue, 4.4, { even: 1 }); line('-38,54 0,60 38,54', T.white, 6, { even: 1 }); line('-38,64 0,70 38,64', T.blue, 4, { even: 1 }); }); WEAR.sleeve(T.white, T.blue);
  cel('shorts', [-46, 94, 46, 218], () => {
    for (const x of [19, -19]) wear([[x < 0 ? -40 : -3, 132, 1], [x - 22, 206, 1], [x + 20, 205, 1], [x < 0 ? 3 : 40, 132, 1]], low, { line: 3, sh: [[x + 6, 160, 1], [x + 3, 210, 1], [x + 50, 210, 1], [x + 50, 160, 1]], folds: [[[x - 8, 182], [x - 9, 194]]], fw: 2 });
    const D = '-37,100! 37,100! 39,140! 0,178! -39,140!'; paint(D, low, { coat: .3 }); inside(D, () => paint('14,90! 10,190! 60,190! 60,90!', dk(low, .3), { coat: 0 })); line('-37,100 -39,140', T.black, 3); line('37,100 39,140', T.black, 3); line('0,106 -1,140 0,176', dk(low, .5), 2);
  });
  cel('leg', [-18, 164, 18, 318], () => { limb('-14,168! -12,236 -11,262 -8,314! 8,314! 11,258 13,232 14,168!', k, '3,160! 5,240 2,314! 40,314! 40,160!'); line('-9,240 -1,245 7,240', k[2], 2); line('-7,231 0,228 6,231', k[3], 2.4); });
  cel('foot', [-32, -10, 18, 28], () => { limb('9,-6! 12,12 8,19 -20,19 -24,12 -12,5 -8,-6!', k); for (const x of [-20, -16, -12]) line([[x, 12], [x + 1, 17]], k[2], 1.5); paint('14,16! 12,22! -26,23! -27,17!', T.red, { coat: 0 }); line('4,2 -5,8 -10,18', T.red, 5, { even: 1 }); });
  // for the knee: the shin with the kneecap at its top, and the short leg of the shorts seen from the front when the thigh points at us
  cel('shank', [-20, -22, 20, 86], () => { limb('-15,-3! -14,-13 0,-18 14,-13 15,-2! 11,24 8,80! -8,80! -11,26!', k, '4,-20! 6,10 2,82! 40,82! 40,-20!'); paint('-9,-4 -5,-11 3,-11 8,-5 6,4 -6,4', k[3], { coat: .3 }); line('-9,5 -1,10 8,5', k[2], 2.4); line('-8,-6 0,-11 8,-6', k[3], 2.6); });
  cel('lap', [-30, -4, 30, 66], () => { wear('-22,2! 21,2! 25,26 23,56! 0,61 -23,56! -24,26', low, { line: 3, sh: '9,-4! 13,30 8,66! 60,66! 60,-4!' }); line('-22,51 0,56 22,51', dk(low, .5), 2.2); });
  // for the hair: a wooden comb, its handle at 0,0 and its teeth to the left; and the hair alone, which can stand up
  cel('comb', [-66, -16, 16, 16], () => { const w = '#d9a35c'; for (let i = 0; i < 5; i++) { const y = -10 + i * 5; line([[-18, y], [-60, y]], T.black, 4.4, { even: 1 }); line([[-18, y], [-59, y]], w, 2.6, { even: 1 }); } const h = '-24,-13! 6,-11 12,0 6,11 -24,13!'; paint(h, w, { dir: 4 }); line(h, T.black, 2.4, { closed: 1 }); }, { relief: 0 });
  cel('mop', [-46, -122, 62, -62], () => { const C = '-36,-83! -20,-85! 10,-85! 28,-80! 31,-68! 38,-66 52,-72 47,-94 29,-108 2,-112 -22,-107 -35,-95'; paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -112, 52, -68], 150, mix(HAIR, T.grey, .24))); });
  // seen from behind: his shirt without its collar, and the back of his head
  cel('bbody', [-62, -22, 62, 178], () => { neckSkin(k); wear('-17,-1! 0,2 18,-1! 33,7 39,22 37,52 39,104! 0,108 -39,104! -37,52 -40,24 -33,8', O, { sh: '14,-6! 18,36 12,70 18,110! 60,110! 60,-6!', folds: ['-22,20 -14,34', '24,20 16,34', '-26,84 -18,100', '8,88 2,104'], fw: 2.6 }); line('-17,0 0,3 18,0', T.blue, 4, { even: 1 }); line('-38,54 0,60 38,54', T.white, 6, { even: 1 }); line('-38,64 0,70 38,64', T.blue, 4, { even: 1 }); });
  cel('bhead', [-62, -120, 62, 14], () => { for (const s of [-1, 1]) on(s * 45, -44, 0, s, 1, () => ear(k, 0, 0, 1.05)); const S = '-43,-60 -42,-34 -28,-8 0,0 28,-8 42,-34 43,-60 0,-90'; paint(S, k[0], { dir: 76, bw: 9, coat: 0 }); inside(S, () => paint('16,-90! 22,-40 10,10! 60,10! 60,-90!', mix(k[0], k[1], .62), { coat: .4 })); line(S, k[2], 3, { closed: 1 }); const C = '-46,-60 -44,-30 -34,-20 0,-15 34,-20 44,-30 46,-60 44,-90 26,-108 0,-112 -26,-108 -44,-90'; paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-46, -112, 48, -14], 320, mix(HAIR, T.grey, .24))); });
  cel('heel', [-22, -10, 22, 28], () => { limb('-9,-6! -12,8 -11,18 0,21 11,18 12,8 9,-6!', k); line('-5,12 0,14 5,12', k[2], 1.6); paint('-14,16! 14,16! 14,23! -14,23!', T.red, { coat: 0 }); });
  // his belly when he lifts his shirt
  cel('bare', [-38, 56, 38, 110], () => { const b = '-36,56! 36,56! 37,108! -37,108!'; paint(b, k[0], { dir: 84 }); inside(b, () => { paint('14,50! 18,80 12,112! 60,112! 60,50!', mix(k[0], k[1], .62), { coat: .4 }); dab(0, 85, 7.4, 6.4, k[1]); dab(0, 86, 4.8, 4.2, k[2]); line('-8,80 0,77 8,80', k[3], 2.4); }); line('-36,56 -37,108', k[2], 3, { even: 1 }); line('36,56 37,108', k[2], 3, { even: 1 }); });
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
// One drawing. p: what has moved. Everything rests at REST.
const REST = { hr: 0, hx: 0, hy: 0, fx: -64, fy: 104, nx: 64, ny: 104, hF: 'flat', hN: 'flat', bend: 1, bendN: -1, shrug: 0, belly: 0, legF: 0, legN: 0, footN: 0, ear: 0, nose: 0, mouth: 'calm', eye: 'open', brow: 0, fr: 0, gx: -.2, gy: .2, knee: 0, comb: 0, mop: 0, bare: 0, back: 0, over: 0, sway: 0 }; // fr: how far the brows slope down to the nose; knee: how high the near knee is lifted, 0 to 1; comb: 1 when the near hand holds one, over his head; mop: how far the hair stands up; bare: how far he lifts his shirt; back: 1 from behind; over: 1 when the near hand is in front of his face
function drawBoy(cels, p) {
  CELS = cels; const D = 57.2958;
  const up = p.knee > .3, KY = 236 - 98 * p.knee;
  for (const [x, l, f] of [[19, p.legN + p.knee * 98, p.footN], [-19, p.legF, 0]]) if (!(up && x > 0)) on(x, -l, 0, 1, 1, () => { put('leg'); on(0, 312, f, 1, 1, () => put(p.back ? 'heel' : 'foot')); });
  on(0, 60, 0, 1 + p.belly, 1, () => on(0, -60, 0, 1, 1, () => put(p.back ? 'bbody' : 'cbody')));
  if (p.bare) { const y = 106 - 38 * p.bare; g.save(); g.beginPath(); g.rect(-60, y, 120, 110 - y); g.clip(); put('bare'); g.restore(); line([[-38, y], [0, y + 4], [38, y]], T.black, 6.4, { even: 1 }); line([[-37, y], [0, y + 4], [37, y]], mix(T.yellow, T.red, .42), 3.6, { even: 1 }); }
  if (up) { g.save(); g.beginPath(); g.rect(-80, 80, 80, 180); g.rect(-2, 80, 90, 66); g.clip(); put('shorts'); g.restore(); const t = 134 - 20 * p.knee; on(20, t, 0, 1, (KY + 12 - t) / 60, () => put('lap')); on(21, KY, 0, 1, 1, () => { on(0, 78, p.footN, 1, 1, () => put('foot')); put('shank'); }); } else put('shorts');
  const arm = far => {
    const y0 = 20 - p.shrug, sx = far ? -31 : 31, tx = far ? p.fx : p.nx, ty = (far ? p.fy : p.ny) - p.shrug * .7, q = ik(sx, y0, tx, ty, 50, 46, far ? p.bend : p.bendN), l = far ? '' : 'd', r = q.B * D;
    on(sx, y0, q.A * D, q.k, 1, () => put('cua' + l)); on(q.ex, q.ey, r, q.k, 1, () => put('cfa' + l)); on(tx, ty, r, .98, Math.abs(r) > 90 ? -.98 : .98, () => put('h_' + (far ? p.hF : p.hN)));
    on(sx, y0 - 2, Math.max(-24, Math.min(24, (q.A * D - 90) * .25)), far ? -1 : 1, 1, () => put('csleeve'));
  };
  arm(1); if (!p.comb && !p.over) arm(0);
  if (p.back) { on(p.hx, -2 + p.hy, p.hr, HEAD, HEAD, () => put('bhead')); if (p.over) arm(0); return; }
  on(p.hx, -2 + p.hy, p.hr, HEAD, HEAD, () => {
    put('chead'); if (p.mop) on(4, -80, 0, 1 + p.mop * .35, 1 + p.mop, () => on(-4, 80, 0, 1, 1, () => put('mop'))); on(...BOY.ear, p.ear, 1, 1, () => put('ear'));
    for (const [n, e] of [['cF', BOY.F], ['cN', BOY.N]]) on(e.X, e.Y, 0, 1, 1, () => {
      if (!/happy|shut|squeeze/.test(p.eye)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); on(p.gx * (e.w - BOY.ir) * .8, .2 + p.gy * 1.9, 0, 1, 1, () => put('ciris')); g.restore(); }
      put(n + '_' + p.eye); on(0, BOY.brow[2] - p.brow, n === 'cN' ? -p.fr : p.fr, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
    });
    on(BOY.nose[0], BOY.nose[1] - Math.abs(p.nose) * 12, p.nose * 40, 1 + Math.abs(p.nose), 1, () => put('nose')); on(...BOY.mouth, 0, 1, 1, () => put('m_' + p.mouth));
  });
  if (p.comb) { on(p.nx, p.ny - p.shrug * .7, p.combR ?? 0, 1, 1, () => put('comb')); arm(0); } else if (p.over) arm(0);
}

// His sister, on the same strings as the boy (../body/child.js): her own head, hair, dress and face, and everything else is moved by drawBoy. She is the girl in the pink
// dress of ../thank-you-2/folk.js. Then both of them, for the pictures of a page: window.BOY and window.GIRL.
'use strict';
const SIS = { k: ['#8a5636', '#5e3a26', '#2a1811', '#b57c55'], F: { X: -28, Y: -48, w: 8, h: 6, up: 1.5, fold: 1 }, N: { X: 9, Y: -48, w: 10, h: 6.6, up: 1.7, fold: 1 }, ir: 5.4, brow: ['-10,1.6 -2,-2 9,.4', 2.8, -14], mouth: [-11, -9], m: { w: 10.4, up: 4.2, lo: 6, bow: .36, tint: .14, tint2: .28 }, ear: [41, -41], nose: [-13, -28] };
const LAD = { ...BOY };
function paintGirl(px) {
  const kept = [BOY.k, BOY.m]; BOY.k = SIS.k; const cels = paintBoy(px); [BOY.k, BOY.m] = kept; // the arms, hands, legs and slippers are painted in her skin; the rest is painted again below
  const k = SIS.k, was = [CELS, PX, g]; CELS = cels; PX = px; const D = mix('#d98a7a', T.white, .06);
  cel('chead', [-76, -128, 86, 16], () => {
    for (const [x, y, s] of [[-50, -84, -1], [57, -82, 1]]) at(x, y, 1, s * 24, () => { const P = [[-6 * s, 12, 1], [-19, 2], [-21, -17], [-8, -30], [10, -29], [21, -15], [18, 4], [6 * s, 12, 1]]; paint(P, HAIR, { coat: 0 }); const F = flat(P, true); for (let i = 0; i < F.length; i += 2) dab(F[i][0], F[i][1], rr(1.6, 3.2), rr(1.6, 3), HAIR); inside(P, () => nap([-22, -30, 22, 12], 60, HLIT)); });
    skull(k, '-34,-92 -44,-74 -45,-57 -42,-46 -45,-32 -40,-15 -26,-1 -11,3 5,1 23,-8 36,-24 41,-46 46,-73 34,-97 0,-107', '33,-100! 37,-82 30,-62 35,-44 25,-26 8,-9 -2,8! 70,10! 70,-100!', '-40,-84 -44,-72 -45,-57 -42,-46 -45,-32 -40,-15 -26,-1 -11,3 5,1 23,-8 36,-24', '-27,-75 -10,-80 8,-77');
    const C = '-40,-80! -32,-88 -16,-86 2,-88 18,-85 30,-77 37,-62! 41,-50! 49,-54 52,-74 44,-96 24,-109 0,-113 -23,-108 -38,-95'; paint(C, mix(k[0], k[1], .55), { coat: 0 });
    inside(C, () => { for (const d of ['-40,-80 -44,-90 -48,-96', '-31,-86 -37,-95 -46,-100', '-20,-86 -26,-98 -40,-106', '-8,-87 -12,-101 -24,-112', '6,-88 12,-102 28,-112', '17,-85 26,-97 42,-104', '27,-78 37,-89 50,-94', '34,-68 43,-79 54,-86', '38,-56 47,-68 56,-78']) row(d, 7.6); line('-2,-88 0,-100 2,-114', mix(k[0], k[1], .25), 3.2, { even: 1 }); });
    line('-40,-81 -38,-95 -23,-108 0,-113 24,-109 44,-96 52,-74 48,-53', HAIR, 2.4, { even: 1 });
    for (const [x, y] of [[-46, -82], [51, -80]]) { dab(x, y, 6.4, 6.4, '#1b1210'); dab(x, y, 5, 5, T.yellow); dab(x - 1.4, y - 1.6, 1.8, 1.6, lt(T.yellow, .5)); }
  });
  cel('ear', [-10, -18, 14, 18], () => ear(k, 0, 0, 1, 'stud')); cel('nose', [-14, -14, 14, 8], () => nose(k, 0, 0, 7.8, 9.4, .1));
  eye('cF', k, SIS.F); eye('cN', k, SIS.N); lips(k, SIS.m); mouthCels(k);
  cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, SIS.ir, SIS.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, SIS.ir * .56, SIS.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 });
  cel('cbrow', [-16, -8, 16, 8], () => stroke(SIS.brow[0], k[2], SIS.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 });
  WEAR.gown(k, D, null, T.white, T.white); WEAR.sleeve(D, T.white);
  for (const n of ['shorts', 'mop', 'bare', 'lap']) cel(n, [0, 0, 2, 2], () => { });
  cel('foot', [-32, -10, 18, 28], () => { limb('9,-6! 12,12 8,19 -20,19 -24,12 -12,5 -8,-6!', k); for (const x of [-20, -16, -12]) line([[x, 12], [x + 1, 17]], k[2], 1.5); paint('14,16! 12,22! -26,23! -27,17!', T.yellow, { coat: 0 }); line('4,2 -5,8 -10,18', T.yellow, 5, { even: 1 }); });
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
{ const kept = new Map(), puppet = (who, L, make) => ({ rest: REST, stand(ctx, z, p = {}, S = 2) { const px = Math.max(.4, Math.round(z * S * 20) / 20), key = who + px; if (!kept.has(key)) { kept.set(key, make(px)); if (kept.size > 14) kept.delete(kept.keys().next().value); } const was = g, cels = CELS; Object.assign(BOY, L); use(ctx); ctx.save(); ctx.scale(z, z); ctx.translate(0, -SOLE); ctx.imageSmoothingQuality = 'high'; drawBoy(kept.get(key), { ...REST, ...p }); ctx.restore(); CELS = cels; Object.assign(BOY, LAD); if (was) use(was); } });
  window.BOY = puppet('boy', LAD, paintBoy); window.GIRL = puppet('girl', SIS, paintGirl); }

})();

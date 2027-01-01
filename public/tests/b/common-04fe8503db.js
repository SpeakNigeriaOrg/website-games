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

;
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

;
// Yorùbá on the wall. Always Andika, always the kit's own text: this file is handed syllables and never holds any.
// A word is set syllable by syllable, each standing on the line its mark belongs to, then painted: flat face, black shade, bristle tracks.
'use strict';
const YO = (z) => `${z}px Andika`;
const HIGH = '\u0301', LOW = '\u0300';
const levelOf = s => { const d = s.normalize('NFD'); return d.includes(HIGH) ? 2 : d.includes(LOW) ? 0 : 1; };
function widths(syls, z) { g.font = YO(z); let t = ''; return syls.map(s => { const a = g.measureText(t).width; t += s; return [a, g.measureText(t).width]; }); }
const heavy = z => z * .052; // the one weight we load is thickened into the sign-writer's
function setWord(syls, z, gap, col, chalk) {
  const was = g, W = widths(syls, z), w = W[W.length - 1][1], up = z * 1.18 + 2 * gap, h = up + z * .5, ox = 10, c = cvs(w + 28, h, SC), S = syls.map((s, i) => [s, W[i][0], -levelOf(s) * gap]);
  const lay = (f) => { g.font = YO(z); g.lineJoin = 'round'; g.textBaseline = 'alphabetic'; for (const [s, x, y] of S) f(s, x, y); };
  g.translate(ox, up); reseed(5);
  if (chalk) { g.strokeStyle = chalk; for (const [lw, a] of [[2.2, .85], [1, .6]]) { g.lineWidth = lw; g.globalAlpha = a; g.save(); g.translate(rr(-.8, .8), rr(-.8, .8)); lay((s, x, y) => g.strokeText(s, x, y)); g.restore(); } g.globalAlpha = 1; }
  else {
    const t = z * .062; g.fillStyle = g.strokeStyle = T.black; g.lineWidth = heavy(z); for (let i = 14; i >= 1; i--) { g.save(); g.translate(t * i / 14, t * i / 14); lay((s, x, y) => { g.fillText(s, x, y); g.strokeText(s, x, y); }); g.restore(); }
    const f = cvs(w + 28, h, SC); g.translate(ox, up); g.fillStyle = g.strokeStyle = col; g.lineWidth = heavy(z); lay((s, x, y) => { g.fillText(s, x, y); g.strokeText(s, x, y); });
    g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < w / 5; i++) tuft(rr(-10, w), rr(-up, z * .4), rr(20, 70), z * .11, rnd() < .5 ? lt(col, .13) : dk(col, .11)); for (const [, x, y] of S) stroke([[x + z * .06, y - z * .66], [x + z * .055, y - z * .3], [x + z * .06, y - z * .1]], lt(col, .3), z * .045, { dry: .5 });
    use(c.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(f, 0, 0);
  }
  rough(c, SC, .85); use(was); return { c, ox, oy: up, w, W, S, z, gap };
}
// small Yorùbá: over a head, or inside a line of English
function small(s, x, y, z, col) { g.font = YO(z); g.fillStyle = g.strokeStyle = col; g.lineWidth = heavy(z) * 1.1; g.lineJoin = 'round'; g.fillText(s, x, y); g.strokeText(s, x, y); return g.measureText(s).width; }

;
// The answer in words, on the wall before anything has been touched: a visitor who came with a question reads it and hears it at once.
// The words go as soon as something in the picture is touched, because that is where the picture writes its own.
//   const place = firstWords(wall, [{ yo, en, play, col }]);   place(x, y, w) in CSS pixels, after every layout
// yo comes from the page's own data, never typed. play: null for a word with no recording, which is then written without the mark. line: a whole sentence, its English underneath.
'use strict';
function firstWords(wall, items) {
  const box = document.createElement('div'); box.className = 'first';
  for (const { yo, en, play, col, line } of items) {
    const b = document.createElement(play ? 'button' : 'p'), w = Object.assign(document.createElement('b'), { lang: 'yo', textContent: yo }); if (play) { b.type = 'button'; b.onclick = play; } if (line) b.className = 'line'; if (col) b.style.color = col;
    b.append(w, ' ', Object.assign(document.createElement('span'), { textContent: en })); box.append(b);
  }
  wall.append(box); wall.addEventListener('click', (e) => { if (!box.contains(e.target) && e.target.closest('[data-n]')) box.remove(); });
  wall.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-n=piece]')) box.remove(); });
  return (x, y, w) => Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px' });
}

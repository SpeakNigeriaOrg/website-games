// From story/paint, cut down to what this film uses.
// Copied from window/paint/rig.js (which copied it from artlab/r3-animated; its STYLE.md holds the rules) and changed here for the story.
// The puppet stage. Every part is painted ONCE to its own small canvas (a cel) and from then on only moved.
// The bristle marks belong to the part, so they travel with it and never crawl.
'use strict';
const CELS = new Map(); let PX = 2, CELPX = 0;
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
// cel(name, [x0,y0,x1,y1] in units, painter): painted once, when it is first drawn or when there is a moment to spare (pump), then kept.
const WAITING = new Map();
// NS: whose cels these are ('kid:', 'mum:'); everybody has a 'chead' of their own.
let NS = ''; const as = (ns, fn) => { const o = NS; NS = ns; try { return fn(); } finally { NS = o; } };
function cel(name, b, fn, o = {}) { CELS.delete(NS + name); WAITING.set(NS + name, [b, fn, o]); }
function make(name) {
  const [b, fn, o] = WAITING.get(name); WAITING.delete(name); const ns = NS; NS = '';
  const k = o.px || PX, pad = 5, c = document.createElement('canvas');
  c.width = Math.ceil((b[2] - b[0] + pad * 2) * k); c.height = Math.ceil((b[3] - b[1] + pad * 2) * k);
  const keep = g, x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(k, 0, 0, k, (pad - b[0]) * k, (pad - b[1]) * k);
  use(x); reseed(hash(name)); fn(); x.setTransform(1, 0, 0, 1, 0, 0); roughen(c, o.rough ?? .6, hash(name), o.relief ?? 1); g = keep;
  // the working canvas lives in main memory; the kept copy is one the compositor may hold on the GPU
  const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.getContext('2d').drawImage(c, 0, 0);
  NS = ns; CELS.set(name, { c: f, x: b[0] - pad, y: b[1] - pad, w: c.width / k, h: c.height / k }); c.width = 0;
}
/** Paint waiting cels for about ms milliseconds; returns how many still wait. */
function pump(ms) { const t = performance.now(); for (const n of [...WAITING.keys()]) { make(n); if (performance.now() - t > ms) break; } return WAITING.size; }
function put(n) { n = NS + n; if (WAITING.has(n)) make(n); const q = CELS.get(n); if (q) g.drawImage(q.c, q.x, q.y, q.w, q.h); else console.error('no cel ' + n); }
const on = (x, y, r, sx, sy, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r * .0174533); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); };

// ---- acting --------------------------------------------------------------------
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

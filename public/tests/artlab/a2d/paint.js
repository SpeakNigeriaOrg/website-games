/* paint.js: the brush box. Canvas 2D only. Everything else in this folder is drawn with these few tools.
   The idea: a shape is a flat colour plus an indigo shade that creeps in from the side away from the light
   and an amber edge on the side facing it. Same two colours on every object, so the world holds together. */
'use strict';
const LIGHT = { dx: -0.78, dy: -0.62, shade: '#2a1650', rim: '#ffd489' };
const TAU = Math.PI * 2;
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hx = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, '0')).join(''); };
const rgba = (h, a) => { const v = hx(h); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; };
const S = d => new Path2D(d);
const mk = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; };

/* Catmull-Rom through points. [x,y,1] makes that point a hard corner. */
function blob(p, open, ten = 1) {
  const q = new Path2D(), n = p.length, at = i => open ? p[clamp(i, 0, n - 1)] : p[(i + n) % n], k = ten / 6;
  q.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), kb = b[2] ? 0 : k, kc = c[2] ? 0 : k;
    q.bezierCurveTo(b[0] + (c[0] - a[0]) * kb, b[1] + (c[1] - a[1]) * kb, c[0] - (d[0] - b[0]) * kc, c[1] - (d[1] - b[1]) * kc, c[0], c[1]);
  }
  if (!open) q.closePath();
  return q;
}
const poly = p => { const q = new Path2D(); p.forEach((a, i) => i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1])); q.closePath(); return q; };
/* sample a smooth line: returns [x,y,r,nx,ny] */
function sample(p, per = 8) {
  const out = [], n = p.length, at = i => p[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < per + (i === n - 2 ? 1 : 0); j++) {
    const t = j / per, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
    out.push([f(0), f(1), lerp(b[2] ?? 1, c[2] ?? 1, t * t * (3 - 2 * t))]);
  }
  out.forEach((o, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; o[3] = -(b[1] - a[1]) / l; o[4] = (b[0] - a[0]) / l; });
  return out;
}
/* tapered round-ended stroke: points are [x,y,radius] */
function tube(p, per = 8) {
  const s = sample(p, per), q = new Path2D(), n = s.length - 1, A = s[0], B = s[n];
  s.forEach((o, i) => { const x = o[0] + o[3] * o[2], y = o[1] + o[4] * o[2]; i ? q.lineTo(x, y) : q.moveTo(x, y); });
  let a = Math.atan2(B[4], B[3]); q.arc(B[0], B[1], Math.max(.01, B[2]), a, a - Math.PI, true);
  for (let i = n; i >= 0; i--) q.lineTo(s[i][0] - s[i][3] * s[i][2], s[i][1] - s[i][4] * s[i][2]);
  a = Math.atan2(-A[4], -A[3]); q.arc(A[0], A[1], Math.max(.01, A[2]), a, a - Math.PI, true);
  q.closePath(); return q;
}
const ell = (x, y, rx, ry = rx, a = 0) => { const q = new Path2D(); q.ellipse(x, y, Math.abs(rx), Math.abs(ry), a, 0, TAU); return q; };
const rrect = (x, y, w, h, r) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; };
const scaleOf = c => { const m = c.getTransform(); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); };
const FAR = 20000;
/* draw only the blurred ghost of a path: soft shadow, glow, blush */
function soft(c, path, col, blur, dx = 0, dy = 0, rule) {
  const m = c.getTransform(), k = scaleOf(c);
  c.save(); c.shadowColor = col; c.shadowBlur = blur * k * 2; c.shadowOffsetX = dx * k - FAR; c.shadowOffsetY = dy * k;
  c.setTransform(m.a, m.b, m.c, m.d, m.e + FAR, m.f); c.fillStyle = '#000'; c.fill(path, rule || 'nonzero'); c.restore();
}
/* colour creeping in from the edge of a path, inside it only */
function inner(c, path, col, blur, dx, dy) {
  const inv = new Path2D(), z = 4000 / scaleOf(c); inv.rect(-z, -z, z * 2, z * 2); inv.addPath(path);
  c.save(); c.clip(path); soft(c, inv, col, blur, dx, dy, 'evenodd'); c.restore();
}
/* the basic mark: flat colour, shade side, light side */
function form(c, path, fill, o = {}) {
  if (fill) { c.fillStyle = fill; c.fill(path); }
  if (o.over) { c.save(); c.clip(path); o.over(c); c.restore(); }
  const d = o.d ?? 6, b = o.b ?? d * .9, L = LIGHT;
  if (o.sa !== 0) inner(c, path, rgba(o.sh || L.shade, o.sa ?? .42), b, L.dx * d, L.dy * d);
  if (o.ra) inner(c, path, rgba(o.rim || L.rim, o.ra), o.rb ?? (o.rw ?? 1.6) * .5, -L.dx * (o.rw ?? 1.6), -L.dy * (o.rw ?? 1.6));
}
/* light a whole group as if it were one solid: box is [x,y,w,h] in current units */
function lit(c, box, fn, o = {}) {
  const m = c.getTransform(), k = scaleOf(c), pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(p => { const x = box[0] + p[0] * box[2], y = box[1] + p[1] * box[3]; return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; });
  const x0 = Math.floor(Math.min(...pts.map(p => p[0]))) - 2, y0 = Math.floor(Math.min(...pts.map(p => p[1]))) - 2, w = Math.ceil(Math.max(...pts.map(p => p[0]))) - x0 + 2, h = Math.ceil(Math.max(...pts.map(p => p[1]))) - y0 + 2;
  const t = mk(w, h), g = t.getContext('2d'); g.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); fn(g);
  const pad = 40, inv = mk(w + pad * 2, h + pad * 2), v = inv.getContext('2d'); v.fillStyle = '#000'; v.fillRect(0, 0, inv.width, inv.height); v.globalCompositeOperation = 'destination-out'; v.drawImage(t, pad, pad);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  const L = LIGHT, pass = (col, blur, dx, dy) => { g.shadowColor = col; g.shadowBlur = blur * k * 2; g.shadowOffsetX = dx * k - FAR; g.shadowOffsetY = dy * k; g.drawImage(inv, FAR - pad, -pad); };
  const d = o.d ?? 8;
  if (o.sa !== 0) pass(rgba(o.sh || L.shade, o.sa ?? .38), o.b ?? d, L.dx * d, L.dy * d);
  if (o.wash) pass(rgba(o.rim || L.rim, o.wash), d * .55, -L.dx * d * .55, -L.dy * d * .3);
  if (o.ra !== 0) pass(rgba(o.rim || L.rim, o.ra ?? .8), o.rb ?? .7, -L.dx * (o.rw ?? 1.5), -L.dy * (o.rw ?? 1.5));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (o.alpha) c.globalAlpha = o.alpha; c.drawImage(t, x0, y0); c.restore();
}
const at = (c, x, y, a, sx, sy, fn) => { c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(sx, sy ?? sx); fn(c); c.restore(); };
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(s.length < 2 ? 0 : i / (s.length - 1), k)); return g; };
const rad = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(i / (s.length - 1), k)); return g; };
const line = (c, path, col, w, cap = 'round') => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(path); };
const fillp = (c, path, col) => { c.fillStyle = col; c.fill(path); };
/* dry brush: broken parallel bristle marks inside a box, call inside a clip */
function dry(c, x, y, w, h, col, a, n, seed = 1, ang = 0, len = .4) {
  const r = rng(seed); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(ang); c.strokeStyle = col; c.lineCap = 'round';
  const R = Math.hypot(w, h) / 2;
  for (let i = 0; i < n; i++) { const u = (r() * 2 - 1) * R, v = (r() * 2 - 1) * R, l = R * len * (.3 + r()); c.globalAlpha = a * (.25 + r() * .75); c.lineWidth = (.4 + r() * 1.6) * Math.min(1.6, R / 60 + .02); c.beginPath(); c.moveTo(u - l, v); c.quadraticCurveTo(u, v + (r() - .5) * R * .06, u + l, v); c.stroke(); }
  c.restore();
}
/* paper tooth: one 192px tile laid over everything */
let _grain; function grainTile() {
  if (_grain) return _grain; const n = 192, k = mk(n, n), g = k.getContext('2d'), im = g.createImageData(n, n), r = rng(7);
  for (let i = 0; i < n * n; i++) { const v = r() + r() + r() - 1.5, b = v > 0 ? 255 : 20; im.data.set([b, b * .96, b * .9, Math.abs(v) * 62], i * 4); }
  g.putImageData(im, 0, 0); return _grain = k;
}
function grain(c, a = .5, atop) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = atop ? 'source-atop' : 'source-over'; c.globalAlpha = a; c.fillStyle = c.createPattern(grainTile(), 'repeat'); c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }
/* repeating cloth: draws a tile once at 4x and hands back a pattern sized in current units */
const _tiles = {}; function cloth(c, name, size, draw, ang = 0) {
  const k = 220 / size, t = _tiles[name] || (_tiles[name] = (() => { const q = mk(size * k, size * k), g = q.getContext('2d'); g.scale(k, k); draw(g, size); return q; })());
  const p = c.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix().rotate(ang).scale(1 / k)); return p;
}
/* fabric fold: a tapered soft crease */
const fold = (c, pts, col, a, w) => { c.save(); c.globalAlpha = a; fillp(c, tube(pts.map((p, i) => [p[0], p[1], w * Math.sin(Math.PI * (i + .35) / (pts.length - .3))])), col); c.restore(); };

/* Sign lettering: brush strokes on a 60x100 cell. Only the letters the five sign words need. */
const GL = {
  A: [44, [[2, 100], [22, 2], [43, 100]], [[9, 66], [36, 66]]], B: [40, [[6, 2], [6, 98]], [[6, 3], [32, 6], [34, 30], [28, 46], [6, 48]], [[6, 48], [36, 54], [39, 78], [30, 96], [6, 98]]],
  E: [36, [[35, 3], [5, 3], [5, 98], [36, 98]], [[5, 49], [30, 49]]], I: [12, [[6, 2], [6, 98]]], J: [34, [[29, 2], [29, 76], [20, 98], [8, 95], [2, 82]]],
  K: [42, [[6, 2], [6, 98]], [[38, 3], [8, 54]], [[17, 42], [41, 98]]], L: [34, [[5, 2], [5, 98], [34, 98]]], N: [44, [[5, 98], [5, 2], [39, 98], [39, 2]]],
  O: [52, [[26, 1], [7, 13], [2, 50], [8, 87], [26, 99], [44, 87], [50, 50], [45, 13], [26, 1]]], U: [43, [[5, 2], [5, 70], [11, 91], [22, 99], [33, 91], [38, 70], [38, 2]]], S: [40, [[37, 16], [26, 2], [9, 7], [5, 27], [19, 46], [34, 62], [36, 84], [21, 99], [3, 88]]], ' ': [18]
};
const CURVY = 'BJOSU';
/* word: [letter, tone, dot]; tone 1 acute, -1 grave */
const WORDS = { ILE: ['I', 'L', 'E1'], OJA: ['O.', 'J', 'A-'], ASO: ['A', 'S.', 'O.'], OUNJE: ['O', 'U1', 'N', 'J', 'E.'], EKAABO: ['E.', ' ', 'K', 'A1', 'A-', 'B', 'O.-'] };
function letter(c, word, x, y, h, col, o = {}) {
  const w = WORDS[word], k = h / 100, gap = 17; let tot = -gap; w.forEach(l => tot += GL[l[0]][0] + gap);
  c.save(); c.translate(x - (o.left ? 0 : tot * k / 2), y); c.scale(k, k);
  const run = (cc, dx, dy, lw) => { let px = dx; c.strokeStyle = c.fillStyle = cc; c.lineJoin = 'round'; c.lineCap = 'round'; w.forEach(l => { const G = GL[l[0]]; c.save(); c.translate(px, dy);
      G.slice(1).forEach(s => { c.lineWidth = lw; c.stroke(CURVY.includes(l[0]) && s.length > 2 ? blob(s, true) : (() => { const q = new Path2D(); s.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); return q; })()); });
      const m = G[0] / 2; if (l.includes('.')) { c.beginPath(); c.arc(m, 124, lw * .56, 0, TAU); c.fill(); }
      if (l.includes('1')) { c.lineWidth = lw * .86; c.stroke(S(`M${m - 5} -20L${m + 10} -38`)); } if (l.includes('-')) { c.lineWidth = lw * .86; c.stroke(S(`M${m + 5} -20L${m - 10} -38`)); }
      c.restore(); px += G[0] + gap; }); };
  if (o.drop) run(o.drop, 5, 5, 18); run(col, 0, 0, 17); if (o.hi) { c.globalAlpha = .55; run(o.hi, -2.5, -3, 4); }
  c.restore(); return tot * k;
}

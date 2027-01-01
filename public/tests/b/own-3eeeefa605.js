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


;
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
function eye(n, k, e, r) {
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

;
// The boy of ../body/child.js (design 6, "Low cut", in artlab/r3-animated), with legs that bend and a back view, so that he can sit, run,
// walk away and lie down. Origin at the neck joint, up is negative.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const HEAD = .93, SOLE = 334, HIP = 132, THIGH = 105, SHIN = 75;
const BOY = {
  k: ['#7a4b31', '#512e20', '#24130e', '#a66f4b'], F: { X: -28, Y: -50, w: 7.8, h: 5.4, up: 1.4 }, N: { X: 9, Y: -50, w: 9.8, h: 5.8, up: 1.4 }, ir: 5, brow: ['-11,.6 -2,-1.4 10,.2', 4, -12], mouth: [-11, -8.5],
  m: { w: 11.8, up: 4, lo: 5.8, bow: .22, tint: .12, tint2: .2 }, ear: [43, -44], nose: [-13, -28]
};
function paintBoy(px) { // -> the parts, painted for one size
  const k = BOY.k, was = [CELS, PX, g]; CELS = new Map(); PX = px;
  armCels(k);
  cel('chead', [-58, -120, 66, 14], () => {
    skull(k, '-32,-92 -42,-75 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24 42,-48 45,-72 33,-96 0,-104', '32,-100! 36,-80 30,-60 35,-42 26,-24 9,-8 -1,8! 70,10! 70,-100!', '-38,-84 -42,-72 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24', '-27,-75 -10,-79 8,-76');
    const S = '29,-82! 32,-60! 35,-46! 44,-46 51,-60 52,-78 45,-94!', C = '-36,-83! -20,-85! 10,-85! 28,-80! 31,-68! 38,-66 52,-72 47,-94 29,-108 2,-112 -22,-107 -35,-95';
    paint(S, mix(k[1], HAIR, .5), { coat: 0 }); paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -112, 52, -68], 150, mix(HAIR, T.grey, .24))); inside(S, () => nap([28, -80, 54, -46], 40, HAIR)); line('52,-76 51,-60 45,-47', k[2], 2.4);
  });
  cel('cheadB', [-62, -120, 62, 14], () => { // from behind: nape, two ears, the cut
    ear(k, 45, -44, 1.05); at(-45, -44, -1, 0, () => ear(k, 0, 0, 1.05), 1);
    skull(k, '-36,-92 -45,-72 -44,-46 -36,-22 -22,-5 0,1 22,-5 36,-22 44,-46 45,-72 36,-92 0,-104', '14,-100! 24,-50 14,-10 8,8! 70,8! 70,-100!', '-44,-46 -36,-22 -22,-5 0,1 22,-5 36,-22 44,-46');
    const S = '-45,-60! -40,-32! -24,-20 0,-17 24,-20 40,-32! 45,-60!', C = '-46,-54 -47,-78 -36,-98 -14,-111 14,-111 36,-98 47,-78 46,-54 24,-42 0,-39 -24,-42';
    paint(S, mix(k[1], HAIR, .5), { coat: 0 }); inside(S, () => nap([-44, -60, 44, -18], 60, HAIR)); paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-46, -110, 46, -38], 180, mix(HAIR, T.grey, .24)));
  });
  cel('ear', [-10, -18, 14, 16], () => ear(k, 0, 0, 1.12)); cel('nose', [-14, -14, 14, 8], () => nose(k, 0, 0, 8.8, 10.5, 0));
  eye('cF', k, BOY.F); eye('cN', k, BOY.N); lips(k, BOY.m);
  cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, BOY.ir, BOY.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, BOY.ir * .56, BOY.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 });
  cel('cbrow', [-16, -8, 16, 8], () => stroke(BOY.brow[0], k[2], BOY.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 });
  const O = mix(T.yellow, T.red, .42), low = mix(T.blue, T.black, .18), bands = () => { line('-38,54 0,60 38,54', T.white, 6, { even: 1 }); line('-38,64 0,70 38,64', T.blue, 4, { even: 1 }); };
  WEAR.tee(k, O, low, null, () => { paint('-17,4! -10,-3 10,-3 18,3! 0,8', O, { coat: 0 }); line('-17,4 0,8 18,3', T.blue, 4.4, { even: 1 }); bands(); }); CELS.set('cbodyB', CELS.get('cbody'));
  WEAR.tee(k, O, low, null, () => { line('-17,5 0,15 18,4', T.blue, 4.4, { even: 1 }); bands(); }); WEAR.sleeve(T.white, T.blue);
  cel('seat', [-46, 94, 46, 182], () => { const D = '-37,100! 37,100! 40,150! 22,164! 0,172! -22,164! -40,150!'; paint(D, low, { coat: .3 }); inside(D, () => paint('14,90! 10,190! 60,190! 60,90!', dk(low, .3), { coat: 0 })); line('-37,100 -40,150', T.black, 3); line('37,100 40,150', T.black, 3); line('0,106 -1,140 0,170', dk(low, .5), 2); });
  // leg pieces, each hanging from its own joint
  cel('pant', [-28, -8, 28, 84], () => wear('-20,-2! -22,74! 21,74! 20,-2!', low, { sh: '6,-10! 3,90! 40,90! 40,-10!', folds: ['-8,50 -9,64'], fw: 2, out: ['-20,0 -22,74', '20,0 21,74', '-22,74 21,74'] }));
  cel('thigh', [-18, 34, 18, 116], () => limb('-14,38! -13,96 -10,108 10,108 13,96 14,38!', k, '3,30! 5,120! 40,120! 40,30!'));
  cel('shin', [-18, -12, 18, 84], () => { limb('-11,-7 -13,8 -10,30 -8,78! 8,78! 11,26 13,8 11,-7 0,-10', k, '4,-12! 5,20 2,80! 40,80! 40,-12!'); line('-8,3 -1,7 7,3', k[2], 2); });
  cel('foot', [-32, -10, 18, 28], () => { limb('9,-6! 12,12 8,19 -20,19 -24,12 -12,5 -8,-6!', k); for (const x of [-20, -16, -12]) line([[x, 12], [x + 1, 17]], k[2], 1.5); paint('14,16! 12,22! -26,23! -27,17!', T.red, { coat: 0 }); line('4,2 -5,8 -10,18', T.red, 5, { even: 1 }); });
  // his supper, and the cloth he sleeps under
  cel('bowl', [-34, -20, 34, 26], () => { paint('-28,-3 -18,-13 -4,-17 12,-15 27,-3', T.white, { coat: .3 }); for (let i = 0; i < 24; i++) dab(rr(-22, 22), rr(-12, -4), 2, 1.2, i % 3 ? lt(T.white, .3) : mix(T.white, T.earth, .3)); for (const [x, y] of [[-9, -11], [8, -10], [0, -6]]) dab(x, y, 4, 2.6, T.red); const D = '-31,-4! 31,-4! 25,12 13,21! -13,21! -25,12'; paint(D, lt(T.blue, .15), { coat: .4 }); line('-28,4 0,7 28,4', T.white, 3, { even: 1 }); line(D, T.black, 2.4, { closed: 1 }); });
  cel('spoon', [-6, -8, 38, 8], () => { line([[0, 0], [22, 0]], dk(T.grey, .35), 4, { even: 1 }); dab(28, 0, 8, 5, dk(T.grey, .45)); dab(28, -.6, 6, 3.4, T.white); });
  cel('cover', [-66, 40, 66, 306], () => { const c = mix(T.green, T.white, .12), D = '-54,48! 0,44 54,48! 60,150 58,298! 0,302 -58,298! -60,150'; wear(D, c, { line: 3, folds: ['-20,80 -26,150', '12,130 18,220', '-10,220 -4,280'], fw: 2.4 }); inside(D, () => { for (const y of [66, 118, 170, 222, 274]) { line([[-62, y], [0, y - 3], [62, y]], T.yellow, 9, { even: 1 }); line([[-62, y + 11], [0, y + 8], [62, y + 11]], T.white, 3, { even: 1 }); } }); line(D, T.black, 3, { closed: 1 }); });
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
// One drawing. Legs, near and far: a and b turn the thigh and the shin outward (degrees), f and s shorten them when they point at us.
const REST = { rot: 0, dy: 0, hr: 0, hx: 0, hy: 0, fx: -64, fy: 104, nx: 64, ny: 104, bend: 1, bendN: -1, shrug: 0, aF: 0, fF: 1, bF: 0, sF: 1, aN: 0, fN: 1, bN: 0, sN: 1, brow: 0, gx: -.2, gy: .2, cover: 0, belly: 0, hF: 'flat', hN: 'flat', mouth: 'calm', eye: 'open', back: 0, bowl: 0 };
function drawBoy(cels, p) {
  CELS = cels; const D = 57.2958;
  const leg = sd => { const [a, f, b, s] = sd > 0 ? [p.aN, p.fN, p.bN, p.sN] : [p.aF, p.fF, p.bF, p.sF], A = a * sd / D, B = b * sd / D, hx = sd * 19, kx = hx + Math.sin(A) * THIGH * f, ky = HIP + Math.cos(A) * THIGH * f, x = kx + Math.sin(B) * SHIN * s, y = ky + Math.cos(B) * SHIN * s;
    on(hx, HIP, -A * D, 1, f, () => put('thigh')); on(kx, ky, -B * D, 1, s, () => put('shin')); on(x, y, 0, 1, 1, () => put('foot')); on(hx, HIP, -A * D, 1, Math.max(.4, f), () => put('pant')); };
  const front = f => f < .78; if (!front(p.fN)) leg(1); if (!front(p.fF)) leg(-1);
  on(0, 60, 0, 1 + p.belly, 1, () => on(0, -60, 0, 1, 1, () => put(p.back ? 'cbodyB' : 'cbody'))); put('seat');
  if (front(p.fN)) leg(1); if (front(p.fF)) leg(-1);
  if (p.bowl) on(p.fx + 24, p.fy - 14, 0, 1, 1, () => put('bowl'));
  const arm = far => {
    const y0 = 20 - p.shrug, sx = far ? -31 : 31, tx = far ? p.fx : p.nx, ty = (far ? p.fy : p.ny) - p.shrug * .7, q = ik(sx, y0, tx, ty, 50, 46, far ? p.bend : p.bendN), l = far ? '' : 'd', r = q.B * D;
    on(sx, y0, q.A * D, q.k, 1, () => put('cua' + l)); on(q.ex, q.ey, r, q.k, 1, () => put('cfa' + l)); if (!far && p.bowl) on(tx - 4, ty, 180 + p.hr, 1, 1, () => put('spoon')); on(tx, ty, r, .98, Math.abs(r) > 90 ? -.98 : .98, () => put('h_' + (far ? p.hF : p.hN)));
    on(sx, y0 - 2, Math.max(-24, Math.min(24, (q.A * D - 90) * .25)), far ? -1 : 1, 1, () => put('csleeve'));
  };
  const head = () => on(p.hx, -2 + p.hy, p.hr, HEAD, HEAD, () => {
    if (p.back) return put('cheadB');
    put('chead'); on(...BOY.ear, 0, 1, 1, () => put('ear'));
    for (const [n, e] of [['cF', BOY.F], ['cN', BOY.N]]) on(e.X, e.Y, 0, 1, 1, () => {
      if (!/happy|shut|squeeze/.test(p.eye)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); on(p.gx * (e.w - BOY.ir) * .8, .2 + p.gy * 1.9, 0, 1, 1, () => put('ciris')); g.restore(); }
      put(n + '_' + p.eye); on(0, BOY.brow[2] - p.brow, 0, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
    });
    on(...BOY.nose, 0, 1, 1, () => put('nose')); on(...BOY.mouth, 0, 1, 1, () => put('m_' + p.mouth));
  });
  if (p.bowl) { head(); arm(1); arm(0); } else { arm(1); arm(0); head(); }
  if (p.cover > .02) on(0, 300, 0, 1, p.cover, () => on(0, -300, 0, 1, 1, () => put('cover')));
}

;
// The sitting room: a wall, an open door on the yard, a fan, an armchair, a mat with a pillow. x runs 0 to 360 whatever the screen; b is the bottom.
'use strict';
const WALL = mix(lt(T.earth, .62), lt(T.yellow, .6), .5), DOOR = [246, 340, 236]; // the opening: left, right, height above the floor line
const FLOOR = 150; // the floor's depth on the picture
function paintRoom(x0, x1, H, S) { // the room from x0 to x1, painted at S
  const c = cvs(x1 - x0, H, S), fl = H - FLOOR, w = x1 - x0 + 8, tile = mix(T.earth, T.white, .42), [l, r, h] = DOOR; g.translate(-x0, 0);
  reseed(12); paint(rect(x0 - 4, -4, w, fl + 8), WALL, { dir: 86, bw: 14, coat: .8 });
  reseed(8); R(x0 - 4, fl - 74, w, 74, lt(T.green, .5), { dir: 3, bw: 14, coat: 1 }); R(x0 - 4, fl - 78, w, 7, T.green, { dir: 1 }); line([[x0 - 4, fl - 78], [x1 + 4, fl - 78]], T.black, 1.6, { even: 1 });
  paint(rect(x0 - 4, fl, w, FLOOR + 8), tile, { dir: 1, bw: 9, coat: 1.2 }); // terrazzo
  for (let i = 0; i < w * .6; i++) dab(rr(x0, x1), fl + 4 + rnd() * rnd() * FLOOR * 1.6, 1.6, .9, [T.white, dk(T.earth, .4), T.green, T.yellow][i % 4]);
  line([[x0 - 4, fl], [x1 + 4, fl]], T.black, 2.2, { even: 1 });
  // through the door: sky, a painted fence, a hibiscus hedge, the paved yard
  const yard = rect(l, fl - h, r - l, h + 1); inside(yard, () => { R(l - 4, fl - h - 4, r - l + 8, h, mix(T.blue, T.white, .72), { dir: 3 }); R(l - 4, fl - 120, r - l + 8, 70, lt(T.yellow, .4), { dir: 2 }); R(l - 4, fl - 126, r - l + 8, 8, T.white); line([[l, fl - 118], [r, fl - 118]], T.black, 1.4);
    for (let i = 0; i < 46; i++) dab(rr(l, r), rr(fl - 78, fl - 34), 9, 6, i % 3 ? T.green : lt(T.green, .22)); for (let i = 0; i < 11; i++) dab(rr(l, r), rr(fl - 76, fl - 42), 3.4, 3, T.red); R(l - 4, fl - 36, r - l + 8, 44, lt(T.grey, .3), { dir: 1 }); line([[l, fl - 36], [r, fl - 36]], T.black, 1.4); line([[l, fl - 16], [r, fl - 17]], dk(T.grey, .3), 1.4); });
  for (const [x, y, a, b] of [[l - 9, fl - h - 9, 10, h + 9], [r, fl - h - 9, 10, h + 9], [l - 9, fl - h - 9, r - l + 19, 10]]) { R(x, y, a, b, T.white, { k: .3 }); line(rect(x, y, a, b), T.black, 1.8, { closed: 1, even: 1 }); }
  // a standing fan
  const fx = 212, fy = fl + 12; line([[fx, fy - 4], [fx, fy - 118]], dk(T.grey, .45), 4, { even: 1 }); paint([[fx - 19, fy, 1], [fx - 12, fy - 8], [fx + 12, fy - 8], [fx + 19, fy, 1]], dk(T.grey, .4)); dab(fx, fy - 134, 25, 25, lt(T.grey, .3)); for (let i = 0; i < 4; i++) dab(fx + Math.cos(i * 1.57 + .5) * 11, fy - 134 + Math.sin(i * 1.57 + .5) * 11, 11, 6, T.blue, i * 90 + 28); for (const q of [25, 17]) line(Array.from({ length: 12 }, (_, i) => [fx + Math.cos(i * .5236) * q, fy - 134 + Math.sin(i * .5236) * q]), T.black, q > 20 ? 2 : 1, { closed: 1, even: 1 }); dab(fx, fy - 134, 5, 5, T.black);
  // the mat, and a pillow at its left end
  const m = H - 74, M = [[24, m, 1], [330, m, 1], [348, H - 16, 1], [6, H - 16, 1]]; reseed(4); paint(M, mix(T.red, T.earth, .3), { dir: 1, bw: 5 }); inside(M, () => { for (let i = 0; i < 4; i++) line([[-4, m + 9 + i * 13], [360, m + 9 + i * 13]], i % 2 ? T.white : T.yellow, 3, { even: 1 }); }); line(M, T.black, 2.2, { closed: 1 });
  const P = [[14, H - 84], [52, H - 88], [92, H - 84], [96, H - 54], [90, H - 28], [52, H - 24], [12, H - 28], [9, H - 54]]; paint(P, T.white, { dir: 4, bw: 7 }); inside(P, () => { for (const x of [28, 76]) line([[x, H - 90], [x - 2, H - 20]], T.blue, 3, { even: 1 }); }); line(P, T.black, 2.2, { closed: 1 });
  rough(c, S, 1); return c;
}
function paintChair(S) { // armchair, front legs standing on 0,0 of a 150 x 175 cut-out (75,165)
  const c = cvs(150, 175, S), v = mix(T.green, T.blue, .25), wood = dk(T.earth, .35); g.translate(75, 165); reseed(21);
  for (const x of [-52, 44]) { R(x, -18, 8, 18, wood); line(rect(x, -18, 8, 18), T.black, 1.6, { closed: 1 }); }
  wear('-50,-30! -52,-110 -44,-146 0,-154 44,-146 52,-110 50,-30!', v, { sh: '20,-160! 14,-90 24,-20! 70,-20! 70,-160!', line: 2.6 }); for (const x of [-18, 18]) dab(x, -112, 3, 3, dk(v, .5));
  wear('-44,-66! 44,-66! 48,-46 46,-36! -46,-36! -48,-46', lt(v, .16), { line: 2.4 }); wear('-46,-38! 46,-38! 46,-16! -46,-16!', v, { line: 2.4 });
  for (const s of [-1, 1]) wear([[s * 42, -14, 1], [s * 42, -78], [s * 50, -88], [s * 63, -86], [s * 67, -74], [s * 64, -14, 1]], v, { line: 2.6 });
  rough(c, S, .8); return c;
}

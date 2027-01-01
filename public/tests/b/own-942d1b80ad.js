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
// Who is in the photograph, who is watching, and how each stands. Coordinates are from the neck joint; the soles are at FOOT.
'use strict';
const FOOT = 334;
WEAR.legs = (k, o) => cel('clegs', [-56, 96, 56, 352 + (o.drop || 0)], () => { // two legs to the floor: shorts, skirt or trousers that stop at `hem`, then socks, then shoes
  const d = o.drop || 0, A = 312 + d, leg = x => { const s = x < 0 ? -1 : 1;
    limb([[x - 14, 168, 1], [x - 12, 236], [x - 11, 262], [x - 8, A, 1], [x + 8, A, 1], [x + 11, 258], [x + 13, 232], [x + 14, 168, 1]], k, [[x + 3, 160, 1], [x + 5, 240], [x + 2, A, 1], [x + 40, A, 1], [x + 40, 160, 1]]); if (!o.long) line([[x - 8, 240], [x - 1, 244], [x + 6, 240]], k[2], 1.8);
    if (o.sock) wear([[x - 11, A - 26, 1], [x + 11, A - 27, 1], [x + 9, A + 4, 1], [x - 9, A + 4, 1]], o.sock, { line: 2 });
    if (o.shoe) { paint([[x + 11, A - 5, 1], [x + 13, A + 13], [x + 10, A + 21, 1], [x - 24, A + 22, 1], [x - 27, A + 12], [x - 13, A + 4], [x - 9, A - 4, 1]], o.shoe, { coat: .3 }); line([[x - 20, A + 9], [x - 10, A + 5]], mix(o.shoe, T.grey, .5), 2.4); }
    else { limb([[x + 9, A - 6, 1], [x + 12, A + 12], [x + 8, A + 19], [x - 20, A + 19], [x - 24, A + 12], [x - 12, A + 5], [x - 8, A - 6, 1]], k); paint([[x + 14, A + 16, 1], [x + 12, A + 22, 1], [x - 26, A + 23, 1], [x - 27, A + 17, 1]], o.slip, { coat: 0 }); line([[x + 4, A + 2], [x - 6, A + 6], [x - 16, A + 17]], o.slip, 5, { even: 1 }); } };
  leg(19); leg(-19);
  if (o.low) { const h = o.hem, w = o.long ? 13 : 22; for (const x of [19, -19]) wear([[x < 0 ? -40 : -3, 132, 1], [x - w, h, 1], [x + w - 2, h - 1, 1], [x < 0 ? 3 : 40, 132, 1]], o.low, { line: 3, sh: [[x + 6, 160, 1], [x + 3, h + 4, 1], [x + 50, h + 4, 1], [x + 50, 160, 1]], folds: [[[x - 8, 182], [x - 9, h - 14]]], fw: 2 }); paint([[-37, 100, 1], [37, 100, 1], [39, 140, 1], [0, 178, 1], [-39, 140, 1]], o.low, { coat: .3 }); inside('-37,100! 37,100! 39,140! 0,178! -39,140!', () => paint('14,90! 10,190! 60,190! 60,90!', dk(o.low, .3), { coat: 0 })); line('-37,101 0,105 37,101', T.black, 2.6, { even: 1 }); line('-37,100 -39,140', T.black, 3); line('37,100 39,140', T.black, 3); line('0,106 -1,140 0,176', dk(o.low, .5), 2); }
});
WEAR.blazerArm = c => { // a sleeve that stopped fitting last year: it gives up half way down the forearm
  for (const lit of [1, 0]) { const q = lit ? c : dk(c, .24); cel('jua' + (lit ? '' : 'd'), [-10, -15, 60, 15], () => wear([[-5, -11], [52, -10, 1], [55, 0], [52, 10, 1], [-5, 11]], q, { line: 2.8, dir: 3 })); cel('jfa' + (lit ? '' : 'd'), [-8, -14, 32, 14], () => { wear([[-4, -10], [22, -9.6, 1], [22, 9.6, 1], [-4, 10]], q, { line: 2.8, dir: 3 }); line([[21, -8], [22, 8]], T.black, 2.4); }); }
};
const WHO = {
  a: { size: .84, over: 1, stand: { fold: 1 },
    name: 'Rows into two bunches', age: 7, kind: 'girl',
    k: ['#9a6541', '#6c412a', '#2e1a12', '#c08a60'], hs: .97, F: { X: -27, Y: -47, w: 8, h: 4.6, up: 1.6 }, N: { X: 9, Y: -47, w: 10, h: 5, up: 1.8 }, ir: 4.6, brow: ['-11,2 -2,-2.4 11,1.4', 3.6, -12.5], mouth: [-11, -13], m: { w: 13.4, up: 3.6, lo: 5.4, bow: .2 },
    bits: [['cbun', -33, -97, 14, 1.2, 0], ['cbun', 47, -88, -12, 1.2, 0], ['cbobK', -31, -98, 0, 0, 1], ['cbobK', 44, -90, 0, 0, 1]],
    paint(k) {
      cel('cbun', [-14, -8, 14, 52], () => { const D = '-4,-4! -10,8 -9,28 -5,46! 0,42! 5,47! 9,28 10,8 4,-4!'; paint(D, HAIR, { coat: 0 }); for (const x of [-6, -2, 2, 6]) line([[x * .4, -2], [x, 14], [x * .8, 40]], HLIT, 1.2); }, { relief: 0 });
      bob('cbobK', PINK, 6);
      cel('chead', [-56, -124, 66, 14], () => {
        skull(k, '-31,-93 -41,-75 -42,-57 -39,-47 -43,-33 -42,-17 -31,-3 -13,3 8,2 25,-5 37,-21 42,-46 45,-72 33,-97 0,-108', '31,-100! 35,-80 29,-62 33,-42 25,-24 10,-8 0,8! 70,10! 70,-100!', '-36,-86 -41,-72 -42,-57 -39,-47 -43,-33 -42,-17 -31,-3 -13,3 8,2 25,-5 37,-21', '-26,-73 -10,-78 8,-75');
        nose(k, -14, -27, 9, 11.5, -.2);
        const C = '-37,-81! -29,-88 -14,-85 4,-87 19,-83 30,-74 36,-60! 40,-48! 49,-52 53,-74 45,-96 25,-110 0,-114 -22,-108 -35,-95'; paint(C, mix(k[0], k[1], .5), { coat: 0 });
        inside(C, () => { paint('-34,-101! -26,-107 -6,-103 2,-100 8,-104 28,-107 48,-96! 40,-120! -30,-122!', HAIR, { coat: 0 }); line('-3,-85 -4,-98 1,-116', mix(k[0], k[1], .3), 3, { even: 1 }); for (const d of ['-37,-82 -36,-92 -33,-100', '-28,-86 -30,-95 -31,-102', '-18,-85 -23,-96 -29,-104', '-8,-85 -14,-99 -26,-108']) row(d, 7.4); for (const d of ['1,-86 8,-99 24,-103 44,-93', '10,-85 19,-96 32,-99 46,-91', '20,-82 29,-90 40,-91 48,-88', '29,-74 37,-81 46,-84', '35,-62 42,-71 49,-80', '40,-50 48,-60 53,-74']) row(d, 7.4); });
        line('-37,-84 -35,-95 -22,-108 0,-114 25,-110 45,-96 53,-74 48,-52', HAIR, 2.4, { even: 1 }); ear(k, 39, -37, 1, 'stud');
      });
      const G = lt(T.green, .28); WEAR.tee(k, G, mix(T.blue, T.grey, .35), null, () => { line('-17,5 0,15 18,4', dk(G, .35), 4, { even: 1 }); paint('-15,42! 13,41! 14,66! -14,67!', T.white, { coat: .3 }); dab(-1, 54, 8, 7, T.yellow); for (let i = 0; i < 8; i++) line([[-1 + Math.cos(i * .785) * 9, 54 + Math.sin(i * .785) * 8], [-1 + Math.cos(i * .785) * 12, 54 + Math.sin(i * .785) * 11]], T.red, 2, { even: 1 }); }); WEAR.sleeve(G, dk(G, .3)); WEAR.legs(k, { low: mix(T.blue, T.grey, .35), hem: 206, slip: T.red });
    }
  },
  b: { size: .92, over: 1, stand: { fx: -38, fy: 114, nx: 41, ny: 100, hF: 'flat', hN: 'fist', bend: 1, bendN: -1 },
    name: 'Low cut', age: 6, kind: 'boy',
    k: ['#7a4b31', '#512e20', '#24130e', '#a66f4b'], hs: 1, F: { X: -28, Y: -42, w: 7.8, h: 5.2, up: 1.4 }, N: { X: 9, Y: -42, w: 9.8, h: 5.6, up: 1.4 }, ir: 5, brow: ['-11,.6 -2,-1.4 10,.2', 4.2, -12], mouth: [-11, -12], m: { w: 11.8, up: 4, lo: 5.8, bow: .22, tint: .12, tint2: .2 }, bits: [],
    paint(k) {
      cel('chead', [-58, -120, 66, 14], () => {
        const E = '-42,-50 -48,-54 -50,-46 -47,-36 -43,-34'; paint(E, mix(k[0], k[1], .3), { coat: 0 }); line('-43,-52 -48,-55 -51,-46 -47,-36 -43,-34', k[2], 2.4);
        skull(k, '-32,-92 -42,-75 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24 42,-48 45,-72 33,-96 0,-104', '32,-100! 36,-80 30,-60 35,-42 26,-24 9,-8 -1,8! 70,10! 70,-100!', '-38,-84 -42,-72 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24', '-27,-73 -10,-77 8,-74');
        nose(k, -14, -25, 8.6, 10, 0);
        const S = '29,-82! 32,-60! 35,-46! 44,-46 51,-60 52,-78 45,-94!', C = '-36,-83! -20,-85! 10,-85! 28,-80! 31,-68! 38,-66 52,-72 47,-94 29,-108 2,-112 -22,-107 -35,-95';
        paint(S, mix(k[1], HAIR, .5), { coat: 0 }); paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -112, 52, -68], 150, mix(HAIR, T.grey, .24))); inside(S, () => nap([28, -80, 54, -46], 40, HAIR));
        line('52,-76 51,-60 45,-47', k[2], 2.4); ear(k, 43, -39, 1.12);
      });
      const pr = checkCloth(T.blue, null, 9), N = dk(T.blue, .5); WEAR.tee(k, T.white, N, pr, () => { for (const s of [-1, 1]) wear([[0, 18, 1], [s * 8, 10], [s * 17, 1, 1], [s * 25, 12, 1], [s * 11, 27, 1]], lt(T.blue, .72), { line: 2.2 }); line('0,24 1,60 0,104', dk(T.blue, .3), 1.6, { even: 1 }); paint('-6,20! 7,19! 5,28! 9,44! 0,40! -7,46! -4,28!', N, { coat: 0 }); }); WEAR.sleeve(T.white, null, { print: pr }); WEAR.legs(k, { low: N, hem: 222, sock: lt(T.grey, .3), shoe: T.black });
    }
  },
  you: { size: .87, stand: { fx: -46, fy: 108, nx: 46, ny: 108, hF: 'flat', hN: 'flat', bend: 1, bendN: -1 },
    name: 'Top bunch and beads', age: 5, kind: 'girl',
    k: ['#6e4129', '#48271a', '#20110c', '#9a6442'], hs: 1, F: { X: -30, Y: -41, w: 8.2, h: 6.4, up: 1.2, fold: 1 }, N: { X: 10, Y: -41, w: 10.4, h: 7, up: 1.4, fold: 1 }, ir: 5.7, brow: ['-10,1.6 -2,-2 9,.4', 2.8, -15], mouth: [-11, -12], m: { w: 8.6, up: 4.6, lo: 6.6, bow: .45, tint2: .32 },
    bits: [['cpuffS', 2, -110, 8, .5, 0], ['cbobY', -5, -112, 0, 0, 1], ['cbobG', 4, -114, 0, 0, 1], ['cbobP', 11, -110, 0, 0, 1], ['cbead', -43, -73, 3, .9, 1], ['cbead', 43, -72, -4, 1.1, 1]],
    paint(k) {
      puff('cpuffS', 13, 21); bob('cbobY', T.yellow, 4.6); bob('cbobG', lt(T.green, .25), 4.4); bob('cbobP', PINK, 4.4); tail('cbead', 42, 5, [T.red, T.white, T.yellow, T.white, T.red]);
      cel('chead', [-58, -124, 66, 14], () => {
        skull(k, '-36,-92 -46,-74 -46,-56 -42,-45 -45,-32 -39,-15 -24,-1 -11,3 3,0 21,-10 35,-26 42,-48 47,-74 34,-98 0,-109', '33,-100! 37,-82 30,-62 35,-44 25,-26 8,-9 -2,8! 70,10! 70,-100!', '-42,-84 -46,-70 -46,-56 -42,-45 -45,-32 -39,-15 -24,-1 -11,3 3,0 21,-10 35,-26', '-28,-74 -10,-81 8,-77');
        nose(k, -14, -25, 7.4, 9, .2);
        const C = '-42,-80! -34,-89 -18,-88 0,-90 17,-87 30,-78 38,-62! 42,-50! 50,-54 53,-74 45,-96 24,-110 0,-114 -24,-109 -39,-95'; paint(C, mix(k[0], k[1], .55), { coat: 0 });
        inside(C, () => { for (const d of ['-42,-79 -30,-97 -2,-113', '-32,-87 -21,-100 0,-114', '-20,-87 -12,-100 2,-114', '-8,-88 -3,-101 4,-114', '5,-88 7,-101 6,-114', '17,-86 18,-100 8,-114', '28,-79 30,-96 12,-113', '37,-68 42,-88 18,-112', '43,-54 54,-78 26,-111']) row(d, 7.8); });
        line('-42,-82 -39,-95 -24,-109 0,-114 24,-110 45,-96 53,-74 49,-54', HAIR, 2.4, { even: 1 }); ear(k, 41, -38, .96, 'stud');
      });
      const Y = lt(T.yellow, .1); WEAR.gown(k, Y, null, T.white, T.white); WEAR.sleeve(Y, T.white); WEAR.legs(k, { sock: T.white, shoe: T.black });
    }
  },
  d: { size: 1.03, over: 1, stand: { fx: -44, fy: 116, nx: 46, ny: 116, hF: 'flat', hN: 'flat', bend: 1, bendN: -1, jacket: 1, drop: 22 },
    name: 'The tall one', age: 6, kind: 'boy',
    k: ['#5f3c2b', '#3d241b', '#1c100d', '#8a5c43'], hs: .94, F: { X: -26, Y: -46, w: 8.2, h: 4.8, up: -.6, fold: 1 }, N: { X: 7, Y: -46, w: 10, h: 5, up: -.4, fold: 1 }, ir: 5, brow: ['-10,3.4 -3,-2.6 9,2', 3.4, -14.5], mouth: [-10, -11], m: { w: 14.6, up: 5, lo: 4.6, bow: .5, tint: .2 }, bits: [],
    paint(k) {
      cel('chead', [-60, -138, 66, 18], () => {
        const E = '-37,-50 -47,-58 -52,-48 -48,-36 -38,-32'; paint(E, mix(k[0], k[1], .3), { coat: 0 }); line('-39,-53 -47,-58 -52,-48 -48,-36 -39,-32', k[2], 2.4);
        skull(k, '-27,-96 -36,-80 -37,-62 -34,-48 -37,-32 -34,-13 -23,3 -11,8 3,6 17,-6 30,-26 37,-50 41,-76 29,-100 0,-108', '28,-104! 32,-84 25,-64 30,-44 21,-24 6,-5 -3,12! 70,12! 70,-104!', '-32,-88 -36,-78 -37,-62 -34,-48 -37,-32 -34,-13 -23,3 -11,8 3,6 17,-6 30,-26', '-23,-78 -9,-83 7,-80');
        nose(k, -12, -26, 8, 13, .6);
        const C = '-32,-90! -20,-93! 8,-93! 23,-87! 28,-70! 34,-52! 42,-54 47,-76 49,-102 41,-122 20,-131 -8,-131 -28,-124 -37,-106'; paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-38, -131, 48, -56], 200, mix(HAIR, T.grey, .3)));
        for (let i = 0; i < 34; i++) { const a = rr(-3, .2); dab(6 + Math.cos(a) * 41, -98 + Math.sin(a) * 32, 2, 2, HAIR); }
        ear(k, 40, -42, 1.2);
      });
      const J = mix(T.red, T.black, .3), tr = mix(T.grey, T.black, .3), W = T.white;
      WEAR.tee(k, W, tr, null, () => {
        paint('-5,20! 7,19! 6,29! 9,70! 1,78! -6,70! -4,29!', dk(T.blue, .2), { coat: 0 }); for (const y of [40, 54, 67]) line([[-5, y + 3], [8, y - 3]], T.yellow, 2.4, { even: 1 });
        wear('-18,2! -33,7 -41,24 -38,52 -41,116! -10,120! -9,74 -15,40!', J, { line: 2.8, folds: ['-34,86 -20,92'] }); wear('18,2! 34,7 41,24 38,52 42,116! 11,120! 10,74 14,40!', J, { line: 2.8, sh: '24,0! 28,60 24,122! 60,122! 60,0!' });
        for (const s of [-1, 1]) wear([[0, 18, 1], [s * 8, 11], [s * 17, 0, 1], [s * 27, 9], [s * 11, 27, 1]], W, { line: 2.2 });
        paint('16,48! 31,47! 31,60 23,67 16,60!', T.yellow, { coat: 0 }); line('16,48 31,47 31,60 23,67 16,60', T.black, 1.8, { closed: 1 }); dab(23.5, 55, 3.4, 3.4, T.green); dab(-14, 84, 2.4, 2.4, T.yellow); dab(-14, 99, 2.4, 2.4, T.yellow);
      });
      WEAR.sleeve(J); WEAR.blazerArm(J); WEAR.legs(k, { low: tr, hem: 298, long: 1, sock: T.white, shoe: T.black, drop: 22 });
    }
  },
  gran: { size: 1, stand: {},
    name: 'Grandma', kind: 'adult',
    k: ['#7f4a31', '#523023', '#28160f', '#ad7450'], hs: 1, F: { X: -24, Y: -51, w: 7.4, h: 3.8, up: -1, fold: 1 }, N: { X: 7, Y: -51, w: 9, h: 4, up: -1, fold: 1 }, ir: 3.9, brow: ['-9,1 -1,-1.6 8,2.4', 2.6, -12], mouth: [-11, -13], m: { w: 16, up: 2.6, lo: 4, bow: .3, tint: .2, tint2: .26 }, bits: [],
    paint(k) {
      cel('chead', [-66, -136, 76, 18], () => {
        ear(k, 47, -46, .95, 'stud');
        skull(k, '-37,-88 -48,-74 -49,-58 -47,-48 -53,-32 -49,-12 -33,4 -10,9 15,6 36,-7 48,-28 50,-52 50,-76 37,-96 0,-102', '36,-100! 40,-80 32,-62 39,-44 28,-22 8,-4 -4,14! 80,14! 80,-100!', '-46,-78 -49,-58 -47,-48 -53,-32 -49,-12 -33,4 -10,9 15,6 36,-7 48,-28');
        const s = mix(k[1], k[2], .5); line('-27,-28 -33,-20 -34,-11', s, 2.4); line('5,-29 14,-20 15,-10', s, 2.6); line('0,-43 8,-40 16,-43', s, 1.6); line('-31,-44 -25,-41 -19,-43', s, 1.5); line('-32,-69 -14,-72 8,-69', s, 1.5); line('24,-52 32,-55', s, 1.5); line('24,-48 33,-47', s, 1.5); line('-14,4 -4,5', s, 1.6);
        nose(k, -11, -28, 11.4, 13, .8);
        paint('-42,-80 -34,-86 -8,-87 22,-84 40,-72 44,-82 30,-96 -30,-96', T.grey, { coat: 0 });
        const H = '-48,-80 -52,-98 -38,-118 -6,-128 32,-124 56,-106 60,-84 52,-68 42,-78 18,-88 -10,-90 -34,-86', C = T.green; paint(H, C, { dir: -20 }); inside(H, () => { paint('26,-132! 32,-106 42,-88 44,-66! 80,-66! 80,-132!', dk(C, .4), { coat: .5 }); for (let i = 0; i < 24; i++) dab(rr(-48, 56), rr(-126, -72), 2.6, 2.4, T.yellow); });
        for (const f of ['-48,-86 -16,-104 26,-104 56,-86', '-44,-102 -12,-116 24,-114 54,-98']) line(f, dk(C, .6), 2.6); line(H, T.black, 2.8, { closed: 1 }); const N = '50,-96 66,-112 72,-100 64,-88 70,-74 58,-76 50,-84'; paint(N, C, { coat: .4 }); line(N, T.black, 2.6, { closed: 1 });
      });
      cel('cbody', [-80, -26, 84, 210], () => {
        limb('-20,-24! -20,0 -26,14 0,30 28,14 20,0 22,-24!', k, '4,-26! 8,4 0,30! 50,30! 50,-26!');
        const D = '-26,8! 0,28 28,7! 56,16 70,46 74,110 70,206! -66,206! -70,110 -64,46 -52,17'; wear(D, lt(T.red, .5), { sh: '30,0! 38,60 32,140 40,210! 100,210! 100,0!' }); line('-26,8 0,29 28,7', T.white, 5, { even: 1 }); for (let i = 0; i < 9; i++) dab(-26 + i * 6.7, 20 + Math.sin(i / 8 * 3.14) * 24, 3.6, 3.4, T.red);
      });
    }
  },
  mum: { size: 1, stand: {},
    name: 'Your mother', kind: 'adult',
    k: ['#8d5835', '#5d3623', '#2b1812', '#ba8152'], hs: .98, F: { X: -30, Y: -47, w: 7.6, h: 4.8, up: 3, fold: 1 }, N: { X: 11, Y: -47, w: 9.6, h: 5.2, up: 3.4, fold: 1 }, ir: 4.5, brow: ['-11,3.4 -1,-3.4 11,1.4', 2.6, -14], mouth: [-10, -11], m: { w: 12.4, up: 4, lo: 7.4, bow: .3, tint: .3, tint2: .4 }, bits: [],
    paint(k) {
      cel('chead', [-60, -132, 84, 18], () => {
        const B = '40,-92 58,-96 72,-82 70,-60 54,-52 40,-62'; paint(B, HAIR, { coat: 0 }); inside(B, () => { for (const d of ['44,-88 58,-84 66,-62', '42,-76 54,-72 58,-54']) line(d, HLIT, 1.4); });
        skull(k, '-28,-94 -40,-78 -42,-60 -38,-48 -44,-35 -37,-15 -21,4 -9,8 5,5 21,-9 35,-29 41,-52 43,-76 31,-98 0,-106', '30,-104! 34,-82 27,-62 34,-44 23,-24 7,-6 -2,12! 70,12! 70,-104!', '-35,-86 -40,-76 -42,-60 -38,-48 -44,-35 -37,-15 -21,4 -9,8 5,5 21,-9 35,-29', '-23,-78 -8,-83 8,-80');
        nose(k, -12, -27, 9.6, 14, -.4); line('8,-26 14,-19 15,-12', mix(k[1], k[2], .4), 1.6);
        const C = '-34,-86! -26,-93 -8,-91 14,-90 28,-78 35,-58! 41,-46! 50,-54 54,-78 45,-102 24,-117 -4,-119 -26,-111 -37,-98'; paint(C, HAIR, { coat: 0 }); inside(C, () => { for (const d of ['-22,-92 -8,-108 30,-104 54,-80', '-8,-91 10,-102 34,-96 52,-70', '8,-90 26,-92 42,-80 50,-62']) line(d, HLIT, 1.6); });
        ear(k, 39, -40, 1, 'hoop');
      });
      const J = mix(T.blue, T.grey, .3), S = mix(T.yellow, T.red, .45);
      cel('cbody', [-120, -26, 90, 330], () => { // on a studio chair, turned a little to her children, the bag held on her knee
        for (const x of [-46, 60]) paint([[x, 150, 1], [x + 10, 150, 1], [x + 8, 306, 1], [x + 1, 306, 1]], dk(T.earth, .5), { coat: .4 }); wear('-48,40! 0,30 66,40! 70,150! -50,150!', mix(T.red, T.earth, .35), { line: 3 });
        for (const [x, c] of [[-66, 1], [6, 0]]) { limb([[x - 13, 214, 1], [x - 12, 260], [x - 8, 304, 1], [x + 10, 304, 1], [x + 14, 256], [x + 14, 214, 1]], k, [[x + 4, 214, 1], [x + 3, 304, 1], [x + 30, 304, 1], [x + 30, 214, 1]]); const F = [[x + 12, 298, 1], [x + 13, 316, 1], [x - 26, 317, 1], [x - 32, 310], [x - 12, 302], [x - 8, 297, 1]]; paint(F, T.black, { coat: 0 }); }
        wear('-44,118! -88,140 -98,164 -96,242! -24,252 50,244! 58,168 48,116!', S, { sh: '20,110! 24,160 14,250! 80,250! 80,110!', folds: ['-80,180 -82,232', '-44,182 -48,240', '2,180 -2,238'] }); line('-97,166 -60,176 -20,178 30,176 57,166', dk(S, .5), 3.4); line('-22,150 -21,178 -22,246', dk(S, .5), 3);
        limb('-14,-24! -13,-2 -24,12 0,26 24,12 14,-2 15,-24!', k, '2,-26! 5,4 0,28! 40,28! 40,-26!');
        wear('-20,5! 0,24 21,4! 42,10 54,40 50,90 54,138! -42,138! -40,90 -46,40 -38,11', J, { sh: '18,0! 26,50 18,100 24,142! 80,142! 80,0!', folds: ['0,26 0,80 1,136', '-28,110 -12,118'] }); for (const s of [-1, 1]) wear([[0, 25, 1], [s * 9, 14], [s * 20, 1, 1], [s * 32, 10], [s * 14, 34, 1]], lt(J, .3), { line: 2.2 });
        line('-22,8 -26,40 -22,92', T.yellow, 6, { even: 1 }); for (let y = 24; y < 90; y += 8) line([[-27, y], [-22, y]], T.black, 1.2, { even: 1 });
        const G = '-84,112! -26,106! -20,152! -88,158!'; line('-70,112 -66,84 -44,82 -38,108', T.black, 5, { even: 1 }); wear(G, mix(T.red, T.black, .2), { sh: '-40,100! -36,160! 0,160! 0,100!' }); paint('-60,122! -48,121! -48,130! -60,131!', T.yellow, { coat: 0 });
        wear('-36,14 -48,24 -60,70 -56,96! -40,100! -30,72 -26,40', J, { line: 2.8 }); wear('40,14 54,30 60,70 40,104 -6,116! -10,98! 22,82 32,52', J, { line: 2.8, sh: '44,20! 48,80 0,112! 80,120! 80,20!' });
        limb('-58,94! -62,106 -56,118 -44,116 -40,98!', k); limb('-6,98! -26,100 -34,110 -26,118 -4,116!', k); line('-30,106 -20,107', k[2], 1.6); line('-30,111 -20,112', k[2], 1.6);
      });
    }
  }
};
function faceCels(K) { const k = K.k; K.paint(k); eye('cF', k, K.F, K.ir); eye('cN', k, K.N, K.ir); cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, K.ir, K.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, K.ir * .56, K.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 }); cel('cbrow', [-16, -8, 16, 8], () => stroke(K.brow[0], k[2], K.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 }); lips(k, K.m); }
function kidHead(p, L) { // called with the origin at the neck joint
  const K = p.K, bit = z => { for (const [n, x, y, r, sw, front] of K.bits) if (front === z) on(x, y, r + L.plait.a * sw, 1, 1, () => put(n)); };
  bit(0); put('chead'); bit(1);
  for (const [n, st0, e, b, br] of [['cF', p.eF, K.F, p.bF, p.brF], ['cN', p.eN, K.N, p.bN, p.brN]]) on(e.X, e.Y, 0, 1, 1, () => {
    const st = L.cblink && !/happy|squeeze/.test(st0) ? 'shut' : st0;
    if (!/happy|shut|squeeze/.test(st)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); const q = st === 'wide' ? .86 : 1; on(p.gx * (e.w - K.ir) * .8, (st === 'half' ? 1.2 : .2) + p.gy * 1.9, 0, q, q, () => put('ciris')); g.restore(); }
    put(n + '_' + st); on(0, K.brow[2] - b * .85, br, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
  });
  on(K.mouth[0], K.mouth[1], 0, 1, 1, () => put('m_' + p.mouth));
}

function buildPerson(n) { const K = WHO[n]; K.cels = CELS = new Map(); SALT = n.charCodeAt(0); if (K.kind !== 'adult') armCels(K.k); faceCels(K); }
const FACE = { mouth: 'calm', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, gx: -.3, gy: .2 };
// One person, origin at the sole line. p: face pose, tilt of the head (hr), lift (toes), swing of loose plaits, sit.
function drawPerson(n, p) {
  const K = WHO[n], s = K.stand, d = s.drop || 0; CELS = K.cels; p = { ...FACE, ...p, K };
  if (K.kind === 'adult') { on(0, 0, 0, 1, 1, () => { put('cbody'); on(p.hx || 0, -4, p.hr || 0, K.hs, K.hs, () => kidHead(p, p.L)); }); return; }
  const bone = (n, x, y, X, Y) => on(x, y, Math.atan2(Y - y, X - x) * 57.2958, Math.hypot(X - x, Y - y) / 48, 1, () => put(n));
  const folded = () => { bone('cua', -31, 20, -41, 70); bone('cuad', 31, 20, 41, 72); bone('cfad', -42, 66, 26, 80); on(-31, 18, -2, -1, 1, () => put('csleeve')); on(31, 18, 0, 1, 1, () => put('csleeve')); bone('cfa', 43, 74, -22, 58); on(-22, 58, 194, .95, -.95, () => put('h_grip')); };
  const lift = p.lift || 0, y0 = -(FOOT + d) - lift + (p.sit ? 75 : 0), arm = far => {
    const sx = far ? -31 : 31, tx = far ? s.fx : s.nx, ty = far ? s.fy : s.ny, q = ik(sx, 20, tx, ty, 50, 46, far ? s.bend : s.bendN), D = 57.2958, l = far ? '' : 'd';
    on(sx, 20, q.A * D, q.k, 1, () => put('cua' + l)); on(q.ex, q.ey, q.B * D, q.k, 1, () => put('cfa' + l)); const r = q.B * D; on(tx, ty, r, .98, Math.abs(r) > 90 ? -.98 : .98, () => put('h_' + (far ? s.hF : s.hN)));
    if (s.jacket) { on(q.ex, q.ey, q.B * D, q.k, 1, () => put('jfa' + l)); on(sx, 20, q.A * D, q.k, 1, () => put('jua' + l)); return; }
    on(sx, 18, (q.A * D - 90) * .25, far ? -1 : 1, 1, () => put('csleeve')); };
  on(0, y0, 0, 1, 1, () => { if (!K.over) put('clegs'); put('cbody'); if (p.sit) on(0, 110, 0, 1, .665, () => on(0, -110, 0, 1, 1, () => put('clegs'))); else if (K.over) put('clegs'); if (s.fold) folded(); else { arm(1); arm(0); } on(p.hx || 0, -2, p.hr || 0, K.hs * .93, K.hs * .93, () => kidHead(p, p.L)); });
}

;
// The wall, the table and six dishes. Brush, lettering and the boy come from ../brother-sister. Units: 360 across on a phone.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), CHALK = mix(T.blue, WALL, .25), CLOTH = dk(T.green, .08);
const DISHES = ['rice', 'iyan', 'amala', 'beans', 'yam', 'plantain'];
function plan(iw, ih) {
  const wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), x = W - 440, T0 = 148, F = 336; return { wide, W, H, k: iw / W, tx: x, tw: 426, T: T0, F, head: [24, 38, 1.5, 33], say: [25, 107, 1.12, 24, x - 45], word: [30, 262, x - 60, 96, 32], boy: [x + 82, T0 - 48, .52], ds: .84, cols: [x + 76, x + 213, x + 350], rows: [T0 + 42, T0 + 133], tag: 39, sign: 40 }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = (W - 360) / 2, T0 = 316 + e * .5, F = H - 74; return { wide, W, H, k: iw / W, tx: -6, tw: W + 12, T: T0, F, head: [o + 14, 32, 1.52, 33 + e * .02], say: [o + 15, 97 + e * .07, 1.12, 24 + e * .02, 330], word: [o + 18, T0 - 48 - e * .1, 212, 66, 29], boy: [o + 296, T0 - 62 - e * .03, .6 + e * .0014], ds: 1, cols: [64, 180, 296].map(x => x + o), rows: [T0 + 48 + e * .06, T0 + 164 + e * .3], tag: 45, sign: 46, o };
}
const oval = (x, y, rx, ry, a0 = 0) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832 + a0; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const shape = (P, c, w = 1.9, o) => { paint(P, c, { coat: .5, bw: 5, ...o }); line(P, T.black, w, { closed: 1, t0: .7, t1: .7 }); };
function wall(L) {
  const { W, H } = L, bg = cvs(W, H, SC); reseed(12); paint(rect(0, 0, W, H), WALL, { dir: 86, bw: 20, coat: 1.4 });
  const [hx, hy, z, hl] = L.head; handText('How do you say', hx, hy, z, T.black, 2.5); handText('food in Yorùbá?', hx, hy + hl, z, T.black, 2.5); rough(bg, SC, 1); return bg;
}
function table(L, signs) { // cloth, then the wooden front with the two boards on it
  const { W, H, T: t, F, tx, tw } = L, c = cvs(W, H, SC), x1 = tx + tw; reseed(40);
  const top = L.wide ? [[tx + 16, t, 1], [x1 - 16, t, 1], [x1, F, 1], [tx, F, 1]] : rect(tx, t, tw, F - t); paint(top, CLOTH, { dir: 2, bw: 14 });
  inside(top, () => { const m = lt(CLOTH, .24); for (let y = t + 14, r = 0; y < F; y += 29, r++) for (let x = tx + (r % 2 ? 34 : 12); x < x1; x += 44) { line([[x - 5, y], [x, y - 4, 1], [x + 5, y], [x, y + 4, 1]], m, 1.8, { closed: 1, even: 1 }); dab(x, y, 1.2, 1, lt(T.yellow, .1)); } });
  paint(rect(tx, F - 9, tw, 9), dk(CLOTH, .25), { coat: .4, dir: 1 }); line(top, T.black, 2.2, { closed: 1, even: 1 });
  paint(rect(tx + (L.wide ? 8 : 0), F, tw - (L.wide ? 16 : 0), H - F + 8), T.earth, { dir: 1, bw: 9 }); line([[tx, F], [x1, F]], T.black, 2.4, { even: 1 });
  for (const [n, [x, y, w, h]] of Object.entries(signs)) { paint(rect(x + 3, y + 4, w, h), dk(T.earth, .5), { coat: 0 }); shape(rect(x, y, w, h, .8), T.white, 2.2, { dir: 1, bw: 9 }); for (const q of [6, w - 6]) dab(x + q, y + 6, 1.7, 1.7, T.black); }
  return c;
}
const plate = (x, y, rx, ry, rim = T.blue) => { paint(oval(x + 3, y + 6, rx + 2, ry + 1), dk(CLOTH, .45), { coat: 0 }); shape(oval(x, y, rx, ry), rim, 1.9, { coat: 0 }); paint(oval(x, y - .6, rx - 3, ry - 2.4), T.white, { coat: .4, dir: 4, bw: 5 }); line(oval(x, y + .6, rx * .74, ry * .66), dk(T.white, .16), 1.2, { closed: 1, even: 1 }); };
const bowl = (x, y, r, fill) => { const D = [[x - r, y - 4, 1], [x - r * .82, y + r * .5], [x - r * .4, y + r * .78], [x + r * .4, y + r * .78], [x + r * .82, y + r * .5], [x + r, y - 4, 1]]; paint(oval(x + 3, y + r * .74, r * .8, 6), dk(CLOTH, .45), { coat: 0 }); shape(D, T.white, 1.9); line([[x - r * .8, y + r * .3], [x, y + r * .52], [x + r * .8, y + r * .3]], T.blue, 2.4, { even: 1 }); shape(oval(x, y - 4, r, r * .4), T.blue, 1.9, { coat: 0 }); paint(oval(x, y - 3.6, r - 2.4, r * .4 - 2), fill || dk(T.white, .1), { coat: .4 }); };
const mound = (x, y, w, h) => [[x - w, y, 1], [x - w * .9, y - h * .55], [x - w * .45, y - h * .95], [x + w * .1, y - h], [x + w * .6, y - h * .82], [x + w * .93, y - h * .4], [x + w, y, 1], [x + w * .5, y + 7], [x - w * .5, y + 7]];
// Each is painted about 0,0 and told how much is left: 3 is a full plate, 0 an empty one.
const FOOD = {
  rice(n) { const c = mix(T.red, T.yellow, .45); plate(0, 6, 50, 24); if (!n) return void [[-12, 4], [8, 9], [15, 3]].forEach(([x, y]) => dab(x, y, 2.4, 1, c));
    const w = [0, 20, 29, 36][n], h = [0, 12, 21, 29][n], M = mound(0, 9, w, h); shape(M, c); inside(M, () => { for (let i = 0; i < 130; i++) { const x = rr(-w, w), y = rr(9 - h, 16), a = rr(-1, 1); line([[x, y], [x + 4.4 * Math.cos(a), y + 3 * Math.sin(a)]], rnd() < .6 ? mix(c, T.yellow, rr(.3, .7)) : dk(c, .25), 1.5, { even: 1 }); } for (let i = 0; i < n * 3; i++) dab(rr(-w * .7, w * .7), rr(12 - h * .8, 11), 2.3, 1.7, lt(T.green, .2)); }); },
  iyan(n) { const c = lt(T.white, .3); plate(-17, 6, 36, 20); if (n) { const w = [0, 15, 21, 26][n], M = mound(-17, 9, w, [0, 13, 22, 29][n]); shape(M, mix(c, '#fffaf0', .5), 1.9, { coat: .3 }); line([[-17 + w * .5, -4 + (3 - n) * 4], [-17 + w * .72, 3], [-17 + w * .6, 10]], dk(T.white, .22), 2.4); } soup(30, 8, mix(T.yellow, T.earth, .25), n, 1); },
  amala(n) { const c = mix(T.earth, T.black, .55); plate(-17, 6, 36, 20, T.red); if (n) { const w = [0, 15, 21, 26][n], h = [0, 12, 20, 27][n]; shape(mound(-17, 9, w, h), c); line([[-17 - w * .5, 9 - h * .5], [-17 - w * .15, 9 - h * .78], [-17 + w * .2, 9 - h * .8]], lt(c, .28), 3); } soup(30, 8, mix(T.green, T.yellow, .22), n, 0); },
  beans(n) { const c = mix(T.earth, T.red, .25); bowl(0, 2, 41, n ? dk(c, .3) : null); if (!n) return; const w = [0, 20, 30, 35][n], P = []; for (let i = 0; i < 26 * n; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()); P.push([Math.cos(a) * r * w, -2 + Math.sin(a) * r * 11 - (1 - r) * n * 3.4]); } for (const [x, y] of P.sort((a, b) => a[1] - b[1])) { const a = rr(-40, 40); dab(x, y, 4.7, 3.3, dk(c, .55), a); dab(x - .3, y - .5, 3.7, 2.4, mix(c, T.yellow, rr(0, .3)), a); if (rnd() < .5) dab(x + 1, y - .4, .9, .9, T.black); } },
  yam(n) { plate(0, 6, 50, 24, T.green); [[-17, 3, -5], [19, 1, 6], [1, 11, 0]].slice(0, n).forEach(([x, y, r]) => at(x, y, 1, r, () => { shape([[-18, -9], [-17, 3], [-8, 9], [8, 9], [17, 3], [18, -9], [0, -4]], dk(T.white, .18), 1.9); shape(oval(0, -9, 18, 8.5), mix('#fffaf0', T.yellow, .1), 1.9, { coat: .3 }); for (let i = 0; i < 7; i++) dab(rr(-11, 11), rr(-13, -5), 1.2, .6, dk(T.white, .2)); })); },
  plantain(n) { plate(0, 6, 50, 24, T.red); const c = T.yellow; [[-25, 0], [-6, -4], [15, -3], [30, 4], [-15, 11], [4, 9], [20, 13]].slice(0, [0, 3, 5, 7][n]).forEach(([x, y], i) => at(x, y, 1, [-22, 12, -8, 24, 8, -16, 6][i], () => { shape(oval(0, 1, 13, 7), dk(mix(c, T.red, .45), .25), 1.7, { coat: 0 }); paint(oval(-.4, -.4, 10.4, 5), mix(c, T.red, .1), { coat: .6, bw: 3 }); line([[-5, -.4], [0, .6], [5, -.2]], dk(c, .35), 1.3); })); },
};
function soup(x, y, c, n, leaf) { bowl(x, y, 21, n ? c : null); if (n) for (let i = 0; i < 9; i++) dab(x + rr(-14, 14), y - 4 + rr(-3.4, 3.4), rr(1.4, 2.8), 1.2, leaf ? (i % 3 ? T.green : lt(c, .35)) : i % 3 ? lt(c, .2) : T.red); }
// what travels to his mouth: a spoon for rice and beans, a ball or a slice in the fingers for the rest
const BITE = {
  spoon: (c) => { line([[4, 1], [16, 6], [28, 12]], T.black, 5, { even: 1 }); line([[4, 1], [16, 6], [27, 11.5]], T.grey, 2.8, { even: 1 }); shape(oval(0, 0, 8, 5), T.grey, 1.6, { coat: 0 }); dab(0, -2, 6.4, 3.6, c); },
  piece: (c) => shape(oval(0, 0, 7, 5.6), c, 1.7, { coat: 0 }),
};
const BITES = { rice: ['spoon', mix(T.red, T.yellow, .45)], beans: ['spoon', mix(T.earth, T.red, .25)], iyan: ['piece', '#f7f0e0'], amala: ['piece', mix(T.earth, T.black, .55)], yam: ['piece', '#f7eccb'], plantain: ['piece', T.yellow] };

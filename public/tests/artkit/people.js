// The people. Faces and hair: the six approved children of artlab/r3-animated/kids.js, unchanged; the tall boy and the grandmother of
// yoruba/brother-sister; the mother, father and grandfather of story/. One body plan for all of them, from story/paint/people.js.
import { rnd, rr, T, mix, dk, lt, g, flat, box, paint, tuft, inside, at, line, stroke, dab, shadeSide, shade, own, wear, R, limb, INK2, closed, hash, on, Track, as, cel, has, put, place, frame, svg } from './core.js';
import { print } from './patterns.js';
const side = shade; // skull() has a parameter called shade
const HAIR = '#1c1615', HLIT = mix('#1c1615', T.grey, .36), GOLD = lt(T.yellow, .15);
const PINK = mix(T.red, T.white, .45), LILAC = '#a78cc6', PURPLE = '#5b3f86';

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
  inside(F, () => { const b = box(flat(F, true)); for (let i = 0; i < 16; i++) tuft(rr(b[0], b[2] - 20), rr(b[1], b[3]), rr(18, 46), rr(4, 9), i % 2 ? mix(k[0], k[3], .13) : mix(k[0], k[1], .14)); paint(side(shade), mix(k[0], k[1], .62), { dir: 74, bw: 7, coat: .4 }); if (brow) stroke(brow, mix(k[0], k[3], .3), 10, { dry: .35, hair: 2 }); });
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
  M('say', () => { const e = '-9.6,-5.4 -2,-4 4,-4.4 11,-6.6 9.4,3 3.6,9 -3.4,8.6 -8.4,2.6'; paint(e, '#33130f', { coat: 0 }); paint('-4.4,6.6 -1.6,3.2 3.4,3.2 6,5 3,8 -2.6,8', '#c4594f', { coat: 0 }); paint('-7.6,-4.4 -2,-3.2 4,-3.6 9,-5.2 8.2,-2.2 2,-1 -6.6,-1.8', '#f6ead6', { coat: 0 }); line(e, D, 3.6, { closed: 1, even: 1 }); });
  M('wince', () => { draw([3.6, -1.4, 2.4, -2, -4.4], 1.16, .7); line([[m.w * 1.3, -8], [m.w * 1.5, -4], [m.w * 1.36, 0]], k[2], 1.6); chin(12, 5); }); M('glum', () => { draw([5, .4, -1.2, .4, 5.4], 1.1, .85); chin(m.lo + 7, 5); });
  M('press', () => { draw([1.4, 0, -.6, -.8, -3.4], .8, .62); line([[m.w + 1, -6.4], [m.w + 3.4, -3], [m.w + 1.6, .4]], mix(k[1], k[2], .5), 1.5); });
  M('puff', () => { const a = m.w; paint([[a, -9], [a + 7, -13], [a + 14, -8], [a + 15, 1], [a + 8, 8], [a, 5]], mix(k[0], k[3], .22), { coat: 0 }); line([[a + 10, -12], [a + 16, -4], [a + 14, 4], [a + 7, 9]], k[2], 2); draw([.6, 0, 0, -.4, -1], .74, 1); });
}
const nose = (k, x, y, w, h, tip) => at(x, y, 1, 0, () => { // no bridge at this age: a soft ball, two wings, a shadow under it
  paint([[-w, 0], [-w * .7, -h * .62], [0, -h], [w * .75, -h * .6], [w * 1.06, .4], [w * .4, 2.6], [-w * .5, 2.4]], mix(k[0], k[1], .5), { coat: 0 }); dab(-w * .12, -h * .42, w * .5, h * .34, mix(k[0], k[3], .42));
  line([[-w * .95, -h * .3], [-w * 1.1, .6], [-w * .55, 2.2]], k[2], 2, { t0: .5, t1: .7 }); line([[-w * .5, 1.6], [0, 2.6 + tip], [w * .5, 1.6]], k[2], 2, { t0: .6, t1: .6 }); line([[w * .5, 2.4], [w * 1.16, .8], [w * .95, -h * .42]], k[2], 2.2, { t0: .7, t1: .4 });
});
const checkCloth = (c1, c2, st) => b => { g.globalAlpha = .62; for (let x = b[0]; x < b[2] + 4; x += st) R(x, b[1] - 4, st * .46, b[3] - b[1] + 40, c1, { coat: 0, k: .4 }); for (let y = b[1]; y < b[3] + 4; y += st) R(b[0] - 4, y, b[2] - b[0] + 40, st * .46, c1, { coat: 0, k: .4 }); g.globalAlpha = 1; if (c2) for (let x = b[0] + st * .7; x < b[2]; x += st) line([[x, b[1]], [x, b[3]]], c2, 1, { even: 1 }); };
const GOWN = '-17,4! 0,18 18,3! 33,7 38,22 34,44 36,66! 46,110 56,176! -58,176! -46,112 -37,66! -36,44 -39,24 -33,8', GSH = '8,0! 14,36 4,70 16,120 8,180! 80,180! 80,0!';
const TEE = '-17,4! 0,14 18,3! 33,7 39,22 37,52 39,104! 0,108 -39,104! -37,52 -40,24 -33,8', NECK_D = '-13,-20! -12,-2 -22,10 0,20 22,10 12,-2 13,-20!';
const neckSkin = k => { limb(NECK_D, [k[0], k[1], k[2], k[3]], '1,-24! 4,0 0,24! 40,24! 40,-24!'); };
// an arm in two pieces along +x; col: the sleeve, if it covers that piece
function armPart(n, k, L, a, b, col) {
  const D = [[-4, -a], [L * .4, -a * 1.05], [L + 3, -b, 1], [L + 3, b, 1], [L * .4, a * 1.05], [-4, a]];
  for (const lit of [1, 0]) cel(n + (lit ? '' : 'd'), [-a - 3, -a - 6, L + 8, a + 6], () => {
    const base = col ? (lit ? col : dk(col, .22)) : lit ? k[0] : mix(k[0], k[1], .55), low = col ? dk(col, .34) : k[1], ink = col ? T.black : k[2]; paint(D, base, { dir: 3, bw: 6 });
    inside(D, () => { paint([[-12, a * .22, 1], [L * .5, a * .32], [L + 8, 1, 1], [L + 8, 30, 1], [-12, 30, 1]], low, { coat: 0 }); if (lit && !col) stroke([[2, -a * .5], [L * .5, -a * .5], [L - 4, -b * .5]], k[3], 4, { dry: .6 }); });
    line([[-2, -a], [L * .4, -a * 1.05], [L + 3, -b]], ink, 2.8, { t0: .3, t1: .8 }); line([[-2, a], [L * .4, a * 1.05], [L + 3, b]], ink, 3.2, { t0: .3, t1: .8 }); if (col) line([[L + 2, -b], [L + 3, b]], ink, 2.6, { even: 1 });
  });
}
function handCels(k) { // hands along +x from the wrist, as in window/paint/child.js
  const H = (n, fn) => cel('h_' + n, [-8, -22, 36, 22], fn), pl = mix(k[0], T.white, .28);
  const fing = (x, y, r, l, w, c) => at(x, y, 1, r, () => { const D = [[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]]; paint(D, c || k[0], { coat: 0 }); line(D, k[2], 2, { even: 1 }); });
  const palm = (c, s) => { const D = '-5,-7 6,-9.5 15,-7.5 17,0 15,8 5,9.5 -5,7'; paint(D, c || k[0], { coat: .4 }); if (s) inside(D, () => paint('-8,2! 18,3! 18,16! -8,16!', k[1], { coat: 0 })); line('-5,-7 6,-9.5 14,-8', k[2], 2.4); line('-5,7 5,9.5 14,8', k[2], 2.8); };
  H('open', () => { fing(4, -7, -58, 14, 3); fing(13, -6, -22, 16, 2.8); fing(15, -2, -6, 18, 2.8); fing(15, 3, 9, 16.5, 2.7); fing(12, 7, 26, 13, 2.5); palm(null, 1); });
  H('grip', () => { palm(null, 1); fing(12, 5, 18, 12, 3); fing(13, 1, 6, 13, 3); fing(13, -3, -6, 12, 3); fing(4, -7, -20, 17, 3.4); });
  H('up', () => { fing(3, 7, 74, 12, 3, pl); fing(12, 6, 30, 15, 2.7, pl); fing(15, 2, 10, 17, 2.8, pl); fing(15, -3, -10, 16, 2.7, pl); fing(12, -7, -30, 13, 2.5, pl); palm(pl); line('2,-3 8,0 7,6', k[1], 1.8); });
  H('fist', () => { const D = '-5,-7 5,-11 16,-10 20,-2 18,8 8,11 -5,7'; paint(D, k[0], { coat: .4 }); inside(D, () => paint('-8,3! 26,3! 26,20! -8,20!', k[1], { coat: 0 })); line(D, k[2], 2.6, { closed: 1, even: 1 }); for (const y of [-5, -.5, 4]) line([[10, y], [19, y]], k[2], 1.8); fing(4, -7, 40, 12, 3); });
  H('flat', () => { fing(5, -7, -34, 11, 2.8); fing(14, -4.5, -3, 16, 2.6); fing(15, -.5, 0, 17.5, 2.6); fing(14, 3.4, 3, 16, 2.6); fing(12, 6.6, 8, 13, 2.4); palm(null, 1); });
}
function legCels(k, L1, L2, w) {
  const P = (n, L, a, b) => cel(n, [-a - 3, -a - 5, L + 8, a + 5], () => { const D = [[-5, -a], [L * .4, -a], [L + 3, -b, 1], [L + 3, b, 1], [L * .4, a * 1.04], [-5, a]]; paint(D, k[0], { dir: 3, bw: 6 }); inside(D, () => paint([[-9, -a * .1, 1], [L * .5, -a * .2], [L + 8, -b * .1, 1], [L + 8, -30, 1], [-9, -30, 1]], k[1], { coat: 0 })); line([[-3, -a], [L * .4, -a], [L + 3, -b]], k[2], 3); line([[-3, a], [L * .4, a * 1.04], [L + 3, b]], k[2], 2.8); });
  P('thigh', L1, w, w * .8); P('shin', L2, w * .82, w * .56);
}
// a foot, toes to the left, the ankle at 0,0
const foot = (n, k, slip) => cel(n, [-34, -12, 20, 28], () => { limb('9,-8! 13,8 9,18 -18,18 -25,11 -12,4 -8,-8!', k); if (slip) { paint('15,14! 13,21! -26,22! -28,15! -10,16', slip, { coat: 0 }); line('15,14 13,22 -26,23 -28,16', INK2, 2); line('5,2 -6,5 -17,16', slip, 5, { even: 1 }); } });

const FLIPSH = '-70,-140! -20,-140! -16,-104 -24,-74 -17,-46 -22,-24 -8,-4 2,16! -70,16!'; // the dark side of a head that will be flipped
const KIDS = [
  null, {
    name: 'Straight-back rows', kind: 'girl', refs: 'aa26aaccc101, 13d19ae8e2e5 (rows and gold studs, in uniform)', cloth: 'the ring-print gown she had before (0d8ae0d22429)',
    look: 'Oval face, long almond eyes, a level look.',
    k: ['#8b5838', '#5f3725', '#2a1711', '#b37c55'], hs: .98, F: { X: -26, Y: -46, w: 7.6, h: 5.2, up: 2.6, fold: 1 }, N: { X: 8, Y: -46, w: 9.8, h: 5.6, up: 3, fold: 1 }, ir: 4.9, brow: ['-11,3 -3,-2 10,-1', 3.2, -13], mouth: [-10, -12], m: { w: 11.5, up: 4, lo: 6, bow: .3 },
    bits: [['ctail', 50, -58, -4, .9, 0], ['ctail', 44, -50, 3, .7, 0]],
    paint(k) {
      tail('ctail', 34, 5.6);
      cel('chead', [-56, -124, 66, 14], () => {
        skull(k, '-28,-94 -38,-76 -40,-58 -37,-47 -41,-34 -37,-18 -26,-4 -11,3 5,0 21,-11 33,-28 40,-50 44,-74 32,-98 0,-108', '30,-100! 33,-80 27,-62 31,-44 23,-27 6,-10 -4,8! 70,10! 70,-100!', '-34,-86 -39,-72 -40,-58 -37,-47 -41,-34 -37,-18 -26,-4 -11,3 5,0 21,-11 33,-27', '-24,-74 -10,-79 6,-76');
        nose(k, -13, -26, 7.4, 11, 0);
        const C = '-33,-82! -26,-90 -12,-88 4,-89 17,-84 27,-74 31,-60! 34,-48 42,-42! 53,-54 56,-76 46,-98 26,-111 2,-115 -20,-109 -32,-97'; paint(C, mix(k[0], k[1], .55), { coat: 0 });
        inside(C, () => { for (const d of ['-33,-86 -18,-103 8,-112 36,-104 56,-88', '-22,-89 -4,-101 20,-104 42,-94 58,-78', '-9,-88 8,-95 28,-94 46,-83 58,-69', '4,-88 18,-89 34,-84 48,-73 58,-60', '16,-83 28,-80 40,-73 50,-63 56,-52', '25,-74 34,-69 43,-61 50,-50', '31,-62 38,-56 46,-46']) row(d, 6.5); });
        line('-33,-86 -30,-98 -20,-109 2,-115 26,-111 46,-98 56,-76 53,-54 45,-43', HAIR, 2.6, { even: 1 }); ear(k, 37, -39, 1, 'stud');
      });
    }
  }, {
    name: 'Three puffs', kind: 'girl', refs: '7559f6f7509d (puffs in coloured bands, nursery sports day)', cloth: 'red gingham (63754d01ef67)',
    look: 'The youngest: very round, wide-set eyes, a button nose, no neck to speak of.',
    k: ['#68402b', '#442719', '#1f100c', '#93613f'], hs: 1.03, F: { X: -31, Y: -37, w: 7.8, h: 6.6, up: .4 }, N: { X: 12, Y: -37, w: 9.2, h: 7.2, up: .4 }, ir: 5.9, brow: ['-9,2 -1,-1.6 8,1', 3.4, -14], mouth: [-11, -11], m: { w: 9, up: 4.2, lo: 5.6, bow: .4 },
    bits: [['cpuffS', -31, -96, -40, .5, 0], ['cpuff', -4, -107, -12, .6, 0], ['cpuff', 33, -100, 28, .6, 0], ['cbobY', -4, -108, 0, 0, 1], ['cbobR', 32, -101, 0, 0, 1], ['cbobW', -30, -97, 0, 0, 1]],
    paint(k) {
      puff('cpuff', 17, 25); puff('cpuffS', 12, 18); bob('cbobY', T.yellow, 4.6); bob('cbobR', T.red, 4.6); bob('cbobW', T.white, 4.2);
      cel('chead', [-58, -124, 66, 14], () => {
        skull(k, '-35,-90 -46,-72 -47,-54 -44,-44 -49,-30 -45,-15 -31,-2 -12,3 9,1 28,-9 40,-26 44,-48 47,-72 34,-97 0,-108', '34,-100! 38,-80 32,-60 37,-42 28,-24 10,-8 0,8! 70,10! 70,-100!', '-42,-80 -47,-66 -47,-54 -44,-44 -49,-30 -45,-15 -31,-2 -12,3 9,1 28,-9 40,-26', '-28,-72 -12,-77 6,-74');
        nose(k, -14, -23.5, 6.4, 7, .4); 
        const C = '-42,-78! -36,-85 -22,-83 -6,-86 12,-84 27,-77 37,-62! 41,-50! 50,-52 54,-72 45,-95 24,-109 -4,-112 -28,-106 -41,-92'; paint(C, HAIR, { coat: 0 });
        inside(C, () => { const s = mix(k[0], k[1], .5); line('-17,-82 -17,-96 -19,-114', s, 2.6, { even: 1 }); line('15,-82 17,-96 15,-114', s, 2.6, { even: 1 }); for (const [a, b] of [[-36, -31], [-28, -30], [-10, -5], [0, -4], [8, -3], [24, 32], [32, 33], [44, 35]]) line([[a, -76], [(a + b) / 2, -90], [b, -104]], HLIT, 1.3); });
        ear(k, 42, -36, .98, 'stud');
      });
    }
  }, {
    name: 'Top bunch and beads', kind: 'girl', refs: 'aa26aaccc101 (bunch in bobbles, one beaded plait each side); beads also 6e9011a0b644, 21a49c9c45c0', cloth: 'lilac blouse and purple pinafore (aa26aaccc101)',
    look: 'Big forehead, small chin, large steady eyes, a small full mouth.',
    k: ['#6e4129', '#48271a', '#20110c', '#9a6442'], hs: 1, F: { X: -30, Y: -41, w: 8.2, h: 6.4, up: 1.2, fold: 1 }, N: { X: 10, Y: -41, w: 10.4, h: 7, up: 1.4, fold: 1 }, ir: 5.7, brow: ['-10,1.6 -2,-2 9,.4', 2.8, -15], mouth: [-11, -12], m: { w: 8.6, up: 4.6, lo: 6.6, bow: .45, tint2: .32 },
    bits: [['cpuffS', 2, -110, 8, .5, 0], ['cbobY', -5, -112, 0, 0, 1], ['cbobG', 4, -114, 0, 0, 1], ['cbobP', 11, -110, 0, 0, 1], ['cbead', -43, -73, 3, .9, 1], ['cbead', 43, -72, -4, 1.1, 1]],
    paint(k) {
      puff('cpuffS', 13, 21); bob('cbobY', T.yellow, 4.6); bob('cbobG', lt(T.green, .25), 4.4); bob('cbobP', PINK, 4.4); tail('cbead', 42, 5, [PURPLE, lt(T.blue, .5), LILAC, T.white, PURPLE]);
      cel('chead', [-58, -124, 66, 14], () => {
        skull(k, '-36,-92 -46,-74 -46,-56 -42,-45 -45,-32 -39,-15 -24,-1 -11,3 3,0 21,-10 35,-26 42,-48 47,-74 34,-98 0,-109', '33,-100! 37,-82 30,-62 35,-44 25,-26 8,-9 -2,8! 70,10! 70,-100!', '-42,-84 -46,-70 -46,-56 -42,-45 -45,-32 -39,-15 -24,-1 -11,3 3,0 21,-10 35,-26', '-28,-74 -10,-81 8,-77');
        nose(k, -14, -25, 7.4, 9, .2);
        const C = '-42,-80! -34,-89 -18,-88 0,-90 17,-87 30,-78 38,-62! 42,-50! 50,-54 53,-74 45,-96 24,-110 0,-114 -24,-109 -39,-95'; paint(C, mix(k[0], k[1], .55), { coat: 0 });
        inside(C, () => { for (const d of ['-42,-79 -30,-97 -2,-113', '-32,-87 -21,-100 0,-114', '-20,-87 -12,-100 2,-114', '-8,-88 -3,-101 4,-114', '5,-88 7,-101 6,-114', '17,-86 18,-100 8,-114', '28,-79 30,-96 12,-113', '37,-68 42,-88 18,-112', '43,-54 54,-78 26,-111']) row(d, 7.8); });
        line('-42,-82 -39,-95 -24,-109 0,-114 24,-110 45,-96 53,-74 49,-54', HAIR, 2.4, { even: 1 }); ear(k, 41, -38, .96, 'stud');
      });
    }
  }, {
    name: 'Rows into two bunches', kind: 'girl', refs: '430a55c473c7 (rows to side bunches, pink bobbles, at home); 7be317060704 (how the rows gather)', cloth: 'green T-shirt and denim (430a55c473c7)',
    look: 'The oldest: square jaw, narrow amused eyes, a wide mouth.',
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
    }
  }, {
    name: 'Short natural hair', kind: 'girl', refs: '7559f6f7509d (short crop and gold earrings, in pink); 6b30a61be351, f388f840bd4f', cloth: 'orange top, white sleeves, blue trim (6b30a61be351)',
    look: 'Long neat head, darkest skin, tilted eyes and high round cheeks.',
    k: ['#573528', '#38201a', '#180d0b', '#80543f'], hs: 1, F: { X: -25, Y: -45, w: 7.4, h: 6, up: 3.4 }, N: { X: 7, Y: -45, w: 9.4, h: 6.4, up: 4 }, ir: 5.5, brow: ['-10,3 -2,-2 9,-2', 2.8, -14.5], mouth: [-10, -12], m: { w: 11, up: 5, lo: 6.6, bow: .32, tint: .2, tint2: .3 }, bits: [],
    paint(k) {
      cel('chead', [-56, -124, 66, 16], () => {
        const B = '-32,-84 -34,-98 -22,-111 2,-117 27,-112 45,-97 53,-74 49,-54 40,-44 20,-60'; paint(B, HAIR, { coat: 0 }); 
        skull(k, '-30,-90 -40,-75 -41,-57 -38,-47 -43,-34 -37,-16 -21,0 -10,4 3,1 19,-10 33,-27 39,-50 41,-72 28,-90 0,-93', '30,-100! 33,-78 27,-60 33,-42 22,-25 6,-9 -4,8! 70,10! 70,-100!', '-34,-84 -40,-72 -41,-57 -38,-47 -43,-34 -37,-16 -21,0 -10,4 3,1 19,-10 33,-27', '-26,-73 -10,-78 7,-75');
        nose(k, -13, -26, 8, 10, .3);
        const C = '-34,-82! -27,-88 -12,-86 4,-88 19,-85 29,-76 33,-62! 38,-50! 47,-48 53,-74 45,-97 27,-112 2,-117 -22,-111 -34,-97'; paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -116, 54, -48], 210, HLIT));
        for (let i = 0; i < 26; i++) { const F = [[-33, -84], [-27, -88], [-12, -86], [4, -88], [19, -85], [29, -76], [33, -63]], u = rnd() * 6, j = u | 0, a = F[j], b = F[Math.min(6, j + 1)]; dab(a[0] + (b[0] - a[0]) * (u - j), a[1] + (b[1] - a[1]) * (u - j) + rr(-.5, 1.6), 1.7, 1.5, HAIR); }
        for (let i = 0; i < 40; i++) { const a = rr(-2.75, .25); dab(9 + Math.cos(a) * 43.5, -74 + Math.sin(a) * 42, 1.8, 1.8, HAIR); }
        ear(k, 39, -38, 1, 'hoop');
      });
    }
  }, {
    name: 'Low cut', kind: 'boy', refs: 'e8f8a6887bdb, aa26aaccc101 (low cut, sharp hairline, faded sides); 6cf7f667e29f', cloth: 'blue gingham school shirt with its navy tab (e8f8a6887bdb)',
    look: 'Broad face, straight brows, ears that stick out, a dry look.',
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
    }
  }
];
const HEADS = {
  tall: { face: { hs: .94, F: { X: -26, Y: -46, w: 8.2, h: 4.8, up: -.6, fold: 1 }, N: { X: 7, Y: -46, w: 10, h: 5, up: -.4, fold: 1 }, ir: 5, brow: ['-10,3.4 -3,-2.6 9,2', 3.4, -14.5], mouth: [-10, -11], m: { w: 14.6, up: 5, lo: 4.6, bow: .5, tint: .2 }, bits: [] }, native: 'left', paint(k, bare) {
      cel('chead', [-60, -138, 66, 18], () => {
        const E = '-37,-50 -47,-58 -52,-48 -48,-36 -38,-32'; paint(E, mix(k[0], k[1], .3), { coat: 0 }); line('-39,-53 -47,-58 -52,-48 -48,-36 -39,-32', k[2], 2.4);
        skull(k, '-27,-96 -36,-80 -37,-62 -34,-48 -37,-32 -34,-13 -23,3 -11,8 3,6 17,-6 30,-26 37,-50 41,-76 29,-100 0,-108', '28,-104! 32,-84 25,-64 30,-44 21,-24 6,-5 -3,12! 70,12! 70,-104!', '-32,-88 -36,-78 -37,-62 -34,-48 -37,-32 -34,-13 -23,3 -11,8 3,6 17,-6 30,-26', '-23,-78 -9,-83 7,-80');
        nose(k, -12, -26, 8, 13, .6);
        const C = '-32,-90! -20,-93! 8,-93! 23,-87! 28,-70! 34,-52! 42,-54 47,-76 49,-102 41,-122 20,-131 -8,-131 -28,-124 -37,-106'; paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-38, -131, 48, -56], 200, mix(HAIR, T.grey, .3)));
        for (let i = 0; i < 34; i++) { const a = rr(-3, .2); dab(6 + Math.cos(a) * 41, -98 + Math.sin(a) * 32, 2, 2, HAIR); }
        ear(k, 40, -42, 1.2);
      });
    } },
  mother: { face: { hs: .98, F: { X: -30, Y: -47, w: 7.6, h: 4.8, up: 3, fold: 1 }, N: { X: 11, Y: -47, w: 9.6, h: 5.2, up: 3.4, fold: 1 }, ir: 4.5, brow: ['-11,3.4 -1,-3.4 11,1.4', 2.6, -14], mouth: [-10, -11], m: { w: 12.4, up: 4, lo: 7.4, bow: .3, tint: .3, tint2: .4 }, bits: [] }, native: 'right', paint(k, bare) {
      cel('chead', [-60, -132, 84, 18], () => {
        if (!bare) { const B = '40,-92 58,-96 72,-82 70,-60 54,-52 40,-62'; paint(B, HAIR, { coat: 0 }); inside(B, () => { for (const d of ['44,-88 58,-84 66,-62', '42,-76 54,-72 58,-54']) line(d, HLIT, 1.4); }); }
        skull(k, '-28,-94 -40,-78 -42,-60 -38,-48 -44,-35 -37,-15 -21,4 -9,8 5,5 21,-9 35,-29 41,-52 43,-76 31,-98 0,-106', FLIPSH, '-35,-86 -40,-76 -42,-60 -38,-48 -44,-35 -37,-15 -21,4 -9,8 5,5 21,-9 35,-29', '-8,-83 8,-81 22,-74');
        nose(k, -12, -27, 9.6, 14, -.4); const C = '-34,-86! -26,-93 -8,-91 14,-90 28,-78 35,-58! 41,-46! 50,-54 54,-78 45,-102 24,-117 -4,-119 -26,-111 -37,-98'; paint(C, HAIR, { coat: 0 }); inside(C, () => { for (const d of ['-22,-92 -8,-108 30,-104 54,-80', '-8,-91 10,-102 34,-96 52,-70', '8,-90 26,-92 42,-80 50,-62']) line(d, HLIT, 1.6); }); ear(k, 39, -40, 1, 'hoop');
      });
    } },
  father: { face: { hs: 1, F: { X: -26, Y: -48, w: 7.6, h: 4.4, up: 1.4, fold: 1 }, N: { X: 9, Y: -48, w: 9.4, h: 4.7, up: 1.6, fold: 1 }, ir: 4.2, brow: ['-12,2 -2,-2.4 11,1.8', 4.2, -14], mouth: [-9, -11], m: { w: 13.4, up: 3.4, lo: 5.8, bow: .3, tint: .24, tint2: .3 }, bits: [] }, native: 'right', paint(k, bare) {
      cel('chead', [-60, -136, 72, 26], () => {
      ear(k, 40, -44, 1.08);
      skull(k, '-27,-98 -37,-80 -39,-62 -35,-50 -40,-37 -34,-15 -26,5 -13,12 3,11 19,0 31,-24 38,-50 42,-77 30,-101 0,-109', FLIPSH, '-34,-88 -37,-80 -39,-62 -35,-50 -40,-37 -34,-15 -26,5 -13,12 3,11 19,0 31,-24', '-6,-84 8,-82 22,-76');
      nose(k, -11, -28, 9.6, 14, .4);
      const C = '-37,-78! -30,-89 -8,-93 14,-91 28,-82 35,-62! 42,-48! 48,-62 50,-86 38,-108 14,-118 -14,-116 -34,-104 -40,-90'; paint(C, HAIR, { coat: 0 }); inside(C, () => { for (const d of ['-30,-94 -8,-106 22,-104 42,-82', '-18,-104 6,-112 30,-104']) line(d, HLIT, 1.4); });
      line('-15,-19 -8,-21 0,-19', HAIR, 3.2);
    });
    } },
  grandfather: { face: { hs: 1, F: { X: -23, Y: -52, w: 7.4, h: 3.6, up: -1.2, fold: 1 }, N: { X: 8, Y: -52, w: 9, h: 3.8, up: -1, fold: 1 }, ir: 3.8, brow: ['-11,1.4 -2,-1.4 11,1.6', 4.6, -13], browCol: mix(T.white, T.grey, .5), mouth: [-9, -11], m: { w: 14.6, up: 3, lo: 4.6, bow: .3, tint: .2, tint2: .26 }, bits: [] }, native: 'right', paint(k, bare) {
      cel('chead', [-60, -146, 76, 30], () => {
        ear(k, 40, -46, 1.15);
        skull(k, '-26,-100 -36,-82 -37,-64 -33,-52 -38,-38 -33,-16 -28,4 -14,15 2,14 18,2 29,-22 36,-50 41,-78 30,-102 0,-110', FLIPSH, '-33,-90 -36,-80 -37,-64 -33,-52 -38,-38 -33,-16 -28,4 -14,15 2,14 18,2 29,-22 36,-50', '-4,-88 10,-86 24,-80');
        const s = mix(k[1], k[2], .5); line('4,-30 13,-22 14,-13', s, 2.4); line('-25,-30 -28,-22 -27,-14', s, 2.2); line('24,-55 32,-58', s, 1.6); line('24,-50 32,-49', s, 1.6); line('-24,-76 -8,-79 12,-76', s, 1.6); line('-20,-84 -4,-87 14,-84', s, 1.5); nose(k, -11, -29, 9.6, 15, 1);
        // a short white beard, along the jaw and under the mouth, leaving the lips clear
        const G = mix(T.white, T.grey, .35), D = '-35,-22! -28,-13 -24,-2 -10,2 6,0 18,-10 27,-26 34,-44! 38,-40 34,-14 22,8 4,20 -14,21 -30,8!'; paint(D, G, { coat: .3, dir: 70 }); inside(D, () => { for (let i = 0; i < 60; i++) { const x = rr(-36, 36), y = rr(-40, 20); line([[x, y], [x + rr(-1.5, 1.5), y + rr(4, 7)]], i % 2 ? T.white : mix(T.grey, T.black, .15), 1.3, { even: 1 }); } });
        if (!bare) { const C = mix(T.blue, T.black, .15), H = '-38,-88! -42,-112 -24,-132 4,-138 38,-134 60,-116 62,-98 46,-86! 24,-94 -8,-96'; paint(H, C, { dir: -14 }); inside(H, () => { paint('-50,-80! -22,-90 -24,-112 -10,-142! -60,-142!', dk(C, .4), { coat: .4 }); for (let i = 0; i < 5; i++) line([[-40, -92 - i * 9], [4, -101 - i * 9], [60, -92 - i * 9]], lt(C, .4), 1.6, { even: 1 }); }); line('14,-96 26,-116 60,-114', dk(C, .6), 2.6); line(H, T.black, 2.8, { closed: 1 }); }
      });
    } },
  grandmother: { face: { hs: 1, F: { X: -24, Y: -51, w: 7.4, h: 3.8, up: -1, fold: 1 }, N: { X: 7, Y: -51, w: 9, h: 4, up: -1, fold: 1 }, ir: 3.9, brow: ['-9,1 -1,-1.6 8,2.4', 2.6, -12], mouth: [-11, -13], m: { w: 16, up: 2.6, lo: 4, bow: .3, tint: .2, tint2: .26 }, bits: [] }, native: 'left', paint(k, bare) {
      cel('chead', [-66, -136, 76, 18], () => {
        ear(k, 47, -46, .95, 'stud');
        skull(k, '-37,-88 -48,-74 -49,-58 -47,-48 -53,-32 -49,-12 -33,4 -10,9 15,6 36,-7 48,-28 50,-52 50,-76 37,-96 0,-102', '36,-100! 40,-80 32,-62 39,-44 28,-22 8,-4 -4,14! 80,14! 80,-100!', '-46,-78 -49,-58 -47,-48 -53,-32 -49,-12 -33,4 -10,9 15,6 36,-7 48,-28');
        const s = mix(k[1], k[2], .5); line('-27,-28 -33,-20 -34,-11', s, 2.4); line('5,-29 14,-20 15,-10', s, 2.6); line('0,-43 8,-40 16,-43', s, 1.6); line('-31,-44 -25,-41 -19,-43', s, 1.5); line('-32,-69 -14,-72 8,-69', s, 1.5); line('24,-52 32,-55', s, 1.5); line('24,-48 33,-47', s, 1.5); line('-14,4 -4,5', s, 1.6);
        nose(k, -11, -28, 11.4, 13, .8);
        paint('-42,-80 -34,-86 -8,-87 22,-84 40,-72 44,-82 30,-96 -30,-96', T.grey, { coat: 0 });
        if (!bare) { const H = '-48,-80 -52,-98 -38,-118 -6,-128 32,-124 56,-106 60,-84 52,-68 42,-78 18,-88 -10,-90 -34,-86', C = T.green; paint(H, C, { dir: -20 }); inside(H, () => { paint('26,-132! 32,-106 42,-88 44,-66! 80,-66! 80,-132!', dk(C, .4), { coat: .5 }); for (let i = 0; i < 24; i++) dab(rr(-48, 56), rr(-126, -72), 2.6, 2.4, T.yellow); });
        for (const f of ['-48,-86 -16,-104 26,-104 56,-86', '-44,-102 -12,-116 24,-114 54,-98']) line(f, dk(C, .6), 2.6); line(H, T.black, 2.8, { closed: 1 }); const N = '50,-96 66,-112 72,-100 64,-88 70,-74 58,-76 50,-84'; paint(N, C, { coat: .4 }); line(N, T.black, 2.6, { closed: 1 }); }
      });
    } },
};
function ik(sx, sy, tx, ty, L1, L2, bend) { // two bones, with a little give when the reach is long
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, k = Math.min(1.45, Math.max(1, d / (L1 + L2 - 1))); L1 *= k; L2 *= k; d = Math.max(d, Math.abs(L1 - L2) + 1);
  const a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), A = a + c * bend, ex = sx + Math.cos(A) * L1, ey = sy + Math.sin(A) * L1; return { A, ex, ey, B: Math.atan2(ty - ey, tx - ex), k };
}
const DG = 57.2958;
function faceCels(K) { const k = K.k; eye('cF', k, K.F, K.ir); eye('cN', k, K.N, K.ir); cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, K.ir, K.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, K.ir * .56, K.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 }); cel('cbrow', [-16, -8, 16, 8], () => stroke(K.brow[0], K.browCol || k[2], K.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 }); lips(k, K.m); }
// ---- who is who ---------------------------------------------------------------------
KIDS.forEach((K, i) => { if (K) K.native = 'left'; });
const skinOf = { light: KIDS[4].k, warm: ['#8d5835', '#5d3623', '#2b1812', '#ba8152'], brown: KIDS[1].k, russet: ['#7f4a31', '#523023', '#28160f', '#ad7450'], mid: KIDS[6].k, deep: KIDS[3].k, umber: KIDS[2].k, dark: ['#5f3c2b', '#3d241b', '#1c100d', '#8a5c43'], darkest: KIDS[5].k }; // light, shade, line, highlight
const HAIRS = { rows: KIDS[1], puffs: KIDS[2], beads: KIDS[3], bunches: KIDS[4], natural: KIDS[5], lowcut: KIDS[6] };
for (const k in HAIRS) HAIRS[k] = { face: HAIRS[k], native: 'left', paint: HAIRS[k].paint.bind(HAIRS[k]) };
Object.assign(HAIRS, HEADS); // the head comes whole: each hair style belongs to a skull, eyes and mouth of its own
const BUILD = {
  child: { sh: [31, 20], hip: [14, 128], arm: [50, 46], leg: [84, 80], foot: 312, hand: .98, w: 13.5 },
  woman: { sh: [40, 26], hip: [18, 205], arm: [84, 78], leg: [150, 148], foot: 526, hand: 1.24, w: 16 },
  man: { sh: [45, 28], hip: [20, 205], arm: [86, 80], leg: [150, 148], foot: 526, hand: 1.24, w: 18 }
};
const ADIRE = mix(T.blue, T.black, .12), ringPrint = (b) => { let r = 0; for (let y = b[1] - 4; y < b[3] + 26; y += 23, r++) for (let x = b[0] - 6 + (r % 2) * 14; x < b[2] + 28; x += 28) { dab(x, y, 10.5, 8, T.black, 24); dab(x - 1, y - 1, 8, 5.8, T.yellow, 24); dab(x + 1, y, 3.4, 2.6, T.black); for (let i = 0; i < 4; i++) dab(x + 10 + i * 3.1, y + 9 - i * 4.4, 1.5, 1.5, T.white); } };
const OWN = { ring: ringPrint, checkred: checkCloth(T.red, null, 11), checkblue: checkCloth(T.blue, null, 9) }, cloth = (p, s) => !p ? null : typeof p === 'function' ? p : OWN[p] || print(p, s);
const sun = (G) => () => { line('-17,5 0,15 18,4', dk(G, .35), 4, { even: 1 }); paint('-15,42! 13,41! 14,66! -14,67!', T.white, { coat: .3 }); dab(-1, 54, 8, 7, T.yellow); for (let i = 0; i < 8; i++) line([[-1 + Math.cos(i * .785) * 9, 54 + Math.sin(i * .785) * 8], [-1 + Math.cos(i * .785) * 12, 54 + Math.sin(i * .785) * 11]], T.red, 2, { even: 1 }); };
const schoolTab = () => { const N = dk(T.blue, .5); for (const s of [-1, 1]) wear([[0, 18, 1], [s * 8, 10], [s * 17, 1, 1], [s * 25, 12, 1], [s * 11, 27, 1]], lt(T.blue, .72), { line: 2.2 }); line('0,24 1,60 0,104', dk(T.blue, .3), 1.6, { even: 1 }); paint('-6,20! 7,19! 5,28! 9,44! 0,40! -7,46! -4,28!', N, { coat: 0 }); };
// cut: gown, pinafore, tee (children); wrapper (women: blouse and wrapper); shirt (men: long shirt and trousers)
const JEAN = mix(T.blue, T.grey, .35), NAVY = dk(T.blue, .5), ORANGE = mix(T.yellow, T.red, .36), GREEN = lt(T.green, .28), SKY = mix(T.blue, T.grey, .3), CREAM = mix(T.white, T.yellow, .12);
const PRESETS = {
  rows: { build: 'child', hair: 'rows', skin: 'brown', wear: { cut: 'gown', col: ADIRE, print: 'ring', trim: T.white, shoe: T.black, sock: T.white } },
  puffs: { build: 'child', hair: 'puffs', skin: 'umber', small: .92, wear: { cut: 'gown', col: T.white, print: 'checkred', trim: T.red, collar: T.white, slip: T.red } },
  beads: { build: 'child', hair: 'beads', skin: 'deep', wear: { cut: 'pinafore', col: LILAC, low: PURPLE, slip: T.red } },
  bunches: { build: 'child', hair: 'bunches', skin: 'light', wear: { cut: 'tee', col: GREEN, trim: dk(GREEN, .3), low: JEAN, legs: 'shorts', front: 'sun', slip: T.red } },
  natural: { build: 'child', hair: 'natural', skin: 'darkest', wear: { cut: 'tee', col: ORANGE, sleeve: T.white, trim: T.blue, neck: T.blue, low: lt(T.green, .5), legs: 'skirt', slip: T.blue } },
  lowcut: { build: 'child', hair: 'lowcut', skin: 'mid', wear: { cut: 'tee', col: T.white, print: 'checkblue', low: NAVY, legs: 'shorts', front: 'school', shoe: T.black, sock: lt(T.grey, .3) } },
  tall: { build: 'child', hair: 'tall', skin: 'dark', small: 1.12, wear: { cut: 'tee', col: T.white, low: mix(T.grey, T.black, .3), legs: 'trousers', front: 'school', shoe: T.black, sock: T.white } },
  mother: { build: 'woman', hair: 'mother', skin: 'warm', wear: { cut: 'wrapper', col: SKY, trim: T.yellow, low: mix(T.yellow, T.red, .45), tape: 1, shoe: T.black } },
  father: { build: 'man', hair: 'father', skin: 'mid', skinOwn: ['#6a4230', '#452a1f', '#1f120e', '#96664a'], wear: { cut: 'shirt', col: mix(T.green, T.white, .3), trim: T.yellow, low: mix(T.blue, T.black, .35), shoe: T.black } },
  grandmother: { build: 'woman', hair: 'grandmother', skin: 'russet', small: .95, wear: { cut: 'wrapper', col: lt(T.red, .5), trim: T.white, low: T.green, lowPrint: 'comb', shoe: T.black } },
  grandfather: { build: 'man', hair: 'grandfather', skin: 'dark', skinOwn: ['#54362a', '#35211b', '#1a100e', '#805640'], small: .97, wear: { cut: 'shirt', col: CREAM, trim: T.blue, low: mix(T.grey, T.blue, .3), shoe: mix(T.earth, T.black, .4) } }
};
const PEOPLE = Object.keys(PRESETS);
// ---- clothes ------------------------------------------------------------------------
const LAP = '-36,94! 38,96! 46,140 40,158! -20,160 -92,154! -100,134 -90,120! -48,112', LAPSH = '-90,146! -20,140 20,120 28,90! 60,90! 60,170! -100,170!', LAPF = ['-30,108 -56,124 -84,130', '2,112 -20,132 -44,142'];
const kidSleeve = (col, trim, pr) => cel('sleeve', [-20, -14, 26, 28], () => { wear('-15,-4 0,-11 17,-2 21,14 10,22 -6,23 -16,12', col, { line: 3, print: pr }); if (trim) line('-15,14 -4,24 12,22 21,14', trim, 4, { even: 1 }); });
function legCloth(n, L, w, col, len, wide) { cel(n + 'c', [-w - 8, -w - 12, L + 12, w + 12], () => { const e = L * len, a = w * 1.22, b = w * wide; wear([[-6, -a], [e * .5, -a * 1.02], [e, -b, 1], [e + 1, b, 1], [e * .5, a * 1.04], [-6, a]], col, { dir: 3, line: 2.8, sh: [[-10, -a * .1, 1], [e * .5, -a * .15], [e + 6, -b * .1, 1], [e + 6, -40, 1], [-10, -40, 1]] }); }); }
const CUTS = {
  gown(k, o) {
    const pr = cloth(o.print, .8), D2 = '-17,4! 0,18 18,3! 33,7 38,22 34,44 36,66! 39,112! -40,112! -37,66! -36,44 -39,24 -33,8';
    const top = (d, folds) => () => { neckSkin(k); wear(d, o.col, { print: pr, sh: GSH, folds, fw: 3 }); line('-37,67 0,73 36,66', o.trim, 5, { even: 1 }); if (o.collar) for (const s of [-1, 1]) wear([[0, 17, 1], [s * 7, 13], [s * 17, 2, 1], [s * 29, 9], [s * 24, 24], [s * 8, 27]], o.collar, { line: 2.2 }); };
    cel('torso', [-62, -22, 62, 178], top(GOWN, ['-20,72 -28,120 -34,170', '4,72 2,120 8,170', '24,74 34,130'])); cel('sat', [-62, -22, 62, 118], top(D2, []));
    cel('lap', [-104, 86, 58, 168], () => wear(LAP, o.col, { print: pr, sh: LAPSH, folds: LAPF, fw: 2.4 })); kidSleeve(o.col, o.trim, pr); return { sat: 1, lap: 1 };
  },
  pinafore(k, o) {
    const A = o.col, B = o.low;
    cel('torso', [-62, -22, 62, 116], () => { neckSkin(k); wear(TEE, A, { sh: '14,0! 18,36 12,70 18,110! 60,110! 60,0!' }); wear('-24,34! 24,34! 37,72 39,112! -39,112! -37,72', B, { sh: '10,30! 16,114! 60,114! 60,30!' }); for (const s of [-1, 1]) wear([[s * 14, 6, 1], [s * 24, 6, 1], [s * 24, 38, 1], [s * 13, 38, 1]], B, { line: 2.2 }); for (const s of [-1, 1]) wear([[0, 17, 1], [s * 7, 12], [s * 17, 1, 1], [s * 30, 8], [s * 26, 24], [s * 9, 27]], lt(A, .2), { line: 2.2 }); dab(-17, 41, 2.6, 2.6, T.white); });
    cel('skirt', [-66, 92, 68, 192], () => { wear('-38,100! 38,100! 60,178! 24,184 -14,180 -58,181!', B, { sh: '6,98! 16,190! 74,190! 60,98!', folds: ['-22,112 -36,172', '-4,112 -7,173', '16,112 26,173'], fw: 2.4 }); });
    cel('lap', [-104, 86, 58, 168], () => wear(LAP, B, { sh: LAPSH, folds: LAPF, fw: 2.4 })); kidSleeve(A, B); return { skirt: 1, lap: 1 };
  },
  tee(k, o) {
    const pr = cloth(o.print, .8), q = o.legs || 'shorts', low = o.low;
    cel('torso', [-62, -22, 62, 118], () => { neckSkin(k); wear(TEE, o.col, { print: pr, sh: '14,0! 18,36 12,70 18,110! 60,110! 60,0!', folds: ['-26,84 -18,100', '8,88 2,104'], fw: 2.6 }); if (o.neck) line('-17,5 0,15 18,4', o.neck, 5.4, { even: 1 }); if (o.front === 'sun') sun(o.col)(); if (o.front === 'school') schoolTab(); });
    kidSleeve(o.sleeve || o.col, o.trim, o.sleeve ? null : pr);
    if (q === 'skirt') { cel('skirt', [-66, 92, 68, 192], () => wear('-37,98! 37,98! 56,176! 20,181 -14,179 -54,178!', low, { print: cloth(o.lowPrint, .8), sh: '6,96! 16,190! 74,190! 60,96!', folds: ['-20,112 -32,170', '14,112 24,171'], fw: 2.4 })); cel('lap', [-104, 86, 58, 168], () => wear(LAP, low, { print: cloth(o.lowPrint, .8), sh: LAPSH, folds: LAPF, fw: 2.4 })); return { skirt: 1, lap: 1 }; }
    legCloth('thigh', 84, 13.5, low, q === 'shorts' ? .8 : 1.02, q === 'shorts' ? 1.3 : 1.06); if (q === 'trousers') legCloth('shin', 80, 12, low, .98, .98);
    cel('hips', [-44, 92, 44, 156], () => { const D = '-37,98! 37,98! 38,134 26,148! 0,143 -26,148! -38,134'; wear(D, low, { line: 2.6, sh: '12,92! 12,160! 50,160! 50,92!' }); }); return { hips: 1, legs: q === 'trousers' ? 2 : 1 };
  },
  wrapper(k, o) {
    o = { ...o, print: cloth(o.print, 1.1), lowPrint: cloth(o.lowPrint, 1.5) }; const J = o.col, S = o.low;
    cel('torso', [-70, -26, 70, 222], () => { limb('-14,-24! -13,-2 -24,12 0,26 24,12 14,-2 15,-24!', k, '-2,-26! -5,4 0,28! -40,28! -40,-26!'); wear('-20,5! 0,24 21,4! 42,10 54,40 48,100 52,170 56,216! -52,216! -50,170 -44,100 -46,40 -38,11', J, { print: o.print, sh: '-18,0! -26,50 -14,110 -22,222! -80,222! -80,0!', folds: ['0,26 0,120 1,212', '20,150 40,164', '14,110 36,118'] }); for (const s of [-1, 1]) wear([[0, 25, 1], [s * 9, 14], [s * 20, 1, 1], [s * 32, 10], [s * 14, 34, 1]], lt(J, .3), { line: 2.2 }); for (const y of [60, 96, 132, 168]) dab(5, y, 2.6, 2.6, T.white); if (o.tape) { line('-22,8 -26,40 -22,92', T.yellow, 6, { even: 1 }); for (let y = 24; y < 90; y += 8) line([[-27, y], [-22, y]], T.black, 1.2, { even: 1 }); } });
    cel('skirt', [-78, 196, 78, 420], () => wear('-50,206! 54,206! 62,300 70,408! 0,416 -68,410! -58,300', S, { print: o.lowPrint, sh: '-18,200! -28,420! -90,420! -90,200!', folds: ['-20,226 -30,396', '6,226 8,400', '30,226 44,390'], fw: 3.4 }));
    cel('lap', [-200, 170, 80, 350], () => { wear('-50,186! 54,188! 66,236 44,258! -60,264 -92,276 -96,344! -184,342! -194,226 -180,194! -112,184', S, { print: o.lowPrint, sh: '-184,236! -110,240 -30,236 30,216 40,180! 90,180! 90,280! -60,280! -110,360! -200,360!', folds: ['-40,204 -96,214 -160,212', '10,206 -30,232 -84,240', '-140,244 -146,330'], fw: 3.2 }); });
    cel('lapfloor', [-196, 98, 76, 268], () => wear('-50,180! -96,140 -146,106! -176,122! -188,156 -140,216 -60,258 44,260! 66,236 54,188!', S, { print: o.lowPrint, sh: '-170,170! -110,204 -30,226 40,186! 90,186! 90,280! -60,280!', folds: ['-60,196 -110,164 -150,130', '0,216 -70,218 -140,176'], fw: 3 }));
    cel('lapride', [-188, 176, 76, 280], () => wear('-50,186! 54,188! 66,236 44,258! -60,262 -150,272! -180,242 -160,208! -112,190', S, { print: o.lowPrint, sh: '-160,250! -60,240 30,220 40,180! 90,180! 90,290! -160,290!', folds: ['-40,204 -96,214 -150,222', '10,214 -40,238 -110,248'], fw: 3 }));
    return { skirt: 1, lap: 1 };
  },
  shirt(k, o) {
    o = { ...o, print: cloth(o.print, 1.1) }; const J = o.col, Z = o.trim;
    cel('torso', [-74, -26, 74, 222], () => { limb('-15,-24! -14,-2 -25,12 0,28 25,12 15,-2 16,-24!', k, '-2,-26! -5,4 0,30! -42,30! -42,-26!'); wear('-22,6! 0,30 23,5! 46,12 58,42 53,104 55,170 57,216! -54,216! -53,170 -50,104 -52,42 -42,13', J, { print: o.print, sh: '-18,0! -26,50 -14,110 -22,222! -84,222! -84,0!', folds: ['22,130 40,160', '18,170 40,190'] }); line('-22,7 0,31 23,6', Z, 4.6, { even: 1 }); line('0,31 1,92', Z, 4.2, { even: 1 }); for (const y of [46, 62, 78]) dab(0, y, 2.6, 2.6, T.white); });
    cel('skirt', [-74, 196, 74, 322], () => wear('-54,206! 57,206! 63,308! 2,314 -60,308!', J, { print: o.print, sh: '-18,200! -22,320! -90,320! -90,200!', folds: ['-20,226 -24,300', '24,220 28,300'], fw: 3 }));
    cel('lap', [-116, 180, 78, 262], () => wear('-54,186! 57,188! 64,228 44,244! -30,246 -102,238! -110,212 -100,190!', J, { print: o.print, sh: '-116,226! -20,230 30,216 40,186! 90,186! 90,270! -116,270!', folds: ['-20,204 -56,212 -94,212'], fw: 3 }));
    return { skirt: 1, lap: 1, legs: 3 };
  }
};
// ---- the helmet: artlab/r4-roads/folk.js, three-quarter view, resized for these heads. Nobody rides without one -------------
const HELMETS = { red: [T.red, T.white], white: [T.white, T.red], blue: [T.blue, T.yellow], yellow: [T.yellow, T.black], green: [lt(T.green, .2), T.white] };
function helmetCel(col, band) {
  cel('helmet', [-96, -254, 112, 16], () => {
    const D = '-72,-122! -84,-164 -54,-216 4,-240 66,-224 102,-168 100,-88 82,-44! 54,-50! 50,-104 36,-134 -20,-142', o = { dark: col === T.white ? T.grey : undefined }; line('66,-52 38,-8 -14,8', T.black, 6, { even: 1 });
    wear(D, col, { sh: '34,-250! 60,-150 50,-40! 130,-40! 130,-250!', line: 5, ...o }); inside(D, () => paint('-24,-250! 4,-250! 0,-130! -36,-130!', band, { coat: .3 }));
    const v = '-86,-128 -28,-146 46,-138! 62,-166! -14,-182 -84,-162'; paint(v, mix(T.blue, T.black, .72), { coat: .4 }); line(v, T.black, 4, { closed: 1, even: 1 }); stroke('-70,-152 -30,-164 0,-166', mix(T.grey, T.white, .3), 8, { dry: .4 }); stroke('-48,-194 -30,-212 -12,-220', lt(col, .55), 13, { dry: .3 });
  });
}
// ---- casting ------------------------------------------------------------------------
const CASTED = new Map();
/** Works out who somebody is. who: a preset's name, or { preset, skin, hair, wear: { any of cut, col, print, trim, low, lowPrint, legs, shoe, slip, sock }, helmet, facing }. */
function cast(who) {
  const o = typeof who === 'string' ? { preset: who } : { ...who }, base = PRESETS[o.preset || 'beads']; if (!base) throw new Error(`artkit: nobody called "${o.preset}". There are: ${PEOPLE.join(', ')}`);
  const hair = o.hair || base.hair, H = HAIRS[hair]; if (!H) throw new Error(`artkit: no hair "${hair}". There is: ${Object.keys(HAIRS).join(', ')}`); if (o.skin && !skinOf[o.skin]) throw new Error(`artkit: no skin "${o.skin}". There is: ${Object.keys(skinOf).join(', ')}`);
  const wr = { ...(o.wear?.cut && o.wear.cut !== base.wear.cut ? { trim: T.white, low: NAVY } : base.wear), ...o.wear }, k = o.skin ? skinOf[o.skin] : base.skinOwn || skinOf[base.skin], hel = o.helmet && HELMETS[o.helmet] ? o.helmet : 'red', native = H.native, facing = o.facing || native, build = o.build || base.build;
  if ((build === 'child') !== ['gown', 'pinafore', 'tee'].includes(wr.cut)) throw new Error(`artkit: the cut "${wr.cut}" does not fit the build "${build}"`);
  const key = [build, hair, k[0], JSON.stringify(wr), hel, facing].join('|') + ':'; let c = CASTED.get(key); if (c) return c;
  c = { key: 'p' + hash(key).toString(36) + ':', b: BUILD[build], build, k, face: { ...H.face, k }, small: o.small ?? base.small ?? 1, facing, flip: facing === 'left' ? 1 : -1, shoes: wr.shoe }; CASTED.set(key, c);
  // the head was painted for one side and the clothes for one side (children's left, grown-ups' right): each is turned over only if it has to be
  const bodySide = build === 'child' ? 'left' : 'right';
  as(c.key, () => {
    try {
      shadeSide(native === facing ? 1 : -1); H.paint(k, false); as(c.key + 'h.', () => H.paint(k, true)); faceCels(c.face); helmetCel(...HELMETS[hel]);
      shadeSide(bodySide === facing ? 1 : -1); const [A, B] = c.b.arm, big = build !== 'child', sl = wr.cut === 'wrapper' ? wr.col : wr.cut === 'shirt' ? wr.col : null, f = wr.cut === 'shirt';
      if (!big) { armPart('ua', k, A + 2, 9.5, 8); armPart('fa', k, B + 2, 8.5, 6.6); for (const s of ['', 'd']) cel('elbow' + s, [-14, -14, 14, 14], () => { const c = s ? mix(k[0], k[1], .55) : k[0], D = Array.from({ length: 12 }, (_, i) => [8.4 * Math.cos(i * Math.PI / 6), 8.4 * Math.sin(i * Math.PI / 6)]); paint(D, c, { coat: 0 }); line(D, k[2], 3, { closed: 1, even: 1 }); }); } else { armPart('ua', k, A + 4, f ? 17 : 15, f ? 15 : 13, sl); armPart('fa', k, B + 2, f ? 13.5 : 11.5, f ? 11 : 8.5, f ? sl : null); }
      handCels(k); pointCel(k); c.has = CUTS[wr.cut](k, wr); const N = wr.low; legCels(c.has.legs === 3 ? [N, dk(N, .3), T.black, lt(N, .2)] : k, ...c.b.leg, c.b.w); foot('foot', k, wr.shoe ? null : wr.slip || T.red); if (wr.shoe) shoeCel(k, wr.shoe, wr.sock); foot('bare', k);
      if (big) { cel('fan', [-34, -72, 34, 12], () => { line('0,8 0,-14', mix(T.earth, T.black, .3), 6, { even: 1 }); const D = '-4,-10! -26,-26 -30,-48 -16,-66 4,-69 24,-58 30,-40 20,-20 4,-10!', c = mix(T.yellow, T.earth, .3); paint(D, c, { coat: .3 }); inside(D, () => { for (let i = -6; i <= 6; i++) { line([[i * 6 - 40, -72], [i * 6 + 30, 0]], dk(c, .25), 2.4, { even: 1 }); line([[i * 6 + 40, -72], [i * 6 - 30, 0]], T.red, 1.8, { even: 1 }); } }); line(D, T.black, 2.8, { closed: 1 }); }); }
    } finally { shadeSide(1); }
  });
  return c;
}
const shoeCel = (k, col, sock) => cel('foot', [-34, -34, 20, 28], () => { if (sock) wear([[-9, -26, 1], [9, -27, 1], [10, 4, 1], [-10, 4, 1]], sock, { line: 2 }); const D = '11,-5! 14,12 11,21! -25,22! -28,12 -14,4 -9,-4!'; paint(D, col, { coat: .3 }); line(D, INK2, 2, { closed: 1 }); line('-21,9 -11,5', mix(col, T.grey, .5), 2.4); });
// a pointing hand: the index along the edge of the hand, the thumb folded over the other fingers (r3-kit/STYLE.md, rule 13)
const pointCel = (k) => cel('h_point', [-8, -22, 40, 22], () => { const F = '4,-10! 24,-10 34,-7 24,-3.4! 4,-3!'; paint(F, k[0], { coat: 0 }); line(F, k[2], 2.2, { even: 1 }); const D = '-5,-7 6,-9 17,-5 20,1 17,8 7,10 -5,7'; paint(D, k[0], { coat: .4 }); inside(D, () => paint('-8,3! 26,3! 26,20! -8,20!', k[1], { coat: 0 })); line('-5,7 7,10 17,8 20,1 17,-4', k[2], 2.6, { even: 1 }); for (const y of [0, 4]) line([[11, y], [19, y]], k[2], 1.6); line('2,-3 9,1 15,2', k[2], 2.4, { even: 1 }); });

// ---- faces: whole drawings that are swapped, never bent. No mouth here shows teeth, and there is no way to ask for one ------------
const F0 = { mouth: 'calm', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0 };
const FACES = { neutral: { ...F0 }, smile: { ...F0, mouth: 'smile', bN: 2, bF: 1 }, joy: { ...F0, mouth: 'beam', eN: 'happy', eF: 'happy', bN: 3, bF: 3 }, talking: { ...F0, mouth: 'oh', bN: 2, bF: 1 }, surprised: { ...F0, mouth: 'oh', eN: 'wide', eF: 'wide', bN: 7, bF: 6, gx: 0, gy: 0 }, sad: { ...F0, mouth: 'glum', eN: 'half', eF: 'half', bN: 3, bF: 3, brN: 12, brF: -12, gy: .7 }, sleeping: { ...F0, eN: 'shut', eF: 'shut' }, unsure: { ...F0, mouth: 'press', eN: 'half', bN: -1, bF: 6, brF: 4, gx: -1 }, yuck: { ...F0, mouth: 'wince', eN: 'squeeze', eF: 'half', bN: -3, bF: 3, brN: -12, brF: 14 }, puffed: { ...F0, mouth: 'puff', eN: 'half', bN: -1, bF: 7, brN: -6 } };
const MOUTHS = ['calm', 'smile', 'beam', 'oh', 'say', 'wince', 'glum', 'press', 'puff'];
// ---- poses: joints, from the neck. fx,fy and nx,ny: the far and near hand; lx,ly and rx,ry: the ankles; lean, hr: body and head; rot: the whole of them ----
const POSE0 = { x: 0, y: 0, rot: 0, lean: 0, hr: 4, hx: 0, hy: 0, up: 0, gx: -.4, gy: .1, ...F0, hF: 'flat', hN: 'flat', rF: null, rN: null, bend: 1, bendN: -1, kF: 1, kN: 1, aF: 0, aN: 0, sit: 0, ride: 0, lapk: 'lap', base: 0, shoes: 1, hold: '', holdR: 0, go: 0, run: 0, ph: 0 };
const POSES = {
  stand: () => ({}), wave: ({ w, h, L }) => ({ nx: w + L * .52, ny: h - L * .66, hN: 'open', rN: -80, bendN: 1, hr: 7 }), point: ({ w, h, L }) => ({ fx: -w - L * .9, fy: h + L * .02, hF: 'point', rF: -178, gx: -1, lean: -2 }),
  sit: ({ w, h, L, hip, q, leg }) => ({ sit: 1, lx: -hip - leg[0] + 4, ly: q + leg[1] + 4, rx: hip - leg[0] + 8, ry: q + leg[1] + 8, base: q + leg[1] + 30, fx: -w - L * .28, fy: q - 6, nx: w - L * .24, ny: q + 2, bend: 1, bendN: -1 }),
  floor: ({ w, h, L, hip, q, leg }) => ({ sit: 1, lx: -leg[0] * 1.72, ly: q + 18, rx: -leg[0] * 1.55, ry: q + 28, base: q + 42, fx: -w - L * .12, fy: q - 12, nx: w + L * .3, ny: q + 2, aF: 52, aN: 52, lapk: 'lapfloor' }),
  walk: ({ }) => ({ go: 1, ph: .6 }), run: () => ({ run: 1, ph: .5, lean: -8 }), sleep: ({ q }) => ({ rot: 84, ...FACES.sleeping, hr: 0, base: q + 40 }),
  cheer: ({ w, h, L }) => ({ ...FACES.joy, fx: -w - L * .5, fy: h - L * .66, nx: w + L * .5, ny: h - L * .7, hF: 'fist', hN: 'fist', bend: -1, bendN: 1, hr: -4 }), carry: ({ w, h, L }) => ({ fx: -w * .9, fy: h + L * .56, nx: w * .3, ny: h + L * .6, hF: 'up', hN: 'up', rF: 170, rN: 180, bend: 1, bendN: -1 }),
  ride: ({ w, h, L, hip, q, leg }) => ({ ride: 1, sit: 1, lean: -6, lx: -hip - leg[0] * .52, ly: q + leg[1] * .98, rx: hip - leg[0] * .5, ry: q + leg[1] * 1.02, base: q + leg[1] + 30, fx: -w - L * .66, fy: h + L * .42, nx: -w * .1 - L * .5, ny: h + L * .5, hF: 'fist', hN: 'fist', bend: -1, bendN: -1, lapk: 'lapride' })
};
const dims = (c) => { const [w, h] = c.b.sh, [hip, q] = c.b.hip; return { w, h, hip, q, L: c.b.arm[0] + c.b.arm[1], leg: c.b.leg }; };
/** Every number and drawing of a pose. Give the parts of it to a Track to move somebody there. */
function pose(who, name = 'stand', more = {}) { const c = who.b ? who : cast(who); if (!POSES[name]) throw new Error(`artkit: no pose "${name}". There are: ${Object.keys(POSES).join(', ')}`); const d = dims(c), { w, h, hip, q, L, leg } = d, a = leg[0] + leg[1]; return { ...POSE0, fx: -w - 12, fy: h + L * .975, nx: w + 14, ny: h + L * .975, lx: -hip - 4, ly: q + a, rx: hip + 5, ry: q + a, base: c.b.foot, ...POSES[name](d), ...more }; }
// legs and arms of somebody walking (go) or running (run), laid over the pose; ph: how far they have gone
function gait(c, p) {
  const u = Math.max(p.go, p.run); if (!u) return p; const { w, h, q, L, leg } = dims(c), R = p.run >= p.go, a = leg[0] + leg[1], A = a * (R ? .4 : .25), up = a * (R ? .39 : .13), m = (x, y) => x + (y - x) * u, l = (ph) => [Math.cos(ph) * A, q + a - (R ? a * .06 : 0) - Math.max(0, Math.sin(ph)) * up], [a1, b1] = l(p.ph), [c1, d1] = l(p.ph + Math.PI), z = { ...p };
  Object.assign(z, { lx: m(p.lx, a1 - w * .4), ly: m(p.ly, b1), rx: m(p.rx, c1 + w * .4), ry: m(p.ry, d1), up: p.up + Math.abs(Math.sin(p.ph)) * (R ? L * .12 : L * .04) * u });
  if (R) { Object.assign(z, { fx: m(p.fx, -w * 1.4 + Math.cos(p.ph + Math.PI) * L * .46), fy: m(p.fy, h + L * .76 - Math.abs(Math.cos(p.ph)) * L * .2), nx: m(p.nx, w + Math.cos(p.ph) * L * .46), ny: m(p.ny, h + L * .78 - Math.abs(Math.cos(p.ph)) * L * .19) }); if (u > .5) z.bend = -1; if (u > .5) z.hF = z.hN = 'fist'; }
  else { const s = Math.cos(p.ph) * L * .24 * u; z.fx = p.fx - s; z.nx = p.nx + s; z.fy = p.fy - Math.abs(s) * .3; z.ny = p.ny - Math.abs(s) * .3; } return z;
}
function headOn(c, p, L) {
  const K = c.face, hel = p.ride, bit = (z) => { for (const [n, x, y, r, sw, front] of K.bits) if (front === z && !(hel && y < -80)) on(x, y, r + L.a * sw, 1, 1, () => put(n)); };
  bit(0); put(hel ? 'h.chead' : 'chead'); bit(1);
  for (const [n, st0, e, b, br] of [['cF', p.eF, K.F, p.bF, p.brF], ['cN', p.eN, K.N, p.bN, p.brN]]) on(e.X, e.Y, 0, 1, 1, () => {
    const st = L.blink && !/happy|squeeze/.test(st0) ? 'shut' : st0;
    if (!/happy|shut|squeeze/.test(st)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); const q = st === 'wide' ? .86 : 1; on(p.gx * (e.w - K.ir) * .8, (st === 'half' ? 1.2 : .2) + p.gy * 1.9, 0, q, q, () => put('ciris')); g.restore(); }
    put(n + '_' + st); on(0, K.brow[2] - b * .85, br, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
  });
  on(K.mouth[0], K.mouth[1], 0, 1, 1, () => put('m_' + (MOUTHS.includes(L.say || p.mouth) ? L.say || p.mouth : 'calm')));
  if (hel) on(-1, 4, 0, .62, .62, () => put('helmet')); // on the head because of the pose itself: no option takes it off
}
const STILL = { a: 0, blink: 0, breath: 0, say: '' };
/** One frame of somebody, soles on y 0, before any scaling. L: { a: swing of loose plaits, blink, breath, say: the mouth of somebody speaking }. */
function personFrame(who, p, L = STILL) {
  const c = who.b ? who : cast(who), w = c.has, hy = c.b.hip[1], by = L.breath || 0, base = p.base; p = gait(c, p);
  return frame(() => as(c.key, () => on(p.x, p.y - (base - hy) * c.small, p.rot, c.small * c.flip, c.small, () => on(0, -hy - p.up, 0, 1, 1, () => {
    const arm = (far) => {
      const s0 = c.b.sh, sx = far ? -s0[0] : s0[0], r = p.lean * .0174533, X = sx * Math.cos(r) - (s0[1] - hy) * Math.sin(r), Y = hy + sx * Math.sin(r) + (s0[1] - hy) * Math.cos(r) + by, tx = far ? p.fx : p.nx, ty = far ? p.fy : p.ny, q = ik(X, Y, tx, ty, ...c.b.arm, far ? p.bend : p.bendN), d = far ? '' : 'd', hr = (far ? p.rF : p.rN) ?? q.B * DG, k = c.b.hand;
      const sleeve = () => { if (c.build === 'child') on(X, Y - 2, p.lean + (q.A * DG - 90) * .25, far ? -1 : 1, 1, () => put('sleeve')); };
      if (p.reach) on(q.ex, q.ey, 0, 1, 1, () => put('elbow' + d)); // a hand that reaches for the face: a round elbow, and the forearm in front of the sleeve
      on(X, Y, q.A * DG, q.k, 1, () => put('ua' + d)); if (p.reach) sleeve(); on(q.ex, q.ey, q.B * DG, q.k, 1, () => put('fa' + d)); if (far && p.hold) on(tx, ty, p.holdR, 1, 1, () => typeof p.hold === 'string' ? put(p.hold) : place(p.hold)); on(tx, ty, hr, k, Math.abs(hr) > 90 ? -k : k, () => put('h_' + (far ? p.hF : p.hN)));
      if (!p.reach) sleeve();
    }, leg = (near) => {
      const x = (near ? 1 : -1) * c.b.hip[0], q = ik(x, hy, near ? p.rx : p.lx, near ? p.ry : p.ly, ...c.b.leg, near ? p.kN : p.kF);
      on(x, hy, q.A * DG, q.k, 1, () => put('thigh')); on(near ? p.rx : p.lx, near ? p.ry : p.ly, (q.B * DG - 90) * .75 + (near ? p.aN : p.aF), 1, 1, () => put(p.shoes ? 'foot' : 'bare')); on(q.ex, q.ey, q.B * DG, q.k, 1, () => put('shin')); if (w.legs === 2) on(q.ex, q.ey, q.B * DG, q.k, 1, () => put('shinc')); if (w.legs === 1 || w.legs === 2) on(x, hy, q.A * DG, q.k, 1, () => put('thighc'));
    };
    const torso = () => on(0, hy, p.lean, 1, 1, () => on(0, -hy + by, 0, 1, 1, () => put(p.sit && w.sat ? 'sat' : 'torso')));
    if (p.sit) { torso(); leg(0); leg(1); if (w.hips) put('hips'); if (w.lap) put(has(c.key + p.lapk) ? p.lapk : 'lap'); }
    else { leg(0); leg(1); if (w.hips) on(0, hy, p.lean * .3, 1, 1, () => on(0, -hy, 0, 1, 1, () => put('hips'))); if (w.skirt) on(0, hy, p.lean * .3, 1, 1, () => on(0, -hy, 0, 1, 1, () => put('skirt'))); torso(); }
    if (p.reach !== 'near') arm(0); on(0, hy, p.lean, 1, 1, () => on(p.hx, -hy - 4 + by + p.hy, p.hr - p.lean * .5, c.face.hs, c.face.hs, () => headOn(c, p, L))); if (p.reach === 'near') arm(0); arm(1);
  }))));
}
/** person('beads', { pose: 'wave', face: 'smile', joints: { hr: 10 }, height: 200 }): an <svg> string. Everything cast() takes may go in o as well. */
function person(who, o = {}) {
  const spec = typeof who === 'string' ? { preset: who, ...o } : { ...who, ...o }, c = cast(spec); if (o.face && !FACES[o.face]) throw new Error(`artkit: no face "${o.face}". There are: ${Object.keys(FACES).join(', ')}`);
  const p = pose(c, o.pose || 'stand', { ...(o.face ? FACES[o.face] : {}), ...o.joints }); if (o.rider) p.ride = 1; if (c.shoes === undefined && o.barefoot) p.shoes = 0; const f = personFrame(c, p), s = { ...o }; if (o.crop === 'head') { const m = c.small, big = c.build !== 'child', e = big ? 88 : 74, y = -(p.base + (big ? 138 : 128)) * m; s.view = [-e * m, y - (p.ride ? 30 : 12), 2 * e * m, 2 * e * 1.26 * m + (p.ride ? 18 : 0)].map(Math.round); } return svg(f, s);
}
export { side, HAIR, HLIT, GOLD, PINK, LILAC, PURPLE, row, nap, puff, bob, tail, ear, skull, eye, lips, nose, checkCloth, GOWN, GSH, TEE, NECK_D, neckSkin, armPart, handCels, legCels, foot, FLIPSH, KIDS, HEADS, ik, DG, faceCels, skinOf, HAIRS, BUILD, ADIRE, ringPrint, OWN, cloth, sun, schoolTab, JEAN, NAVY, ORANGE, GREEN, SKY, CREAM, PRESETS, PEOPLE, LAP, LAPSH, LAPF, kidSleeve, legCloth, CUTS, HELMETS, helmetCel, CASTED, cast, shoeCel, pointCel, F0, FACES, MOUTHS, POSE0, POSES, dims, pose, gait, headOn, STILL, personFrame, person };

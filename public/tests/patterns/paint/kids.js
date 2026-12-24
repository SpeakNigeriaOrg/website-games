// Copied from window/paint/kids.js (first made in artlab/r3-animated; its STYLE.md holds the rules).
// Six designs for the child. Each has its own skull, eyes, nose, lips, hair and clothes, on the one rig: the same
// eight mouths and six lids, so every act in acts.js plays with any of them. Pick with ?child=1 to 6 (0: the first design).
// What makes a face read as five and not twenty-five: a tall round forehead with a high clean hairline, features low in
// the head, almost no bridge to the nose, full cheeks over a small chin, dark irises that nearly fill the eye.
'use strict';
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
  tee(k, col, low, print, more) { cel('cbody', [-62, -22, 62, 178], () => { neckSkin(k); wear('-38,100! 38,100! 44,176! -44,176!', low, { sh: '4,98! 10,180! 60,180! 60,98!' }); wear(TEE, col, { print, sh: '14,0! 18,36 12,70 18,110! 60,110! 60,0!', folds: ['-26,84 -18,100', '8,88 2,104'], fw: 2.6 }); more && more(); }); }
};

// ---- the six ------------------------------------------------------------------------
const KIDS = [
  null, {
    name: 'Straight-back rows', age: 6, kind: 'girl',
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
      const G0 = mix(T.blue, T.black, .12), pr = b => { let r = 0; for (let y = b[1] - 4; y < b[3] + 26; y += 23, r++) for (let x = b[0] - 6 + (r % 2) * 14; x < b[2] + 28; x += 28) { dab(x, y, 10.5, 8, T.black, 24); dab(x - 1, y - 1, 8, 5.8, T.yellow, 24); dab(x + 1, y, 3.4, 2.6, T.black); for (let i = 0; i < 4; i++) dab(x + 10 + i * 3.1, y + 9 - i * 4.4, 1.5, 1.5, T.white); } };
      WEAR.gown(k, G0, pr, T.white); WEAR.sleeve(G0, T.white, { print: pr });
    }
  }, {
    name: 'Three puffs', age: 4, kind: 'girl',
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
      const pr = checkCloth(T.red, null, 11); WEAR.gown(k, T.white, pr, T.red, T.white); WEAR.sleeve(T.white, T.red, { print: pr });
    }
  }, {
    name: 'Top bunch and beads', age: 5, kind: 'girl',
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
      WEAR.tee(k, LILAC, PURPLE, null, () => { wear('-24,34! 24,34! 37,72 39,112! -39,112! -37,72', PURPLE, { sh: '10,30! 16,114! 60,114! 60,30!' }); for (const s of [-1, 1]) wear([[s * 14, 6, 1], [s * 24, 6, 1], [s * 24, 38, 1], [s * 13, 38, 1]], PURPLE, { line: 2.2 }); for (const s of [-1, 1]) wear([[0, 17, 1], [s * 7, 12], [s * 17, 1, 1], [s * 30, 8], [s * 26, 24], [s * 9, 27]], lt(LILAC, .2), { line: 2.2 }); dab(-17, 41, 2.6, 2.6, T.white); });
      WEAR.sleeve(LILAC, PURPLE);
    }
  }, {
    name: 'Rows into two bunches', age: 7, kind: 'girl',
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
      const G = lt(T.green, .28); WEAR.tee(k, G, mix(T.blue, T.grey, .35), null, () => { line('-17,5 0,15 18,4', dk(G, .35), 4, { even: 1 }); paint('-15,42! 13,41! 14,66! -14,67!', T.white, { coat: .3 }); dab(-1, 54, 8, 7, T.yellow); for (let i = 0; i < 8; i++) line([[-1 + Math.cos(i * .785) * 9, 54 + Math.sin(i * .785) * 8], [-1 + Math.cos(i * .785) * 12, 54 + Math.sin(i * .785) * 11]], T.red, 2, { even: 1 }); }); WEAR.sleeve(G, dk(G, .3));
    }
  }, {
    name: 'Short natural hair', age: 5, kind: 'girl',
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
      const O = mix(T.yellow, T.red, .36); WEAR.tee(k, O, lt(T.green, .5), null, () => line('-17,5 0,15 18,4', T.blue, 5.4, { even: 1 })); WEAR.sleeve(T.white, T.blue);
    }
  }, {
    name: 'Low cut', age: 6, kind: 'boy',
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
      const pr = checkCloth(T.blue, null, 9), N = dk(T.blue, .5); WEAR.tee(k, T.white, N, pr, () => { for (const s of [-1, 1]) wear([[0, 18, 1], [s * 8, 10], [s * 17, 1, 1], [s * 25, 12, 1], [s * 11, 27, 1]], lt(T.blue, .72), { line: 2.2 }); line('0,24 1,60 0,104', dk(T.blue, .3), 1.6, { even: 1 }); paint('-6,20! 7,19! 5,28! 9,44! 0,40! -7,46! -4,28!', N, { coat: 0 }); }); WEAR.sleeve(T.white, null, { print: pr });
    }
  }, { // made for patterns/, not in window/paint: an older man, to be spoken to politely
    name: 'Grandfather', age: 70, kind: 'man', grey: '#d9d4c8',
    look: 'Long face, small tired eyes, a white beard, a cap pushed over to one side.',
    k: ['#6b432d', '#452a1d', '#20120d', '#94634a'], hs: .94, F: { X: -24, Y: -58, w: 7.2, h: 4, up: -.4, fold: 1 }, N: { X: 9, Y: -58, w: 8.6, h: 4.2, up: -.4, fold: 1 }, ir: 3.8, brow: ['-11,1.4 -2,-2 11,1', 4.6, -11], mouth: [-9, -17], m: { w: 11.5, up: 2.6, lo: 4, bow: .2, tint: .1, tint2: .16 }, bits: [],
    paint(k) {
      cel('chead', [-58, -146, 70, 26], () => {
        const W = '#d9d4c8', S = mix(W, T.grey, .35);
        skull(k, '-31,-96 -40,-78 -41,-62 -38,-50 -41,-38 -38,-18 -28,2 -10,11 8,9 25,-3 36,-20 41,-48 43,-74 32,-98 0,-108', '31,-100! 34,-80 28,-62 32,-42 24,-22 8,-4 0,14! 70,14! 70,-100!', '-37,-86 -40,-76 -41,-62 -38,-50 -41,-38 -38,-18 -28,2', '-22,-82 -8,-85 8,-82');
        const B = '-38,-30! -34,-18 -22,-22 -10,-25 4,-24 18,-22 30,-30 39,-44! 40,-22 30,2 12,18 -8,21 -26,10 -36,-8'; paint(B, W, { coat: 0 }); inside(B, () => { for (let i = 0; i < 46; i++) { const x = rr(-36, 36), y = rr(-26, 14); line([[x, y], [x - x * .05, y + rr(5, 9)]], i % 3 ? S : T.white, 1.3, { even: 1 }); } });
        line('-38,-30 -36,-8 -26,10 -8,21 12,18 30,2 40,-22 39,-44', k[2], 2.4, { t0: .5, t1: .5 }); dab(-9, -16, 13, 6.4, mix(k[0], k[1], .25));
        nose(k, -12, -33, 9.4, 12, .2); for (const d of ['-24,-79 -8,-82 8,-79', '-18,-86 -4,-88 8,-86', '-37,-52 -34,-49 -35,-46', '21,-54 25,-50 24,-45', '-26,-34 -29,-28', '4,-34 9,-27']) line(d, mix(k[1], k[2], .4), 1.6);
        paint('32,-84! 42,-82 44,-60 38,-46! 33,-60!', W, { coat: 0 }); inside('32,-84! 42,-82 44,-60 38,-46! 33,-60!', () => nap([30, -84, 46, -46], 24, S)); ear(k, 41, -48, 1.12);
        const c = dk(T.red, .3), C = '-38,-88! -36,-108 -26,-126 -4,-133 24,-131 48,-122 58,-106 54,-92 45,-84! 20,-93 -8,-96'; wear(C, c, { sh: '18,-140! 26,-112 20,-90! 70,-80! 70,-140!', folds: ['0,-130 14,-116 34,-104', '-18,-124 -4,-112'], line: 3 }); line('-37,-94 -8,-102 20,-99 47,-90', GOLD, 3.4, { even: 1 });
      });
      const A = mix(T.blue, T.white, .3), Y = lt(T.yellow, .3);
      cel('cbody', [-62, -22, 62, 178], () => { neckSkin(k); wear('-17,4! 0,18 18,3! 36,8 50,26 54,70 60,176! -60,176! -56,70 -52,26 -36,8', A, { sh: '16,0! 26,50 20,110 24,180! 80,180! 80,0!', folds: ['-34,34 -40,100 -42,170', '-18,96 -22,172', '30,40 38,104 40,170', '14,104 16,172'], fw: 3 });
        paint('-20,8! 0,21 20,7! 17,60! 0,78! -16,60!', dk(A, .3), { coat: .4 }); line('-20,8 -16,60! 0,78! 17,60! 20,7', Y, 3.4, { even: 1 }); for (const y of [32, 44, 56]) line([[-9, y], [0, y + 6], [9, y]], Y, 2.4, { even: 1 }); });
      cel('csleeve', [-20, -14, 26, 34], () => { wear('-17,-4 0,-11 18,-2 24,16 18,29 -8,30 -18,14', A, { line: 3 }); line('-14,26 4,30 20,26', Y, 2.6, { even: 1 }); });
    }
  }
];
function kidCels(n) { const K = KIDS[n], k = K.k; K.paint(k); eye('cF', k, K.F, K.ir); eye('cN', k, K.N, K.ir); cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, K.ir, K.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, K.ir * .56, K.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 }); cel('cbrow', [-16, -8, 16, 8], () => stroke(K.brow[0], K.grey ?? k[2], K.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 }); lips(k, K.m); }
function kidHead(p, L) { // called with the origin at the neck joint
  const K = KIDS[CHILD], bit = z => { for (const [n, x, y, r, sw, front] of K.bits) if (front === z) on(x, y, r + L.plait.a * sw, 1, 1, () => put(n)); };
  bit(0); put('chead'); bit(1);
  for (const [n, st0, e, b, br] of [['cF', p.eF, K.F, p.bF, p.brF], ['cN', p.eN, K.N, p.bN, p.brN]]) on(e.X, e.Y, 0, 1, 1, () => {
    const st = L.cblink && !/happy|squeeze/.test(st0) ? 'shut' : st0;
    if (!/happy|shut|squeeze/.test(st)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); const q = st === 'wide' ? .86 : 1; on(p.gx * (e.w - K.ir) * .8, (st === 'half' ? 1.2 : .2) + p.gy * 1.9, 0, q, q, () => put('ciris')); g.restore(); }
    put(n + '_' + st); on(0, K.brow[2] - b * .85, br, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
  });
  on(K.mouth[0], K.mouth[1], 0, 1, 1, () => put('m_' + p.mouth));
}

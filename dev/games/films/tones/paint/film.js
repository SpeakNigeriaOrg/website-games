// What this film adds: the parcel, the thought, the cards, the painted wall with its board of three lines, the closing sign, the player's buttons.
'use strict';
const BOARD = mix(T.blue, T.black, .52), CHALK = lt(T.white, .2), LEVEL = { high: 236, mid: 287, low: 338 }; // where the three lines are painted
function filmCels() {
  cel('parcel', [-34, -34, 34, 30], () => { const c = lt(T.red, .06); wear('-27,-14! 27,-15! 28,24! -28,25!', c, { line: 3, sh: '8,-20! 9,30! 40,30! 40,-20!', dark: dk(c, .25), print: (q) => { let r = 0; for (let y = q[1] + 5; y < q[3]; y += 10, r++) for (let x = q[0] + 4 + (r % 2) * 6; x < q[2]; x += 12) dab(x, y, 2.5, 2.4, T.yellow); } }); R(-4, -15, 9, 40, T.yellow, { coat: .2 }); line(rect(-4, -15, 9, 40), INKP, 1.6, { closed: 1, even: 1 }); for (const s of [-1, 1]) wear([[0, -14, 1], [s * 8, -28], [s * 20, -28], [s * 17, -15], [0, -13, 1]], T.yellow, { line: 2.2 }); });
  cel('think', [-50, -46, 50, 58], () => { const D = '-40,4 -44,-14 -28,-30 -8,-36 14,-35 34,-26 43,-8 38,12 20,24 -4,27 -26,22'; paint(D, lt(T.white, .3), { coat: .2 }); line(D, INKP, 3, { closed: 1, t0: .8, t1: .8 }); for (const [x, y, r] of [[-20, 36, 6], [-28, 49, 3.6]]) { paint(ell(r, 1, 10, x, y), lt(T.white, .3), { coat: 0 }); line(ell(r, 1, 10, x, y), INKP, 2.4, { closed: 1, t0: .8, t1: .8 }); } });
  const edge = '0,2! 140,0! 141,153! 1,154!';
  cel('card', [-8, -8, 150, 164], () => { paint('5,8! 146,6! 147,160! 6,161!', INKP, { coat: 0 }); paint(edge, lt(T.white, .2), { coat: .3 }); paint('9,10! 131,9! 132,144! 10,145!', mix(T.yellow, T.white, .55), { coat: .7, dir: 4 }); paint('9,122! 132,120! 132,144! 10,145!', mix(T.earth, T.white, .3), { coat: .5, dir: 2 }); line(edge, INKP, 3, { closed: 1, t0: .8, t1: .8 }); });
  cel('cardback', [-8, -8, 150, 164], () => { paint('5,8! 146,6! 147,160! 6,161!', INKP, { coat: 0 }); const c = mix(T.blue, T.black, .25); paint(edge, c, { coat: .5 }); inside(edge, () => { let r = 0; for (let y = 14; y < 160; y += 25, r++) for (let x = 14 + (r % 2) * 14; x < 150; x += 28) { line(ell(9, 1, 10, x, y), lt(c, .7), 2.4, { closed: 1, even: 1 }); dab(x, y, 3, 3, lt(c, .7)); } }); line(edge, INKP, 3, { closed: 1, t0: .8, t1: .8 }); });
  cel('sign', [-4, -4, 336, 92], () => { const D = '0,3! 328,0! 330,82! 2,84!'; paint('5,8! 333,6! 335,88! 7,90!', INKP, { coat: 0 }); paint(D, mix(T.yellow, T.white, .16), { coat: .6, dir: 3 }); line('7,10! 322,7! 323,75! 8,77!', T.red, 2.6, { closed: 1, even: 1 }); line(D, INKP, 3.4, { closed: 1, t0: .8, t1: .8 }); });
}
const threeLines = (x0, x1, ys, w) => { for (const y of ys) line([[x0, y], [(x0 + x1) / 2, y + .8], [x1, y - .4]], CHALK, w, { even: 1 }); };
const band = (y) => { const L = Math.floor((X0 - 10) / 24) * 24; for (let x = L, i = 0; x < X1 + 10; x += 24, i++) { paint([[x, y, 1], [x + 24, y, 1], [x + 12, y + 13, 1]], [T.red, T.yellow, T.green, T.blue][i & 3], { coat: .2 }); } rule(y, INKC, 3); };
PLACE.wall = { paint() {
  bandR(Y0 - 10, 430, BUTTER, { dir: 86, bw: 16, coat: .6 }); bandR(Y0 - 10, Math.max(Y0 + 6, -20), T.white, { dir: 2, coat: .3 }); band(Math.max(Y0 + 6, -20));
  bandR(366, 430, mix(T.earth, T.white, .3), { dir: 2, coat: .5 }); rule(366, INKC, 2.6);
  paint('14,202! 353,200! 354,374! 15,376!', INKP, { coat: 0 }); const D = '8,196! 347,194! 348,368! 9,370!'; paint(D, mix(T.earth, T.yellow, .3), { coat: .5, dir: 2 }); line(D, INKC, 3, { closed: 1, t0: .8, t1: .8 }); R(16, 203, 324, 158, BOARD, { coat: .4, dir: 3 }); line(rect(16, 203, 324, 158), INKC, 2.2, { closed: 1, even: 1 }); threeLines(26, 330, Object.values(LEVEL), 2.6);
} };
// four small boards, one to a word
const CELL = [[4, 4], [184, 4], [4, 194], [184, 194]]; // two pairs, one under the other
PLACE.four = { paint() {
  bandR(Y0 - 10, 430, mix(MINT, T.white, .25), { dir: 86, bw: 16, coat: .6 }); bandR(Y0 - 10, Math.max(Y0 + 6, -20), T.white, { dir: 2, coat: .3 }); band(Math.max(Y0 + 6, -20));
  for (const [x, y] of CELL) { paint(rect(x + 5, y + 6, 172, 180, .6), INKP, { coat: 0 }); const D = rect(x, y, 172, 180, .8); paint(D, lt(T.white, .2), { coat: .3 }); line(D, INKC, 2.8, { closed: 1, t0: .8, t1: .8 }); R(x + 8, y + 112, 156, 60, BOARD, { coat: .3, dir: 3 }); line(rect(x + 8, y + 112, 156, 60), INKC, 1.8, { closed: 1, even: 1 }); threeLines(x + 14, x + 158, [124, 142, 160].map((q) => y + q), 1.5); }
} };
// two boards, one under the other: a film with one pair of words (pair.js)
const ROWS = [4, 194];
PLACE.two = { paint() {
  bandR(Y0 - 10, 430, mix(MINT, T.white, .25), { dir: 86, bw: 16, coat: .6 }); bandR(Y0 - 10, Math.max(Y0 + 6, -20), T.white, { dir: 2, coat: .3 }); band(Math.max(Y0 + 6, -20));
  for (const y of ROWS) { paint(rect(9, y + 6, 352, 180, .6), INKP, { coat: 0 }); const D = rect(4, y, 352, 180, .8); paint(D, lt(T.white, .2), { coat: .3 }); line(D, INKC, 2.8, { closed: 1, t0: .8, t1: .8 }); R(166, y + 98, 178, 72, BOARD, { coat: .3, dir: 3 }); line(rect(166, y + 98, 178, 72), INKC, 1.8, { closed: 1, even: 1 }); threeLines(174, 336, [114, 135, 156].map((q) => y + q), 1.7); }
} };
function playerPictures(dpr) {
  const out = {}, pic = (name, size, fn) => { const c = document.createElement('canvas'), k = size * dpr / 100; c.width = c.height = Math.ceil(size * dpr); const keep = g; use(c.getContext('2d')); g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); reseed(hash(name)); fn(); g = keep; out[name] = `url(${c.toDataURL()})`; };
  const disc = (c) => { paint(ell(43, 1, 14, 2, 3), INKP, { coat: 0 }); paint(ell(42, 1, 14), c, { dir: 20, bw: 8 }); line(ell(42, 1, 14), INKP, 4, { closed: 1, t0: .8, t1: .7 }); }, tri = '-13,-23! 26,0! -13,23!', both = (d) => { paint(d, T.white, { coat: .2 }); line(d, INKP, 3.8, { closed: 1, even: 1 }); };
  pic('go', 170, () => { disc(T.yellow); both(tri); }); pic('play', 64, () => { disc(T.yellow); both(tri); }); pic('pause', 64, () => { disc(T.yellow); both('-19,-20! -5,-20! -5,20! -19,20!'); both('6,-20! 20,-20! 20,20! 6,20!'); });
  pic('again', 64, () => { disc(T.white); const a = Array.from({ length: 12 }, (_, i) => [Math.cos(-.7 + i * .46) * 21, Math.sin(-.7 + i * .46) * 21]); line(a, INKP, 10, { even: 1 }); line(a, lt(T.blue, .1), 5, { even: 1 }); const h = '4,-20! 28,-24! 21,1!'; paint(h, INKP, { coat: 0 }); });
  return out;
}

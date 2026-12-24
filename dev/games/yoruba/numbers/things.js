// The table, the eggs, the bowl and the turkeys. Units are the layout's own; the scene is a box 360 wide and 335 high.
'use strict';
// two figures the painter's alphabet in ../brother-sister/hand.js does not have yet
HG[5] = [9.6, '8,-15! 2.2,-14.8! 1.6,-8.6! 5,-9.8 8.4,-6 6.6,-.8 3.4,.1 .8,-1.8']; HG[6] = [10, '7.4,-14.6 3.4,-11 1.2,-5 2.4,-.8 5,.1 8.2,-2.6 7.6,-7 4.8,-8.6 1.6,-5.4'];
const TABLE = 84, FEET = 300;
const CRATE = [[40, 25], [86, 25], [132, 25], [40, 59], [86, 59], [132, 59]];
const BOWL = [[242, 56], [276, 59], [310, 56], [230, 32], [269, 29], [308, 32]]; // where the first, second ... sixth egg lands: front row, then behind it
const BIRDS = [[92, 1], [268, -1]];
const sprite = (w, h, ox, oy, fn, n = 5) => { const was = g, c = cvs(w, h, SC); g.translate(ox, oy); reseed(n); fn(); rough(c, SC, .8); use(was); return { c, ox, oy }; };
const put = (s, x, y) => g.drawImage(s.c, x - s.ox, y - s.oy, s.c.width / SC, s.c.height / SC);

const egg = (i) => sprite(44, 50, 22, 25, () => {
  const c = [mix(T.earth, T.white, .5), mix(T.earth, T.white, .62), mix(T.earth, T.yellow, .3)][i % 3], c2 = i % 3 === 2 ? mix(c, T.white, .45) : c, D = '0,-19 9,-12 14,2 9,14 0,17 -9,14 -14,2 -9,-12';
  paint(D, c2, { coat: .5, bw: 3 }); inside(D, () => paint('6,-20! 24,-20! 24,24! -4,24! 7,12 10,0', dk(c2, .16), { coat: 0 })); line('-7,-6 -5,-11 -2,-14', T.white, 2.6); line(D, T.black, 1.8, { closed: 1, t0: .8, t1: .8 });
}, 40 + i);
const crateBack = () => { const c = mix(T.grey, T.earth, .35); paint(rect(14, 26, 145, 56, 1), c, { coat: .6, dir: 2, bw: 5 }); for (const [x, y] of CRATE) dab(x, y + 9, 18, 10, dk(c, .35)); line(rect(14, 26, 145, 56, 1), T.black, 2, { closed: 1, even: 1 }); };
const crateLip = (y) => { const c = mix(T.grey, T.earth, .35), D = [[13, y + 7, 1], [28, y + 11], [40, y + 14], [52, y + 11], [63, y + 5, 1], [74, y + 11], [86, y + 14], [98, y + 11], [109, y + 5, 1], [120, y + 11], [132, y + 14], [146, y + 11], [160, y + 7, 1], [160, y + 24, 1], [13, y + 24, 1]]; paint(D, lt(c, .15), { coat: .5, dir: 2, bw: 4 }); line(D, T.black, 1.8, { closed: 1, t0: .8, t1: .8 }); };
const bowlBack = () => { paint('204,62 236,54 275,52 314,54 346,62 314,71 275,73 236,71', dk(T.white, .28), { coat: .4 }); line('204,62 236,54 275,52 314,54 346,62', T.blue, 3, { even: 1 }); };
const bowlFront = () => { const D = '204,62! 240,71 275,73 310,71 346,62! 334,82 312,94! 238,94! 216,82'; paint(D, T.white, { coat: .6, dir: 4, bw: 5 }); inside(D, () => { paint('318,60! 350,60! 340,98! 300,98! 314,84', dk(T.white, .16), { coat: 0 }); for (const x of [238, 262, 287, 311]) { dab(x, 83, 4.6, 4.6, T.red); dab(x, 83, 1.8, 1.8, T.yellow); } }); line(D, T.black, 2, { closed: 1, t0: .8, t1: .8 }); line('204,62 240,71 275,73 310,71 346,62', T.blue, 3.2, { even: 1 }); };

function tableFront(floor) {
  paint(rect(24, 90, 9, floor - 66, .6), dk(T.earth, .35), { coat: .3 }); paint(rect(327, 90, 9, floor - 66, .6), dk(T.earth, .35), { coat: .3 });
  const C = [[10, TABLE + 8, 1], [350, TABLE + 8, 1], [352, 138, 1], [310, 143], [262, 137], [214, 143], [166, 137], [118, 143], [66, 137], [8, 141, 1]]; paint(C, T.blue, { dir: 88, bw: 6 });
  inside(C, () => { for (let x = 28; x < 350; x += 34) for (const [y, o] of [[106, 0], [126, 17]]) { line([[x + o - 9, y], [x + o, y - 8, 1], [x + o + 9, y], [x + o, y + 8, 1]], T.white, 2, { closed: 1, even: 1 }); dab(x + o, y, 2.4, 2.4, T.white); } });
  line(C, T.black, 2, { closed: 1, t0: .8, t1: .8 }); const B = rect(4, TABLE, 352, 9, .6); paint(B, T.earth, { dir: 1, coat: .6 }); line(B, T.black, 2, { closed: 1, even: 1 });
}
// a turkey in two pieces, so that it can lift its head: neck joint at 30,-76, feet at 0,0
const PLUM = [[mix(T.black, T.blue, .16), T.earth, T.white], [mix(T.white, T.grey, .35), T.black, T.grey]];
const turkey = (i) => { const [c, band, tip] = PLUM[i]; return { body: sprite(170, 150, 92, 138, () => {
  for (const [x, k] of [[-6, 0], [12, 1]]) { const l = dk(mix(T.red, T.earth, .5), k ? 0 : .25); line([[x, -34], [x + 2, -16], [x, -2]], l, 5, { even: 1 }); for (const q of [-9, 3, 13]) line([[x, -3], [x + q, 1]], l, 3.4, { t0: .9 }); }
  const px = -14, py = -58, A = (a, r) => [px + Math.cos(a) * r, py + Math.sin(a) * r], n = 9, a0 = 2.5, a1 = 5.05; // the fan, feather by feather
  for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / (n - 1), w = .17, F = [[...A(a, 8), 1], A(a - w * .8, 44), A(a - w, 62), A(a, 71), A(a + w, 62), A(a + w * .8, 44)]; paint(F, k % 2 ? lt(c, .06) : c, { coat: .5, dir: a * 57.3, bw: 3 }); inside(F, () => { stroke([A(a - .3, 56), A(a, 58), A(a + .3, 56)], band, 5, { dry: 0 }); stroke([A(a - .3, 67), A(a, 69), A(a + .3, 67)], tip, 8, { dry: 0 }); }); line(F, i ? T.black : dk(c, .5), 1.6, { closed: 1, t0: .8, t1: .8 }); }
  const B = '-46,-52 -28,-78 4,-88 32,-84 44,-64 36,-40 12,-26 -18,-28 -38,-38'; paint(B, c, { dir: 20, bw: 6 }); line(B, T.black, 2, { closed: 1, t0: .8, t1: .8 });
  const W = '-52,-46 -34,-66 -6,-70 14,-62 12,-46 -8,-38 -32,-38'; paint(W, i ? T.grey : lt(c, .14), { dir: 10, bw: 4 }); for (const [x, y] of [[-34, -44], [-20, -42], [-6, -42]]) line([[x, y], [x + 14, y - 8], [x + 20, y - 18]], i ? T.black : T.grey, 1.8); line(W, T.black, 1.8, { closed: 1, t0: .8, t1: .8 });
}, 60 + i), head: sprite(80, 90, 30, 66, () => { // origin at the neck joint
  const N = '-12,8! -8,-14 2,-30 6,-42! 18,-40! 16,-24 14,-4 10,14!'; paint(N, c, { dir: 80, bw: 4 }); paint('0,-22! 3,-32 6,-44! 19,-42! 17,-24! 8,-20', mix(T.red, T.white, .12), { coat: .3 }); line(N, T.black, 2, { t0: .8, t1: .8 });
  const sk = mix(T.blue, T.white, .45), H = '4,-46 8,-55 18,-56 25,-49 23,-41 13,-37 6,-40'; paint(H, sk, { coat: .4 }); line(H, T.black, 1.8, { closed: 1, t0: .8, t1: .8 }); paint('23,-51! 37,-45! 24,-42!', T.yellow, { coat: 0 }); line('23,-51! 37,-45! 24,-42!', T.black, 1.6, { closed: 1 });
  line('24,-52 31,-47 32,-38 30,-33', T.red, 4.6, { t0: .8, t1: .9 }); paint('17,-39 23,-36 22,-22 17,-17 13,-26', T.red, { coat: .3 }); line('17,-39 23,-36 22,-22 17,-17 13,-26', T.black, 1.5, { closed: 1 }); dab(16, -49, 2.6, 2.6, T.white); dab(16.5, -49, 1.5, 1.6, T.black);
}, 70 + i) }; };

// everything that never moves: the wall, the floor, the painted question, the table
function backdrop(L) {
  const { W, H, sx, sy } = L, bg = cvs(W, H, SC), fl = mix(T.red, T.earth, .45); reseed(12); paint(rect(0, 0, W, H), WALL, { dir: 86, bw: 20, coat: 1.4 });
  const y = sy + L.floor; paint(rect(-4, y, W + 8, H - y + 8), fl, { dir: 1, bw: 8, coat: 1.4 }); line([[0, y], [W / 2, y + 1], [W, y]], T.black, 1.8, { even: 1 });
  handText('How do you count', L.tx, 32, 1.52, T.black, 2.5); handText('in Yorùbá?', L.tx, 65, 1.52, T.black, 2.5);
  at(sx, sy, 1, 0, () => { tableFront(L.floor); crateBack(); bowlBack(); for (const [x] of BIRDS) paint([[x - 50, FEET, 1], [x, FEET - 5], [x + 46, FEET, 1], [x, FEET + 6]], mix(T.red, T.black, .55), { coat: 0 }); });
  rough(bg, SC, 1); return bg;
}

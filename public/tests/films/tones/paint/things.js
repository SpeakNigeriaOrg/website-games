// From story/paint, cut down to what this film uses.
// Everything that is picked up, kicked, eaten from or pressed, and the few marks drawn in ink. Origin: the middle of the thing, or its foot.
'use strict';
const ell = (r, k = .86, n = 16, x = 0, y = 0) => { const h = rnd() * 6.283; return Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283 + h) * r, y + Math.sin(i / n * 6.283 + h) * r * k]); }; // every ring starts somewhere else
function thingCels() {
  cel('ball', [-24, -24, 24, 24], () => { const D = ell(20, 1, 14); paint(D, T.white, { coat: .5 }); inside(D, () => { paint('-26,-8! 0,-14 26,-4! 26,6! 0,-2 -26,4!', T.red, { coat: .4 }); paint('-20,14! 0,8 22,16! 22,30! -22,30!', T.blue, { coat: .4 }); }); line(D, INKP, 3, { closed: 1, t0: .8, t1: .8 }); });
  cel('gleam', [-20, -20, 20, 20], () => { for (const [a, r] of [[0, 15], [90, 15], [45, 9], [135, 9]]) at(0, 0, 1, a, () => line([[-r, 0], [0, .4], [r, 0]], INKP, 3.2, { t0: .1, t1: .1 })); }, { relief: 0 });
  cel('cup', [-34, -44, 40, 34], () => { paint(ell(26, .2, 12, 3, 25), dk(T.earth, .6), { coat: 0 }); line('22,-22 38,-18 36,4 20,8', INKP, 9, { even: 1 }); line('22,-22 38,-18 36,4 20,8', lt(T.green, .3), 4.4, { even: 1 }); wear('-26,-32! 26,-32! 21,25! 0,28 -21,25!', lt(T.green, .3), { sh: '6,-40! 8,34! 40,34! 40,-40!', line: 3.2 }); paint(ell(26, .24, 14, 0, -32), mix(T.blue, T.white, .6), { coat: .3 }); line(ell(26, .24, 14, 0, -32), INKP, 2.8, { closed: 1, even: 1 }); });
  cel('whoosh', [-70, -30, 70, 30], () => { for (const [y, a, b] of [[-20, -40, 40], [0, -62, 50], [18, -30, 62]]) line([[a, y], [(a + b) / 2, y - 1.4], [b, y]], T.white, 4, { t0: .05, t1: .05 }); }, { relief: 0 });
}

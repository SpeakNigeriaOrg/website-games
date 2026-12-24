// What the yard is made of, painted with the art kit's brush. A thing is painted once, into a small canvas, the first time it is shown.
// Units are the world's. Rollers have their middle at 0,0; whatever stands has its feet at y 0. Animals look left, as in the kit.
import { T, as, at, cel, celCanvas, dab, dk, ell, inside, leaf, line, lt, mix, paint, part, reseed, rr, rnd, stroke, tuft, use, g as pen } from '../artkit/core.js';

const INK = '#1b1210', BARK = mix(T.earth, T.black, .34), FLESH = lt(T.white, .3), CLAY = mix(T.earth, T.red, .35), WOOD = mix(T.earth, T.yellow, .3), LEAF = mix(T.green, T.yellow, .28);
const out = (d, w = 2.6) => line(d, INK, w, { closed: 1, t0: .6, t1: .6 });
const eye = (x, y, r = 3) => { dab(x, y, r, r * 1.15, INK); dab(x - r * .3, y - r * .4, r * .3, r * .3, '#fff'); };
const stripesIn = (d, b, gap = 11, w = 5) => inside(d, () => { for (let x = b[0]; x < b[2]; x += gap) stroke([[x + rr(-1, 1), b[1]], [x - 4 + rr(-2, 2), (b[1] + b[3]) / 2], [x + rr(-1, 1), b[3]]], T.black, w * rr(.8, 1.2), { dry: .05 }); });

// ---------------------------------------------------------------- things that roll and drop
function yam(skin, hot) { // a tuber, thick at one end and cut at the other, so nobody takes it for a log
  const D = '-39,3 -34,-8 -20,-12 -4,-19 16,-20 30,-16! 32,17! 16,20 -4,17 -20,12 -34,10';
  for (const [x, y, a, b] of [[-30, 9, -5, 9], [-12, 15, -3, 9], [4, 18, 3, 8], [-22, -11, -5, -7], [-2, -18, 2, -7]]) line([[x, y], [x + a, y + b]], INK, 1.6);
  paint(D, skin, { dir: 8, bw: 4 });
  inside(D, () => { paint('-44,7! 0,9 40,5! 40,30! -44,30!', dk(skin, .28), { coat: .3 }); for (let i = 0; i < 24; i++) { const x = rr(-34, 24), y = rr(-15, 14); line([[x, y], [x + rr(1, 4), y + rr(-3, 3)]], i % 2 ? lt(skin, .28) : dk(skin, .42), 1.3, { even: 1 }); } stroke('-24,-7 -6,-13 14,-14', lt(skin, .4), 3, { dry: .6 }); });
  out(D); const F = ell(19, 1, 14, 0, 0).map(([x, y]) => [31 + x * .42, y]); paint(F, hot ? mix(FLESH, T.yellow, .4) : FLESH, { coat: .3 }); inside(F, () => { for (let i = 0; i < 9; i++) dab(31 + rr(-5, 5), rr(-13, 13), 1.1, 1.4, hot ? mix(T.earth, T.black, .3) : mix(FLESH, T.earth, .4)); }); out(F, 2.4);
}
function ball() {
  const D = ell(23, 1, 18); paint(D, lt(T.white, .35), { dir: 40, bw: 5 });
  inside(D, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094 - .5; paint([[0, 0, 1], [Math.cos(a) * 34, Math.sin(a) * 34, 1], [Math.cos(a + 1.047) * 34, Math.sin(a + 1.047) * 34, 1]], [T.blue, T.red, T.yellow][i], { coat: .5, dir: 40 }); } stroke('-14,-10 -6,-16 4,-17', lt(T.white, .8), 4, { dry: .4 }); });
  paint(ell(5, 1, 9), lt(T.white, .35), { coat: 0 }); line(ell(5, 1, 9), INK, 1.6, { closed: 1 }); out(D);
}
function stone() { const c = mix(T.grey, T.black, .3), D = '-27,8 -23,-12! -8,-23 10,-22! 25,-8 27,9! 16,21 -10,22! -22,18'; paint(D, c, { dir: 20, bw: 6 }); inside(D, () => { paint('-30,8! -6,4 12,8 30,-4! 30,30! -30,30!', dk(c, .35), { coat: .5 }); paint('-20,-10! -7,-21 8,-19 -4,-8!', lt(c, .3), { coat: .5 }); line('8,-20 4,-6 12,6', dk(c, .5), 2); }); out(D, 3); }
function leafy() { const D = '-24,4! -10,-10 8,-11 25,-2! 10,9 -8,11'; paint(D, LEAF, { dir: 10, bw: 4 }); inside(D, () => paint('-30,4! 25,-1! 25,20! -30,20!', dk(LEAF, .25), { coat: .4 })); line('-30,6 -10,2 23,-2', dk(LEAF, .55), 2); for (const x of [-12, -2, 8]) { line([[x, 2], [x + 6, -7]], dk(LEAF, .5), 1.3); line([[x, 2], [x + 7, 7]], dk(LEAF, .5), 1.3); } out(D, 2.2); }
function fish(c, belly) {
  paint('16,0! 30,-13 34,-12! 29,0 34,12! 30,13!', dk(c, .2), { coat: .5 }); out('16,0! 30,-13 34,-12! 29,0 34,12! 30,13!', 2.2);
  paint('-4,-11! 6,-19 14,-9!', dk(c, .25), { coat: .3 }); const D = '-28,1 -16,-11 2,-13 20,-3 21,3 4,12 -14,11'; paint(D, c, { dir: 6, bw: 4 });
  inside(D, () => { paint('-30,4! 0,5 24,2! 24,20! -30,20!', belly, { coat: .4 }); for (let i = 0; i < 9; i++) { const x = -8 + (i % 5) * 6, y = -5 + Math.floor(i / 5) * 6; line([[x, y - 3], [x + 3, y], [x, y + 3]], dk(c, .35), 1.3); } line('-14,-9 -10,0 -14,9', dk(c, .5), 1.8); });
  out(D, 2.4); eye(-20, -3, 2.6);
}
function orange() { const c = mix(T.yellow, T.red, .32), D = ell(15, .97, 14); paint(D, c, { dir: 50, bw: 4 }); inside(D, () => { paint('4,-20! 8,0 2,20! 20,20! 20,-20!', dk(c, .18), { coat: .3 }); stroke('-9,-5 -5,-10 0,-11', lt(c, .5), 3); }); out(D, 2.2); leaf(0, -14, 13, 4, -30, LEAF); }
function iyan() { const c = lt(T.white, .5), b = T.blue, M = '-22,-2! -20,-17 -8,-26 8,-26 20,-16 22,-2!', B = '-30,-4! 30,-4! 22,13 10,18! -10,18! -22,13'; paint(M, c, { dir: 30, bw: 5 }); inside(M, () => paint('8,-30! 12,-14 8,2! 30,2! 30,-30!', mix(c, T.earth, .18), { coat: .2 })); out(M, 2.4); paint(B, b, { dir: 4, bw: 5 }); inside(B, () => { paint('-34,1! 34,1! 34,6! -34,6!', T.yellow, { coat: 0 }); paint('10,-8! 14,20! 40,20! 40,-8!', dk(b, .3), { coat: 0 }); }); out(B); }
function song() { // the notes themselves, big enough to pick up and throw
  const c = T.yellow; for (const D of ['-18,-28! 24,-38! 24,-25! -18,-15!', '-18,-28! -11,-30! -11,16! -18,16!', '17,-36! 24,-38! 24,6! 17,6!']) paint(D, c, { bw: 4 }); line('-18,-28 24,-38 24,6', INK, 3); line('17,6 17,-23 -11,-16 -11,16', INK, 3); line('-18,16 -18,-28', INK, 3); for (const [x, y] of [[-20, 18], [15, 9]]) { const H = ell(12, .78, 12, x, y); paint(H, T.red, { coat: .4 }); out(H, 3); }
}
function waves() { const b = mix(T.blue, T.white, .4), D = '-66,-10! -50,-17 -34,-10 -18,-17 -2,-10 14,-17 30,-10 46,-16! 46,16! -66,16!'; paint(D, b, { dir: 3, bw: 6 }); line('-66,-10! -50,-17 -34,-10 -18,-17 -2,-10 14,-17 30,-10 46,-16!', T.blue, 3); line('-52,3 -38,-1 -24,3', lt(b, .5), 2.4); line('4,5 18,1 32,5', lt(b, .5), 2.4); }
function voice() { for (const [x, r0] of [[0, 9], [10, 16], [20, 23]]) line([[x, -r0], [x + 7, 0], [x, r0]], INK, 4); }
function mic() { line('-15,27 5,-6', INK, 11); line('-15,27 5,-6', mix(T.black, T.grey, .4), 6); paint(ell(14, 1, 14, 10, -14), T.grey, { coat: .3 }); inside(ell(14, 1, 14, 10, -14), () => { for (let i = -12; i < 34; i += 6) { line([[i - 10, -30], [i + 4, 2]], dk(T.grey, .4), 1.3); line([[i + 4, -30], [i - 10, 2]], dk(T.grey, .4), 1.3); } }); out(ell(14, 1, 14, 10, -14)); note(-20, -10); }
function note(x, y) { dab(x, y, 6, 4.6, INK); line([[x + 5, y], [x + 5, y - 20], [x + 14, y - 15]], INK, 3); }
// what a word on a board means, small, for its card
const ICON = {
  pa() { line('22,30 0,-6', INK, 6); line('22,30 0,-6', T.yellow, 3); const D = '-27,-14! -8,-40! 14,-26! -5,1!'; paint(D, lt(T.red, .25), { coat: .3 }); inside(D, () => { for (let i = -60; i < 60; i += 7) { line([[i, -44], [i + 28, 6]], INK, 1.3, { even: 1 }); line([[i + 28, -44], [i - 8, 6]], INK, 1.3, { even: 1 }); } }); out(D); dab(-21, 20, 7, 4.4, INK); for (const a of [-1, 1]) { paint(ell(6, .5, 9, -21 + a * 6, 13), mix(T.grey, T.white, .5), { coat: 0 }); line(ell(6, .5, 9, -21 + a * 6, 13), INK, 1.4, { closed: 1 }); } },
  da() { for (const [x, y, q] of [[0, 2, 27], [-24, -20, 11], [24, 20, 10]]) { const D = []; for (let i = 0; i < 8; i++) { const a = i * .7854 - 1.571; D.push([x + Math.cos(a) * (i % 2 ? q * .3 : q), y + Math.sin(a) * (i % 2 ? q * .3 : q), 1]); } paint(D, q > 20 ? lt(T.yellow, .75) : lt(T.white, .5), { coat: .2 }); out(D, 2.4); } }, // something out of nothing
  mu() { const F = '-24,2 -12,-10 0,-5 12,-10 24,2 10,16 -10,16'; paint(F, mix(T.red, T.earth, .4), { bw: 4 }); paint('-16,2 0,-1 16,2 0,9', '#2a0f0c', { coat: 0 }); out(F); const d = '0,-32! 7,-20 5,-12 0,-10 -5,-12 -7,-20'; paint(d, mix(T.blue, T.white, .35), { coat: .2 }); out(d, 2); },
  abila() { const D = '-24,-22! 24,-22! 24,22! -24,22!'; paint(D, lt(T.white, .4), { coat: .3 }); stripesIn(D, [-24, -24, 30, 24], 11, 5.5); out(D); },
  ko() { const D = '-26,-22! 26,-22! 26,10! -4,10! -16,24! -15,10! -26,10!'; paint(D, lt(T.white, .4), { bw: 5 }); out(D); for (const y of [-13, -5, 3]) line([[-17, y], [17 - (y > 0 ? 12 : 0), y]], INK, 2.6); },
  pana() { logs(); for (const [x, y, q] of [[-4, -14, 9], [6, -26, 7], [-3, -36, 5]]) { paint(ell(q, .9, 10, x, y), mix(T.grey, T.white, .4), { coat: .2 }); line(ell(q, .9, 10, x, y), INK, 1.8, { closed: 1 }); } }
};
function book() { const c = T.red, D = '-23,-15! 23,-17! 24,15! -22,17!'; paint('-20,-12! 26,-14! 27,18! -19,20!', lt(T.white, .35), { coat: .2 }); out('-20,-12! 26,-14! 27,18! -19,20!', 1.8); paint(D, c, { dir: 85, bw: 6 }); inside(D, () => { paint('-26,-18! -16,-18! -15,20! -26,20!', dk(c, .35), { coat: .3 }); paint('-8,-9! 16,-10! 16,3! -8,4!', T.yellow, { coat: .4 }); for (const y of [-5, -1]) line([[-4, y], [12, y - .6]], INK, 1.4); }); out(D); }
function star() { const D = []; for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, r = i % 2 ? 9 : 21; D.push([Math.cos(a) * r, Math.sin(a) * r, 1]); } paint(D, T.yellow, { dir: 30, bw: 5 }); inside(D, () => { paint('2,-30! 6,0 0,30! 30,30! 30,-30!', mix(T.yellow, T.red, .22), { coat: .3 }); stroke('-8,-3 -4,-9', lt(T.yellow, .7), 3); }); out(D, 2.4); }
function moon() { const c = lt(mix(T.yellow, T.white, .72), .2), D = ell(40, 1, 22); paint(D, c, { dir: 30, bw: 9 }); inside(D, () => { paint('14,-50! 24,-10 20,20 4,50! 60,50! 60,-50!', mix(c, T.grey, .4), { coat: .4 }); for (const [x, y, r] of [[-14, -12, 8], [6, 10, 10], [-16, 16, 5], [12, -18, 5]]) paint(ell(r, .8, 11, x, y), mix(c, T.grey, .55), { coat: .2 }); }); line(D, mix(c, T.black, .7), 2.6, { closed: 1 }); }
function cup() { const c = lt(T.white, .3), D = '-14,-16! 14,-16! 11,15 0,18 -11,15'; line('13,-9 24,-6 21,6 11,8', INK, 6); line('13,-9 23,-6 20,5 11,7', T.blue, 3); paint(D, c, { dir: 88, bw: 5 }); inside(D, () => { paint('4,-20! 6,20! 20,20! 20,-20!', mix(c, T.grey, .6), { coat: 0 }); paint('-20,8! 20,8! 20,13! -20,13!', T.blue, { coat: 0 }); }); out(D); paint(ell(14, .28, 13, 0, -16), mix(T.blue, T.white, .45), { coat: 0 }); line(ell(14, .28, 13, 0, -16), T.blue, 2.6, { closed: 1 }); }
function logs() { for (const [d, c] of [['-29,3! 22,-5! 25,4! -27,12!', WOOD], ['-23,-5! 28,2! 26,11! -25,4!', BARK]]) { paint(d, c, { dir: 6, bw: 4 }); out(d, 2.4); } paint(ell(5, .9, 9, 26, 6), lt(WOOD, .4), { coat: 0 }); line(ell(5, .9, 9, 26, 6), INK, 1.6, { closed: 1 }); }

// ---------------------------------------------------------------- the pot on its three stones
function pot() {
  const s = mix(T.grey, T.black, .35); for (const [x, k] of [[-31, 1], [31, .95], [0, .7]]) { const D = ell(14 * k, .78, 10, x, -10); paint(D, s, { bw: 4 }); out(D, 2.4); }
  const c = mix(T.black, T.grey, .22), D = '-34,-66! 34,-66! 40,-46 34,-26 16,-18 -16,-18 -34,-26 -40,-46'; paint(D, c, { dir: 80, bw: 8 }); inside(D, () => { paint('10,-80! 16,-40 4,-10! 60,-10! 60,-80!', dk(c, .4), { coat: .4 }); stroke('-30,-54 -32,-40 -24,-28', lt(c, .5), 5, { dry: .5 }); }); out(D, 3);
  const rim = ell(38, .2, 18, 0, -67); paint(rim, lt(c, .12), { coat: .3 }); paint(ell(32, .17, 16, 0, -67), '#120d0c', { coat: 0 }); line(rim, INK, 2.6, { closed: 1 });
}

// ---------------------------------------------------------------- animals: a body, and a leg that swings from its hip
function leg(c, l, w, hoof) { const D = `${-w},-6! ${w},-6! ${w * .8},${l * .5} ${w * .9},${l}! ${-w},${l}! ${-w * .8},${l * .5}`; paint(D, c, { dir: 88, bw: 3 }); inside(D, () => paint(`${w * .2},-10! ${w * .1},${l + 4}! 20,${l + 4}! 20,-10!`, dk(c, .3), { coat: 0 })); if (hoof) inside(D, () => paint(`-20,${l - 6}! 20,${l - 6}! 20,${l + 6}! -20,${l + 6}!`, hoof, { coat: 0 })); out(D, 2.2); return D; }
function donkey(c, zebra) { // looks left; feet at 0, hips at -34
  const N = '-58,-78! -34,-100! -14,-72 -4,-62 -18,-34 -38,-42', B = '-34,-62 -10,-70 28,-69 46,-58 47,-42 34,-32 -14,-31 -34,-40', H = '-70,-86 -60,-101 -42,-104 -32,-92 -36,-78 -52,-70 -68,-70 -74,-77';
  line('45,-60 54,-46 52,-30', INK, 5); dab(52, -27, 5, 9, T.black);
  for (const x of [-46, -36]) { const E = `${x - 4},-100! ${x - 9},-122 ${x - 2},-131 ${x + 5},-120 ${x + 5},-100!`; paint(E, c, { coat: .3 }); inside(E, () => paint(`${x - 3},-100! ${x - 4},-118 ${x},-125 ${x + 2},-100!`, mix(c, T.red, .3), { coat: 0 })); out(E, 2.2); }
  for (const [D, b] of [[B, [-36, -72, 50, -28]], [N, [-58, -102, -2, -32]]]) { paint(D, c, { dir: 6, bw: 6 }); if (zebra) stripesIn(D, b); inside(D, () => paint(D === B ? '-40,-42! 0,-39 50,-46! 50,-20! -40,-20!' : '-30,-40! -10,-60! -4,-30!', zebra ? mix(c, T.grey, .5) : dk(c, .25), { coat: zebra ? 0 : .3 })); if (zebra) stripesIn(D, b); out(D); }
  paint(B, c, { dir: 6, bw: 6, coat: 0 }); if (zebra) stripesIn(B, [-36, -72, 50, -28]); else inside(B, () => { paint('-40,-42! 0,-39 50,-46! 50,-20! -40,-20!', dk(c, .25), { coat: .3 }); stroke('-20,-64 6,-65 28,-62', lt(c, .35), 5, { dry: .6 }); });
  line('-32,-41 -14,-31 34,-32 47,-42 46,-58 28,-69 -8,-69', INK, 2.6); paint(N, c, { dir: 60, bw: 5, coat: zebra ? 0 : .5 }); if (zebra) stripesIn(N, [-58, -102, -2, -32], 10, 4.5); line('-54,-74 -46,-54 -36,-42', INK, 2.4); line('-33,-101 -14,-74 -2,-66', T.black, 7);
  paint(H, c, { dir: 20, bw: 5 }); if (zebra) stripesIn(H, [-76, -106, -44, -68], 9, 3.4); inside(H, () => paint('-80,-90! -62,-88 -58,-66! -80,-60!', zebra ? mix(T.black, T.grey, .2) : lt(c, .6), { coat: .3 })); out(H); dab(-68, -80, 1.8, 2.2, INK); eye(-51, -92, 3); line('-70,-74 -62,-73', INK, 1.6);
}
function rabbit() {
  const c = mix(T.earth, T.white, .55); for (const [x, r] of [[-8, -8], [1, 10]]) at(x, -36, 1, r, () => { const E = '-5,2! -7,-18 0,-29 6,-18 5,2!'; paint(E, c, { coat: .3 }); inside(E, () => paint('-2,2! -3,-16 0,-22 3,-16 2,2!', mix(T.red, T.white, .55), { coat: 0 })); out(E, 2); });
  paint(ell(7, 1, 10, 25, -13), lt(T.white, .5), { coat: .3 }); out(ell(7, 1, 10, 25, -13), 1.8);
  const B = '-13,-6 -12,-22 4,-30 20,-24 25,-8 16,0! -8,0!', H = '-21,-28 -14,-40 0,-41 7,-31 2,-20 -13,-18'; paint(B, c, { dir: 40, bw: 5 }); inside(B, () => { paint('4,2! 14,-12 30,-16! 30,6!', dk(c, .22), { coat: .3 }); line('6,0 6,-10 16,-15 22,-8', dk(c, .5), 2); }); out(B, 2.4); paint(H, c, { dir: 20, bw: 4 }); inside(H, () => paint('-24,-26! -12,-26 -6,-16! -24,-14!', lt(T.white, .4), { coat: 0 })); out(H, 2.4); eye(-9, -32, 2.8); dab(-20, -28, 2.2, 1.7, T.red); paint('-14,-4! -4,-6! -3,1! -15,1!', lt(c, .3), { coat: 0 }); out('-14,-5! -4,-6! -3,1! -15,1!', 1.8);
}
const SHELL = mix(T.green, T.earth, .5), SKIN = mix(LEAF, T.white, .2);
function shell() { const D = '-32,-8! -28,-26 -10,-39 12,-38 28,-24 33,-8!'; paint(D, SHELL, { dir: 10, bw: 6 }); inside(D, () => { paint('6,-44! 16,-20 8,0! 44,0! 44,-44!', dk(SHELL, .28), { coat: .4 }); for (const [x, y] of [[-15, -20], [2, -25], [18, -18], [-2, -9], [-24, -9], [22, -7]]) { const S = ell(8, .8, 6, x, y); paint(S, mix(SHELL, T.yellow, .35), { coat: .3 }); line(S, dk(SHELL, .55), 1.8, { closed: 1 }); } }); out(D, 2.8); const R = '-36,-10! 36,-10! 33,-2 -33,-2'; paint(R, mix(SHELL, T.yellow, .5), { coat: .3 }); out(R, 2.4); }
function tortHead() { const D = '14,8! 2,2 -12,3 -20,-4 -15,-15 -2,-16 6,-8 18,-3!'; paint(D, SKIN, { bw: 4 }); inside(D, () => paint('-24,1! 0,-1 20,2! 20,14! -24,14!', dk(SKIN, .25), { coat: 0 })); out(D, 2.3); eye(-10, -9, 2.6); line('-19,-3 -11,-2', INK, 1.6); }
const GREY = mix(mix(T.grey, T.black, .28), T.earth, .14);
function elephant(up) { // feet at 0, hips at -48; looks left
  const B = '-58,-108 -20,-136 34,-134 72,-110 80,-72 66,-44 -30,-42 -58,-62'; line('76,-96 90,-74 88,-52', INK, 6); line('76,-96 89,-74 87,-54', GREY, 3);
  paint(B, GREY, { dir: 14, bw: 12 }); inside(B, () => { paint('-70,-64! 0,-60 90,-80! 90,-30! -70,-30!', dk(GREY, .28), { coat: .5 }); stroke('-20,-128 20,-128 48,-118', lt(GREY, .35), 9, { dry: .6 }); }); out(B, 3.2);
  const K = up ? '-92,-92! -112,-100 -122,-124 -110,-146! -100,-142! -106,-124 -96,-114 -78,-116!' : '-96,-104! -112,-84 -112,-50 -104,-24 -112,-14! -96,-10! -92,-30 -96,-54 -86,-74 -74,-80!'; paint(K, GREY, { dir: 80, bw: 6 }); inside(K, () => { for (let i = 0; i < 7; i++) { const y = up ? -98 - i * 7 : -80 + i * 10; line([[-124, y], [-88, y + 3]], dk(GREY, .35), 1.6); } }); out(K, 2.8);
  const H = '-98,-104 -90,-128 -66,-138 -44,-126 -38,-98 -52,-78 -80,-74 -94,-84'; paint(H, GREY, { dir: 30, bw: 9 }); out(H, 3); paint('-84,-76! -104,-60 -108,-66! -92,-84!', lt(T.white, .3), { coat: .2 }); out('-84,-76! -104,-60 -108,-66! -92,-84!', 2);
  const E = '-60,-128 -34,-136 -14,-116 -18,-86 -38,-72 -52,-92'; paint(E, lt(GREY, .1), { dir: 60, bw: 8 }); inside(E, () => paint('-46,-120 -30,-122 -24,-106 -30,-88 -42,-90', mix(GREY, T.red, .22), { coat: .3 })); out(E, 2.8); eye(-78, -106, 3.6); line('-86,-114 -78,-117 -70,-114', INK, 1.8);
}

// ---------------------------------------------------------------- places and machines
const WALLS = { home: mix(T.yellow, T.white, .45), school: mix(T.blue, T.white, .5), kitchen: mix(CLAY, T.white, .42) };
function house(kind, sign) {
  const w = WALLS[kind], roof = kind === 'school' ? T.green : T.red, W = '-74,-88! 74,-88! 74,0! -74,0!'; paint(W, w, { dir: 86, bw: 12 });
  inside(W, () => { paint('36,-90! 80,-90! 80,2! 40,2!', dk(w, .16), { coat: .4 }); paint('-80,-14! 80,-14! 80,2! -80,2!', dk(w, .4), { coat: .4 }); paint('-80,-90! 80,-90! 80,-80! -80,-76!', dk(w, .32), { coat: 0 }); }); out(W, 3);
  if (kind === 'kitchen') { const C = '34,-150! 54,-150! 54,-100! 34,-110!'; paint(C, dk(CLAY, .1), { bw: 5 }); out(C, 2.6); const L = '30,-157! 58,-157! 58,-148! 30,-148!'; paint(L, CLAY); out(L, 2.4); }
  const Rf = kind === 'school' ? '-86,-86! -80,-120! 80,-120! 86,-86!' : '-86,-84! -54,-130! 54,-130! 86,-84!'; paint(Rf, roof, { dir: 84, bw: 7 }); inside(Rf, () => { for (let x = -84; x < 90; x += 10) line([[x * .72, -132], [x, -82]], dk(roof, .35), 2, { even: 1 }); paint('30,-140! 90,-140! 90,-80! 44,-80!', dk(roof, .2), { coat: .3 }); }); out(Rf, 3.2);
  const D = kind === 'kitchen' ? '30,0! 30,-58! 60,-58! 60,0!' : '-16,0! -16,-60! 16,-60! 16,0!'; paint(D, kind === 'school' ? T.yellow : T.green, { dir: 88, bw: 6 }); out(D, 2.6); dab(kind === 'kitchen' ? 54 : 10, -28, 2.4, 2.4, T.yellow);
  const pane = (x, y, a, b) => { const P = [[x, y, 1], [x + a, y, 1], [x + a, y + b, 1], [x, y + b, 1]]; paint(P, dk(T.blue, .45), { coat: .3 }); stroke([[x + 4, y + b - 5], [x + a * .5, y + 5]], lt(T.blue, .4), 4, { dry: .3 }); line([[x + a / 2, y], [x + a / 2, y + b]], lt(T.white, .3), 2.4, { even: 1 }); line(P, INK, 2.6, { closed: 1 }); };
  if (kind === 'kitchen') { const P = '-60,-64! 14,-64! 14,-26! -60,-26!'; paint(P, '#3a1c14', { coat: 0 }); paint('-40,-26! -40,-42 -30,-46! -12,-46! -2,-42 -2,-26!', mix(T.black, T.grey, .25), { bw: 5 }); paint(ell(16, .24, 12, -21, -46), CLAY, { coat: 0 }); out(P, 2.8); const S = '-66,-28! 20,-28! 20,-20! -66,-20!'; paint(S, WOOD); out(S, 2.4); } else { pane(-60, -60, 30, 28); pane(30, -60, 30, 28); }
  if (sign) { const B = '-52,-114! 52,-114! 52,-90! -52,-90!'; paint(B, lt(T.white, .3), { dir: 4, bw: 5 }); out(B, 2.4); pen.fillStyle = INK; pen.textAlign = 'center'; pen.font = '700 18px Andika'; pen.fillText(sign, 0, -96); }
}
function truck(fire) {
  const c = fire ? T.red : mix(T.blue, T.green, .35), C = '-74,-12! -76,-38 -64,-42! -54,-68! -22,-68! -20,-12!'; const F = '-22,-14! -22,-32! 76,-32! 76,-12!'; paint(F, c, { dir: 4, bw: 6 }); out(F, 2.8);
  if (fire) { const K = '-16,-32! -14,-58! 70,-58! 72,-32!'; paint(K, c, { dir: 4, bw: 8 }); inside(K, () => { paint('-20,-40! 80,-40! 80,-34! -20,-34!', lt(T.white, .3), { coat: 0 }); for (const x of [6, 30, 54]) { paint([[x - 8, -54, 1], [x + 8, -54, 1], [x + 8, -43, 1], [x - 8, -43, 1]], dk(c, .3), { coat: .2 }); } }); out(K, 2.8); line('-10,-63 74,-68', INK, 3); line('-10,-70 74,-75', INK, 3); for (let x = -4; x < 74; x += 11) line([[x, -63.5 - x * .06], [x, -70 - x * .06]], INK, 2.4); }
  else for (const x of [0, 26, 52, 73]) { line([[x, -32], [x, -47]], INK, 4); } if (!fire) { line('-18,-47 76,-47', INK, 6); line('-18,-47 76,-47', WOOD, 3); }
  paint(C, c, { dir: 80, bw: 7 }); inside(C, () => paint('-80,-24! -10,-24! -10,-6! -80,-6!', dk(c, .25), { coat: .3 })); out(C, 3); const G = '-60,-44! -52,-63! -36,-63! -36,-44!'; paint(G, mix(T.blue, T.white, .7), { coat: .2 }); out(G, 2.2); dab(-72, -30, 3.4, 4.4, T.yellow); paint('-82,-16! -20,-16! 78,-14! 78,-8! -82,-8!', mix(T.black, T.grey, .3), { coat: 0 });
  if (fire) { paint('-48,-75! -34,-75! -34,-67! -48,-67!', T.blue, { coat: 0 }); out('-48,-75! -34,-75! -34,-67! -48,-67!', 2); }
}
function chute() { const D = '-58,0! -52,-34 -26,-56 0,-60 26,-56 52,-34 58,0! 36,-8 18,0! 0,-9 -18,0! -36,-8'; paint(D, lt(T.white, .35), { dir: 88, bw: 6 }); inside(D, () => { paint('-18,2! -14,-64! 14,-64! 18,2!', T.blue, { coat: .4 }); paint('-60,2! -54,-64! -30,-64! -38,2!', T.red, { coat: .4 }); paint('60,2! 54,-64! 30,-64! 38,2!', T.red, { coat: .4 }); }); out(D, 2.8); }
function wheel() { const D = ell(15, 1, 16); paint(D, mix(T.black, T.grey, .15), { bw: 4 }); out(D, 2.4); paint(ell(7, 1, 11), T.grey, { coat: .2 }); for (let i = 0; i < 5; i++) dab(Math.cos(i * 1.257) * 4, Math.sin(i * 1.257) * 4, 1.2, 1.2, INK); }
function tree(k) { // stands at 0; k: which one
  const t = k === 1 ? WOOD : BARK, h = [118, 150, 100][k]; const S = `-9,0! -6,${-h * .5} -5,${-h}! 6,${-h}! 7,${-h * .5} 12,0!`; paint(S, t, { dir: 88, bw: 4 }); out(S, 2.6);
  if (k === 1) { for (const a of [-170, -205, -140, -30, 5, -60, -100]) { const r = a * .01745, L = 62, x = Math.cos(r) * L, y = Math.sin(r) * L * .6 + (Math.abs(Math.cos(r)) * 26), D = [[0, -h, 1], [x * .5, -h + y * .5 - 14], [x, -h + y, 1], [x * .5, -h + y * .5 - 2]]; paint(D, LEAF, { coat: .3 }); for (let i = 1; i < 9; i++) leaf(x * i / 9, -h + y * i / 9 - 9 * Math.sin(i / 9 * 3.1), 16, 3, a + 50, i % 2 ? LEAF : dk(LEAF, .3)); line(D, dk(LEAF, .7), 1.8, { closed: 1 }); } return; }
  const c = k ? mix(T.green, T.yellow, .16) : LEAF, y = -h - 18; const bl = [[-26, y + 12, 32], [26, y + 10, 31], [0, y - 14, 36], [0, y + 14, 30]]; for (const [x, Y, r] of bl) paint(ell(r + 2, .84, 14, x, Y), INK, { coat: 0 }); for (const [x, Y, r] of bl) paint(ell(r, .84, 14, x, Y), dk(c, .28), { coat: .4 });
  for (let i = 0; i < 260; i++) { const [x, Y, r] = bl[i % 4], a = rr(0, 6.28), q = Math.sqrt(rnd()) * r, X = x + Math.cos(a) * q, V = Y + Math.sin(a) * q * .82, lit = (X / 60 + (V - y) / 40) < rr(-.6, .4); leaf(X, V, rr(6, 11), rr(2, 3.4), rr(0, 360), lit ? lt(c, rr(.05, .28)) : dk(c, rr(.05, .3))); }
  if (k === 0) for (const [x, Y] of [[-30, y + 14], [14, y - 12], [28, y + 20], [-6, y + 24]]) { paint(ell(6, 1, 10, x, Y), mix(T.yellow, T.red, .32), { coat: 0 }); line(ell(6, 1, 10, x, Y), INK, 1.6, { closed: 1 }); }
}
function stump() { const D = '-9,0! -6,-46 -10,-70! -2,-58! 3,-76! 7,-50 12,0!'; paint(D, mix(T.black, T.grey, .12), { dir: 88, bw: 4 }); out(D, 2.4); }
function broom() { line('14,-46 0,8', INK, 7); line('14,-46 0,8', WOOD, 4); for (let i = -9; i < 10; i++) line([[-2 + i * .3, 6], [-6 + i * 1.7, 42 + rr(-3, 3)]], i % 3 ? mix(T.yellow, T.earth, .3) : dk(WOOD, .3), 2.6); line('-6,12 5,14', T.red, 5); }
function pour() { const c = CLAY; at(6, -16, 1, -62, () => { const D = '-9,-20! 9,-20! 7,-11 20,2 14,18 0,21 -14,18 -20,2 -7,-11'; paint(D, c, { dir: 60, bw: 5 }); inside(D, () => paint('4,-24! 6,0 0,26! 30,26! 30,-24!', dk(c, .25), { coat: .3 })); out(D, 2.6); }); const b = mix(T.blue, T.white, .4); paint('-15,-16 -10,-20 -13,0 -10,18! -24,18! -20,0', b, { dir: 88, bw: 4 }); line('-15,-17 -20,0 -24,18', T.blue, 2); line('-11,-17 -13,0 -10,18', T.blue, 2); paint(ell(24, .28, 14, -10, 20), b, { coat: .3 }); line(ell(24, .28, 14, -10, 20), T.blue, 2.2, { closed: 1 }); }
function flameCard() { for (const [k, c] of [[1, T.red], [.72, mix(T.red, T.yellow, .6)], [.42, lt(T.yellow, .3)]]) at(0, 14, k, 0, () => { const D = '0,-44! 8,-28 18,-22 20,-6 12,6 0,9 -13,6 -20,-8 -13,-24 -9,-18 -6,-32'; paint(D, c, { dir: 88, bw: 4 }); if (k === 1) out(D, 2.4); }); at(0, 18, .9, 0, logs); }
function rodman() { line('24,-16 -22,-40', INK, 3); line('-22,-40 -22,-2', INK, 1.4); at(-20, 12, .72, 74, () => fish(mix(T.blue, T.grey, .35), lt(T.white, .3))); const b = mix(T.blue, T.white, .4); paint('-40,24! 34,24! 34,34! -40,34!', b, { coat: .4 }); line('-40,24 -18,22 8,25 34,23', T.blue, 2.4); }

const LIST = {
  ...Object.fromEntries(Object.entries(ICON).map(([k, f]) => ['i_' + k, [[-36, -44, 36, 34], f]])),
  yam: [[-43, -28, 43, 29], () => yam(BARK)], roast: [[-43, -28, 43, 29], () => yam(mix(T.black, T.earth, .3), 1)], ball: [[-26, -26, 26, 26], ball], stone: [[-31, -27, 31, 26], stone], leaf: [[-33, -15, 28, 15], leafy],
  fish: [[-32, -23, 38, 17], () => fish(mix(T.blue, T.grey, .35), lt(T.white, .3))], grilled: [[-32, -23, 38, 17], () => fish(mix(T.earth, T.black, .45), mix(T.earth, T.yellow, .4))], orange: [[-18, -26, 20, 18], orange], book: [[-27, -21, 31, 24], book], star: [[-24, -25, 24, 22], star], moon: [[-44, -44, 44, 44], moon], cup: [[-18, -24, 28, 22], cup], iyan: [[-34, -31, 34, 22], iyan], speaker: [[-36, -46, 32, 34], song], waves: [[-68, -20, 48, 18], waves], voice: [[-6, -28, 34, 28], voice], mic: [[-28, -36, 28, 34], mic], note: [[-9, -24, 18, 7], () => note(0, 0)], logs: [[-34, -12, 36, 16], logs],
  pot: [[-49, -80, 49, 4], pot], donkey: [[-80, -136, 60, -14], () => donkey(mix(T.grey, T.earth, .5))], zebra: [[-80, -136, 60, -14], () => donkey(lt(T.white, .4), 1)], donkeyLeg: [[-9, -10, 9, 38], () => leg(mix(T.grey, T.earth, .42), 34, 5.5, INK)], zebraLeg: [[-9, -10, 9, 38], () => { const D = leg(lt(T.white, .4), 34, 5.5, INK); inside(D, () => { for (let y = 2; y < 28; y += 7) line([[-9, y], [9, y - 1]], T.black, 2.8); }); out(D, 2.2); }],
  rabbit: [[-27, -70, 36, 5], rabbit], shell: [[-40, -43, 40, 2], shell], tortHead: [[-25, -21, 22, 13], tortHead], tortLeg: [[-9, -10, 9, 16], () => leg(SKIN, 12, 6)], elephant: [[-126, -152, 98, -34], () => elephant(0)], elephantUp: [[-130, -154, 98, -34], () => elephant(1)], elephantLeg: [[-18, -10, 18, 54], () => leg(dk(GREY, .06), 48, 13)],
  home: [[-92, -138, 92, 5], () => house('home')], school: [[-92, -138, 92, 5], () => house('school', LIST.sign)], kitchen: [[-92, -164, 92, 5], () => house('kitchen')], truck: [[-88, -76, 84, 0], () => truck(0)], firetruck: [[-88, -84, 84, 0], () => truck(1)], chute: [[-62, -64, 62, 6], chute], wheel: [[-19, -19, 19, 19], wheel],
  tree0: [[-70, -178, 70, 5], () => tree(0)], tree1: [[-86, -215, 86, 5], () => tree(1)], tree2: [[-70, -160, 70, 5], () => tree(2)], stump: [[-14, -80, 16, 5], stump], broom: [[-26, -52, 24, 50], broom], pour: [[-42, -46, 40, 32], pour], flame: [[-32, -40, 34, 36], flameCard], rodman: [[-46, -48, 40, 38], rodman]
};
export const setSign = (text) => { LIST.sign = text; };
as('sand:', () => { for (const [n, q] of Object.entries(LIST)) if (Array.isArray(q)) cel(n, q[0], q[1], { rough: .5 }); });
export const NAMES = Object.keys(LIST).filter((n) => Array.isArray(LIST[n]));

let K = 2; const striped = new Map();
export const setScale = (k) => { K = Math.max(.6, Math.min(3, Math.round(k * 4) / 4)); };
export const get = (name) => celCanvas('sand:' + name, K);
/** Draws a painted thing at the current transform. bands: with stripes laid over it. */
export function put(ctx, name, bands) {
  let q = get(name); if (bands) { const id = name + K; if (!striped.has(id)) striped.set(id, band(q)); q = striped.get(id); } ctx.drawImage(q.c, q.x, q.y, q.w, q.h);
}
function band(q) { const c = document.createElement('canvas'); c.width = q.c.width; c.height = q.c.height; const x = c.getContext('2d'); x.drawImage(q.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = 'rgba(27,18,16,.82)'; const s = c.width / q.w; x.lineWidth = 4.5 * s; for (let i = -c.height; i < c.width + c.height; i += 12 * s) { x.beginPath(); x.moveTo(i, 0); x.quadraticCurveTo(i - 8 * s, c.height / 2, i + 3 * s, c.height); x.stroke(); } return { ...q, c }; }
/** Any drawing on a page canvas with the kit's brush. */
export function brushed(ctx, seed, fn) { use(ctx); reseed(seed); fn({ T, paint, line, stroke, dab, leaf, mix, dk, lt, rr, rnd, ell, inside, out, tuft, INK, LEAF, WOOD, CLAY }); }
/** A small wooden board with a word on it: what a word is when it names no thing. */
export function board(text) {
  const m = document.createElement('canvas').getContext('2d'); m.font = '700 27px Andika'; const w = Math.max(56, m.measureText(text).width + 30), h = 48, c = document.createElement('canvas'), k = K; c.width = (w + 8) * k; c.height = (h + 8) * k; const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, (w / 2 + 4) * k, (h / 2 + 4) * k);
  brushed(x, text.length * 77 + text.charCodeAt(0), () => { const D = [[-w / 2, -h / 2 + 2, 1], [0, -h / 2], [w / 2, -h / 2 + 1, 1], [w / 2 - 1, h / 2, 1], [0, h / 2 - 1], [-w / 2 + 1, h / 2, 1]], col = mix(T.yellow, T.earth, .28); paint(D, col, { dir: 2, bw: 5 }); inside(D, () => { paint([[-w, h / 2 - 7, 1], [w, h / 2 - 6, 1], [w, h, 1], [-w, h, 1]], dk(col, .3), { coat: .2 }); }); out(D, 3); });
  x.fillStyle = INK; x.font = '700 27px Andika'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 1); return { c, w, h, x: -w / 2 - 4, y: -h / 2 - 4, W: w + 8, H: h + 8 };
}

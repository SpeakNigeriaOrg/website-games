// The front of a house, painted once by day and once by night, and who is outside it. Tools and the boy come from ../brother-sister/.
'use strict';
WHO.dad = { size: 1.12, over: 1, stand: { fx: -44, fy: 116, nx: 46, ny: 116, hF: 'flat', hN: 'fist', bend: 1, bendN: -1, jacket: 1, drop: 22 }, name: 'Father', kind: 'man',
  k: ['#7a4b31', '#512e20', '#24130e', '#a66f4b'], hs: .82, F: { X: -26, Y: -46, w: 7.8, h: 4.2, up: .4, fold: 1 }, N: { X: 7, Y: -46, w: 9.4, h: 4.6, up: .4, fold: 1 }, ir: 4.3, brow: ['-10,1.6 -2,-2 10,1', 4.4, -13], mouth: [-10, -9], m: { w: 14, up: 3.6, lo: 4.8, bow: .3, tint: .16 }, bits: [],
  paint(k) {
    cel('chead', [-60, -142, 66, 20], () => {
      skull(k, '-30,-94 -38,-80 -39,-62 -36,-48 -40,-32 -38,-12 -28,5 -12,11 6,8 22,-4 34,-24 39,-50 42,-76 30,-100 0,-108', '28,-104! 32,-84 26,-64 31,-44 23,-22 8,-3 -3,14! 70,14! 70,-104!', '-36,-86 -39,-62 -36,-48 -40,-32 -38,-12 -28,5 -12,11 6,8 22,-4 34,-24', '-24,-76 -9,-80 8,-77');
      nose(k, -12, -26, 9.6, 12, .4); stroke('-25,-18 -17,-21 -10,-20 -2,-21 7,-17', HAIR, 4, { dry: .1 });
      paint('28,-84! 31,-52! 40,-50 45,-62 47,-84!', HAIR, { coat: 0 }); ear(k, 40, -42, 1.1);
      const C = '-37,-82! -14,-88 18,-86 46,-76! 52,-100 40,-126 12,-137 -18,-130 -34,-114', c = mix(T.red, T.black, .15); paint(C, c, { dir: 10 }); inside(C, () => { for (let x = -34; x < 50; x += 9) line([[x, -80], [x + 4, -96]], T.yellow, 2.4, { even: 1 }); paint('24,-140! 30,-108 26,-74! 70,-74! 70,-140!', dk(c, .35), { coat: 0 }); }); line(C, T.black, 2.8, { closed: 1 });
    });
    const S = lt(T.blue, .35), tr = mix(T.grey, T.black, .45);
    WEAR.tee(k, S, tr, null, () => { for (const s of [-1, 1]) wear([[0, 19, 1], [s * 8, 11], [s * 17, 0, 1], [s * 26, 10], [s * 11, 28, 1]], lt(S, .4), { line: 2.2 }); line('0,24 1,60 0,104', dk(S, .4), 1.6, { even: 1 }); for (const y of [40, 60, 80]) dab(4, y, 1.8, 1.8, T.white); });
    WEAR.sleeve(S); WEAR.blazerArm(S); WEAR.legs(k, { low: tr, hem: 298, long: 1, sock: T.black, shoe: T.black, drop: 22 });
    cel('bag', [-36, -8, 36, 62], () => { line('-12,16 -10,0 10,0 12,16', T.black, 5, { even: 1 }); wear('-30,14! 30,14! 32,56! -32,56!', dk(T.earth, .4), { line: 3 }); line('-31,28 0,33 31,28', T.black, 2.4); paint('-5,27! 5,27! 5,37! -5,37!', T.yellow, { coat: 0 }); });
  } };
const DOG = { cels: null, build() { CELS = this.cels = new Map(); const c = lt(T.earth, .18), k = dk(c, .55);
  cel('body', [-54, -72, 32, 6], () => { line('-24,-8 -40,-10 -48,-28', c, 7, { even: 1 }); wear('-26,0! -34,-14 -28,-36 -12,-56 6,-66 20,-54 18,-30 21,-4 27,0! 8,0! 5,-20 -2,-10 6,0!', c, { line: 2.6, bw: 5, sh: '-40,-12! -8,-14 4,2! -40,6!' }); paint('8,-50 17,-48 15,-24 9,-28', lt(c, .5), { coat: 0 }); });
  for (const bark of [0, 1]) cel(bark ? 'bark' : 'head', [-28, -30, 42, 24], () => {
    if (bark) { paint('8,2! 27,4! 24,14 10,13', mix(T.red, T.black, .45), { coat: 0 }); line('8,12 18,16 25,13', c, 6, { even: 1 }); line('9,16 18,19 27,14', k, 2); }
    wear('-16,2 -14,-14 -2,-22 10,-18 18,-9 32,-8 35,-1 28,6 10,8 -4,12', c, { line: 2.6, bw: 5 }); wear('-6,-20 -18,-18 -24,-2 -16,6 -8,-4', dk(c, .3), { line: 2.4 }); dab(9, -8, 2.6, 2.8, T.black); dab(32, -5, 4, 3.4, T.black); });
}, draw(bark) { CELS = this.cels; put('body'); line('0,-60 10,-56 20,-58', T.red, 5, { even: 1 }); on(12, -68 - (bark ? 2 : 0), bark ? -14 : 0, 1, 1, () => put(bark ? 'bark' : 'head')); } };

function layout(iw, ih) {
  const wide = iw > ih * 1.15; let W, H; if (wide) { H = 400; W = Math.max(800, Math.min(1000, iw / ih * H)); } else { W = 360; H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); } }
  const e = wide ? 0 : H - 640, o = wide ? 0 : (W - 360) / 2, x = wide ? W - 440 : 0, y = wide ? 0 : 250 + e * .4, w = W - x, f = H - 38, hx = wide ? W - 170 : W - 146 - o * .5;
  return { wide, W, H, k: iw / W, o, x, y, w, foot: f, s: wide ? .5 : .47 + e * .0004, hx, sun: [x + (wide ? 70 : 62 + o), y + (wide ? 62 : 56)], boy: x + w * .4, dog: x + w * .13 + o * .3, dad: x + w * (wide ? .43 : .42),
    head: [o + (wide ? 24 : 15), wide ? 44 : 34, 1.5, wide ? x - 48 : 330], say: [o + (wide ? 25 : 16), wide ? 96 : 70, 1.12, 27, wide ? x - 50 : 328], first: wide ? 208 : 146 + e * .2, last: wide ? 284 : 212 + e * .3, big: wide ? 72 : 62 };
}
function house(L, night) {
  const { W, H, x, y, w, foot, hx } = L, bg = cvs(W, H, SC), R = (a, b, c, d, col, o) => paint(rect(a, b, c, d, 0), col, o), N = (c, t = .5) => night ? mix(c, '#1b2440', t) : c, lit = lt(T.yellow, .45); reseed(12);
  R(0, 0, W, H, WALL, { dir: 86, bw: 20, coat: 1.4 }); const P = rect(x, y, w + 6, H - y + 6);
  inside(P, () => {
    R(x, y, w + 6, H - y, night ? '#26345c' : mix(SKY, T.white, .15), { dir: 3, bw: 16 });
    if (night) for (let i = 0; i < 26; i++) dab(rr(x, W), rr(y + 6, foot - 190), 1.3, 1.3, T.white); else for (const [u, v] of [[.42, 40], [.62, 84]]) paint([[x + w * u - 40, y + v], [x + w * u - 10, y + v - 9], [x + w * u + 24, y + v - 6], [x + w * u + 44, y + v + 3], [x + w * u, y + v + 6]], T.white, { coat: .5, dir: 2 });
    // flats across the road, with their water tanks
    const g0 = foot - 62; for (const [u, bw, h, c] of [[-.02, .24, 92, lt(T.red, .55)], [.25, .19, 128, lt(T.blue, .55)], [.47, .24, 84, lt(T.green, .6)]]) { const bx = x + w * u, b = w * bw, top = g0 - h; R(bx + b * .1, top - 15, 17, 13, N(T.black, .3), { coat: 0 }); R(bx, top, b, h + 6, N(c), { bw: 7 }); R(bx - 2, top - 3, b + 4, 5, N(dk(c, .35)), { coat: 0 }); for (let j = top + 12; j < g0 - 14; j += 23) for (let i = bx + 8; i < bx + b - 10; i += 17) R(i, j, 9, 12, night ? (rnd() < .5 ? lit : '#1d2747') : dk(c, .45), { coat: 0 }); }
    // the compound wall, swept paving, flowers in a bed
    const cw = N(lt(T.earth, .45)); R(x - 4, foot - 66, w, 58, cw, { dir: 2, bw: 9 }); R(x - 4, foot - 71, w, 8, N(T.white), { dir: 1, coat: .4 }); line([[x, foot - 63], [x + w, foot - 63]], N(T.black, .3), 1.6, { even: 1 });
    R(x - 4, foot - 14, w + 10, H - foot + 20, N(mix(T.red, T.earth, .5)), { dir: 1, bw: 8 }); line([[x, foot - 14], [x + w / 2, foot - 13], [W, foot - 14]], T.black, 1.8, { even: 1 }); for (let i = x - 20; i < W; i += 34) line([[i, H], [i + 14, foot - 12]], N(dk(T.red, .3)), 1.3, { even: 1 });
    // the house
    const wall = N(lt(T.yellow, .62), .38), eave = foot - 268, gr = N(T.green, .35), dx = hx + 16, dy = foot - 236; R(hx, eave, W - hx + 6, foot - 14 - eave, wall, { bw: 12 }); R(hx, foot - 40, W - hx + 6, 26, N(T.red, .4), { dir: 1 }); line([[hx, eave], [hx, foot - 14]], T.black, 2.2, { even: 1 });
    paint([[hx - 16, eave + 4, 1], [hx + 16, eave - 34, 1], [W + 6, eave - 34, 1], [W + 6, eave + 4, 1]], N(mix(T.blue, T.grey, .35)), { dir: 88, bw: 5 }); R(hx - 16, eave, W - hx + 24, 10, N(T.white), { dir: 1, coat: .4 }); line([[hx - 16, eave + 10], [W, eave + 10]], T.black, 2.2, { even: 1 });
    R(dx - 6, dy - 6, 68, foot - 14 - dy + 6, gr, { coat: .4 }); R(dx, dy, 56, foot - 14 - dy, night ? lit : lt(T.green, .22), { coat: night ? .5 : .8 }); line([[dx, foot - 14], [dx, dy, 1], [dx + 56, dy, 1], [dx + 56, foot - 14]], T.black, 1.8, { even: 1 });
    if (night) { R(dx + 6, dy + 40, 20, 26, lt(T.blue, .4), { coat: .3 }); line(rect(dx + 6, dy + 40, 20, 26), T.black, 1.5, { closed: 1, even: 1 }); paint([[dx, foot - 13, 1], [dx + 56, foot - 13, 1], [dx + 40, H + 4, 1], [dx - 50, H + 4, 1]], mix(lit, T.red, .35), { coat: .4 }); } else { for (const v of [14, 116]) line(rect(dx + 10, dy + v, 36, 84), dk(T.green, .2), 2, { closed: 1, even: 1 }); dab(dx + 49, dy + 112, 3, 3, T.yellow); }
    const vx = dx + 76, vy = foot - 218, vw = Math.max(44, W - vx - 14); R(vx - 4, vy - 4, vw + 8, 84, N(T.white, .3), { coat: .3 }); R(vx, vy, vw, 76, night ? lit : mix(T.blue, T.grey, .5), { coat: .5 }); for (let j = vy + 12; j < vy + 76; j += 12) line([[vx, j], [vx + vw, j]], night ? dk(lit, .25) : lt(T.grey, .4), 2, { even: 1 }); line(rect(vx, vy, vw, 76), T.black, 1.8, { closed: 1, even: 1 });
    const px = vx + vw / 2 - 2; for (let i = -4; i <= 4; i++) line([[px, foot - 40], [px + i * 4, foot - 66], [px + i * 8, foot - 78 + Math.abs(i) * 5]], N(lt(T.green, .15), .3), 5); for (const [a, b] of [[-14, -74], [3, -86], [17, -70]]) dab(px + a, foot + b, 4.5, 4.5, N(PINK, .15)); wear([[px - 17, foot - 42, 1], [px + 17, foot - 42, 1], [px + 12, foot - 10, 1], [px - 12, foot - 10, 1]], N(T.white, .25), { line: 2.2 });
  });
  line(L.wide ? [[x, 0], [x, H]] : [[0, y], [W, y]], T.black, 2.4, { even: 1 });
  const h = 'Morning and night in Yorùbá', [a, b, z, m] = L.head; handText(h, a, b, Math.min(z, z * m / handW(h, z) * .93), T.black, 2.5);
  rough(bg, SC, 1); return bg;
}

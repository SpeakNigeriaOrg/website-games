// Copied from ../../brother-sister/people.js; the bag is gone, legs can walk, and the babies in family.js are new.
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

// walking: the painted pair of legs is cut down the middle and each half swings from the hip
function stride(r) { for (const s of [-1, 1]) on(0, 112, s * r, 1, 1, () => { g.beginPath(); g.rect(s < 0 ? -90 : -1, -120, 91, 420); g.clip(); on(0, -112, 0, 1, 1, () => put('clegs')); }); }
function buildPerson(n) { const K = WHO[n]; K.cels = CELS = new Map(); SALT = n.charCodeAt(0); if (!/adult|baby/.test(K.kind)) armCels(K.k); faceCels(K); }
const FACE = { mouth: 'calm', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, gx: -.3, gy: .2 };
// One person, origin at the sole line. p: face pose, tilt of the head (hr), lift (toes), swing of loose plaits, sit.
function drawPerson(n, p) {
  const K = WHO[n], s = { ...K.stand, ...p.stand }, d = s.drop || 0; CELS = K.cels; p = { ...FACE, ...p, K };
  if (K.kind === 'adult') { on(0, 0, 0, 1, 1, () => { put('cbody'); on(p.hx || 0, -4, p.hr || 0, K.hs, K.hs, () => kidHead(p, p.L)); }); return; }
  const bone = (n, x, y, X, Y) => on(x, y, Math.atan2(Y - y, X - x) * 57.2958, Math.hypot(X - x, Y - y) / 48, 1, () => put(n));
  const folded = () => { bone('cua', -31, 20, -41, 70); bone('cuad', 31, 20, 41, 72); bone('cfad', -42, 66, 26, 80); on(-31, 18, -2, -1, 1, () => put('csleeve')); on(31, 18, 0, 1, 1, () => put('csleeve')); bone('cfa', 43, 74, -22, 58); on(-22, 58, 194, .95, -.95, () => put('h_grip')); };
  const lift = p.lift || 0, y0 = -(FOOT + d) - lift + (p.sit ? 75 : 0), arm = far => {
    const sx = far ? -31 : 31, tx = far ? s.fx : s.nx, ty = far ? s.fy : s.ny, q = ik(sx, 20, tx, ty, 50, 46, far ? s.bend : s.bendN), D = 57.2958, l = far ? '' : 'd';
    on(sx, 20, q.A * D, q.k, 1, () => put('cua' + l)); on(q.ex, q.ey, q.B * D, q.k, 1, () => put('cfa' + l)); const r = q.B * D; on(tx, ty, r, .98, Math.abs(r) > 90 ? -.98 : .98, () => put('h_' + (far ? s.hF : s.hN)));
    if (s.jacket) { on(q.ex, q.ey, q.B * D, q.k, 1, () => put('jfa' + l)); on(sx, 20, q.A * D, q.k, 1, () => put('jua' + l)); return; }
    on(sx, 18, (q.A * D - 90) * .25, far ? -1 : 1, 1, () => put('csleeve')); };
  on(0, y0, 0, 1, 1, () => { if (!K.over) p.step ? stride(p.step) : put('clegs'); put('cbody'); if (p.step) stride(p.step); else if (K.over) put('clegs'); if (s.fold) folded(); else { arm(1); arm(0); } on(p.hx || 0, -2, p.hr || 0, K.hs * .93, K.hs * .93, () => kidHead(p, p.L)); });
}

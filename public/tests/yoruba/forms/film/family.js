// What only the film has: two babies in cloths, and the sitting room. Units: a frame 440 high, 360 of its width always seen.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), FLOOR = mix(T.red, T.earth, .45), GROUND = 384, HIGHT = 440;
const babyOf = (skin, cloth, dots) => ({
  kind: 'baby', size: 1, stand: {}, k: skin, hs: 1, F: { X: -21, Y: -31, w: 7.4, h: 5.4, up: .8 }, N: { X: 9, Y: -31, w: 8.4, h: 5.8, up: .8 }, ir: 5, brow: ['-8,1 -1,-1.6 8,.6', 2.2, -13], mouth: [-8, -9], m: { w: 7, up: 3.6, lo: 4.8, bow: .4, tint2: .34 }, bits: [],
  paint(k) {
    cel('hood', [-62, -106, 62, 20], () => wear('-46,4 -54,-28 -50,-66 -28,-94 4,-101 38,-92 55,-62 54,-24 44,6', cloth, { line: 3, sh: '20,-110! 40,-60 30,20! 80,20! 80,-110!' }));
    cel('chead', [-56, -100, 56, 14], () => {
      skull(k, '-33,-70 -41,-52 -42,-38 -45,-23 -36,-7 -19,3 -4,5 14,1 32,-10 40,-28 42,-50 34,-74 0,-87', '30,-80! 34,-60 28,-40 28,-20 6,2 0,12! 60,12! 60,-80!', '-37,-64 -42,-50 -42,-38 -45,-23 -36,-7 -19,3 -4,5 14,1 32,-10', '-22,-58 -8,-62 8,-59');
      nose(k, -9, -17, 6.4, 7.4, 0); const C = '-33,-66! -24,-73 -6,-75 14,-72 28,-62 34,-46! 42,-44 45,-60 35,-79 0,-91 -30,-82'; paint(C, mix(HAIR, k[1], .25), { coat: 0 }); inside(C, () => nap([-36, -92, 46, -44], 70, mix(HAIR, T.grey, .3)));
    });
    cel('wrap', [-62, -24, 62, 112], () => { wear('-47,-14! -22,9 8,10 45,-16! 53,22 36,82 2,102 -32,84 -52,24', cloth, { line: 3, sh: '20,-20! 30,40 6,110! 70,110! 70,-20!', folds: ['-40,0 -12,30 30,40', '-44,34 -10,58 30,64'], fw: 2.6 }); for (const [x, y] of [[-32, 18], [-8, 24], [18, 16], [-38, 48], [-14, 50], [12, 46], [36, 30], [-20, 76], [6, 72], [28, 62]]) dab(x, y, 3.2, 3, dots); });
  }
});
WHO.babyYou = babyOf(WHO.you.k, lt(T.yellow, .1), T.white); WHO.babyHim = babyOf(WHO.d.k, mix(T.red, T.white, .12), T.yellow);
{ const paintMum = WHO.mum.paint; WHO.mum.paint = k => { paintMum(k); cel('hold', [-50, 78, 40, 140], () => { limb('-6,98! -28,98 -40,108 -38,118 -28,123 -4,118!', k); line('-37,107 -26,108', k[2], 1.6); line('-37,113 -26,114', k[2], 1.6); wear('30,78! 40,96 18,114 -6,120! -10,97! 12,86', mix(T.blue, T.grey, .3), { line: 2.8 }); }); }; }
function drawBaby(n, p) { const K = WHO[n]; CELS = K.cels; put('hood'); on(0, -2, p.hr || 0, .94, .94, () => kidHead({ ...FACE, ...p, K }, { plait: { a: 0 }, cblink: p.blink })); CELS = K.cels; put('wrap'); }

// The room. x0..x1 is what this screen shows; the middle 360 is where everything happens.
// today: another stretch of the same room, where the wall behind the four is plain and their names can be read on it
function room(x0, x1, today) {
  const was = g, W = x1 - x0, bg = cvs(W, HIGHT, SC); g.translate(-x0, 0); reseed(12);
  const Rr = (x, y, w, h, c, o) => paint(rect(x, y, w, h, o?.k ?? 0), c, o);
  Rr(x0, -4, W, 400, WALL, { dir: 86, bw: 20, coat: 1.3 });
  Rr(x0 - 4, 354, W + 8, 96, FLOOR, { dir: 1, bw: 8, coat: 1.3 }); Rr(x0 - 4, 344, W + 8, 11, T.white, { dir: 1, coat: .5 }); line([[x0, 355], [x1, 355]], T.black, 1.8, { even: 1 });
  // the window: a street of clean houses, a water tank, a mango tree
  const [wx, wy, ww, wh] = [today ? -152 : 18, 172, 118, 100], sky = mix(T.blue, T.white, .62); Rr(wx, wy, ww, wh, sky, { dir: 2, coat: .7 });
  inside(rect(wx, wy, ww, wh), () => {
    Rr(wx + 46, wy + 46, 90, 90, lt(T.earth, .45), { coat: .5 }); paint([[wx + 38, wy + 48, 1], [wx + 60, wy + 28, 1], [wx + 130, wy + 28, 1], [wx + 130, wy + 48, 1]], T.red, { coat: .5 }); for (const x of [58, 88]) { Rr(wx + x, wy + 62, 17, 20, T.blue, { coat: 0 }); line(rect(wx + x, wy + 62, 17, 20), T.white, 2, { closed: 1, even: 1 }); }
    Rr(wx + 24, wy + 62, 3, 60, dk(T.grey, .3), { coat: 0 }); Rr(wx + 34, wy + 62, 3, 60, dk(T.grey, .3), { coat: 0 }); Rr(wx + 19, wy + 42, 23, 21, T.black, { coat: .3 });
    paint([[wx - 10, wy + 80], [wx - 4, wy + 58], [wx + 12, wy + 56], [wx + 22, wy + 74], [wx + 16, wy + 100], [wx - 8, wy + 104]], T.green, { coat: .8 }); Rr(wx - 4, wy + 104, ww + 10, 20, lt(T.green, .2), { dir: 1 });
  });
  line([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], T.white, 5, { even: 1 }); line(rect(wx, wy, ww, wh), T.white, 7, { closed: 1, even: 1 }); line(rect(wx - 4, wy - 4, ww + 8, wh + 8), T.black, 1.8, { closed: 1, even: 1 });
  const cu = mix(T.green, T.white, .22); for (const [x, s] of [[wx - 12, 1], [wx + ww + 12, -1]]) wear([[x, wy - 12, 1], [x + s * 26, wy - 12, 1], [x + s * 22, wy + 60], [x + s * 14, wy + wh + 22, 1], [x - s * 5, wy + wh + 22, 1]], cu, { line: 2.4, folds: [[[x + s * 7, wy - 6], [x + s * 4, wy + 120]], [[x + s * 16, wy - 6], [x + s * 11, wy + 110]]], fw: 2.4 }); line([[wx - 24, wy - 13], [wx + ww + 24, wy - 13]], dk(T.earth, .45), 4, { even: 1 });
  if (x1 > 390) { // a wide screen sees the rest: a television on its stand, and the door to the kitchen
    Rr(388, 306, 122, 44, mix(T.earth, T.red, .2), { dir: 2 }); line(rect(388, 306, 122, 44), T.black, 2.2, { closed: 1 }); line([[449, 308], [449, 348]], T.black, 1.6); Rr(398, 232, 102, 64, '#2a2726', { coat: .3 }); line(rect(398, 232, 102, 64), T.black, 2.4, { closed: 1 }); line([[408, 284], [440, 242]], T.grey, 2.4); Rr(442, 296, 14, 10, T.black, { coat: 0 });
  }
  if (x0 < -40 && !today) { // and a house plant in a painted pot
    for (const [a, b] of [[-26, -70], [-12, -92], [6, -98], [20, -78], [30, -52]]) line([[-54, 322], [-54 + a * .6, 322 + b * .6], [-54 + a, 322 + b]], T.green, 9, { t0: .5, t1: .3 }); wear('-74,318! -34,318! -39,362! -69,362!', T.blue, { line: 2.4 }); line('-72,330 -36,330', T.white, 3, { even: 1 });
  }
  rough(bg, SC, 1); use(was); return bg;
}
// a framed picture of each baby goes up on the wall once they have grown out of the cloth
function framed(n) {
  const was = g, c = cvs(64, 70, SC); g.translate(4, 4); reseed(9); paint('0,0! 54,0! 54,60! 0,60!', T.white, { coat: .3 }); paint('6,6! 48,6! 48,54! 6,54!', mix(T.blue, T.white, .6), { coat: .5 });
  inside('6,6! 48,6! 48,54! 6,54!', () => on(28, 45, -6, .36, .36, () => drawBaby(n, { mouth: 'smile', eN: 'happy', eF: 'happy' }))); line('0,0! 54,0! 54,60! 0,60!', T.black, 2.4, { closed: 1, even: 1 }); line('6,6! 48,6! 48,54! 6,54!', T.black, 1.2, { closed: 1, even: 1 }); use(was); return c;
}
// one pass of a very wide brush across the frame, for time going by
function sweepOf(col) { const was = g, c = cvs(300, HIGHT, SC); reseed(77); for (let y = -6; y < HIGHT + 10; y += 13) { const a = rr(0, 60), b = rr(236, 298); stroke([[a, y], [150, y + rr(-2, 2)], [b, y + rr(-2, 2)]], rnd() < .5 ? col : lt(col, .1), 17, { dry: .1, hair: 1.6 }); } g.fillStyle = col; g.globalCompositeOperation = 'destination-over'; g.fillRect(62, 0, 172, HIGHT); use(was); return c; }

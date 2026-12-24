'use strict';
// Six people, painted twice: whole on the wall, and head and shoulders in the panels a barber's board uses.
const cv = document.getElementById('c');
const SIX = [ // name, head centre y in figure units, panel zoom, panel ground, lean, tilt
  ['girl', -422, 1.32, T.blue, 0, 0], ['grandma', -640, .98, T.yellow, 0, -1.5], ['boy', -462, 1.26, T.red, .03, -1],
  ['father', -700, .94, lt(T.yellow, .55), -.03, 0], ['trader', -640, .94, T.green, 0, 1], ['driver', -735, .92, lt(T.grey, .2), .04, -3]
];
const WIDE = { W: 1280, H: 900, sign: [452, 22, 392, 88, -.8], pan: [i => 42 + i * 202, 138, 186, 196], x: [120, 306, 516, 712, 930, 1152], y: () => 856, s: .635, dado: 690, foot: 838 };
const TALL = { W: 430, H: 1350, sign: [66, 16, 298, 70, -1], pan: [i => 20 + (i % 2) * 206, i => 108 + (i >> 1) * 408, 184, 0], x: [100, 316, 100, 316, 104, 322], y: i => 474 + (i >> 1) * 414 + (i > 3 ? 14 : 0), s: .5, dado: 0 };
function build() {
  const wide = innerWidth > 700, L = wide ? WIDE : TALL, { W, H } = L, S = Math.min(2, devicePixelRatio || 1) * innerWidth / W;
  cv.width = Math.round(W * S); cv.height = Math.round(H * S); use(cv.getContext('2d', { willReadFrequently: true })); g.setTransform(S, 0, 0, S, 0, 0); reseed(12); cache.clear(); INK = () => T.black;
  const wall = mix(lt(T.yellow, .28), T.earth, .06); paint([[0, 0, 1], [W, 0, 1], [W, H, 1], [0, H, 1]], wall, { dir: 86, bw: 24, coat: 1.5 });
  mould(0, -10, W, 90, mix(T.earth, wall, .55), 16); for (let i = 0; i < 12; i++) scab(rr(0, W), rr(60, H * .7), rr(18, 60), rr(8, 26), mix(wall, i % 2 ? T.yellow : T.white, .3));
  const floor = (y, d) => { R(-4, y - d, W + 8, d + 4, mix(T.black, T.blue, .25), { dir: 2, coat: 1.5 }); mould(0, y - d * .8, W, d * .7, mix(T.grey, T.black, .5), wide ? 26 : 9); R(-4, y, W + 8, 60, T.earth, { dir: 1, coat: 1.6 }); line([[0, y], [W / 2, y + 2], [W, y]], T.black, 2.4, { even: 1 }); for (let i = 0; i < W / 14; i++) dab(rr(0, W), y + rr(8, 52), rr(1, 3), rr(.7, 1.7), i % 3 ? dk(T.earth, .4) : lt(T.earth, .4)); };
  if (wide) floor(L.foot, 148);
  else for (let r = 0; r < 3; r++) { const y = L.y(r * 2) - 10; R(-4, y, W + 8, 26, T.earth, { dir: 1, coat: 1.5 }); line([[0, y], [W / 2, y + 1], [W, y]], T.black, 2, { even: 1 }); }
  plank(...L.sign, 'E. KA/A\\BO.\\', { ground: T.white, face: dk(T.green, .1), shade: T.red, throw: [8, 7], hi: lt(T.green, .3), cap: .5, base: .74, pad: 40, gap: 11 });
  SIX.forEach(([n, cy, z, c, lean, r], i) => {
    if (wide) panel(L.pan[0](i), L.pan[1], L.pan[2], L.pan[3], n, cy, z, c, i);
    const x = L.x[i], y = L.y(i) + (i % 2) * 5; paint([[x - 70 * L.s, y - 5], [x + 30, y - 9], [x + 190 * L.s, y - 5], [x + 200 * L.s, y + 7], [x + 60 * L.s, y + 11], [x - 60 * L.s, y + 7]], dk(T.earth, .45), { dir: 2 });
    at(x, y, L.s, r, () => { g.transform(1, 0, lean, 1, 0, 0); P[n]({ armup: 0 }); });
  });
  crack(W * .62, 0, -20, 130, dk(wall, .55)); crack(8, H * .4, 26, 120, dk(wall, .55));
  g.setTransform(1, 0, 0, 1, 0, 0); weather(cv, S, { relief: 1.2, chips: wide ? [[1250, 30, 70, 30], [10, 560, 24, 60], [230, 60, 26, 9], [1268, 640, 20, 40], [400, 880, 60, 12]] : [[420, 20, 30, 40], [6, 500, 14, 30], [424, 900, 12, 40]] });
}
function panel(x, y, w, h, n, cy, z, c, i) {
  const q = rect(x, y, w, h, 2.5); paint(q, c, { dir: [80, 10, 60, 88, 30, 5][i], bw: 14, coat: 1.6 });
  for (let k = 0; k < 7; k++) stroke([[x + rr(6, w * .5), y + rr(12, h - 12)], [x + w * .6, y + rr(12, h - 12)], [x + w - rr(4, 40), y + rr(12, h - 12)]], rnd() < .5 ? lt(c, .16) : dk(c, .12), rr(12, 24), { dry: .8, hair: 1.8 });
  inside(q, () => at(x + w * .5, y + h * .46, z, 0, () => { g.translate(6, -cy); P[n]({ armup: 0, bag: 0 }); }));
  line(q, T.black, 4, { closed: 1, t0: .8, t1: .7 });
}
let tm, iw = innerWidth; addEventListener('resize', () => { if (innerWidth === iw) return; iw = innerWidth; clearTimeout(tm); tm = setTimeout(build, 150); }); build(); window.DONE = Math.round(performance.now());

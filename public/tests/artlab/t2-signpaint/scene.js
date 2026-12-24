'use strict';
const cv = document.getElementById('c');
// Two arrangements of one street. gy: where heads would vanish; a person standing at y is (y - gy) * k tall per unit.
const UP = {
  W: 430, H: 932, gy: 430, k: .00112, sky: 470,
  title: [62, 20, 306, 114, -1.2], boulder: [206, 446, 210, 250], storey: [[-26, 176], [214, 216], [214, 606], [-26, 652]], side: [[214, 216], [246, 238], [246, 578], [214, 606]],
  bung: [[318, 372], [470, 356], [470, 520], [318, 506]], tree: [306, 486, .62], palm: [420, 380, .8], taxi: [266, 602, .72], driver: [374, 613], pole: [276, 520, 352, 1.5],
  hero: [226, 892], trader: [168, 640], table: [34, 660, .78], drum: [14, 706, .7], sign: [10, 424, 186, 44, 2.2], gutter: [[-20, 762], [130, 690], [250, 634], [276, 622]], gw: 26, slab: [.1, .28],
  mum: [303, 485], sack: [352, 536], father: [256, 548], ground: 440, rock: [246, 494, 88, 56], chips: [[426, 20, 26, 34], [4, 158, 16, 10], [214, 118, 34, 8], [6, 924, 40, 20], [428, 760, 10, 26], [368, 136, 12, 6], [118, 336, 14, 20]], boy: [366, 836], tyre: [330, 906, .8], heap: [388, 688, .6], sweep: [314, 562]
};
const WIDE = {
  W: 932, H: 430, gy: 150, k: .00152, sky: 210,
  title: [640, 10, 250, 92, -1.2], boulder: [336, 206, 236, 172], storey: [[-20, -96], [300, -28], [300, 268], [-20, 316]], side: [[300, -28], [338, -8], [338, 248], [300, 268]],
  bung: [[700, 112], [900, 100], [900, 236], [700, 226]], tree: [634, 218, .72], palm: [908, 140, .8], taxi: [606, 296, .74], driver: [756, 314], pole: [576, 232, 250, 1.5],
  hero: [520, 416], trader: [262, 304], table: [70, 326, .9], drum: [34, 356, .8], sign: [24, 116, 228, 46, 3], gutter: [[-20, 392], [150, 344], [330, 288], [362, 278]], gw: 25, slab: [.42, .66],
  mum: [560, 226], sack: [412, 206], father: [374, 262], ground: 200, rock: [452, 216, 116, 58], chips: [[4, 60, 14, 40], [476, 8, 40, 9], [926, 180, 16, 30], [12, 424, 60, 14], [760, 424, 60, 12], [640, 60, 7, 20]], boy: [884, 366], tyre: [668, 392, .8], heap: [868, 322, .7], sweep: [612, 270], end: 1
};
const folk = [];
function build() {
  folk.length = 0;
  const w = innerWidth, h = innerHeight, L = w > h ? WIDE : UP, S = Math.min(2, devicePixelRatio || 1) * Math.max(w / L.W, h / L.H), { W, H } = L;
  cv.width = Math.round(Math.min(2, devicePixelRatio || 1) * w); cv.height = Math.round(Math.min(2, devicePixelRatio || 1) * h);
  use(cv.getContext('2d', { willReadFrequently: true })); g.setTransform(S, 0, 0, S, (cv.width - W * S) / 2, (cv.height - H * S) / 2); reseed(21); cache.clear();
  const person = (n, [x, y], o = {}) => { const s = (y - L.gy) * L.k; folk.push([x, y, s]); blot(x, y, s); at(x, y, s, o.r || 0, () => { if (o.f) g.scale(-1, 1); P[n](o); }); };
  const blot = (x, y, s) => paint([[x - 70 * s, y - 4 * s], [x + 40 * s, y - 12 * s], [x + 190 * s, y - 4 * s], [x + 200 * s, y + 12 * s], [x + 60 * s, y + 22 * s], [x - 66 * s, y + 12 * s]], dk(T.earth, .45), { dir: 2 });
  INK = own; sky(W, L.sky);
  boulder(...L.boulder); farTown(L);  palm(...L.palm); tree(...L.tree);
  ground(L); boulder(...L.rock, [[.16, -.62, 17, 20, T.white, -34], [.4, -.94, 19, 24, T.red, -6], [.66, -.9, 16, 22, T.blue, 16]]); weeds(L.rock[0] + 6, L.rock[1] + 2, .7);
  bungalow(L.bung, lt(T.yellow, .12)); pole(...L.pole); bill(L.pole[0] - 6, L.pole[1] - 74, 12, 17, T.white, 3); bill(L.pole[0] - 5, L.pole[1] - 55, 11, 16, T.yellow, -4);
  person('sack', L.sack); person('mum', L.mum); 
  // storey building
  quad(L.side, 100, 430, () => { R(0, -430, 100, 432, dk(mix(T.yellow, T.earth, .55), .32), { dir: 88 }); drips(0, 100, -428, 70, T.black, 9, 5); R(0, -70, 100, 72, dk(T.green, .4)); scab(40, -210, 34, 40, dk(T.grey, .35)); });
  storey(L.storey); quad(L.storey, 240, 430, () => sheets(-10, 256, -470, -424, 34, mix(T.earth, T.red, .3), 40));
  leanTo(L.storey); person('trader', L.trader); strips(L.storey, [[34, T.red, T.yellow, 5], [48, T.blue, T.white, 7], [176, T.yellow, T.red, 6]]); plank(...L.sign, 'OU/NJE.', { ground: T.blue, face: T.yellow, shade: T.black, throw: [10, 9], hi: T.white, cap: .5, base: .74, wide: 1.35, star: [[16, 23, 6], [L.sign[2] - 17, 22, 6]] });
  table(...L.table); gutter(L); drum(...L.drum, 1);
  weeds(L.gutter[2][0] - 26, L.gutter[2][1] - 6, .8); weeds(L.bung[3][0] + 8, L.bung[3][1] + 3, .7); weeds(L.bung[3][0] + 34, L.bung[3][1] + 3, .5); person('sweeper', L.sweep); taxi(...L.taxi); person('driver', L.driver, { r: 2, arm: 'lean' });
  person('father', L.father); blocks(...L.heap); person('boy', L.boy, { r: -2 }); tyre(...L.tyre, .42); weeds(L.tyre[0] + 20, L.tyre[1] + 2, .8);
  wires(L);
  INK = () => T.black; // the two going home
  const s = (L.hero[1] - L.gy) * L.k, [hx, hy] = L.hero; blot(hx, hy, s); blot(hx - 252 * s, hy, s); at(hx - 252 * s, hy + 2, s, 0, P.girl); at(hx, hy, s, -1.5, P.grandma);
  title(L);
  g.setTransform(1, 0, 0, 1, 0, 0);
  weather(cv, S, { chips: L.chips });
}
function farTown(L) {
  const { W, ground: y } = L; for (let r = 0; r < 3; r++) for (let x = -20; x < W; x += rr(26, 44)) { const w = rr(26, 44), h = rr(9, 15), Y = y - 26 + r * 13 + rr(-3, 3), c = [lt(T.yellow, .4), lt(T.earth, .5), T.white, lt(T.grey, .3)][rnd() * 4 | 0]; R(x, Y - h, w, h + 14, mix(c, T.grey, .25), { coat: .3 }); for (let i = 5; i < w - 6; i += 9) R(x + i, Y - h * .6, 4, 5, dk(T.blue, .5), { coat: 0, k: .4 }); paint([[x - 4, Y - h, 1], [x + w * .2, Y - h - 9, 1], [x + w * .8, Y - h - 10, 1], [x + w + 4, Y - h, 1]], mix([T.red, T.earth, dk(T.earth, .3)][rnd() * 3 | 0], T.grey, .22), { dir: 80, bw: 3 }); }
}
function ground(L) {
  const { W, H, ground: y } = L; paint([[0, y, 1], [W * .5, y - 2], [W, y, 1], [W, H, 1], [0, H, 1]], T.earth, { dir: 2, bw: 20, coat: 1.6 });
  for (let i = 0; i < 46; i++) { const Y = y + (H - y) * Math.pow(rnd(), .7), k = (Y - y) / (H - y), x = rr(-60, W), l = rr(26, 105) * (.4 + k); stroke([[x, Y], [x + l * .5, Y + rr(-3, 3)], [x + l, Y + rr(-4, 4)]], [lt(T.earth, .22), dk(T.earth, .14), mix(T.earth, T.white, .12), mix(T.earth, T.red, .13)][i % 4], rr(7, 26) * (.3 + k), { dry: .95, hair: 1.9, rag: 1 }); }
  for (const o of [0, .13]) for (const q of [0, 1]) { const a = [[W * (.62 + o * .3), y + 4], [W * (.66 + o * .7), y + (H - y) * .4], [W * (.98 + o * 1.6), H + 10]]; stroke(a, q ? lt(T.earth, .16) : dk(T.earth, .13), q ? 5 : 12, { dry: .9 }); } // tyre tracks
  for (let i = 0; i < 9; i++) scab(rr(0, W), y + (H - y) * rr(.25, .97), rr(14, 44), rr(3, 9), mix(T.earth, i % 2 ? T.white : T.black, .14)); // dried puddles
  for (let i = 0; i < 9; i++) { const Y = y + (H - y) * rr(.35, .98), x = rr(0, W); paint([[x, Y, 1], [x + 5, Y - 4], [x + 11, Y - 1, 1], [x + 8, Y + 3], [x + 3, Y + 3]], [T.white, T.grey, T.black, T.blue][i % 4], { coat: 0 }); line([[x + 2, Y], [x + 7, Y + 1]], T.black, .9); } // nylon, paper
  for (let i = 0; i < 420; i++) { const Y = y + 8 + (H - y - 8) * rnd(), k = (Y - y) / (H - y); dab(rr(0, W), Y, .5 + 1.1 * k, .4 + .6 * k, i % 2 ? dk(T.earth, .32) : lt(T.earth, .3)); }
  for (let i = 0; i < 90; i++) { const Y = y + 40 + (H - y - 40) * rnd(), k = (Y - y) / (H - y), x = rr(0, W); dab(x, Y + 1, 1.6 + 2.6 * k, 1 + 1.4 * k, dk(T.earth, .5)); dab(x, Y, 1.4 + 2.4 * k, .8 + 1.2 * k, i % 7 ? lt(T.earth, .4) : T.white); }
}
function gutter(L) { // open concrete drain, one slab across it where people step to the shop
  const [a, b, c, d] = L.gutter, w = L.gw, f = i => [1, .8, .52, .46][i], P = [a, b, c, d], up = P.map((p, i) => [p[0], p[1]]), lo = P.map((p, i) => [p[0], p[1] + w * f(i)]), lip = P.map((p, i) => [p[0], p[1] + w * f(i) * 1.5]);
  const con = mix(T.grey, T.earth, .22);
  paint([...P.map((p, i) => [p[0], p[1] - w * f(i) * .55]), ...lip.slice().reverse()].map((p, i) => [...p, i === 0 || i === 3 || i === 4 || i === 7 ? 1 : 0]), con, { dir: -24, bw: 5 });
  const hole = [...up, ...lo.slice().reverse()].map((p, i) => [...p, i === 0 || i === 3 || i === 4 || i === 7 ? 1 : 0]);
  paint(hole, '#17120f', { coat: 0 }); inside(hole, () => { paint([...up, ...P.map((p, i) => [p[0], p[1] + w * f(i) * .38]).reverse()].map((p, i) => [...p, i % 4 ? 0 : 1]), dk(con, .45), { dir: -24, bw: 4 }); for (let i = 0; i < 12; i++) { const t = rnd(), x = a[0] + (d[0] - a[0]) * t, y = a[1] + (d[1] - a[1]) * t + w * .72 * (1 - t * .5); dab(x, y, rr(2, 6), rr(1, 2.4), [T.white, T.blue, T.green, T.grey, T.red][i % 5], -24); } });
  line(up, T.black, 2); line(lo, T.black, 2.4); line(lip, dk(T.earth, .45), 2);
  const at2 = (t, k) => { const x = a[0] + (d[0] - a[0]) * t, i = P.findIndex(p => p[0] >= x), p = P[i - 1], q = P[i], u = (x - p[0]) / (q[0] - p[0]); return [x, p[1] + (q[1] - p[1]) * u + w * (f(i - 1) + (f(i) - f(i - 1)) * u) * k, 1]; };
  for (const [s0, s1] of L.end ? [[.9, .995], L.slab] : [L.slab]) { const sl = [at2(s0, -.5), at2(s1, -.5), at2(Math.min(.999, s1 + .02), 1.6), at2(s0 + .03, 1.6)]; paint(sl.map(p => [p[0] + 1, p[1] + w * .22, 1]), T.black, { coat: 0 }); paint(sl, lt(con, .1), { dir: -24, bw: 5, coat: 1.5 }); inside(sl, () => { for (let i = 0; i < 4; i++) scab(sl[0][0] + rr(0, 60), sl[0][1] + rr(-10, 40), rr(6, 16), rr(2, 6), dk(con, rr(.08, .25))); }); line(sl, T.black, 2, { closed: 1, t0: .7, t1: .7 }); crack(sl[0][0] + 14, sl[0][1] + 2, 8, w * 1.1, dk(con, .5)); }
}
function wires(L) { const [x, y, h] = L.pole, t = y - h + 6; for (const [a, b] of [[-18, -40], [-6, -22], [8, 4], [18, 30]]) { wire([x + a, t], [L.W + 10, t + 40 + b * .5], 14 + b * .1); wire([x + a, t], [-10, t - 60 + b], 26); } wire([x, t + 10], [L.storey[1][0] - 30, L.storey[1][1] + 30], 8, 2); }
function title(L) { // white enamel board in an angle-iron frame, navy capitals with a red block shade, a small house painted beside the word
  const [x, y, w, h, r] = L.title, fr = dk(T.earth, .6);
  at(x, y, 1, r, () => { for (const a of [28, w - 34]) line([[a, 2], [a + 3, -30], [a + 2, -60]], T.black, 4, { even: 1 }); paint([[-6, -6, 1], [w + 7, -5, 1], [w + 9, h + 9, 1], [-4, h + 8, 1]], fr, { dir: 1, bw: 4 }); });
  plank(x, y, w, h, r, 'ILE/', {
    ground: T.white, face: dk(T.blue, .38), shade: T.red, throw: [11, 9], hi: lt(T.blue, .25), cap: .58, base: .84, gap: 16, pad: 0, wide: 1.32, dx: -w * .15,
    extra: () => {
      const X = w * .76, B = h * .84, s = h / 100; at(X, B, s, 1, () => {
        paint('2,-2! 1,-34! 44,-35! 45,-1!', T.yellow, { dir: 88, bw: 5 }); paint('30,-36! 45,-36! 46,-1! 32,0!', dk(T.yellow, .3), { dir: 88, bw: 4 }); paint('-6,-33! 8,-55! 38,-56! 53,-34!', T.red, { dir: 85, bw: 4 }); paint('30,-56! 38,-56! 53,-34! 36,-34!', dk(T.red, .35), { coat: .5 });
        for (let i = 0; i < 6; i++) line([[9 + i * 5, -54], [1 + i * 8, -35]], dk(T.red, .5), 1.4); paint('13,-2! 13,-23! 23,-23! 23,-2!', dk(T.blue, .4), { coat: 0 }); paint('30,-26! 40,-26! 40,-16! 30,-16!', dk(T.blue, .4), { coat: 0 }); line([[35, -26], [35, -16]], T.white, 1.4, { even: 1 }); stroke('-10,0 20,2 58,0', T.green, 6, { dry: .5 }); line('-6,-33! 8,-55! 38,-56! 53,-34!', T.black, 1.8, { closed: 1 }); line('2,-33! 2,-2! 45,-1! 45,-33!', T.black, 1.8);
      });
      line([[8, h * .93], [w * .5, h * .94], [w - 10, h * .925]], T.red, 3.4, { t0: .5, t1: .1 });
      drips(4, w - 4, 1, h * .3, mix(T.earth, T.red, .25), 12, 3); mould(2, 2, 26, 16, mix(T.earth, T.white, .35), 3); for (let i = 0; i < 26; i++) dab(rr(3, w - 3), rnd() < .5 ? rr(2, 9) : rr(h - 9, h - 2), rr(.6, 2), rr(.6, 1.6), mix(T.earth, T.red, .4));
    }
  });
}
let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(build, 150); }); build(); window.DONE = Math.round(performance.now());

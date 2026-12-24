// The front room at home: the same mother, Grandma and girl in yellow as on the brother-or-sister page, and their father.
// Uses that page's brush, puppets and lettering. Coordinates of a person are from the neck joint.
'use strict';
const KAF = lt(mix(T.blue, T.grey, .55), .34), CAPC = mix(T.red, T.black, .18);
WHO.dad = {
  size: 1, stand: {}, name: 'Your father', kind: 'adult',
  k: ['#6f4530', '#4a2d20', '#22120d', '#99684c'], hs: .98, F: { X: -28, Y: -45, w: 7.4, h: 4.2, up: .4, fold: 1 }, N: { X: 9, Y: -45, w: 9.4, h: 4.6, up: .4, fold: 1 }, ir: 4.3, brow: ['-11,1.4 -2,-2 11,1', 4.6, -12.5], mouth: [-10, -9], m: { w: 13.6, up: 3.2, lo: 5.2, bow: .3, tint: .14, tint2: .2 }, bits: [],
  paint(k) {
    cel('chead', [-60, -132, 70, 22], () => {
      const E = '-40,-50 -47,-55 -51,-46 -48,-36 -41,-33'; paint(E, mix(k[0], k[1], .3), { coat: 0 }); line('-41,-52 -47,-55 -51,-46 -48,-36 -41,-33', k[2], 2.4);
      skull(k, '-31,-94 -41,-78 -43,-60 -40,-48 -44,-34 -41,-12 -28,7 -11,13 8,10 28,-4 40,-28 44,-52 45,-76 33,-98 0,-106', '32,-102! 36,-82 29,-62 35,-44 26,-22 8,-2 -2,16! 70,16! 70,-102!', '-38,-86 -41,-76 -43,-60 -40,-48 -44,-34 -41,-12 -28,7 -11,13 8,10 28,-4 40,-28', '-25,-76 -9,-81 8,-78');
      nose(k, -12, -26, 11, 14, .4);
      const s = mix(k[1], k[2], .5); line('5,-27 12,-19 13,-11', s, 2); line('-26,-27 -31,-19 -31,-13', s, 1.8); stroke('-25,-15 -18,-18.4 -11,-17.4 -3,-18.4 5,-14.6', HAIR, 4.4, { dry: .1, hair: 1 });
      const B = '-26,6 -11,12 8,9 27,-5 39,-28! 34,-30! 24,-9 8,3 -10,7 -24,1'; inside(B, () => nap([-30, -30, 42, 14], 130, mix(HAIR, k[1], .25)));
      const S = '29,-82! 32,-60! 36,-44! 44,-44 50,-60 51,-78 45,-94!', C = '-36,-84! -22,-88! 10,-88! 28,-80! 32,-66! 40,-64 51,-72 47,-94 30,-110 2,-114 -22,-109 -35,-97';
      paint(S, mix(k[1], HAIR, .55), { coat: 0 }); paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -114, 52, -66], 150, mix(HAIR, T.grey, .3))); inside(S, () => nap([28, -82, 54, -44], 40, HAIR)); ear(k, 43, -40, 1.12);
    });
    const slv = (d, sh) => wear(d, KAF, { line: 2.8, sh });
    cel('cbody', [-92, -26, 84, 344], () => { // a long shirt and trousers of one cloth
      for (const x of [-25, 21]) { paint([[x + 14, 312, 1], [x + 15, 330, 1], [x - 24, 331, 1], [x - 29, 324], [x - 13, 314, 1]], T.black, { coat: 0 }); wear([[x - 18, 190, 1], [x - 15, 318, 1], [x + 17, 318, 1], [x + 20, 190, 1]], KAF, { line: 2.8, sh: [[x + 6, 190, 1], [x + 5, 320, 1], [x + 40, 320, 1], [x + 40, 190, 1]], folds: [[[x - 6, 262], [x - 7, 308]]] }); }
      limb('-15,-24! -15,-2 -26,12 0,26 26,12 15,-2 16,-24!', k, '3,-26! 6,4 0,28! 40,28! 40,-26!');
      wear('-22,5! 0,20 23,4! 48,12 60,34 54,100 62,238! -62,238! -56,100 -60,36 -49,13', KAF, { sh: '26,0! 32,70 22,150 30,244! 90,244! 90,0!', folds: ['-36,150 -42,228', '-6,160 -8,230', '-40,84 -22,96'] });
      const D = dk(T.blue, .15); line('-23,7 0,23 24,6', D, 5, { even: 1 }); line('-1,22 -2,88', D, 9, { even: 1 }); line('-1,24 -2,86', T.white, 1.6, { even: 1 }); for (const y of [38, 54, 70]) dab(-1.5, y, 2.4, 2.4, T.white); for (const [y, w] of [[34, 15], [48, 18], [62, 15]]) for (const q of [-1, 1]) line([[q * 7 - 1, y], [q * w, y + 6], [q * 7 - 1, y + 11]], D, 2, { even: 1 });
      limb('-79,132! -80,146 -74,160 -62,158 -58,132!', k); line('-72,148 -72,156', k[2], 1.6); slv('-46,14 -60,24 -74,76 -84,136! -52,140! -46,92 -38,50', null);
    });
    cel('cdown', [30, 0, 100, 172], () => { limb('62,132! 62,152 68,161 78,156 80,132!', k); line('71,148 71,157', k[2], 1.6); slv('44,14 60,24 76,76 88,136! 56,140! 48,92 38,50', '66,20! 66,142! 110,142! 110,20!'); });
    cel('cup', [30, -80, 112, 110], () => { // the arm that holds the telephone to his ear
      paint('42,-76! 60,-78! 62,-8! 44,-6!', T.black, { coat: 0 }); line('44,-73 46,-10', mix(T.black, T.grey, .6), 2.2, { even: 1 }); dab(54, -69, 3, 3, T.grey);
      limb('64,6! 56,-14 46,-24 42,-34 48,-40 58,-38 68,-44 72,-30 78,2!', k, '66,-40! 66,8! 90,8! 90,-40!'); for (const y of [-36, -29, -22]) line([[46, y], [58, y + 1]], k[2], 1.8);
      slv('42,14 58,18 66,40! 60,4! 84,-4! 104,66 92,86 72,86 44,62', '80,0! 82,60 60,84! 120,100! 120,0!'); line('66,40 72,52', dk(KAF, .5), 2.4);
    });
    cel('ccap', [-54, -152, 76, -70], () => { // a soft cap in striped cloth, folded over to one side
      const D = '-41,-84! -44,-104 -36,-126 -12,-138 18,-140 48,-130 66,-108 68,-92 56,-88 48,-80! 20,-88 -14,-90'; paint(D, CAPC, { dir: 84, bw: 7 });
      inside(D, () => { for (let x = -50; x < 74; x += 15) { line([[x, -74], [x + 3, -110], [x + 14, -144]], T.yellow, 3, { even: 1 }); line([[x + 5, -74], [x + 8, -110], [x + 19, -144]], T.white, 1.2, { even: 1 }); } paint('40,-134! 42,-110 50,-78! 90,-78! 90,-140!', dk(CAPC, .42), { coat: .3 }); });
      line(D, T.black, 3, { closed: 1 }); line('-6,-138 20,-124 42,-110 50,-82', T.black, 2.4);
    });
  }
};
const granPaint = WHO.gran.paint; // here nobody sits in front of her, so she has a wrapper and slippers
WHO.gran.paint = function (k) {
  granPaint.call(this, k);
  cel('cwrap', [-76, 180, 80, 344], () => { for (const x of [-26, 26]) paint([[x - 24, 322, 1], [x + 14, 320, 1], [x + 16, 334, 1], [x - 27, 335, 1]], dk(T.earth, .5), { coat: 0 }); const D = '-60,190! 62,190! 58,270 54,324! -54,325! -58,270'; wear(D, T.green, { sh: '22,180! 30,330! 90,330! 90,180!', folds: ['-20,206 -26,316', '6,206 4,316'], print: () => { for (let y = 212; y < 324; y += 22) for (let x = -52 + (y % 4) * 5; x < 60; x += 20) dab(x, y, 3, 3, T.yellow); } }); });
};
function person(n, x, y, z, p, o = {}) {
  on(x, y, 0, z, z, () => {
    paint('-62,0! 0,-7 66,0! 40,7 -40,7', mix(T.red, T.black, .5), { coat: 0 });
    if (n === 'you') return drawPerson(n, p); const K = WHO[n], q = { ...FACE, ...p, K }; CELS = K.cels;
    on(0, n === 'mum' ? -316 : -330, 0, 1, 1, () => { if (n === 'gran') put('cwrap'); put('cbody'); if (n === 'dad' && !o.phone) put('cdown'); on(0, -4, q.hr || 0, K.hs, K.hs, () => { kidHead(q, q.L); if (n === 'dad' && o.cap) put('ccap'); }); if (n === 'dad' && o.phone) put('cup'); });
  });
}
function planHome(iw, ih) {
  if (iw > ih * 1.15) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), x = W - 440, f = 366; return { wide: 1, W, H, k: iw / W, x0: 34, x1: x - 26, low: 300, gap: 32, z: 100, head: [24, 38, 1.5, 33], say: [25, 107, 1.12, 24, x - 50], foot: f, s: .58, at: { mum: x + 72, you: x + 168, dad: x + 270, gran: W - 44 }, door: [W - 94, f - 266], hook: [x + 50, 66], win: [x + 108, 50, 118, 128] }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = (W - 360) / 2, f = H - 26, s = .5 + e * .0006; return { W, H, k: iw / W, x0: o + 34, x1: o + 340, low: 292 + e * .3, gap: 31 + e * .035, z: 96 + e * .06, head: [o + 14, 32, 1.52, 33 + e * .02], say: [o + 15, 97 + e * .09, 1.12, 24 + e * .02, 330], foot: f, s, at: { mum: o + 60, you: o + 146, dad: o + 226, gran: W - 24 - o * .4 }, door: [W - 60 - o * .8, f - 238 - e * .25], hook: [o + 37, 340 + e * .42], win: [o + 104, 338 + e * .36, 84, 104 + e * .2] };
}
const sizeOf = (n, L) => ({ mum: .94, you: .8, dad: 1.06, gran: .92 })[n] * L.s;
function room(L) {
  const { W, H, foot } = L, floor = foot - 20, bg = cvs(W, H, SC), R = (x, y, a, b, c, o) => paint(rect(x, y, a, b, o?.k ?? 0), c, o); reseed(12);
  R(0, 0, W, H, WALL, { dir: 86, bw: 20, coat: 1.4 }); const fl = mix(T.red, T.earth, .45); R(-4, floor, W + 8, H - floor + 8, fl, { dir: 1, bw: 8, coat: 1.4 }); R(-4, floor - 7, W + 8, 7, dk(T.earth, .3), { dir: 1, coat: .3 }); line([[0, floor], [W / 2, floor + 1], [W, floor]], T.black, 1.8, { even: 1 });
  // the window: sliding glass, the neighbours' roof and a mango tree, curtains tied back
  const [x, y, w, h] = L.win; R(x, y, w, h, lt(mix(T.blue, T.grey, .6), .45), { dir: 3 });
  inside(rect(x, y, w, h), () => { const b = y + h; R(x + w * .42, b - h * .34, w * .7, h * .4, lt(T.yellow, .6)); paint([[x + w * .36, b - h * .34, 1], [x + w * .5, b - h * .52, 1], [x + w * 1.1, b - h * .52, 1], [x + w * 1.1, b - h * .34, 1]], T.red); R(x + w * .7, b - h * .22, w * .13, h * .13, T.blue, { coat: 0 }); line([[x + w * .24, b], [x + w * .25, b - h * .4]], dk(T.earth, .3), 5); for (const [a, c, r] of [[.2, .5, .2], [.34, .42, .15], [.12, .38, .14]]) dab(x + w * a, b - h * c, w * r, h * r * .8, lt(T.green, .12)); });
  line([[x + w / 2, y], [x + w / 2, y + h]], T.white, 4, { even: 1 }); line(rect(x, y, w, h), T.white, 6, { closed: 1, even: 1 }); line(rect(x - 3, y - 3, w + 6, h + 6), T.black, 1.6, { closed: 1, even: 1 });
  const cu = mix(T.green, T.white, .22); for (const s of [0, 1]) { const X = s ? x + w + 9 : x - 9, d = s ? -1 : 1, D = [[X, y - 7, 1], [X + d * w * .3, y - 7, 1], [X + d * w * .22, y + h * .4], [X + d * 5, y + h * .62], [X + d * 11, y + h + 10, 1], [X, y + h + 10, 1]]; wear(D, cu, { line: 2, folds: [[[X + d * w * .1, y], [X + d * 5, y + h * .55]]], fw: 1.6 }); }
  line([[x - 15, y - 8], [x + w + 15, y - 8]], dk(T.earth, .4), 4, { even: 1 });
  // the door, open on a lit room
  const [dx, dy] = L.door; R(dx, dy, W - dx + 6, floor - dy, lt(T.yellow, .72), { coat: .6 }); R(dx - 7, dy - 8, W - dx + 12, 8, T.green, { dir: 1, coat: .6 }); R(dx - 7, dy - 8, 8, floor + 8 - dy, T.green, { coat: .6 }); line([[dx + 1, dy], [dx + 1, floor]], T.black, 1.8); line([[dx - 7, floor], [dx - 7, dy - 8, 1], [W, dy - 8]], T.black, 2.2, { even: 1 });
  const [hx, hy] = L.hook; R(hx - 15, hy - 14, 30, 9, dk(T.earth, .25), { dir: 1, coat: .4 }); line(rect(hx - 15, hy - 14, 30, 9), T.black, 1.6, { closed: 1, even: 1 }); dab(hx, hy - 8, 4, 4, T.yellow);
  const [ax, ay, z, hl] = L.head, h2 = 'mother or father in Yorùbá?', z2 = Math.min(z, z * 334 / handW(h2, z)); handText('How do you say', ax, ay, z2, T.black, 2.5); handText(h2, ax, ay + hl, z2, T.black, 2.5);
  rough(bg, SC, 1); return bg;
}

// A copy of story/paint/people.js for this film (drawPerson also takes `mid`).
// The three people of the story and how each is put together. Coordinates are from the neck joint, as in window/paint: the child is the
// window game's working child (design 3), with legs, a lap and three sets of clothes. The mother is the one from yoruba/brother-sister, on
// her feet. The old man is new. The two grown-ups are always seen turned to the right (drawn left, then flipped), so their shade is painted on
// the side that will be on the right.
'use strict';
// The working child's face and hair, unchanged.
const KID3 = {
    name: 'Top bunch and beads', age: 5, kind: 'girl',
    look: 'Big forehead, small chin, large steady eyes, a small full mouth.',
    k: ['#6e4129', '#48271a', '#20110c', '#9a6442'], hs: 1, F: { X: -30, Y: -41, w: 8.2, h: 6.4, up: 1.2, fold: 1 }, N: { X: 10, Y: -41, w: 10.4, h: 7, up: 1.4, fold: 1 }, ir: 5.7, brow: ['-10,1.6 -2,-2 9,.4', 2.8, -15], mouth: [-11, -12], m: { w: 8.6, up: 4.6, lo: 6.6, bow: .45, tint2: .32 },
    bits: [['cpuffS', 2, -110, 8, .5, 0], ['cbobY', -5, -112, 0, 0, 1], ['cbobG', 4, -114, 0, 0, 1], ['cbobP', 11, -110, 0, 0, 1], ['cbead', -43, -73, 3, .9, 1], ['cbead', 43, -72, -4, 1.1, 1]],
    paint(k) {
      puff('cpuffS', 13, 21); bob('cbobY', T.yellow, 4.6); bob('cbobG', lt(T.green, .25), 4.4); bob('cbobP', PINK, 4.4); tail('cbead', 42, 5, [PURPLE, lt(T.blue, .5), LILAC, T.white, PURPLE]);
      cel('chead', [-58, -124, 66, 14], () => {
        skull(k, '-36,-92 -46,-74 -46,-56 -42,-45 -45,-32 -39,-15 -24,-1 -11,3 3,0 21,-10 35,-26 42,-48 47,-74 34,-98 0,-109', '33,-100! 37,-82 30,-62 35,-44 25,-26 8,-9 -2,8! 70,10! 70,-100!', '-42,-84 -46,-70 -46,-56 -42,-45 -45,-32 -39,-15 -24,-1 -11,3 3,0 21,-10 35,-26', '-28,-74 -10,-81 8,-77');
        nose(k, -14, -25, 7.4, 9, .2);
        const C = '-42,-80! -34,-89 -18,-88 0,-90 17,-87 30,-78 38,-62! 42,-50! 50,-54 53,-74 45,-96 24,-110 0,-114 -24,-109 -39,-95'; paint(C, mix(k[0], k[1], .55), { coat: 0 });
        inside(C, () => { for (const d of ['-42,-79 -30,-97 -2,-113', '-32,-87 -21,-100 0,-114', '-20,-87 -12,-100 2,-114', '-8,-88 -3,-101 4,-114', '5,-88 7,-101 6,-114', '17,-86 18,-100 8,-114', '28,-79 30,-96 12,-113', '37,-68 42,-88 18,-112', '43,-54 54,-78 26,-111']) row(d, 7.8); });
        line('-42,-82 -39,-95 -24,-109 0,-114 24,-110 45,-96 53,-74 49,-54', HAIR, 2.4, { even: 1 }); ear(k, 41, -38, .96, 'stud');
      });
    }
};
const SHOE = T.red, INKP = '#1b1210';
// an arm in two pieces along +x; col: the sleeve, if it covers that piece
function armPart(n, k, L, a, b, col) {
  const D = [[-4, -a], [L * .4, -a * 1.05], [L + 3, -b, 1], [L + 3, b, 1], [L * .4, a * 1.05], [-4, a]];
  for (const lit of [1, 0]) cel(n + (lit ? '' : 'd'), [-a - 3, -a - 6, L + 8, a + 6], () => {
    const base = col ? (lit ? col : dk(col, .22)) : lit ? k[0] : mix(k[0], k[1], .55), low = col ? dk(col, .34) : k[1], ink = col ? T.black : k[2]; paint(D, base, { dir: 3, bw: 6 });
    inside(D, () => { paint([[-12, a * .22, 1], [L * .5, a * .32], [L + 8, 1, 1], [L + 8, 30, 1], [-12, 30, 1]], low, { coat: 0 }); if (lit && !col) stroke([[2, -a * .5], [L * .5, -a * .5], [L - 4, -b * .5]], k[3], 4, { dry: .6 }); });
    line([[-2, -a], [L * .4, -a * 1.05], [L + 3, -b]], ink, 2.8, { t0: .3, t1: .8 }); line([[-2, a], [L * .4, a * 1.05], [L + 3, b]], ink, 3.2, { t0: .3, t1: .8 }); if (col) line([[L + 2, -b], [L + 3, b]], ink, 2.6, { even: 1 });
  });
}
function handCels(k) { // hands along +x from the wrist, as in window/paint/child.js
  const H = (n, fn) => cel('h_' + n, [-8, -22, 36, 22], fn), pl = mix(k[0], T.white, .28);
  const fing = (x, y, r, l, w, c) => at(x, y, 1, r, () => { const D = [[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]]; paint(D, c || k[0], { coat: 0 }); line(D, k[2], 2, { even: 1 }); });
  const palm = (c, s) => { const D = '-5,-7 6,-9.5 15,-7.5 17,0 15,8 5,9.5 -5,7'; paint(D, c || k[0], { coat: .4 }); if (s) inside(D, () => paint('-8,2! 18,3! 18,16! -8,16!', k[1], { coat: 0 })); line('-5,-7 6,-9.5 14,-8', k[2], 2.4); line('-5,7 5,9.5 14,8', k[2], 2.8); };
  H('open', () => { fing(4, -7, -58, 14, 3); fing(13, -6, -22, 16, 2.8); fing(15, -2, -6, 18, 2.8); fing(15, 3, 9, 16.5, 2.7); fing(12, 7, 26, 13, 2.5); palm(null, 1); });
  H('grip', () => { palm(null, 1); fing(12, 5, 18, 12, 3); fing(13, 1, 6, 13, 3); fing(13, -3, -6, 12, 3); fing(4, -7, -20, 17, 3.4); });
  H('up', () => { fing(3, 7, 74, 12, 3, pl); fing(12, 6, 30, 15, 2.7, pl); fing(15, 2, 10, 17, 2.8, pl); fing(15, -3, -10, 16, 2.7, pl); fing(12, -7, -30, 13, 2.5, pl); palm(pl); line('2,-3 8,0 7,6', k[1], 1.8); });
  H('fist', () => { const D = '-5,-7 5,-11 16,-10 20,-2 18,8 8,11 -5,7'; paint(D, k[0], { coat: .4 }); inside(D, () => paint('-8,3! 26,3! 26,20! -8,20!', k[1], { coat: 0 })); line(D, k[2], 2.6, { closed: 1, even: 1 }); for (const y of [-5, -.5, 4]) line([[10, y], [19, y]], k[2], 1.8); fing(4, -7, 40, 12, 3); });
  H('flat', () => { fing(5, -7, -34, 11, 2.8); fing(14, -4.5, -3, 16, 2.6); fing(15, -.5, 0, 17.5, 2.6); fing(14, 3.4, 3, 16, 2.6); fing(12, 6.6, 8, 13, 2.4); palm(null, 1); });
}
function legCels(k, L1, L2, w) {
  const P = (n, L, a, b) => cel(n, [-a - 3, -a - 5, L + 8, a + 5], () => { const D = [[-5, -a], [L * .4, -a], [L + 3, -b, 1], [L + 3, b, 1], [L * .4, a * 1.04], [-5, a]]; paint(D, k[0], { dir: 3, bw: 6 }); inside(D, () => paint([[-9, -a * .1, 1], [L * .5, -a * .2], [L + 8, -b * .1, 1], [L + 8, -30, 1], [-9, -30, 1]], k[1], { coat: 0 })); line([[-3, -a], [L * .4, -a], [L + 3, -b]], k[2], 3); line([[-3, a], [L * .4, a * 1.04], [L + 3, b]], k[2], 2.8); });
  P('thigh', L1, w, w * .8); P('shin', L2, w * .82, w * .56);
}
// a foot, toes to the left, the ankle at 0,0
const foot = (n, k, slip) => cel(n, [-34, -12, 20, 28], () => { limb('9,-8! 13,8 9,18 -18,18 -25,11 -12,4 -8,-8!', k); if (slip) { paint('15,14! 13,21! -26,22! -28,15! -10,16', slip, { coat: 0 }); line('15,14 13,22 -26,23 -28,16', INKP, 2); line('5,2 -6,5 -17,16', slip, 5, { even: 1 }); } });

const FLIPSH = '-70,-140! -20,-140! -16,-104 -24,-74 -17,-46 -22,-24 -8,-4 2,16! -70,16!'; // the dark side of a head that will be flipped
const CAST = {
  kid: { sh: [31, 20], hip: [14, 128], arm: [50, 46], leg: [84, 80], hs: 1.04, foot: 312,
    k: KID3.k, face: KID3,
    clothes: {
      play: { torso: 'tplay', skirt: 'splay', lap: 'lplay', sleeve: 'cplay' }, towel: { torso: 'ttowel', skirt: null, sleeve: null }, yellow: { torso: 'tyel', skirt: null, sleeve: 'cyel' }, bath: { torso: 'tbare', skirt: null, sleeve: null },
    },
    cels(k) {
      KID3.paint(k); faceCels(KID3); armPart('ua', k, 52, 9.5, 8); armPart('fa', k, 48, 8.5, 6.6); handCels(k); legCels(k, 84, 80, 13.5); foot('foot', k, SHOE); foot('bare', k);
      cel('tplay', [-62, -22, 62, 116], () => { neckSkin(k); wear(TEE, LILAC, { sh: '14,0! 18,36 12,70 18,110! 60,110! 60,0!' }); wear('-24,34! 24,34! 37,72 39,112! -39,112! -37,72', PURPLE, { sh: '10,30! 16,114! 60,114! 60,30!' }); for (const s of [-1, 1]) wear([[s * 14, 6, 1], [s * 24, 6, 1], [s * 24, 38, 1], [s * 13, 38, 1]], PURPLE, { line: 2.2 }); for (const s of [-1, 1]) wear([[0, 17, 1], [s * 7, 12], [s * 17, 1, 1], [s * 30, 8], [s * 26, 24], [s * 9, 27]], lt(LILAC, .2), { line: 2.2 }); dab(-17, 41, 2.6, 2.6, T.white); });
      cel('splay', [-66, 92, 68, 192], () => { wear('-38,100! 38,100! 60,178! 24,184 -14,180 -58,181!', PURPLE, { sh: '6,98! 16,190! 74,190! 60,98!', folds: ['-22,112 -36,172', '-4,112 -7,173', '16,112 26,173'], fw: 2.4 }); });
      cel('lplay', [-104, 86, 58, 168], () => { wear('-36,94! 38,96! 46,140 40,158! -20,160 -92,154! -100,134 -90,120! -48,112', PURPLE, { sh: '-90,146! -20,140 20,120 28,90! 60,90! 60,170! -100,170!', folds: ['-30,108 -56,124 -84,130', '2,112 -20,132 -44,142'], fw: 2.4 }); });
      cel('cplay', [-20, -14, 26, 28], () => { wear('-15,-4 0,-11 17,-2 21,14 10,22 -6,23 -16,12', LILAC, { line: 3 }); line('-15,14 -4,24 12,22 21,14', PURPLE, 4, { even: 1 }); });
      cel('ttowel', [-62, -22, 62, 214], () => { limb('-13,-20! -12,-2 -34,10 -42,30 -40,60! 40,60! 42,30 34,10 12,-2 13,-20!', k, '6,-24! 10,4 6,64! 50,64! 50,-24!'); const D = '-42,46! 0,53 41,45! 45,110 50,208! 0,212 -50,208! -46,110'; wear(D, T.white, { dark: mix(T.white, T.grey, .75), sh: '10,40! 16,214! 70,214! 70,40!', print: q => { for (const y of [188, 197]) line([[q[0], y], [q[2], y]], T.blue, 5, { even: 1 }); }, folds: ['-26,62 -30,180', '-2,62 0,186'], fw: 2.4 }); wear('22,44! 38,43! 42,74 28,88 24,70', T.white, { line: 2.4, dark: mix(T.white, T.grey, .75), sh: '34,40! 34,92! 50,92! 50,40!' }); });
      cel('tbare', [-52, -22, 52, 96], () => limb('-13,-20! -12,-2 -32,8 -42,26 -38,60 -38,90! 38,90! 38,60 42,26 32,8 12,-2 13,-20!', k, '6,-24! 10,4 14,40 8,94! 60,94! 60,-24!'));
      const Y = lt(T.yellow, .1); cel('tyel', [-66, -22, 66, 184], () => { neckSkin(k); wear(GOWN, Y, { sh: GSH, folds: ['-20,72 -28,120 -34,170', '4,72 2,120 8,170', '24,74 34,130'], fw: 3 }); line('-37,67 0,73 36,66', T.white, 5, { even: 1 }); for (const s of [-1, 1]) wear([[0, 17, 1], [s * 7, 13], [s * 17, 2, 1], [s * 29, 9], [s * 24, 24], [s * 8, 27]], T.white, { line: 2.2 }); });
      cel('cyel', [-20, -14, 26, 28], () => { wear('-15,-4 0,-11 17,-2 21,14 10,22 -6,23 -16,12', Y, { line: 3 }); line('-15,14 -4,24 12,22 21,14', T.white, 4, { even: 1 }); });
      cel('grain', [-24, -16, 6, 2], () => { for (const [x, y, r] of [[-19, -7, 30], [-1, -4, -20]]) { dab(x, y, 3.6, 2, INKP, r); dab(x, y, 2.8, 1.4, '#fbf6e8', r); } }, { relief: 0 });
      cel('kspoon', [-12, -52, 12, 14], () => { line('0,10 0,-30', mix(T.grey, T.black, .5), 6, { even: 1 }); paint('-8,-38 0,-49 8,-38 0,-28', lt(T.grey, .2), { coat: 0 }); line('-8,-38 0,-49 8,-38 0,-28', INKP, 2.2, { closed: 1 }); }, { relief: 0 });
      cel('dust', [-46, -80, 46, 6], () => { const c = mix(T.earth, T.white, .25); for (const [x, y, a, b, r] of [[-30, -22, 7, 3.4, 20], [-22, -14, 5, 2.4, -10], [14, -16, 6, 3, -20], [-8, -74, 6, 2.6, 10]]) dab(x, y, a, b, c, r); }, { relief: 0 });
    } },
  mum: { sh: [40, 26], hip: [18, 205], arm: [84, 78], leg: [150, 148], hs: .98, foot: 526,
    k: ['#8d5835', '#5d3623', '#2b1812', '#ba8152'],
    face: { hs: .98, F: { X: -30, Y: -47, w: 7.6, h: 4.8, up: 3, fold: 1 }, N: { X: 11, Y: -47, w: 9.6, h: 5.2, up: 3.4, fold: 1 }, ir: 4.5, brow: ['-11,3.4 -1,-3.4 11,1.4', 2.6, -14], mouth: [-10, -11], m: { w: 12.4, up: 4, lo: 7.4, bow: .3, tint: .3, tint2: .4 }, bits: [] },
    clothes: { day: { torso: 'tday', skirt: 'sday', sleeve: null } },
    cels(k) {
      const J = mix(T.blue, T.grey, .3), S = mix(T.yellow, T.red, .45); this.face.k = k;
      cel('chead', [-60, -132, 84, 18], () => {
        const B = '40,-92 58,-96 72,-82 70,-60 54,-52 40,-62'; paint(B, HAIR, { coat: 0 }); inside(B, () => { for (const d of ['44,-88 58,-84 66,-62', '42,-76 54,-72 58,-54']) line(d, HLIT, 1.4); });
        skull(k, '-28,-94 -40,-78 -42,-60 -38,-48 -44,-35 -37,-15 -21,4 -9,8 5,5 21,-9 35,-29 41,-52 43,-76 31,-98 0,-106', FLIPSH, '-35,-86 -40,-76 -42,-60 -38,-48 -44,-35 -37,-15 -21,4 -9,8 5,5 21,-9 35,-29', '-8,-83 8,-81 22,-74');
        nose(k, -12, -27, 9.6, 14, -.4); const C = '-34,-86! -26,-93 -8,-91 14,-90 28,-78 35,-58! 41,-46! 50,-54 54,-78 45,-102 24,-117 -4,-119 -26,-111 -37,-98'; paint(C, HAIR, { coat: 0 }); inside(C, () => { for (const d of ['-22,-92 -8,-108 30,-104 54,-80', '-8,-91 10,-102 34,-96 52,-70', '8,-90 26,-92 42,-80 50,-62']) line(d, HLIT, 1.6); }); ear(k, 39, -40, 1, 'hoop');
      });
      faceCels(this.face); armPart('ua', k, 88, 15, 13, J); armPart('fa', k, 80, 11.5, 8.5); handCels(k); legCels(k, 150, 148, 16); foot('foot', k, T.black);
      cel('tday', [-70, -26, 70, 222], () => { limb('-14,-24! -13,-2 -24,12 0,26 24,12 14,-2 15,-24!', k, '-2,-26! -5,4 0,28! -40,28! -40,-26!'); wear('-20,5! 0,24 21,4! 42,10 54,40 48,100 52,170 56,216! -52,216! -50,170 -44,100 -46,40 -38,11', J, { sh: '-18,0! -26,50 -14,110 -22,222! -80,222! -80,0!', folds: ['0,26 0,120 1,212', '20,150 40,164', '14,110 36,118'] }); for (const s of [-1, 1]) wear([[0, 25, 1], [s * 9, 14], [s * 20, 1, 1], [s * 32, 10], [s * 14, 34, 1]], lt(J, .3), { line: 2.2 }); for (const y of [60, 96, 132, 168]) dab(5, y, 2.6, 2.6, T.white); line('-22,8 -26,40 -22,92', T.yellow, 6, { even: 1 }); for (let y = 24; y < 90; y += 8) line([[-27, y], [-22, y]], T.black, 1.2, { even: 1 }); });
      cel('sday', [-78, 196, 78, 420], () => wear('-50,206! 54,206! 62,300 70,408! 0,416 -68,410! -58,300', S, { sh: '-18,200! -28,420! -90,420! -90,200!', folds: ['-20,226 -30,396', '6,226 8,400', '30,226 44,390'], fw: 3.4 }));
    } },
  elder: { sh: [44, 28], hip: [20, 196], arm: [84, 76], leg: [120, 120], hs: 1, foot: 340,
    k: ['#54362a', '#35211b', '#1a100e', '#805640'],
    face: { hs: 1, F: { X: -23, Y: -52, w: 7.4, h: 3.6, up: -1.2, fold: 1 }, N: { X: 8, Y: -52, w: 9, h: 3.8, up: -1, fold: 1 }, ir: 3.8, brow: ['-11,1.4 -2,-1.4 11,1.6', 4.6, -13], browCol: mix(T.white, T.grey, .5), mouth: [-9, -11], m: { w: 14.6, up: 3, lo: 4.6, bow: .3, tint: .2, tint2: .26 }, bits: [] },
    clothes: { day: { torso: 'tday', skirt: null, sleeve: null } },
    cels(k) {
      const W = mix(T.white, T.yellow, .12), N = mix(T.grey, T.blue, .3); this.face.k = k;
      cel('chead', [-60, -146, 76, 30], () => {
        ear(k, 40, -46, 1.15);
        skull(k, '-26,-100 -36,-82 -37,-64 -33,-52 -38,-38 -33,-16 -28,4 -14,15 2,14 18,2 29,-22 36,-50 41,-78 30,-102 0,-110', FLIPSH, '-33,-90 -36,-80 -37,-64 -33,-52 -38,-38 -33,-16 -28,4 -14,15 2,14 18,2 29,-22 36,-50', '-4,-88 10,-86 24,-80');
        const s = mix(k[1], k[2], .5); line('4,-30 13,-22 14,-13', s, 2.4); line('-25,-30 -28,-22 -27,-14', s, 2.2); line('24,-55 32,-58', s, 1.6); line('24,-50 32,-49', s, 1.6); line('-24,-76 -8,-79 12,-76', s, 1.6); line('-20,-84 -4,-87 14,-84', s, 1.5); nose(k, -11, -29, 9.6, 15, 1);
        // a short white beard, along the jaw and under the mouth, leaving the lips clear
        const G = mix(T.white, T.grey, .35), D = '-35,-22! -28,-13 -24,-2 -10,2 6,0 18,-10 27,-26 34,-44! 38,-40 34,-14 22,8 4,20 -14,21 -30,8!'; paint(D, G, { coat: .3, dir: 70 }); inside(D, () => { for (let i = 0; i < 60; i++) { const x = rr(-36, 36), y = rr(-40, 20); line([[x, y], [x + rr(-1.5, 1.5), y + rr(4, 7)]], i % 2 ? T.white : mix(T.grey, T.black, .15), 1.3, { even: 1 }); } });
        const C = mix(T.blue, T.black, .15), H = '-38,-88! -42,-112 -24,-132 4,-138 38,-134 60,-116 62,-98 46,-86! 24,-94 -8,-96'; paint(H, C, { dir: -14 }); inside(H, () => { paint('-50,-80! -22,-90 -24,-112 -10,-142! -60,-142!', dk(C, .4), { coat: .4 }); for (let i = 0; i < 5; i++) line([[-40, -92 - i * 9], [4, -101 - i * 9], [60, -92 - i * 9]], lt(C, .4), 1.6, { even: 1 }); }); line('14,-96 26,-116 60,-114', dk(C, .6), 2.6); line(H, T.black, 2.8, { closed: 1 });
      });
      faceCels(this.face); armPart('ua', k, 88, 19, 21, W); armPart('fa', k, 78, 10, 7.6); handCels(k);
      cel('tday', [-150, -26, 100, 346], () => { // on a wooden chair, knees to the left
        const w = mix(T.earth, T.black, .25), leg = (x, y, h) => { paint([[x, y, 1], [x + 9, y, 1], [x + 8, y + h, 1], [x + 1, y + h, 1]], w, { coat: .4 }); line([[x, y], [x + 1, y + h]], T.black, 2); line([[x + 9, y], [x + 8, y + h]], T.black, 2.4); };
        leg(66, 60, 272); leg(-70, 214, 118); leg(-44, 214, 104); for (const y of [70, 104, 138]) { paint([[44, y, 1], [76, y - 2, 1], [76, y + 14, 1], [44, y + 15, 1]], lt(w, .15), { coat: .3 }); line([[44, y + 15], [76, y + 14]], T.black, 2.2); } wear('-84,204! 78,202! 82,220! -84,222!', lt(w, .12), { line: 2.6 });
        for (const [x, d] of [[-84, 1], [-116, 0]]) { const c = d ? dk(N, .22) : N; wear([[x - 15, 206, 1], [x - 17, 262], [x - 13, 312, 1], [x + 14, 312, 1], [x + 19, 262], [x + 22, 200, 1]], c, { sh: [[x - 6, 200, 1], [x - 4, 316, 1], [x - 40, 316, 1], [x - 40, 200, 1]] }); limb([[x + 10, 308, 1], [x + 13, 324], [x + 9, 333], [x - 22, 333], [x - 28, 326], [x - 12, 318], [x - 8, 308, 1]], k); paint([[x + 15, 330, 1], [x + 13, 338, 1], [x - 30, 339, 1], [x - 31, 331, 1]], mix(T.earth, T.black, .4), { coat: 0 }); line([[x + 2, 314], [x - 8, 320], [x - 20, 331]], mix(T.earth, T.black, .4), 6, { even: 1 }); }
        wear('46,166! 60,190 56,214! -60,218 -128,214! -136,190 -122,170! -70,160', N, { sh: '-130,206! -60,200 0,196 60,200! 60,226! -140,226!', folds: ['20,186 -40,186 -100,184'] });
        limb('-15,-24! -15,-2 -26,14 0,30 26,14 15,-2 16,-24!', k, '-4,-26! -7,4 0,30! -44,30! -44,-26!'); wear('-22,8! 0,36 23,7! 46,14 58,46 52,110 58,186! 30,198 -30,204 -74,196! -58,150 -46,100 -50,46 -42,15', W, { dark: mix(W, T.grey, .8), sh: '-20,0! -30,60 -18,120 -40,206! -100,206! -100,0!', folds: ['10,120 6,180', '30,110 34,176', '-20,140 -36,184'] }); line('-22,8 0,37 23,7', T.blue, 4, { even: 1 }); line('0,37 1,84', T.blue, 3.4, { even: 1 }); for (const y of [52, 66, 80]) dab(6, y, 2.2, 2.2, T.blue);
      });
      cel('fan', [-34, -72, 34, 12], () => { line('0,8 0,-14', mix(T.earth, T.black, .3), 6, { even: 1 }); const D = '-4,-10! -26,-26 -30,-48 -16,-66 4,-69 24,-58 30,-40 20,-20 4,-10!', c = mix(T.yellow, T.earth, .3); paint(D, c, { coat: .3 }); inside(D, () => { for (let i = -6; i <= 6; i++) { line([[i * 6 - 40, -72], [i * 6 + 30, 0]], dk(c, .25), 2.4, { even: 1 }); line([[i * 6 + 40, -72], [i * 6 - 30, 0]], T.red, 1.8, { even: 1 }); } }); line(D, T.black, 2.8, { closed: 1 }); });
    } }
};
function faceCels(K) { const k = K.k; eye('cF', k, K.F, K.ir); eye('cN', k, K.N, K.ir); cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, K.ir, K.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, K.ir * .56, K.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 }); cel('cbrow', [-16, -8, 16, 8], () => stroke(K.brow[0], K.browCol || k[2], K.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 }); lips(k, K.m); }
function castCels(who) { as(who + ':', () => { const c = CAST[who]; c.cels(c.k); }); }

const POSE = { x: 0, y: 0, s: .5, rot: 0, lean: 0, hr: 4, hx: 0, hy: 0, up: 0, mouth: 'calm', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, gx: -.5, gy: .1, hF: 'flat', hN: 'flat', rF: null, rN: null, bend: 1, bendN: -1, kF: 1, kN: 1, aF: 0, aN: 0, wear: '', lap: 0, dust: 0, feet: 1, legs: 1, grain: 0, hold: '', holdR: 0, run: 0, ph: 0 };
/** Standing at ease: hands, ankles. Everything a pose can say is a number that travels or a drawing that is swapped. */
const standing = (who) => { const c = CAST[who], [w, h] = c.sh, L = c.arm[0] + c.arm[1], [p, q] = c.hip, a = c.leg[0] + c.leg[1]; return { ...POSE, fx: -w - 12, fy: h + L * .92, nx: w + 14, ny: h + L * .92, lx: -p - 4, ly: q + a, rx: p + 5, ry: q + a, wear: who === 'kid' ? 'play' : 'day', gx: -.4 }; };
function ik(sx, sy, tx, ty, L1, L2, bend) { // two bones, with a little give when the reach is long
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, k = Math.min(1.45, Math.max(1, d / (L1 + L2 - 1))); L1 *= k; L2 *= k; d = Math.max(d, Math.abs(L1 - L2) + 1);
  const a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), A = a + c * bend, ex = sx + Math.cos(A) * L1, ey = sy + Math.sin(A) * L1; return { A, ex, ey, B: Math.atan2(ty - ey, tx - ex), k };
}
const DG = 57.2958;
function headOn(c, p, L) {
  const K = c.face, bit = z => { for (const [n, x, y, r, sw, front] of K.bits) if (front === z) on(x, y, r + L.a * sw, 1, 1, () => put(n)); };
  bit(0); put('chead'); bit(1);
  for (const [n, st0, e, b, br] of [['cF', p.eF, K.F, p.bF, p.brF], ['cN', p.eN, K.N, p.bN, p.brN]]) on(e.X, e.Y, 0, 1, 1, () => {
    const st = L.blink && !/happy|squeeze/.test(st0) ? 'shut' : st0;
    if (!/happy|shut|squeeze/.test(st)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); const q = st === 'wide' ? .86 : 1; on(p.gx * (e.w - K.ir) * .8, (st === 'half' ? 1.2 : .2) + p.gy * 1.9, 0, q, q, () => put('ciris')); g.restore(); }
    put(n + '_' + st); on(0, K.brow[2] - b * .85, br, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
  });
  on(K.mouth[0], K.mouth[1], 0, 1, 1, () => put('m_' + (L.say || p.mouth)));
}
/** Draws somebody. p: a pose; p.x, p.y is where the hips are on the picture; flip: turned to the right. L: { a: swing of loose plaits, blink,
 * say: the mouth of somebody speaking, breath }. part: 'all', or 'back' (all but the far arm) and 'arm' (that arm alone), to put something between. */
function drawPerson(who, p, L, flip = 1, part = 'all') {
  const c = CAST[who], w = c.clothes[p.wear], hy = c.hip[1], by = L.breath || 0;
  as(who + ':', () => on(p.x, p.y, p.rot, p.s * flip, p.s, () => on(0, -hy - p.up, 0, 1, 1, () => {
    const arm = (far) => {
      const sx = far ? -c.sh[0] : c.sh[0], r = p.lean * .0174533, X = sx * Math.cos(r) - (c.sh[1] - hy) * Math.sin(r), Y = hy + sx * Math.sin(r) + (c.sh[1] - hy) * Math.cos(r) + by;
      const tx = far ? p.fx : p.nx, ty = far ? p.fy : p.ny, q = ik(X, Y, tx, ty, ...c.arm, far ? p.bend : p.bendN), d = far ? '' : 'd', hr = (far ? p.rF : p.rN) ?? q.B * DG, k = c === CAST.kid ? .98 : 1.24;
      on(X, Y, q.A * DG, q.k, 1, () => put('ua' + d)); on(q.ex, q.ey, q.B * DG, q.k, 1, () => put('fa' + d)); if (far && p.hold) on(tx, ty, p.holdR, 1, 1, () => put(p.hold)); on(tx, ty, hr, k, Math.abs(hr) > 90 ? -k : k, () => put('h_' + (far ? p.hF : p.hN)));
      if (w.sleeve) on(X, Y - 2, p.lean + (q.A * DG - 90) * (c.sleeveTurn ?? .25), far ? -1 : 1, 1, () => put(w.sleeve));
    };
    if (part === 'arm') { arm(1); return; }
    if (p.legs && who !== 'elder') for (const near of [0, 1]) { const x = (near ? 1 : -1) * c.hip[0], q = ik(x, hy, near ? p.rx : p.lx, near ? p.ry : p.ly, ...c.leg, near ? p.kN : p.kF); on(x, hy, q.A * DG, q.k, 1, () => put('thigh')); on(q.ex, q.ey, q.B * DG, q.k, 1, () => put('shin')); on(near ? p.rx : p.lx, near ? p.ry : p.ly, (q.B * DG - 90) * .75 + (near ? p.aN : p.aF), 1, 1, () => put(p.feet ? 'foot' : 'bare')); }
    if (w.skirt && !p.lap) on(0, hy, p.lean * .3, 1, 1, () => on(0, -hy, 0, 1, 1, () => put(w.skirt)));
    on(0, hy, p.lean, 1, 1, () => on(0, -hy + by, 0, 1, 1, () => put(w.torso)));
    if (p.lap) put(w.lap);
    if (!p.mid) arm(0);
    on(0, hy, p.lean, 1, 1, () => on(p.hx, -hy - 4 + by + p.hy, p.hr - p.lean * .5, c.hs, c.hs, () => { headOn(c, p, L); if (p.dust) put('dust'); if (p.grain) put('grain'); }));
    if (p.mid) { p.mid(); arm(0); } if (part === 'all') arm(1); // mid: something held in front of the body, under both arms
  })));
}

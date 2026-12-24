// Copied from words/paint/boy.js, without that page's own things.
// The second child: the sixth design of artlab/r3-animated/kids.js (low cut, blue check shirt), put on the same limbs as the first.
'use strict';
const BOY6 = { name: 'Low cut',
    look: 'Broad face, straight brows, ears that stick out, a dry look.',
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
          }
};
CAST.boy = { sh: [31, 20], hip: [14, 128], arm: [50, 46], leg: [84, 80], hs: 1.04, foot: 312, k: BOY6.k, face: BOY6,
  clothes: { play: { torso: 'tplay', skirt: 'splay', lap: 'lplay', sleeve: 'cplay' }, bath: { torso: 'tbare', skirt: null, sleeve: null } },
  cels(k) {
    const N = dk(T.blue, .5), pr = checkCloth(T.blue, null, 9), low = mix(T.earth, T.yellow, .25);
    BOY6.paint(k); faceCels(BOY6); armPart('ua', k, 52, 9.5, 8); armPart('fa', k, 48, 8.5, 6.6); handCels(k); legCels(k, 84, 80, 13.5); foot('foot', k, N); foot('bare', k);
    cel('tplay', [-62, -22, 62, 120], () => { neckSkin(k); wear(TEE, T.white, { print: pr, sh: '14,0! 18,36 12,70 18,110! 60,110! 60,0!', folds: ['-26,84 -18,100', '8,88 2,104'], fw: 2.6 }); for (const s of [-1, 1]) wear([[0, 18, 1], [s * 8, 10], [s * 17, 1, 1], [s * 25, 12, 1], [s * 11, 27, 1]], lt(T.blue, .72), { line: 2.2 }); line('0,24 1,60 0,104', dk(T.blue, .3), 1.6, { even: 1 }); });
    cel('splay', [-56, 88, 56, 200], () => { wear('-37,98! 37,98! 44,186! 8,190! 1,136! -6,190! -44,186!', low, { sh: '8,96! 16,196! 60,196! 60,96!', folds: ['-24,112 -28,170', '22,112 28,170'], fw: 2.4 }); });
    cel('lplay', [-104, 86, 58, 168], () => { wear('-36,94! 38,96! 44,138 38,156! -20,158 -78,154! -84,134 -76,118! -44,112', low, { sh: '-90,146! -20,140 20,120 28,90! 60,90! 60,170! -100,170!', folds: ['-30,108 -50,124 -70,130'], fw: 2.4 }); });
    cel('cplay', [-20, -14, 26, 28], () => wear('-15,-4 0,-11 17,-2 21,14 10,22 -6,23 -16,12', T.white, { line: 3, print: pr }));
    cel('tbare', [-52, -22, 52, 96], () => limb('-13,-20! -12,-2 -32,8 -42,26 -38,60 -38,90! 38,90! 38,60 42,26 32,8 12,-2 13,-20!', k, '6,-24! 10,4 14,40 8,94! 60,94! 60,-24!'));
    cel('kspoon', [-12, -52, 12, 14], () => { line('0,10 0,-30', mix(T.grey, T.black, .5), 6, { even: 1 }); paint('-8,-38 0,-49 8,-38 0,-28', lt(T.grey, .2), { coat: 0 }); line('-8,-38 0,-49 8,-38 0,-28', INKP, 2.2, { closed: 1 }); }, { relief: 0 });
    cel('grain', [-24, -16, 6, 2], () => { for (const [x, y, r] of [[-19, -7, 30], [-1, -4, -20]]) { dab(x, y, 3.6, 2, INKP, r); dab(x, y, 2.8, 1.4, '#fbf6e8', r); } }, { relief: 0 });
    cel('dust', [-46, -80, 46, 6], () => { const c = mix(T.earth, T.white, .25); for (const [x, y, a, b, r] of [[-30, -22, 7, 3.4, 20], [-22, -14, 5, 2.4, -10], [14, -16, 6, 3, -20]]) dab(x, y, a, b, c, r); }, { relief: 0 });
  } };

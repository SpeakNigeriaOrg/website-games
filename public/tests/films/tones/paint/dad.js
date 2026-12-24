// Copied from story/paint/dad.js, unchanged, for the films that have him.
// The father of the dog's story: the mother's build and limbs, a long shirt and trousers, a short haircut. Always seen turned to the right
// (drawn left, then flipped), like the other grown-ups, so his shade is painted for it.
'use strict';
CAST.dad = { sh: [45, 28], hip: [20, 205], arm: [86, 80], leg: [150, 148], hs: 1, foot: 526,
  k: ['#6a4230', '#452a1f', '#1f120e', '#96664a'],
  face: { hs: 1, F: { X: -26, Y: -48, w: 7.6, h: 4.4, up: 1.4, fold: 1 }, N: { X: 9, Y: -48, w: 9.4, h: 4.7, up: 1.6, fold: 1 }, ir: 4.2, brow: ['-12,2 -2,-2.4 11,1.8', 4.2, -14], mouth: [-9, -11], m: { w: 13.4, up: 3.4, lo: 5.8, bow: .3, tint: .24, tint2: .3 }, bits: [] },
  clothes: { day: { torso: 'tday', skirt: 'sday', sleeve: null } },
  cels(k) {
    const J = mix(T.green, T.white, .3), N = mix(T.blue, T.black, .35); this.face.k = k;
    cel('chead', [-60, -136, 72, 26], () => {
      ear(k, 40, -44, 1.08);
      skull(k, '-27,-98 -37,-80 -39,-62 -35,-50 -40,-37 -34,-15 -26,5 -13,12 3,11 19,0 31,-24 38,-50 42,-77 30,-101 0,-109', FLIPSH, '-34,-88 -37,-80 -39,-62 -35,-50 -40,-37 -34,-15 -26,5 -13,12 3,11 19,0 31,-24', '-6,-84 8,-82 22,-76');
      nose(k, -11, -28, 9.6, 14, .4);
      const C = '-37,-78! -30,-89 -8,-93 14,-91 28,-82 35,-62! 42,-48! 48,-62 50,-86 38,-108 14,-118 -14,-116 -34,-104 -40,-90'; paint(C, HAIR, { coat: 0 }); inside(C, () => { for (const d of ['-30,-94 -8,-106 22,-104 42,-82', '-18,-104 6,-112 30,-104']) line(d, HLIT, 1.4); });
      line('-15,-19 -8,-21 0,-19', HAIR, 3.2);
    });
    faceCels(this.face); armPart('ua', k, 90, 17, 15, J); armPart('fa', k, 82, 13.5, 11, J); handCels(k); legCels([N, dk(N, .3), T.black, lt(N, .2)], 150, 148, 18); foot('foot', k, T.black);
    cel('tday', [-74, -26, 74, 222], () => { limb('-15,-24! -14,-2 -25,12 0,28 25,12 15,-2 16,-24!', k, '-2,-26! -5,4 0,30! -42,30! -42,-26!'); wear('-22,6! 0,30 23,5! 46,12 58,42 53,104 55,170 57,216! -54,216! -53,170 -50,104 -52,42 -42,13', J, { sh: '-18,0! -26,50 -14,110 -22,222! -84,222! -84,0!', folds: ['22,130 40,160', '18,170 40,190'] }); line('-22,7 0,31 23,6', T.yellow, 4.6, { even: 1 }); line('0,31 1,92', T.yellow, 4.2, { even: 1 }); for (const y of [46, 62, 78]) dab(0, y, 2.6, 2.6, T.white); });
    cel('sday', [-74, 196, 74, 322], () => wear('-54,206! 57,206! 63,308! 2,314 -60,308!', J, { sh: '-18,200! -22,320! -90,320! -90,200!', folds: ['-20,226 -24,300', '24,220 28,300'], fw: 3 }));
  } };
/** Both feet of somebody walking, soles on the ground: added to the pose by how far they have gone (p.ph) and how much they walk (p.go). */
const stride = (p) => { const u = p.go || 0; for (const [n, a] of [['l', p.ph], ['r', p.ph + Math.PI]]) { const x = n === 'l' ? -24 : 25; p[n + 'x'] = x + (Math.cos(a) * 74 - 0) * u; p[n + 'y'] = 503 - Math.max(0, Math.sin(a)) * 40 * u; } };

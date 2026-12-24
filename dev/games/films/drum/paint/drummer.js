// The drummer: a grown man in a printed tunic and a cap. Head and limbs from story/paint/dad.js and the old man's cap; the clothes are his own.
// Seen from the hips up, always turned to the right (drawn left, then flipped), so his shade is painted for it.
'use strict';
const ell = (r, k = .86, n = 16, x = 0, y = 0) => { const h = rnd() * 6.283; return Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * r * (1 + .03 * Math.sin(i * 2 + h)), y + Math.sin(i / n * 6.283) * r * k]); };
const CLOTH = mix(T.blue, T.white, .08), TRIM = T.yellow, PETAL = mix(T.white, T.yellow, .1);
const petals = (q) => { let r = 0; for (let y = q[1] + 10; y < q[3] + 16; y += 34, r++) for (let x = q[0] + (r % 2) * 20; x < q[2] + 20; x += 40) { for (let i = 0; i < 5; i++) { const a = i * 1.2566 + r; dab(x + Math.cos(a) * 7.6, y + Math.sin(a) * 7.6, 5.2, 4.2, PETAL, a * 57.3); } dab(x, y, 3.6, 3.6, TRIM); } };
CAST.drummer = { sh: [46, 30], hip: [20, 205], arm: [88, 82], leg: [150, 148], hs: 1, foot: 526, sleeveTurn: .92,
  k: ['#7a4a32', '#4e2f22', '#24140f', '#a5714f'],
  face: { hs: 1, F: { X: -26, Y: -48, w: 7.8, h: 4.6, up: 1.6, fold: 1 }, N: { X: 9, Y: -48, w: 9.6, h: 5, up: 1.8, fold: 1 }, ir: 4.2, brow: ['-12,2 -2,-2.4 11,1.8', 4, -14], mouth: [-9, -11], m: { w: 13, up: 3.6, lo: 6, bow: .3, tint: .24, tint2: .3 }, bits: [] },
  clothes: { day: { torso: 'tday', skirt: 'sday', sleeve: 'cday' } },
  cels(k) {
    this.face.k = k;
    cel('chead', [-60, -150, 76, 26], () => {
      ear(k, 40, -44, 1.08);
      skull(k, '-27,-98 -37,-80 -39,-62 -35,-50 -40,-37 -34,-15 -26,5 -13,12 3,11 19,0 31,-24 38,-50 42,-77 30,-101 0,-109', FLIPSH, '-34,-88 -37,-80 -39,-62 -35,-50 -40,-37 -34,-15 -26,5 -13,12 3,11 19,0 31,-24', '-6,-84 8,-82 22,-76');
      nose(k, -11, -28, 9.6, 14, .4);
      const S = '-36,-76! -28,-88 0,-90 26,-82 36,-62! 42,-50! 47,-64 46,-88 20,-100 -20,-100 -38,-90'; paint(S, HAIR, { coat: 0 });
      const H = '-39,-84! -42,-112 -26,-134 6,-141 40,-136 62,-116 60,-96 46,-82! 24,-92 -8,-94'; paint(H, CLOTH, { dir: -14 }); inside(H, () => { paint('-50,-76! -22,-88 -24,-112 -10,-146! -60,-146!', dk(CLOTH, .4), { coat: .4 }); line('-46,-91 -6,-101 26,-99 52,-88', TRIM, 7, { even: 1 }); for (let i = 0; i < 6; i++) dab(-30 + i * 17, -116 - (i % 2) * 7, 4.4, 4.4, PETAL); }); line('14,-100 26,-120 60,-114', dk(CLOTH, .6), 2.6); line(H, T.black, 2.8, { closed: 1 });
    });
    faceCels(this.face); armPart('ua', k, 92, 18, 15, CLOTH); armPart('fa', k, 84, 11, 8.6); handCels(k);
    cel('cday', [-30, -20, 34, 96], () => { const D = '-21,-6 -2,-15 20,-4 27,30 24,84! -20,86! -25,34'; wear(D, CLOTH, { line: 3.2, print: petals, sh: '6,-20! 12,40 8,92! 40,92! 40,-20!' }); line('-21,79 0,81 24,78', TRIM, 7, { even: 1 }); });
    cel('tday', [-78, -28, 78, 222], () => {
      limb('-15,-24! -14,-2 -25,12 0,28 25,12 15,-2 16,-24!', k, '-2,-26! -5,4 0,30! -42,30! -42,-26!');
      wear('-22,6! 0,30 23,5! 46,12 60,42 56,104 58,170 60,216! -57,216! -56,170 -53,104 -54,42 -42,13', CLOTH, { print: petals, sh: '-18,0! -26,50 -14,110 -22,222! -88,222! -88,0!', folds: ['24,130 42,160'] });
      line('-23,7 0,32 24,6', TRIM, 7, { even: 1 }); line('0,32 1,96', TRIM, 7, { even: 1 }); for (const y of [48, 66, 84]) dab(0, y, 2.8, 2.8, CLOTH);
      line('44,12 10,70 -34,140', T.red, 10, { even: 1 }); line('49,16 15,74 -29,144', INKP, 2, { even: 1 }); line('39,8 5,66 -39,136', INKP, 2, { even: 1 }); // the strap the drum hangs from
    });
    cel('sday', [-80, 196, 80, 332], () => wear('-57,206! 60,206! 68,322! 2,328 -66,322!', CLOTH, { print: petals, sh: '-18,200! -22,334! -96,334! -96,200!', folds: ['24,220 28,300'], fw: 3 }));
    // the stick, held at its straight end; it runs along +x and hooks down to a flat tip
    cel('stick', [-24, -14, 66, 40], () => { const d = '-18,3 10,-1 36,-3 50,6 52,24'; line(d, INKP, 11, { even: 1 }); line(d, mix(T.earth, T.yellow, .25), 6.4, { even: 1 }); paint('44,20! 60,20! 61,31! 43,31!', T.red, { coat: 0 }); line('44,20! 60,20! 61,31! 43,31!', INKP, 2.2, { closed: 1, even: 1 }); }, { relief: 0 });
    // the drum's two ends, seen a little from the side: the rim with its pegs, then the skin (for the near end)
    const rim = (n, skin) => cel(n, [-30, -72, 30, 72], () => { paint(ell(24, 2.72, 22), mix(T.earth, T.red, .3), { coat: .4 }); line(ell(24, 2.72, 22), INKP, 3.2, { closed: 1, even: 1 }); if (skin) { paint(ell(18.5, 3, 22, -2), mix(T.white, T.yellow, .16), { dir: 80, coat: .5 }); inside(ell(18.5, 3, 22, -2), () => paint('6,-70! 8,0 4,70! 40,70! 40,-70!', mix(T.white, T.earth, .35), { coat: 0 })); line(ell(18.5, 3, 22, -2), INKP, 2.2, { closed: 1, even: 1 }); dab(-3, 2, 6, 15, mix(T.white, T.earth, .5)); } });
    rim('rimback', 0); rim('rimnear', 1);
    // the wooden body inside the cords: two cups and a narrow waist
    cel('body', [-100, -60, 100, 60], () => { const D = '-92,-54! -56,-46 -24,-18 0,-14 24,-18 56,-46 92,-54! 92,54! 56,46 24,18 0,14 -24,18 -56,46 -92,54!', w = mix(T.earth, T.red, .35); paint(D, w, { dir: 2, bw: 7 }); inside(D, () => paint('-100,8! 0,3 100,8! 100,70! -100,70!', dk(w, .4), { coat: .4 })); line(D, INKP, 3, { closed: 1 }); });
  } };
/** The drum in its player's own units, its middle at x, y. squeeze 0 to 1: the cords drawn in to the waist. ring 0 to 1: just struck. */
function drawDrum(x, y, squeeze, ring, clock) {
  on(x, y, -9, 1, 1, () => {
    on(92, 0, 0, 1, 1, () => put('rimback')); put('body');
    const N = 9, H = 58, w = H * (1.02 - .74 * squeeze); g.lineCap = 'round';
    for (const [ink, lw] of [[INKP, 5.4], [0, 2.8]]) for (let i = 0; i < N; i++) { // the cords: ink first, then the cord over it
      const u = i / (N - 1) * 2 - 1, f = Math.sin(u * 1.45), e = f * H, m = f * w + Math.sin(clock * 95 + i * 2) * ring * 2.4; g.strokeStyle = ink || (i % 2 ? T.white : mix(T.yellow, T.white, .35)); g.lineWidth = lw; g.beginPath(); g.moveTo(-86, e); g.bezierCurveTo(-46, e, -34, m, 0, m); g.bezierCurveTo(34, m, 46, e, 88, e); g.stroke();
    }
    g.lineCap = 'butt'; g.strokeStyle = INKP; g.lineWidth = 11; g.beginPath(); g.moveTo(0, -w - 3); g.lineTo(0, w + 3); g.stroke(); g.strokeStyle = T.red; g.lineWidth = 6.4; g.beginPath(); g.moveTo(0, -w - 2); g.lineTo(0, w + 2); g.stroke(); // the band that gathers them
    on(-92 - ring * 2.5, 0, 0, 1, 1, () => put('rimnear'));
  });
}

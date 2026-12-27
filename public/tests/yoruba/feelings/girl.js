// His sister, on the same strings as the boy (../body/child.js): her own head, hair, dress and face, and everything else is moved by drawBoy. She is the girl in the pink
// dress of ../thank-you-2/folk.js. Then both of them, for the pictures of a page: window.BOY and window.GIRL.
'use strict';
const SIS = { k: ['#8a5636', '#5e3a26', '#2a1811', '#b57c55'], F: { X: -28, Y: -48, w: 8, h: 6, up: 1.5, fold: 1 }, N: { X: 9, Y: -48, w: 10, h: 6.6, up: 1.7, fold: 1 }, ir: 5.4, brow: ['-10,1.6 -2,-2 9,.4', 2.8, -14], mouth: [-11, -9], m: { w: 10.4, up: 4.2, lo: 6, bow: .36, tint: .14, tint2: .28 }, ear: [41, -41], nose: [-13, -28] };
const LAD = { ...BOY };
function paintGirl(px) {
  const kept = [BOY.k, BOY.m]; BOY.k = SIS.k; const cels = paintBoy(px); [BOY.k, BOY.m] = kept; // the arms, hands, legs and slippers are painted in her skin; the rest is painted again below
  const k = SIS.k, was = [CELS, PX, g]; CELS = cels; PX = px; const D = mix('#d98a7a', T.white, .06);
  cel('chead', [-76, -128, 86, 16], () => {
    for (const [x, y, s] of [[-50, -84, -1], [57, -82, 1]]) at(x, y, 1, s * 24, () => { const P = [[-6 * s, 12, 1], [-19, 2], [-21, -17], [-8, -30], [10, -29], [21, -15], [18, 4], [6 * s, 12, 1]]; paint(P, HAIR, { coat: 0 }); const F = flat(P, true); for (let i = 0; i < F.length; i += 2) dab(F[i][0], F[i][1], rr(1.6, 3.2), rr(1.6, 3), HAIR); inside(P, () => nap([-22, -30, 22, 12], 60, HLIT)); });
    skull(k, '-34,-92 -44,-74 -45,-57 -42,-46 -45,-32 -40,-15 -26,-1 -11,3 5,1 23,-8 36,-24 41,-46 46,-73 34,-97 0,-107', '33,-100! 37,-82 30,-62 35,-44 25,-26 8,-9 -2,8! 70,10! 70,-100!', '-40,-84 -44,-72 -45,-57 -42,-46 -45,-32 -40,-15 -26,-1 -11,3 5,1 23,-8 36,-24', '-27,-75 -10,-80 8,-77');
    const C = '-40,-80! -32,-88 -16,-86 2,-88 18,-85 30,-77 37,-62! 41,-50! 49,-54 52,-74 44,-96 24,-109 0,-113 -23,-108 -38,-95'; paint(C, mix(k[0], k[1], .55), { coat: 0 });
    inside(C, () => { for (const d of ['-40,-80 -44,-90 -48,-96', '-31,-86 -37,-95 -46,-100', '-20,-86 -26,-98 -40,-106', '-8,-87 -12,-101 -24,-112', '6,-88 12,-102 28,-112', '17,-85 26,-97 42,-104', '27,-78 37,-89 50,-94', '34,-68 43,-79 54,-86', '38,-56 47,-68 56,-78']) row(d, 7.6); line('-2,-88 0,-100 2,-114', mix(k[0], k[1], .25), 3.2, { even: 1 }); });
    line('-40,-81 -38,-95 -23,-108 0,-113 24,-109 44,-96 52,-74 48,-53', HAIR, 2.4, { even: 1 });
    for (const [x, y] of [[-46, -82], [51, -80]]) { dab(x, y, 6.4, 6.4, '#1b1210'); dab(x, y, 5, 5, T.yellow); dab(x - 1.4, y - 1.6, 1.8, 1.6, lt(T.yellow, .5)); }
  });
  cel('ear', [-10, -18, 14, 18], () => ear(k, 0, 0, 1, 'stud')); cel('nose', [-14, -14, 14, 8], () => nose(k, 0, 0, 7.8, 9.4, .1));
  eye('cF', k, SIS.F); eye('cN', k, SIS.N); lips(k, SIS.m); mouthCels(k);
  cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, SIS.ir, SIS.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, SIS.ir * .56, SIS.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 });
  cel('cbrow', [-16, -8, 16, 8], () => stroke(SIS.brow[0], k[2], SIS.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 });
  WEAR.gown(k, D, null, T.white, T.white); WEAR.sleeve(D, T.white);
  for (const n of ['shorts', 'mop', 'bare', 'lap']) cel(n, [0, 0, 2, 2], () => { });
  cel('foot', [-32, -10, 18, 28], () => { limb('9,-6! 12,12 8,19 -20,19 -24,12 -12,5 -8,-6!', k); for (const x of [-20, -16, -12]) line([[x, 12], [x + 1, 17]], k[2], 1.5); paint('14,16! 12,22! -26,23! -27,17!', T.yellow, { coat: 0 }); line('4,2 -5,8 -10,18', T.yellow, 5, { even: 1 }); });
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
{ const kept = new Map(), puppet = (who, L, make) => ({ rest: REST, stand(ctx, z, p = {}, S = 2) { const px = Math.max(.4, Math.round(z * S * 20) / 20), key = who + px; if (!kept.has(key)) { kept.set(key, make(px)); if (kept.size > 14) kept.delete(kept.keys().next().value); } const was = g, cels = CELS; Object.assign(BOY, L); use(ctx); ctx.save(); ctx.scale(z, z); ctx.translate(0, -SOLE); ctx.imageSmoothingQuality = 'high'; drawBoy(kept.get(key), { ...REST, ...p }); ctx.restore(); CELS = cels; Object.assign(BOY, LAD); if (was) use(was); } });
  window.BOY = puppet('boy', LAD, paintBoy); window.GIRL = puppet('girl', SIS, paintGirl); }

// The boy of ../body/child.js (design 6, "Low cut", in artlab/r3-animated), with legs that bend and a back view, so that he can sit, run,
// walk away and lie down. Origin at the neck joint, up is negative.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const HEAD = .93, SOLE = 334, HIP = 132, THIGH = 105, SHIN = 75;
const BOY = {
  k: ['#7a4b31', '#512e20', '#24130e', '#a66f4b'], F: { X: -28, Y: -50, w: 7.8, h: 5.4, up: 1.4 }, N: { X: 9, Y: -50, w: 9.8, h: 5.8, up: 1.4 }, ir: 5, brow: ['-11,.6 -2,-1.4 10,.2', 4, -12], mouth: [-11, -8.5],
  m: { w: 11.8, up: 4, lo: 5.8, bow: .22, tint: .12, tint2: .2 }, ear: [43, -44], nose: [-13, -28]
};
function paintBoy(px) { // -> the parts, painted for one size
  const k = BOY.k, was = [CELS, PX, g]; CELS = new Map(); PX = px;
  armCels(k);
  cel('chead', [-58, -120, 66, 14], () => {
    skull(k, '-32,-92 -42,-75 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24 42,-48 45,-72 33,-96 0,-104', '32,-100! 36,-80 30,-60 35,-42 26,-24 9,-8 -1,8! 70,10! 70,-100!', '-38,-84 -42,-72 -43,-57 -41,-46 -45,-32 -41,-15 -29,-2 -12,3 8,1 26,-8 38,-24', '-27,-75 -10,-79 8,-76');
    const S = '29,-82! 32,-60! 35,-46! 44,-46 51,-60 52,-78 45,-94!', C = '-36,-83! -20,-85! 10,-85! 28,-80! 31,-68! 38,-66 52,-72 47,-94 29,-108 2,-112 -22,-107 -35,-95';
    paint(S, mix(k[1], HAIR, .5), { coat: 0 }); paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -112, 52, -68], 150, mix(HAIR, T.grey, .24))); inside(S, () => nap([28, -80, 54, -46], 40, HAIR)); line('52,-76 51,-60 45,-47', k[2], 2.4);
  });
  cel('cheadB', [-62, -120, 62, 14], () => { // from behind: nape, two ears, the cut
    ear(k, 45, -44, 1.05); at(-45, -44, -1, 0, () => ear(k, 0, 0, 1.05), 1);
    skull(k, '-36,-92 -45,-72 -44,-46 -36,-22 -22,-5 0,1 22,-5 36,-22 44,-46 45,-72 36,-92 0,-104', '14,-100! 24,-50 14,-10 8,8! 70,8! 70,-100!', '-44,-46 -36,-22 -22,-5 0,1 22,-5 36,-22 44,-46');
    const S = '-45,-60! -40,-32! -24,-20 0,-17 24,-20 40,-32! 45,-60!', C = '-46,-54 -47,-78 -36,-98 -14,-111 14,-111 36,-98 47,-78 46,-54 24,-42 0,-39 -24,-42';
    paint(S, mix(k[1], HAIR, .5), { coat: 0 }); inside(S, () => nap([-44, -60, 44, -18], 60, HAIR)); paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-46, -110, 46, -38], 180, mix(HAIR, T.grey, .24)));
  });
  cel('ear', [-10, -18, 14, 16], () => ear(k, 0, 0, 1.12)); cel('nose', [-14, -14, 14, 8], () => nose(k, 0, 0, 8.8, 10.5, 0));
  eye('cF', k, BOY.F); eye('cN', k, BOY.N); lips(k, BOY.m);
  cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, BOY.ir, BOY.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, BOY.ir * .56, BOY.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 });
  cel('cbrow', [-16, -8, 16, 8], () => stroke(BOY.brow[0], k[2], BOY.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 });
  const O = mix(T.yellow, T.red, .42), low = mix(T.blue, T.black, .18), bands = () => { line('-38,54 0,60 38,54', T.white, 6, { even: 1 }); line('-38,64 0,70 38,64', T.blue, 4, { even: 1 }); };
  WEAR.tee(k, O, low, null, () => { paint('-17,4! -10,-3 10,-3 18,3! 0,8', O, { coat: 0 }); line('-17,4 0,8 18,3', T.blue, 4.4, { even: 1 }); bands(); }); CELS.set('cbodyB', CELS.get('cbody'));
  WEAR.tee(k, O, low, null, () => { line('-17,5 0,15 18,4', T.blue, 4.4, { even: 1 }); bands(); }); WEAR.sleeve(T.white, T.blue);
  cel('seat', [-46, 94, 46, 182], () => { const D = '-37,100! 37,100! 40,150! 22,164! 0,172! -22,164! -40,150!'; paint(D, low, { coat: .3 }); inside(D, () => paint('14,90! 10,190! 60,190! 60,90!', dk(low, .3), { coat: 0 })); line('-37,100 -40,150', T.black, 3); line('37,100 40,150', T.black, 3); line('0,106 -1,140 0,170', dk(low, .5), 2); });
  // leg pieces, each hanging from its own joint
  cel('pant', [-28, -8, 28, 84], () => wear('-20,-2! -22,74! 21,74! 20,-2!', low, { sh: '6,-10! 3,90! 40,90! 40,-10!', folds: ['-8,50 -9,64'], fw: 2, out: ['-20,0 -22,74', '20,0 21,74', '-22,74 21,74'] }));
  cel('thigh', [-18, 34, 18, 116], () => limb('-14,38! -13,96 -10,108 10,108 13,96 14,38!', k, '3,30! 5,120! 40,120! 40,30!'));
  cel('shin', [-18, -12, 18, 84], () => { limb('-11,-7 -13,8 -10,30 -8,78! 8,78! 11,26 13,8 11,-7 0,-10', k, '4,-12! 5,20 2,80! 40,80! 40,-12!'); line('-8,3 -1,7 7,3', k[2], 2); });
  cel('foot', [-32, -10, 18, 28], () => { limb('9,-6! 12,12 8,19 -20,19 -24,12 -12,5 -8,-6!', k); for (const x of [-20, -16, -12]) line([[x, 12], [x + 1, 17]], k[2], 1.5); paint('14,16! 12,22! -26,23! -27,17!', T.red, { coat: 0 }); line('4,2 -5,8 -10,18', T.red, 5, { even: 1 }); });
  // his supper, and the cloth he sleeps under
  cel('bowl', [-34, -20, 34, 26], () => { paint('-28,-3 -18,-13 -4,-17 12,-15 27,-3', T.white, { coat: .3 }); for (let i = 0; i < 24; i++) dab(rr(-22, 22), rr(-12, -4), 2, 1.2, i % 3 ? lt(T.white, .3) : mix(T.white, T.earth, .3)); for (const [x, y] of [[-9, -11], [8, -10], [0, -6]]) dab(x, y, 4, 2.6, T.red); const D = '-31,-4! 31,-4! 25,12 13,21! -13,21! -25,12'; paint(D, lt(T.blue, .15), { coat: .4 }); line('-28,4 0,7 28,4', T.white, 3, { even: 1 }); line(D, T.black, 2.4, { closed: 1 }); });
  cel('spoon', [-6, -8, 38, 8], () => { line([[0, 0], [22, 0]], dk(T.grey, .35), 4, { even: 1 }); dab(28, 0, 8, 5, dk(T.grey, .45)); dab(28, -.6, 6, 3.4, T.white); });
  cel('cover', [-66, 40, 66, 306], () => { const c = mix(T.green, T.white, .12), D = '-54,48! 0,44 54,48! 60,150 58,298! 0,302 -58,298! -60,150'; wear(D, c, { line: 3, folds: ['-20,80 -26,150', '12,130 18,220', '-10,220 -4,280'], fw: 2.4 }); inside(D, () => { for (const y of [66, 118, 170, 222, 274]) { line([[-62, y], [0, y - 3], [62, y]], T.yellow, 9, { even: 1 }); line([[-62, y + 11], [0, y + 8], [62, y + 11]], T.white, 3, { even: 1 }); } }); line(D, T.black, 3, { closed: 1 }); });
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
// One drawing. Legs, near and far: a and b turn the thigh and the shin outward (degrees), f and s shorten them when they point at us.
const REST = { rot: 0, dy: 0, hr: 0, hx: 0, hy: 0, fx: -64, fy: 104, nx: 64, ny: 104, bend: 1, bendN: -1, shrug: 0, aF: 0, fF: 1, bF: 0, sF: 1, aN: 0, fN: 1, bN: 0, sN: 1, brow: 0, gx: -.2, gy: .2, cover: 0, belly: 0, hF: 'flat', hN: 'flat', mouth: 'calm', eye: 'open', back: 0, bowl: 0 };
function drawBoy(cels, p) {
  CELS = cels; const D = 57.2958;
  const leg = sd => { const [a, f, b, s] = sd > 0 ? [p.aN, p.fN, p.bN, p.sN] : [p.aF, p.fF, p.bF, p.sF], A = a * sd / D, B = b * sd / D, hx = sd * 19, kx = hx + Math.sin(A) * THIGH * f, ky = HIP + Math.cos(A) * THIGH * f, x = kx + Math.sin(B) * SHIN * s, y = ky + Math.cos(B) * SHIN * s;
    on(hx, HIP, -A * D, 1, f, () => put('thigh')); on(kx, ky, -B * D, 1, s, () => put('shin')); on(x, y, 0, 1, 1, () => put('foot')); on(hx, HIP, -A * D, 1, Math.max(.4, f), () => put('pant')); };
  const front = f => f < .78; if (!front(p.fN)) leg(1); if (!front(p.fF)) leg(-1);
  on(0, 60, 0, 1 + p.belly, 1, () => on(0, -60, 0, 1, 1, () => put(p.back ? 'cbodyB' : 'cbody'))); put('seat');
  if (front(p.fN)) leg(1); if (front(p.fF)) leg(-1);
  if (p.bowl) on(p.fx + 24, p.fy - 14, 0, 1, 1, () => put('bowl'));
  const arm = far => {
    const y0 = 20 - p.shrug, sx = far ? -31 : 31, tx = far ? p.fx : p.nx, ty = (far ? p.fy : p.ny) - p.shrug * .7, q = ik(sx, y0, tx, ty, 50, 46, far ? p.bend : p.bendN), l = far ? '' : 'd', r = q.B * D;
    on(sx, y0, q.A * D, q.k, 1, () => put('cua' + l)); on(q.ex, q.ey, r, q.k, 1, () => put('cfa' + l)); if (!far && p.bowl) on(tx - 4, ty, 180 + p.hr, 1, 1, () => put('spoon')); on(tx, ty, r, .98, Math.abs(r) > 90 ? -.98 : .98, () => put('h_' + (far ? p.hF : p.hN)));
    on(sx, y0 - 2, Math.max(-24, Math.min(24, (q.A * D - 90) * .25)), far ? -1 : 1, 1, () => put('csleeve'));
  };
  const head = () => on(p.hx, -2 + p.hy, p.hr, HEAD, HEAD, () => {
    if (p.back) return put('cheadB');
    put('chead'); on(...BOY.ear, 0, 1, 1, () => put('ear'));
    for (const [n, e] of [['cF', BOY.F], ['cN', BOY.N]]) on(e.X, e.Y, 0, 1, 1, () => {
      if (!/happy|shut|squeeze/.test(p.eye)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); on(p.gx * (e.w - BOY.ir) * .8, .2 + p.gy * 1.9, 0, 1, 1, () => put('ciris')); g.restore(); }
      put(n + '_' + p.eye); on(0, BOY.brow[2] - p.brow, 0, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
    });
    on(...BOY.nose, 0, 1, 1, () => put('nose')); on(...BOY.mouth, 0, 1, 1, () => put('m_' + p.mouth));
  });
  if (p.bowl) { head(); arm(1); arm(0); } else { arm(1); arm(0); head(); }
  if (p.cover > .02) on(0, 300, 0, 1, p.cover, () => on(0, -300, 0, 1, 1, () => put('cover')));
}

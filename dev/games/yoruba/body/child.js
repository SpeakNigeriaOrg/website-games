// One boy, in parts that can each move. From design 6, "Low cut", in artlab/r3-animated (by way of ../brother-sister/people.js), with his
// features set further apart so that each can be touched, and leg, foot, ear and nose cut loose. Origin at the neck joint, up is negative.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), HEAD = .93, SOLE = 334;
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
  cel('ear', [-10, -18, 14, 16], () => ear(k, 0, 0, 1.12)); cel('nose', [-14, -14, 14, 8], () => nose(k, 0, 0, 8.8, 10.5, 0));
  eye('cF', k, BOY.F); eye('cN', k, BOY.N); lips(k, BOY.m);
  cel('ciris', [-8, -8, 8, 8], () => { dab(0, 0, BOY.ir, BOY.ir * 1.04, mix('#2a1610', k[1], .18)); dab(0, 0, BOY.ir * .56, BOY.ir * .58, '#0e0807'); }, { relief: 0, rough: .2 });
  cel('cbrow', [-16, -8, 16, 8], () => stroke(BOY.brow[0], k[2], BOY.brow[1], { dry: .3, hair: 1.2 }), { relief: 0, rough: .3 });
  const O = mix(T.yellow, T.red, .42), low = mix(T.blue, T.black, .18);
  WEAR.tee(k, O, low, null, () => { line('-17,5 0,15 18,4', T.blue, 4.4, { even: 1 }); line('-38,54 0,60 38,54', T.white, 6, { even: 1 }); line('-38,64 0,70 38,64', T.blue, 4, { even: 1 }); }); WEAR.sleeve(T.white, T.blue);
  cel('shorts', [-46, 94, 46, 218], () => {
    for (const x of [19, -19]) wear([[x < 0 ? -40 : -3, 132, 1], [x - 22, 206, 1], [x + 20, 205, 1], [x < 0 ? 3 : 40, 132, 1]], low, { line: 3, sh: [[x + 6, 160, 1], [x + 3, 210, 1], [x + 50, 210, 1], [x + 50, 160, 1]], folds: [[[x - 8, 182], [x - 9, 194]]], fw: 2 });
    const D = '-37,100! 37,100! 39,140! 0,178! -39,140!'; paint(D, low, { coat: .3 }); inside(D, () => paint('14,90! 10,190! 60,190! 60,90!', dk(low, .3), { coat: 0 })); line('-37,100 -39,140', T.black, 3); line('37,100 39,140', T.black, 3); line('0,106 -1,140 0,176', dk(low, .5), 2);
  });
  cel('leg', [-18, 164, 18, 318], () => { limb('-14,168! -12,236 -11,262 -8,314! 8,314! 11,258 13,232 14,168!', k, '3,160! 5,240 2,314! 40,314! 40,160!'); line('-9,240 -1,245 7,240', k[2], 2); line('-7,231 0,228 6,231', k[3], 2.4); });
  cel('foot', [-32, -10, 18, 28], () => { limb('9,-6! 12,12 8,19 -20,19 -24,12 -12,5 -8,-6!', k); for (const x of [-20, -16, -12]) line([[x, 12], [x + 1, 17]], k[2], 1.5); paint('14,16! 12,22! -26,23! -27,17!', T.red, { coat: 0 }); line('4,2 -5,8 -10,18', T.red, 5, { even: 1 }); });
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
// One drawing. p: what has moved. Everything rests at REST.
const REST = { hr: 0, hx: 0, hy: 0, fx: -64, fy: 104, nx: 64, ny: 104, hF: 'flat', hN: 'flat', bend: 1, bendN: -1, shrug: 0, belly: 0, legF: 0, legN: 0, footN: 0, ear: 0, nose: 0, mouth: 'calm', eye: 'open', brow: 0, gx: -.2, gy: .2 };
function drawBoy(cels, p) {
  CELS = cels; const D = 57.2958;
  for (const [x, l, f] of [[19, p.legN, p.footN], [-19, p.legF, 0]]) on(x, -l, 0, 1, 1, () => { put('leg'); on(0, 312, f, 1, 1, () => put('foot')); });
  on(0, 60, 0, 1 + p.belly, 1, () => on(0, -60, 0, 1, 1, () => put('cbody'))); put('shorts');
  const arm = far => {
    const y0 = 20 - p.shrug, sx = far ? -31 : 31, tx = far ? p.fx : p.nx, ty = (far ? p.fy : p.ny) - p.shrug * .7, q = ik(sx, y0, tx, ty, 50, 46, far ? p.bend : p.bendN), l = far ? '' : 'd', r = q.B * D;
    on(sx, y0, q.A * D, q.k, 1, () => put('cua' + l)); on(q.ex, q.ey, r, q.k, 1, () => put('cfa' + l)); on(tx, ty, r, .98, Math.abs(r) > 90 ? -.98 : .98, () => put('h_' + (far ? p.hF : p.hN)));
    on(sx, y0 - 2, Math.max(-24, Math.min(24, (q.A * D - 90) * .25)), far ? -1 : 1, 1, () => put('csleeve'));
  };
  arm(1); arm(0);
  on(p.hx, -2 + p.hy, p.hr, HEAD, HEAD, () => {
    put('chead'); on(...BOY.ear, p.ear, 1, 1, () => put('ear'));
    for (const [n, e] of [['cF', BOY.F], ['cN', BOY.N]]) on(e.X, e.Y, 0, 1, 1, () => {
      if (!/happy|shut|squeeze/.test(p.eye)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); on(p.gx * (e.w - BOY.ir) * .8, .2 + p.gy * 1.9, 0, 1, 1, () => put('ciris')); g.restore(); }
      put(n + '_' + p.eye); on(0, BOY.brow[2] - p.brow, 0, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
    });
    on(BOY.nose[0], BOY.nose[1] - Math.abs(p.nose) * 12, p.nose * 40, 1 + Math.abs(p.nose), 1, () => put('nose')); on(...BOY.mouth, 0, 1, 1, () => put('m_' + p.mouth));
  });
}

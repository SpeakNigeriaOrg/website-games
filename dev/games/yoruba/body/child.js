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
/** for the close views: only the parts that fill the picture, painted again at its size */
function paintPart(px, part) {
  const k = BOY.k, was = [CELS, PX, g]; CELS = new Map(); PX = px; if (part === 'hand') { armCels(k); handCels(k); } else mouthCels(k);
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
function handCels(k) {
  const pl = mix(k[0], T.white, .28), F = (x, y, r, l, w, c, nail) => at(x, y, 1, r, () => { const D = [[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]]; paint(D, c, { coat: 0 }); line(D, k[2], 1.6, { even: 1 }); if (nail) { const n = [[l * .62, -w * .62], [l * .8, -w * .66], [l * .95, 0], [l * .8, w * .66], [l * .62, w * .62]]; paint(n, mix(k[0], T.white, .62), { coat: 0 }); line(n, k[2], .9, { closed: 1, even: 1 }); } });
  const P = '-5,-7 6,-9.5 15,-7.5 17,0 15,8 5,9.5 -5,7', B = [-8, -22, 36, 22];
  // the back of the hand with its nails, the palm with its lines, and the palm with the fingers half closed
  cel('h_nails', B, () => { F(4, 7, 56, 14, 3.2, k[0], 1); F(12, 6.4, 20, 15.5, 2.9, k[0], 1); F(15, 2.2, 6, 18, 3, k[0], 1); F(15, -2.8, -7, 17, 2.9, k[0], 1); F(12, -7, -20, 13.5, 2.7, k[0], 1); paint(P, k[0], { coat: .4 }); line('-5,-7 6,-9.5 14,-8', k[2], 2); line('-5,7 5,9.5 14,8', k[2], 2); for (const y of [-5, -.5, 4]) line([[11, y - 1], [13, y], [11, y + 1]], k[1], 1.2); });
  for (const [n, s] of [['h_palm', 1], ['h_curl', .62]]) cel(n, B, () => { F(3, 7, 74, 12, 3, pl); F(12, 6, 26, 15 * s, 2.8, pl); F(15, 2, 9, 17.5 * s, 2.9, pl); F(15, -3, -9, 16.5 * s, 2.8, pl); F(12, -7, -26, 13 * s, 2.6, pl); paint(P, pl, { coat: .4 }); line('-5,-7 6,-9.5 14,-8', k[2], 2); line('-5,7 5,9.5 14,8', k[2], 2); line('0,6 5,3 8,-4 7,-8', k[1], 1.2); line('4,6 9,2 15,2', k[1], 1.2); line('9,-6 11,-1 16,-1', k[1], 1.2); });
}
function mouthCels(k) { // o: open; the lips, the teeth and the tongue each large enough to touch
  const D = mix(k[1], T.red, .12), L = mix(k[0], T.red, .24), O = { relief: 0, rough: .3 }, B = [-24, -20, 24, 26], TEETH = '#f6efe0';
  const lipsAround = (out, hole, fill) => { paint(out, L, { coat: 0 }); inside(out, () => paint('-30,-30! 30,-30! 30,-1! -30,-1!', D, { coat: 0 })); line(out, k[2], 1.6, { closed: 1, even: 1 }); paint(hole, '#33130f', { coat: 0 }); inside(hole, fill); line(hole, k[2], 1.5, { closed: 1, even: 1 }); };
  const teeth = (y0, y1, xs) => { paint([[-15, y0, 1], [15, y0, 1], [15, y1, 1], [-15, y1, 1]], TEETH, { coat: 0 }); for (const x of xs) line([[x, y0], [x, y1]], mix(k[1], T.white, .5), .9, { even: 1 }); line([[-15, y1], [15, y1]], mix(k[1], T.white, .3), 1, { even: 1 }); };
  const OUT = '-17,0 -10,-9 -4,-11 0,-9.5 4,-11 10,-9 17,0 11,10 0,13.5 -11,10', IN = '-13,-.5 -8,-5.6 0,-6.4 8,-5.6 13,-.5 8,7 0,8.8 -8,7', X = [-8, -4, 0, 4, 8];
  cel('m_wide', B, () => lipsAround(OUT, IN, () => { paint('-9,9 -8,3 -3,1.4 0,2 3,1.4 8,3 9,9!', mix(T.red, T.white, .32), { coat: 0 }); line('0,3 0,8', mix(T.red, k[1], .4), 1); teeth(-8, -1.6, X); }), O);
  const shut = (out, seam) => () => { paint(out, L, { coat: 0 }); inside(out, () => paint([[-30, -30, 1], [30, -30, 1], ...[...seam].reverse()], D, { coat: 0 })); line(out, k[2], 1.6, { closed: 1, even: 1 }); line(seam, k[2], 1.8, { even: 1 }); line([[-5, 5], [0, 5.8], [5, 5]], mix(k[0], T.white, .3), 1.4); };
  cel('m_lips', B, shut('-16,-.5 -9,-6 -4,-8 0,-6.4 4,-8 9,-6 16,-1 10,6 0,8.8 -10,6', [[-16, -.5], [-6, .6], [0, 0], [6, .6], [16, -1]]), O); cel('m_kiss', B, shut('-8,0 -6,-6 -3,-8 0,-6.6 3,-8 6,-6 8,0 5,7 0,9 -5,7', [[-8, 0], [0, .8], [8, 0]]), O);
  cel('m_teeth', B, () => lipsAround('-18,-3 -10,-8.5 0,-9.5 10,-8.5 18,-3 11,7 0,9.5 -11,7', '-15,-2.6 -8,-5.2 0,-5.8 8,-5.2 15,-2.6 8,4 0,5.6 -8,4', () => { teeth(-8, 8, X); line([[-15, 0], [0, .8], [15, 0]], mix(k[1], T.white, .2), 1.2, { even: 1 }); }), O);
  cel('m_tongue', B, () => { lipsAround(OUT, IN, () => teeth(-8, -2.4, X)); const t = '-7.5,2 -8,10 -6,17 0,20 6,17 8,10 7.5,2 0,.6'; paint(t, mix(T.red, T.white, .32), { coat: 0 }); line(t, k[2], 1.5, { closed: 1, even: 1 }); line('0,4 .4,10 0,15', mix(T.red, k[1], .4), 1.2); }, O);
}
function paintBoy(px) { // -> the parts, painted for one size
  const k = BOY.k, was = [CELS, PX, g]; CELS = new Map(); PX = px;
  armCels(k); handCels(k); mouthCels(k);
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
  // for the knee: the shin with the kneecap at its top, and the short leg of the shorts seen from the front when the thigh points at us
  cel('shank', [-20, -22, 20, 86], () => { limb('-15,-3! -14,-13 0,-18 14,-13 15,-2! 11,24 8,80! -8,80! -11,26!', k, '4,-20! 6,10 2,82! 40,82! 40,-20!'); paint('-9,-4 -5,-11 3,-11 8,-5 6,4 -6,4', k[3], { coat: .3 }); line('-9,5 -1,10 8,5', k[2], 2.4); line('-8,-6 0,-11 8,-6', k[3], 2.6); });
  cel('lap', [-30, -4, 30, 66], () => { wear('-22,2! 21,2! 25,26 23,56! 0,61 -23,56! -24,26', low, { line: 3, sh: '9,-4! 13,30 8,66! 60,66! 60,-4!' }); line('-22,51 0,56 22,51', dk(low, .5), 2.2); });
  // for the hair: a wooden comb, its handle at 0,0 and its teeth to the left; and the hair alone, which can stand up
  cel('comb', [-66, -16, 16, 16], () => { const w = '#d9a35c'; for (let i = 0; i < 5; i++) { const y = -10 + i * 5; line([[-18, y], [-60, y]], T.black, 4.4, { even: 1 }); line([[-18, y], [-59, y]], w, 2.6, { even: 1 }); } const h = '-24,-13! 6,-11 12,0 6,11 -24,13!'; paint(h, w, { dir: 4 }); line(h, T.black, 2.4, { closed: 1 }); }, { relief: 0 });
  cel('mop', [-46, -122, 62, -62], () => { const C = '-36,-83! -20,-85! 10,-85! 28,-80! 31,-68! 38,-66 52,-72 47,-94 29,-108 2,-112 -22,-107 -35,-95'; paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-36, -112, 52, -68], 150, mix(HAIR, T.grey, .24))); });
  // seen from behind: his shirt without its collar, and the back of his head
  cel('bbody', [-62, -22, 62, 178], () => { neckSkin(k); wear('-17,-1! 0,2 18,-1! 33,7 39,22 37,52 39,104! 0,108 -39,104! -37,52 -40,24 -33,8', O, { sh: '14,-6! 18,36 12,70 18,110! 60,110! 60,-6!', folds: ['-22,20 -14,34', '24,20 16,34', '-26,84 -18,100', '8,88 2,104'], fw: 2.6 }); line('-17,0 0,3 18,0', T.blue, 4, { even: 1 }); line('-38,54 0,60 38,54', T.white, 6, { even: 1 }); line('-38,64 0,70 38,64', T.blue, 4, { even: 1 }); });
  cel('bhead', [-62, -120, 62, 14], () => { for (const s of [-1, 1]) on(s * 45, -44, 0, s, 1, () => ear(k, 0, 0, 1.05)); const S = '-43,-60 -42,-34 -28,-8 0,0 28,-8 42,-34 43,-60 0,-90'; paint(S, k[0], { dir: 76, bw: 9, coat: 0 }); inside(S, () => paint('16,-90! 22,-40 10,10! 60,10! 60,-90!', mix(k[0], k[1], .62), { coat: .4 })); line(S, k[2], 3, { closed: 1 }); const C = '-46,-60 -44,-30 -34,-20 0,-15 34,-20 44,-30 46,-60 44,-90 26,-108 0,-112 -26,-108 -44,-90'; paint(C, HAIR, { coat: 0 }); inside(C, () => nap([-46, -112, 48, -14], 320, mix(HAIR, T.grey, .24))); });
  cel('heel', [-22, -10, 22, 28], () => { limb('-9,-6! -12,8 -11,18 0,21 11,18 12,8 9,-6!', k); line('-5,12 0,14 5,12', k[2], 1.6); paint('-14,16! 14,16! 14,23! -14,23!', T.red, { coat: 0 }); });
  // his belly when he lifts his shirt
  cel('bare', [-38, 56, 38, 110], () => { const b = '-36,56! 36,56! 37,108! -37,108!'; paint(b, k[0], { dir: 84 }); inside(b, () => { paint('14,50! 18,80 12,112! 60,112! 60,50!', mix(k[0], k[1], .62), { coat: .4 }); dab(0, 85, 7.4, 6.4, k[1]); dab(0, 86, 4.8, 4.2, k[2]); line('-8,80 0,77 8,80', k[3], 2.4); }); line('-36,56 -37,108', k[2], 3, { even: 1 }); line('36,56 37,108', k[2], 3, { even: 1 }); });
  const out = CELS; [CELS, PX] = was; use(was[2]); return out;
}
// One drawing. p: what has moved. Everything rests at REST.
const REST = { hr: 0, hx: 0, hy: 0, fx: -64, fy: 104, nx: 64, ny: 104, hF: 'flat', hN: 'flat', bend: 1, bendN: -1, shrug: 0, belly: 0, legF: 0, legN: 0, footN: 0, ear: 0, nose: 0, mouth: 'calm', eye: 'open', brow: 0, fr: 0, gx: -.2, gy: .2, knee: 0, comb: 0, mop: 0, bare: 0, back: 0, over: 0, sway: 0 }; // fr: how far the brows slope down to the nose; knee: how high the near knee is lifted, 0 to 1; comb: 1 when the near hand holds one, over his head; mop: how far the hair stands up; bare: how far he lifts his shirt; back: 1 from behind; over: 1 when the near hand is in front of his face
function drawBoy(cels, p) {
  CELS = cels; const D = 57.2958;
  const up = p.knee > .3, KY = 236 - 98 * p.knee;
  for (const [x, l, f] of [[19, p.legN + p.knee * 98, p.footN], [-19, p.legF, 0]]) if (!(up && x > 0)) on(x, -l, 0, 1, 1, () => { put('leg'); on(0, 312, f, 1, 1, () => put(p.back ? 'heel' : 'foot')); });
  on(0, 60, 0, 1 + p.belly, 1, () => on(0, -60, 0, 1, 1, () => put(p.back ? 'bbody' : 'cbody')));
  if (p.bare) { const y = 106 - 38 * p.bare; g.save(); g.beginPath(); g.rect(-60, y, 120, 110 - y); g.clip(); put('bare'); g.restore(); line([[-38, y], [0, y + 4], [38, y]], T.black, 6.4, { even: 1 }); line([[-37, y], [0, y + 4], [37, y]], mix(T.yellow, T.red, .42), 3.6, { even: 1 }); }
  if (up) { g.save(); g.beginPath(); g.rect(-80, 80, 80, 180); g.rect(-2, 80, 90, 66); g.clip(); put('shorts'); g.restore(); const t = 134 - 20 * p.knee; on(20, t, 0, 1, (KY + 12 - t) / 60, () => put('lap')); on(21, KY, 0, 1, 1, () => { on(0, 78, p.footN, 1, 1, () => put('foot')); put('shank'); }); } else put('shorts');
  const arm = far => {
    const y0 = 20 - p.shrug, sx = far ? -31 : 31, tx = far ? p.fx : p.nx, ty = (far ? p.fy : p.ny) - p.shrug * .7, q = ik(sx, y0, tx, ty, 50, 46, far ? p.bend : p.bendN), l = far ? '' : 'd', r = q.B * D;
    on(sx, y0, q.A * D, q.k, 1, () => put('cua' + l)); on(q.ex, q.ey, r, q.k, 1, () => put('cfa' + l)); on(tx, ty, r, .98, Math.abs(r) > 90 ? -.98 : .98, () => put('h_' + (far ? p.hF : p.hN)));
    on(sx, y0 - 2, Math.max(-24, Math.min(24, (q.A * D - 90) * .25)), far ? -1 : 1, 1, () => put('csleeve'));
  };
  arm(1); if (!p.comb && !p.over) arm(0);
  if (p.back) { on(p.hx, -2 + p.hy, p.hr, HEAD, HEAD, () => put('bhead')); if (p.over) arm(0); return; }
  on(p.hx, -2 + p.hy, p.hr, HEAD, HEAD, () => {
    put('chead'); if (p.mop) on(4, -80, 0, 1 + p.mop * .35, 1 + p.mop, () => on(-4, 80, 0, 1, 1, () => put('mop'))); on(...BOY.ear, p.ear, 1, 1, () => put('ear'));
    for (const [n, e] of [['cF', BOY.F], ['cN', BOY.N]]) on(e.X, e.Y, 0, 1, 1, () => {
      if (!/happy|shut|squeeze/.test(p.eye)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, -.2, e.w * .93, e.h * .94, 0, 0, 7); g.clip(); on(p.gx * (e.w - BOY.ir) * .8, .2 + p.gy * 1.9, 0, 1, 1, () => put('ciris')); g.restore(); }
      put(n + '_' + p.eye); on(0, BOY.brow[2] - p.brow, n === 'cN' ? -p.fr : p.fr, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
    });
    on(BOY.nose[0], BOY.nose[1] - Math.abs(p.nose) * 12, p.nose * 40, 1 + Math.abs(p.nose), 1, () => put('nose')); on(...BOY.mouth, 0, 1, 1, () => put('m_' + p.mouth));
  });
  if (p.comb) { on(p.nx, p.ny - p.shrug * .7, p.combR ?? 0, 1, 1, () => put('comb')); arm(0); } else if (p.over) arm(0);
}

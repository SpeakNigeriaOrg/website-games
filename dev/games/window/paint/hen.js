// The hen (kit id adiye_chicken). She stands on the sill, whole. A hen has one eye a side, so she turns her head to use the other,
// moves it in snaps, and scratches. Units are the window's own (WIN); cels are drawn round their own joints.
// Every part is painted twice, plain and "m": the m cel is for a flipped hen, with its dark side moved so the light stays on the left.
'use strict';
const HC = { coat: mix(T.red, T.earth, .45), horn: mix(T.yellow, T.earth, .2), iris: mix(T.yellow, T.red, .35) };
const HEN0 = { x: 0, y: 0, lean: 0, sq: 1, flip: 0, hx: 0, hy: 0, hr: 0, view: 'R', jaw: 0, eye: 'open', gx: 0, gy: 0, brow: 0, wing: 0, tail: 0, kick: 0, kickx: 0, slide: 0, drop: 0 };
const HIP = [118, 290], HNECK = [170, 216], HHEAD = [176, 142];
function henCels() {
  const c = HC.coat, y = HC.horn, lozenge = (p, col, l) => p.forEach(([a, b, r]) => leaf(a, b, l, l * .22, r, col));
  for (const m of [0, 1]) { const M = m ? mirror : d => d, X = m ? -1 : 1, n = m ? 'm' : '';
    cel('hbody' + n, m ? [-86, -112, 62, 14] : [-62, -112, 86, 14], () => { // hip at the origin
      const D = '-54,-46 -34,-68 -4,-68 18,-86 36,-104 60,-106 74,-92 77,-58 60,-16 22,8 -20,4 -48,-14'; paint(M(D), c, { dir: 80, bw: 10 });
      inside(M(D), () => { paint(m ? '-10,-120! 2,-60 -22,-30 0,20! 100,20! 100,-120!' : '34,10! 56,-46 54,-96 66,-120! 120,-120! 120,20!', dk(c, .3), { coat: .5, dir: 76 }); lozenge([[34, -30, 120], [42, -48, 110], [40, -72, 96], [46, -60, 100], [30, -88, 96], [4, 0, 165], [-18, -4, 170], [-34, -18, 160]].map(([a, b, r]) => [a * X, b, m ? 180 - r : r]), dk(c, .34), 15); stroke(M('-42,-42 -30,-58 -8,-60'), lt(c, .3), 8, { dry: .6 }); });
      line(M('18,-86 -4,-68 -34,-68 -54,-46 -48,-14 -20,4 22,8 60,-16 77,-58 78,-84'), INK2, 3.8, { t0: .2, t1: .3 });
    });
    cel('hneck' + n, [-36, -92, 36, 26], () => { // from the shoulder up; the joints are left open
      const D = '-32,18! -27,-10 -19,-44 -17,-86! 17,-86! 20,-44 28,-12 32,18!'; paint(D, c, { dir: 84, bw: 8 });
      inside(D, () => { paint('8,-92! 12,-40 10,24! 44,24! 44,-92!', dk(c, .3), { coat: .5, dir: 84 }); lozenge([[-14, -34, 92], [1, -38, 90], [15, -34, 88], [-20, -14, 98], [-4, -18, 92], [12, -15, 86], [-10, 2, 94], [8, 4, 88]], lt(T.yellow, .15), 17); });
      line('-32,16 -27,-10 -19,-44 -17,-84', INK2, 3.8, { t0: .1, t1: .4 }); line('32,16 28,-12 20,-44 17,-84', INK2, 3.8, { t0: .1, t1: .4 });
    });
    cel('hhead' + n, m ? [-54, -36, 34, 32] : [-34, -36, 54, 32], () => {
      const F = M('-24,10 -26,-12 -14,-28 6,-30 22,-18 25,0 18,20 -4,26'); part(F, c, m ? '4,-34! -4,-8 6,30! 40,30! 40,-34!' : '6,-34! 14,-8 6,30! 40,30! 40,-34!', { line: 3.6 });
      part(M('21,-11! 48,2! 38,5 22,3!'), y, null, { line: 3 }); dab(31 * X, -4, 1.6, 1.3, INK2);
    });
    cel('hwing' + n, m ? [-20, -26, 80, 40] : [-80, -26, 20, 40], () => part(M('-62,4 -44,-14 -14,-15 12,0 6,22 -20,32 -50,24'), dk(c, .16), m ? '-4,-30! 6,10 -6,50! 90,50! 90,-30!' : null, { in() { for (let i = 0; i < 3; i++) line(M(`${-50 + i * 6},${10 + i * 7} -26,${16 + i * 6} ${4 - i * 8},${10 + i * 5}`), dk(c, .55), 2.6); } }));
  }
  cel('hbeak', [-6, -6, 28, 16], () => part('-3,-2! 19,1! 12,8 -1,9!', dk(y, .16), null, { line: 2.8 }), { relief: 0 });
  cel('hcomb', [-30, -36, 34, 12], () => part('-20,6! -24,-16 -13,-9 -9,-26 2,-12 10,-26 14,-9 24,-14 19,8! 0,2', T.red, '6,-40! 10,20! 40,20! 40,-40!', { line: 3 }));
  cel('hwattle', [-12, -8, 14, 36], () => part('-5,-3 5,-2 9,12 6,26 -2,29 -8,14', T.red, '3,-8! 4,34! 20,34! 20,-8!', { line: 2.8 }));
  cel('hthroat', [-12, -8, 18, 14], () => paint('-8,-3! 10,-3! 14,3 2,9 -8,6', mix(T.red, '#1a0d0c', .72), { coat: 0 }), { relief: 0 });
  for (const [n, d, col] of [['1', '14,-6! -34,-30 -54,-78! -26,-60 -8,-38', T.black], ['2', '8,-12! -26,-54 -30,-108! -8,-82 8,-44', dk(T.green, .55)], ['3', '20,-16! -4,-66 4,-120! 20,-86 28,-42', T.black]]) cel('htail' + n, [-60, -126, 34, 2], () => part(d, col, null, { line: 3, in: () => stroke(n === '1' ? '-6,-18 -30,-40' : n === '2' ? '-2,-36 -18,-76' : '10,-44 8,-92', mix(col, T.grey, .35), 5, { dry: .6 }) }));
  cel('hleg', [-28, -6, 34, 60], () => { const F = [[-17, 52], [4, 55], [23, 51]]; for (const [w, k] of [[9.5, INK2], [5.4, y]]) { line([[0, -4], [1, 22], [2, 43]], k, w, { even: 1 }); for (const q of F) line([[2, 42], [q[0] * .8, 48], q], k, w * .8, { even: 1 }); } });
  const o = { relief: 0, rough: .35 }, B = [-20, -20, 20, 18];
  cel('he_ball', B, () => { dab(0, 0, 11.4, 11.4, INK2); dab(0, 0, 9.2, 9.2, HC.iris); }, o); cel('he_big', B, () => { dab(0, 0, 13.4, 13.4, INK2); dab(0, 0, 11, 11, lt(HC.iris, .25)); }, o);
  cel('he_pupil', [-8, -8, 8, 8], () => { dab(0, 0, 4.8, 5, '#0e0807'); }, o);
  cel('he_half', B, () => { paint('-13,-1! -9,-12 0,-15 9,-12 13,-1! 0,-.5', dk(c, .18), { coat: 0 }); line('-13,0 0,-1 13,0', INK2, 4.4, { even: 1 }); }, o);
  const patch = () => paint(ell(12.5, 1, 12), dk(c, .06), { coat: 0 }); cel('he_shut', B, () => { patch(); line('-11,-1 0,6 11,-1', INK2, 4.6, { t0: .6, t1: .6 }); }, o); cel('he_happy', B, () => { patch(); line('-11,5 0,-6 11,5', INK2, 5, { t0: .6, t1: .6 }); }, o);
  cel('hbrow', [-16, -8, 16, 8], () => line('-12,2 0,-3 12,2', INK2, 3.8), o);
}
function henNeckBase(p) { const f = p.flip ? -1 : 1, r = p.lean * f * .0174533, x = (HNECK[0] - HIP[0]) * f, y = (HNECK[1] - HIP[1]) * p.sq; return [HIP[0] + p.x + x * Math.cos(r) - y * Math.sin(r), HIP[1] + p.y + x * Math.sin(r) + y * Math.cos(r)]; }
function henHead(p) { return [(p.flip ? 2 * HIP[0] - HHEAD[0] : HHEAD[0]) + p.x + p.hx, HHEAD[1] + p.y + p.hy]; }
function henTail(p, L) { const f = p.flip ? -1 : 1; on(HIP[0] + p.x, HIP[1] + p.y, p.lean * f, f, p.sq, () => { for (const [n, x, y, k] of [['1', -44, -46, 1.25], ['2', -38, -52, 1], ['3', -34, -56, .8]]) on(x, y, (p.tail + L.tail.a) * k, 1, 1, () => put('htail' + n)); }); }
function henLegs(p, F) { const f = p.flip ? -1 : 1; for (const [x, near] of [[-5, 0], [24, 1]]) { const k = near ? F.kick : 0; on(HIP[0] + x * f, HIP[1] - 2 - k * .35 + Math.min(0, p.y), near ? -k * f - F.kickx * f : 0, f, 1, () => put('hleg')); } }
function henBody(p, L) {
  const f = p.flip ? -1 : 1, m = p.flip ? 'm' : '', [bx, by] = henNeckBase(p), [hx, hy] = henHead(p);
  on(HIP[0] + p.x, HIP[1] + p.y, p.lean * f, 2 - p.sq, p.sq, () => { put('hbody' + m); });
  const dx = hx - bx, dy = hy + 8 - by; on(bx, by, Math.atan2(dx, -dy) * 57.2958, 1, Math.max(.35, Math.hypot(dx, dy) / 76), () => put('hneck'));
  on(HIP[0] + p.x, HIP[1] + p.y, p.lean * f, 1, p.sq, () => on(30 * f, -46, p.wing * f, 1, 1, () => put('hwing' + m)));
}
function henHeadDraw(p, L) {
  const [hx, hy] = henHead(p), f = p.view === 'L' ? -1 : 1, m = f < 0 ? 'm' : '';
  on(hx, hy, p.hr, 1, 1, () => {
    on(0, -20, L.comb.a * .6, f, 1, () => put('hcomb'));
    if (p.jaw > .05) on(22 * f, 3, 0, f, 1, () => put('hthroat')); on(22 * f, 3, p.jaw * 30 * f, f, 1, () => put('hbeak'));
    put('hhead' + m); on(17 * f, 13, L.wattle.a, f, 1, () => put('hwattle'));
    on(3 * f, -8, 0, 1, 1, () => { const st = L.blink && !/happy|shut/.test(p.eye) ? 'shut' : p.eye; if (!/happy|shut/.test(st)) { put(st === 'wide' ? 'he_big' : 'he_ball'); on(p.gx * 4, p.gy * 3 + (st === 'half' ? 2 : 0), 0, 1, 1, () => put('he_pupil')); } if (!/wide|open/.test(st)) put('he_' + st); on(0, -16 - p.brow, 0, 1, 1, () => put('hbrow')); });
  });
}

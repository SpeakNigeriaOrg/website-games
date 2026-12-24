// The child's body, arms and hands, and the first head design (thread-wrapped plaits), now replaced: see kids.js. Origin at the neck joint.
'use strict';
const KC0 = ['#70472f', '#472b20', '#22130f', '#9c6b48'], KC = { k: KC0 }; // light, dark, line, highlight
let CHILD = 0; // 0 is the first design, below; 1 to 6 are in kids.js and share the arms, hands and every act
const PLAITS = [[-24, -88, -62], [-6, -103, -24], [16, -104, 10], [36, -90, 46], [44, -66, 88]];
function childCels() {
  KC.k = CHILD ? KIDS[CHILD].k : KC0; const k = KC.k, ink = '#1b1210', gown = '#20489a', G = mix(T.blue, T.black, .12);
  const print = b => { let r = 0; for (let y = b[1] - 4; y < b[3] + 26; y += 23, r++) for (let x = b[0] - 6 + (r % 2) * 14; x < b[2] + 28; x += 28) { const X = x + rr(-2, 2), Y = y + rr(-2, 2); dab(X, Y, 10.5, 8, T.black, 24); dab(X - 1, Y - 1, 8, 5.8, T.yellow, 24); dab(X + 1, Y, 3.4, 2.6, T.black); for (let i = 0; i < 4; i++) dab(X + 14 + i * 3.1 - 4, Y + 9 - i * 4.4, 1.5, 1.5, T.white); } };
  cel('cbody', [-62, -22, 62, 178], () => {
    limb('-13,-20! -12,-2 -22,10 0,20 22,10 12,-2 13,-20!', k, '1,-24! 4,0 0,24! 40,24! 40,-24!');
    const D = '-17,4! 0,18 18,3! 33,7 38,22 34,44 36,66! 46,110 56,176! -58,176! -46,112 -37,66! -36,44 -39,24 -33,8';
    wear(D, G, { print, sh: '8,0! 14,36 4,70 16,120 8,180! 80,180! 80,0!', folds: ['-20,72 -28,120 -34,170', '4,72 2,120 8,170', '24,74 34,130', '-10,72 -14,100'], fw: 3, out: ['-17,4 -33,8 -39,24 -36,44 -37,66 -46,112 -58,174', '18,3 33,7 38,22 34,44 36,66 46,110 56,174', '-17,4 0,18 18,3'] });
    line('-37,67 0,73 36,66', T.white, 5, { even: 1 }); line('-37,70 0,76 36,69', ink, 1.8); // rickrack at the waist
    for (let i = 0; i < 9; i++) dab(-32 + i * 8, 69 + Math.sin(i / 8 * 3.1) * 4 + (i % 2 ? 2 : -2), 2.2, 2, T.red);
  });
  cel('csleeve', [-20, -14, 26, 28], () => { const D = '-15,-4 0,-11 17,-2 21,14 10,22 -6,23 -16,12'; wear(D, G, { print, line: 3 }); line('-15,14 -4,24 12,22 21,14', T.white, 3.4, { even: 1 }); });
  const arm = (L, a, b) => [[-4, -a], [L * .4, -a * 1.05], [L + 3, -b, 1], [L + 3, b, 1], [L * .4, a * 1.05], [-4, a]];
  for (const [n, L, a, b] of [['cua', 52, 9.5, 8], ['cfa', 48, 8.5, 6.6]]) for (const lit of [1, 0]) cel(n + (lit ? '' : 'd'), [-9, -14, L + 8, 14], () => { const D = arm(L, a, b), base = lit ? k[0] : mix(k[0], k[1], .55); paint(D, base, { dir: 3, bw: 6 }); inside(D, () => { paint([[-10, 2, 1], [L * .5, 3], [L + 8, 1, 1], [L + 8, 20, 1], [-10, 20, 1]], k[1], { coat: 0 }); if (lit) stroke([[2, -5], [L * .5, -5], [L - 4, -4]], k[3], 4, { dry: .6 }); }); line([[-2, -a], [L * .4, -a * 1.05], [L + 3, -b]], k[2], 2.8, { t0: .3, t1: .8 }); line([[-2, a], [L * .4, a * 1.05], [L + 3, b]], k[2], 3.2, { t0: .3, t1: .8 }); });
  // hands along +x from the wrist
  const H = (n, fn) => cel('h_' + n, [-8, -22, 36, 22], fn), pl = mix(k[0], T.white, .28);
  const fing = (x, y, r, l, w, c) => at(x, y, 1, r, () => { const D = [[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]]; paint(D, c || k[0], { coat: 0 }); line([[0, -w], [l * .7, -w], [l, 0], [l * .7, w], [0, w]], k[2], 2, { even: 1 }); });
  const palm = (c, s) => { const D = '-5,-7 6,-9.5 15,-7.5 17,0 15,8 5,9.5 -5,7'; paint(D, c || k[0], { coat: .4 }); if (s) inside(D, () => paint('-8,2! 18,3! 18,16! -8,16!', k[1], { coat: 0 })); line('-5,-7 6,-9.5 14,-8', k[2], 2.4); line('-5,7 5,9.5 14,8', k[2], 2.8); };
  H('open', () => { fing(4, -7, -58, 14, 3); fing(13, -6, -22, 16, 2.8); fing(15, -2, -6, 18, 2.8); fing(15, 3, 9, 16.5, 2.7); fing(12, 7, 26, 13, 2.5); palm(null, 1); });
  H('grip', () => { palm(null, 1); fing(12, 5, 18, 12, 3); fing(13, 1, 6, 13, 3); fing(13, -3, -6, 12, 3); fing(4, -7, -20, 17, 3.4); });
  H('up', () => { fing(3, 7, 74, 12, 3, pl); fing(12, 6, 30, 15, 2.7, pl); fing(15, 2, 10, 17, 2.8, pl); fing(15, -3, -10, 16, 2.7, pl); fing(12, -7, -30, 13, 2.5, pl); palm(pl); line('2,-3 8,0 7,6', k[1], 1.8); });
  H('fist', () => { const D = '-5,-7 5,-11 16,-10 20,-2 18,8 8,11 -5,7'; paint(D, k[0], { coat: .4 }); inside(D, () => paint('-8,3! 26,3! 26,20! -8,20!', k[1], { coat: 0 })); line(D, k[2], 2.6, { closed: 1, even: 1 }); for (const y of [-5, -.5, 4]) line([[10, y], [19, y]], k[2], 1.8); fing(4, -7, 40, 12, 3); });
  H('flat', () => { fing(5, -7, -34, 11, 2.8); fing(14, -4.5, -3, 16, 2.6); fing(15, -.5, 0, 17.5, 2.6); fing(14, 3.4, 3, 16, 2.6); fing(12, 6.6, 8, 13, 2.4); palm(null, 1); });
  if (CHILD) return kidCels(CHILD);
  // ---- hair and head
  cel('plait', [-8, -44, 10, 6], () => { const D = '-5.5,2 -5,-14 -3,-28 -6,-37! 2,-41 5,-28 5.5,-12 5.5,2'; paint(D, T.black, { coat: 0 }); for (let i = 0; i < 8; i++) line([[-5, -5 - i * 4.2], [5, -7.6 - i * 4.2]], mix(T.black, T.grey, .5), 1.3, { even: 1 }); line('5,-30 9,-37 5,-42', T.black, 3); }, { relief: 0 });
  cel('bobble', [-9, -9, 9, 9], () => { dab(0, 0, 6.4, 6, T.red); dab(-1, -1, 4.2, 3.8, lt(T.red, .3)); line('-5,3 0,6 5,3', ink, 1.8); }, { relief: 0 });
  cel('chead', [-52, -118, 60, 14], () => {
    const E = '34,-56 42,-63 50,-58 50,-46 44,-34 36,-32'; paint(E, mix(k[0], k[1], .6), { coat: 0 }); line('36,-58 43,-63 50,-57 49,-45 43,-34', k[2], 2.6); line('41,-55 45,-48 41,-42', k[2], 1.8);
    const F = '-31,-90 -41,-72 -43,-56 -39,-47 -45,-34 -41,-18 -29,-4 -13,3 6,-1 24,-12 35,-28 40,-48 43,-72 32,-94 0,-106'; paint(F, k[0], { dir: 74, bw: 7 });
    inside(F, () => { paint('20,-112! 24,-84 14,-66 28,-52 20,-34 4,-22 8,-8 -8,8! 70,10! 70,-112!', k[1], { dir: 72, bw: 6 }); paint('-4,-52 8,-56 22,-50 20,-38 4,-34 -5,-42', mix(k[0], k[1], .5), { coat: 0 }); paint('-38,-52 -28,-55 -20,-50 -22,-39 -34,-37 -40,-44', mix(k[0], k[1], .4), { coat: 0 }); stroke('-36,-72 -26,-80 -8,-80', k[3], 6, { dry: .5 }); stroke('-38,-28 -34,-22 -27,-20', k[3], 5, { dry: .5 }); });
    // nose: broad and short, a flank and one line
    paint('-18,-42 -12,-32 -5,-26 -8,-19 -18,-18 -21,-28', k[1], { coat: 0 }); line('-5,-29 -3,-23 -8,-18 -15,-20 -21,-17 -27,-20 -28,-26', k[2], 2.8, { t0: .5, t1: .5 }); dab(-13, -20, 2.6, 1.5, k[2]); dab(-23, -20, 2, 1.3, k[2]); line('-21,-40 -22,-29', k[3], 3.6);
    line('-34,-86 -41,-72 -43,-56 -39,-47 -45,-34 -41,-18 -29,-4 -13,3 6,-1 24,-12 34,-26', k[2], 3.2, { t0: .3, t1: .5 });
    const C = '-38,-74! -35,-88 -24,-100 0,-111 26,-105 43,-86 47,-62 42,-54! 37,-66 33,-80! 20,-82 4,-88! -14,-82 -28,-84!'; paint(C, T.black, { dir: 40, bw: 5 });
    inside(C, () => { for (const p of ['-16,-80 -14,-96 -12,-112', '4,-86 6,-98 6,-114', '22,-80 26,-94 34,-108', '34,-74 42,-80 54,-84', '-34,-88 0,-100 40,-90']) line(p, mix(k[0], k[1], .4), 3, { t0: .8, t1: .8 }); for (let i = 0; i < 26; i++) line([[rr(-34, 44), rr(-104, -66)], [rr(-34, 44), rr(-104, -66)]].map((q, j, a) => j ? [a[0][0] + rr(-4, 4), a[0][1] - 5] : q), mix(T.black, T.grey, .35), 1.1); });
  });
  const small = { relief: 0, rough: .35 }, wh = mix(T.white, k[0], .16);
  const ce = (n, w, h) => {
    const E = [[-w, 1, 1], [-w * .4, -h], [w * .4, -h], [w, 0, 1], [w * .35, h * .8], [-w * .4, h * .8]], B = [-w - 7, -h - 8, w + 7, h + 7], sk = n === 'cN' ? mix(k[0], k[1], .5) : mix(k[0], k[1], .4);
    cel(n + '_ball', B, () => paint(E, wh, { coat: 0 }), small);
    cel(n + '_open', B, () => { line([[-w - 1, 2], [-w * .4, -h], [w * .4, -h], [w + 2.5, 1]], k[2], 3.8, { t0: .5, t1: .4 }); line([[-w * .5, h * .9], [w * .5, h * .8]], k[2], 1.4); }, small);
    cel(n + '_wide', B, () => { line([[-w - 1, 1], [-w * .4, -h - 1.5], [w * .4, -h - 1.5], [w + 2, 1]], k[2], 3.2, { t0: .5, t1: .4 }); line([[-w * .6, h * .8], [0, h + 1], [w * .7, h * .7]], k[2], 1.8); }, small);
    cel(n + '_half', B, () => { paint([[-w - 2, 0, 1], [-w * .4, -h - 2], [w * .4, -h - 2], [w + 2, 0, 1], [0, -.5]], sk, { coat: 0 }); line([[-w - 1, 2], [-w * .3, -1], [w * .4, -1], [w + 2.5, 1]], k[2], 4, { t0: .5, t1: .4 }); line([[-w * .5, h * .9], [w * .5, h * .8]], k[2], 1.4); }, small);
    cel(n + '_happy', B, () => { line([[-w - 1, 3], [-w * .4, -h * .6], [w * .4, -h * .6], [w + 2, 3]], k[2], 4.4, { t0: .5, t1: .4 }); }, small);
    cel(n + '_shut', B, () => { line([[-w - 1, -1], [-w * .3, h * .5], [w * .4, h * .5], [w + 2, -1]], k[2], 4, { t0: .5, t1: .4 }); }, small);
    cel(n + '_squeeze', B, () => { const s = n === 'cN' ? -1 : 1; line([[-w * s, -h * .8], [w * .5 * s, 0, 1], [-w * s, h * .8]], k[2], 3.6, { t0: .6, t1: .5 }); }, small);
  };
  ce('cN', 9.5, 6.4); ce('cF', 7.2, 6);
  cel('ciris', [-7, -7, 7, 7], () => { dab(0, 0, 4.9, 5.2, '#2a1610'); dab(0, 0, 2.7, 2.9, '#0e0807'); }, small);
  cel('cbrow', [-15, -7, 15, 7], () => stroke('-11,3 -2,-2.5 11,0', k[2], 4.8, { dry: .35, hair: 1.4 }), small);
  const lD = mix(k[1], T.red, .24), lL = mix(k[0], T.red, .34), hole = '#3a1412', M = (n, fn) => cel('m_' + n, [-27, -18, 33, 22], fn, small);
  M('calm', () => { paint('-13,-1 -5,-5 -1,-4 4,-5 13,0 0,2', lD, { coat: 0 }); paint('-11,0 0,1 11,0 5,6 -5,6', lL, { coat: 0 }); line('-14,-1 -4,1 4,0 14,-1', k[2], 2.8); });
  M('smile', () => { paint('-16,-5 -5,-4 -1,-3 4,-4 17,-6 2,3 -4,3', lD, { coat: 0 }); paint('-13,-2 0,3 14,-3 5,8 -5,8', lL, { coat: 0 }); line('-18,-6 -8,1 2,3 11,0 19,-7', k[2], 3, { t0: .7, t1: .7 }); line('20,-10 22,-6 19,-3', k[2], 1.8); });
  // No teeth in any of her mouths (STYLE.md, rule 9). A big feeling is a wide closed line plus eyes, brows and shoulders.
  M('beam', () => { paint('-19,-6 -7,-4 -1,-3 5,-4 20,-8 9,3 1,5 -8,3', lD, { coat: 0 }); paint('-15,-3 -6,2 1,4 9,2 16,-4 9,8 1,11 -7,9', lL, { coat: 0 }); line('-21,-8 -11,1 1,4.5 12,1 22,-10', k[2], 3.2, { t0: .7, t1: .7 }); line('23,-14 26,-9 23,-5', k[2], 2); line('-21,-13 -24,-9 -22,-5', k[2], 1.8); line('-4,15 2,16 7,15', k[2], 1.6); });
  M('oh', () => { const D = '-4,-4 1,-6 6,-4 7,2 2,6 -3,5 -5,1'; paint(D, hole, { coat: 0 }); line(D, mix(k[1], T.red, .12), 3.6, { closed: 1, even: 1 }); line('-5,10 1,12 7,10', k[2], 1.8); });
  M('wince', () => { paint('-14,1 -8,-5 -2,-1 5,-6 15,-6 8,0 -2,4 -8,1', lD, { coat: 0 }); paint('-10,2 -2,4 8,0 11,4 3,9 -6,8', lL, { coat: 0 }); line('-17,5 -9,-1 -2,3 7,-2 17,-4', k[2], 3.2, { t0: .6, t1: .6 }); line('18,-9 21,-4 19,1', k[2], 1.9); line('-5,13 1,11 8,13', k[2], 1.8); });
  M('glum', () => { paint('-13,4 -6,-4 0,-3 6,-5 16,4 2,2', lD, { coat: 0 }); paint('-6,3 1,1 9,3 5,7.5 -3,7.5', lL, { coat: 0 }); line('-17,8 -8,1 2,-1 11,1 19,8', k[2], 3.2, { t0: .6, t1: .6 }); line('-5,15 2,12 9,15', k[2], 1.9); });
  M('puff', () => { paint('9,-9 17,-13 25,-9 27,0 21,8 11,6', mix(k[0], k[1], .45), { coat: 0 }); stroke('14,-7 19,-9 23,-5', mix(k[0], k[3], .4), 4, { dry: .5 }); line('22,-12 28,-5 27,3 20,9', k[2], 2.2, { t0: .8, t1: .8 }); paint('-14,-2 -9,-6 -3,-4 3,-5 5,0 2,6 -6,7 -12,4', lL, { coat: 0 }); line('-15,1 -9,-1 -3,1 6,-1', k[2], 3.2); });
  M('press', () => { paint('-4,-3 4,-5 12,-2 10,5 2,5 -3,3', lL, { coat: 0 }); line('-5,1 3,-1 13,-3', k[2], 3); line('15,-7 18,-3 16,2', k[2], 1.8); });
}
const CHILD0 = { x: 0, y: 0, lean: -5, hr: 7, hx: 0, hy: 0, mouth: 'calm', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, gx: -.4, gy: .3, fx: 226, fy: 350, nx: 312, ny: 332, hF: 'flat', hN: 'fist', bend: 1, bendN: -1, rF: null, rN: null };
const NK = [287, 240];
function ik(sx, sy, tx, ty, L1, L2, bend) { // two bones, with a little give when the reach is long
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, k = Math.min(1.45, Math.max(1, d / (L1 + L2 - 1))); L1 *= k; L2 *= k; d = Math.max(d, Math.abs(L1 - L2) + 1);
  const a = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), A = a + c * bend, ex = sx + Math.cos(A) * L1, ey = sy + Math.sin(A) * L1; return { A, ex, ey, B: Math.atan2(ty - ey, tx - ex), k };
}
function shoulder(p, side) { const r = p.lean * .0174533, x = side * 31, y = 20 - 150; return [NK[0] + p.x + x * Math.cos(r) - y * Math.sin(r), NK[1] + 150 + p.y + x * Math.sin(r) + y * Math.cos(r)]; }
function drawArm(p, side, by) {
  const [sx, sy0] = shoulder(p, side), sy = sy0 + by, far = side < 0, tx = far ? p.fx : p.nx, ty = far ? p.fy : p.ny, q = ik(sx, sy, tx, ty, 50, 46, far ? p.bend : p.bendN), dg = 57.2958, d = far ? '' : 'd';
  on(sx, sy, q.A * dg, q.k, 1, () => put('cua' + d)); on(q.ex, q.ey, q.B * dg, q.k, 1, () => put('cfa' + d));
  const hr = far ? p.rF : p.rN, h = far ? p.hF : p.hN; q.hand = () => on(tx, ty, hr ?? q.B * dg, .98, Math.abs(hr ?? q.B * dg) > 90 ? -.98 : .98, () => put('h_' + h));
  on(sx, sy - 2, p.lean + (q.A * dg - 90) * .25, side, 1, () => put('csleeve')); return q;
}
function drawChildBody(p, by) { on(NK[0] + p.x, NK[1] + 150 + p.y + by, p.lean, 1, 1, () => on(0, -150, 0, 1, 1, () => put('cbody'))); }
function childNeck(p) { const r = p.lean * .0174533; return [NK[0] + p.x + 150 * Math.sin(r), NK[1] + 150 + p.y - 150 * Math.cos(r)]; }
function drawChildHead(p, L, by) {
  const [x, y] = childNeck(p); on(x + p.hx, y + p.hy + by - 4, p.hr + p.lean * .5, CHILD ? KIDS[CHILD].hs : 1, CHILD ? KIDS[CHILD].hs : 1, () => {
    if (CHILD) return kidHead(p, L);
    for (const i of [0, 1, 2, 3, 4]) { const [a, b, r] = PLAITS[i]; on(a, b, r + L.plait.a * [1.1, .8, 1, 1.2, .9][i], 1, 1, () => { put('plait'); }); }
    put('chead'); for (const i of [0, 1, 2, 3, 4]) if (i !== 2) on(PLAITS[i][0], PLAITS[i][1], 0, .8, .8, () => put('bobble'));
    for (const [n, st0, X, b, br] of [['cF', p.eF, -29, p.bF, p.brF], ['cN', p.eN, 7, p.bN, p.brN]]) on(X, -45, 0, 1, 1, () => {
      let st = st0; if (L.cblink && !/happy|squeeze/.test(st)) st = 'shut';
      if (!/happy|shut|squeeze/.test(st)) { put(n + '_ball'); g.save(); g.beginPath(); g.ellipse(0, 0, n === 'cN' ? 9 : 6.8, 6.2, 0, 0, 7); g.clip(); on(p.gx * 4, p.gy * 2.4, 0, st === 'wide' ? .8 : 1, st === 'wide' ? .8 : 1, () => put('ciris')); g.restore(); }
      put(n + '_' + st); on(0, -13 - b, br, n === 'cN' ? 1 : .8, 1, () => put('cbrow'));
    });
    on(-13, -9, 0, 1, 1, () => put('m_' + p.mouth));
  });
}

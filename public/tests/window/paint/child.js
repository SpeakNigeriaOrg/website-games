// Copied from artlab/r3-animated/child.js (its STYLE.md holds the rules) and changed here for the game.
// The child's body, arms and hands, and the first head design (thread-wrapped plaits), now replaced: see kids.js. Origin at the neck joint.
'use strict';
const KC0 = ['#70472f', '#472b20', '#22130f', '#9c6b48'], KC = { k: KC0 }; // light, dark, line, highlight
let CHILD = 3; // the working child; 1 to 6 are in kids.js and share the arms, hands and every act
function childCels() {
  KC.k = KIDS[CHILD].k; const k = KC.k, ink = '#1b1210', gown = '#20489a', G = mix(T.blue, T.black, .12);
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
  kidCels(CHILD);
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
  const [x, y] = childNeck(p); on(x + p.hx, y + p.hy + by - 4, p.hr + p.lean * .5, KIDS[CHILD].hs, KIDS[CHILD].hs, () => {
    kidHead(p, L);
  });
}

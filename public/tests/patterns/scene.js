// The pictures of the lesson: one child at one table, and what the small word changes there. Every action has three states:
//   before (wants to), during (doing it), after (has done it), and some have `held` (told not to, and just about managing).
// Only the state may differ between two pictures of a question: same child, same action, same food, same wall.
// Units are the child rig's own (paint/child.js): the neck joint is at 287, 240; the table's edge is at EDGE. A picture shows VIEW.
'use strict';
const EDGE = 352, VIEW = { x0: 187, x1: 387, y0: 88, y1: 424 }, INKC = '#1b1210';
const WALLS = { butter: '#e6ca92', sky: '#bcc5bf', white: T.white };
const TABLE = mix(T.earth, T.white, .12);

// ---- things on the table ------------------------------------------------------------
const tin = (d, c, sh, o = {}) => { paint(d, c, { dir: 88, bw: 6, ...o }); inside(d, () => paint(sh, dk(c, .3), { coat: .4, dir: 88 })); line(d, INKC, 3, { closed: 1, t0: .7, t1: .7 }); };
function thingCels() {
  // a tall glass: the water is the whole story
  for (const n of [2, 1, 0]) cel('glass' + n, [-26, -66, 26, 8], () => {
    const D = '-20,-60! 20,-60! 16,2! -16,2!', w = lt(T.blue, .42); paint(D, mix(T.white, T.grey, .35), { coat: 0 });
    if (n) inside(D, () => { const y = n === 2 ? -50 : -22; paint([[-30, y, 1], [30, y, 1], [30, 10, 1], [-30, 10, 1]], w, { dir: 88, bw: 5 }); paint([[6, y, 1], [30, y, 1], [30, 10, 1], [4, 10, 1]], mix(w, T.blue, .35), { coat: 0 }); line([[-20, y], [0, y + 2.5], [20, y]], lt(w, .7), 3, { even: 1 }); });
    else { dab(-6, -1, 4, 1.6, w); dab(7, -34, 1.8, 3, w); dab(-9, -20, 1.5, 2.6, w); }
    stroke('-13,-54 -11,-28 -9,-6', lt(T.white, .6), 4, { dry: .5 }); line(D, INKC, 3, { closed: 1, t0: .7, t1: .7 });
  });
  // a bucket, seen a little from above: 0 nothing in it, 1 water, 2 dirty suds
  for (const n of [0, 1, 2]) cel('bucket' + n, [-48, -66, 48, 12], () => {
    const c = lt(T.red, .12); tin('-40,-48! -30,6! 0,10 30,6! 40,-48!', c, '8,-60! 12,20! 60,20! 60,-60!');
    const top = ell(40, .32, 14, 0, -48); paint(top, dk(c, .45), { coat: 0 }); if (n) { paint(ell(34, .28, 14, 0, -45), n === 1 ? lt(T.blue, .5) : mix(T.earth, T.white, .35), { coat: 0 }); if (n === 1) line('-22,-46 -6,-43 10,-46', lt(T.blue, .8), 2.4); else for (const [x, y, r] of [[-20, -48, 7], [-8, -52, 8], [6, -50, 9], [19, -48, 7]]) { dab(x, y, r, r * .85, T.white); line([[x - r, y], [x, y - r * .85], [x + r, y]], dk(T.grey, .2), 1.4, { even: 1 }); } }
    line(top, INKC, 3, { closed: 1, even: 1 });
  });
  cel('soap', [-16, -14, 16, 8], () => { const D = '-13,-8 0,-11 13,-7 13,3 0,6 -13,3'; paint(D, lt(T.green, .5), { dir: 5, bw: 4 }); line(D, INKC, 2.4, { closed: 1 }); });
  // a towel round the shoulders, over whatever was worn
  cel('towel', [-52, -8, 52, 118], () => { const c = lt(T.blue, .2); wear('-34,6! -12,14 0,22 12,14 34,6! 44,34 40,110! 0,114 -40,110! -44,34', c, { sh: '12,0! 16,60 10,120! 70,120! 70,0!', folds: ['-14,30 -20,100', '2,26 0,106', '20,30 26,100'], fw: 2.6 }); for (const y of [90, 98]) line([[-41, y], [0, y + 4], [41, y]], T.white, 3, { even: 1 }); });
  // cooking: a stove, a pot, a whole yam in its skin
  cel('stove', [-44, -20, 44, 8], () => tin('-38,-14! 38,-14! 34,5! -34,5!', mix(T.grey, T.blue, .35), '8,-20! 8,10! 60,10! 60,-20!'));
  cel('flame', [-34, -16, 34, 4], () => { for (const x of [-22, -8, 7, 21]) { paint([[x - 6, 0], [x - 3, -8], [x, -15], [x + 4, -7], [x + 6, 0], [x, 2]], T.yellow, { coat: 0 }); paint([[x - 3, 0], [x, -8], [x + 3, 0]], T.red, { coat: 0 }); } }, { relief: 0 });
  cel('pot', [-46, -48, 46, 6], () => { tin('-36,-38! 36,-38! 38,-10 24,2 -24,2 -38,-10', mix(T.grey, T.black, .12), '8,-50! 12,10! 60,10! 60,-50!'); for (const s of [-1, 1]) line([[s * 37, -30], [s * 44, -27], [s * 37, -20]], INKC, 4, { even: 1 }); const L = ell(36, .22, 14, 0, -38); paint(L, dk(T.grey, .6), { coat: 0 }); line(L, INKC, 2.6, { closed: 1, even: 1 }); });
  cel('rawyam', [-40, -22, 40, 16], () => { const b = mix(T.earth, T.black, .32), D = '-36,2 -30,-12 -8,-15 16,-17 34,-8 36,4 22,11 -6,9 -26,12'; paint(D, b, { dir: 8, bw: 4 }); inside(D, () => { paint('-40,4! 0,0 40,2! 40,20! -40,20!', dk(b, .3), { coat: .4 }); for (let i = 0; i < 22; i++) { const x = rr(-32, 32), y = rr(-13, 9); line([[x, y], [x + rr(2, 6), y + rr(-2, 2)]], lt(b, .3), 1.3, { even: 1 }); } }); for (const x of [-14, 4, 22]) line([[x, -15], [x + 3, -21]], INKC, 1.5); line(D, INKC, 2.8, { closed: 1, t0: .8, t1: .8 }); });
  cel('spoon', [-6, -46, 60, 8], () => { line('0,0 24,-18 42,-32', mix(T.earth, T.yellow, .4), 6, { even: 1 }); paint(ell(10, .75, 10, 48, -37), mix(T.earth, T.yellow, .4), { coat: 0 }); line(ell(10, .75, 10, 48, -37), INKC, 2.2, { closed: 1 }); });
  cel('fish', [-26, -48, 26, 8], () => { const c = mix(T.grey, T.blue, .4), D = '-13,6! -12,-14 -5,-24! -19,-42! -1,-35 16,-44! 6,-24! 13,-12 13,6!'; paint(D, c, { dir: 88, bw: 4 }); inside(D, () => { paint('4,-50! 4,10! 30,10! 30,-50!', dk(c, .28), { coat: .4 }); for (let j = 0; j < 3; j++) for (let i = -1; i < 2; i++) line([[i * 8 - 4, -14 + j * 7], [i * 8, -11 + j * 7], [i * 8 + 4, -14 + j * 7]], dk(c, .4), 1.4, { even: 1 }); }); line(D, INKC, 2.8, { closed: 1, t0: .8, t1: .8 }); });
  cel('mudh', [-46, -90, 46, 8], () => { const m = mix(T.earth, T.black, .12), blob = (x, y, r) => { paint(ell(r, .75, 8, x, y), m, { coat: .3 }); for (let i = 0; i < 4; i++) dab(x + rr(-r, r) * 1.4, y + rr(-r, r), 1.8, 1.5, m); }; blob(-22, -66, 8); blob(24, -22, 9); blob(-30, -20, 6); }, { relief: 0 });
  cel('mudb', [-36, 14, 40, 100], () => { const m = mix(T.earth, T.black, .12); for (const [x, y, r] of [[-14, 34, 12], [16, 58, 14], [-18, 78, 10], [22, 28, 7]]) { paint(ell(r, .8, 9, x, y), m, { coat: .3 }); for (let i = 0; i < 5; i++) dab(x + rr(-r, r) * 1.4, y + rr(-r, r) * 1.2, 2, 1.8, m); } }, { relief: 0 });
  cel('suds', [-52, -128, 56, -62], () => { for (const [x, y, r] of [[-30, -88, 14], [-14, -100, 17], [6, -106, 19], [26, -98, 17], [42, -84, 14], [16, -88, 13], [-8, -86, 12]]) { dab(x, y, r, r * .92, T.white); line(ell(r, .92, 12, x, y), dk(T.grey, .12), 1.7, { closed: 1, even: 1 }); } });
  cel('note', [-8, -26, 16, 8], () => { dab(0, 0, 6, 4.6, INKC, -20); line('5,-1 6,-22', INKC, 2.6, { even: 1 }); line('6,-22 13,-18 13,-11', INKC, 3); }, { relief: 0 });
  cel('chairback', [-60, -150, 60, 8], () => { const w = mix(T.earth, T.yellow, .3); for (const x of [-48, 40]) tin([[x, -140, 1], [x + 9, -140, 1], [x + 9, 6, 1], [x, 6, 1]], w, [[x + 5, -150, 1], [x + 20, -150, 1], [x + 20, 10, 1], [x + 5, 10, 1]]); for (const y of [-134, -100]) tin([[-50, y, 1], [50, y, 1], [50, y + 15, 1], [-50, y + 15, 1]], w, [[-60, y + 10, 1], [60, y + 10, 1], [60, y + 20, 1], [-60, y + 20, 1]]); });
  cel('tear', [-5, -8, 5, 7], () => { paint('0,-7! 4,1 0,5 -4,1', lt(T.blue, .45), { coat: 0 }); line('0,-7 4,1 0,5 -4,1', dk(T.blue, .1), 1.4, { closed: 1, even: 1 }); }, { relief: 0 });
  for (const [n, w] of [['tableL', 1700], ['tableS', 212]]) cel(n, [-w / 2, -3, w / 2, 90], () => { paint([[-w / 2 - 9, 0, 1], [w / 2 + 9, 1, 1], [w / 2 + 9, 95, 1], [-w / 2 - 9, 95, 1]], TABLE, { dir: 1, bw: 13, coat: 1.3 }); line([[-w / 2 - 9, 0], [0, 1], [w / 2 + 9, 0]], INKC, 4.4, { even: 1 }); });
  // the lesson's own marks: who is talking, what comes next
  icon('ic_real', () => { tin('-38,-18! 38,-20! 39,28! -37,29!', T.red, '14,-30! 14,40! 60,40! 60,-30!'); line('18,-20 34,-44', INKC, 3.4, { even: 1 }); paint(ell(17, 1, 12, -14, 5), T.white, { coat: 0 }); line(ell(17, 1, 12, -14, 5), INKC, 2.6, { closed: 1 }); for (const y of [-2, 5, 12]) line([[-26, y], [-2, y]], INKC, 2.2, { even: 1 }); dab(20, -4, 6, 6, T.yellow); dab(20, 14, 6, 6, T.white); });
  icon('ic_built', () => { const s = mix(T.earth, T.black, .2), k = mix(T.green, T.yellow, .4); for (const x of [-20, 14]) { paint([[x - 7, 12, 1], [x + 8, 12, 1], [x + 7, 29, 1], [x - 6, 29, 1]], k, { coat: 0 }); line([[x - 7, 14], [x - 6, 29], [x + 7, 29], [x + 8, 14]], INKC, 2.6); } const h = '26,6 34,-12 46,-12 50,0 40,12 28,16'; paint(h, k, { coat: 0 }); line(h, INKC, 2.8, { closed: 1 }); dab(42, -4, 2.4, 2.4, INKC); const D = '-40,16! -36,-10 -14,-28 10,-27 30,-8 33,16!'; tin(D, s, '6,-40! 14,0 8,30! 60,30! 60,-40!'); for (const x of [-18, 2, 18]) line([[x - 6, -14], [x, -22 + Math.abs(x) * .4], [x + 5, -8], [x - 3, 4], [x - 9, -4]], lt(s, .4), 2.2); });
  icon('ic_next', () => { const D = '-32,-9! 4,-10! 3,-30! 38,1 4,31! 4,11! -32,10!'; paint(D, T.red, { dir: 4, bw: 8 }); line(D, INKC, 4, { closed: 1, t0: .8, t1: .8 }); });
  icon('ic_back', () => { const D = '32,-9! -4,-10! -3,-30! -38,1 -4,31! -4,11! 32,10!'; paint(D, T.red, { dir: 4, bw: 8 }); line(D, INKC, 4, { closed: 1, t0: .8, t1: .8 }); });
  icon('ic_home', () => { paint('-26,-2! 26,-3! 25,32! -25,33!', T.white, { dir: 88 }); line('-26,-2 -25,33 25,32 26,-2', INKC, 3.4, { even: 1 }); const D = '-38,2! 0,-34! 38,1! 30,6! 0,-22! -30,7!'; paint(D, T.blue, { coat: .4 }); line(D, INKC, 3, { closed: 1 }); paint('-7,32! -7,12! 8,12! 8,32!', T.green, { coat: 0 }); });
  icon('ic_go', () => { paint(ell(45, 1, 18), T.red, { dir: 60, bw: 10 }); line(ell(45, 1, 18), INKC, 4.6, { closed: 1 }); paint('-13,-22! 25,1! -13,24!', T.white, { coat: .4 }); line('-13,-22! 25,1! -13,24!', INKC, 3, { closed: 1 }); });
  icon('ic_again', () => { line('26,-20 6,-32 -20,-24 -32,0 -20,24 6,31 28,18', T.red, 11, { even: 1 }); paint('12,-34! 42,-30! 26,-4!', T.red, { coat: 0 }); });
  icon('ic_say', () => { tin('-38,-13! -20,-14! 2,-33! 3,33! -20,14! -38,13!', T.blue, '-10,-40! -10,40! 20,40! 20,-40!'); for (const [x, h] of [[14, 13], [26, 22], [38, 31]]) line([[x, -h], [x + 7, 0], [x, h]], INKC, 4.6, { t0: .7, t1: .7 }); });
  for (const f of [0, 1]) icon('ic_shelf' + f, () => { line('-42,30 0,31 42,30', INKC, 6, { even: 1 }); if (!f) return; for (let i = 0; i < 4; i++) { const D = ell(31, .24, 14, 0, 21 - i * 10); paint(D, i % 2 ? lt(T.blue, .5) : T.white, { coat: 0 }); line(D, INKC, 3, { closed: 1, even: 1 }); } });
  cel('sideplate', [-36, -10, 36, 10], () => { const D = ell(33, .22, 14); paint(D, T.white, { coat: 0 }); line(ell(24, .16, 12, 0, -1), T.blue, 2, { closed: 1, even: 1 }); line(D, INKC, 2.8, { closed: 1, even: 1 }); }, { relief: 0 });
}
const icon = (n, fn) => cel(n, [-52, -52, 52, 52], fn, { px: 2.2 });
/** A painted thing as an image address, for a button's face. */
function face(n) { put0(n); const q = CELS.get(n), c = document.createElement('canvas'); c.width = q.c.width; c.height = q.c.height; c.getContext('2d').drawImage(q.c, 0, 0); return c.toDataURL('image/png'); }
const put0 = (n) => { if (WAITING.has(n)) make(n); };

// ---- the child, state by state --------------------------------------------------------
const REST = { lean: 0, hr: 4, hx: 0, hy: 0, x: 0, y: 0, mouth: 'calm', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, gx: 0, gy: .2, fx: 232, fy: 356, nx: 342, ny: 356, hF: 'flat', hN: 'flat', bend: 1, bendN: -1, rF: 20, rN: 160 };
const WANT = { mouth: 'press', eN: 'wide', eF: 'wide', bN: 5, bF: 5, gy: 1, gx: 0, hr: 8, hy: 2 };
const GLAD = { mouth: 'beam', eN: 'happy', eF: 'happy', bN: 3, bF: 3, hr: -5, lean: 3 };
const BELLY = { nx: 296, ny: 322, hN: 'flat', rN: 190 };
const POSE = {
  eat: { before: { ...WANT, hF: 'fist', hN: 'fist', rF: -60, rN: -120, fy: 346, ny: 346 }, during: { mouth: 'puff', eN: 'half', eF: 'half', gy: .8, hr: 6, hy: 4, nx: 304, ny: 236, hN: 'fist', rN: 215, bendN: 1 }, after: { ...GLAD, ...BELLY }, held: { mouth: 'glum', gy: 1, eN: 'half', eF: 'half', brN: 12, brF: -12, hr: 10, fx: 240, fy: 306, nx: 330, ny: 306, hF: 'fist', hN: 'fist', bend: -1, bendN: 1, rF: 10, rN: 170 } },
  drink: { before: { ...WANT, hr: 10, mouth: 'oh' }, during: { mouth: 'oh', eN: 'shut', eF: 'shut', hr: -14, nx: 318, ny: 226, hN: 'grip', rN: 205 }, after: { ...GLAD, nx: 292, ny: 236, hN: 'flat', rN: 195, bendN: 1 } },
  bathe: { before: { mouth: 'wince', eN: 'half', eF: 'open', gx: -.6, gy: .9, hr: 9, bN: -1, bF: 4, fx: 226, fy: 316, hF: 'up', rF: 200, nx: 350, ny: 312, hN: 'up', rN: -20 }, during: { mouth: 'press', eN: 'squeeze', eF: 'squeeze', hr: -4, fx: 238, fy: 158, hF: 'open', rF: -60, nx: 336, ny: 158, hN: 'open', rN: 240, bend: -1, bendN: 1 }, after: { ...GLAD, fx: 262, fy: 308, hF: 'fist', nx: 312, ny: 308, hN: 'fist', rF: 0, rN: 180 } },
  cook: { before: { mouth: 'press', eN: 'open', eF: 'open', bN: 4, bF: 4, gy: .9, gx: .3, hr: -4, nx: 338, ny: 268, hN: 'grip', rN: -40, bendN: 1 }, during: { mouth: 'calm', eN: 'half', eF: 'half', gy: 1, gx: -.6, hr: 6, nx: 300, ny: 306, hN: 'grip', rN: 150 }, after: { ...GLAD, nx: 342, ny: 268, hN: 'up', rN: -30, bendN: 1 } },
  fish: { before: { mouth: 'press', eN: 'open', eF: 'open', bN: 4, bF: 4, gy: 1, gx: -.6, hr: 6, nx: 330, ny: 306, hN: 'grip', rN: 200, bendN: 1 }, during: { mouth: 'press', eN: 'half', eF: 'half', gx: -1, gy: .6, hr: -2, lean: 6, nx: 306, ny: 300, hN: 'grip', rN: 190 }, after: { ...GLAD, nx: 342, ny: 190, hN: 'fist', rN: -80, bendN: 1 } },
  cry: { during: { mouth: 'glum', eN: 'squeeze', eF: 'squeeze', brN: 16, brF: -16, bN: 3, bF: 3, hr: 9, hy: 4 }, held: { mouth: 'press', eN: 'wide', eF: 'wide', brN: 10, brF: -10, bN: 4, bF: 4, hr: 0, nx: 312, ny: 222, hN: 'flat', rN: 215, bendN: 1 } },
  sing: { during: { mouth: 'oh', eN: 'happy', eF: 'happy', bN: 5, bF: 5, hr: -12, fx: 214, fy: 262, hF: 'up', rF: 230, nx: 360, ny: 262, hN: 'up', rN: -50, bend: -1, bendN: 1 }, held: { mouth: 'press', eN: 'half', eF: 'open', bN: -2, bF: 5, gx: -1, gy: -.6, hr: 6, fx: 262, fy: 318, hF: 'fist', nx: 312, ny: 322, hN: 'fist', rF: 0, rN: 180 } },
  laugh: { during: { mouth: 'beam', eN: 'happy', eF: 'happy', bN: 6, bF: 6, hr: -10, lean: 5, fx: 268, fy: 312, hF: 'flat', rF: 10, nx: 306, ny: 316, hN: 'flat', rN: 190 }, held: { mouth: 'puff', eN: 'wide', eF: 'wide', bN: 7, bF: 7, gx: .8, gy: -.2, hr: 4 } },
  sleep: { during: { mouth: 'calm', eN: 'shut', eF: 'shut', hr: 22, hy: 26, hx: 8, y: 16, fx: 250, fy: 352, nx: 326, ny: 350, rF: 8, rN: 172 }, held: { mouth: 'press', eN: 'wide', eF: 'wide', bN: 8, bF: 8, gx: 0, gy: 0, hr: -4, hy: -5, fx: 240, fy: 352, nx: 334, ny: 352 } },
  sit: { during: { mouth: 'smile', gy: .2, hr: 2, fx: 240, fy: 352, nx: 334, ny: 352, rF: 8, rN: 172 } },
  // two at one table: which is hungry, and which is saying so. Each faces the other, so speech goes to the rig's left
  hungry: { sayHungry: { mouth: 'oh', eN: 'wide', eF: 'wide', brN: 10, brF: -10, gx: -.8, gy: .1, hr: -2, fx: 268, fy: 314, nx: 306, ny: 320, hF: 'flat', hN: 'flat', rF: 10, rN: 190 }, hungry: { mouth: 'glum', eN: 'half', eF: 'half', brN: 14, brF: -14, gx: -.2, gy: 1, hr: 9, hy: 3, fx: 268, fy: 314, nx: 306, ny: 320, hF: 'flat', hN: 'flat', rF: 10, rN: 190 }, sayFull: { mouth: 'oh', eN: 'open', eF: 'open', bN: 5, bF: 5, gx: -.8, gy: .1, hr: -4, fx: 214, fy: 292, hF: 'open', rF: 190, nx: 334, ny: 350, rN: 172 }, full: { mouth: 'puff', eN: 'happy', eF: 'happy', hr: 4, nx: 304, ny: 236, hN: 'fist', rN: 215, bendN: 1 } },
  talk: { during: { mouth: 'oh', eN: 'open', eF: 'open', bN: 5, bF: 4, gx: -.7, gy: 0, hr: -6, fx: 212, fy: 280, hF: 'up', rF: 215, nx: 346, ny: 300, hN: 'open', rN: -30, bendN: 1 }, held: { mouth: 'press', eN: 'wide', eF: 'wide', bN: 5, bF: 5, gx: -.7, gy: 0, hr: 3, nx: 280, ny: 229, hN: 'flat', rN: 186, bendN: 1 } },
};
const rot = (x, y, r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];

let KIT_READY = 0;
function paintKit(px) { PX = px; SUF = ''; thingCels(); foodCels(px * 1.05); KIT_READY = 1; }
const HAVE = new Set();
/** Lists a child's parts, to be painted when first drawn (or by pump). */
function kid(n) { if (!HAVE.has(n)) { HAVE.add(n); CHILD = n; SUF = '@' + n; childCels(); SUF = ''; } }

/** One child, in one state of one action. act(state) moves them there; draw() puts them on a canvas set to the rig's units. */
class Actor {
  constructor({ kid: n, action, food = 'iresi_rice', state = 'before' }) { kid(n); this.kid = n; this.action = action; this.food = food; this.state = state; this.shown = state; this.P = new Track({ ...REST, ...POSE[action][state] }); this.L = { plait: new Loose(520, 13, .8), cblink: 0 }; this.t = Math.random() * 3000; this.nextBlink = 1500 + Math.random() * 3000; this.plate = { x: 0, k: 1 }; this.pile = 0; this.dirty = true; }
  pose(state) { return { ...REST, ...POSE[this.action][state] }; }
  /** Straight there. */
  cut(state, action = this.action, food = this.food) { this.action = action; this.food = food; this.state = this.shown = state; this.P.cut(); this.P.p = this.pose(state); this.dirty = true; }
  /** Acts its way there: from before to after it is seen being done. */
  go(state, quick = false) {
    const from = this.state; this.state = state; const P = this.P.cut(), put = (s) => P.do(() => { this.shown = s; });
    if (from === state) { P.to(90, { y: 7 }, 'out').to(180, { y: this.pose(state).y }); return this; }
    if (state === 'after') { put('during'); P.to(quick ? 110 : 150, this.pose('during')); for (let i = 0; i < (quick ? 1 : 3); i++) P.to(70, { hy: 9, y: 4 }, 'out').to(80, { hy: 0, y: 0 }); put('after'); P.to(200, { ...this.pose('after'), y: -9 }).to(140, { y: 0 }); } else { P.to(70, { y: 6 }, 'out'); put(state); P.to(200, this.pose(state)); }
    return this;
  }
  nod() { const y = this.pose(this.state).y, h = this.P.p.hr; this.P.to(70, { y: y - 10, hr: h - 5 }, 'out').to(170, { y, hr: this.pose(this.state).hr }); }
  shake() { const h = this.pose(this.state).hr; this.P.to(60, { hr: h - 9 }, 'out').to(90, { hr: h + 9 }, 'io').to(90, { hr: h - 6 }, 'io').to(110, { hr: h }); }
  /** Heard you, but nothing has been asked yet: a look up, straight at you. */
  look() { const q = this.pose(this.state); if (/happy|shut|squeeze/.test(q.eN)) return this.nod(); this.P.to(40, { gx: 0, gy: -.1, bN: 7, bF: 7 }, 'out').hold(220).to(120, { gx: q.gx, gy: q.gy, bN: q.bN, bF: q.bF }, 'out'); }
  step(dt) { this.t += dt; this.P.step(dt); this.nextBlink -= dt; if (this.nextBlink < 0) { this.L.cblink = this.nextBlink > -120 ? 1 : 0; if (this.nextBlink <= -120) this.nextBlink = 1800 + Math.random() * 3200; } const p = this.P.p; this.L.plait.step(dt / 1000, p.hr * 1.4 + p.y * 1.2); }
  get moving() { return this.P.busy || this.L.plait.live; }
  draw({ table = 'tableS' } = {}) { this.under(); on(287, EDGE, 0, 1, 1, () => put(table)); this.over(); }
  /** What the table hides part of. */
  under() {
    CHILD = this.kid; SUF = '@' + this.kid; const p = this.P.p, s = this.shown, a = this.action, b = Math.round(Math.sin(this.t / 620) * .8), T3 = (this.t / 180 | 0) % 3; this.now = [p, s, a, b, T3];
    g.save(); g.beginPath(); g.rect(-3000, -3000, 6000, 3000 + EDGE); g.clip(); if (a === 'sit') on(287, EDGE, 0, 1, 1, () => put('chairback')); drawChildBody(p, b);
    const body = (n) => on(NK[0] + p.x, NK[1] + 150 + p.y + b, p.lean, 1, 1, () => on(0, -150, 0, 1, 1, () => put(n)));
    if (a === 'bathe') body(s === 'before' ? 'mudb' : 'towel'); g.restore(); SUF = '';
  }
  /** What is on the table and in front of it. */
  over() {
    CHILD = this.kid; SUF = '@' + this.kid; const [p, s, a, b, T3] = this.now; this.back(a, s, p, T3);
    const near = drawArm(p, 1, b), far = drawArm(p, -1, b); if (p.ny >= 250) near.hand(); if (p.fy >= 250) far.hand();
    drawChildHead(p, this.L, b); const [nx, ny] = childNeck(p), hs = KIDS[CHILD].hs, head = (n, x = 0, y = 0) => on(nx + p.hx, ny + p.hy + b - 4, p.hr + p.lean * .5, hs, hs, () => on(x, y, 0, 1, 1, () => put(n)));
    if (a === 'bathe') { if (s === 'before') head('mudh'); if (s === 'during') head('suds'); }
    if (a === 'cry' && s === 'during') { head('tear', -40, -24 + T3 * 9); head('tear', 36, -30 + ((T3 + 1) % 3) * 9); }
    if (a === 'sing' && s === 'during') { on(214, 160 - T3 * 5, -10, 1.2, 1.2, () => put('note')); on(364, 176 - ((T3 + 1) % 3) * 6, 12, 1, 1, () => put('note')); }
    if ((a === 'talk' && s === 'during') || (a === 'hungry' && s.startsWith('say'))) for (let i = 0; i <= T3; i++) line([[222 - i * 9, 206 - i * 5], [215 - i * 10, 215], [222 - i * 9, 224 + i * 5]], INKC, 3.6);
    if (a === 'drink' && s === 'during') on(p.nx - 22, p.ny + 14, 118, .95, .95, () => put('glass1'));
    if (a === 'cook' && s !== 'during') on(p.nx + 6, p.ny - 2, s === 'after' ? -22 : -14, .9, .9, () => put('spoon'));
    if (p.ny < 250) near.hand(); if (p.fy < 250) far.hand(); this.front(a, s, p, T3); SUF = '';
  }
  back(a, s, p, T3) {
    if (a === 'fish') { const x = p.nx + 4, y = p.ny, up = s !== 'during'; if (s !== 'after') { const tip = up ? [372, 120] : [206, 196]; reseed(5); line([[x + (up ? -10 : 34), y + (up ? 44 : 24)], [x, y], tip], mix(T.earth, T.yellow, .4), 5, { even: 1 }); if (up) line([tip, [376, 170], [368, 214]], INKC, 1.6, { even: 1 }); else { line([tip, [202, 260], [200, 330 + T3 * 3]], INKC, 1.6, { even: 1 }); dab(200, 332 + T3 * 3, 5, 6, T.red); } } }
  }
  front(a, s, p, T3) {
    if (a === 'hungry') { const empty = /ungry/.test(s); empty ? on(287, 384, 0, 1.5, 1.7, () => put('sideplate')) : on(287, 384, 0, .86, .7, () => put('f_' + this.food + 1)); if (empty) for (const d of [-1, 1]) { const x = 287 + d * (46 + T3 * 3); line([[x, 296], [x + d * 5, 303], [x, 310], [x + d * 5, 317], [x, 324]], INKC, 3.2, { even: 1 }); } }
    const Q = this.plate, plate = (n, x = 287, y = 384, k = .86) => on(x + Q.x, y, 0, k, k * .8 * Q.k, () => put('f_' + this.food + n));
    if (a === 'eat') { for (let i = 0; i < this.pile; i++) on(383, 384 - i * 7, 0, .86, .9, () => put('sideplate')); plate(s === 'after' ? 0 : s === 'during' ? 1 : 2); }
    if (a === 'drink' && s !== 'during') on(287, 402, 0, 1.12, 1.12, () => put(s === 'after' ? 'glass0' : 'glass2'));
    if (a === 'bathe') { on(s === 'after' ? 238 : 252, 408, 0, .92, .92, () => put(s === 'after' ? 'bucket2' : 'bucket1')); on(330, 394, 0, 1, 1, () => put('soap')); }
    if (a === 'cook') { const pot = (x, hot) => { on(x, 408, 0, .95, .95, () => put('stove')); if (hot) on(x, 396, 0, .95, .8 + T3 * .12, () => put('flame')); on(x, 392, 0, .95, .95, () => put('pot')); }, steam = (x, y) => { reseed(3 + T3); for (const d of [-14, 0, 14]) stroke([[x + d, y], [x + d + 5 - T3 * 3, y - 14], [x + d - 3 + T3 * 2, y - 28]], lt(T.grey, .5), 5, { dry: .5 }); };
      if (s === 'before') { pot(246); on(332, 392, 0, .95, .95, () => put('rawyam')); } else if (s === 'during') { pot(272, 1); on(p.nx, p.ny + 6, 118, .9, .9, () => put('spoon')); steam(262, 348); } else { pot(232); on(326, 386, 0, .84, .7, () => put('f_isu_yam2')); steam(326, 362); } }
    if (a === 'fish') { on(s === 'after' ? 287 : 250, 410, 0, 1, 1, () => { if (s === 'after') { put('bucket1'); on(-9, -44, -14, 1.15, 1.15, () => put('fish')); on(13, -43, 16, .95, .95, () => put('fish')); } else put('bucket0'); }); }
  }
}
// ---- several people in one picture ------------------------------------------------------
/** People at one table, moved together, with an Actor's own way of being used. at(state, alt) lists who is there and what each does:
 * { kid, state, x (middle), k (size), flip }. `flip` turns the whole picture round, so that a place at the table never gives an answer away. */
class Group {
  constructor(at, { kid: n, action, food = 'iresi_rice', state, alt = 0, flip = false }) { Object.assign(this, { at, kid: n, action, food, flip, plate: { x: 0, k: 1 }, pile: 0, dirty: true }); this._alt = alt; this.people = []; this.cut(state); }
  get alt() { return this._alt; } set alt(v) { this._alt = v; }
  cut(state, action = this.action, food = this.food) {
    this.state = this.shown = state; const acted = action !== this.action; this.action = action; this.food = food;
    const want = this.at(state, this._alt, this.kid); this.people = want.map((w, i) => { const o = this.people[i], same = o && o.who.kid === w.kid && !acted, who = same ? o.who : new Actor({ kid: w.kid, action, food, state: w.state }); if (same) who.cut(w.state, action, food); return { ...w, who }; }); this.dirty = true;
  }
  /** The same people change what they do; other people hop in. */
  go(state) { const want = this.at(state, this._alt, this.kid), same = want.length === this.people.length && want.every((w, i) => w.kid === this.people[i].kid); this.state = this.shown = state; if (same) want.forEach((w, i) => { this.people[i].state = w.state; this.people[i].who.go(w.state); }); else { this.cut(state); this.nod(); } return this; }
  nod() { for (const p of this.people) p.who.nod(); } shake() { for (const p of this.people) p.who.shake(); } look() { for (const p of this.people) p.who.look(); }
  step(dt) { for (const p of this.people) p.who.step(dt); }
  get moving() { return this.people.some((p) => p.who.moving); }
  draw({ table = 'tableS' } = {}) {
    const each = (part) => { for (const p of this.people) { g.save(); if (this.flip) { g.translate(574, 0); g.scale(-1, 1); } g.translate(p.x, EDGE); g.scale(p.flip ? -p.k : p.k, p.k); g.translate(-287, -EDGE); p.who[part](); g.restore(); } };
    each('under'); on(287, EDGE, 0, 1, 1, () => put(table)); each('over');
  }
}
const after1 = (k, d) => (k + d - 1) % 6 + 1, SCENES = {
  // two children: the one on the left is talking
  talkers: (s, alt, k) => s === 'both' ? [{ kid: k, state: 'full', x: 236, k: .7, flip: true }, { kid: after1(k, 1), state: 'full', x: 338, k: .7 }] : [{ kid: k, state: s === 'me' ? 'sayHungry' : 'sayFull', x: 236, k: .7, flip: true }, { kid: after1(k, 1), state: s === 'me' ? 'full' : 'hungry', x: 338, k: .7 }],
  // who is being told: one child, or an older man, or three children
  called: (s, alt, k) => (s === 'one' ? [{ kid: k, state: 'during', x: 287, k: 1 }] : alt % 2 ? [[after1(k, 1), 222, .56], [after1(k, 2), 352, .56], [k, 287, .64]].map(([kid, x, z]) => ({ kid, state: 'during', x, k: z })) : [{ kid: 7, state: 'during', x: 287, k: 1 }]),
};
const cast = (scene, o) => (scene ? new Group(SCENES[scene], o) : new Actor(o));
/** Sets a canvas to show VIEW (a hung photograph) or, with `wide`, the same height of a longer table, the child at cx of its width. */
function frameOn(c, x2, dpr, wide, cx = 0.5) { const h = c.height / dpr, w = c.width / dpr, s = wide ? h / (VIEW.y1 - VIEW.y0) : Math.max(w / (VIEW.x1 - VIEW.x0), h / (VIEW.y1 - VIEW.y0)); use(x2); x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, c.width, c.height); x2.setTransform(s * dpr, 0, 0, s * dpr, (w * cx - 287 * s) * dpr, (h - VIEW.y1 * s) * dpr); return s; }
/** A length of the table's front, to stand the boards on. */
function table() { const c = document.createElement('canvas'); c.width = 600; c.height = 340; use(c.getContext('2d')); reseed(21); paint([[-9, -9, 1], [609, -9, 1], [609, 349, 1], [-9, 349, 1]], TABLE, { dir: 1, bw: 14, coat: 1.2 }); return c.toDataURL('image/png'); }
Object.assign(window, { Paint: { table, Actor, cast, SCENES, paintKit, kid, frameOn, face, pump, use, T, WALLS, VIEW, EDGE, POSE, waiting: () => WAITING.size, wall } });
/** The painted wall behind everything, once. */
function wall(c, col = lt(T.yellow, .28)) { const x = c.getContext('2d'); use(x); reseed(11); const W = c.width, H = c.height; paint([[-9, -9, 1], [W + 9, -9, 1], [W + 9, H + 9, 1], [-9, H + 9, 1]], col, { dir: 88, bw: Math.max(18, W / 22), coat: 1.1 }); }

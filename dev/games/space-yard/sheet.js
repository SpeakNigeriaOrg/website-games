// One sheet of painted pieces (2048 x 1024): everything in the yard is cut from it. The brush, the people and the first cells are the classroom's
// (../space-class/paint/), the dishes the kitchen's (../space-kitchen/paint/sheet.js); the rest is this yard's own.
'use strict';
const C = { cream: T.white, yellow: T.yellow, rust: T.red, earth: T.earth, green: T.green, blue: T.blue, stone: T.grey, black: T.black };
const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const tile = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.scale(k, k); fn(x, w, h); c.k = k; return c; };
const R = (x, y, w, h, col, o = {}) => paint(rect(x, y, w, h, o.k ?? 1), col, { coat: .5, ...o });
const AW = 2048, AH = 1024, CELLS = {}, LIST = [], M = .0023;
const cell = (n, w, h, fn, o = {}) => LIST.push({ n, w, h, fn, ...o });
const W_ = '#ffffff', wg = t => mix('#ffffff', '#000000', t);
const pat = (name, s = 1) => b => { const q = g.createPattern(CLOTH[name], 'repeat'); q.setTransform(new DOMMatrix().scale(s / CLOTH[name].k)); g.fillStyle = q; g.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); };
const edge = (x, y, w, h, k = 3) => line(rect(x, y, w, h), T.black, k, { closed: 1, even: 1 });

// ---- brush
function strokeCell(w, h, dry) { const n = Math.round(h / 6); g.lineCap = 'butt'; for (let i = 0; i < n; i++) { const y = 2 + (i + .5) * (h - 4) / n, a = 2 + rnd() * w * .3, e = w - 2 - rnd() * rnd() * w * dry; g.strokeStyle = wg(rnd() * .1); g.lineWidth = (h - 4) / n * rr(.7, 1.15); g.beginPath(); g.moveTo(a, y); g.lineTo(e, y + rr(-.6, .6)); g.stroke(); } }
const lineCell = (w, h, k) => { const A = [], B = [], ph = rnd() * 9; for (let i = 0; i <= 40; i++) { const u = i / 40, x = 1 + u * (w - 2), p = h * k * (.41 + .06 * Math.sin(ph + u * 7) + rr(-.03, .03)) * Math.min(1, .5 + u * 9) * Math.min(1, .35 + (1 - u) * 9), y = h / 2 + Math.sin(ph * 2 + u * 11) * h * .07; A.push([x, y - p]); B.push([x, y + p]); } trace(A.concat(B.reverse()), true); g.fillStyle = W_; g.fill(); };
const coat = (w, h, dir, k, bw) => { g.fillStyle = wg(k); g.fillRect(-2, -2, w + 4, h + 4); at(w / 2, h / 2, 1, dir, () => { const L = Math.hypot(w, h); for (let i = 0; i < 64; i++) tuft(rr(-L / 2, L / 3), rr(-L / 2, L / 2), rr(L * .15, L * .7), bw * rr(.6, 1.5), wg(Math.max(0, k + rr(-k, k * 1.5)))); }); };
cell('dry', 250, 48, () => strokeCell(250, 48, .95));
cell('line', 250, 14, () => lineCell(250, 14, 1));
cell('line2', 250, 14, () => lineCell(250, 14, .9));
cell('solid', 10, 10, () => { g.fillStyle = W_; g.fillRect(-2, -2, 16, 16); });
cell('blot', 100, 60, () => { paint('8,34 20,14 50,6 82,12 95,30 80,50 46,56 18,50', W_, { coat: 0 }); });
cell('plaster', 150, 150, () => coat(150, 150, 86, .05, 11), { full: 1 });
cell('plank', 128, 128, () => { coat(128, 128, 90, .09, 6); for (let i = 1; i < 4; i++) line([[i * 32, 0], [i * 32 + rr(-1, 1), 64], [i * 32, 128]], wg(.55), 2, { even: 1 }); }, { full: 1 });
const ov = (x, y, rx, ry) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const shp = (P, c, w = 2.6, o) => { paint(P, c, { coat: .5, bw: 5, ...o }); line(P, T.black, w, { closed: 1, t0: .7, t1: .7 }); };
const dish = (x, y, rx, ry, rim) => { shp(ov(x, y, rx, ry), rim, 2.8, { coat: 0 }); paint(ov(x, y - .8, rx - 4.4, ry - 3.4), T.white, { coat: .4, dir: 4, bw: 5 }); line(ov(x, y + .6, rx * .74, ry * .66), dk(T.white, .16), 1.6, { closed: 1, even: 1 }); };
const heap = (x, y, w, h) => [[x - w, y, 1], [x - w * .9, y - h * .55], [x - w * .45, y - h * .95], [x + w * .1, y - h], [x + w * .6, y - h * .82], [x + w * .93, y - h * .4], [x + w, y, 1], [x + w * .5, y + 9], [x - w * .5, y + 9]];
const JOL = mix(T.red, T.yellow, .45), PUFF = mix(lt(T.white, .3), '#fffaf0', .5), EGU = mix(T.yellow, T.earth, .25);
const grains = (M, x0, x1, y0, y1, n) => inside(M, () => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), y = rr(y0, y1), a = rr(-1, 1); line([[x, y], [x + 6 * Math.cos(a), y + 4 * Math.sin(a)]], rnd() < .6 ? mix(JOL, T.yellow, rr(.3, .7)) : dk(JOL, .25), 2, { even: 1 }); } });
const slab = (x, y, r, s = 1) => at(x, y, s, r, () => { shp([[-24, -12], [-23, 4], [-11, 12], [11, 12], [23, 4], [24, -12], [0, -5]], dk(T.white, .18)); shp(ov(0, -12, 24, 11), mix('#fffaf0', T.yellow, .1), 2.6, { coat: .3 }); for (let i = 0; i < 7; i++) dab(rr(-15, 15), rr(-17, -7), 1.6, .8, dk(T.white, .2)); });
cell('mouth', 44, 30, () => { dab(22, 15, 20, 12, mix(SK.warm[1], T.red, .3)); dab(22, 15, 15, 8.5, mix(T.red, T.black, .8)); });
const wood = mix(T.earth, T.yellow, .3), skin = SK.warm;

// ---- the ground
cell('soil', 150, 150, () => { const c = mix('#d3a877', T.white, .22); R(-2, -2, 154, 154, c, { dir: 6, coat: .8 }); for (let i = 0; i < 26; i++) dab(rnd() * 150, rnd() * 150, rr(1, 3), rr(.8, 1.8), i % 3 ? dk(c, .3) : lt(c, .5)); for (let i = 0; i < 5; i++) { const x = rr(10, 130), y = rr(10, 130); stroke([[x, y], [x + rr(14, 30), y + rr(-3, 3)]], dk(c, .13), 5, { dry: .8 }); } }, { full: 1 });
cell('water', 220, 220, () => { const c = mix(T.blue, T.white, .3); R(-2, -2, 224, 224, c, { dir: 3, coat: 1 }); for (let i = 0; i < 26; i++) { const x = rr(-10, 190), y = rr(4, 216), w = rr(16, 54); stroke([[x, y], [x + w / 2, y - 3], [x + w, y]], i % 3 ? lt(c, .4) : dk(c, .25), rr(3, 6), { dry: .7 }); } }, { full: 1 });
cell('tuft', 70, 60, () => { for (const [a, l] of [[-44, 34], [-22, 46], [0, 52], [20, 44], [42, 32]]) at(35, 58, 1, a, () => { const D = [[-3, 0, 1], [-2, -l * .5], [0, -l, 1], [4, -l * .5], [3, 0, 1]]; paint(D, a % 4 ? T.green : lt(T.green, .22), { coat: .3 }); line(D, T.black, 1.8); }); });
cell('banana', 176, 250, () => at(13, 0, 1, 0, () => { line('75,246 78,150 74,92', T.black, 21); line('75,244 78,150 74,94', mix(T.green, T.earth, .5), 15); for (const [a, l] of [[-96, 74], [-62, 98], [-28, 108], [8, 106], [44, 100], [82, 80]]) at(75, 96, 1, a, () => { const D = [[0, 4, 1], [-15, -l * .4], [-8, -l * .85], [0, -l, 1], [10, -l * .8], [14, -l * .35]]; wear(D, a % 8 ? mix(T.green, T.yellow, .12) : lt(T.green, .14), { sh: `2,8! 2,${-l}! 40,${-l}! 40,8!` }); line([[0, 0], [1, -l * .92]], lt(T.green, .5), 2.4); for (let i = 2; i < 6; i++) line([[0, -l * i / 7], [i % 2 ? 11 : -11, -l * i / 7 - 9]], dk(T.green, .35), 1.6); }); }));

// ---- the two houses
const wind = (x, y, w, h) => { R(x, y, w, h, mix(T.blue, T.black, .4), { coat: 0 }); stroke([[x + 6, y + h * .7], [x + w * .6, y + 6]], mix(T.blue, T.white, .5), 6); line([[x + w / 2, y], [x + w / 2, y + h]], T.white, 4, { even: 1 }); edge(x, y, w, h, 3.4); R(x - 5, y + h, w + 10, 7, T.white, { coat: 0 }); edge(x - 5, y + h, w + 10, 7, 2); };
cell('front', 250, 200, () => { R(-2, -2, 254, 204, lt(T.yellow, .5), { dir: 88, coat: .7 }); R(-2, 158, 254, 46, T.red, { dir: 3 }); line('0,158 250,157', T.black, 3, { even: 1 }); R(100, 58, 50, 144, T.blue, { dir: 88 }); for (const y of [66, 112, 158]) edge(108, y, 34, 36, 2.4); edge(100, 58, 50, 146, 4); dab(142, 134, 4, 4, T.yellow); wind(26, 62, 48, 50); wind(176, 62, 48, 50); }, { full: 1 });
cell('cookroom', 320, 210, () => { // the kitchen seen from the yard: smoke on the wall, a shelf of pots, plates in a rack, calabashes
  R(-2, -2, 324, 214, mix(T.blue, T.white, .55), { dir: 88, coat: .6 }); stroke('110,206 120,120 96,50 130,-6', mix(T.blue, T.grey, .45), 80, { dry: .9, hair: 5 });
  R(178, 84, 136, 9, wood, { coat: 0 }); edge(178, 84, 136, 9, 2.4); R(178, 146, 136, 9, wood, { coat: 0 }); edge(178, 146, 136, 9, 2.4);
  for (const [x, w, h, c] of [[206, 30, 34, T.red], [250, 24, 26, mix(T.grey, T.black, .2)], [290, 20, 30, T.green]]) { shp([[x - w * .8, 84 - h, 1], [x - w, 84 - h * .5], [x - w * .6, 84, 1], [x + w * .6, 84, 1], [x + w, 84 - h * .5], [x + w * .8, 84 - h, 1]], c, 3); dab(x, 84 - h, w * .8, 5, T.black); }
  for (let i = 0; i < 5; i++) { dab(196 + i * 17, 128, 7, 18, T.black); dab(196 + i * 17, 128, 5, 15, i % 2 ? T.white : lt(T.blue, .6)); } for (const [x, r] of [[24, 16], [52, 12]]) { line([[x, 0], [x, 46 - r]], T.black, 2.4); dab(x, 48, r, r * 1.1, T.black); dab(x, 48, r - 3, r * 1.1 - 3, mix(T.yellow, T.earth, .5)); }
  shp([[290, 146, 1], [282, 120], [292, 104], [304, 120], [300, 146, 1]], mix(T.earth, T.yellow, .5), 3); }, { full: 1 });

// ---- fire, and what is done with it
const flame = (x, y, s, f) => { for (const [c, k] of [[T.black, 1.14], [T.red, 1], [mix(T.red, T.yellow, .6), .7], [T.yellow, .4]]) at(x, y, s * k, f, () => paint([[0, 0, 1], [-30, -8], [-34, -40], [-16, -74], [-18, -104, 1], [4, -84], [10, -116, 1], [24, -76], [36, -42], [28, -8]], c, { coat: c === T.black ? 0 : .3 })); };
const logs = (x, y, s) => at(x, y, s, 0, () => { for (const [a, l] of [[-14, 62], [16, 60], [2, 54]]) at(0, 0, 1, a, () => { line([[-l, 0], [l, 0]], T.black, 22, { even: 1 }); line([[-l + 3, 0], [l - 3, 0]], mix(T.earth, T.black, .25), 15, { even: 1 }); dab(l, 0, 6, 9, lt(T.earth, .45)); }); });
for (const i of [0, 1]) cell('fire' + i, 150, 150, () => { logs(75, 128, 1); flame(54, 126, .8, i ? -10 : -3); flame(98, 126, .74, i ? 12 : 5); flame(76, 128, i ? 1.06 : .98, i ? 5 : -5); });
const pot = (x, y, s) => at(x, y, s, 0, () => { wear('-62,-74! -72,-40 -50,-4 0,2 50,-4 72,-40 62,-74!', mix(T.grey, T.black, .55), { sh: '20,-90! 30,-30 0,10! 90,10! 90,-90!' }); dab(0, -74, 66, 15, T.black); dab(0, -75, 58, 11, PUFF); for (let i = 0; i < 26; i++) dab(rr(-48, 48), -76 + rr(-7, 6), 3.4, 2, i % 3 ? '#fffaf0' : dk(T.white, .2)); });
/** Mother is the painted lady of the street, not old here, and her arm that led a child stirs the rice. */
const mother = () => { const f = face34, t = tie34; face34 = (o) => f({ ...o, old: 0, fold: 1.2, browcol: undefined, smile: 6 }); tie34 = () => t(T.yellow, { kr: 10 }); P.grandma({ bag: 0 }); face34 = f; tie34 = t; };
cell('mother', 210, 300, () => at(134, 294, .42, 0, () => { logs(-190, -14, 1.2); flame(-232, -20, .74, -8); flame(-150, -20, .74, 8); flame(-190, -14, .86, 0); pot(-190, -108, 1.28); line('-150,-318 -176,-250 -190,-196', T.black, 16, { even: 1 }); line('-150,-318 -176,-250 -190,-196', T.earth, 10, { even: 1 }); mother(); line([[-150, -330], [-143, -352]], T.earth, 10, { even: 1 }); }), { mw: 210 / .42 * M });
cell('steam', 90, 100, () => { for (const x of [18, 45, 72]) line([[x, 96], [x - 10, 74], [x + 8, 50], [x - 7, 26], [x + 4, 6]], W_, 9); });

// ---- killing and being killed
const rat = (x, y, s) => at(x, y, s, 0, () => { line('58,-10 84,-4 104,-18 122,-10', T.black, 7); line('58,-10 84,-4 104,-18 122,-10', mix(T.red, T.white, .5), 3.6); const c = mix(T.grey, T.black, .35); wear('-34,-4 -20,-30 20,-38 52,-24 60,-6 20,2 -20,2', c, { sh: '-40,0! 60,0! 60,-12! -40,-10!' }); paint('-18,-26 14,-34 44,-24 30,-16 -6,-16', lt(c, .5), { coat: .3 }); wear('-76,-10! -46,-28 -26,-18 -26,0 -46,2', c, {}); dab(-26, 2, 11, 9, T.black); dab(-26, 2, 8, 6, mix(T.red, T.white, .45)); dab(-76, -10, 4, 4, T.black); for (const [a, b] of [[-55, -17], [-49, -11]]) { line([[a - 4, b - 4], [a + 4, b + 4]], T.black, 2.4, { even: 1 }); line([[a + 4, b - 4], [a - 4, b + 4]], T.black, 2.4, { even: 1 }); } for (const [x2, h] of [[-8, 56], [4, 60], [30, 58], [42, 50]]) { line([[x2, -30], [x2 + 2, -h]], T.black, 7); line([[x2, -30], [x2 + 2, -h + 2]], mix(T.red, T.white, .5), 3.6); } });
const broom = (x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI - 90, l = Math.hypot(x1 - x0, y1 - y0); at(x0, y0, 1, a, () => { line([[0, -60], [0, l - 90]], T.black, 14, { even: 1 }); line([[0, -58], [0, l - 90]], T.earth, 8.5, { even: 1 }); for (let i = 0; i < 26; i++) line([[(i - 13) * .8, l - 104], [(i - 13) * 2.4 + rr(-2, 2), l]], [T.yellow, mix(T.yellow, T.earth, .5), dk(T.yellow, .35)][i % 3], 4); line([[-15, l - 92], [15, l - 92]], T.red, 11, { even: 1 }); }); };
cell('killer', 190, 252, () => at(118, 246, .46, 0, () => { P.girl({ armup: 0 }); broom(2, -214, -78, 6); hand(4, -208, 14, .72, SK.warm, 'fist'); rat(-150, 4, 1); }), { mw: 190 / .46 * M });

// ---- hungry, and drinking
const plate = (x, y, s) => at(x, y, s, 0, () => dish(0, 0, 58, 24, T.blue));
const sadBoy = () => { const f = faceFront, b = bagPoly; faceFront = (o) => f({ ...o, smile: -8, browA: 7, slant: -5, lid: 4 }); bagPoly = () => {}; P.boy(); faceFront = f; bagPoly = b; };
cell('hungry', 130, 280, () => at(60, 272, .44, 0, () => { sadBoy(); for (const d of [-1, 1]) { const x = d * 78 + 4; line([[x, -300], [x + d * 8, -286], [x, -272], [x + d * 8, -258], [x, -244]], T.black, 6, { even: 1 }); } plate(56, -204, 1.02); hand(82, -200, 60, .7, SK.dark, 'fist'); }), { mw: 130 / .44 * M });
const cup = (x, y, s, r) => at(x, y, s, r, () => { wear('-17,-24! 17,-24! 13,20! -13,20!', lt(T.blue, .3), { sh: '4,-30! 4,24! 30,24! 30,-30!' }); dab(0, -24, 17, 5, T.black); dab(0, -24, 13.5, 3.4, '#dff0f8'); });
cell('drinker', 130, 250, () => at(68, 244, .46, 0, () => { P.girl({ armup: 0 }); cup(-68, -388, 1.05, 52); limb('10,-332! -12,-300 -46,-292 -74,-352! -58,-366! -40,-322 -20,-324 26,-352!', SK.warm, '10,-300! -46,-286 -80,-340! -40,-250! 20,-280!'); hand(-66, -354, 196, .74, SK.warm, 'fist'); }), { mw: 130 / .46 * M });
cell('bucket', 130, 130, () => { line('16,46 40,8 90,8 114,46', T.black, 6, { even: 1 }); wear('10,46! 26,122 65,128 104,122 120,46!', T.red, { sh: '78,30! 84,140! 130,140! 130,30!', hi: ['26,60 34,104'] }); shp(ov(65, 46, 55, 17), dk(T.red, .3), 3, { coat: 0 }); paint(ov(65, 49, 47, 12), mix(T.blue, T.white, .45), { coat: .3 }); stroke('36,50 60,45 84,50', '#f4fbff', 5, { dry: .4 }); stroke('70,54 92,52', '#f4fbff', 3.4, { dry: .4 }); });

// a boy on the ground with his hand at his mouth. The same boy as the hungry one would confuse, so his shirt is another
const GINGHAM = cloth.gingham;
cell('eater', 128, 178, () => at(64, 172, .44, 0, () => {
  const b = bagPoly; bagPoly = () => {}; cloth.gingham = (e, c, st) => { if (st > 20) cloth.stripes(e, T.red, 30, 9, 0); }; g.save(); g.beginPath(); g.rect(-160, -420, 320, 336); g.clip(); at(0, 188, 1, 0, () => P.boy()); g.restore(); bagPoly = b; cloth.gingham = GINGHAM;
  const k = SK.dark, half = (f) => { g.save(); g.scale(f, 1); wear('-8,-92 40,-92 92,-62 124,-40 122,-14! 84,-12 44,-34 -8,-40!', T.yellow, { folds: ['20,-78 60,-62 96,-38'] }); g.restore(); }, shin = (f) => { g.save(); g.scale(f, 1); limb('112,-40 124,-24 112,-8 60,2 -14,6! -16,-20! 40,-26 84,-38', k); g.restore(); }; half(-1); half(1); shin(1); shin(-1);
  limb('48,-150! 86,-134 92,-166 26,-226! 10,-212! 56,-160 40,-132!', k, '60,-120! 96,-150 40,-200! 100,-220! 120,-120!'); hand(20, -214, 150, .66, k, 'fist'); dab(8, -232, 9, 7, T.black); dab(8, -232, 6.6, 5, '#fffaf0');
}), { mw: 128 / .44 * M });

// ---- the river's two men, and what they are after
const fish = (x, y, s, r, c = mix(T.grey, T.blue, .35)) => at(x, y, s, r, () => { const D = '-70,0! -48,-24 -6,-34 34,-20 54,-6! 84,-30! 78,0 86,28! 54,8! 30,24 -10,32 -50,20'; wear(D, c, { sh: '-80,8! -40,14 20,8 90,2! 90,50! -80,50!', print: () => { for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) line([[-18 + i * 15, j * 12 - 6], [-10 + i * 15, j * 12], [-18 + i * 15, j * 12 + 6]], dk(c, .35), 2); } }); paint('-14,-33 6,-52 26,-24', T.red, { coat: .3 }); line('-14,-33 6,-52 26,-24', T.black, 2.8); dab(-50, -5, 6.4, 7, T.white); dab(-51, -5, 3.4, 4, T.black); line('-36,-18 -30,0 -36,17', T.black, 2.8); });
cell('fish', 190, 136, () => { at(95, 82, 1.05, -4, () => { wear('-84,14! -66,42 0,52 66,42 84,14!', mix(T.yellow, T.earth, .4), { print: () => { for (let i = -4; i < 5; i++) line([[i * 20 - 8, 8], [i * 18 + 6, 54]], dk(T.earth, .3), 3); } }); dab(0, 14, 84, 14, T.black); dab(0, 13, 78, 10, mix(T.earth, T.black, .4)); }); fish(94, 62, 1.02, -6); });
cell('angler', 270, 336, () => at(64, 328, .4, 0, () => { line('46,-300 150,-560 392,-800', T.black, 24, { even: 1 }); line('46,-300 150,-560 392,-800', T.yellow, 14, { even: 1 }); line('392,-798 424,-560 430,-130', T.black, 6.5, { even: 1 }); dab(430, -112, 18, 24, T.black); dab(430, -112, 13, 19, T.red); P.driver(); line([[60, -346], [80, -406]], mix(T.yellow, T.earth, .4), 11, { even: 1 }); hand(69, -372, 0, .86, SK.deep, 'fist'); }), { mw: 270 / .4 * M });
cell('catcher', 150, 330, () => at(66, 322, .4, 0, () => { P.father({ c: T.green, on: T.yellow, phone: 0 }); at(-10, -636, .57, 6, () => cap34(T.red, { print: () => cloth.stripes([-70, -250, 100, -100], T.white, 30, 5, -14) })); for (const [x, y, r, s] of [[96, -226, 84, .92], [134, -212, 98, .86]]) { line([[106, -326], [x + 4, y - 60]], T.black, 4, { even: 1 }); fish(x, y, s, r); } hand(102, -344, -2, .95, SK.warm, 'fist'); }), { mw: 150 / .4 * M });
cell('father', 130, 330, () => at(66, 322, .4, 0, () => P.father({ phone: 0 })), { mw: 130 / .4 * M });

// ---- the food on its table: rice, yam, and beans, so that it is food and no one dish
const beans = (x, y) => { shp([[x - 34, y - 6, 1], [x - 26, y + 18], [x, y + 26], [x + 26, y + 18], [x + 34, y - 6, 1]], T.earth, 3); dab(x, y - 6, 34, 10, T.black); dab(x, y - 7, 30, 8, mix(T.red, T.black, .35)); for (let i = 0; i < 22; i++) dab(x + rr(-24, 24), y - 9 + rr(-5, 5), 3.6, 2.6, i % 2 ? mix(T.red, T.black, .1) : mix(T.earth, T.white, .3)); };
cell('food', 270, 104, () => { dish(70, 62, 62, 28, T.blue); const Q = heap(70, 66, 44, 42); shp(Q, JOL); grains(Q, 26, 114, 24, 74, 130); at(196, 60, 1, 0, () => { dish(0, 4, 62, 28, T.green); slab(-24, 0, -5, .9); slab(22, -2, 6, .9); slab(0, 13, 0, .9); }); beans(134, 72); });

function paintSheet() {
  const L = [...LIST].sort((a, b) => b.h - a.h); let k = 1.6, spots;
  for (; !spots; k -= .02) { const s = []; let x = 0, y = 0, row = 0, ok = true; for (const c of L) { const w = Math.ceil(c.w * k) + 6, h = Math.ceil(c.h * k) + 6; if (x + w > AW) { x = 0; y += row; row = 0; } if (y + h > AH) { ok = false; break; } s.push([c, x, y, w, h]); x += w; row = Math.max(row, h); } if (ok) { spots = s; break; } }
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const c = cv.getContext('2d'); use(c); makeCloth(); INK = () => T.black;
  for (const [o, x, y, w, h] of spots) {
    reseed(o.n.split('').reduce((a, b) => a * 31 + b.charCodeAt(0) | 0, 7)); cache.clear(); c.save(); c.beginPath(); c.rect(x + 1, y + 1, w - 2, h - 2); c.clip(); c.translate(x + 3, y + 3); c.scale(k, k); o.fn(); c.restore();
    const I = o.full ? 1 : 0; CELLS[o.n] = { u0: (x + 3 + I) / AW, v0: 1 - (y + 3 + I) / AH, u1: (x + 3 + o.w * k - I) / AW, v1: 1 - (y + 3 + o.h * k - I) / AH, w: o.w, h: o.h, mw: o.mw };
  }
  return { canvas: cv, k };
}

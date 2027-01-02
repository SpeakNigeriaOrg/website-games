// One sheet of painted pieces (2048 x 1024). Everything in the street is cut from it.
// White cells are tinted by the geometry: they are the brush itself (a dry stroke, a line, a drip, a plaster coat).
'use strict';
const C = { cream: T.white, yellow: T.yellow, rust: T.red, earth: T.earth, green: T.green, blue: T.blue, stone: T.grey, black: T.black };
const rng = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const tile = (w, h, k, fn) => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.scale(k, k); fn(x, w, h); c.k = k; return c; };
const CELLS = {}, LIST = [], DROPPED = new Set(), dropCells = (...n) => { for (const q of n) { DROPPED.add(q); const i = LIST.findIndex(c => c.n === q); if (i >= 0) LIST.splice(i, 1); } };
const cell = (n, w, h, fn, o = {}) => LIST.push({ n, w, h, fn, ...o });
const M = .0023; // metres per figure unit
const fig = (n, b, fn, s = .4) => cell(n, (b[2] - b[0]) * s, (b[3] - b[1]) * s, () => at(-b[0] * s, -b[1] * s, s, 0, fn), { mw: (b[2] - b[0]) * M, mh: (b[3] - b[1]) * M, ax: -b[0] / (b[2] - b[0]), ay: b[3] * M });

const W_ = '#ffffff', wg = t => mix('#ffffff', '#000000', t);
function strokeCell(w, h, dry, rag) { const n = Math.round(h / 1.6); g.lineCap = 'butt'; for (let i = 0; i < n; i++) { const y = 2 + (i + .5) * (h - 4) / n, a = 2 + rnd() * w * (rag ? .3 : .06), e = w - 2 - rnd() * rnd() * w * dry; g.strokeStyle = wg(rnd() * .1); g.lineWidth = (h - 4) / n * rr(.8, 1.4); g.beginPath(); g.moveTo(a, y); g.lineTo(e, y + rr(-.6, .6)); g.stroke(); if (rnd() < .3) { g.save(); g.globalCompositeOperation = 'destination-out'; const q = rr(a, e); g.fillRect(q, y - .8, rr(8, w * .3), 1.7); g.restore(); } } }
const lineCell = (w, h, k) => { const A = [], B = [], ph = rnd() * 9; for (let i = 0; i <= 40; i++) { const u = i / 40, x = 1 + u * (w - 2), p = h * k * (.36 + .09 * Math.sin(ph + u * 7) + rr(-.03, .03)) * Math.min(1, .5 + u * 9) * Math.min(1, .35 + (1 - u) * 9), y = h / 2 + Math.sin(ph * 2 + u * 11) * h * .07; A.push([x, y - p]); B.push([x, y + p]); } trace(A.concat(B.reverse()), true); g.fillStyle = W_; g.fill(); };
const coat = (w, h, dir, k, bw) => { g.fillStyle = wg(k); g.fillRect(-2, -2, w + 4, h + 4); at(w / 2, h / 2, 1, dir, () => { const L = Math.hypot(w, h); for (let i = 0; i < 64; i++) tuft(rr(-L / 2, L / 3), rr(-L / 2, L / 2), rr(L * .15, L * .7), bw * rr(.6, 1.5), wg(Math.max(0, k + rr(-k, k * 1.5)))); }); };

// ---- brush
cell('brush', 250, 40, () => strokeCell(250, 40, .55), { tint: 1 });
cell('dry', 250, 48, () => strokeCell(250, 48, .95, 1), { tint: 1 });
cell('line', 250, 14, () => lineCell(250, 14, 1), { tint: 1 });
cell('line2', 250, 14, () => lineCell(250, 14, .9), { tint: 1 });
cell('solid', 10, 10, () => { g.fillStyle = W_; g.fillRect(-2, -2, 16, 16); }, { tint: 1 });
cell('scab', 92, 92, () => { const p = []; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, k = rr(.62, 1); p.push([46 + Math.cos(a) * 43 * k, 46 + Math.sin(a) * 43 * k, rnd() < .4 ? 1 : 0]); } paint(p, wg(.05), { coat: 1 }); }, { tint: 1 });
cell('blob', 24, 18, () => dab(12, 9, 10, 7, W_), { tint: 1 });
cell('drip', 90, 110, () => { for (let i = 0; i < 15; i++) { const x = rr(5, 85), l = rr(18, 100), w = rr(3, 9); paint([[x - w, 0, 1], [x + w, 0, 1], [x + w * .7, l * .5], [x + w * .2, l], [x - w * .5, l * .8], [x - w * .8, l * .4]], W_, { coat: 0 }); } }, { tint: 1 });
cell('crack', 40, 90, () => { crack(8, 2, 22, 84, W_); crack(16, 34, 18, 22, W_); }, { tint: 1 });
cell('plaster', 200, 200, () => coat(200, 200, 86, .07, 11), { tint: 1, full: 1 });
cell('plank', 128, 128, () => { coat(128, 128, 90, .09, 6); for (let i = 0; i <= 5; i++) line([[i * 25.6, 0], [i * 25.6 + rr(-1, 1), 64], [i * 25.6, 128]], wg(.72), 2.6, { even: 1 }); for (const y of [16, 108]) line([[0, y], [64, y + 1], [128, y]], wg(.5), 2, { even: 1 }); }, { tint: 1, full: 1 });
const zinc = (w, h, col) => () => { sheets(-6, w + 6, -4, h + 3, 0, col, 16); };
cell('zinc', 200, 130, zinc(200, 130, mix(T.earth, T.red, .3)), { full: 1 });
cell('zinc2', 200, 130, zinc(200, 130, mix(T.earth, T.black, .22)), { full: 1 });
cell('zinc3', 120, 100, () => { R(-2, -2, 124, 104, lt(T.grey, .12), { dir: 88 }); for (let i = 0; i < 13; i++) { line([[i * 10, 0], [i * 10, 100]], dk(T.grey, .4), 1.7, { even: 1 }); if (i % 3 === 0) stroke([[i * 10 + 4, 0], [i * 10 + 4, 70]], mix(T.grey, T.earth, .5), 5, { dry: .9 }); } }, { full: 1 });

// ---- openings
cell('louvre', 100, 118, () => louvre(9, 8, 82, 88, T.red));
cell('louvre2', 100, 118, () => louvre(9, 8, 82, 88, null));
cell('shutter', 92, 110, () => { R(0, 0, 92, 110, dk(T.earth, .55), { coat: .5 }); R(6, 6, 38, 98, T.green, { dir: 88 }); R(48, 6, 38, 98, mix(T.green, T.grey, .4), { dir: 88 }); for (const x of [10, 52]) for (let i = 0; i < 9; i++) line([[x, 14 + i * 9.6], [x + 30, 14 + i * 9.6]], T.black, 1.7, { even: 1 }); line(rect(1, 1, 90, 108), T.black, 2.4, { closed: 1, even: 1 }); });
cell('grille', 100, 100, () => { R(0, 0, 100, 100, T.white, { coat: .3 }); R(7, 7, 86, 86, dk(T.blue, .7), { coat: .5 }); stroke([[20, 12], [44, 88]], mix(T.blue, T.grey, .5), 13, { dry: .4 }); for (let i = 1; i < 6; i++) line([[7 + i * 14.4, 7], [7 + i * 14.4, 93]], T.white, 2.6, { even: 1 }); for (const y of [36, 64]) line([[7, y], [93, y]], T.white, 2.6, { even: 1 }); line(rect(1, 1, 98, 98), T.black, 2.4, { closed: 1, even: 1 }); });
cell('door', 64, 128, () => { R(0, 0, 64, 130, T.white, { dir: 88, coat: 1 }); for (const y of [8, 50, 92]) for (const x of [8, 35]) { line(rect(x, y, 21, 34), wg(.55), 2.2, { closed: 1, even: 1 }); line([[x + 21, y], [x + 21, y + 34], [x, y + 34]].map(p => [...p, 1]), wg(.72), 2.6, { even: 1 }); } dab(56, 70, 3, 3, T.black); line(rect(1, 1, 62, 128), T.black, 3, { closed: 1, even: 1 }); }, { full: 1 });
cell('shop', 250, 170, () => shopShelves(250, 170));
cell('clothshop', 210, 150, () => clothShop(210, 150));
cell('slippers', 128, 118, () => { R(0, 0, 128, 118, '#17110f', { coat: 0 }); const c = [T.red, T.yellow, T.blue, T.white, T.green, mix(T.red, T.white, .5)]; for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { if (rnd() < .06) continue; const x = 9 + i * 15.4 + rr(-1, 1), y = 13 + r * 23, k = c[rnd() * 6 | 0]; for (const d of [-3.4, 3.4]) { dab(x + d, y, 3.2, 9, k); line([[x + d - 2, y - 2], [x + d, y - 6], [x + d + 2, y - 2]], dk(k, .6), 1.8, { even: 1 }); } } for (let r = 0; r < 5; r++) line([[0, 5 + r * 23], [128, 5 + r * 23]], T.earth, 2, { even: 1 }); });
cell('gate', 180, 130, () => { R(0, 0, 180, 130, mix(T.black, T.blue, .12), { dir: 88 }); for (let i = 0; i < 18; i++) line([[5 + i * 10, 4], [5 + i * 10, 126]], mix(T.black, T.grey, .35), 2, { even: 1 }); for (const y of [30, 86]) line([[0, y], [180, y]], mix(T.black, T.grey, .3), 4, { even: 1 }); for (const x of [45, 135]) line([[x - 26, 58], [x, 34], [x + 26, 58], [x, 82]].map(p => [...p, 1]), T.yellow, 3.4, { closed: 1, even: 1 }); line([[90, 0], [90, 130]], T.black, 6, { even: 1 }); });
cell('rail', 160, 50, () => { for (let i = 0; i < 17; i++) line([[4 + i * 9.5, 4], [4 + i * 9.5 + (i === 6 ? 3 : 0), 48]], T.black, 2.3, { even: 1 }); line([[0, 4], [80, 5], [160, 4]], T.black, 5, { even: 1 }); line([[0, 45], [160, 45]], T.black, 3, { even: 1 }); });
cell('hoops', 160, 50, () => { for (let i = 0; i < 9; i++) { const x = 9 + i * 17.7; line([[x, 6], [x + 8, 25], [x, 44], [x - 8, 25]], T.white, 2.8, { closed: 1, even: 1 }); } line([[0, 4], [80, 5], [160, 4]], T.black, 5, { even: 1 }); line([[0, 46], [160, 46]], T.black, 4, { even: 1 }); });
cell('balusters', 160, 56, () => { for (let i = 0; i < 11; i++) { const x = 8 + i * 14.4; paint([[x - 5, 8, 1], [x + 5, 8, 1], [x + 2, 18], [x + 6, 32], [x + 3, 42], [x + 5, 50, 1], [x - 5, 50, 1], [x - 3, 42], [x - 6, 32], [x - 2, 18]], T.white, { coat: .3 }); line([[x + 3, 10], [x + 1, 20], [x + 5, 32], [x + 3, 48]], dk(T.grey, .3), 2.6); } R(0, 0, 160, 10, T.white, { coat: .4 }); R(0, 48, 160, 8, T.white, { coat: .4 }); for (const y of [1, 10, 48, 55]) line([[0, y], [80, y], [160, y]], T.black, 2, { even: 1 }); });
cell('arch', 128, 150, () => { g.fillStyle = wg(.06); g.fillRect(-2, -2, 134, 156); at(64, 75, 1, 88, () => { for (let i = 0; i < 30; i++) tuft(rr(-90, 30), rr(-66, 66), rr(20, 90), 9, wg(rr(0, .14))); }); g.save(); g.globalCompositeOperation = 'destination-out'; trace(flat('14,160! 14,64! 22,34 44,14 64,8 84,14 106,34 114,64! 114,160!', true), true); g.fill(); g.restore(); line('14,152! 14,64! 22,34 44,14 64,8 84,14 106,34 114,64! 114,152!', wg(.85), 3.4, { even: 1 }); }, { tint: 1 });
cell('ac', 48, 36, () => { R(1, 1, 46, 33, T.white, { coat: .4 }); dab(19, 18, 13, 13, dk(T.grey, .35)); dab(19, 18, 10, 10, T.black); for (let i = 0; i < 4; i++) line([[10, 10 + i * 5], [28, 10 + i * 5]], T.grey, 1.2, { even: 1 }); line(rect(1, 1, 46, 33), T.black, 2.4, { closed: 1, even: 1 }); });
cell('wash', 200, 92, () => { line([[0, 6], [100, 11], [200, 5]], T.black, 2, { even: 1 }); shirtUp(8, 8, 32, 42, T.white); sheetUp(50, 9, 34, 66, T.red); shirtUp(92, 10, 28, 36, T.blue); sheetUp(128, 9, 36, 74, T.yellow, b => cloth.leaves(b, T.red, T.white, 18)); shirtUp(172, 7, 22, 30, T.green); });
cell('strips', 50, 100, () => { [[2, T.red, T.yellow, 9], [14, T.blue, T.white, 10], [26, T.yellow, T.red, 7], [38, T.green, T.white, 9]].forEach(([x, c, d, n]) => { for (let i = 0; i < n; i++) { R(x, 1 + i * 9.6, 9, 9, c, { coat: 0, k: .7 }); R(x + 2, 4 + i * 9.6, 5, 3.4, d, { coat: 0, k: .5 }); } }); });
cell('bills', 58, 34, () => { bill(2, 3, 14, 22, T.white, 3); bill(20, 5, 15, 21, T.yellow, -4); bill(39, 3, 15, 23, T.white, 2); });

// ---- signs
cell('sILE', 250, 96, () => signBoard(250, 96, 'ILE/', { ground: T.white, face: dk(T.blue, .38), shade: T.red, throw: [11, 9], hi: lt(T.blue, .25), cap: .56, base: .84, gap: 14, pad: 30, wide: 1.2, dx: -42, extra: house }));
cell('sOUNJE', 250, 64, () => signBoard(250, 64, 'OU/NJE.', { ground: T.blue, face: T.yellow, shade: T.black, throw: [10, 9], hi: T.white, cap: .56, base: .72, wide: 1.25, pad: 44 }));
cell('sASO', 200, 64, () => signBoard(200, 64, 'AS.O.', { ground: T.yellow, face: T.red, shade: T.black, throw: [9, 8], hi: T.white, cap: .55, base: .7, wide: 1.2, extra: (w, h) => { shirtUp(12, 18, 24, 28, T.blue); } }));
cell('sOJA', 200, 64, () => signBoard(200, 64, 'O.JA\\', { ground: T.green, face: T.white, shade: T.red, throw: [9, 8], hi: T.white, cap: .5, base: .76, wide: 1.25 }));
cell('sEKA', 270, 60, () => signBoard(270, 60, 'E. KA/A\\BO.\\', { plain: 1, ground: T.white, face: dk(T.green, .1), shade: T.red, throw: [8, 7], hi: lt(T.green, .3), cap: .5, base: .74, pad: 24, gap: 10 }));
cell('heads', 200, 96, () => { R(0, 0, 200, 96, T.white, { dir: 4 }); [[T.blue, () => { faceSide({ skin: SK.ochre, soft: 6, nose: 2 }); hairSide.crop({}); }], [T.yellow, () => { face34({ skin: SK.dark, jaw: 6, nose: 4, brow: 2 }); crop34({ h: 26 }); beard34(T.black, { tache: 1 }); }], [T.red, () => { faceFront({ skin: SK.warm, jaw: 4, mouth: 2 }); cropFront(18); }]].forEach(([c, f], i) => { const q = rect(6 + i * 64, 6, 60, 84, 1); paint(q, c, { dir: 50 }); inside(q, () => at(36 + i * 64, 74, .3, 0, () => { wear('-110,120! -80,30 -24,0 40,0 90,30 120,120!', T.white, {}); f(); })); line(q, T.black, 2.4, { closed: 1, even: 1 }); }); line(rect(1, 1, 198, 94), T.black, 3, { closed: 1, even: 1 }); });

// ---- things
cell('drum', 74, 106, () => at(35, 98, .68, 0, () => { g.save(); g.beginPath(); g.rect(-50, -160, 110, 190); g.clip(); drum(0, 0, 1, 1); g.restore(); }));
fig('table', [-20, -108, 142, 10], () => table(0, 0, 1), .84);
cell('tyre', 64, 64, () => { dab(32, 32, 30, 30, T.black); dab(32, 32, 24, 24, mix(T.black, T.grey, .28)); dab(32, 32, 16, 16, T.black); line([[12, 24], [22, 12], [38, 9]], mix(T.black, T.grey, .55), 3); });
cell('tyrehole', 64, 64, () => { dab(32, 32, 30, 30, T.black); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(32, 32, 13, 0, 7); g.fill(); g.restore(); line([[10, 26], [20, 12], [38, 8]], mix(T.black, T.grey, .5), 3.4); });
fig('bike', [-140, -160, 120, 8], () => parkedBike(), .72);
cell('dish', 52, 52, () => { line([[26, 26], [24, 50]], T.black, 4, { even: 1 }); dab(26, 22, 23, 19, T.black, -30); dab(26, 22, 20, 16, lt(T.grey, .3), -30); line([[26, 22], [40, 8]], T.black, 2.4, { even: 1 }); dab(41, 7, 4, 3, T.red); });
cell('weeds', 64, 44, () => { weeds(20, 42, 1.9, 9); weeds(44, 42, 1.6, 8); });
cell('tree', 210, 226, () => tree(104, 222, 1.02));
cell('palm', 130, 170, () => palm(64, 168, 1.18));
cell('sand', 210, 72, () => blocks(92, 66, 1));

// ---- behind everything
cell('rock', 300, 236, () => boulder(6, 232, 288, 224));
cell('rock2', 170, 92, () => boulder(4, 90, 160, 76, [[.16, -.62, 22, 26, T.white, -34], [.42, -.98, 24, 28, T.red, -6], [.68, -.9, 20, 28, T.blue, 16]]));
cell('town', 500, 74, () => hillTown(500, 74));

// ---- vehicles (sides, front, back are painted square on and wrapped round a box)
const TX = .0102;
cell('taxiS', 340, 142, () => { g.beginPath(); g.rect(0, 0, 340, 142); g.clip(); at(9, 128, .87, 0, () => taxi(0, 0, 1)); });
cell('taxiF', 134, 124, () => taxiEnd(1));
cell('taxiB', 134, 124, () => taxiEnd(0));
cell('kekeS', 230, 160, () => at(4, 156, .86, 0, kekeSide));
cell('kekeF', 134, 164, () => at(67, 160, .92, 0, kekeFront));
cell('kekeB', 294, 379, () => at(147, 371.5, 2.094, 0, kekeBack));

// ---- people
fig('home', [-300, -815, 146, 18], () => { at(-230, 0, 1, 0, P.girl); P.grandma(); }, .38);
fig('boy', [-100, -530, 120, 14], () => P.boy(), .4);
fig('father', [-150, -775, 145, 16], () => P.father(), .39);
fig('trader', [-140, -712, 150, 16], () => P.trader(), .39);
fig('driver', [-120, -806, 185, 14], () => P.driver({ arm: 'lean' }), .38);
fig('mum', [-130, -756, 130, 14], () => P.mum(), .39);
fig('sackman', [-130, -856, 130, 14], () => P.sack(), .37);
fig('sweeper', [-262, -440, 146, 14], () => P.sweeper(), .4);
fig('washer', [-106, -320, 106, 0], () => P.washer(), .4);
fig('tray', [-138, -812, 140, 14], () => P.tray(), .38);
fig('pairback', [-190, -525, 184, 14], () => P.pairback(), .4);
fig('rider', [-150, -765, 166, 8], () => P.rider(), .4);
fig('riderB', [-152, -782, 152, 8], () => P.riderB(), .4);
fig('braid', [-284, -572, 146, 14], () => P.braid(), .4);
fig('greet', [-344, -728, 280, 14], () => at(0, 0, 1, 0, P.greet), .38);
fig('tyreboy', [-222, -486, 196, 14], () => P.tyreboy(), .4);
fig('tailor', [-272, -590, 186, 14], () => P.tailor(), .4);
fig('cook', [-240, -536, 246, 14], () => P.cook(), .39);
fig('ball', [-300, -512, 222, 14], () => P.ball(), .39);
fig('agbada', [-186, -780, 186, 14], () => P.agbada(), .37);
fig('student', [-116, -712, 122, 14], () => P.student(), .4);

// ---- the bits of drawing only this file needs
function signBoard(w, h, s, o) { plank(4, 4, w - 13, h - 14, 0, s, { pad: 40, rust: 0, ...o }); }
function house(w, h) { at(w * .74, h * .84, h / 100, 0, () => { paint('2,-2! 1,-34! 44,-35! 45,-1!', T.yellow, { dir: 88, bw: 5 }); paint('30,-36! 45,-36! 46,-1! 32,0!', dk(T.yellow, .3), { dir: 88, bw: 4 }); paint('-6,-33! 8,-55! 38,-56! 53,-34!', T.red, { dir: 85, bw: 4 }); paint('30,-56! 38,-56! 53,-34! 36,-34!', dk(T.red, .35), { coat: .5 }); paint('13,-2! 13,-23! 23,-23! 23,-2!', dk(T.blue, .4), { coat: 0 }); stroke('-10,0 20,2 58,0', T.green, 6, { dry: .5 }); line('-6,-33! 8,-55! 38,-56! 53,-34!', T.black, 2.2, { closed: 1 }); line('2,-33! 2,-2! 45,-1! 45,-33!', T.black, 2.2); }); }
function shopShelves(w, h) {
  R(0, 0, w, h + 2, '#17110f', { coat: 0 });
  for (const [sy, sh, kind] of [[44, 34, 1], [86, 34, 0], [128, 34, 1], [168, 34, 2]]) { let x = 5; while (x < w - 14) {
    const c = [T.red, T.yellow, T.blue, T.white, T.green, T.earth][rnd() * 6 | 0], d = dk(c, .15), l = [T.white, T.yellow, T.red][rnd() * 3 | 0], n = 2 + (rnd() * 4 | 0), t = rnd();
    for (let i = 0; i < n && x < w - 14; i++) {
      if (t < .34) { R(x, sy - 18, 11, 18, d, { coat: 0, k: .3 }); line([[x, sy - 18], [x + 11, sy - 18]], T.grey, 3, { even: 1 }); R(x + 1, sy - 13, 9, 6, l, { coat: 0, k: .3 }); if (kind) { R(x, sy - 33, 11, 13, d, { coat: 0, k: .3 }); line([[x, sy - 33], [x + 11, sy - 33]], T.grey, 2.6, { even: 1 }); } x += 12.6; }
      else if (t < .6) { paint([[x, sy], [x + 1, sy - sh * .8, 1], [x + 9, sy - sh * .86, 1], [x + 17, sy - sh * .78, 1], [x + 18, sy]], d, { coat: 0 }); dab(x + 9, sy - sh * .38, 5.6, 5, l); x += 16; }
      else if (t < .8) { paint([[x, sy, 1], [x, sy - 18], [x + 3, sy - 23], [x + 3, sy - 30, 1], [x + 6, sy - 30, 1], [x + 6, sy - 23], [x + 9, sy - 18], [x + 9, sy, 1]], d, { coat: 0 }); R(x + 1, sy - 14, 7, 6, l, { coat: 0, k: .3 }); x += 10.4; }
      else { for (let j = 0; j < 3; j++) R(x + (j % 2), sy - 9 - j * 9, 22, 8.4, j % 2 ? d : dk(c, .05), { coat: 0, k: .5 }); x += 23; }
    } x += rr(1, 6); }
    line([[0, sy + 1], [w / 2, sy + 2], [w, sy + 1]], dk(T.earth, .3), 4, { even: 1 }); }
  line(rect(1, 1, w - 2, h), T.black, 4, { closed: 1, even: 1 });
}
function clothShop(w, h) {
  R(0, 0, w, h + 2, '#17110f', { coat: 0 }); const nm = ['adire', 'fans', 'wheels', 'lattice', 'comb', 'feather', 'oniko', 'alaari', 'lozenge'];
  for (let i = 0; i < 5; i++) { const x = 5 + i * 27, D = rect(x, 6, 23, rr(74, 108), 2); wear(D, T.blue, { print: pat(nm[i], .62), line: 2 }); }
  for (let r = 0; r < 9; r++) { const y = 18 + r * 14.6; R(146, y, 56, 11.6, [T.red, T.blue, T.yellow, T.green, T.white][r % 5], { coat: .3 }); inside(rect(146, y, 56, 11.6), () => pat(nm[(r * 4 + 2) % 9], .5)([146, y, 202, y + 12])); line([[146, y + 12], [174, y + 12.6], [203, y + 12]], T.black, 2, { even: 1 }); }
  line(rect(1, 1, w - 2, h), T.black, 4, { closed: 1, even: 1 });
}
function hillTown(w, h) {
  paint([[-4, h, 1], [-4, 40, 1], [60, 26], [150, 34], [240, 16], [330, 24], [420, 12], [w + 4, 30, 1], [w + 4, h, 1]], mix(T.green, T.grey, .35), { bw: 5 });
  for (let r = 0; r < 4; r++) for (let x = -8; x < w; x += rr(20, 34)) { const Y = 34 + r * 12 + Math.sin(x * .02 + 1) * -7 + rr(-3, 3), ww = rr(18, 32), hh = rr(7, 12), c = [lt(T.yellow, .4), lt(T.earth, .5), T.white, lt(T.grey, .3), lt(T.red, .55)][rnd() * 5 | 0]; if (rnd() < .1) { dab(x, Y, 13, 9, T.green); dab(x + 5, Y - 4, 8, 6, mix(T.green, T.yellow, .25)); continue; } R(x, Y, ww, hh + 12, mix(c, T.grey, .2), { coat: .3 }); for (let i = 4; i < ww - 4; i += 7) R(x + i, Y + 3, 3, 4, dk(T.blue, .5), { coat: 0, k: .3 }); paint([[x - 3, Y, 1], [x + ww * .22, Y - 7, 1], [x + ww * .78, Y - 7, 1], [x + ww + 3, Y, 1]], mix([T.red, T.earth, dk(T.earth, .3), dk(T.red, .2)][rnd() * 4 | 0], T.grey, .14), { dir: 80, bw: 3 }); line([[x - 3, Y], [x + ww + 3, Y]], dk(T.earth, .6), 1.4, { even: 1 }); }
}
function parkedBike() { // side on, facing left
  for (const x of [-94, 78]) { dab(x, -34, 35, 35, T.black); dab(x, -34, 27, 27, mix(T.earth, T.grey, .4)); for (let i = 0; i < 5; i++) line([[x + Math.cos(i * .628) * 27, -34 + Math.sin(i * .628) * 27], [x - Math.cos(i * .628) * 27, -34 - Math.sin(i * .628) * 27]], T.black, 1.8, { even: 1 }); dab(x, -34, 7, 7, T.black); }
  line('-94,-34 -62,-112', T.grey, 7, { even: 1 }); line('78,-34 10,-40 -30,-40', T.black, 8, { even: 1 }); paint('-34,-76! 22,-78! 28,-34! -26,-28!', mix(T.black, T.grey, .4), {}); dab(-2, -46, 15, 14, T.grey); line('0,-34 60,-26 112,-32', T.grey, 8, { even: 1 });
  wear('-64,-116! -30,-124 8,-108 14,-84! -40,-80!', T.red, { hi: ['-54,-108 -24,-114'], hw: 5 }); paint('-122,-68! -96,-78 -66,-66! -62,-58! -92,-68 -118,-58!', T.red, { coat: 0 }); paint('40,-84! 108,-82 120,-64! 60,-70!', T.red, { coat: 0 }); wear('0,-104! 40,-112 100,-110 112,-96! 40,-90!', T.black, { hi: ['20,-104 90,-106'], hw: 4 });
  dab(-84, -112, 13, 14, T.black); dab(-88, -112, 8, 10, lt(T.yellow, .5)); line('-64,-114 -52,-136 -30,-138', T.black, 6, { even: 1 }); line('-54,-134 -60,-152', T.black, 3, { even: 1 }); dab(-61, -153, 8, 6, T.black); line('10,-34 24,0', T.black, 5, { even: 1 });
}
function taxiEnd(front) { // 160 x 148 units, ground at the bottom
  at(67, 122, .82, 0, () => {
    for (const s of [-1, 1]) R(s * 66 - 11, -26, 22, 28, T.black, { coat: 0 });
    const B = '-78,-20! -80,-62 -74,-82! -66,-92! -56,-134! -46,-142 46,-142 56,-134! 66,-92! 74,-82! 80,-62 78,-20!'; paint(B, T.green, { dir: 2, bw: 8 });
    inside(B, () => { paint('-80,-30! 80,-30! 80,0! -80,0!', dk(T.green, .45), {}); if (front) for (const s of [-1, 1]) stroke([[s * 50, -84], [s * 44, -74], [s * 30, -66]], lt(T.green, .3), 5, { dry: .5 }); });
    const w = '-60,-92! -51,-131! 51,-131! 60,-92!'; paint(w, dk(T.blue, .72), { coat: .5 }); inside(w, () => { stroke('-44,-90 -24,-134', mix(T.grey, T.blue, .22), 14, { dry: .3 }); stroke('-20,-90 -4,-134', mix(T.grey, T.blue, .3), 6, { dry: .3 }); if (front) { dab(-24, -100, 17, 13, T.black); dab(-24, -116, 9, 10, SK.dark[0]); dab(24, -96, 15, 11, T.black); R(-56, -131, 112, 6, T.yellow, { coat: 0 }); } else { for (const x of [-26, 22]) { dab(x, -92, 15, 12, T.black); dab(x, -108, 9, 10, T.black); } } }); line(w, T.white, 3.6, { closed: 1, even: 1 });
    if (front) { R(-34, -62, 68, 16, T.black, { coat: 0 }); for (let i = 0; i < 3; i++) line([[-32, -58 + i * 5], [32, -58 + i * 5]], T.grey, 1.6, { even: 1 }); dab(0, -54, 6, 5, T.white); for (const s of [-1, 1]) { R(s * 54 - 17, -64, 34, 19, T.white, { coat: .2 }); line(rect(s * 54 - 17, -64, 34, 19), T.black, 2.4, { closed: 1, even: 1 }); R(s * 73 - 4, -62, 8, 16, mix(T.yellow, T.red, .4), { coat: 0 }); } }
    else { line([[-78, -70], [78, -70]], T.yellow, 5, { even: 1 }); line([[-79, -61], [79, -61]], T.yellow, 4, { even: 1 }); for (const s of [-1, 1]) { R(s * 66 - 11, -84, 22, 30, T.red, { coat: .2 }); R(s * 66 - 11, -66, 22, 8, T.white, { coat: 0 }); line(rect(s * 66 - 11, -84, 22, 30), T.black, 2.2, { closed: 1, even: 1 }); } }
    wear('-82,-40! 82,-42! 82,-20! -82,-18!', dk(T.grey, .6), { hi: ['-70,-34 0,-36 60,-35'], hw: 4 }); paint('-46,-41! -28,-41! -28,-19! -46,-19!', T.green, { coat: 0 }); paint('-40,-41! -34,-41! -34,-19! -40,-19!', T.white, { coat: 0 }); R(-19, -38, 38, 14, front ? T.white : T.yellow, { coat: 0 }); line([[-14, -31], [14, -31]], T.black, 4, { even: 1 });
    line(B, T.black, 3, { closed: 1, t0: .7, t1: .7 });
  });
}
const KY = mix(T.yellow, T.earth, .16), HOOD = mix(T.black, T.blue, .1);
function seated(x, y, s, k, col, fn) { at(x, y, s, 0, () => { clo([[10, -40], [-40, -60], [-64, 0]], [34, 28, 22], mix(T.blue, T.black, .5)); wear('-30,-210 -52,-180 -50,-40! 50,-40! 56,-180 30,-212', col, { sh: '10,-220! 16,-30! 90,-30! 90,-220!' }); lim([[-20, -170], [-64, -110], [-112, -96]], [17, 14, 11], k); at(0, -206, .56, 0, fn); }); }
function kekeSide() { // 260 long, 178 high, nose to the left
  dab(30, -24, 24, 24, T.black); dab(30, -24, 11, 11, T.grey); dab(216, -24, 24, 24, T.black); dab(216, -24, 13, 13, T.grey); dab(216, -24, 5, 5, T.black);
  const in_ = '56,-158! 170,-162! 176,-60! 60,-46!'; paint(in_, dk(T.earth, .72), { coat: .4 });
  inside('50,-164! 172,-166! 172,-40! 56,-40!', () => { seated(142, -34, .46, SK.warm, T.white, () => { faceSide({ skin: SK.warm, soft: 8, nose: -4 }); hairSide.crop({}); wear('-50,-160 -20,-206 30,-218 80,-196 98,-140 80,-100 40,-130 0,-146', T.green, {}); }); seated(94, -38, .5, SK.dark, T.red, () => { faceSide({ skin: SK.dark, nose: 3, chin: 2 }); hairSide.crop({}); }); });
  const B = '6,-44! 12,-70 34,-92! 40,-96! 58,-92! 62,-50! 112,-46! 118,-78! 126,-84! 250,-86! 256,-60 254,-34! 238,-30! 230,-50 204,-52 192,-26! 60,-20! 52,-46 28,-52!'; paint(B, KY, { dir: 3, bw: 8 }); inside(B, () => { paint('60,-34! 260,-40! 260,-10! 60,-10!', dk(KY, .35), { dir: 2 }); line('124,-70 252,-72', T.black, 5, { even: 1 }); line('124,-61 252,-63', T.red, 3.4, { even: 1 }); stroke('14,-74 34,-88 54,-88', lt(KY, .5), 5, { dry: .5 }); }); line(B, T.black, 3.2, { closed: 1, t0: .7, t1: .7 });
  paint('36,-94! 62,-166! 74,-168! 54,-92!', KY, { coat: .4 }); line('36,-94! 62,-166!', T.black, 4, { even: 1 }); line('54,-92! 74,-166!', T.black, 2.6, { even: 1 });
  const H = '56,-164! 70,-176 150,-180 226,-174 250,-156 256,-122 252,-84! 172,-84! 170,-150! 60,-156!'; paint(H, HOOD, { dir: 6, bw: 8 }); inside(H, () => { stroke('80,-172 150,-176 224,-168', mix(HOOD, T.grey, .4), 8, { dry: .6 }); at(180, -104, .3, -6, () => word('ILE/', { face: lt(T.yellow, .35), gap: 12 })); }); line(H, T.black, 3.2, { closed: 1, t0: .7, t1: .7 });
  line('112,-154 114,-80', T.black, 5, { even: 1 }); wear('160,-152! 178,-152! 180,-84! 164,-84!', mix(T.earth, T.white, .3), { print: b => cloth.gingham(b, T.red, 8), line: 2 }); dab(14, -62, 6, 6, mix(T.yellow, T.red, .5));
}
function kekeFront() { // 136 wide, 178 high
  for (const s of [-1, 1]) R(s * 56 - 8, -24, 16, 26, T.black, { coat: 0 }); dab(0, -22, 13, 24, T.black);
  paint('-60,-150! 60,-150! 62,-60! -62,-60!', dk(T.earth, .72), { coat: 0 }); at(8, -84, .42, 0, () => { wear('-34,-120 -74,-96 -80,20! 80,20! 74,-96 34,-120', T.red, {}); at(0, -116, .6, 0, () => { faceFront({ skin: SK.dark, nose: 4 }); cropFront(); }); });
  stroke('-48,-92 -22,-146', mix(T.grey, T.blue, .22), 9, { dry: .3 });
  const B = '-46,-92! -60,-84 -64,-36! -34,-28 34,-28 64,-36! 60,-84 46,-92!'; paint(B, KY, { dir: 3 }); inside(B, () => { paint('14,-100! 26,-20! 90,-20! 90,-100!', dk(KY, .28), {}); }); line(B, T.black, 3.4, { closed: 1 });
  dab(0, -62, 16, 15, T.black); dab(0, -62, 12, 11, lt(T.yellow, .62)); for (const s of [-1, 1]) dab(s * 44, -66, 7, 6, mix(T.yellow, T.red, .4)); R(-30, -44, 60, 13, T.white, { coat: 0 }); line('-24,-37 24,-37', T.black, 5, { even: 1 });
  for (const s of [-1, 1]) { line([[s * 46, -92], [s * 56, -158]], KY, 9, { even: 1 }); line([[s * 51, -92], [s * 62, -158]], T.black, 3, { even: 1 }); line([[s * 58, -112], [s * 68, -118]], T.black, 3, { even: 1 }); dab(s * 68, -122, 6, 10, T.black); }
  const H = '-64,-152! -56,-170 -20,-177 20,-177 56,-170 64,-152!'; paint(H, HOOD, {}); R(-50, -156, 100, 9, T.red, { coat: 0 }); for (let i = 0; i < 9; i++) dab(-42 + i * 10.4, -151, 2.6, 2.4, T.yellow); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 });
}
function kekeBack() { // 136 wide, 178 high; the two of them look out of the rolled-up rear flap
  for (const s of [-1, 1]) { R(s * 53 - 9, -26, 18, 28, T.black, { coat: 0 }); line([[s * 53 - 5, -20], [s * 53 - 5, -2]], mix(T.black, T.grey, .4), 2, { even: 1 }); }
  const H = '-66,-84! -66,-140 -58,-166 -30,-176 30,-176 58,-166 66,-140 66,-84!'; paint(H, HOOD, { dir: 4, bw: 7 }); inside(H, () => { paint('26,-180! 36,-150 34,-80! 90,-80! 90,-180!', T.black, { dir: 86, bw: 6 }); stroke('-50,-166 -20,-173 20,-172', mix(HOOD, T.grey, .45), 6, { dry: .6 }); });
  const W = '-46,-132! -40,-140 40,-140 46,-132! 46,-92! -46,-92!'; paint(W, dk(T.earth, .7), { coat: 0 });
  inside(W, () => { stroke('30,-90 34,-140', mix(T.earth, T.grey, .3), 9, { dry: .2 });
    at(-17, -72, .2, 0, () => { wear('-90,60! -80,-20 -30,-46 30,-46 80,-20 90,60!', T.white, {}); backHead(0, -70, .92, SK.red); at(0, -70, .92, 0, () => { wear('-70,-110 -74,-164 -44,-206 0,-218 46,-206 76,-164 70,-110 0,-88', T.red, { sh: '20,-230! 24,-70! 100,-70! 100,-230!', folds: ['-60,-130 0,-112 60,-130', '-58,-166 0,-146 58,-166'] }); paint('-10,-90 -44,-60 -30,-40 0,-70 34,-44 46,-64 10,-92', T.red, {}); line('-10,-90 -44,-60 -30,-40 0,-70 34,-44 46,-64 10,-92', T.black, 5, { closed: 1 }); }); });
    at(20, -78, .17, 0, () => { wear('-80,40! -60,-20 -20,-40 20,-40 60,-20 80,40!', lt(T.yellow, .6), {}); rowsBack(0, -50, .95, SK.warm, [T.white, T.red, T.yellow]); }); });
  line(W, T.black, 3, { closed: 1, even: 1 }); wear('-47,-142! 47,-142! 45,-132 -45,-132', mix(HOOD, T.grey, .2), { line: 2 }); for (const x of [-26, 26]) line([[x, -143], [x, -130]], lt(T.yellow, .3), 2.4, { even: 1 });
  at(0, -148.5, .16, 0, () => { }); line(H, T.black, 3, { closed: 1, t0: .7, t1: .7 });
  const B = '-67,-88! 67,-88! 68,-36! 60,-26! -60,-26! -68,-36!'; paint(B, KY, { dir: 2, bw: 7 }); inside(B, () => { paint('30,-90! 38,-20! 80,-20! 80,-90!', dk(KY, .22), { dir: 86 }); paint('-70,-36! 70,-36! 70,-20! -70,-20!', dk(KY, .42), {}); stroke('-60,-84 -20,-85 24,-84', lt(KY, .5), 4, { dry: .6 }); });
  at(-31, -51, .24, 0, () => word('ILE/', { face: T.white, shade: T.black, throw: [12, 12], gap: 14, lining: T.red, liningW: 9 }));
  for (const s of [-1, 1]) { R(s * 57 - 7, -74, 14, 22, T.red, { coat: 0 }); R(s * 57 - 7, -58, 14, 7, mix(T.yellow, T.red, .35), { coat: 0 }); line(rect(s * 57 - 7, -74, 14, 23), T.black, 2.2, { closed: 1, even: 1 }); }
  line(B, T.black, 3, { closed: 1, t0: .7, t1: .7 }); R(-18, -40, 36, 11, T.yellow, { coat: 0 }); line('-13,-34 13,-34', T.black, 4, { even: 1 }); wear('-64,-26! 64,-26! 62,-18! -62,-18!', dk(T.grey, .6), { line: 2 }); for (const s of [-1, 1]) R(s * 50 - 8, -18, 16, 11, T.black, { coat: 0 });
}

// ---- packing, then painting. Returns {levels:[{data,width,height}...]} as RGBA 5551, mip levels made by hand so thin lines and cut edges survive.
function pack(k, LIST, AW, AH) {
  const it = LIST.map(c => ({ c, w: Math.ceil(c.w * k) + 6, h: Math.ceil(c.h * k) + 6 })).sort((a, b) => b.h - a.h || b.w - a.w), sky = [[0, 0, AW]];
  for (const q of it) { // skyline, lowest fit
    let best = null;
    for (let i = 0; i < sky.length; i++) { const x = sky[i][0]; if (x + q.w > AW) break; let y = 0, j = i, r = q.w; while (r > 0 && j < sky.length) { y = Math.max(y, sky[j][1]); r -= sky[j][2]; j++; } if (y + q.h <= AH && (!best || y < best[1])) best = [x, y]; }
    if (!best) return null; const [x, y] = best; q.x = x; q.y = y; const nx = [];
    for (const s of sky) { const a = s[0], b = s[0] + s[2]; if (b <= x || a >= x + q.w) { nx.push(s); continue; } if (a < x) nx.push([a, s[1], x - a]); if (b > x + q.w) nx.push([x + q.w, s[1], b - x - q.w]); }
    nx.push([x, y + q.h, q.w]); nx.sort((a, b) => a[0] - b[0]); sky.length = 0; for (const s of nx) { const l = sky[sky.length - 1]; if (l && l[1] === s[1] && l[0] + l[2] === s[0]) l[2] += s[2]; else sky.push(s); }
  }
  return it;
}
/** Paints a list of cells on one sheet. Without arguments: the street's own. */
function paintAtlas(list = LIST, AW = 2048, AH = 1024, most = 1.3) {
  let k = most, it; while (!(it = pack(k, list, AW, AH))) k -= .01;
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const c = cv.getContext('2d', { willReadFrequently: true }); use(c); makeCloth(); INK = () => T.black;
  for (const q of it) { const o = q.c; reseed(o.n.split('').reduce((a, b) => a * 31 + b.charCodeAt(0) | 0, 7)); cache.clear(); c.save(); c.beginPath(); c.rect(q.x + 1, q.y + 1, q.w - 2, q.h - 2); c.clip(); c.translate(q.x + 3, q.y + 3); c.scale(k, k); o.fn(); c.restore();
    const I = o.full ? .8 : 0; CELLS[o.n] = { u0: (q.x + 3 + I) / AW, v0: (q.y + 3 + I) / AH, u1: (q.x + 3 + o.w * k - I) / AW, v1: (q.y + 3 + o.h * k - I) / AH, w: o.w, h: o.h, mw: o.mw, mh: o.mh, ax: o.ax, ay: o.ay, px: [q.x, q.y, q.w, q.h], tint: o.tint }; }
  const im = c.getImageData(0, 0, AW, AH), s = im.data;
  // the wall bites the brush: edges wander by a texel or so, in places
  const N = 128, nz = new Float32Array(N * N); { reseed(5); const t = new Float32Array(256); for (let i = 0; i < 256; i++) t[i] = rnd() * 2 - 1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x >> 3, Y = y >> 3; let u = (x & 7) / 8, v = (y & 7) / 8; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const f = (i, j) => t[((Y + j) & 15) * 16 + ((X + i) & 15)]; nz[y * N + x] = (f(0, 0) * (1 - u) + f(1, 0) * u) * (1 - v) + (f(0, 1) * (1 - u) + f(1, 1) * u) * v; } }
  let W = AW, H = AH, cur = new Uint8Array(W * H * 4);
  for (const q of it) { const x1 = q.x + q.w, y1 = q.y + q.h, wob = q.c.full ? .4 : /^(line|tyre|louvre|taxi|shutter|grille)/.test(q.c.n) ? .5 : 1; for (let y = q.y; y < y1; y++) for (let x = q.x; x < x1; x++) { const n = (y % N) * N + x % N, m = ((y + 37) % N) * N + (x + 71) % N; let X = x + nz[n] * 1.1 * wob, Y = y + nz[m] * 1.1 * wob; X = X < q.x ? q.x : X > x1 - 1.01 ? x1 - 1.01 : X; Y = Y < q.y ? q.y : Y > y1 - 1.01 ? y1 - 1.01 : Y; const X0 = X | 0, Y0 = Y | 0, fx = X - X0, fy = Y - Y0, p = (Y0 * W + X0) * 4, p2 = p + W * 4, d = (y * W + x) * 4; // paint moved, not pixels copied: blend by coverage
    const A = s[p + 3] * (1 - fx) * (1 - fy), B = s[p + 7] * fx * (1 - fy), E = s[p2 + 3] * (1 - fx) * fy, F = s[p2 + 7] * fx * fy, t = A + B + E + F; if (t > 0) { for (let c = 0; c < 3; c++) cur[d + c] = (s[p + c] * A + s[p + 4 + c] * B + s[p2 + c] * E + s[p2 + 4 + c] * F) / t; cur[d + 3] = t; } else if (q.c.tint) cur[d] = cur[d + 1] = cur[d + 2] = 255; } }
  const levels = [];
  for (let L = 0; ; L++) {
    const o = new Uint16Array(W * H); for (let i = 0, j = 0; j < o.length; i += 4, j++) o[j] = (cur[i] >> 3) << 11 | (cur[i + 1] >> 3) << 6 | (cur[i + 2] >> 3) << 1 | (cur[i + 3] > (L ? 84 : 120) ? 1 : 0);
    levels.push({ data: o, width: W, height: H }); if (W === 1 && H === 1) break;
    const w = Math.max(1, W >> 1), h = Math.max(1, H >> 1), nx = new Uint8Array(w * h * 4), dx = W > 1 ? 1 : 0, dy = H > 1 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = ((y << dy) * W + (x << dx)) * 4, b = a + dx * 4, e = a + dy * W * 4, f = e + dx * 4, A = cur[a + 3], B = cur[b + 3], E = cur[e + 3], F = cur[f + 3], t = A + B + E + F, d = (y * w + x) * 4; if (t) { for (let i = 0; i < 3; i++) nx[d + i] = (cur[a + i] * A + cur[b + i] * B + cur[e + i] * E + cur[f + i] * F) / t; nx[d + 3] = t >> 2; } else for (let i = 0; i < 3; i++) nx[d + i] = (cur[a + i] + cur[b + i] + cur[e + i] + cur[f + i]) >> 2; }
    cur = nx; W = w; H = h;
  }
  return { levels, k, canvas: cv };
}

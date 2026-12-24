// The painted pieces these three sketches add to the street's sheet: the things a passenger can ask for, and the animals.
// Classic script, after atlas.js. Every thing stands on (0,0), about 170 units tall, like r3-kit's objects.
'use strict';
const PIC = 150; // units a side of a hoarding picture
const K_ = T.black;
const MINE = {
  house: OBJ.house, pot: OBJ.pot, cloth: () => OBJ.shirt({ col: T.blue }), oranges: () => { OBJ.oranges({ n: 3 }); at(26, -45, 1, 0, () => OBJ.oranges({ n: 2 })); at(52, -90, 1, 0, () => OBJ.oranges({ n: 1 })); }, ball: () => at(0, 0, 1.5, 0, OBJ.ball),
  school() { // long low block, brown to the sill, a row of windows, the flag
    line('66,-96 66,-176', K_, 6, { even: 1 }); R(68, -176, 14, 30, T.green, { coat: 0 }); R(82, -175, 13, 29, T.white, { coat: 0 }); R(95, -174, 13, 28, T.green, { coat: 0 }); line('67,-176! 108,-175! 108,-146! 67,-146!', K_, 3, { closed: 1, even: 1 });
    solid('-96,-92! -96,0! 96,0! 96,-92!', lt(T.yellow, .35), { in: () => R(-98, -34, 200, 40, mix(T.red, K_, .35)) }); solid('-108,-88! -92,-122! 92,-122! 108,-88!', mix(T.earth, T.red, .4), { in: () => { for (let i = -9; i < 10; i++) line([[i * 11, -122], [i * 12, -88]], dk(T.earth, .5), 3, { even: 1 }); } });
    for (const x of [-78, -38, 44]) { R(x, -78, 28, 32, dk(T.blue, .3), { coat: 0 }); line([[x + 14, -78], [x + 14, -46]], T.white, 3, { even: 1 }); line(rect(x, -78, 28, 32), K_, 4, { closed: 1, even: 1 }); } solid('0,-78! 0,0! 30,0! 30,-78!', T.green, { coat: 0, w: 4 });
  },
  market() { // umbrella over a trader's table, heaps on it
    line('0,-150 0,-20', K_, 9, { even: 1 }); line('0,-150 0,-20', T.white, 4, { even: 1 });
    solid('-96,-108! -70,-146 0,-172 70,-146 96,-108! 48,-116 0,-106 -48,-116', T.yellow, { in: () => { paint('-60,-104! -30,-150 0,-174! 0,-100!', T.red, { coat: 0 }); paint('96,-104! 60,-158 0,-174! 46,-104!', T.red, { coat: 0 }); } });
    for (const x of [-74, 74]) line([[x, -44], [x, 0]], K_, 9, { even: 1 }); solid('-90,-56! 90,-56! 94,-38! -94,-38!', mix(T.earth, T.yellow, .3), { w: 4 });
    for (const [x, c] of [[-60, T.red], [-14, mix(T.yellow, T.red, .3)], [44, T.green]]) for (const [a, b] of [[-14, 0], [0, 0], [14, 0], [-7, -13], [7, -13], [0, -25]]) solid([[x + a - 10, -64 + b], [x + a, -74 + b], [x + a + 10, -64 + b], [x + a, -55 + b]], c, { w: 3, coat: 0 });
  },
  soap() { solid('-84,-44! -70,-76! 60,-84! 88,-54! 84,-10! 68,0 -66,2 -84,-10!', lt(mix(T.red, T.yellow, .35), .35), { sh: '-90,-30! 84,-44! 90,10! -90,10!', dark: mix(T.red, T.white, .45) }); line('-84,-44 0,-50 88,-54', K_, 4, { even: 1 }); line('-52,-64 0,-66 40,-68', T.white, 7); for (const [x, y, r] of [[-50, -112, 22], [2, -140, 28], [50, -108, 17], [76, -150, 13]]) { dab(x, y, r + 3, r + 3, K_); dab(x, y, r, r, lt(T.blue, .72)); dab(x - r * .3, y - r * .3, r * .28, r * .28, T.white); } },
  hat() { // soft cloth cap, folded over to one side
    solid('-66,0! -74,-60 -60,-116 -20,-150 26,-142 78,-108 92,-70! 66,-66 70,0! 0,-12', T.blue, { sh: '20,-160! 34,-80 20,10! 110,10! 110,-160!', in: () => { for (let i = 0; i < 6; i++) line([[-74 + i * 30, -30], [-60 + i * 30, -44], [-44 + i * 30, -30]].map(p => [...p, 1]), T.yellow, 6, { even: 1 }); line('-80,-18 0,-28 80,-18', T.white, 5, { even: 1 }); line('-80,-54 0,-60 80,-54', T.white, 5, { even: 1 }); } }); line('-20,-148 10,-108 66,-66', K_, 5);
  },
  key() { at(0, -84, 1, 38, () => { solid('-14,-16! 14,-16! 14,96! -14,96!', T.yellow, { coat: 0 }); solid('12,52! 42,52! 42,68! 12,68!', T.yellow, { coat: 0 }); solid('12,78! 34,78! 34,94! 12,94!', T.yellow, { coat: 0 }); solid('-48,-52 -34,-86 0,-98 34,-86 48,-52 34,-18 0,-6 -34,-18', T.yellow, { sh: '6,-110! 20,-50 6,0! 70,0! 70,-110!' }); dab(0, -56, 21, 21, K_); dab(0, -56, 15, 15, T.white); }); },
  bananas() { const c = T.yellow; for (const [r, d] of [[24, .12], [0, 0], [-24, .05]]) at(6, -146, 1, r, () => { solid('-10,-6! 12,-6! 14,20 34,66 28,108 6,136! -10,128! 0,100 -4,60 -16,24', d ? dk(c, d) : c, { sh: '14,0! 22,60 4,130! 60,130! 60,0!', dark: dk(c, .25), w: 5 }); line('-10,128 6,136', K_, 9, { even: 1 }); }); solid('-14,-168! 24,-168! 26,-136! -14,-136!', dk(T.green, .1), { coat: 0 }); },
  spoon() { at(0, -84, 1, 40, () => { const c = lt(T.grey, .3); solid('-9,-6! 9,-6! 12,86 0,94 -12,86', c, { coat: 0 }); solid('0,-2 -34,-20 -42,-54 -26,-86 0,-96 26,-86 42,-54 34,-20', c, { sh: '-20,-80 4,-90 30,-60 20,-20 -6,-14 -26,-40', dark: dk(T.grey, .22) }); line('-22,-60 -10,-80 4,-84', T.white, 7); }); }
};
const PAD = { house: lt(T.blue, .55), school: lt(T.green, .5), market: lt(T.blue, .4), cloth: lt(T.yellow, .2), oranges: T.blue, soap: T.green, ball: T.yellow, pot: T.yellow, hat: lt(T.red, .45), key: T.blue, bananas: lt(T.red, .3), spoon: T.red };
const BIG = { oranges: [1.02, 0, -6], cloth: [1.12, 0, -14], house: [.98], ball: [1.02, 0, 2] };
function thingCells() { for (const [n, fn] of Object.entries(MINE)) { cell('pic_' + n, PIC, PIC, () => { R(-2, -2, PIC + 4, PIC + 4, PAD[n], { dir: 74, bw: 12, coat: 1.2, k: 0 }); at(PIC / 2 + (BIG[n]?.[1] || 0), PIC * .9 + (BIG[n]?.[2] || 0), PIC / 200 * .92 * (BIG[n]?.[0] || 1), 0, () => fn()); line(rect(2, 2, PIC - 4, PIC - 4), T.black, 5, { closed: 1, even: 1 }); }, { full: 1 }); } }

// ---- animals, all facing left; the second of each has its eyes shut
ANIMAL.rabbit = () => {
  const c = mix(T.earth, T.grey, .5), d = dk(c, .3), w = T.white; dab(64, -44, 17, 16, K_); dab(64, -44, 13, 12, w);
  rod([[-26, -132], [-14, -170], [6, -190]], [20, 22, 9], d, dk(d, .2)); rod([[-44, -132], [-44, -174], [-34, -200]], [21, 23, 9], c, d); line('-43,-144 -42,-172 -36,-186', mix(T.red, w, .5), 6);
  solid('-30,-86 6,-104 48,-90 70,-52 58,-10 20,-2 -20,-6 -36,-40', c, { sh: '-40,-40! 10,-36 80,-60! 80,10! -40,10!', dark: d }); solid('10,-8 6,-40 30,-56 56,-42 60,-10 36,0', c, { sh: '34,-60! 40,6! 70,6! 70,-60!', dark: d, w: 4 }); solid('4,0 6,-14 40,-16 62,-8 60,3', w, { w: 4, coat: 0 });
  rod([[-20, -60], [-26, -28], [-28, -4]], [20, 14, 12], c, d); solid('-44,2 -42,-10 -16,-10 -14,2', w, { w: 4, coat: 0 });
  solid('-18,-140 -46,-144 -72,-126 -84,-104 -74,-86 -46,-78 -18,-88 -8,-114', c, { sh: '-90,-92! -50,-94 -10,-120! 0,-70! -90,-70!', dark: d }); solid('-84,-104 -74,-112 -62,-98 -72,-86', w, { w: 3, coat: 0 }); dab(-82, -106, 5, 4, mix(T.red, K_, .3)); dab(-48, -116, 6, 6.5, K_); line('-62,-94 -84,-90', K_, 2, { even: 1 }); line('-62,-90 -82,-82', K_, 2, { even: 1 });
};
const BEAST = { dog: ['dog', -48, -140, T.white, 11], chicken: ['hen', -46, -138, mix(T.red, T.earth, .3), 10], cow: ['cow', -64, -112, T.white, 10], rabbit: ['rabbit', -48, -116, mix(T.earth, T.grey, .5), 11] };
function animalCells() {
  for (const [n, [a, ex, ey, fur, r]] of Object.entries(BEAST)) for (const shut of [0, 1]) cell(n + (shut ? 'Z' : ''), 146, 146, () => at(78, 142, .7, 0, () => { ANIMAL[a](); if (shut) { dab(ex, ey, r, r * .9, fur); line([[ex - r, ey], [ex, ey + r * .6], [ex + r, ey]], K_, 4.5, { even: 1 }); } }));
  cell('basin', 120, 80, () => at(60, 76, .7, 0, () => OBJ.basin({ fruit: [T.red, mix(T.yellow, T.red, .3), T.green] })));
  cell('bucket', 100, 120, () => at(50, 114, .66, 0, () => OBJ.bucket({ col: T.red })));
  cell('water', 200, 70, () => { paint('-4,16! 20,6 44,18 70,6 96,18 122,6 148,18 174,6 204,16! 204,76! -4,76!', mix(T.blue, T.white, .3), { coat: 0 }); for (const [y, c] of [[14, T.white], [34, lt(T.blue, .6)], [52, lt(T.blue, .45)]]) line([[0, y], [22, y - 9], [46, y + 3], [72, y - 9], [98, y + 3], [124, y - 9], [150, y + 3], [176, y - 9], [200, y]], c, 5, { even: 1 }); });
  cell('moon', 90, 90, () => { dab(45, 45, 38, 38, lt(T.yellow, .45)); g.save(); g.globalCompositeOperation = 'destination-out'; dab(62, 34, 32, 32, '#000000'); g.restore(); });
  cell('mat', 200, 34, () => { solid('4,28! 24,6! 176,6! 196,28!', T.red, { w: 4, in: () => { for (let i = 0; i < 9; i++) line([[16 + i * 22, 30], [30 + i * 18, 4]], T.yellow, 6, { even: 1 }); } }); });
  cell('puff', 80, 50, () => { for (const k of [1, 0]) for (const [x, y, r] of [[18, 32, 13], [38, 22, 18], [60, 32, 14]]) dab(x, y, r + k * 2.5, r + k * 2.5, k ? T.black : lt(T.earth, .6)); });
  cell('dun', 80, 110, () => at(40, 104, .9, 0, () => { solid('-34,-96! -14,-52 -34,-6! 34,-6! 14,-52 34,-96!', mix(T.earth, T.yellow, .3), { in: () => { for (let i = -3; i <= 3; i++) line([[i * 10, -96], [i * 4, -52], [i * 10, -6]], T.white, 3, { even: 1 }); } }); solid('-36,-98 0,-108 36,-98 0,-88', T.white, { w: 4, coat: 0 }); }));
  cell('star', 60, 60, () => { const p = []; for (let i = 0; i < 16; i++) { const a = i * .3927, r = i % 2 ? 13 : 27; p.push([30 + Math.cos(a) * r, 30 + Math.sin(a) * r, 1]); } solid(p, T.yellow, { w: 3.5, coat: 0 }); });
}
const DROPPED = new Set(), dropCells = (...n) => { for (const q of n) { DROPPED.add(q); const i = LIST.findIndex(c => c.n === q); if (i >= 0) LIST.splice(i, 1); } };

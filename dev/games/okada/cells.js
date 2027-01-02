// Okada Dash: what the road's sheet needs besides the town: the okada from behind, who sits on it, and shop fronts that are shut, so that only a real shop shows goods.
// A classic script, after atlas.js. The bike and both riders are P.riderB of road/paint/folk.js taken apart, so a passenger can get on, look round and get off.
'use strict';
const K_ink = T.black;
globalThis.NO_WORDS = 1; // a painted word on a wall would be a false clue: lozenges instead
dropCells('heads', 'dish', 'sand', 'tyrehole', 'tyre', 'crack', 'bills', 'sackman', 'sweeper', 'washer', 'braid', 'drip', 'scab', 'sILE', 'sOUNJE', 'sASO', 'sOJA', 'sEKA', 'slippers', 'strips', 'riderB', 'home', 'rider', 'tray', 'tailor', 'cook', 'greet', 'ball', 'drum', 'table', 'gate', 'shop', 'clothshop', 'wash', 'tyreboy', 'pairback');
DROPPED.clear(); // dropped from the list only; the town's recipes still ask for two of them, painted here as shut fronts
for (const n of ['bills', 'heads', 'strips', 'scab', 'drip', 'dish', 'washer']) DROPPED.add(n);
cell('shop', 250, 170, () => { R(0, 0, 250, 172, mix(T.green, T.grey, .3), { dir: 88, coat: .8 }); for (let i = 0; i < 4; i++) { const x = 6 + i * 61; line(rect(x, 6, 55, 160), K_ink, 3, { closed: 1, even: 1 }); for (const [y, h] of [[16, 50], [76, 78]]) line(rect(x + 9, y, 37, h), dk(T.green, .3), 3, { closed: 1, even: 1 }); } line([[125, 0], [125, 170]], K_ink, 6, { even: 1 }); line(rect(1, 1, 248, 169), K_ink, 4, { closed: 1, even: 1 }); });
cell('clothshop', 210, 150, () => { R(0, 0, 210, 152, mix(T.grey, T.blue, .2), { dir: 2, coat: .8 }); for (let i = 1; i < 15; i++) { line([[2, i * 10], [208, i * 10]], dk(T.grey, .45), 2.4, { even: 1 }); line([[2, i * 10 + 3], [208, i * 10 + 3]], lt(T.grey, .4), 1.6, { even: 1 }); } R(90, 134, 30, 9, K_ink, { coat: 0 }); line(rect(1, 1, 208, 149), K_ink, 4, { closed: 1, even: 1 }); });
cell('wash', 200, 92, () => { for (let i = 0; i < 4; i++) { const x = 26 + i * 50; for (let j = 0; j < 9; j++) { const a = -2.7 + j * .28; stroke([[x, 62], [x + Math.cos(a) * 16, 62 + Math.sin(a) * 20], [x + Math.cos(a) * 24, 62 + Math.sin(a) * 34]], j % 2 ? T.green : mix(T.green, T.yellow, .35), 7, { dry: .3 }); } if (i % 2) for (const [u, v] of [[-10, 36], [6, 28], [14, 42]]) dab(x + u, v, 5, 5, T.red); paint([[x - 14, 62, 1], [x + 14, 62, 1], [x + 10, 90, 1], [x - 10, 90, 1]], [T.red, T.earth][i % 2], { coat: .4 }); line([[x - 14, 62, 1], [x + 14, 62, 1], [x + 10, 90, 1], [x - 10, 90, 1]], K_ink, 3, { closed: 1, even: 1 }); } });
cell('gate', 180, 130, () => { R(0, 0, 180, 130, mix(T.black, T.blue, .12), { dir: 88 }); for (const x of [45, 135]) line([[x - 26, 65], [x, 41], [x + 26, 65], [x, 89]].map((p) => [...p, 1]), T.yellow, 3.4, { closed: 1, even: 1 }); for (const y of [20, 110]) line([[0, y], [180, y]], mix(T.black, T.grey, .4), 4, { even: 1 }); line([[90, 0], [90, 130]], T.black, 6, { even: 1 }); });
cell('goat', 226, 190, () => at(122, 184, 1, 0, ANIMAL.goat));
cell('hen', 190, 190, () => at(86, 184, 1, 0, ANIMAL.hen));
cell('arcs', 70, 90, () => { for (const [r, w] of [[22, 7], [42, 8], [62, 9]]) { const p = []; for (let i = -3; i <= 3; i++) p.push([4 + Math.cos(i * .24) * r, 45 + Math.sin(i * .24) * r]); line(p, K_ink, w + 5, { even: 1 }); line(p, T.white, w, { even: 1 }); } });
for (const n of [1, 2]) cell('arcs' + n, 70, 90, () => { [[22, 7], [42, 8]].slice(0, n).forEach(([r, w]) => { const p = []; for (let i = -3; i <= 3; i++) p.push([4 + Math.cos(i * .24) * r, 45 + Math.sin(i * .24) * r]); line(p, K_ink, w + 5, { even: 1 }); line(p, T.white, w, { even: 1 }); }); });
cell('puff', 80, 50, () => { for (const k of [1, 0]) for (const [x, y, r] of [[18, 32, 13], [38, 22, 18], [60, 32, 14]]) dab(x, y, r + k * 2.5, r + k * 2.5, k ? K_ink : lt(T.earth, .6)); });
cell('star', 60, 60, () => { const p = []; for (let i = 0; i < 16; i++) { const a = i * .3927, r = i % 2 ? 13 : 27; p.push([30 + Math.cos(a) * r, 30 + Math.sin(a) * r, 1]); } solid(p, T.yellow, { w: 3.5, coat: 0 }); });
// the machine and its rider
const bikeBack = () => { const k = SK.dark; dab(0, -70, 25, 72, T.black); dab(0, -70, 12, 52, mix(T.black, T.grey, .35));
  for (const s of [-1, 1]) { clo([[s * 44, -300], [s * 102, -240], [s * 84, -104]], [44, 38, 24], mix(T.blue, T.black, s < 0 ? .4 : .55)); paint([[s * 60, -88, 1], [s * 66, -112], [s * 100, -112], [s * 104, -88, 1]], T.black, { coat: 0 }); line([[s * 26, -70], [s * 96, -84]], mix(T.grey, T.black, .4), 9, { even: 1 }); }
  line('44,-60 46,-96', mix(T.grey, T.black, .3), 18, { even: 1 }); dab(46, -52, 11, 11, T.black);
  wear('-30,-236! -34,-150 -20,-104! 20,-104! 34,-150 30,-236!', T.red, { sh: '6,-240! 8,-100! 50,-100! 50,-240!' }); dab(0, -204, 20, 13, T.red); line('-22,-214 0,-219 22,-214', T.black, 4); dab(0, -204, 11, 7, lt(T.red, .4)); R(-27, -178, 54, 32, T.yellow, { coat: 0 }); line('-20,-168 20,-168', T.black, 6, { even: 1 }); line('-16,-155 16,-155', T.black, 4, { even: 1 }); for (const s of [-1, 1]) dab(s * 50, -214, 13, 11, mix(T.yellow, T.red, .4)); paint('-52,-262 0,-272 52,-262 48,-236 0,-228 -48,-236', T.black, {});
  line('-140,-330 -80,-316 80,-316 140,-330', T.black, 10, { even: 1 }); for (const s of [-1, 1]) { line([[s * 100, -320], [s * 118, -392]], T.black, 5, { even: 1 }); dab(s * 124, -400, 23, 16, T.black); }
  at(-34, -14, 1, 0, () => {lim([[-108, -430], [-136, -372], [-122, -334]], [20, 17, 14], k); lim([[108, -430], [136, -372], [122, -334]], [20, 17, 14], k); clo([[-58, -508], [-104, -452], [-122, -404]], [32, 30, 28], T.blue, { print: pat('lozenge', 1.1) }); clo([[58, -508], [104, -452], [122, -404]], [32, 30, 28], T.blue, { print: pat('lozenge', 1.1) });
  wear('-34,-536 -82,-514 -92,-420 -72,-262! 72,-262! 92,-420 82,-514 34,-536', T.blue, { print: pat('lozenge', 1.1), sh: '16,-540! 34,-420 14,-250! 130,-250! 130,-540!', folds: ['-50,-300 -10,-318 30,-310'] }); backHead(0, -536, .54, k); at(0, -536, .54, 0, () => helmet('b', T.blue, T.yellow)); }); };
fig('okada', [-176, -744, 152, 8], bikeBack, .62);
// whoever sits behind: a body without a head, seat at y 0; a head from behind; the same head looking round at us while it talks
const SITS = {
  gran: { k: SK.red, top: () => [T.white, {}], low: () => [T.blue, { print: pat('lozenge', 1) }], h: [T.red, T.white], f: { jaw: 2, cheek: 6, nose: 2, lid: 4 }, s: 1 },
  gramps: { k: SK.deep, top: () => [T.white, { print: (b) => { cloth.gingham(b, T.red, 26); cloth.gingham(b, T.blue, 52); } }], low: () => [dk(T.grey, .4), {}], h: [T.green, T.white], f: { old: 1, jaw: -8, cheek: -6, nose: -2, lid: 5, fold: 3 }, s: 1 },
  tot: { k: SK.warm, top: () => [T.white, { print: (b) => { cloth.gingham(b, T.blue, 15); cloth.gingham(b, T.green, 30); } }], low: () => [T.yellow, {}], h: [T.yellow, T.blue], kid: 1, f: { soft: 14, nose: -12, lid: 2, browW: 4, smile: 3 }, s: .74 }
};
for (const [n, q] of Object.entries(SITS)) {
  const [c, o] = q.top(), [l, lo] = q.low();
  fig('sit_' + n, [-150, -296, 150, 112], () => at(0, 0, q.s, 0, () => { for (const s of [-1, 1]) clo([[s * 40, -30], [s * 104, 10], [s * 92, 104]], [50, 42, 28], l, lo); wear('-34,-276 -84,-256 -98,-164 -78,-6! 0,6 78,-6! 98,-164 84,-256 34,-276', c, { ...o, sh: '16,-284! 34,-164 14,16! 130,16! 130,-284!', folds: ['-50,-44 -10,-62 30,-54', '0,-244 -4,-164'] }); clo([[-66, -250], [-108, -188], [-114, -140]], [28, 28, 26], c, o); clo([[66, -250], [108, -188], [114, -140]], [28, 28, 26], c, o); lim([[-114, -142], [-118, -84], [-90, -26]], [18, 15, 12], q.k); lim([[114, -142], [118, -84], [90, -26]], [18, 15, 12], q.k); }), .62);
  fig('hb_' + n, [-62, -140, 62, 24], () => { backHead(0, 0, .56, q.k); at(0, 0, .56, 0, () => helmet('b', ...q.h)); }, .9);
  fig('hq_' + n, [-62, -140, 62, 24], () => { at(0, 0, .56, 0, () => { limb('-30,-34! -28,34 32,34 36,-34!', q.k, '6,-40! 6,40! 60,40! 60,-40!'); (q.kid ? (f) => warped(KID, f) : (f) => f())(() => face34({ skin: q.k, ...q.f })); helmet('q', ...q.h); }); }, .9);
}
fig('gran', [-150, -775, 145, 18], () => P.grandma(), .4);

// The four animals, copied from the window sheet (artlab/r3-animated/animals.js) and changed so that each can hold several poses: f says which.
// They stand at y 336, the top of the wall, in a space about 232 wide. Nothing here is a rig: page.js paints each pose once and swaps them.
'use strict';
const LEAF = mix(T.green, T.yellow, .24);
const leaf = (x, y, l, w, r, col) => { const a = r * .0174533, c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + u * c - v * s, y + u * s + v * c]; g.fillStyle = col; g.beginPath(); g.moveTo(...p(0, 0)); g.lineTo(...p(l * .45, -w)); g.lineTo(...p(l, 0)); g.lineTo(...p(l * .45, w)); g.fill(); };
const ell = (r, k, n = 16, x = 0, y = 0) => { const h = rnd() * 6.283; return Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283 + h) * r, y + Math.sin(i / n * 6.283 + h) * r * k]); };
const tuftLine = (p, col, w = 3) => p.forEach(([x, y, a, l]) => { const r = a * Math.PI / 180; line([[x, y], [x + Math.cos(r) * l * .55, y + Math.sin(r) * l * .5], [x + Math.cos(r) * l, y + Math.sin(r) * l]], col, w, { t0: .9, t1: 0 }); });
const INK2 = '#1b1210', closed = (d, w = 3.8) => line(d, INK2, w, { closed: 1, t0: .5, t1: .5 });
const part = (d, c, sh, o = {}) => { paint(d, c, { dir: o.dir ?? 80, bw: o.bw || 10, coat: o.coat ?? .8 }); inside(d, () => { if (sh) paint(sh, o.dark || dk(c, .3), { coat: .5, dir: 76 }); o.in && o.in(); }); if (o.line !== 0) closed(d, o.line); };
const eyeball = (x, y, w, h, iris, gx, gy, lid, o = {}) => at(x, y, 1, o.r || 0, () => { const E = [[-w, 0, 1], [-w * .4, -h], [w * .4, -h], [w, 0, 1], [w * .4, h * .85], [-w * .4, h * .85]]; if (lid === 'shut') { line([[-w - 2, -2], [0, h * .6], [w + 2, -2]], INK2, 5); return; } paint(E, o.white || T.white, { coat: 0 }); inside(E, () => { dab(gx, gy, o.i || h * .9, o.i || h * .95, iris); dab(gx, gy, (o.i || h) * .5, (o.i || h) * .55, '#0e0807'); if (lid) paint([[-w - 4, -h - 4, 1], [w + 4, -h - 4, 1], [w + 4, -h + 2 * h * lid, 1], [-w - 4, -h + 2 * h * lid, 1]], o.skin, { coat: 0 }); }); if (lid) line([[-w - 1, -h + 2 * h * lid], [w + 2, -h + 2 * h * lid]], INK2, 4.4); else line([[-w - 2, 1], [-w * .4, -h], [w * .4, -h], [w + 2, 0]], INK2, 4.6); line([[-w * .7, h * .7], [0, h], [w * .7, h * .7]], INK2, 1.8); });
const feathers = (pts, c, l) => pts.forEach(([x, y, r]) => { leaf(x, y, l, l * .22, r, c); });
const OUT = fn => { g.save(); g.beginPath(); g.rect(-60, -80, 400, 416); g.clip(); fn(); g.restore(); }; // what is behind the wall

function hen(f = {}) { const no = f.back; // up on the sill, whole; looks at you with one eye, because that is all a hen can bring to bear
  const c = mix(T.red, T.earth, .45), y = mix(T.yellow, T.earth, .2);
  at(no ? 232 : 0, 0, no ? -1 : 1, 0, () => {
    for (const [x, k] of [[112, 0], [140, 1]]) { line([[x, 288], [x + (k && no ? -8 : 1), 312], [x + 2, 332]], INK2, 9, { even: 1 }); line([[x, 288], [x + (k && no ? -8 : 1), 312], [x + 2, 332]], y, 5, { even: 1 }); for (const q of [-15, 3, 18]) { line([[x + 2, 331], [x + q, 339], [x + q * 1.2, 343]], INK2, 7, { even: 1 }); line([[x + 2, 331], [x + q, 338], [x + q * 1.15, 341]], y, 3.6, { even: 1 }); } }
    for (const [d, k] of [['86,240! 34,214 14,166! 40,184 60,206', T.black], ['80,236! 44,190 40,136! 62,164 78,202', dk(T.green, .55)], ['92,232! 66,180 74,126! 90,160 100,206', T.black]]) part(d, k, null, { line: 3 });
    const B = '64,246 84,222 114,222 140,200 150,160 166,136 188,138 198,158 194,190 194,232 178,274 140,298 98,294 70,276';
    part(B, c, '150,300! 176,240 172,190 184,130! 230,130! 230,310!', { in() { feathers([[84, 246, 160], [100, 262, 170], [120, 278, 165], [150, 270, 120], [160, 250, 110], [158, 212, 96], [164, 230, 100], [170, 196, 92]], dk(c, .3), 15); feathers([[156, 176, 100], [170, 174, 92], [182, 178, 84], [150, 192, 110], [166, 200, 98], [180, 200, 88]], lt(T.yellow, .15), 17); stroke('78,250 90,232 112,230', lt(c, .3), 8, { dry: .6 }); } });
    part('88,250 104,232 134,232 158,248 150,270 124,280 98,272', dk(c, .16), null, { in() { for (let i = 0; i < 3; i++) line([[98 + i * 6, 256 + i * 7], [122, 262 + i * 6], [150 - i * 8, 256 + i * 5]], dk(c, .55), 2.6); } });
  });
  const hx = (no ? 58 : 176) + (f.hx || 0), hy = 142 + (f.hy || 0); // the head looks back at the plate either way
  at(hx, hy, 1, (no ? 6 : -4) + (f.hr || 0), () => { part('-20,-26! -24,-46 -13,-39 -9,-54 2,-41 10,-53 14,-38 23,-42 18,-22!', T.red, null, { line: 3 }); part('-24,10 -26,-12 -14,-28 6,-30 22,-18 25,0 18,20 -4,26', c, '6,-34! 14,-8 6,30! 40,30! 40,-34!', { line: 3.6 }); if (f.jaw) { part('20,4! 44,14! 19,14!', dk(y, .2), null, { line: 3 }); part('21,-12! 47,-9! 23,5!', y, null, { line: 3 }); } else part('22,-10! 48,2! 23,9!', y, '20,1! 50,2! 22,12!', { line: 3 }); part('17,8 26,14 24,34 14,38 9,22', T.red, null, { line: 2.8 });
    if (no) eyeball(3, -8, 11, 9, mix(T.yellow, T.red, .35), 5, 2, .48, { i: 7, skin: dk(c, .15), white: mix(T.yellow, T.red, .35) }); else { dab(3, -8, 11, 11, INK2); dab(3, -8, 9, 9, mix(T.yellow, T.red, .35)); dab(4, -8, 4.6, 4.8, '#0e0807'); } line(no ? '-10,-22 4,-21 16,-15' : '-8,-25 4,-28 15,-23', INK2, 3.4); });
}
function dog(f = {}) { const no = 0; // the tan village dog: paws and chin on the sill, the whole performance
  const c = mix(T.earth, T.yellow, .4), d = dk(c, .28), w = lt(T.white, .2);
  OUT(() => { part('26,336! 30,266 56,232 100,224 150,240 176,280 182,336!', c, '130,220! 146,280 140,340! 200,340! 200,220!', { bw: 13 }); at(40, 262, 1, f.tail ?? -14, () => part('-7,4! -12,-24 -28,-50 -20,-74 -2,-78 6,-66 -6,-56 4,-30 9,4!', c, null, { line: 3.4 })); });
  part('84,250! 78,290 84,330 104,346 134,346 150,328 152,288 146,250!', w, '124,250! 130,300 122,350! 170,350! 170,250!', { dark: mix(w, T.grey, .7) });
  const paw = (x, y, r) => at(x, y, 1, r, () => { part('-13,-66! -4,-76 8,-74 14,-62! 15,-32 20,-10 20,6 4,12 -14,8 -20,-8 -18,-30!',c,null,{line:0}); part('-16,-60! -18,-30 -20,-8 -14,8 4,12 20,6 20,-10 15,-32 15,-60!', c, '4,-60! 6,-20 10,14! 30,14! 30,-60!', { line: 0 }); line('-17,-58 -18,-30 -20,-8 -14,8', INK2, 3.8, { t0: .1 }); line('15,-58 15,-32 20,-10 20,6', INK2, 3.8, { t0: .1 }); part('-20,-8 -14,8 4,12 20,6 20,-12 0,-16', w, null, { line: 3 }); for (const q of [-6, 6]) line([[q, -1], [q + 1, 9]], INK2, 2.4); });
  paw(70, 340, 5); 
  at(122 + (f.hx || 0), 206 + (f.hy || 0), 1, 5 + (f.hr || 0), () => {
    const ear = (s, up) => up ? part([[s * 22, -44, 1], [s * 34, -94], [s * 46, -108, 1], [s * 60, -76], [s * 56, -30, 1]], c, null, { in: () => paint([[s * 32, -46], [s * 44, -92], [s * 52, -60], [s * 48, -40]], mix(T.red, T.white, .4), { coat: 0 }) }) : part([[s * 22, -48, 1], [s * 44, -62], [s * 74, -44], [s * 80, -18, 1], [s * 58, -22], [s * 50, -24, 1]], d, null);
    ear(-1, !f.sleep); ear(1, false);
    part('-34,-54 0,-62 34,-54 54,-26 52,2 36,24 32,52 14,66 -14,66 -32,52 -36,24 -52,2 -54,-26', c, '16,-70! 28,-30 24,0 30,30 14,70! 80,70! 80,-70!', { bw: 9, dark: d, in() { paint('-10,-64! -7,-20 -20,14 -30,40 -20,70! 24,70! 32,40 20,14 8,-20 9,-64!', w, { coat: .4 }); paint('9,-64! 8,-20 20,14 32,40 22,70! 8,70! 12,30 2,-10!', mix(w, T.grey, .6), { coat: 0 }); } });
    part('-17,22 -10,15 10,15 18,22 11,34 0,38 -10,34', T.black, null, { coat: 0, line: 2 }); stroke('-8,20 0,19 7,20', mix(T.black, T.grey, .5), 3.4, { dry: .4 });
    if (no) { for (const [x, s] of [[-25, 1], [25, -1]]) eyeball(x, -14, 13, 9, '#5a3416', -7.5, 1, .34, { skin: s > 0 ? c : d }); line('0,38 -2,46 -18,50 -30,44', INK2, 4); line('-2,46 12,52 24,45', INK2, 4); line('-40,-30 -26,-34 -12,-28', INK2, 5); line('12,-31 28,-40 40,-34', INK2, 5); for (const q of [6, 0]) line([[-13, 8 - q], [0, 5 - q], [13, 8 - q]], dk(w, .45), 2.4); }
    else { for (const x of [-25, 25]) eyeball(x, -14, 13, 11, '#5a3416', 2, 1, f.sleep ? 'shut' : 0, { i: 9.5 }); if (f.pant) part('-8,48! 10,48! 13,72 4,86 -6,78', mix(T.red, T.white, .32), null, { line: 3 }); if (f.pant) line('2,54 3,74', mix(T.red, T.black, .3), 2.4); line('0,38 0,47 -16,54 -31,44', INK2, 4.4); line('0,47 16,54 31,44', INK2, 4.4); if (!f.sleep) { line('-40,-34 -28,-44 -13,-38', INK2, 5); line('13,-38 28,-44 40,-34', INK2, 5); } }
  });
  no ? paw(176, 344, -24) : paw(172, 341, -5);
}
function cow(f = {}) { const no = f.lick; // a White Fulani: too much animal for the window. One horn is in the room, the other never made it
  const w = lt(T.white, .25), s = mix(w, T.grey, .75), k = mix(T.black, T.earth, .12), hn = mix(T.earth, T.white, .5);
  OUT(() => { part('0,340! 4,220 40,170 120,160 200,176 232,230 232,340!', w, '150,150! 170,240 150,350! 240,350! 240,150!', { dark: s, bw: 15 }); part('58,336! 70,290 110,276 150,290 166,336!', s, null, { line: 3 }); }); 
  at(120 + (f.hx || 0), 212 + (f.hy || 0), 1, no ? 9 : f.hr ?? -4, () => {
    for (const q of [-1, 1]) at(0, 0, 1, 0, () => { g.scale(q, 1); part('26,-112! 58,-122 92,-154 100,-206! 116,-202! 114,-142 78,-98 34,-90!', hn, null, { in: () => paint('90,-210! 122,-210! 118,-176 96,-178', k, { coat: .3 }) }); });
    for (const q of [-1, 1]) part([[q * 40, -78, 1], [q * 70, -92], [q * 104, -84, 1], [q * 98, -62], [q * 72, -52], [q * 42, -56, 1]], k, null, { in: () => stroke([[q * 52, -72], [q * 74, -76], [q * 92, -76]], mix(T.red, T.white, .3), 9, { dry: .4 }) });
    part('-34,-106 0,-116 36,-106 54,-74 50,-36 40,4 42,44 52,76 38,108 0,118 -38,108 -52,76 -42,44 -40,4 -50,-36 -54,-74', w, '18,-120! 34,-70 22,-20 32,40 20,120! 90,120! 90,-120!', { dark: s, bw: 13, in() { tuftLine([[-16, -104, 76, 30], [-4, -108, 88, 36], [9, -106, 100, 30], [20, -100, 112, 24]], s, 7); } });
    part('-44,62 -24,48 0,45 24,48 44,62 52,84 38,108 0,118 -38,108 -52,84', k, null, { in: () => stroke('-34,68 0,56 30,64', mix(k, T.grey, .4), 7, { dry: .6 }) }); for (const q of [-1, 1]) line([[q * 28, 66], [q * 18, 72], [q * 22, 82], [q * 32, 80]], INK2, 6);
    if (no) { for (const x of [-34, 34]) eyeball(x, -36, 16, 11, '#000', 0, 0, 'shut'); for (const x of [-34, 34]) for (const q of [-10, 0, 10]) line([[x + q, -31], [x + q * 1.3, -23]], INK2, 2.6); part('4,100! 26,100! 38,84 34,60 22,54 14,62 18,78 6,88', mix(T.red, T.white, .3), '20,50! 26,80 10,104! 50,104! 50,50!', { line: 3.4 }); line('-34,100 -10,106 6,100', mix(k, T.grey, .55), 4); line('-50,-60 -34,-64 -18,-56', INK2, 5); line('20,-56 36,-64 52,-60', INK2, 5); }
    else { for (const x of [-34, 34]) { eyeball(x, -36, 16, 12, '#3a2414', 4, 2, .22, { skin: s, i: 11 }); for (const q of [-12, -2, 8]) line([[x + q, -44], [x + q * 1.3 - 2, -53]], INK2, 2.4); } line('-38,98 -12,108 14,104 36,96', mix(k, T.grey, .55), 4); line('36,96 58,90 72,100', mix(LEAF, T.yellow, .4), 3.4, { even: 1 }); line('30,100 50,104 60,116', mix(LEAF, T.yellow, .4), 3, { even: 1 }); }
  });
}
function tortoise(f = {}) { const no = f.shut; // on tiptoe on something we cannot see. When offended it shuts
  const sh = mix(T.earth, T.black, .28), sc = mix(mix(T.green, T.yellow, .4), T.earth, .5);
  const claw = (x, r) => at(x, 338, 1, r, () => { part('-20,-34! -24,-14 -20,4 0,10 20,4 23,-14 18,-34!', sc, '4,-40! 6,14! 30,14! 30,-40!', { line: 3.4, in() { for (const [a, b] of [[-12, -20], [2, -24], [-6, -8], [10, -10]]) line(ell(5, .7, 7, a, b), dk(sc, .4), 1.8, { closed: 1 }); } }); for (const q of [-13, 0, 13]) part([[q - 5, 2, 1], [q + 5, 2, 1], [q + 1, 17, 1]], hornC, null, { line: 2.4, coat: 0 }); });
  const hornC = mix(T.white, T.earth, .4);
  const dome = (x, y, k) => at(x, y, k, 0, () => { const D = '-96,64! -92,20 -70,-22 -34,-48 6,-54 46,-44 78,-14 94,28 98,64!'; part(D, sh, '30,-70! 48,-10 40,70! 120,70! 120,-70!', { bw: 12, in() { for (const P of ['-24,-34 10,-40 34,-18 26,10 -12,14 -34,-6', '-74,-4 -44,-22 -38,-4 -18,18 -30,44 -72,40', '44,-20 74,0 84,38 42,44 32,16', '-14,22 26,18 36,50 -22,54']) { paint(P, mix(sh, T.yellow, .34), { coat: .5 }); line(P, dk(sh, .55), 4, { closed: 1 }); const b = box(flat(P, true)), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; line(flat(P, true).filter((_, i) => i % 5 === 0).map(([a, c]) => [cx + (a - cx) * .55, cy + (c - cy) * .55]), dk(sh, .2), 2.2, { closed: 1 }); } } }); });
  if (no) { OUT(() => dome(118, 282, 1.12)); const H = '80,344! 76,312 90,290 118,282 146,290 160,312 156,344!'; part(H, '#17100d', null, { coat: 0, line: 4.4 }); line('70,344 66,308 84,280 118,270 152,280 170,308 166,344', mix(sh, T.yellow, .3), 9, { even: 1 }); line('64,344 60,304 80,274 118,263 156,274 176,304 172,344', INK2, 3); for (const [x, l] of [[104, .5], [132, .34]]) eyeball(x, 316, 10, 8, '#3a2414', -3, 2, l, { skin: dk(sc, .35), white: lt(T.yellow, .45), i: 6 }); line([[50, 345], [118, 347], [188, 345]], INK2, 3); return; }
  OUT(() => dome(92, 302, .98)); claw(72, -4); claw(158, 5);
  const N = '94,322! 100,280 116,240 124,206! 168,206! 164,244 156,286 150,324!'; part(N, sc, '140,200! 146,260 130,330! 200,330! 200,200!', { in() { for (let i = 0; i < 6; i++) line([[96 + i * 4, 312 - i * 19], [124 + i * 3, 304 - i * 18], [154 + i * 2, 312 - i * 19]], dk(sc, .45), 2.8); } });
  at(148 + (f.hx || 0), 184 + (f.hy || 0), 1, -5 + (f.hr || 0), () => { part('-38,18 -42,-10 -28,-34 4,-42 34,-32 50,-8! 54,8! 44,22 12,32 -20,30', sc, '14,-50! 22,-10 12,36! 70,36! 70,-50!', { in() { for (const [a, b] of [[-26, -18], [-14, -30], [-28, 2], [0, -34], [-16, 18]]) line(ell(6, .75, 7, a, b), dk(sc, .35), 2, { closed: 1 }); } }); eyeball(8, -10, 13, 11, '#3a2414', 4, 2, .3, { skin: dk(sc, .2), white: lt(T.yellow, .4), i: 7.6 }); line('-6,-28 8,-32 24,-25', INK2, 4.6); line('-8,6 4,10 18,6', dk(sc, .55), 2.4); line('53,8 34,14 14,12 -8,18', INK2, 4.4); dab(43, -6, 2, 1.8, INK2); });
}
// pose tables: frames, then what a touch plays: [frame, ms, hop]
const ANIMAL = {
  dog: { paint: dog, f: { rest: {}, a: { tail: 30, hr: -9, pant: 1, hy: -3 }, b: { tail: -24, hr: 5, pant: 1 }, sleep: { sleep: 1, hy: 40, hx: -4, hr: 9, tail: 40 } }, name: [['a', 130, 10], ['b', 130, 0], ['a', 130, 8], ['b', 130, 0], ['a', 130, 5], ['b', 130, 0], ['a', 130, 0], ['b', 700, 0]], says: [['sleep', 4200, 0]], idle: [['a', 150, 0], ['b', 150, 0], ['a', 150, 0]] },
  hen: { paint: hen, f: { rest: {}, a: { hy: -9, hr: -14, jaw: 1 }, b: { hx: 7, hy: 5, hr: 16 }, back: { back: 1 } }, name: [['a', 140, 12], ['b', 110, 0], ['a', 160, 12], ['b', 120, 0], ['back', 1100, 0]], idle: [['b', 260, 0], ['rest', 180, 0], ['b', 200, 0]] },
  cow: { paint: cow, f: { rest: {}, a: { hr: 5, hy: 7 }, b: { hr: -11, hy: -3 }, lick: { lick: 1 } }, name: [['a', 220, 0], ['b', 220, 0], ['lick', 1100, 0]], says: [['b', 700, 0], ['a', 700, 0], ['b', 1500, 0]], idle: [['a', 420, 0]] },
  tortoise: { paint: tortoise, f: { rest: {}, a: { hy: -12, hx: 5, hr: -10 }, shut: { shut: 1 } }, name: [['a', 420, 0], ['shut', 1300, 0], ['rest', 300, 0], ['a', 260, 0]], idle: [['a', 700, 0]] }
};

;
// Four animals at a yard wall. Touch one: it moves, and its name is painted on the wall as it is said. Touch it again: its sentence, where there is one.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
(async () => {
const { media } = await import('../engine/media.js');
const $ = (s) => document.querySelector(s), cv = $('#c'), live = $('.live'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const COL = { dog: '#a3281f', hen: '#1f4f86', cow: '#23523a', tortoise: '#7a3f1d' };
const [data] = await Promise.all([fetch('animals.json').then((r) => { if (!r.ok) throw new Error('animals.json ' + r.status); return r.json(); }), document.fonts.load('40px Andika')]);
const BY = Object.fromEntries(data.animals.map((a) => [a.k, a])), btn = Object.fromEntries(data.animals.map((a) => [a.k, $(`[data-n=${a.k}]`)]));
const BOX = [-30, -24, 300, 392]; // the space an animal is painted in, round its own 0..232 by 336
let L, bg, cels = {}, sign = null, job = 0, raf = 0;
const who = Object.fromEntries(data.animals.map((a) => [a.k, { frame: 'rest', y: 0, vy: 0, seq: null }])), state = { k: null, part: null, sound: null };

// ---- where things are. Units are the layout's own: 360 wide on a phone
function plan() {
  const iw = document.documentElement.clientWidth, ih = innerHeight;
  if (iw > ih * 1.15) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), s = .6, x = W / 2 - 372, gap = 196; return { wide: 1, W, H, k: iw / W, s, top: 236, low: 236, spot: { dog: [x + 2, 236], tortoise: [x + gap - 6, 236], hen: [x + gap * 2, 236], cow: [x + gap * 3, 236] }, head: [24, 32, 1.5], hint: [25, 62, 1.12], word: [x + 10, 370, 72, 13, W - 200], gloss: [x + 11, 364, 1.5, W - 80] }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = (W - 360) / 2, s = .6 + e * .0006, top = 268 + e * .42, low = 446 + e * .72, z = 76 + e * .16;
  return { W, H, k: iw / W, s, top, low, spot: { dog: [o + 18, top], cow: [o + 186, top], tortoise: [o + 22, low], hen: [o + 190, low] }, head: [o + 16, 34, 1.7], hint: [o + 17, 62 + e * .02, 1.15], word: [o + 20, low + z * 1.1 + 37, z, 12, 320], gloss: [o + 21, H - 15, 1.25, 318] };
}
// ---- the yard: a neighbour's house, the street wall with its row of air blocks, and on a phone a second, lower wall in front
function yard() {
  const { W, H, top, low, wide } = L, R = (x, y, w, h, c, o = {}) => paint(rect(x, y, w, h, o.k ?? 0), c, o), c = cvs(W, H, SC); reseed(21);
  const sky = lt(mix(T.blue, T.grey, .72), .42), cream = mix(lt(T.yellow, .5), T.white, .25), mint = mix(mix(T.green, T.blue, .45), T.white, .62), trim = lt(T.white, .3);
  R(0, 0, W, top + 6, sky, { dir: 3, bw: 20 });
  for (const [x, y, w] of wide ? [[.4, 40, 60], [.62, 92, 44]] : [[.78, 86, 46], [.4, 122, 54]]) paint([[W * x - w, y], [W * x - w * .3, y - 9], [W * x + w * .5, y - 7], [W * x + w, y + 3], [W * x, y + 6]], lt(sky, .5), { coat: .5, dir: 2 });
  // the house next door, and its tank on a stand
  const hx = wide ? W * .36 : W * .33, hw = wide ? 250 : 170, hy = top - (wide ? 104 : 92), pink = mix(mix(T.red, T.yellow, .3), T.white, .55), roof = mix(T.red, T.earth, .3), O = (d, w = 2) => line(d, T.black, w, { closed: 1, t0: .7, t1: .7 });
  const wallD = [[hx, hy, 1], [hx + hw, hy, 1], [hx + hw, top + 5, 1], [hx, top + 5, 1]], roofD = [[hx - 14, hy + 3, 1], [hx + 22, hy - 34, 1], [hx + hw - 22, hy - 34, 1], [hx + hw + 14, hy + 3, 1]]; paint(wallD, pink); O(wallD); paint(roofD, roof, { dir: 80, bw: 6 }); inside(roofD, () => { for (let x = hx - 10; x < hx + hw + 14; x += 11) line([[x, hy + 3], [x + (hx + hw / 2 - x) * .12, hy - 34]], dk(roof, .3), 1.4); }); O(roofD);
  for (let x = hx + 18; x < hx + hw - 30; x += 50) { const q = rect(x, hy + 20, 28, 34); paint(q, mix(T.blue, T.black, .15), { coat: .4 }); O(q, 1.8); line([[x + 14, hy + 20], [x + 14, hy + 54]], trim, 2.4, { even: 1 }); line([[x, hy + 36], [x + 28, hy + 36]], trim, 2.4, { even: 1 }); }
  // a pawpaw tree on the other side
  const px = wide ? W / 2 + 196 : W * .15, py = top - (wide ? 158 : 136 + (H - 640) * .25); stroke([[px + 3, top + 6], [px, py + 40], [px + 2, py]], mix(T.earth, T.grey, .4), 11, { dry: .05 }); for (const [r, l] of [[-160, 46], [-125, 44], [-88, 38], [-52, 46], [-18, 50], [16, 44], [162, 42]]) { leaf(px + 2, py, l + 2, 12, r, T.black); leaf(px + 2, py, l, 10, r, mix(LEAF, T.green, r % 3 ? .2 : .6)); }
  const course = (y, col, face, to) => { R(-4, y, W + 8, to - y + 6, face, { dir: 86, bw: 20, coat: 1.2 }); R(-4, y, W + 8, 13, col, { dir: 1, bw: 5 }); line([[0, y], [W / 2, y + .6], [W, y]], T.black, 2.4, { even: 1 }); line([[0, y + 13], [W / 2, y + 13.6], [W, y + 13]], T.black, 1.8, { even: 1 }); };
  const blocks = (y, z) => { const n = Math.floor((W - 24) / (z + 5)), x0 = (W - n * (z + 5) + 5) / 2; for (let i = 0; i < n; i++) { const x = x0 + i * (z + 5), q = rect(x, y, z, z), m = z / 2, d = [[x + m, y + 4, 1], [x + z - 4, y + m, 1], [x + m, y + z - 4, 1], [x + 4, y + m, 1]]; paint(q, trim, { coat: .3 }); paint(d, mix(T.blue, T.black, .2), { coat: .3 }); O(q, 1.5); O(d, 1.3); } };
  if (wide) { course(top, trim, cream, H); }
  else { course(top, trim, mint, low + 6); blocks(top + 26, 27); if (low - top > 236) blocks(top + 60, 27); course(low, mix(T.red, T.earth, .45), cream, H); }
  handText('Animals in Yorùbá', L.head[0], L.head[1], L.head[2], T.black, 2.5); rough(c, SC, 1); return c;
}
function animal(k, f) { const S = SC * L.s; const c = cvs(BOX[2], BOX[3], S); g.translate(-BOX[0], -BOX[1]); reseed(60); ANIMAL[k].paint(ANIMAL[k].f[f]); rough(c, S, 1.1); return c; }
const cel = (k, f) => (cels[k + f] ??= animal(k, f));

// ---- the writing on the wall
const fit = (s, z, w) => Math.min(z, z * w / handW(s, z));
function hint(s) { const c = cvs(300, 36, SC); g.translate(4, 24); reseed(4); handText(s, 0, 0, fit(s, L.hint[2], 290), T.black, 2.1); return { c, x: L.hint[0] - 4, y: L.hint[1] - 24 }; }
function english(s, x = L.gloss[0], y = L.gloss[1]) { const [, , z, w] = L.gloss, c = cvs(w + 12, 60, SC); g.translate(4, 40); reseed(4); handText(s, 0, 0, fit(s, z, w), T.black, 2.1); rough(c, SC, .8); return { c, x: x - 4, y: y - 40 }; }
function paintName(a) { const [x, y, z0, gap, room] = L.word; g = cv.getContext('2d'); let z = z0; const w = widths(a.syls, z).at(-1)[1]; z = Math.min(z, z * (room - 24) / w); const s = setWord(a.syls, z, gap, COL[a.k]); return [{ c: s.c, x: x - s.ox, y: y - s.oy }, L.wide ? english(a.en, x + s.w + 34, y - 10) : english(a.en)]; }
function paintSentence(a) {
  const [x, , , , room] = L.word, c = cvs(room + 16, 130, SC), ws = a.sentence.text.split(' '), col = COL[a.k]; let z = L.wide ? 38 : 36, rows; const wide = (t) => (g.font = YO(z), g.measureText(t).width);
  if (wide(a.sentence.text) <= room) rows = [a.sentence.text]; else { let best = 1e9; for (let i = 1; i < ws.length; i++) { const r = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], m = Math.max(...r.map(wide)); if (m < best) { best = m; rows = r; } } if (best > room) z *= room / best; }
  rows.forEach((t, i) => small(t, 4, 48 + i * z * 1.45, z, col)); rough(c, SC, .7); const mid = L.low + 13 + (L.H - L.low - 13) * (L.wide ? .38 : .42), h = 48 + (rows.length - 1) * z * 1.45; return [{ c, x: x - 4, y: mid - h / 2 - 12 }, english(a.sentence.gloss)];
}
const HINT = { start: 'Touch one of them.', more: 'Touch it again.', next: 'Touch another one.' };
let hintNow = 'start', hintC = null;
function write() { const a = BY[state.k]; sign = !a ? [] : state.part === 'says' ? paintSentence(a) : paintName(a); hintC = hint(HINT[hintNow]); draw(); }

// ---- sound: the kit's own recordings, by the address the build put in animals.json
const sounds = {}, clip = (url) => (sounds[url] ??= Object.assign(new Audio(media(url)), { preload: 'auto' }));
function play(url) { state.sound?.pause(); const s = state.sound = clip(url); s.currentTime = 0; return new Promise((done) => { s.onended = () => done(true); s.onpause = () => { if (!s.ended) done(false); }; s.onerror = () => done(false); s.play().catch((e) => { if (e.name !== 'AbortError') console.warn('sound: ' + e.message); done(false); }); }); }

// ---- acting
function act(k, seq) { const w = who[k]; w.seq = { list: seq, i: -1, until: 0 }; go(); }
function step(now) {
  let busy = false;
  for (const k in who) { const w = who[k], q = w.seq; if (!q) continue; busy = true; if (now < q.until) { const [, ms, hop] = q.list[q.i], u = 1 - (q.until - now) / ms; w.y = calm.matches ? 0 : hop * Math.sin(Math.PI * u); continue; } w.y = 0; if (++q.i >= q.list.length) { w.seq = null; w.frame = 'rest'; continue; } w.frame = q.list[q.i][0]; q.until = now + q.list[q.i][1]; }
  draw(); raf = busy ? requestAnimationFrame(step) : 0;
}
const go = () => { if (!raf) raf = requestAnimationFrame(step); };
function draw() {
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(SC, 0, 0, SC, 0, 0); const put = (o) => o && c.drawImage(o.c, o.x, o.y, o.c.width / SC, o.c.height / SC);
  put(hintC); for (const k in who) { const [x, y] = L.spot[k], p = cel(k, who[k].frame), s = L.s; c.drawImage(p, x + BOX[0] * s, y + (BOX[1] - 336) * s - who[k].y, p.width / SC, p.height / SC); } sign.forEach(put);
}
async function touch(k, part) {
  const a = BY[k]; part ??= a.sentence && state.k === k && state.part === 'name' ? 'says' : 'name'; if (part === 'says' && !a.sentence) part = 'name';
  if (state.k && state.k !== k) { who[state.k].seq = null; who[state.k].frame = 'rest'; who[state.k].y = 0; }
  state.k = k; state.part = part; const mine = ++job, o = part === 'says' ? a.sentence : a; if (part === 'says') clip(o.url);
  hintNow = part === 'name' && a.sentence ? 'more' : 'next'; const heard = play(o.url); act(k, ANIMAL[k][part]); write();
  live.replaceChildren(Object.assign(document.createElement('span'), { lang: 'yo', textContent: o.text }), ' ' + (part === 'says' ? o.gloss : a.en)); if (a.sentence) clip(a.sentence.url);
  await heard; if (mine === job) idle();
}
let rest = 0; function idle() { clearTimeout(rest); if (calm.matches) return; rest = setTimeout(() => { const ks = Object.keys(who).filter((k) => !who[k].seq); if (!document.hidden && ks.length) { const k = ks[Math.floor(Math.random() * ks.length)]; act(k, ANIMAL[k].idle); } idle(); }, 3800); }

const first = firstWords($('.wall'), data.animals.map((a) => ({ yo: a.text, en: a.en, col: COL[a.k], play: () => { job++; play(a.url); } })));
function build() {
  L = plan(); SC = L.k * Math.min(2, devicePixelRatio || 1); cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; cels = {}; bg = yard(); write();
  for (const k in btn) { const [x, y] = L.spot[k], s = L.s, b = btn[k], h = { dog: 250, hen: 262, cow: 330, tortoise: 200 }[k]; b.hidden = false; Object.assign(b.style, { left: x * L.k + 'px', top: (y - h * s) * L.k + 'px', width: 236 * s * L.k + 'px', height: (h + 16) * s * L.k + 'px' }); }
  first(L.word[0] * L.k, (L.low + 28) * L.k, (L.wide ? L.W - 2 * L.word[0] : 330) * L.k); document.documentElement.classList.add('painted');
  const todo = data.animals.flatMap((a) => Object.keys(ANIMAL[a.k].f).map((f) => [a.k, f])), run = L; (function next() { if (run !== L || !todo.length) return; cel(...todo.shift()); setTimeout(next, 12); })();
}
build(); idle(); for (const a of data.animals) { clip(a.url); btn[a.k].onclick = () => touch(a.k); }
for (const e of document.querySelectorAll('.answer a[lang=yo]')) e.onclick = (ev) => { ev.preventDefault(); const [k, says] = (e.dataset.k || '').split('-'); if (k) touch(k, says ? 'says' : 'name'); else { job++; play(e.getAttribute('href')); } };
let was = [innerWidth, innerHeight], tm; addEventListener('resize', () => { if (innerWidth === was[0] && Math.abs(innerHeight - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = [innerWidth, innerHeight]; build(); }, 150); });
window.__wall = { state, who, sounds };
})().catch((e) => console.error(e.message));

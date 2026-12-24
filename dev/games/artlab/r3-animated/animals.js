// Who is at the window? Four other animals, painted as stills with the same brush in the same window. Not a rig: a design sheet.
'use strict';
const INK2 = '#1b1210', closed = (d, w = 3.8) => line(d, INK2, w, { closed: 1, t0: .5, t1: .5 });
const part = (d, c, sh, o = {}) => { paint(d, c, { dir: o.dir ?? 80, bw: o.bw || 10, coat: o.coat ?? .8 }); inside(d, () => { if (sh) paint(sh, o.dark || dk(c, .3), { coat: .5, dir: 76 }); o.in && o.in(); }); if (o.line !== 0) closed(d, o.line); };
const eyeball = (x, y, w, h, iris, gx, gy, lid, o = {}) => at(x, y, 1, o.r || 0, () => { const E = [[-w, 0, 1], [-w * .4, -h], [w * .4, -h], [w, 0, 1], [w * .4, h * .85], [-w * .4, h * .85]]; if (lid === 'shut') { line([[-w - 2, -2], [0, h * .6], [w + 2, -2]], INK2, 5); return; } paint(E, o.white || T.white, { coat: 0 }); inside(E, () => { dab(gx, gy, o.i || h * .9, o.i || h * .95, iris); dab(gx, gy, (o.i || h) * .5, (o.i || h) * .55, '#0e0807'); if (lid) paint([[-w - 4, -h - 4, 1], [w + 4, -h - 4, 1], [w + 4, -h + 2 * h * lid, 1], [-w - 4, -h + 2 * h * lid, 1]], o.skin, { coat: 0 }); }); if (lid) line([[-w - 1, -h + 2 * h * lid], [w + 2, -h + 2 * h * lid]], INK2, 4.4); else line([[-w - 2, 1], [-w * .4, -h], [w * .4, -h], [w + 2, 0]], INK2, 4.6); line([[-w * .7, h * .7], [0, h], [w * .7, h * .7]], INK2, 1.8); });
const feathers = (pts, c, l) => pts.forEach(([x, y, r]) => { leaf(x, y, l, l * .22, r, c); });
const OUT = fn => { g.save(); g.beginPath(); g.rect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0); g.clip(); fn(); g.restore(); };

function hen(no) { // up on the sill, whole; looks at you with one eye, because that is all a hen can bring to bear
  const c = mix(T.red, T.earth, .45), y = mix(T.yellow, T.earth, .2);
  at(no ? 232 : 0, 0, no ? -1 : 1, 0, () => {
    for (const [x, k] of [[112, 0], [140, 1]]) { line([[x, 288], [x + (k && no ? -8 : 1), 312], [x + 2, 332]], INK2, 9, { even: 1 }); line([[x, 288], [x + (k && no ? -8 : 1), 312], [x + 2, 332]], y, 5, { even: 1 }); for (const q of [-15, 3, 18]) { line([[x + 2, 331], [x + q, 339], [x + q * 1.2, 343]], INK2, 7, { even: 1 }); line([[x + 2, 331], [x + q, 338], [x + q * 1.15, 341]], y, 3.6, { even: 1 }); } }
    for (const [d, k] of [['86,240! 34,214 14,166! 40,184 60,206', T.black], ['80,236! 44,190 40,136! 62,164 78,202', dk(T.green, .55)], ['92,232! 66,180 74,126! 90,160 100,206', T.black]]) part(d, k, null, { line: 3 });
    const B = '64,246 84,222 114,222 140,200 150,160 166,136 188,138 198,158 194,190 194,232 178,274 140,298 98,294 70,276';
    part(B, c, '150,300! 176,240 172,190 184,130! 230,130! 230,310!', { in() { feathers([[84, 246, 160], [100, 262, 170], [120, 278, 165], [150, 270, 120], [160, 250, 110], [158, 212, 96], [164, 230, 100], [170, 196, 92]], dk(c, .3), 15); feathers([[156, 176, 100], [170, 174, 92], [182, 178, 84], [150, 192, 110], [166, 200, 98], [180, 200, 88]], lt(T.yellow, .15), 17); stroke('78,250 90,232 112,230', lt(c, .3), 8, { dry: .6 }); } });
    part('88,250 104,232 134,232 158,248 150,270 124,280 98,272', dk(c, .16), null, { in() { for (let i = 0; i < 3; i++) line([[98 + i * 6, 256 + i * 7], [122, 262 + i * 6], [150 - i * 8, 256 + i * 5]], dk(c, .55), 2.6); } });
  });
  const hx = no ? 58 : 176, hy = 142; // the head looks back at the plate either way
  at(hx, hy, 1, no ? 6 : -4, () => { part('-20,-26! -24,-46 -13,-39 -9,-54 2,-41 10,-53 14,-38 23,-42 18,-22!', T.red, null, { line: 3 }); part('-24,10 -26,-12 -14,-28 6,-30 22,-18 25,0 18,20 -4,26', c, '6,-34! 14,-8 6,30! 40,30! 40,-34!', { line: 3.6 }); part('22,-10! 48,2! 23,9!', y, '20,1! 50,2! 22,12!', { line: 3 }); part('17,8 26,14 24,34 14,38 9,22', T.red, null, { line: 2.8 });
    if (no) eyeball(3, -8, 11, 9, mix(T.yellow, T.red, .35), 5, 2, .48, { i: 7, skin: dk(c, .15), white: mix(T.yellow, T.red, .35) }); else { dab(3, -8, 11, 11, INK2); dab(3, -8, 9, 9, mix(T.yellow, T.red, .35)); dab(4, -8, 4.6, 4.8, '#0e0807'); } line(no ? '-10,-22 4,-21 16,-15' : '-8,-25 4,-28 15,-23', INK2, 3.4); });
}
function dog(no) { // the tan village dog: paws and chin on the sill, the whole performance
  const c = mix(T.earth, T.yellow, .4), d = dk(c, .28), w = lt(T.white, .2);
  OUT(() => { part('26,336! 30,266 56,232 100,224 150,240 176,280 182,336!', c, '130,220! 146,280 140,340! 200,340! 200,220!', { bw: 13 }); at(40, 262, 1, no ? 34 : -14, () => part('-7,4! -12,-24 -28,-50 -20,-74 -2,-78 6,-66 -6,-56 4,-30 9,4!', c, null, { line: 3.4 })); });
  part('84,250! 78,290 84,330 104,346 134,346 150,328 152,288 146,250!', w, '124,250! 130,300 122,350! 170,350! 170,250!', { dark: mix(w, T.grey, .7) });
  const paw = (x, y, r) => at(x, y, 1, r, () => { part('-13,-66! -4,-76 8,-74 14,-62! 15,-32 20,-10 20,6 4,12 -14,8 -20,-8 -18,-30!',c,null,{line:0}); part('-16,-60! -18,-30 -20,-8 -14,8 4,12 20,6 20,-10 15,-32 15,-60!', c, '4,-60! 6,-20 10,14! 30,14! 30,-60!', { line: 0 }); line('-17,-58 -18,-30 -20,-8 -14,8', INK2, 3.8, { t0: .1 }); line('15,-58 15,-32 20,-10 20,6', INK2, 3.8, { t0: .1 }); part('-20,-8 -14,8 4,12 20,6 20,-12 0,-16', w, null, { line: 3 }); for (const q of [-6, 6]) line([[q, -1], [q + 1, 9]], INK2, 2.4); });
  paw(70, 340, 5); 
  at(no ? 92 : 122, no ? 186 : 206, 1, no ? -13 : 5, () => {
    const ear = (s, up) => up ? part([[s * 22, -44, 1], [s * 34, -94], [s * 46, -108, 1], [s * 60, -76], [s * 56, -30, 1]], c, null, { in: () => paint([[s * 32, -46], [s * 44, -92], [s * 52, -60], [s * 48, -40]], mix(T.red, T.white, .4), { coat: 0 }) }) : part([[s * 22, -48, 1], [s * 44, -62], [s * 74, -44], [s * 80, -18, 1], [s * 58, -22], [s * 50, -24, 1]], d, null);
    ear(-1, !no); ear(1, false);
    part('-34,-54 0,-62 34,-54 54,-26 52,2 36,24 32,52 14,66 -14,66 -32,52 -36,24 -52,2 -54,-26', c, '16,-70! 28,-30 24,0 30,30 14,70! 80,70! 80,-70!', { bw: 9, dark: d, in() { paint('-10,-64! -7,-20 -20,14 -30,40 -20,70! 24,70! 32,40 20,14 8,-20 9,-64!', w, { coat: .4 }); paint('9,-64! 8,-20 20,14 32,40 22,70! 8,70! 12,30 2,-10!', mix(w, T.grey, .6), { coat: 0 }); } });
    part('-17,22 -10,15 10,15 18,22 11,34 0,38 -10,34', T.black, null, { coat: 0, line: 2 }); stroke('-8,20 0,19 7,20', mix(T.black, T.grey, .5), 3.4, { dry: .4 });
    if (no) { for (const [x, s] of [[-25, 1], [25, -1]]) eyeball(x, -14, 13, 9, '#5a3416', -7.5, 1, .34, { skin: s > 0 ? c : d }); line('0,38 -2,46 -18,50 -30,44', INK2, 4); line('-2,46 12,52 24,45', INK2, 4); line('-40,-30 -26,-34 -12,-28', INK2, 5); line('12,-31 28,-40 40,-34', INK2, 5); for (const q of [6, 0]) line([[-13, 8 - q], [0, 5 - q], [13, 8 - q]], dk(w, .45), 2.4); }
    else { for (const x of [-25, 25]) eyeball(x, -14, 13, 11, '#5a3416', 2, 1, 0, { i: 9.5 }); part('-8,48! 10,48! 13,72 4,86 -6,78', mix(T.red, T.white, .32), null, { line: 3 }); line('2,54 3,74', mix(T.red, T.black, .3), 2.4); line('0,38 0,47 -16,54 -31,44', INK2, 4.4); line('0,47 16,54 31,44', INK2, 4.4); line('-40,-34 -28,-44 -13,-38', INK2, 5); line('13,-38 28,-44 40,-34', INK2, 5); }
  });
  no ? paw(176, 344, -24) : paw(172, 341, -5);
}
function cow(no) { // a White Fulani: too much animal for the window. One horn is in the room, the other never made it
  const w = lt(T.white, .25), s = mix(w, T.grey, .75), k = mix(T.black, T.earth, .12), hn = mix(T.earth, T.white, .5);
  OUT(() => { part('0,340! 4,220 40,170 120,160 200,176 232,230 232,340!', w, '150,150! 170,240 150,350! 240,350! 240,150!', { dark: s, bw: 15 }); part('58,336! 70,290 110,276 150,290 166,336!', s, null, { line: 3 }); part('104,130! 66,108 38,62 32,0! 48,0! 58,46 86,82 116,98!', hn, null, { in: () => paint('30,-4! 60,-4! 56,24 32,24', k, { coat: .3 }) }); });
  at(120, 212, 1, no ? 9 : -4, () => {
    part('26,-112! 58,-122 92,-154 100,-206! 116,-202! 114,-142 78,-98 34,-90!', hn, null, { in: () => paint('90,-210! 122,-210! 118,-176 96,-178', k, { coat: .3 }) });
    for (const q of [-1, 1]) part([[q * 40, -78, 1], [q * 70, -92], [q * 104, -84, 1], [q * 98, -62], [q * 72, -52], [q * 42, -56, 1]], k, null, { in: () => stroke([[q * 52, -72], [q * 74, -76], [q * 92, -76]], mix(T.red, T.white, .3), 9, { dry: .4 }) });
    part('-34,-106 0,-116 36,-106 54,-74 50,-36 40,4 42,44 52,76 38,108 0,118 -38,108 -52,76 -42,44 -40,4 -50,-36 -54,-74', w, '18,-120! 34,-70 22,-20 32,40 20,120! 90,120! 90,-120!', { dark: s, bw: 13, in() { tuftLine([[-16, -104, 76, 30], [-4, -108, 88, 36], [9, -106, 100, 30], [20, -100, 112, 24]], s, 7); } });
    part('-44,62 -24,48 0,45 24,48 44,62 52,84 38,108 0,118 -38,108 -52,84', k, null, { in: () => stroke('-34,68 0,56 30,64', mix(k, T.grey, .4), 7, { dry: .6 }) }); for (const q of [-1, 1]) line([[q * 28, 66], [q * 18, 72], [q * 22, 82], [q * 32, 80]], INK2, 6);
    if (no) { for (const x of [-34, 34]) eyeball(x, -36, 16, 11, '#000', 0, 0, 'shut'); for (const x of [-34, 34]) for (const q of [-10, 0, 10]) line([[x + q, -31], [x + q * 1.3, -23]], INK2, 2.6); part('4,100! 26,100! 38,84 34,60 22,54 14,62 18,78 6,88', mix(T.red, T.white, .3), '20,50! 26,80 10,104! 50,104! 50,50!', { line: 3.4 }); line('-34,100 -10,106 6,100', mix(k, T.grey, .55), 4); line('-50,-60 -34,-64 -18,-56', INK2, 5); line('20,-56 36,-64 52,-60', INK2, 5); }
    else { for (const x of [-34, 34]) { eyeball(x, -36, 16, 12, '#3a2414', 4, 2, .22, { skin: s, i: 11 }); for (const q of [-12, -2, 8]) line([[x + q, -44], [x + q * 1.3 - 2, -53]], INK2, 2.4); } line('-38,98 -12,108 14,104 36,96', mix(k, T.grey, .55), 4); line('36,96 58,90 72,100', mix(LEAF, T.yellow, .4), 3.4, { even: 1 }); line('30,100 50,104 60,116', mix(LEAF, T.yellow, .4), 3, { even: 1 }); }
  });
}
function tortoise(no) { // on tiptoe on something we cannot see. When offended it shuts
  const sh = mix(T.earth, T.black, .28), sc = mix(mix(T.green, T.yellow, .4), T.earth, .5);
  const claw = (x, r) => at(x, 338, 1, r, () => { part('-20,-34! -24,-14 -20,4 0,10 20,4 23,-14 18,-34!', sc, '4,-40! 6,14! 30,14! 30,-40!', { line: 3.4, in() { for (const [a, b] of [[-12, -20], [2, -24], [-6, -8], [10, -10]]) line(ell(5, .7, 7, a, b), dk(sc, .4), 1.8, { closed: 1 }); } }); for (const q of [-13, 0, 13]) part([[q - 5, 2, 1], [q + 5, 2, 1], [q + 1, 17, 1]], hornC, null, { line: 2.4, coat: 0 }); });
  const hornC = mix(T.white, T.earth, .4);
  const dome = (x, y, k) => at(x, y, k, 0, () => { const D = '-96,64! -92,20 -70,-22 -34,-48 6,-54 46,-44 78,-14 94,28 98,64!'; part(D, sh, '30,-70! 48,-10 40,70! 120,70! 120,-70!', { bw: 12, in() { for (const P of ['-24,-34 10,-40 34,-18 26,10 -12,14 -34,-6', '-74,-4 -44,-22 -38,-4 -18,18 -30,44 -72,40', '44,-20 74,0 84,38 42,44 32,16', '-14,22 26,18 36,50 -22,54']) { paint(P, mix(sh, T.yellow, .34), { coat: .5 }); line(P, dk(sh, .55), 4, { closed: 1 }); const b = box(flat(P, true)), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; line(flat(P, true).filter((_, i) => i % 5 === 0).map(([a, c]) => [cx + (a - cx) * .55, cy + (c - cy) * .55]), dk(sh, .2), 2.2, { closed: 1 }); } } }); });
  if (no) { OUT(() => dome(118, 282, 1.12)); const H = '80,344! 76,312 90,290 118,282 146,290 160,312 156,344!'; part(H, '#17100d', null, { coat: 0, line: 4.4 }); line('70,344 66,308 84,280 118,270 152,280 170,308 166,344', mix(sh, T.yellow, .3), 9, { even: 1 }); line('64,344 60,304 80,274 118,263 156,274 176,304 172,344', INK2, 3); for (const [x, l] of [[104, .5], [132, .34]]) eyeball(x, 316, 10, 8, '#3a2414', -3, 2, l, { skin: dk(sc, .35), white: lt(T.yellow, .45), i: 6 }); line([[50, 345], [118, 347], [188, 345]], INK2, 3); return; }
  OUT(() => dome(92, 302, .98)); claw(72, -4); claw(158, 5);
  const N = '94,322! 100,280 116,240 124,206! 168,206! 164,244 156,286 150,324!'; part(N, sc, '140,200! 146,260 130,330! 200,330! 200,200!', { in() { for (let i = 0; i < 6; i++) line([[96 + i * 4, 312 - i * 19], [124 + i * 3, 304 - i * 18], [154 + i * 2, 312 - i * 19]], dk(sc, .45), 2.8); } });
  at(148, 184, 1, -5, () => { part('-38,18 -42,-10 -28,-34 4,-42 34,-32 50,-8! 54,8! 44,22 12,32 -20,30', sc, '14,-50! 22,-10 12,36! 70,36! 70,-50!', { in() { for (const [a, b] of [[-26, -18], [-14, -30], [-28, 2], [0, -34], [-16, 18]]) line(ell(6, .75, 7, a, b), dk(sc, .35), 2, { closed: 1 }); } }); eyeball(8, -10, 13, 11, '#3a2414', 4, 2, .3, { skin: dk(sc, .2), white: lt(T.yellow, .4), i: 7.6 }); line('-6,-28 8,-32 24,-25', INK2, 4.6); line('-8,6 4,10 18,6', dk(sc, .55), 2.4); line('53,8 34,14 14,12 -8,18', INK2, 4.4); dab(43, -6, 2, 1.8, INK2); });
}
const WHO = [
  ['adiye_chicken', 'Hen', hen, 'Hops right up and stands on the sill. Turns one eye on you: it has to choose which.', 'Turns her back on it, tail over the plate, and looks round to be sure you saw.', 'isu_yam', 'buredi_bread'],
  ['aja_dog', 'Dog', dog, 'Paws and hope. One ear never does what the other does.', 'Ears flat, eyes anywhere but the plate, one paw easing it away.', 'buredi_bread', 'osan_orange'],
  ['maluu_cow', 'Cow', cow, 'Does not fit. One horn in, one horn out, still eating what she arrived with.', 'Shuts both eyes and cleans her own nose until the plate goes away.', 'ogede_banana', 'amala_amala'],
  ['ijapa_tortoise', 'Tortoise', tortoise, 'Arrives last, at full stretch, standing on something you cannot see.', 'Goes in. Two eyes stay behind to watch the plate leave.', 'ibepe_papaya', 'ewa_beans']
];
const DP2 = Math.min(2, devicePixelRatio || 1), Z = 1.12, UW = 262, UH = 432, rootA = document.getElementById('sheet'); PX = 1;
foodCels(Z * DP2);
WHO.forEach(([id, en, fn, a, b, f1, f2], n) => { for (const no of [0, 1]) {
  const f = document.createElement('figure'), cv = document.createElement('canvas'); f.dataset.kit = id; cv.style.width = UW * Z + 'px'; paintPlace2(cv, () => { fn(no); on(no ? 196 : 206, 384, no ? 9 : -4, .92, .92 * .8, () => put('f_' + (no ? f2 : f1) + 2)); }, 60 + n);
  const cap = document.createElement('figcaption'); cap.innerHTML = `<b>${en}${no ? ', refusing' : ''}</b> ${no ? b : a}`; f.append(cv, cap); rootA.append(f);
} });
function paintPlace2(cv, fn, sd) { // the kitchen window alone, with somebody in it
  const k = Z * DP2; cv.width = Math.round(UW * k); cv.height = Math.round(UH * k); use(cv.getContext('2d', { willReadFrequently: true })); X0 = -16; X1 = 246; Y0 = -4; TIGHT = true; PLACE = kitchen; g.setTransform(k, 0, 0, k, 16 * k, 4 * k); reseed(42); kitchen.paint(372, true); table(372, 428, kitchen.wood); reseed(sd); fn(); g.setTransform(1, 0, 0, 1, 0, 0); TILE = null; PX = DP2; roughen(cv, .9, 12345, 1, 1);
}
window.DONE = Math.round(performance.now());

// The dog (kit id aja_dog): the tan village dog, paws and chin on the sill, the whole performance. Painted from the still in
// artlab/r3-animated/animals.js, cut into parts. The only named guest seen from the front, so there is no second set of cels for the other
// side: one ear stands, the other never does, and what turns is the whole head. Units are the window's own (WIN).
'use strict';
const DC = { coat: mix(T.earth, T.yellow, .4), bib: lt(T.white, .2), iris: '#5a3416', tongue: mix(T.red, T.white, .32) }; DC.dark = dk(DC.coat, .28);
const DOG0 = { x: 0, y: 0, sq: 1, hx: 0, hy: 0, hr: 5, jaw: 0, mouth: 'smile', eye: 'open', gx: .15, gy: .1, brow: 0, up: 1, eL: 0, eR: 0, tail: 0, slide: 0, drop: 0 };
const DHEAD = [122, 206], DNECK = [120, 270];
function dogCels() {
  const c = DC.coat, d = DC.dark, w = DC.bib, flat0 = { relief: 0, rough: .35 };
  cel('dbody', [18, 214, 190, 344], () => part('26,344! 30,266 56,232 100,224 150,240 176,280 182,344!', c, '130,214! 146,280 140,350! 200,350! 200,214!', { bw: 13 }));
  cel('dtail', [-36, -84, 16, 12], () => part('-7,4! -12,-24 -28,-50 -20,-74 -2,-78 6,-66 -6,-56 4,-30 9,4!', c, null, { line: 3.4 }));
  cel('dneck', [-38, -72, 38, 14], () => { const D = '-34,12! -30,-20 -26,-68! 26,-68! 30,-20 34,12!'; paint(D, c, { dir: 84, bw: 9 }); inside(D, () => paint('10,-72! 14,-20 12,16! 50,16! 50,-72!', d, { coat: .5, dir: 82 })); line('-34,10 -30,-20 -26,-66', INK2, 3.8, { t0: .2, t1: .3 }); line('34,10 30,-20 26,-66', INK2, 3.8, { t0: .2, t1: .3 }); });
  cel('dbib', [76, 242, 160, 354], () => part('84,250! 78,290 84,330 104,346 134,346 150,328 152,288 146,250!', w, '124,244! 130,300 122,354! 170,354! 170,244!', { dark: mix(w, T.grey, .7) }));
  cel('dpaw', [-26, -82, 26, 18], () => {
    part('-13,-66! -4,-76 8,-74 14,-62! 15,-32 20,-10 20,6 4,12 -14,8 -20,-8 -18,-30!', c, '4,-80! 6,-20 10,14! 30,14! 30,-80!', { line: 0 });
    line('-17,-58 -18,-30 -20,-8 -14,8', INK2, 3.8, { t0: .1 }); line('15,-58 15,-32 20,-10 20,6', INK2, 3.8, { t0: .1 }); part('-20,-8 -14,8 4,12 20,6 20,-12 0,-16', w, null, { line: 3 }); for (const q of [-6, 6]) line([[q, -1], [q + 1, 9]], INK2, 2.4);
  });
  // ears hang from their own roots
  cel('dearU', [-26, -70, 24, 20], () => part('18,2! 6,-50 -6,-64! -20,-32 -16,16!', c, null, { in: () => paint('8,-2 -4,-48 -12,-16 -8,6', mix(T.red, T.white, .4), { coat: 0 }) }));
  cel('dearR', [-24, -24, 46, 32], () => part('-18,-4! 4,-18 34,0 40,26! 18,22 10,20!', d, null)); cel('dearL', [-46, -24, 24, 32], () => part('18,-4! -4,-18 -34,0 -40,26! -18,22 -10,20!', dk(c, .16), null));
  cel('dhead', [-60, -68, 60, 72], () => {
    part('-34,-54 0,-62 34,-54 54,-26 52,2 36,24 32,52 14,66 -14,66 -32,52 -36,24 -52,2 -54,-26', c, '16,-70! 28,-30 24,0 30,30 14,70! 80,70! 80,-70!', { bw: 9, dark: d, in() { paint('-10,-64! -7,-20 -20,14 -30,40 -20,70! 24,70! 32,40 20,14 8,-20 9,-64!', w, { coat: .4 }); paint('9,-64! 8,-20 20,14 32,40 22,70! 8,70! 12,30 2,-10!', mix(w, T.grey, .6), { coat: 0 }); } });
    part('-17,22 -10,15 10,15 18,22 11,34 0,38 -10,34', T.black, null, { coat: 0, line: 2 }); stroke('-8,20 0,19 7,20', mix(T.black, T.grey, .5), 3.4, { dry: .4 });
  });
  const M = [-38, 32, 38, 92];
  cel('dmsmile', M, () => { part('-8,48! 10,48! 13,72 4,86 -6,78', DC.tongue, null, { line: 3 }); line('2,54 3,74', mix(T.red, T.black, .3), 2.4); line('0,38 0,47 -16,54 -31,44', INK2, 4.4); line('0,47 16,54 31,44', INK2, 4.4); }, flat0);
  cel('dmshut', M, () => { line('0,38 0,47 -14,52 -27,46', INK2, 4.4); line('0,47 14,52 27,46', INK2, 4.4); }, flat0);
  cel('dmsmirk', M, () => { line('0,38 -2,46 -18,50 -30,44', INK2, 4); line('-2,46 12,52 24,45', INK2, 4); for (const q of [6, 0]) line([[-13, 8 - q], [0, 5 - q], [13, 8 - q]], dk(w, .45), 2.4); }, flat0);
  // open: the dark of the mouth and a tongue, hung from the lip and stretched by jaw. No teeth
  cel('dmopen', [-30, -6, 30, 34], () => { const D = '-25,-1! -12,5 0,2 12,5 25,-1! 19,18 0,28 -19,18'; paint(D, mix(T.red, '#1a0d0c', .72), { coat: 0 }); inside(D, () => paint('-13,30! -11,14 0,11 11,14 13,30!', DC.tongue, { coat: 0 })); line(D, INK2, 4, { closed: 1, t0: .8, t1: .8 }); }, flat0); cel('dmlip', [-6, 32, 6, 48], () => line('0,36 0,45', INK2, 4.4), flat0);
  const W = 13, H = 11, B = [-20, -18, 20, 18], E = [[-W, 0, 1], [-W * .4, -H], [W * .4, -H], [W, 0, 1], [W * .4, H * .85], [-W * .4, H * .85]], bag = () => line([[-W * .7, H * .7], [0, H], [W * .7, H * .7]], INK2, 1.8);
  cel('de_ball', B, () => paint(E, T.white, { coat: 0 }), flat0); cel('de_iris', [-11, -11, 11, 11], () => { dab(0, 0, 9, 9.4, DC.iris); dab(0, 0, 4.8, 5.2, '#0e0807'); }, flat0);
  cel('de_open', B, () => { line([[-W - 2, 1], [-W * .4, -H], [W * .4, -H], [W + 2, 0]], INK2, 4.6); bag(); }, flat0); cel('de_wide', B, () => { line([[-W - 1, 0], [-W * .4, -H - 2], [W * .4, -H - 2], [W + 1, 0], [W * .4, H], [-W * .4, H]], INK2, 3.6, { closed: 1 }); }, flat0);
  cel('de_half', B, () => { paint([[-W - 3, -1, 1], [-W * .5, -H - 3], [W * .5, -H - 3], [W + 3, -1, 1], [0, -2]], c, { coat: .2 }); line([[-W - 2, -1], [0, -3], [W + 2, -1]], INK2, 4.6); bag(); }, flat0);
  cel('de_shut', B, () => line('-14,-2 0,5 14,-2', INK2, 5), flat0); cel('de_happy', B, () => line('-14,4 0,-7 14,4', INK2, 5.2), flat0);
  cel('dbrow', [-18, -9, 18, 9], () => line('-14,-4 1,-5 14,4', INK2, 5), flat0);
}
function dogHead(p) { return [DHEAD[0] + p.x + p.hx, DHEAD[1] + p.y + p.hy]; }
function dogBack(p, L) {
  on(40 + p.x, 262 + p.y, -14 + p.tail + L.tail.a, 1, 1, () => put('dtail')); on(p.x, 344 + p.y * .6, 0, 1, p.sq, () => on(0, -344, 0, 1, 1, () => put('dbody')));
  const [hx, hy] = dogHead(p), bx = DNECK[0] + p.x, by = DNECK[1] + p.y * .6, dx = hx - bx, dy = Math.min(-8, hy + 10 - by); on(bx, by, Math.max(-50, Math.min(50, Math.atan2(dx, -dy) * 57.2958)), 1, Math.max(.2, Math.hypot(dx, dy) / 62), () => put('dneck'));
}
function dogBib(p) { on(p.x * .6, 346 + Math.min(0, p.y * .3), 0, 1, p.sq, () => on(0, -346, 0, 1, 1, () => put('dbib'))); }
function dogPaws(p, F) { on(70 + p.x * .3, 340, 5, 1, 1, () => put('dpaw')); on(172 + p.x * .3 + F.pawx, 341 - F.paw, -5 - F.pawx * .5, 1, 1, () => put('dpaw')); }
function dogHeadDraw(p, L) {
  const [hx, hy] = dogHead(p);
  on(hx, hy, p.hr, 1, 1, () => {
    on(-40, -44, p.eL + L.ear.a * (p.up ? .5 : 1), 1, 1, () => put(p.up ? 'dearU' : 'dearL')); on(40, -44, p.eR + L.ear.a, 1, 1, () => put('dearR')); put('dhead');
    if (p.jaw > .06) { put('dmlip'); on(0, 44, 0, 1, Math.min(1.15, .3 + p.jaw * .8), () => put('dmopen')); } else put('dm' + p.mouth);
    const st = L.blink && !/happy|shut/.test(p.eye) ? 'shut' : p.eye;
    for (const s of [-1, 1]) on(s * 25, -14, 0, 1, 1, () => { if (!/happy|shut/.test(st)) { put('de_ball'); g.save(); g.beginPath(); g.ellipse(0, -.5, 12, 9.6, 0, 0, 7); g.clip(); on(p.gx * 6, 1 + p.gy * 3 + (st === 'half' ? 1.5 : 0), 0, 1, 1, () => put('de_iris')); g.restore(); } put('de_' + st); on(0, -24 - p.brow, 0, s, 1, () => put('dbrow')); });
  });
}

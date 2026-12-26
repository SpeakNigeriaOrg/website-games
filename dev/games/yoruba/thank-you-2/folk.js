// More people for the wall, made with the brush, cloth, heads and body parts of ../thank-you/ (brush.js, cloth.js, heads.js, people.js). The friend, the grandmother and
// the neighbours are that wall's own. Origin between the feet, up is negative, everybody looks to the left; about 640 from sole to crown for a grown person.
'use strict';
// an arm or a leg along a few points, as wide as w says at each
function along(p, w) { const L = [], R = []; p.forEach(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m * w[i] / 2, ny = (b[0] - a[0]) / m * w[i] / 2, c = i === 0 || i === p.length - 1 ? 1 : 0; L.push([x + nx, y + ny, c]); R.unshift([x - nx, y - ny, c]); }); return L.concat(R); }
const arm2 = (p, k, turn, z = .9, pose = 'fist') => { const e = p[p.length - 1]; limb(along(p, p.map((_, i) => 34 - i * 5)), k); hand(e[0], e[1], turn, z, k, pose); };
const sleeve = (p, w, col, o = {}) => { // rounded into the shoulder, where it has no edge of its own
  const [a, b] = p, m = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / m, uy = (b[1] - a[1]) / m, q = (t, s) => [a[0] + ux * m * t - uy * s, a[1] + uy * m * t + ux * s], h = w[1] / 2 + 2, l = [q(-.12, h * .7), q(.4, h * 1.02), q(1, h)], r = [q(1, -h), q(.4, -h * 1.02), q(-.12, -h * .7)];
  wear([...l.slice(0, 2), [...l[2], 1], [...r[0], 1], ...r.slice(1), q(-.3, 0)], col, { ...o, out: [l, [l[2], q(1.05, 0), r[0]], r] }); };
const trousers = (x, y, col, o = {}) => wear([[x - 64, y, 1], [x - 68, y / 2], [x - 60, -30, 1], [x - 16, -26, 1], [x - 4, y * .55], [x, y * .75, 1], [x + 14, y * .55], [x + 22, -28, 1], [x + 64, -32, 1], [x + 68, y / 2], [x + 62, y, 1]], col, { sh: [[x + 22, y - 10, 1], [x + 36, -20, 1], [x + 120, -20, 1], [x + 120, y - 10, 1]], folds: [[[x - 44, -70], [x - 26, -62]], [[x + 30, -60], [x + 52, -68]], [[x - 40, y * .66], [x - 14, y * .7]]], ...o });
const neck = (x, y, k) => limb([[x - 26, y - 44, 1], [x - 24, y - 12], [x - 6, y + 4], [x + 10, y + 4], [x + 28, y - 12], [x + 30, y - 48, 1]], k, [[x - 26, y - 60, 1], [x - 6, y - 20], [x + 14, y - 6], [x + 14, y + 20, 1], [x + 70, y + 20, 1], [x + 70, y - 60, 1]]);
const earring = (x, y) => dab(x, y, 4, 5, T.white);
const box3 = (x, y, w, h, col, tape) => { const F = [[x, y - h, 1], [x + w * .5, y - h - 3], [x + w, y - h + 2, 1], [x + w - 2, y, 1], [x + w * .5, y + 3], [x + 2, y - 2, 1]]; paint(F, col, { dir: 4, bw: 10 }); inside(F, () => { paint([[x + w * .72, y - h - 9, 1], [x + w * .7, y + 9, 1], [x + w + 9, y + 9, 1], [x + w + 9, y - h - 9, 1]], dk(col, .22), { dir: 86 }); line([[x + w * .36, y - h - 4], [x + w * .36, y + 5]], tape, 13, { even: 1 }); }); line(F, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); };
const whole = (x, y, r, i = 0) => { dab(x, y, r, r * .97, dk('#de8d24', .28)); dab(x - r * .1, y - r * .1, r * .86, r * .82, i % 4 === 2 ? '#c9952c' : '#de8d24'); dab(x - r * .34, y - r * .38, r * .24, r * .17, '#f0c06a', -30); dab(x + r * .1, y - r * .74, 3, 2.2, T.green); line([[x + r, y], [x, y + r], [x - r, y], [x, y - r]], T.black, 2.8, { closed: 1, t0: .6, t1: .6 }); };

const F2 = {
  // A girl who has made a stool, one hand flat on the seat of it
  maker() {
    const k = SK.ochre;
    slipper(-34, 0, 0, k, T.blue); slipper(46, -2, 5, k, T.blue); limb('-44,-80! -46,-30 -28,-20! -14,-22! -12,-80!', k); limb('22,-80! 28,-26 46,-22! 58,-26! 56,-80!', k);
    trousers(6, -300, '#3c4a5c');
    at(-148, 0, 1, 0, () => { const w = '#a8683a'; for (const [a, b] of [[-46, -58], [34, 46]]) { paint([[a, -150, 1], [a + 18, -150, 1], [b + 14, 0, 1], [b - 2, 0, 1]], dk(w, .2), { dir: 88 }); line([[a, -150, 1], [a + 18, -150, 1], [b + 14, 0, 1], [b - 2, 0, 1]], T.black, 2.8, { closed: 1 }); } paint(rect(-46, -76, 88, 13, 1), w, { dir: 2 }); line(rect(-46, -76, 88, 13, 1), T.black, 2.6, { closed: 1 }); const S1 = [[-70, -172, 1], [0, -176], [66, -172, 1], [64, -146, 1], [0, -148], [-68, -146, 1]]; paint(S1, lt(w, .16), { dir: 2, bw: 7 }); line(S1, T.black, 3.2, { closed: 1, t0: .7 }); line([[-60, -160], [0, -163], [54, -160]], dk(w, .3), 2); });
    limb(along([[-50, -462], [-86, -372], [-124, -196]], [34, 29, 22]), k); hand(-124, -200, 34, .9, k, 'hang');
    wear('-30,-500 -56,-484 -74,-440! -66,-300! 0,-286 80,-298! 84,-440 66,-486 34,-502', T.yellow, { sh: '28,-510! 22,-420 40,-350 26,-270! 140,-270! 140,-510!', folds: ['-52,-330 -20,-338 6,-330', '46,-340 40,-316'], hi: ['-50,-440 -46,-390'] });
    line([[-70, -396], [0, -386], [84, -394]], T.white, 15, { even: 1 }); sleeve([[-46, -486], [-70, -420]], [44, 46], T.yellow, { dark: dk(T.yellow, .26) });
    neck(2, -500, k); at(2, -510, .54, -3, () => { dab(12, -206, 46, 38, T.black); face34({ skin: k, jaw: -5, cheek: 4, nose: -3, mouth: 3, smile: 6, lid: 1.6, browW: 5, browA: -3, look: -4, fold: .6 }); crop34({ h: 6 }); for (const e of [[-26, -190], [6, -200], [38, -188]]) line([[e[0] - 12, e[1] + 30], [e[0] - 4, e[1] + 8], [e[0] + 6, e[1] - 10]], mix(T.black, T.grey, .4), 3); });
    earring(40, -548); limb(along([[72, -466], [112, -392], [60, -330]], [34, 30, 23]), k); hand(62, -332, 92, .85, k, 'fist'); sleeve([[62, -488], [94, -424]], [48, 46], T.yellow, { sh: '80,-500! 84,-400! 150,-400! 150,-500!', dark: dk(T.yellow, .26) });
  },
  // Somebody who has taken one box too many
  me() {
    const k = SK.warm, c = '#d98a7a';
    slipper(-40, 0, 0, k, T.red); slipper(48, -2, 5, k, T.red); limb('-52,-80! -52,-30 -34,-20! -18,-22! -18,-80!', k); limb('24,-80! 30,-26 48,-22! 60,-26! 60,-80!', k);
    wear('-62,-320! -76,-200 -72,-52! 0,-42 82,-56! 88,-200 72,-320!', T.blue, { print: print('keys', 1.9, 8), sh: '24,-330! 20,-200 34,-30! 140,-30! 140,-330!', mul: '#8b8794', folds: ['-30,-290 -40,-160', '6,-280 2,-120'] });
    wear('-30,-512 -58,-496 -80,-440 -70,-312! 0,-300 82,-312! 88,-440 68,-498 34,-514', c, { sh: '30,-520! 22,-420 40,-350 26,-290! 140,-290! 140,-520!', folds: ['40,-350 36,-324'], hi: [] });
    neck(24, -512, k); at(26, -520, .56, 9, () => { face34({ skin: k, jaw: 0, cheek: 5, nose: 2, mouth: 0, smile: -4, lid: .6, browA: 7, browW: 6, look: -5, fold: 1 }); tie34(T.green, { kr: -20, print: () => { for (let i = 0; i < 24; i++) dab(rr(-60, 90), rr(-220, -130), 4, 4, T.yellow); } }); }); earring(68, -560);
    box3(-186, -300, 172, 118, '#b98a55', '#d8c08c'); box3(-172, -418, 150, 98, '#a97442', '#d8c08c'); box3(-190, -518, 168, 92, '#c49a63', T.red); box3(-160, -612, 118, 66, '#b98a55', '#d8c08c');
    limb(along([[74, -474], [104, -372], [20, -312], [-70, -306]], [36, 32, 28, 23]), k); hand(-66, -306, 92, .95, k, 'fist'); sleeve([[62, -500], [96, -420]], [48, 48], c, { sh: '84,-510! 88,-400! 150,-400! 150,-510!' });
  },
  // The sign-writer, whose letters these are: brush up, a tin of red in the other hand
  painter() {
    const k = SK.dark, g1 = '#3d5a4a';
    shoe(-46, 0, 0); shoe(46, -2, 4); trousers(0, -330, g1);
    limb(along([[-56, -520], [-112, -560], [-150, -664]], [34, 29, 22]), k); line([[-128, -640], [-166, -716], [-190, -764]], '#c49a63', 9, { even: 1 }); paint([[-184, -748, 1], [-196, -742, 1], [-212, -780], [-206, -800], [-190, -778]], T.red, { coat: 0 }); line([[-184, -748], [-196, -742]], T.black, 4, { even: 1 }); hand(-148, -656, 156, .95, k, 'fist');
    wear('-34,-560 -64,-544 -84,-490! -72,-326! 0,-314 76,-326! 88,-490 70,-546 34,-562', T.white, { sh: '26,-570! 20,-470 36,-380 24,-300! 140,-300! 140,-570!', dark: '#b9b1a0', folds: ['-50,-370 -20,-380', '44,-380 38,-350'] });
    wear('-46,-470! 0,-462 48,-470! 66,-326! 0,-314 -64,-326!', g1, { sh: '20,-480! 24,-300! 100,-300! 100,-480!' }); line([[-44, -468], [-46, -520], [-34, -558]], g1, 14, { even: 1 }); line([[46, -468], [50, -520], [38, -560]], dk(g1, .3), 14, { even: 1 }); for (const [x, y, c] of [[-30, -430, T.red], [12, -400, T.yellow], [-20, -372, T.white], [30, -444, T.blue], [-34, -260, T.red], [40, -190, T.yellow], [-44, -120, T.white]]) dab(x, y, rr(4, 8), rr(3, 6), c);
    sleeve([[-52, -540], [-100, -556]], [50, 44], T.white, { dark: '#b9b1a0' });
    neck(0, -560, k); at(-2, -570, .57, -6, () => { face34({ skin: k, old: 1, jaw: 6, cheek: -2, brow: 2, nose: 4, mouth: 2, smile: 3, lid: 4, browcol: T.grey, fold: 2, look: -6 }); beard34(T.grey, { tache: 1 }); paint(S([[-70, -138], [-72, -176], [-40, -210], [10, -220], [56, -206], [80, -166], [78, -124], [60, -140], [0, -152]]), T.white, { dir: 4 }); line(S([[-70, -138], [-72, -176], [-40, -210], [10, -220], [56, -206], [80, -166], [78, -124], [60, -140], [0, -152]]), T.black, 3.4, { closed: 1 }); paint(S([[-70, -136], [-104, -128], [-112, -136], [-70, -160]]), T.white, { coat: 0 }); line(S([[-70, -136], [-104, -128], [-112, -136], [-70, -160]]), T.black, 3); });
    limb(along([[74, -520], [112, -430], [98, -330]], [36, 30, 24]), k); hand(98, -334, 4, .9, k, 'fist'); sleeve([[64, -544], [100, -466]], [48, 46], T.white, { sh: '88,-560! 92,-440! 160,-440! 160,-560!', dark: '#b9b1a0' });
    line([[62, -262], [70, -300], [98, -314], [126, -300], [134, -262]], T.black, 3, { even: 1 }); paint([[60, -262, 1], [136, -262, 1], [130, -190, 1], [66, -190, 1]], T.grey, { dir: 86 }); paint([[60, -262], [98, -270], [136, -262], [98, -254]], T.red, { coat: 0 }); stroke([[78, -258], [80, -236], [78, -218]], T.red, 9, { dry: .3 }); line([[60, -262, 1], [136, -262, 1], [130, -190, 1], [66, -190, 1]], T.black, 3, { closed: 1 });
  },
  // An uncle who has come all the way to the party, in a wide blue gown and a cap
  // o: how he holds himself in the film. arm: 'up' (waving), 'open' (both hands held out, empty), 'down'; say: his mouth is open; face: more for face34
  uncle(o = {}) {
    const k = SK.deep, c = '#2f6a93', up = o.arm ?? 'up';
    shoe(-46, 0, 0); shoe(40, -2, 4); wear('-70,-150! -66,-24! -20,-22! -4,-120! 14,-22! 60,-26! 68,-150!', c, { sh: '16,-160! 20,-10! 100,-10! 100,-160!' });
    if (up === 'up') { limb(along([[-96, -420], [-140, -470], [-150, -566]], [32, 28, 22]), k); hand(-150, -560, 172, 1, k, 'hang'); } else if (up === 'open') { limb(along([[-110, -350], [-150, -322], [-214, -350]], [30, 26, 21]), k); hand(-210, -348, 112, 1, k, 'hang'); } else { limb(along([[-130, -330], [-128, -270], [-116, -232]], [28, 25, 22]), k); hand(-116, -238, -10, .95, k, 'hang'); }
    wear('-34,-566 -78,-546 -132,-430 -168,-330! -132,-300! -118,-190 -112,-126! 0,-108 118,-128! 124,-210 150,-300! 176,-330! 138,-440 82,-548 34,-568', c, { sh: '30,-580! 22,-440 40,-300 28,-90! 220,-90! 220,-580!', dark: dk(c, .34), folds: ['-80,-480 -96,-320 -90,-160', '-40,-420 -50,-260 -42,-140', '60,-440 70,-280 60,-150', '100,-420 116,-300'], hi: ['-104,-440 -120,-360'] });
    const em = '#e6d8a8'; line([[-40, -556], [-34, -500], [-8, -470], [22, -500], [36, -556]], em, 7, { even: 1 }); line([[-52, -548], [-46, -488], [-8, -444], [34, -488], [50, -548]], em, 4, { even: 1 }); for (let i = 0; i < 5; i++) { line([[-8 - 17, -424 + i * 28], [-8, -410 + i * 28], [9, -424 + i * 28], [-8, -438 + i * 28]], em, 3.6, { closed: 1 }); dab(-8, -424 + i * 28, 4, 4, em); }
    neck(0, -566, k); at(-2, -576, .57, -2, () => { face34({ skin: k, jaw: 9, cheek: 6, nose: 5, mouth: 4, smile: 7, teeth: 1, lid: 3, fold: 2, look: -5, browW: 7, ...o.face }); const H = S([[-66, -146, 1], [-74, -200], [-40, -232], [20, -244], [84, -250], [104, -226], [90, -180], [76, -128, 1], [40, -154], [-20, -160]]); paint(H, T.red, { dir: 20 }); inside(H, () => { for (let i = 0; i < 8; i++) line([[-80 + i * 26, -250], [-74 + i * 25, -120]], '#e6d8a8', 4, { even: 1 }); paint(S([[46, -260, 1], [58, -190], [60, -120, 1], [130, -120, 1], [130, -260, 1]]), dk(T.red, .3), { dir: 60 }); }); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); });
    if (up === 'open') { limb(along([[120, -352], [40, -318], [-60, -330]], [30, 26, 21]), k); hand(-56, -330, 100, 1, k, 'hang'); } else { limb(along([[132, -330], [120, -270], [104, -232]], [28, 25, 22]), k); hand(104, -238, 14, .95, k, 'fist'); }
  },
  // The girl from the mattress, by herself, both hands out
  girl() {
    const z = SK.warm;
    limb('-34,-150! -40,-90 -38,-26! -18,-26! -14,-90 -4,-150!', z); limb('6,-150! 14,-90 16,-26! 36,-28! 42,-90 36,-150!', z, '26,-150! 30,-20! 70,-20! 70,-150!'); slipper(-22, 0, 0, z, T.yellow); slipper(36, 0, 0, z, T.yellow);
    limb(along([[-44, -330], [-84, -290], [-136, -314]], [24, 21, 17]), z); hand(-134, -312, 112, .66, z, 'hang');
    wear('-26,-364 -52,-344 -60,-306! -40,-300! -46,-240 -72,-130! 0,-118 74,-130! 50,-240 42,-300! 62,-308! 54,-344 28,-364', '#d98a7a', { sh: '20,-370! 14,-300 30,-200 26,-110! 110,-110! 110,-370!', folds: ['-20,-230 -36,-140', '4,-230 2,-130', '-40,-262 0,-252 40,-262'], hi: ['-34,-330 -36,-280'] }); line('-46,-262 0,-252 46,-262', T.white, 6, { even: 1 });
    limb('-16,-384! -14,-360 2,-350 18,-362 20,-386!', z, '4,-390! 8,-340! 50,-340! 50,-390!');
    at(2, -372, .48, -4, () => warped(KID, () => { dab(-46, -190, 22, 24, T.black); dab(70, -176, 26, 26, T.black); face34({ skin: z, jaw: -9, cheek: 5, chin: -6, nose: -8, mouth: 4, smile: 8, lid: 1, browA: -5, browW: 4, look: -5, fold: .4 }); crop34({ h: 0 }); dab(56, -168, 8, 8, T.yellow); }));
    limb(along([[46, -330], [10, -268], [-92, -286]], [25, 22, 18]), z); hand(-90, -286, 98, .68, z, 'hang'); sleeve([[40, -350], [40, -310]], [38, 34], '#d98a7a', {});
  },
  // The friend again, his oranges eaten, waving
  boy(o = {}) {
    const k = SK.deep, c = '#8e2f2a';
    limb('-40,-150! -54,-96 -56,-26! -34,-24! -26,-96 -8,-150!', k, '-24,-150! -36,-90 -42,-20! 10,-20! 10,-150!'); slipper(-40, 0, 0, k, T.blue); limb('8,-150! 24,-100 30,-26! 54,-28! 56,-100 44,-150!', k, '32,-150! 42,-90 40,-20! 90,-20! 90,-150!'); slipper(50, -2, 5, k, T.blue);
    wear('-48,-250! -56,-190 -62,-120! -10,-114! 0,-176! 12,-114! 66,-120! 60,-190 48,-250!', mix(T.grey, T.black, .42), { sh: '26,-260! 22,-180 34,-100! 100,-100! 100,-260!', folds: ['-2,-240 2,-206 0,-176', '-42,-220 -46,-170', '36,-226 46,-160'] });
    if ((o.arm ?? 'up') === 'up') { limb(along([[-54, -336], [-104, -322], [-118, -396]], [26, 23, 18]), k); hand(-117, -390, 172, .76, k, 'hang'); } else { limb(along([[-70, -330], [-88, -270], [-78, -214]], [26, 23, 18]), k); hand(-78, -218, -4, .74, k, 'hang'); }
    wear('-30,-390 -58,-372 -92,-340! -70,-306! -50,-322! -52,-230! 0,-222 54,-232! 54,-326! 74,-316! 84,-340 58,-374 32,-390', c, { sh: '24,-400! 16,-340 30,-290 20,-210! 110,-210! 110,-400!', folds: ['-40,-250 -20,-262 2,-256', '-48,-318 -34,-306'], hi: ['-44,-350 -38,-320 -42,-280'] }); line('-56,-300 0,-290 58,-302', T.white, 13, { even: 1 }); line('-24,-390 -4,-370 26,-390', T.white, 7, { even: 1 });
    limb('-18,-410! -18,-388 2,-374 20,-388 22,-412!', k, '0,-420! 6,-370! 50,-370! 50,-420!'); at(2, -398, .5, 5, () => warped(KID, () => { face34({ skin: k, jaw: -9, cheek: 4, chin: -4, nose: -8, mouth: 5, smile: 9, lid: 1, browW: 5, browA: -4, look: -3, fold: .4, ...o.face }); crop34({ h: 2 }); }));
    limb(along([[70, -330], [92, -270], [78, -214]], [26, 23, 18]), k); hand(78, -218, 6, .74, k, 'hang'); wear('34,-388 62,-374 86,-338 78,-308! 46,-318! 38,-344', c, { out: ['40,-386 62,-374 86,-338', '86,-338 78,-308 46,-318'], folds: ['56,-326 70,-322'] });
  },
  // Ruth with the barley she has gathered all day
  ruth() {
    const k = SK.ochre;
    slipper(-40, 0, 0, k, T.green); slipper(48, -2, 5, k, T.green); limb('-52,-80! -52,-30 -34,-20! -18,-22! -18,-80!', k); limb('24,-80! 30,-26 48,-22! 60,-26! 60,-80!', k);
    wear('-62,-320! -80,-200 -78,-52! 0,-42 88,-56! 94,-200 72,-320!', '#1d2f6b', { print: print('adire', 1.9, 6), sh: '24,-330! 20,-200 34,-30! 140,-30! 140,-330!', mul: '#8b86a0' });
    wear('-30,-512 -58,-496 -80,-440 -70,-312! 0,-300 82,-312! 88,-440 68,-498 34,-514', '#c9764a', { sh: '30,-520! 22,-420 40,-350 26,-290! 140,-290! 140,-520!', folds: ['40,-350 36,-324'] }); sleeve([[-54, -496], [-86, -430]], [46, 46], '#c9764a');
    neck(4, -510, k); at(2, -520, .56, -4, () => { face34({ skin: k, jaw: -1, cheek: 4, nose: 1, mouth: 2, smile: 6, lid: 2.4, look: -5, fold: .8 }); tie34(T.white, { kr: -20 }); }); earring(42, -560);
    const s = '#d9b45a'; for (let i = 0; i < 30; i++) { const a = (i - 15) * 5.4 + rr(-3, 3); line([[-10 + (i - 15) * 1.6, -330], [-84 + a * .4, -440], [-158 + a * .85, -580 + Math.abs(a) * .5 + rr(-16, 10)]], i % 3 ? s : dk(s, .3), 4.4, { even: 1 }); const x = -158 + a * .85, y = -580 + Math.abs(a) * .5; dab(x, y - 12, 6, 17, i % 2 ? '#e2bf72' : dk(s, .18), a * .5); line([[x, y - 24], [x + a * .12, y - 46]], dk(s, .35), 1.6); }
    for (let i = 0; i < 16; i++) line([[-14 + (i - 8) * 1.8, -350], [4 + (i - 8) * 5, -232 + rr(-10, 8)]], i % 3 ? s : dk(s, .3), 5, { even: 1 }); line([[-36, -356], [-12, -346], [14, -356]], T.red, 11, { even: 1 });
    limb(along([[-84, -436], [-104, -366], [-30, -340]], [33, 29, 22]), k); hand(-32, -341, 268, .85, k, 'fist'); limb(along([[76, -466], [102, -380], [12, -326]], [35, 31, 23]), k); hand(16, -329, 78, .88, k, 'fist'); sleeve([[62, -496], [96, -424]], [48, 48], '#c9764a', { sh: '84,-510! 88,-400! 150,-400! 150,-510!' });
  },
  // New Year's fireworks, as a sign-writer does them: short strokes out from the middle
  sparks() { for (const [x, y, r, c, d] of [[-96, -190, 78, T.red, T.white], [70, -250, 92, T.blue, T.white], [128, -96, 56, T.red, T.white]]) { for (let i = 0; i < 16; i++) { const a = i * .3927 + rr(-.05, .05), q = r * (i % 2 ? 1 : .72); stroke([[x + Math.cos(a) * r * .28, y + Math.sin(a) * r * .28], [x + Math.cos(a) * q * .7, y + Math.sin(a) * q * .7], [x + Math.cos(a) * q, y + Math.sin(a) * q]], i % 2 ? c : d, 7, { dry: .35 }); if (i % 2) dab(x + Math.cos(a) * (q + 11), y + Math.sin(a) * (q + 11), 4.5, 4.5, c); } dab(x, y, 7, 7, d); } },
  // Three people whose names say thank you, head and shoulders, the way a barber's board has them
  modupe() { const k = SK.warm; wear('-40,-60 -110,-36 -148,20 -156,120! 160,120! 150,20 112,-38 44,-62', '#d98a7a', { print: print('wheels', 1.2, 4), sh: '40,-70! 30,130! 200,130! 200,-70!', mul: '#a39c98' }); neck(2, -46, k); at(0, -58, .92, -3, () => { face34({ skin: k, jaw: -2, cheek: 5, nose: 2, mouth: 3, smile: 7, teeth: 1, lid: 2, look: -4, fold: .8, lipL: '#a8443a', lipD: '#8a2f2a' }); tie34(T.blue, { kr: -34, ky: -166, print: () => { for (let i = 0; i < 9; i++) line([[-80 + i * 20, -230], [-84 + i * 21, -120]], T.yellow, 5, { even: 1 }); } }); }); dab(66, -128, 6, 8, T.yellow); },
  oluwaseun() { const k = SK.dark; wear('-40,-60 -116,-40 -160,10 -170,120! 172,120! 164,10 118,-42 44,-62', T.white, { sh: '40,-70! 30,130! 200,130! 200,-70!', dark: '#b9b1a0', folds: ['-90,20 -96,90', '100,20 104,90'] }); line([[-38, -56], [-20, 6], [0, 60]], T.green, 9, { even: 1 }); line([[42, -58], [22, 6], [0, 60]], T.green, 9, { even: 1 }); neck(2, -46, k); at(0, -58, .92, 1, () => { face34({ skin: k, jaw: 9, cheek: -2, brow: 2, nose: 4, mouth: 4, smile: 5, browW: 9, lid: 3.4, fold: 1.2, look: -3 }); crop34({ h: -2 }); beard34(mix(T.black, k[1], .2)); }); },
  tope() { const k = SK.ochre; wear('-40,-60 -104,-40 -140,12 -146,120! 150,120! 142,12 106,-42 44,-62', T.green, { sh: '40,-70! 30,130! 200,130! 200,-70!', folds: ['-80,30 -84,90'] }); line([[-36, -56], [0, -20], [40, -56]], T.white, 10, { even: 1 }); neck(2, -46, k); at(0, -58, .92, -2, () => { dab(12, -196, 74, 62, T.black); for (let i = 0; i < 26; i++) dab(12 + Math.cos(i * .5) * rr(50, 78), -196 + Math.sin(i * .5) * rr(40, 64), 15, 14, T.black); face34({ skin: k, jaw: -4, cheek: 4, nose: 0, mouth: 2, smile: 6, lid: 2, look: -4, fold: .6, browW: 6 }); specs34(); }); },
  // A basin heaped with oranges: what "very much" looks like
  oranges(loose = true) {
    const r = 33; let i = 0; for (const [y, xs] of [[-118, [-104, -52, 0, 54, 106]], [-160, [-78, -24, 30, 82]], [-204, [-52, 4, 56]], [-246, [-22, 32]], [-286, [6]]]) for (const x of xs) whole(x + rr(-3, 3), y + rr(-3, 3), r, i++);
    const B = '-172,-112! -140,-20 -96,0 96,0 140,-20 172,-112! 120,-98 0,-92 -120,-98'; paint(B, T.white, { dir: 3 }); inside(B, () => { paint('40,-120! 30,10! 200,10! 200,-120!', '#b9b1a0', { dir: 80 }); for (let n = 0; n < 7; n++) { dab(-122 + n * 41, -52, 11, 8, n % 2 ? '#d98a7a' : T.red); dab(-108 + n * 41, -46, 6, 4, T.green); } }); line(B, T.black, 3.4, { closed: 1, t0: .7 }); line([[-174, -112], [-120, -97], [0, -91], [120, -97], [174, -112]], T.blue, 7, { even: 1 }); if (loose !== false) { whole(-214, -30, r, 1); whole(222, -30, r, 3); }
  },
  // Grandma with that basin in her hands instead of the plate (plate() is hers alone, in people.js)
  giver() { const p = plate; plate = () => at(-196, -392, .56, -2, () => F2.oranges(false)); try { P.gran(); } finally { plate = p; } }
};
const ALL = { ...P, ...F2 };
// what each sprite needs round its feet: left, right, up
const ROOM = { friend: [-170, 110, 520], gran: [-270, 140, 740], many: [-370, 370, 900], maker: [-240, 160, 660], me: [-215, 170, 690], painter: [-230, 170, 820], uncle: [-270, 200, 760], girl: [-190, 90, 520], giver: [-310, 140, 740], modupe: [-190, 190, 320], oluwaseun: [-190, 190, 320], tope: [-190, 190, 320], oranges: [-262, 270, 336], boy: [-170, 130, 520], ruth: [-250, 170, 690], sparks: [-200, 210, 370] };

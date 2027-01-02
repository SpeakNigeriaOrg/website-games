// The people that only this page has, made with the brush, the heads and the body parts of ../thank-you/ and ../thank-you-2/folk.js, which are loaded first. Origin between the
// feet, up is negative, everybody looks to the left. Where a hand has something to do, its place is given and the elbow follows from it, so that no hand can come off its arm.
'use strict';
{
  /** shoulder, hand, half the length of the arm, which way the elbow goes -> the points of the arm and the turn of the hand */
  const bent = ([sx, sy], [hx, hy], len, side) => { let dx = hx - sx, dy = hy - sy; const d = Math.hypot(dx, dy) || 1, m = Math.min(d, len * 1.98); dx *= m / d; dy *= m / d; const h = Math.sqrt(Math.max(0, len * len - m * m / 4)) * side, e = [sx + dx / 2 - dy / m * h, sy + dy / 2 + dx / m * h], w = [sx + dx, sy + dy]; return { p: [[sx, sy], e, w], e, w, a: Math.atan2(w[1] - e[1], w[0] - e[0]) * 180 / Math.PI - 90 }; };
  /** an arm with its sleeve; cuff: how far down the upper arm the sleeve comes */
  const armTo = (s, to, k, col, { len = 98, side = -1, pose = 'hang', z = .92, cuff = .72, w = 46, sh, dark } = {}) => { const r = bent(s, to, len, side); limb(along(r.p, [34, 30, 23]), k); hand(r.w[0], r.w[1], r.a, z, k, pose); sleeve([[s[0], s[1] - 14], [s[0] + (r.e[0] - s[0]) * cuff, s[1] + (r.e[1] - s[1]) * cuff]], [w + 2, w], col, { ...(sh ? { sh } : {}), ...(dark ? { dark } : {}) }); return r; };
  const spun = (x, y, deg, fn) => at(x, y, 1, deg, () => { g.translate(-x, -y); fn(); });
  const cap = (col, trim) => { const H = S([[-66, -146, 1], [-70, -196], [-34, -222], [30, -230], [80, -214], [90, -170], [76, -128, 1], [40, -152], [-20, -158]]); paint(H, col, { dir: 10 }); inside(H, () => { for (let i = 0; i < 9; i++) dab(-60 + i * 18, -178 - (i % 2) * 18, 5, 5, trim); }); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); };
  const YEL = lt(T.yellow, .12), GOLD = '#c98a3a';

  const F3 = {
    // Grandma without her plate. lean: how far she bends from the hips; far, near: where her hands are (in the bent body); broom: a short broom in the near hand; cloth: the end of her
    // headtie, held to her face
    granny(o = {}) {
      const k = SK.red, b = YEL, far = o.far ?? [-150, -400], near = o.near ?? [60, -330];
      slipper(64, -4, -8, k, T.black); limb('34,-70! 44,-26 70,-24 72,-70!', k); slipper(-52, 2, 0, k, T.black); limb('-74,-60! -66,-20 -38,-18 -32,-60!', k);
      wear('-84,-372! -94,-280 -96,-160 -104,-46! -40,-36 30,-40 88,-58! 98,-170 104,-270 92,-372!', '#1d2f6b', { print: print('adire', 2.05, 3), sh: '34,-400! 30,-280 48,-160 34,-20! 160,-20! 160,-400!', mul: '#8b86a0', dir: 88 });
      line('-6,-366 6,-240 -14,-120 -22,-38', T.black, 4.6);
      spun(6, -360, o.lean ?? 0, () => {
        if (!o.farOver) armTo([-66, -512], far, k, b, { side: o.farBend ?? 1, pose: o.farPose ?? 'hang', dark: dk(T.yellow, .26) });
        wear('-34,-578 -68,-560 -84,-520 -88,-468 -98,-410 -94,-344! -40,-332 30,-334 100,-346! 100,-420 90,-500 76,-552 34,-578', b, { sh: '44,-590! 28,-520 48,-450 26,-400 50,-310! 140,-310! 140,-590!', dark: dk(T.yellow, .26), folds: ['-78,-430 -40,-410 0,-412', '-88,-372 -50,-360 -12,-366', '40,-360 34,-390'], fw: 3.6, hi: ['-66,-520 -72,-480'] });
        line('-42,-574 -22,-544 14,-542 36,-572', T.white, 8, { even: 1 });
        limb('-40,-600! -34,-572 -18,-550 8,-550 26,-572 24,-606!', k, '-40,-620! -26,-590 4,-576 8,-540! 60,-540! 60,-620!');
        at(-16, -566, .57, (o.tilt ?? -4) - (o.lean ?? 0) * .35, () => { face34({ skin: k, old: 1, jaw: 3, cheek: 5, nose: 5, lid: 4.2, fold: 3, browcol: T.grey, browW: 5, smile: 4, mouth: 2, down: 1, look: -5, chin: -3, ...o.face }); specs34(); tie34(T.red, { kr: -30, ky: -166, print: () => { for (let i = 0; i < 26; i++) dab(rr(-60, 90), rr(-220, -130), 3.4, 3.2, T.white); } }); });
        dab(27, -604, 4, 5, T.white);
        if (o.cloth) { const C = [[-78, -640, 1], [-20, -652], [8, -628, 1], [6, -560], [-10, -500, 1], [-62, -506], [-84, -560]]; paint(C, T.white, { dir: 80 }); inside(C, () => { for (let i = 0; i < 16; i++) dab(rr(-84, 8), rr(-650, -500), 4, 4, T.red); }); line(C, T.black, 3, { closed: 1 }); line([[-50, -640], [-46, -580], [-54, -520]], '#b9b1a0', 4); }
        if (o.farOver) armTo([-66, -512], far, k, b, { side: o.farBend ?? 1, pose: o.farPose ?? 'hang', dark: dk(T.yellow, .26) });
        const r = bent([74, -512], near, 98, o.nearBend ?? -1); if (o.broom) at(r.w[0], r.w[1], 1, o.broom, () => { for (let i = 0; i < 17; i++) line([[(i - 8) * 1.3, -26], [(i - 8) * 1.8, 50], [(i - 8) * 6 + rr(-4, 4), 168 + rr(-10, 6)]], i % 3 ? '#c9a45c' : '#9a7434', 4, { even: 1 }); line([[-13, 6], [13, 6]], T.red, 10, { even: 1 }); });
        armTo([74, -512], near, k, b, { side: o.nearBend ?? -1, pose: o.nearPose ?? 'hang', dark: dk(T.yellow, .26) });
      });
    },
    // The woman in green. arm: 'up' waves, 'tie' has a hand at her headtie, 'down'; bag: her red suitcase; c: her dress
    woman(o = {}) {
      const k = SK.dark, c = o.c ?? '#1f5a3c'; slipper(-40, 0, 0, k, T.red); slipper(48, -2, 5, k, T.red); limb('-50,-80! -50,-30 -34,-20! -18,-22! -18,-80!', k); limb('24,-80! 30,-26 48,-22! 60,-26! 60,-80!', k);
      const farTo = { up: [-118, -640], tie: [-30, -640], down: [-92, -308] }[o.arm ?? 'up']; if (o.arm !== 'tie') armTo([-60, -482], farTo, k, c, { side: o.arm === 'down' ? 1 : 1, pose: 'hang' });
      wear('-34,-520 -62,-504 -84,-440 -78,-280 -92,-60! 0,-46 100,-62! 88,-280 90,-440 70,-506 36,-522', c, { sh: '28,-530! 20,-400 40,-260 24,-30! 160,-30! 160,-530!', folds: ['-50,-300 -60,-120', '6,-280 2,-90'], print: (b) => { for (let i = 0; i < 40; i++) { const x = rr(b[0], b[2]), y = rr(b[1], b[3]); dab(x, y, 6, 6, T.yellow); dab(x, y, 2.6, 2.6, T.red); } }, mul: '#8b8794' });
      neck(2, -518, k); at(0, -528, .56, o.tilt ?? -3, () => { face34({ skin: k, jaw: 1, cheek: 4, nose: 3, mouth: 5, smile: 9, teeth: 1, lid: 2.4, look: -5, fold: 1, ...o.face }); tie34('#c9764a', { kr: -30 }); }); earring(42, -566);
      if (o.arm === 'tie') armTo([-60, -482], farTo, k, c, { side: -1, pose: 'fist' });
      if (o.bag === false) { armTo([74, -484], [98, -298], k, c, { side: -1, sh: '88,-520! 90,-400! 160,-400! 160,-520!' }); return; }
      const K = [[52, -214, 1], [176, -216, 1], [180, -14, 1], [50, -12, 1]]; line([[92, -214], [94, -238], [130, -238], [132, -214]], T.black, 5, { even: 1 }); paint(K, T.red, { dir: 86 }); inside(K, () => { paint([[128, -230, 1], [130, 0, 1], [200, 0, 1], [200, -230, 1]], dk(T.red, .3), { dir: 86 }); }); line(K, T.black, 3.4, { closed: 1 }); for (const x of [78, 150]) line([[x, -214], [x + 1, -14]], '#e2bf72', 8, { even: 1 });
      armTo([74, -484], [112, -262], k, c, { side: -1, len: 114, pose: 'fist', sh: '88,-520! 90,-400! 160,-400! 160,-520!' });
    },
    // The sign-writer. brush: where the brush hand is; without it his hands are empty. wipe: the other hand at his forehead
    writer(o = {}) {
      const k = SK.dark, g1 = '#3d5a4a', W = '#b9b1a0'; shoe(-46, 0, 0); shoe(46, -2, 4); trousers(0, -330, g1);
      const far = o.brush ?? (o.wave ? [-130, -690] : [-96, -352]); if (o.brush) { const r = bent([-58, -526], far, 98, 1); line([[r.w[0] + 12, r.w[1] + 20], [r.w[0] - 22, r.w[1] - 62], [r.w[0] - 42, r.w[1] - 108]], '#c49a63', 9, { even: 1 }); paint([[r.w[0] - 36, r.w[1] - 92, 1], [r.w[0] - 48, r.w[1] - 86, 1], [r.w[0] - 64, r.w[1] - 124], [r.w[0] - 58, r.w[1] - 144], [r.w[0] - 42, r.w[1] - 122]], T.red, { coat: 0 }); }
      armTo([-58, -526], far, k, T.white, { side: 1, pose: o.brush ? 'fist' : 'hang', dark: W });
      wear('-34,-560 -64,-544 -84,-490! -72,-326! 0,-314 76,-326! 88,-490 70,-546 34,-562', T.white, { sh: '26,-570! 20,-470 36,-380 24,-300! 140,-300! 140,-570!', dark: W, folds: ['-50,-370 -20,-380', '44,-380 38,-350'] });
      wear('-46,-470! 0,-462 48,-470! 66,-326! 0,-314 -64,-326!', g1, { sh: '20,-480! 24,-300! 100,-300! 100,-480!' }); line([[-44, -468], [-46, -520], [-34, -558]], g1, 14, { even: 1 }); line([[46, -468], [50, -520], [38, -560]], dk(g1, .3), 14, { even: 1 }); for (const [x, y, c] of [[-30, -430, T.red], [12, -400, T.yellow], [-20, -372, T.white], [30, -444, T.blue], [-34, -260, T.red], [40, -190, T.yellow], [-44, -120, T.white]]) dab(x, y, rr(4, 8), rr(3, 6), c);
      neck(0, -560, k); at(-2, -570, .57, -6, () => { face34({ skin: k, old: 1, jaw: 6, cheek: -2, brow: 2, nose: 4, mouth: 2, smile: 3, lid: 4, browcol: T.grey, fold: 2, look: -6, ...o.face }); beard34(T.grey, { tache: 1 }); const H = S([[-70, -138], [-72, -176], [-40, -210], [10, -220], [56, -206], [80, -166], [78, -124], [60, -140], [0, -152]]), B = S([[-70, -136], [-104, -128], [-112, -136], [-70, -160]]); paint(H, T.white, { dir: 4 }); line(H, T.black, 3.4, { closed: 1 }); paint(B, T.white, { coat: 0 }); line(B, T.black, 3); });
      armTo([76, -526], o.wipe ? [-10, -668] : [96, -344], k, T.white, { side: o.wipe ? 1 : -1, pose: o.wipe ? 'fist' : 'hang', sh: '88,-560! 92,-440! 160,-440! 160,-560!', dark: W });
    },
    // The friend who made the stool, without it
    chum(o = {}) {
      const k = SK.ochre; slipper(-34, 0, 0, k, T.blue); slipper(46, -2, 5, k, T.blue); limb('-44,-80! -46,-30 -28,-20! -14,-22! -12,-80!', k); limb('22,-80! 28,-26 46,-22! 58,-26! 56,-80!', k); trousers(6, -300, '#3c4a5c');
      armTo([-56, -462], o.arm === 'up' ? [-104, -610] : [-80, -298], k, T.yellow, { len: 90, side: 1, w: 42, dark: dk(T.yellow, .26) });
      wear('-30,-500 -56,-484 -74,-440! -66,-300! 0,-286 80,-298! 84,-440 66,-486 34,-502', T.yellow, { sh: '28,-510! 22,-420 40,-350 26,-270! 140,-270! 140,-510!', folds: ['-52,-330 -20,-338 6,-330', '46,-340 40,-316'], hi: ['-50,-440 -46,-390'] }); line([[-70, -396], [0, -386], [84, -394]], T.white, 15, { even: 1 });
      neck(2, -500, k); at(2, -510, .54, o.tilt ?? -3, () => { if (o.round) { g.scale(-1, 1); g.translate(-10, 0); } dab(12, -206, 46, 38, T.black); face34({ skin: k, jaw: -5, cheek: 4, nose: -3, mouth: 3, smile: 6, lid: 1.6, browW: 5, browA: -3, look: -4, fold: .6, ...o.face }); crop34({ h: 6 }); for (const e of [[-26, -190], [6, -200], [38, -188]]) line([[e[0] - 12, e[1] + 30], [e[0] - 4, e[1] + 8], [e[0] + 6, e[1] - 10]], mix(T.black, T.grey, .4), 3); });
      if (!o.round) earring(40, -548); armTo([70, -464], [92, -296], k, T.yellow, { len: 90, side: -1, w: 44, dark: dk(T.yellow, .26), sh: '80,-500! 84,-400! 150,-400! 150,-500!' });
    },
    stool() { const w = '#a8683a'; for (const [a, b] of [[-46, -58], [34, 46]]) { paint([[a, -150, 1], [a + 18, -150, 1], [b + 14, 0, 1], [b - 2, 0, 1]], dk(w, .2), { dir: 88 }); line([[a, -150, 1], [a + 18, -150, 1], [b + 14, 0, 1], [b - 2, 0, 1]], T.black, 2.8, { closed: 1 }); } paint(rect(-46, -76, 88, 13, 1), w, { dir: 2 }); line(rect(-46, -76, 88, 13, 1), T.black, 2.6, { closed: 1 }); const S1 = [[-70, -172, 1], [0, -176], [66, -172, 1], [64, -146, 1], [0, -148], [-68, -146, 1]]; paint(S1, lt(w, .16), { dir: 2, bw: 7 }); line(S1, T.black, 3.2, { closed: 1, t0: .7 }); line([[-60, -160], [0, -163], [54, -160]], dk(w, .3), 2); },
    // The neighbours when the mattress has been put down: the same three, their hands still in the air, waving now
    waving() { const w = wear, l = line; wear = (d, ...a) => (d.startsWith?.('-296,-858') ? undefined : w(d, ...a)); line = (d, ...a) => (d.startsWith?.('-300,-782') || d.startsWith?.('-296,-836') ? undefined : l(d, ...a)); try { P.many(); } finally { wear = w; line = l; } },
    // The king at home in the early morning, a cloth over one shoulder, coral at his neck. lean: towards whoever is in front of him
    king(o = {}) {
      const k = SK.dark, c = '#8a2f3a', w = '#6b4426'; // a carved seat
      for (const [a, b] of [[-64, -70], [72, 80]]) { const L = [[a, -196, 1], [a + 20, -196, 1], [b + 18, 0, 1], [b, 0, 1]]; paint(L, w, { dir: 88 }); line(L, T.black, 2.8, { closed: 1 }); } const B = [[74, -200, 1], [98, -200, 1], [122, -520], [110, -560], [92, -530]]; paint(B, w, { dir: 86 }); line(B, T.black, 3, { closed: 1 }); const Q = [[-80, -214, 1], [102, -216, 1], [100, -188, 1], [-78, -186, 1]]; paint(Q, lt(w, .15), { dir: 2 }); line(Q, T.black, 3, { closed: 1 });
      slipper(-96, 0, 0, k, T.red); slipper(-36, -2, 3, k, T.red); limb('-122,-90! -118,-30 -98,-20! -82,-24! -80,-90!', k); limb('-62,-90! -58,-30 -40,-20! -24,-24! -20,-90!', k);
      wear([[56, -250], [-20, -262], [-92, -256], [-128, -214], [-132, -74, 1], [-60, -60], [4, -72, 1], [22, -150], [70, -186]], c, { print: print('wheels', 1.7, 6), sh: [[-10, -280, 1], [-6, -40, 1], [120, -40, 1], [120, -280, 1]], mul: '#a08a90', folds: ['-96,-230 -104,-110'] });
      spun(10, -230, o.lean ?? 0, () => {
        armTo([-52, -430], o.far ?? [-96, -270], k, k[0], { side: 1, pose: 'hang', cuff: .01, w: 2 });
        limb('-34,-470 -62,-450 -72,-400 -64,-210! 10,-200 76,-210! 84,-400 68,-452 38,-472', k, '30,-480! 24,-380 44,-300 34,-190! 140,-190! 140,-480!');
        wear('20,-474 58,-464 80,-430 88,-330 84,-204! 0,-192 -68,-206! -66,-300 -40,-350 4,-410', c, { print: print('wheels', 1.7, -14), sh: '50,-490! 40,-380 54,-280 44,-180! 140,-180! 140,-490!', mul: '#a08a90' });
        neck(4, -466, k); for (const [r, n] of [[34, 9], [46, 12]]) for (let i = 0; i < n; i++) { const t = Math.PI * (.08 + .84 * i / (n - 1)); dab(4 + Math.cos(t) * r * .95, -470 + Math.sin(t) * r * 1.15, 6.6, 6.2, i % 2 ? '#c2452d' : '#a8341f'); }
        at(2, -474, .57, (o.tilt ?? -5) - (o.lean ?? 0) * .4, () => { face34({ skin: k, old: 1, jaw: 6, cheek: 3, nose: 4, mouth: 3, smile: 5, lid: 3.6, browcol: T.grey, fold: 2.4, down: 2, look: -5, ...o.face }); beard34(T.grey); const H = S([[-64, -140, 1], [-62, -186], [-40, -232], [10, -262], [56, -232], [82, -180], [78, -128, 1], [40, -150], [-20, -156]]); paint(H, T.white, { dir: 10 }); inside(H, () => { for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) dab(-66 + i * 19 + (r % 2) * 9, -250 + r * 24, 6, 6, [T.red, T.blue, T.yellow, T.green][(i + r) % 4]); }); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); });
        armTo([72, -428], o.near ?? [-30, -262], k, k[0], { len: 108, side: 1, pose: 'hang', cuff: .01, w: 2 });
      });
    },
    // The man whose wedding it was, standing. o.face and o.tilt as for the others
    groom(o = {}) { const k = SK.warm, c = o.c ?? GOLD; shoe(-44, 0, 0); shoe(44, -2, 4); trousers(0, -326, '#4a4038'); armTo([-62, -524], o.far ?? [-90, -330], k, c, { side: 1 });
      wear('-34,-556 -64,-540 -84,-486! -74,-270! 0,-258 78,-270! 88,-486 70,-542 34,-558', c, { sh: '26,-566! 20,-460 36,-380 24,-250! 140,-250! 140,-566!', folds: ['-48,-320 -18,-330', '44,-330 38,-300'] }); line([[-34, -552], [-4, -500], [36, -554]], T.white, 8, { even: 1 }); line([[-4, -500], [-3, -420]], T.white, 7, { even: 1 });
      neck(0, -556, k); at(-2, -566, .57, o.tilt ?? -4, () => { face34({ skin: k, jaw: 4, cheek: 2, nose: 3, mouth: 2, smile: 3, lid: 3, browW: 7, fold: 1, look: -5, down: 1, ...o.face }); cap(T.green, T.yellow); }); armTo([74, -522], o.near ?? [94, -328], k, c, { side: -1, sh: '88,-556! 92,-440! 160,-440! 160,-556!' }); },
    // The same man going down in front of the king. up: 1, still on his hands; 0, flat on the ground
    prone(o = {}) { const k = SK.warm, c = GOLD, u = o.up ?? 0, sy = -44 - 112 * u, H = (t) => -40 + (sy + 40) * t; // his height at t along his body, 0 at the feet
      shoe(296, -4, 60); shoe(276, 0, 52); wear(along([[268, -28], [150, H(.3) + 4], [60, H(.5)]], [50, 70, 92]), '#4a4038', { folds: ['200,-40 160,-46'] });
      const far = [[-96, sy + 6], [-138, sy / 2 + 2], [-170, -14]]; if (u > .05) { limb(along(far, [32, 28, 22]), k); hand(-172, -16, 76, .85, k, 'hang'); }
      const B = [[92, H(.42) - 46, 1], [0, H(.66) - 52], [-84, sy - 44], [-118, sy - 20], [-112, sy + 26], [-20, Math.min(-6, H(.66) + 44)], [84, Math.min(-4, H(.42) + 44), 1]]; wear(B, c, { sh: [[100, H(.42) + 2, 1], [-120, sy + 8, 1], [-120, 20, 1], [100, 20, 1]], folds: [[[60, H(.45) - 20], [0, H(.66) - 26]]] });
      at(-112, sy - 6, .56, -62 + 30 * u, () => { g.translate(0, 4); limb([[-26, -40, 1], [-22, 0], [26, 4], [34, -40, 1]], k); face34({ skin: k, jaw: 4, cheek: 2, nose: 3, mouth: 2, smile: 4, lid: 4.4, browW: 7, fold: 1, look: -5, down: 2 }); cap(T.green, T.yellow); });
      const near = [[-76, sy + 12], [-118, sy / 2 + 8 - 8 * (1 - u)], [-196, -10]]; limb(along(near, [34, 30, 23]), k); hand(-198, -12, 84, .9, k, 'hang'); sleeve([[-62, sy + 2], [-76 + (near[1][0] + 76) * .8, sy + 12 + (near[1][1] - sy - 12) * .8]], [48, 44], c); },
    // A vulture on foot, soaked. wet: how far it has drawn itself in, 0 to 1
    vulture(o = {}) { const f = '#3d2f2a', d = '#241b18', h = '#c98d80', w = o.wet ?? 0, drop = 26 * w; for (const x of [-20, 26]) { line([[x, -86], [x - 4, -44], [x, -4]], '#8a7a6a', 11, { even: 1 }); for (const a of [-26, -6, 16]) line([[x, -6], [x + a, 2]], '#8a7a6a', 7, { even: 1 }); }
      const B = [[-60, -250 + drop], [-78, -190 + drop / 2], [-60, -100], [0, -70], [70, -74], [150, -34, 1], [132, -90], [104, -170], [66, -250 + drop], [10, -286 + drop]]; paint(B, f, { dir: 70, bw: 9 }); inside(B, () => { for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) line([[-40 + i * 34 + r * 6, -236 + r * 40 + drop], [-30 + i * 34 + r * 6, -214 + r * 40 + drop], [-14 + i * 34 + r * 6, -208 + r * 40 + drop]], r % 2 ? d : '#5b473d', 5); }); line(B, T.black, 4, { closed: 1 });
      const W = [[-4, -240 + drop], [-20, -160], [20, -96], [140, -44, 1], [110, -150], [64, -236 + drop]]; paint(W, d, { dir: 66, bw: 9 }); line(W, T.black, 3.4, { closed: 1 }); for (let i = 0; i < 4; i++) line([[26 + i * 18, -190 + i * 14], [60 + i * 18, -110 + i * 16]], '#5b473d', 4);
      for (let i = 0; i < 9; i++) { const a = i / 8; dab(-62 + a * 78, -262 + drop - Math.sin(a * 3.14) * 18, 17, 15, i % 2 ? '#e6dcc8' : '#cfc3ac'); } // the ruff
      limb([[-52, -262 + drop, 1], [-66, -310 + drop], [-50, -346 + drop], [-14, -346 + drop], [-2, -306 + drop], [-4, -258 + drop, 1]], [h, '#a06a60', '#3a1f1a', '#e0b0a4']); const Hx = -46, Hy = -366 + drop * 1.2; dab(Hx, Hy, 40, 33, '#3a1f1a'); dab(Hx, Hy, 36, 29.5, h); dab(Hx + 10, Hy - 14, 12, 5, '#e6b8ac');
      const K = [[Hx - 30, Hy - 14, 1], [Hx - 66, Hy - 8], [Hx - 84, Hy + 16], [Hx - 80, Hy + 34, 1], [Hx - 66, Hy + 18], [Hx - 30, Hy + 14, 1]]; paint(K, '#5b4a40', { coat: 0 }); line(K, T.black, 3.2, { closed: 1 }); dab(Hx - 12, Hy - 6, 8, o.shut ? 2 : 8, T.black); if (!o.shut) { dab(Hx - 12, Hy - 6, 6, 6, '#e9dcc0'); dab(Hx - 13, Hy - 4, 3.4, 3.8, T.black); } line([[Hx - 24, Hy - 20], [Hx - 4, Hy - 15]], T.black, 4, { even: 1 }); }
  };
  Object.assign(ALL, F3); Object.assign(ROOM, { granny: [-270, 200, 760], woman: [-190, 200, 780], writer: [-250, 190, 830], chum: [-170, 160, 690], stool: [-90, 90, 190], waving: [-370, 370, 800], king: [-210, 160, 760], groom: [-170, 170, 800], prone: [-260, 350, 340], vulture: [-150, 170, 430] });
}

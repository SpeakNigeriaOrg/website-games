// Copied from artlab/r3-animated/acts.js (its STYLE.md holds the rules) and changed here for the game.
// What the two of them can do. Each act is a list of poses with a time and a feel: "in" gathers, "back" goes past
// and settles, "whip" goes further past, hold() is a pose left alone long enough to be read.
'use strict';
const FACE = { mouth: 'neutral', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, tongue: 0 };
const REST = { ...FACE, x: 0, y: 0, lean: 0, sq: 1, nk: 12, nl: 1, hx: 0, hy: 0, hr: 0, hs: 1, view: 'R', earN: 6, earF: 8, jaw: 0, jx: 0, tail: 0, hoof: 0, hoofx: 0 };
const chew = (t, n, o = {}) => { for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1; t.to(75, { jx: 7 * s, jaw: .3, hy: (o.hy || 0) - 1 }, 'io').to(85, { jx: -5 * s, jaw: .04, hy: (o.hy || 0) + 2 }, 'io'); } return t; };
const ACT = {
  // ---- goat
  rest: t => t.to(260, REST),
  ask: (t, say, ms = 420) => { t // straight at you: gather, throw the head up, say the word, land. The jaw moves for as long as the word lasts
    .to(110, { ...FACE, view: 'R', nk: 16, hy: 9, hr: 6, gx: 0, gy: 0, sq: .96, eN: 'half', eF: 'half', earN: -8, earF: -4 }, 'out')
    .to(130, { view: 'F', mouth: 'smile', eN: 'wide', eF: 'open', nk: -4, hy: -12, hr: -9, jaw: .85, sq: 1.04, earN: 30, earF: 14, bN: 4, tail: 22 }, 'whip').do(() => say && say());
    for (let i = 0, n = Math.max(2, Math.round(ms / 150)); i < n; i++) t.to(75, { jaw: i % 2 ? .45 : .28, hr: -5 }, 'io').to(75, { jaw: i % 3 ? .7 : .9, hr: -9 }, 'io');
    return t.to(180, { ...REST, mouth: 'press', hr: 3 }).hold(160).to(120, { mouth: 'neutral', hr: 0 }); },
  perk: t => t.to(70, { ...FACE, view: 'R', earN: 40, earF: 36, bN: 5, bF: 5, eN: 'wide', eF: 'wide', hy: -4, jaw: 0 }, 'back'),
  gather: t => t.to(150, { nk: 0, hr: -12, hy: -10, jaw: .3, mouth: 'smile', sq: 1.05, tail: 24, earN: 22 }, 'out'),
  chomp: (t, bite) => t
    .to(85, { x: 12, nk: 25, hy: 16, hx: 2, hr: 13, jaw: .95, sq: .95, eN: 'open', eF: 'open', earN: 46, earF: 66 }, 'in')
    .to(45, { jaw: 0, hy: 26, hs: .88, eN: 'squeeze', eF: 'squeeze', mouth: 'press' }, 'lin').do(bite)
    .to(130, { x: 4, nk: 10, hx: 0, hy: -5, hr: -5, hs: 1, sq: 1.02, earN: 4, earF: 26 }),
  chewing: t => chew(t.to(30, { mouth: 'press', eN: 'half', eF: 'open', gx: .2, gy: -.2 }), 3).to(20, { eN: 'happy' }).do(() => {}) && chew(t, 2),
  joy: t => t
    .to(110, { ...FACE, eN: 'happy', eF: 'happy', mouth: 'smile', y: 10, sq: .9, nk: 18, hy: 8, hr: 8, jx: 0, jaw: 0, earN: -14, earF: -10 }, 'out')
    .to(150, { view: 'F', y: -26, sq: 1.1, nk: -6, hy: -10, hr: -14, jaw: .6, earN: 48, earF: 26, tail: 40, hoof: 34, hoofx: -4 }, 'out')
    .to(110, { y: 6, sq: .92, hoof: 0, hr: 6, hy: 8, earN: -6, earF: 40, tail: -20 }, 'in')
    .to(120, { y: -10, sq: 1.05, hr: 12, tail: 38, hoof: 14, earN: 30, earF: 0 }, 'out').to(100, { y: 0, sq: .97, tail: -14, hoof: 0, hr: 7 }, 'in')
    .to(180, { sq: 1, hr: 4, jaw: .12, tail: 16, earN: 12, earF: 16 }).hold(260)
    .to(90, { view: 'R', mouth: 'neutral', eN: 'half', eF: 'half', jaw: .1, tongue: -1, hr: -4 }, 'out').hold(150).to(70, { tongue: 0 }, 'lin').to(220, REST),
  nuzzle: t => t // shoves the whole head into the child's cheek
    .to(120, { ...FACE, view: 'R', eN: 'happy', eF: 'happy', mouth: 'smile', jx: 0, jaw: 0, nk: 2, hx: -8, hr: -6, hy: 4, earN: -10 }, 'out')
    .to(170, { nk: 36, hx: 26, hy: -14, hr: -20, x: 10, lean: 4, earN: -30, earF: -8, tail: 34 }, 'back')
    .to(130, { hx: 14, hr: -14, tail: -14 }, 'io').to(130, { hx: 30, hr: -23, tail: 34 }, 'io').to(130, { hx: 16, hr: -14, tail: -10 }, 'io').to(150, { hx: 28, hr: -21, tail: 30 }, 'io').hold(200)
    .to(240, { ...REST, eN: 'half', eF: 'half', mouth: 'smile' }).hold(120).to(140, REST),
  sniff: t => { t.to(150, { ...FACE, x: 6, nk: 22, hx: 2, hy: 6, hr: 12, jaw: 0, mouth: 'press', eN: 'half', eF: 'half', gx: .5, gy: .9, sq: 1, tail: 0, earN: 14, earF: 62 }); for (let i = 0; i < 2; i++) t.to(55, { hy: 12, hs: .96, mouth: 'neutral' }, 'out').to(75, { hy: 7, hs: 1.01, mouth: 'press' }, 'io'); return t; },
  freeze: t => t.to(50, { view: 'F', eN: 'wide', eF: 'wide', mouth: 'press', gx: 0, gy: 0, hr: 0, nk: 14, hy: 2, hx: -6, earN: 4, earF: 38, bN: 6, bF: 6 }, 'out').hold(230),
  yuck: t => { // the lip goes up, the tongue comes out, and the ears fly while the head shakes it off
    t.to(110, { ...FACE, view: 'R', mouth: 'curl', eN: 'squeeze', eF: 'squeeze', jaw: .55, tongue: 1, x: -12, nk: 0, hx: -8, hy: -8, hr: -24, sq: 1.05, earN: -30, earF: 34 }, 'whip').hold(330);
    for (const [v, x, r] of [['F', -6, 8], ['L', -16, 12], ['F', 0, -8], ['R', 10, -12], ['F', -4, 8]]) t.to(62, { view: v, hx: x, hr: r, hy: 0, earN: x < 0 ? 46 : -30, earF: x < 0 ? -30 : 46 }, 'lin'); return t;
  },
  turn: t => t.to(150, { ...FACE, x: -18, y: 4, view: 'L', mouth: 'press', eN: 'happy', eF: 'happy', nk: -10, hx: -4, hy: -8, hr: 16, jaw: 0, earN: 26, earF: 4 }, 'whip').hold(360)
    .to(60, { eN: 'half', eF: 'open', gx: .95, gy: .3, bN: 4 }, 'lin').hold(420), // one eye back, to see whether it worked
  shove: t => t.to(80, { hoof: 34, hoofx: -10 }, 'out').to(90, { hoof: 14, hoofx: 40 }, 'in').to(170, { hoof: 0, hoofx: 0 }),
  stare: t => t.to(110, { ...FACE, x: 0, view: 'F', eN: 'half', eF: 'half', mouth: 'neutral', nk: 6, hx: 0, hy: 0, hr: 0, hs: 1, earN: -6, earF: -6, gx: 0, gy: 0, jaw: 0 }, 'out').hold(620)
    .to(40, { eN: 'shut', eF: 'shut' }, 'lin').hold(130).to(30, { eN: 'half', eF: 'open', bF: 5 }, 'lin').hold(330),
  spit: t => { t.to(80, { mouth: 'curl', tongue: 1.15, jaw: .3, eN: 'squeeze', eF: 'squeeze', hy: 6, hr: 7 }, 'back'); for (let i = 0; i < 4; i++) t.to(45, { hr: i % 2 ? 7 : -5, jx: i % 2 ? 3 : -3 }, 'lin'); return t.to(120, { tongue: 0, jaw: 0, jx: 0, hr: 0, hy: 0, ...FACE }, 'back'); },
  tap: t => { t.to(90, { ...FACE, view: 'F', eN: 'half', eF: 'half', hr: 6, nk: 8 }); for (let i = 0; i < 3; i++) t.to(90, { hoof: 20 }, 'out').to(60, { hoof: 0 }, 'in'); return t.hold(300).to(240, REST); },
  cud: t => chew(t.to(60, { eN: 'half', eF: 'open', mouth: 'press' }, 'lin'), 4).to(140, { jx: 0, jaw: 0, hy: 0, ...FACE }, 'io'),
  droop: t => t.to(420, { ...FACE, view: 'F', eN: 'half', eF: 'half', brN: -14, brF: 14, nk: 18, hy: 22, hr: 9, sq: .94, earN: -44, earF: -50, mouth: 'press' }, 'io'),
  full: t => t.to(260, { ...FACE, x: 6, view: 'F', eN: 'happy', eF: 'happy', mouth: 'smile', nk: 10, hy: 52, hr: 5, sq: .9, earN: -30, earF: -24 }, 'back').hold(500)
    .to(110, { hy: 38, sq: 1.02, eN: 'wide', eF: 'wide', mouth: 'press', earN: 20, earF: 20 }, 'out').hold(160).to(90, { jaw: .8, hy: 28, eN: 'shut', eF: 'shut', earN: 44, earF: 44, hs: 1.05 }, 'whip').hold(280)
    .to(260, { hy: 54, jaw: 0, hs: 1, mouth: 'smile', eN: 'happy', eF: 'half', earN: -30, earF: -36, sq: .9 }).hold(1100)
};
const CR = { ...CHILD0 };
const KID = {
  rest: t => t.to(260, CR),
  windup: t => t.to(55, { lean: 7, hr: 6, y: 3, fx: 262, fy: 330, hF: 'open', rF: null, eN: 'wide', eF: 'wide', mouth: 'press', bN: 3, bF: 3, nx: 346, ny: 330, hN: 'flat', gx: -.5, gy: .8 }, 'out'),
  offer: t => t.to(200, { lean: -5, x: 0, hr: -4, y: 0, hx: 0, mouth: 'press', eN: 'open', eF: 'open', bN: 2, bF: 2, nx: 352, ny: 306, hN: 'open', gx: -.8, gy: .1 }),
  cheer: t => t.to(110, { lean: 4, y: 12, hr: 8, mouth: 'smile', eN: 'happy', eF: 'happy', nx: 338, ny: 300, hN: 'fist', fx: 258, fy: 320, hF: 'fist', rF: null }, 'out')
    .to(150, { y: -14, x: 0, lean: -5, hr: -10, mouth: 'beam', nx: 344, ny: 118, bendN: -.6, bN: 5, bF: 5, fx: 246, fy: 292 }, 'whip').to(120, { y: 4, ny: 132, nx: 336 }, 'in').to(120, { y: -8, ny: 112, nx: 348, hr: 4 }, 'out').to(140, { y: 0, ny: 126 }, 'in').hold(260)
    .to(260, { ...CR, mouth: 'smile', bendN: -1 }),
  hugged: t => t.to(180, { ...CR, mouth: 'oh', eN: 'wide', eF: 'wide', bN: 5, bF: 5, lean: 3, hN: 'open', nx: 344, ny: 300, fx: 250, fy: 320, hF: 'open' }, 'out').hold(60)
    .to(170, { lean: 6, x: -4, hr: 15, mouth: 'beam', eN: 'happy', eF: 'happy', fx: 214, fy: 214, hF: 'flat', rF: 200, nx: 326, ny: 316, hN: 'flat' }).to(130, { lean: 3, hr: 11, fx: 208, fy: 222 }, 'io').to(130, { lean: 7, hr: 16, fx: 218, fy: 212 }, 'io').to(130, { lean: 3, hr: 11, fx: 208, fy: 222 }, 'io').to(150, { lean: 7, hr: 15 }, 'io').hold(200)
    .to(260, { ...CR, mouth: 'smile' }),
  // shoulders up, chin in, one eye screwed shut; then the face falls
  recoil: t => t.to(90, { lean: 7, x: -2, hr: 13, y: -7, hy: 5, mouth: 'wince', eN: 'squeeze', eF: 'half', bN: -3, bF: 3, brN: -12, brF: 14, nx: 318, ny: 296, hN: 'open', rN: -150, fx: 262, fy: 300, hF: 'open', rF: null, gx: -.8, gy: -.1 }, 'whip').hold(260)
    .to(90, { lean: 5, hr: 9, mouth: 'glum', eN: 'wide', eF: 'wide', bN: 5, bF: 6, brN: 16, brF: -16 }, 'out').hold(240),
  // stared at: cheek blown out, fist on hip, a sideways look
  stuck: t => t.to(110, { lean: 3, x: 0, hr: 9, y: -3, hy: 3, mouth: 'puff', eN: 'half', eF: 'open', bN: -1, bF: 7, brN: -6, brF: 0, nx: 312, ny: 332, hN: 'fist', rN: null, gx: -1, gy: -.1 }, 'whip').hold(420),
  shrug: t => t.to(160, { lean: 2, x: 2, hr: -13, y: -5, hy: 3, mouth: 'press', eN: 'open', eF: 'open', bN: 7, bF: 2, brN: -8, nx: 352, ny: 286, hN: 'up', rN: -20, fx: 232, fy: 318, hF: 'up', rF: 200, gx: 0, gy: 0 }).hold(520).to(240, { ...CR, rN: null }),
  giggle: t => t.to(110, { lean: -3, hr: 8, y: 5, mouth: 'smile', eN: 'happy', eF: 'happy', nx: 279, ny: 232, hN: 'flat', rN: 190, bendN: 1, bN: 2, bF: 2 }).to(90, { y: 1 }, 'io').to(90, { y: 6 }, 'io').to(90, { y: 1 }, 'io').to(90, { y: 6 }, 'io').to(90, { y: 1 }, 'io').hold(260).to(240, { ...CR, rN: null }),
  // holding a food up by its plate, eyes on the player: "this one"
  show: (t, x) => t.to(140, { ...CR, mouth: 'smile', eN: 'wide', eF: 'wide', bN: 4, bF: 4, hr: x < 180 ? 9 : 4, gx: x < 180 ? -1 : .1, gy: 1, fx: x < 180 ? 214 : 252, fy: 352, hF: 'open', rF: 110 }),
  hands: t => t.to(200, { ...CR, hr: 5, mouth: 'smile', gx: -.7, gy: 0 })
};

// Everybody who can be at the window. The game knows nothing about goats or hens: it plays the names below on whoever is there.
// To add an animal: paint its parts (cels), list its layers, and give every act here a pose. Nothing else changes.
//   id       the kit id of its name, or null when the kit has no recording of it (then it is never asked for by name)
//   pose, feet   the resting pose, and a second small track for whatever pushes plates, so a foot can move while the head acts
//   loose    [stiffness, damping, drive] of each hanging part, and what drives it (push)
//   at       where a plate is held for it to eat from
//   face     how large its head is in the small round portrait at the end (1 when left out); peep: how far its head goes up when it stirs behind
//            closed shutters; first: the head's place there before the first touch
//   draw     layers from back to front: back (inside the window), mid, neck, feet, head
//   act      ask perk gather chomp(bite) chew joy sniff freeze look fidget peek pop duck, and no: two ways to refuse, each calling push()
'use strict';
const hops = (t, n, up, o = {}) => { for (let i = 0; i < n; i++) t.to(85, { y: -up, ...o }, 'out').to(80, { y: 3 }, 'in'); return t.to(70, { y: 0 }, 'out'); };
const G_FACE = { ...FACE, jx: 0, jaw: 0 };
const GUESTS = {
  goat: {
    id: null, pose: { ...GOAT0, slide: 0, drop: 0 }, feet: { hoof: 0, hoofx: 0 }, at: [188, 322], loose: { ear: [420, 17, .5], beard: [230, 11, .75], bell: [300, 7, 1.1], tail: [300, 14, .3] },
    cels() { goatCels(); goatWindowCels(); },
    push(p) { const h = goatHeadPos(p); return { ear: h[0] + p.hr * 1.5 + h[1] * .7, beard: h[0] + p.hr, bell: p.nk * 2 + p.x + p.slide * .2 + p.y * .6, tail: p.x + p.y * 2 }; },
    head: p => { const h = goatHeadPos(p); return [h[0], h[1] + 10]; },
    draw: {
      back(p, L, F, b) { drawGoatWindowBody(p, L, b); }, mid(p, L, F, b) { drawGoatChest(p, b); drawGoatWindowLeg(p, 0); }, neck(p, L, F, b) { drawGoatNeck(p, L, b); goatRope(p); },
      feet(p, L, F) { drawGoatWindowLeg({ ...p, hoof: p.hoof + F.hoof, hoofx: p.hoofx + F.hoofx }, 1); }, head(p, L, F, b) { drawGoatHead(p, L, b * 2); }
    },
    act: {
      rest: t => t.to(260, REST), ask: ACT.ask, perk: ACT.perk, gather: ACT.gather, chomp: ACT.chomp, look: (t, a, b, i) => { const v = Math.abs(a) < .3 ? 'F' : a < 0 ? 'L' : 'R'; return t.to(90, { eN: 'shut', eF: 'shut' }, 'lin').to(170, { view: v, eN: 'open', eF: 'open', gx: a, gy: b, nk: 12 + a * 9, hy: 9, hr: v === 'L' ? -5 : 5, earN: 18, earF: -2, mouth: i % 2 ? 'press' : 'neutral' }).hold(620).to(220, REST); },
      chew: (t, n = 3) => chew(t.to(30, { mouth: 'press', eN: 'half', eF: 'open', gx: .2, gy: -.2 }), n),
      joy: t => t.to(90, { ...G_FACE, eN: 'happy', eF: 'happy', mouth: 'smile', y: 10, sq: .9, nk: 18, hy: 8, hr: 8, earN: -14, earF: -10 }, 'out').to(140, { view: 'F', y: -26, sq: 1.1, nk: -6, hy: -10, hr: -14, jaw: .6, earN: 48, earF: 26, tail: 40, hoof: 34, hoofx: -4 }, 'out').to(100, { y: 6, sq: .92, hoof: 0, hr: 6, hy: 8, earN: -6, earF: 40, tail: -20 }, 'in').to(120, { y: 0, sq: 1, hr: 4, jaw: .12, tail: 16, earN: 12, earF: 16 }).hold(160).to(90, { view: 'R', mouth: 'neutral', eN: 'half', eF: 'half', jaw: .1, tongue: -1, hr: -4 }, 'out').hold(130).to(60, { tongue: 0 }, 'lin').to(200, REST),
      sniff: t => t.to(120, { ...FACE, x: 6, nk: 22, hx: 2, hy: 6, hr: 12, jaw: 0, mouth: 'press', eN: 'half', eF: 'half', gx: .5, gy: .9, sq: 1, tail: 0, earN: 14, earF: 62 }).to(50, { hy: 12, hs: .96, mouth: 'neutral' }, 'out').to(70, { hy: 7, hs: 1.01, mouth: 'press' }, 'io'),
      freeze: t => t.to(50, { view: 'F', eN: 'wide', eF: 'wide', mouth: 'press', gx: 0, gy: 0, hr: 0, nk: 14, hy: 2, hx: -6, earN: 4, earF: 38, bN: 6, bF: 6 }, 'out').hold(150),
      no: [
        (t, F, push) => { t.to(110, { ...FACE, view: 'R', mouth: 'curl', eN: 'squeeze', eF: 'squeeze', jaw: .55, tongue: 1, x: -12, nk: 0, hx: -8, hy: -8, hr: -24, sq: 1.05, earN: -30, earF: 34 }, 'whip').hold(190).do(() => { ACT.shove(F.cut()); push(130); }); for (const [v, x, r] of [['F', -6, 8], ['L', -16, 12], ['F', 0, -8], ['R', 10, -12]]) t.to(62, { view: v, hx: x, hr: r, hy: 0, earN: x < 0 ? 46 : -30, earF: x < 0 ? -30 : 46 }, 'lin'); return ACT.turn(t).to(240, REST); },
        (t, F, push) => { t.to(100, { ...FACE, x: 0, view: 'F', eN: 'half', eF: 'half', nk: 6, hx: 0, hy: 0, hr: 0, hs: 1, earN: -6, earF: -6, gx: 0, gy: 0, jaw: 0 }, 'out').hold(210).to(40, { eN: 'shut', eF: 'shut' }, 'lin').hold(70).do(() => { ACT.shove(F.cut()); push(110); }); return ACT.spit(t).to(200, REST); }
      ],
      fidget: [ACT.tap, ACT.cud], full: ACT.full
    }
  },
  hen: {
    id: 'adiye_chicken', pose: HEN0, feet: { kick: 0, kickx: 0 }, at: [204, 300], peep: -28, first: { hy: -6, hx: 0 }, loose: { comb: [520, 13, .5], wattle: [300, 10, .8], tail: [300, 14, .4] }, cels: henCels,
    push(p) { const h = henHead(p); return { comb: h[0] + h[1] * .5 + p.hr, wattle: h[0] + p.hr * 1.4, tail: p.x + p.y * 1.4 + p.lean * 2 }; }, head: henHead,
    draw: { back(p, L) { henTail(p, L); }, mid() {}, neck(p, L, F) { henLegs(p, F); henBody(p, L); }, feet() {}, head(p, L) { henHeadDraw(p, L); } },
    act: (() => {
      const R0 = { ...HEN0 }; delete R0.slide; delete R0.drop; const snap = (t, to, h = 90) => t.to(55, to, 'out').hold(h);
      const flap = (t, n, o = {}) => { for (let i = 0; i < n; i++) t.to(55, { wing: 46, ...o }, 'out').to(55, { wing: 4 }, 'in'); return t; };
      return {
        rest: t => t.to(200, R0),
        ask(t, say, ms = 500) { t.to(100, { ...R0, lean: 6, hy: 10, hx: -4, sq: .97, eye: 'half' }, 'out').to(120, { lean: -7, hx: 0, hy: -18, hr: -10, eye: 'wide', brow: 4, jaw: .9, wing: 14, tail: -10, sq: 1.03 }, 'whip').do(() => say && say()); for (let i = 0, n = Math.max(2, Math.round(ms / 140)); i < n; i++) t.to(70, { jaw: .3, hr: -7 }, 'io').to(70, { jaw: i % 2 ? .85 : 1, hr: -11 }, 'io'); return t.to(90, { ...R0, hr: 6 }, 'out').hold(200).to(60, { hr: 0 }, 'out'); },
        perk: t => t.to(70, { ...R0, hy: -12, hr: -6, eye: 'wide', brow: 4, tail: -12 }, 'back'), gather: t => t.to(150, { lean: -8, hy: -14, hx: -6, jaw: .4, wing: 22 }, 'out'),
        chomp(t, bite) { return t.to(75, { lean: 24, hx: -8, hy: 122, hr: 48, jaw: .8, wing: 0, tail: 18, eye: 'open' }, 'in').do(bite).to(45, { jaw: 0, eye: 'shut', hy: 128 }, 'lin').to(100, { lean: 12, hx: 2, hy: 66, hr: 20, eye: 'open', jaw: .3 }, 'out'); },
        chew(t, n = 3) { for (let i = 0; i < n; i++) t.to(80, { lean: 20, hy: 112, hx: -4, hr: 44, jaw: .5 }, 'in').to(80, { lean: 10, hy: 60, hx: 4, hr: 14, jaw: .1, eye: i % 2 ? 'half' : 'open' }, 'out'); return t; },
        joy(t) { t.to(80, { ...R0, sq: .9, y: 5, hy: 10, eye: 'happy', wing: 10 }, 'out').to(120, { y: -30, sq: 1.08, hy: -14, hr: -12, wing: 62, tail: -26, jaw: .7 }, 'out').to(60, { wing: 12 }, 'in').to(60, { wing: 58 }, 'out').to(110, { y: 4, sq: .93, wing: 4, jaw: 0 }, 'in').to(110, { y: 0, sq: 1, tail: 10, eye: 'happy' }).hold(220); return snap(t, { eye: 'open', hr: 12, hx: 4 }).to(120, R0); },
        sniff: t => t.to(60, { ...R0, lean: 12, hy: 66, hx: 14, hr: 24, eye: 'open', gx: .3, gy: .6 }, 'out').hold(80).to(40, { hr: 42, hx: 8 }, 'out').hold(70), // one eye on it
        freeze: t => t.to(50, { view: 'L', hr: -16, hx: 6, eye: 'wide', brow: 5 }, 'out').hold(150), // then the other
        no: [
          (t, F, push) => snap(t.to(90, { ...R0, flip: 1, view: 'L', hx: 0, hy: 4, eye: 'half', tail: 26, brow: -2 }, 'out').hold(90).do(() => push(150)).to(70, { tail: -30 }, 'out').to(70, { tail: 24 }, 'io').to(90, { tail: 0 }), { view: 'R', hr: 6, eye: 'half' }, 520).to(80, { ...R0, flip: 0 }), // turns her back, tail over the plate, then looks round to be sure you saw
          (t, F, push) => { t.to(90, { ...R0, lean: -6, hy: -10, hr: -8, view: 'L', eye: 'half', brow: -2 }, 'out').do(() => { F.cut(); for (let i = 0; i < 3; i++) F.to(70, { kick: 22, kickx: -12 }, 'out').to(70, { kick: 6, kickx: 36 }, 'in'); F.to(90, { kick: 0, kickx: 0 }); }).hold(150).do(() => push(160)); return snap(flap(t, 2), { view: 'R', hr: 10, eye: 'open' }, 260).to(80, R0); } // scratches it away, as hens do
        ],
        look: (t, a, b) => snap(snap(t, { ...R0, view: a < 0 ? 'L' : 'R', gx: Math.abs(a), gy: b, hy: 26, hx: a * 14, hr: a < 0 ? -22 : 22, lean: 6 }, 420), { hr: a < 0 ? -6 : 34 }, 260).to(70, R0),
        fidget: [t => { for (const [v, r] of [['L', -8], ['R', 10], ['R', -6]]) snap(t, { view: v, hr: r, hx: r * .6 }, 170); return t.to(60, R0); }, t => flap(t.to(60, { hy: -6 }), 2).to(100, R0)],
        peek: t => t.to(120, { ...R0, y: 0, hy: -6 }), pop: t => flap(t.to(70, { ...R0, sq: .92, y: 6, hy: 12 }, 'out').to(120, { y: -22, sq: 1.06, hy: -8, hr: -8, eye: 'wide', jaw: .5, tail: -20, wing: 50 }, 'out'), 1).to(90, { y: 3, sq: .96, jaw: 0 }, 'in').to(90, R0), duck: t => t.to(150, { ...R0, hy: 34, sq: .92, eye: 'shut' }, 'in')
      };
    })()
  },
  dog: {
    id: 'aja_dog', pose: DOG0, feet: { paw: 0, pawx: 0 }, at: [188, 322], face: .84, peep: -38, first: { hy: -20, hx: 0 }, loose: { ear: [360, 13, .5], tail: [300, 14, .4] }, cels: dogCels,
    push(p) { const h = dogHead(p); return { ear: h[0] + h[1] * .6 + p.hr * 1.4, tail: p.x + p.y }; }, head: dogHead,
    draw: { back(p, L) { dogBack(p, L); }, mid(p) { dogBib(p); }, neck() {}, feet(p, L, F) { dogPaws(p, F); }, head(p, L) { dogHeadDraw(p, L); } },
    act: (() => {
      const R0 = { ...DOG0 }; delete R0.slide; delete R0.drop;
      const wag = (t, n, o = {}) => { for (let i = 0; i < n; i++) t.to(75, { tail: 26, ...o }, 'io').to(75, { tail: -16 }, 'io'); return t; };
      const ease = (F) => F.cut().to(130, { paw: 16, pawx: -8 }, 'out').to(170, { paw: 2, pawx: 24 }, 'io').to(150, { paw: 0, pawx: 0 }); // one paw, easing it away
      return {
        rest: t => t.to(220, R0),
        ask(t, say, ms = 500) { t.to(100, { ...R0, hy: 12, sq: .97, eye: 'shut', mouth: 'shut', eL: -10 }, 'out').to(120, { hy: -16, hr: -7, sq: 1.02, eye: 'wide', brow: 6, jaw: .8, eL: 8, eR: -12, tail: 20 }, 'whip').do(() => say && say()); for (let i = 0, n = Math.max(2, Math.round(ms / 150)); i < n; i++) t.to(75, { jaw: .3, hr: -4, tail: -14 }, 'io').to(75, { jaw: i % 2 ? .8 : .95, hr: -8, tail: 24 }, 'io'); return t.to(130, { ...R0, hr: 9 }, 'out').hold(180).to(140, R0); },
        perk: t => t.to(70, { ...R0, hy: -10, eye: 'wide', brow: 6, eL: 8, eR: -14, mouth: 'shut' }, 'back'), gather: t => t.to(150, { hy: -16, hx: -8, hr: -10, jaw: .45, tail: 22 }, 'out'),
        chomp(t, bite) { return t.to(95, { hx: 48, hy: 54, hr: 10, jaw: 1, eye: 'open', eR: -18, eL: -12 }, 'in').do(bite).to(40, { jaw: 0, mouth: 'shut', hy: 60, eye: 'shut' }, 'lin').to(100, { hx: 34, hy: 34, hr: 4, eye: 'half', eR: 0, eL: 0 }, 'out'); },
        chew(t, n = 3) { for (let i = 0; i < n; i++) t.to(80, { jaw: .3, hy: 36, hr: 1, eye: 'happy', tail: 24 }, 'io').to(80, { jaw: 0, mouth: 'shut', hy: 31, hr: 7, tail: -14 }, 'io'); return t; },
        joy(t) { t.to(80, { ...R0, sq: .93, y: 6, hy: 10, eye: 'happy', mouth: 'smile' }, 'out').to(120, { y: -16, sq: 1.05, hy: -14, hr: -10, jaw: .7, eL: 10, eR: -34, tail: 30 }, 'out').to(100, { y: 3, sq: .96, jaw: 0, hr: 8, eR: 14, tail: -20 }, 'in').to(90, { y: 0, sq: 1 }); return wag(t, 3).to(180, R0); }, // all of him goes with the tail
        sniff: t => t.to(110, { ...R0, hx: 38, hy: 42, hr: 12, mouth: 'shut', eye: 'half', gx: .5, gy: .8, eL: -6 }, 'out').to(55, { hy: 47 }, 'out').to(55, { hy: 43 }, 'io'),
        freeze: t => t.to(50, { hy: 26, hx: 20, hr: 0, eye: 'wide', brow: 6, gx: 0, gy: 0, mouth: 'shut' }, 'out').hold(150),
        no: [
          (t, F, push) => t.to(130, { ...R0, up: 0, hx: -28, hy: -14, hr: -13, eye: 'half', gx: -.9, gy: .1, mouth: 'smirk', eL: 10, eR: -10, tail: 12 }, 'out').do(() => { ease(F); }).hold(120).do(() => push(170)).hold(360).to(60, { gx: .9, gy: .7 }, 'lin').hold(200).to(60, { gx: -.9, gy: .1 }, 'lin').hold(160).set({ up: 1 }).to(220, R0), // ears flat, eyes anywhere but the plate, and one look to see that it has gone
          (t, F, push) => { t.to(90, { ...R0, hx: 0, hy: -4, eye: 'shut', mouth: 'smirk', up: 0 }, 'out').do(() => { ease(F); push(170); }); for (const s of [1, -1, 1, -1]) t.to(70, { hr: 16 * s, hx: 8 * s, eL: 30 * s, eR: 30 * s }, 'io'); return t.to(90, { hr: 0, hx: 0, eL: 0, eR: 0, eye: 'half', gx: -.6 }, 'out').hold(220).set({ up: 1 }).to(200, R0); } // shakes it off, ears and all
        ],
        look: (t, a, b) => t.to(150, { ...R0, eye: 'open', mouth: 'shut', gx: a, gy: b, hx: a * 20, hy: 14, hr: a * 10, eL: 6 }, 'out').hold(560).to(200, R0),
        fidget: [t => wag(t.to(90, { mouth: 'smile', eye: 'open' }), 3).to(100, R0), t => t.to(140, { ...R0, hr: 20, eye: 'wide', mouth: 'shut', eR: -8 }, 'out').hold(420).to(200, R0)], // the head on one side
        peek: t => t.to(130, { ...R0, hy: -20, hr: 0 }), pop: t => wag(t.to(70, { ...R0, hy: 20, sq: .95, eye: 'shut' }, 'out').to(130, { y: -10, hy: -16, sq: 1.04, hr: -6, jaw: .6, eye: 'wide', brow: 6, eR: -26 }, 'back').to(90, { y: 0, sq: 1, jaw: 0, eR: 0 }, 'in'), 2).to(100, R0), duck: t => t.to(150, { ...R0, hy: 40, sq: .94, eye: 'shut', mouth: 'shut', eL: -14 }, 'in')
      };
    })()
  },
  tortoise: {
    id: 'ijapa_tortoise', pose: TORT0, feet: { claw: 0, clawx: 0 }, at: [196, 318], peep: -72, first: { hy: -52, hx: -26 }, loose: {}, cels: tortoiseCels, push: () => ({}), head: p => (p.shut ? [118, 300] : tortHead(p)),
    draw: { back(p, L, F) { tortBack(p); }, mid() {}, neck(p) { tortNeck(p); }, feet(p, L, F) { tortClaws(p, F); }, head(p, L) { tortHeadDraw(p, L); } },
    act: (() => {
      const R0 = { ...TORT0 }; delete R0.slide; delete R0.drop; const IN = { hx: -30, hy: 106, hs: .62, hr: 0, jaw: 0, eye: 'shut' };
      return {
        rest: t => t.to(320, R0, 'io'),
        ask(t, say, ms = 500) { t.to(120, { ...R0, hy: 14, hx: -6, eye: 'shut', sq: .97 }, 'io').to(170, { hy: -30, hx: 6, hr: -16, eye: 'open', brow: 5, jaw: .9, sq: 1.02, clawF: 6 }, 'back').do(() => say && say()); for (let i = 0, n = Math.max(2, Math.round(ms / 180)); i < n; i++) t.to(90, { jaw: .3, hr: -11 }, 'io').to(90, { jaw: .95, hr: -16 }, 'io'); return t.to(260, R0, 'io'); },
        perk: t => t.to(70, { ...R0, eye: 'wide', brow: 6, hy: -8 }, 'out'), gather: t => t.to(150, { hy: -22, hx: -10, hr: -14, jaw: .35 }, 'io'),
        chomp(t, bite) { return t.to(110, { hy: 88, hx: 0, hr: 34, jaw: 1, eye: 'open' }, 'in').to(35, { jaw: 0, hy: 96 }, 'lin').do(bite).to(110, { hy: 60, hx: -4, hr: 14, eye: 'half' }, 'out'); }, // the one quick thing it does
        chew(t, n = 3) { for (let i = 0; i < n; i++) t.to(80, { jaw: .35, hx: -4, hr: 10, eye: 'happy' }, 'io').to(80, { jaw: .04, hx: 2, hr: 14 }, 'io'); return t; },
        joy(t) { t.to(120, { ...R0, eye: 'happy', hy: -14, clawF: 0 }, 'io'); for (const s of [1, -1, 1, -1]) t.to(105, { hx: 16 * s, hr: 13 * s, clawF: s > 0 ? 12 : 0, sq: s > 0 ? 1.03 : .98, jaw: .25 }, 'io'); return t.to(200, { hx: 0, hr: -5, clawF: 0, sq: 1, jaw: 0 }, 'io').hold(200).to(300, R0, 'io'); }, // a dance, all of it in the neck
        sniff: t => t.to(120, { ...R0, hy: 56, hx: 8, hr: 24, gx: .6, gy: .8 }, 'io').to(60, { hx: 13 }, 'out').to(60, { hx: 8 }, 'io'), freeze: t => t.to(60, { eye: 'wide', brow: 6, hr: 6, hy: 44 }, 'out').hold(150),
        no: [
          (t, F, push) => t.to(130, IN, 'in').set({ shut: 1, eyes: 'a', sq: .94 }).to(90, { sq: 1 }).do(() => { F.cut().to(110, { claw: 14, clawx: 0 }, 'out').to(170, { claw: 4, clawx: 30 }, 'io').to(150, { claw: 0, clawx: 0 }); }).hold(120).do(() => push(170)).hold(240).set({ eyes: 'b' }).hold(260).set({ eyes: 's' }).hold(90).set({ eyes: 'b' }).hold(200).set({ shut: 0, ...IN }).to(300, R0, 'back'), // goes in; two eyes stay behind to watch the plate leave
          (t, F, push) => t.to(230, { ...R0, view: 'L', eye: 'shut', hx: -22, hy: -4, hr: 8, brow: 3 }, 'io').do(() => { F.cut().to(130, { claw: 16, clawx: -8 }, 'out').to(170, { claw: 4, clawx: 34 }, 'io').to(150, { claw: 0, clawx: 0 }); }).hold(120).do(() => push(170)).hold(200).to(60, { eye: 'half' }, 'lin').hold(300).to(280, R0, 'io') // turns away with its eyes shut, and does not hurry
        ],
        look: (t, a, b) => t.to(90, { eye: 'shut' }, 'lin').to(330, { ...R0, eye: 'half', view: a < 0 ? 'L' : 'R', gx: Math.abs(a), gy: b, hy: 26, hx: a * 26, hr: 10 }, 'io').hold(480).to(330, R0, 'io'),
        fidget: [t => t.to(120, { eye: 'shut' }, 'lin').hold(320).to(140, { eye: 'half' }, 'lin'), t => t.to(240, { hx: 10, hr: 6 }, 'io').to(300, { hx: -8, hr: -9 }, 'io').to(240, R0, 'io')],
        peek: t => t.to(200, { ...R0, hy: -52, hx: -26, hr: -4 }, 'io'), pop: t => t.to(60, { ...R0, hy: 30, sq: .95, eye: 'wide' }, 'out').to(170, { hy: -18, hr: -10, sq: 1.03, jaw: .4, brow: 5 }, 'back').to(200, R0, 'io'), duck: t => t.to(180, { ...R0, ...IN, hy: 80 }, 'in')
      };
    })()
  }
};
function goatRope(p) { const x = NECK[0] + p.x - 20, y = NECK[1] + p.y - 6, ex = WIN.x0 + 2 - p.slide; for (const [c, w] of [['#1b1210', 5.4], [lt(T.blue, .12), 3.2]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 38, y + 40, ex, y + 22); g.stroke(); } }

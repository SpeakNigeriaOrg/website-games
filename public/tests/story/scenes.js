// The fifteen pictures, in the order of story.json. Each says where it is, who is there (make), what they do while the line is said (act; times
// are ms from the moment the voice starts, set against the words' timings) and the order things are painted in (draw).
// speaker: who in the picture is saying the line, so that their mouth moves; no speaker: the storyteller's voice.
// turn: the picture waits for the child (app.js asks). In the film (s.auto) the same thing happens by itself, on its word.
import { S, calm, draw1, near, put1, shade } from './stage.js';
import { fx } from './sound.js';
import { G, hop, nod, shakes, HAPPY, PLAIN, GLUM, DOWN, elderAt, steam, deal, goHome, bed, inBed, dogMat, shuffleItems } from './acting.js';

export const SCENES = [
  { place: 'lane', // the child is playing
    make(s) { s.dg = s.dog(98, 356, .48, { st: 'sit' }); s.kid = s.person('kid', 226, 330, .56, { ...PLAIN, mouth: 'smile', gy: -.8, gx: -.6, hr: 8, hF: 'up', hN: 'up' }); s.ball = s.thing('ball', 170, 190); const [a, b] = s.reach(s.kid, 164, 210), [c, d] = s.reach(s.kid, 184, 212); Object.assign(s.kid.t.p, { fx: a, fy: b, nx: c, ny: d }); },
    act(s) {
      const k = s.kid.t, p = { ...k.p }, throwUp = (at, h, big) => { s.at(at, () => { k.to(90, { up: -9, fy: p.fy + 24, ny: p.ny + 24 }, 'out').to(110, { up: big ? 24 : 8, fy: p.fy - 62, ny: p.ny - 62, hr: 12, ...HAPPY }, 'whip').to(220, { up: 0 }, 'in').to(240, { fy: p.fy, ny: p.ny }, 'io'); s.ball.t.to(90, { y: 208 }, 'out').to(330, { y: h, r: s.ball.t.p.r + 120 }, 'out').to(330, { y: 196, r: s.ball.t.p.r + 260 }, 'in').do(() => fx.pat()); fx.pat(); }); };
      throwUp(60, 92); throwUp(980, 30, 1); s.at(1250, () => { s.dg.t.set({ st: 'stand' }); hop(s.dg, 1, 60, 200); s.dg.t.set({ st: 'sit' }); }); s.at(1900, () => k.to(160, { mouth: 'smile', eN: 'open', eF: 'open', hr: 8 }));
    },
    draw(s) { shade(226, 332, 40); shade(98, 358, 40); draw1(s.dg); draw1(s.kid); put1(s.ball); } },

  { place: 'lane', cam: { cx: 190, cy: 190, z: 1 }, // the elder sat under the tree
    make(s) { s.eld = elderAt(s, { hold: 'fan', holdR: 20, fx: -62, fy: 84, hF: 'grip', rF: -60, mouth: 'calm', eN: 'half', eF: 'half', gx: .1, gy: .4 }); s.kid = s.person('kid', 300, 288, .36, { ...PLAIN, mouth: 'smile', run: 0 }); s.dg = s.dog(352, 292, .3); },
    act(s) { s.cam.set({ cx: 190, cy: 190, z: 1 }).hold(200).to(1300, { cx: 128, cy: 186, z: 1.32 }, 'io'); s.eld.t.to(200, { eN: 'open', eF: 'open', gx: -.5 }).hold(900).to(200, { mouth: 'smile', hr: 8 }).hold(500).to(200, { eN: 'happy', eF: 'happy' }).hold(900).to(200, { eN: 'half', eF: 'half', hr: 4 }); s.kid.t.to(40, { run: 1 }).to(2600, { x: 214, ph: 26 }, 'lin').to(120, { run: 0 }); s.dg.t.set({ run: 1 }).to(2700, { x: 258, ph: 30 }, 'lin').set({ run: 0 }); },
    lively: () => !calm,
    draw(s, t) { shade(s.kid.t.p.x, 289, 24, '#7a5238'); draw1(s.dg); draw1(s.kid); shade(80, 336, 78); const p = s.eld.t.p, w = calm ? 0 : Math.sin(s.clock / 260); p.holdR = 14 + w * 20; p.fy = 84 + w * 5; draw1(s.eld); } },

  { place: 'lane', // the child is fast at running
    make(s) { s.eld = elderAt(s, { gx: -.9, mouth: 'smile' }); s.kid = s.person('kid', 460, G, .5, { ...PLAIN, mouth: 'smile', run: 1, lean: -9, gx: -.9 }); s.dg = s.dog(560, 356, .46, { run: 1, tongue: 1 }); s.wh = s.thing('whoosh', 560, 250, { a: 0 }); if (calm) this.rest(s); },
    rest(s) { Object.assign(s.kid.t.p, { x: 200 }); Object.assign(s.dg.t.p, { x: 300 }); },
    act(s) {
      const k = s.kid.t, d = s.dg.t; k.set({ x: 440, ph: 0, run: 1, up: 0, lean: -10, ...PLAIN, mouth: 'smile', hF: 'flat', hN: 'flat' }).to(820, { x: -90, ph: 17 }, 'lin').set({ x: 450, ph: 0 }).hold(420).to(620, { x: 214, ph: 11 }, 'lin').to(180, { run: 0, lean: 5, x: 206 }, 'out').to(160, { lean: 0, ...HAPPY, fx: -66, fy: 44, nx: 66, ny: 44, hF: 'fist', hN: 'fist', bend: -1, bendN: 1 }).to(150, { up: 26 }, 'out').to(150, { up: 0 }, 'in');
      s.wh.t.set({ x: 540, a: 1 }).to(820, { x: 10 }, 'lin').set({ x: 560 }).hold(420).to(620, { x: 320 }, 'lin').set({ a: 0 }); d.set({ x: 560, ph: 0, run: 1 }).to(1300, { x: -110, ph: 24 }, 'lin').set({ x: 520 }).hold(420).to(1150, { x: 304, ph: 20 }, 'lin').to(100, { run: 0 }).to(130, { hy: -122, hr: 8 }); s.at(60, () => fx.steps(9)); s.at(1300, () => fx.steps(6));
      const e = s.eld.t, h = e.p.hr; e.hold(200).to(380, { gx: .9, hr: h - 6 }, 'io').hold(500).to(300, { gx: -.9, hr: h, eN: 'wide', eF: 'wide' }).hold(500).to(200, { eN: 'open', eF: 'open' });
    },
    draw(s) { shade(80, 336, 78); draw1(s.eld); if (s.kid.t.p.x < 400) shade(s.kid.t.p.x, G + 2, 36); if (s.dg.t.p.x < 450) shade(s.dg.t.p.x, 358, 44); put1(s.wh); draw1(s.dg); draw1(s.kid); } },

  { place: 'lane', // the child fell on the road
    make(s) { s.eld = elderAt(s, { gx: -.6 }); s.kid = s.person('kid', 400, G, .5, { ...PLAIN, mouth: 'smile', run: 1, lean: -10 }); s.dg = s.dog(560, 332, .42, { run: 1 }); s.puff = s.thing('puff', 200, 340, { a: 0, s: .4 }); s.s1 = s.thing('shoes', 330, 352, { a: 0, s: .42 }); s.ball = s.thing('ball', 372, 200, { a: 0, s: .9 }); },
    act(s) {
      const k = s.kid.t, sit = { x: 246, y: 337, rot: 0, lean: 6, ...DOWN, run: 0, fx: -30, fy: 116, nx: 62, ny: 128, hF: 'flat', hN: 'flat', hr: 10, ...GLUM, gx: -.2, gy: .9, dust: 1 };
      k.set({ x: 420, y: G - 92, ph: 0, run: 1, rot: 0, lap: 0, lean: -10, feet: 1, dust: 0, ...PLAIN, mouth: 'smile', lx: -18, ly: 292, rx: 19, ry: 292, up: 0 }).to(560, { x: 262, ph: 9 }, 'lin').set({ mouth: 'oh', eN: 'wide', eF: 'wide', hF: 'open', hN: 'open' }).to(70, { run: 0, fx: -84, fy: -20, nx: -40, ny: -40, bendN: 1 }, 'lin').to(230, { rot: -82, x: 234, y: 336, lean: 0 }, 'in').do(() => { fx.thump(); s.puff.t.set({ x: 188, y: 346, a: 1, s: .4 }).to(420, { s: 1.5, x: 176 }, 'out').to(200, { s: 0 }, 'in'); s.s1.t.set({ a: 1, x: 262, y: 330 }).to(200, { x: 306, y: 286, r: -160 }, 'out').to(200, { x: 338, y: 362, r: -350 }, 'in'); }).set({ mouth: 'wince', eN: 'squeeze', eF: 'squeeze', feet: 0 }).to(90, { y: 330 }, 'out').to(90, { y: 337 }, 'in').hold(620).set({ bendN: -1 }).set(sit).to(260, sit, 'back');
      s.ball.t.set({ x: 392, y: 262, a: 1 }).to(560, { x: 232, y: 262 }, 'lin').to(300, { x: 160, y: 150, r: -200 }, 'out').to(320, { x: 60, y: 354, r: -420 }, 'in').to(700, { x: -60, r: -700 }, 'out'); s.dg.t.set({ x: 560, run: 1, ph: 0 }).to(1500, { x: 346, ph: 24 }, 'out').to(60, { run: 0 }).to(200, { hy: -120, ear: 14 }); s.dg.wag = .4;
      s.eld.t.hold(620).set({ eN: 'wide', eF: 'wide', mouth: 'oh', bN: 6, bF: 6 }).to(160, { lean: -8, hr: 0, gx: -.7, gy: .7 }).hold(900).to(200, { mouth: 'press' });
    },
    draw(s) { shade(80, 336, 78); draw1(s.eld); if (s.dg.t.p.x < 450) shade(s.dg.t.p.x, 334, 40); draw1(s.dg); if (!s.kid.t.p.rot) shade(s.kid.t.p.x - (s.kid.t.p.lap ? 26 : 0), G + 6, s.kid.t.p.lap ? 62 : 38); draw1(s.kid); put1(s.s1); put1(s.ball); put1(s.puff); } },

  { place: 'lane', cam: { cx: 176, cy: 224, z: 1.22 }, speaker: 'elder', // don't cry, everything will be fine
    make(s) { s.eld = elderAt(s, { lean: -9, gx: -.7, gy: .8, bN: 3, bF: 3 }); s.dg = s.dog(326, 354, .42, { st: 'sit', ear: 14 }); s.dg.wag = 0; s.kid = s.person('kid', 232, 0, .5, { y: 337, lean: 4, ...DOWN, ...GLUM, fx: -26, fy: 112, nx: 40, ny: 112, hF: 'fist', hN: 'flat', hr: 10, gx: -.4, gy: .9, dust: 1 }); s.tr = s.thing('tear', 213, 258, { a: 0 }); s.shoe = s.thing('shoes', 300, 366, { s: .42 }); },
    act(s) {
      const k = s.kid.t, e = s.eld.t, [a, b] = s.reach(s.eld, 214, 222); k.set({ ...GLUM, hr: 10, gx: -.4, gy: .9, up: 0 }); e.set({ fx: -86, fy: 150, hF: 'flat', lean: -9, mouth: 'calm', eN: 'open', eF: 'open' });
      for (const t of [100, 800]) s.at(t, () => s.tr.t.set({ x: t < 500 ? 213 : 237, y: 258, a: 1, s: .9 }).to(560, { y: 282 }, 'in').set({ a: 0 })); for (const t of [0, 460]) s.at(t, () => k.to(90, { up: 7 }, 'out').to(130, { up: 0 }, 'io'));
      e.hold(260).to(300, { fx: a, fy: b, hF: 'flat', rF: 24, lean: -15 }, 'io'); for (let i = 0; i < 3; i++) e.to(150, { fy: b - 12 }, 'io').to(150, { fy: b }, 'io'); s.at(1300, () => k.to(180, { hr: 4, gx: -.8, gy: -.5, eN: 'open', eF: 'open', brN: 5, brF: -5, mouth: 'calm' })); s.at(2100, () => { k.to(200, { mouth: 'smile', brN: 0, brF: 0, hr: 7 }); e.to(200, { mouth: 'smile' }); s.dg.wag = 1; s.dg.t.to(200, { ear: 0 }); });
    },
    draw(s) { shade(80, 336, 78); draw1(s.eld, 'back'); shade(326, 356, 34); draw1(s.dg); shade(206, G + 6, 62); draw1(s.kid); put1(s.tr); draw1(s.eld, 'arm'); put1(s.shoe); } },

  { place: 'lane', cam: { cx: 186, cy: 222, z: 1.16 }, speaker: 'elder', // get up; the ground is dirty
    make(s) { s.eld = elderAt(s, { lean: -8, gx: -.7, gy: .5, mouth: 'smile' }); s.dg = s.dog(334, 354, .42, { st: 'sit' }); s.kid = s.person('kid', 232, 0, .5, { y: 337, lean: 4, ...DOWN, ...PLAIN, mouth: 'smile', fx: -26, fy: 112, nx: 60, ny: 126, hr: 5, gx: -.8, gy: -.4, dust: 1 }); s.shoe = s.thing('shoes', 300, 368, { s: .42 }); },
    act(s) {
      const k = s.kid.t, e = s.eld.t, to = (x, y) => { const [fx, fy] = s.reach(s.eld, x, y); return { fx, fy }; }; k.set({ y: 337, lean: 4, ...DOWN, ...PLAIN, mouth: 'smile', fx: -26, fy: 112, nx: 60, ny: 126, hF: 'flat', hN: 'flat', hr: 5, gx: -.8, gy: -.4, rot: 0 }); e.set({ ...to(158, 230), hF: 'up', rF: null });
      e.to(180, { ...to(172, 236) }, 'io').to(260, { ...to(176, 176), lean: -6 }, 'back').hold(560).set({ hF: 'flat' }).to(260, { ...to(178, 262), lean: -14, rF: 62, gy: 1 }, 'back').to(130, to(178, 254), 'io').to(130, to(178, 264), 'io').to(130, to(178, 254), 'io').to(130, to(178, 264), 'io').hold(500).to(260, { fx: -86, fy: 150, rF: null, lean: -4, gy: .3 }, 'io');
      s.at(420, () => k.to(140, { lean: -14, fx: -60, fy: 120 }, 'io').set({ lap: 0, lx: -70, ly: 176, rx: -20, ry: 190 }).to(300, { y: G - 92, lx: -20, ly: 292, rx: 20, ry: 292, lean: 0, fx: -46, fy: 108, nx: 48, ny: 108 }, 'back')); s.at(1650, () => k.to(180, { hr: -2, gx: -.3, gy: 1, mouth: 'oh', eN: 'wide', eF: 'wide', bN: 5, bF: 5 }).to(200, { rx: 34, ry: 260, aN: 14 }, 'out').hold(300).to(160, { rx: 20, ry: 292, aN: 0 }).to(140, { lx: -36, ly: 262 }, 'out').hold(260).to(160, { lx: -20, ly: 292 }).to(160, { mouth: 'press', fx: -40, fy: 66, nx: 34, ny: 66, hF: 'up', hN: 'up', gy: .7, eN: 'open', eF: 'open' }));
    },
    draw(s) { shade(80, 336, 78); draw1(s.eld); shade(334, 356, 34); draw1(s.dg); shade(s.kid.t.p.x - (s.kid.t.p.lap ? 26 : 0), G + 5, s.kid.t.p.lap ? 62 : 36, '#4d3021'); draw1(s.kid); put1(s.shoe); } },

  { place: 'door', // the child hugged Mum on getting home
    make(s) { s.mum = s.person('mum', 122, 348, .5, { mouth: 'smile', gx: -.8, gy: .3, fx: -70, fy: 120, hF: 'open' }, -1); s.kid = s.person('kid', 460, 352, .5, { ...PLAIN, mouth: 'smile', run: 1, lean: -8, dust: 1 }); s.dg = s.dog(560, 362, .44, { run: 1 }); s.puff = s.thing('puff', 172, 250, { a: 0 }); if (calm) s.dg.t.p.x = 310; },
    act(s) {
      const k = s.kid.t, m = s.mum.t, to = (x, y) => { const [a, b] = s.reach(s.mum, x, y); return { fx: a, fy: b }; }; k.set({ x: 440, y: 260, ph: 0, run: 1, rot: 0, lean: -8, ...PLAIN, mouth: 'smile', hr: 4 }); m.set({ ...to(196, 190), hF: 'open', lean: 0, mouth: 'smile', eN: 'open', eF: 'open', rF: null, hr: 4, x: 122 });
      k.to(520, { x: 206, ph: 9 }, 'lin').set({ ...HAPPY, mouth: 'smile' }).to(150, { run: 0, x: 178, lean: -8, fx: -104, fy: 66, nx: -44, ny: 74, bendN: 1, hF: 'flat', hN: 'flat', hr: -8 }, 'out').hold(300).to(200, { hr: -12 }).to(260, { hr: -6 }).to(260, { hr: -12 }); m.hold(470).to(110, { x: 116, lean: 3 }, 'out').set({ hF: 'flat', ...HAPPY, mouth: 'smile' }).to(220, { ...to(206, 214), lean: -7, hr: -6, x: 120 }, 'back').hold(200); for (let i = 0; i < 3; i++) m.to(140, to(206, 206), 'io').to(140, to(206, 216), 'io');
      s.at(620, () => { fx.soft(); s.puff.t.set({ a: 1, s: .4, x: 176, y: 250 }).to(420, { s: 1.2, y: 232 }, 'out').to(180, { s: 0 }, 'in'); }); s.dg.t.set({ x: 560, run: 1, ph: 0 }).hold(420).to(1000, { x: 292, ph: 18 }, 'out').to(80, { run: 0 }).set({ st: 'sit' });
    },
    draw(s) { shade(122, 350, 46); draw1(s.mum, 'back'); if (s.dg.t.p.x < 450) shade(s.dg.t.p.x, 364, 40); draw1(s.dg); shade(s.kid.t.p.x, 354, 36); draw1(s.kid); draw1(s.mum, 'arm'); put1(s.puff); } },

  { place: 'wash', speaker: 'mum', // the cloth is dirty
    make(s) { s.mum = s.person('mum', 121, 340, .5, { mouth: 'calm', gx: -.4, gy: .9, nx: 62, ny: 120, fx: -60, fy: 120, hF: 'flat', hN: 'fist' }, -1); s.kid = s.person('kid', 240, 338, .5, { ...PLAIN, wear: 'towel', feet: 0, gx: -.6, gy: .6, fx: -30, fy: 72, nx: 30, ny: 70, hF: 'fist', hN: 'fist', dust: 1 }); s.basin = s.thing('basin', 180, 346); deal(s, 262, [['cloth', 'folded'], ['shoes', 'shoes'], ['ball', 'ball']]); s.gl = s.thing('gleam', 0, 0, { a: 0 }); s.items[2].t.p.s = 1.5; s.items[2].size = 1.5; },
    turn: { won(s) { s.items[0].t.p.a = 0; },
      wrong(s, a) { const m = s.mum.t, x = a.home[0], z = a.size ?? 1; fx.pop(); a.t.cut().to(130, { y: a.home[1] - 44, s: z * 1.1 }, 'out').to(130, { sx: -1 }, 'io').to(120, { r: 12 }, 'io').to(130, { sx: 1, r: 0 }, 'io').hold(250).to(170, { y: a.home[1], s: z }, 'in'); s.at(260, () => { fx.clean(); s.gl.t.set({ x: x + 34, y: a.home[1] - 78, a: 1, s: .2 }).to(140, { s: 1 }, 'back').hold(280).to(100, { s: 0 }, 'in'); shakes(s.mum); }); m.cut(); return 980; },
      right(s, a) { fx.pop(); s.gl.t.p.a = 0; const m = s.mum.t, k = s.kid.t; a.t.cut().to(180, { x: 180, y: 196, s: 1.05 }, 'out').to(60, { sx: .2 }, 'in').set({ cel: 'opened', s: 1 }).to(150, { sx: 1.08 }, 'out').to(100, { sx: 1 }, 'io').do(() => fx.flap()).hold(950).to(120, { y: 180 }, 'out').to(260, { y: 330, s: .55 }, 'in').do(() => { fx.splash(); a.gone = true; a.t.p.a = 0; s.basin.t.to(70, { y: 350 }).to(120, { y: 346 }); }); s.at(300, () => { m.to(140, { eN: 'wide', eF: 'wide', bN: 6, bF: 6, mouth: 'oh', gx: -.7, gy: .1 }).hold(700).to(200, { mouth: 'smile', eN: 'open', eF: 'open', bN: 0, bF: 0 }); k.to(140, { mouth: 'press', eN: 'half', eF: 'half', hr: 14, gx: .8, gy: .3 }).hold(900).to(200, { ...PLAIN, mouth: 'smile', hr: 6 }); }); return 1900; } },
    act(s) { if (s.auto) s.at(2050, () => s.def.turn.right(s, s.items[0])); s.mum.t.to(300, { gx: .3 }, 'io').to(500, { gx: -.9 }, 'io').to(300, { gx: -.4 }, 'io'); },
    draw(s) { draw1(s.mum); draw1(s.kid); near(); put1(s.basin); for (const a of s.items) if (!a.t.busy) put1(a); for (const a of s.items) if (a.t.busy) put1(a); put1(s.gl); } },

  { place: 'bath', // the child is taking a bath
    make(s) { s.dg = s.dog(48, 366, .42, { st: 'sit' }); s.kid = s.person('kid', 184, 0, .64, { y: 316, ...HAPPY, wear: 'bath', legs: 0, fx: -52, fy: 40, nx: 54, ny: 72, hF: 'fist', hN: 'flat' }); s.sud = s.thing('suds', 182, 150); s.bub = [0, 1, 2, 3].map((i) => s.thing('bubble', 110 + i * 48, 290, { a: 0, s: .5 + i * .16 })); s.sp = s.thing('puff', 80, 320, { a: 0 }); },
    act(s) {
      const k = s.kid.t; k.set({ fx: -52, fy: 40, nx: 54, ny: 72, bend: 1, bendN: -1 }); for (let i = 0; i < 3; i++) k.to(170, { fx: -34, fy: -92, nx: 44, ny: -88, bend: 1, bendN: -1, hF: 'flat', hN: 'flat', hr: 10 }, 'io').to(150, { fx: -46, nx: 30, hr: 0 }, 'io'); k.to(220, { fx: -78, fy: 92, nx: 62, ny: 82, hF: 'open', hr: 4 }, 'back').do(() => fx.splash()).to(90, { fy: 70 }, 'out').to(100, { fy: 96 }, 'in').to(90, { fy: 70 }, 'out').to(100, { fy: 96 }, 'in');
      s.bub.forEach((b, i) => { b.t.hold(i * 230).set({ y: 286, a: 1 }).to(1900 + i * 200, { y: 60 - i * 12 }, 'out').set({ a: 0 }); }); s.at(1250, () => { s.dg.t.set({ st: 'stand', eyes: 'shut' }).to(50, { rot: 6 }).to(60, { rot: -6 }).to(60, { rot: 6 }).to(60, { rot: -6 }).to(60, { rot: 0 }).set({ st: 'sit', eyes: 'open' }); });
    },
    draw(s) { shade(48, 368, 34, '#5a6f7c'); draw1(s.dg); on(184, 300, 0, 1, 1, () => put('tubback')); draw1(s.kid); const p = s.kid.t.p; on(p.x + 6, 164 - p.up * p.s + s.kid.L.breath * .6, p.hr * .6, 1.1, 1.05, () => put('suds')); on(184, 300, 0, 1, 1, () => put('foam')); on(184, 300, 0, 1, 1, () => put('tubfront')); for (const b of s.bub) put1(b); } },

  { place: 'kitchen', // the child is grumbling, because of hunger. Until the turn is answered nothing in the picture says what it is about
    make(s) { s.kid = s.person('kid', 180, 0, .62, { y: 288, wear: 'yellow', ...GLUM, mouth: 'press', gx: .1, gy: .4, fx: -40, fy: 104, nx: 42, ny: 104, hF: 'fist', hN: 'fist', hr: 6 }); s.gr = s.thing('grumble', 246, 162, { a: 0 }); s.gr2 = s.thing('grumble', 272, 184, { a: 0, s: .6, r: 40 }); deal(s, 332, [['food', 'bowl'], ['water', 'cup'], ['pillow', 'pillow']]); s.items[1].t.p.s = 1.25; s.items[1].size = 1.25; },
    turn: { won(s) { shuffleItems(s, [1, 0, 2]); s.items[0].t.p.s = 1.12; Object.assign(s.kid.t.p, { mouth: 'beam', eN: 'happy', eF: 'happy' }); },
      wrong(s, a) { const k = s.kid.t, z = a.size ?? 1; k.cut(); fx.pop(); if (a.key === 'water') { a.t.cut().to(170, { x: 172, y: 232, s: z }, 'out').hold(60).to(120, { r: -16 }, 'io'); k.hold(230).to(90, { eN: 'wide', eF: 'wide', hr: 0 }).to(60, { mouth: 'press' }); } else { a.t.cut().to(190, { x: 232, y: 196, r: 62 }, 'out'); k.hold(170).to(130, { hr: 20, eN: 'shut', eF: 'shut', mouth: 'calm' }).hold(170).to(70, { eN: 'open', eF: 'open', hr: 4 }); } s.at(560, () => { shakes(s.kid); k.set({ ...GLUM, mouth: 'press' }).to(80, { hr: 6 }); goHome(a, 220); a.t.set({ s: z }); }); return 1250; },
      right(s, a) { const k = s.kid.t; fx.pop(); if (!s.auto) fx.growl(); k.cut(); s.gr.t.cut().to(80, { s: 0 }); s.gr2.t.cut().to(80, { s: 0 }); a.t.cut().to(230, { x: 180, y: 318, s: 1.12 }, 'back'); k.to(120, { ...PLAIN, eN: 'wide', eF: 'wide', mouth: 'oh', gx: -.1, gy: 1, hr: 2 }).hold(260).to(200, { ...HAPPY, fx: -6, fy: 96, hF: 'flat', rF: 8, nx: 60, ny: 84, hN: 'open' }, 'back'); for (let i = 0; i < 3; i++) k.to(140, { fx: -14, fy: 90 }, 'io').to(140, { fx: 2, fy: 100 }, 'io'); return 1500; } },
    act(s) { const k = s.kid.t, growl = (t) => s.at(t, () => { if (s.auto) fx.growl(); /* a stomach heard while the turn is open would tell the answer */ k.to(90, { hr: 12, up: 5, bN: 7, bF: 7 }, 'out').to(70, { hr: 2 }, 'io').to(70, { hr: 10 }, 'io').to(140, { hr: 6, up: 0 }, 'io'); s.gr.t.set({ a: 1, s: .3 }).to(130, { s: 1.15, r: 12 }, 'back').to(500, { y: 150, r: -8 }, 'out').to(120, { s: 0 }, 'in').set({ y: 162 }); s.gr2.t.hold(90).set({ a: 1, s: .2 }).to(130, { s: .8 }, 'back').to(420, { y: 172 }, 'out').to(120, { s: 0 }).set({ y: 184 }); }); if (s.won) return; growl(780); if (!s.auto) growl(3100); if (s.auto) s.at(1900, () => s.def.turn.right(s, s.items[0])); },
    draw(s) { draw1(s.kid); near(); put1(s.gr2); put1(s.gr); for (const a of s.items) if (!a.t.busy) put1(a); for (const a of s.items) if (a.t.busy) put1(a); } },

  { place: 'kitchen', speaker: 'mum', // I can see that you are hungry
    make(s) { s.mum = s.person('mum', 100, 0, .6, { y: 226, mouth: 'smile', gx: -.8, gy: .5, lean: -4 }, -1); s.kid = s.person('kid', 254, 0, .62, { y: 288, wear: 'yellow', ...PLAIN, brN: 8, brF: -8, gx: -.9, gy: -.6, hr: 6, fx: -8, fy: 94, hF: 'flat', rF: 6, nx: 20, ny: 104, rN: 170, bendN: -1 }); },
    act(s) {
      const m = s.mum.t, k = s.kid.t, to = (x, y) => { const [a, b] = s.reach(s.mum, x, y); return { fx: a, fy: b }; }; m.set({ fx: -52, fy: 176, hF: 'flat', rF: null, lean: -4, mouth: 'smile', eN: 'open', eF: 'open' }).to(220, { lean: -11, hr: -2, eN: 'wide', eF: 'wide' }, 'io').hold(440).to(260, { ...to(204, 240), rF: 10, lean: -13, eN: 'open', eF: 'open' }, 'back').to(130, to(204, 232), 'io').to(130, to(206, 242), 'io').hold(360).to(260, { fx: -60, fy: 172, rF: null, lean: -6, ...HAPPY, mouth: 'smile' }, 'io');
      k.set({ ...PLAIN, brN: 8, brF: -8, gx: -.9, gy: -.6 }); for (let i = 0; i < 3; i++) k.to(170, { fx: -16, fy: 88 }, 'io').to(170, { fx: 2, fy: 98 }, 'io'); s.at(1500, () => { fx.growl(); k.to(110, { gy: 1, hr: 0, mouth: 'oh' }).hold(260).to(150, { gy: -.6, mouth: 'beam', eN: 'happy', eF: 'happy' }); nod(s.kid); });
    },
    draw(s) { draw1(s.mum, 'back'); draw1(s.kid); draw1(s.mum, 'arm'); near(); } },

  { place: 'kitchen', speaker: 'mum', // the food is hot; wait a little for it to cool. Mum gives it with her right hand. Touch the bowl and the child blows on it
    make(s) { s.mum = s.person('mum', 84, 0, .6, { y: 226, mouth: 'calm', gx: -.7, gy: .7 }, -1); s.kid = s.person('kid', 262, 0, .62, { y: 288, wear: 'yellow', ...PLAIN, mouth: 'smile', gx: -.7, gy: .9, hold: 'kspoon', holdR: -30, hF: 'fist', fx: -30, fy: 78, nx: 48, ny: 104 }); s.bowl = s.thing('bowl', 178, 320, { s: 1.08, hot: 2.2 }); s.breath = s.thing('whoosh', 210, 250, { a: 0, s: .4 }); },
    act(s) {
      const m = s.mum.t, k = s.kid.t, b = s.bowl.t, to = (x, y) => { const [a, c] = s.reach(s.mum, x, y); return { fx: a, fy: c }; }, [u, v] = s.reach(s.kid, 206, 292); s.cool = 0; b.set({ hot: 2.2, x: 60, y: 300, s: .8 }).to(420, { x: 178, y: 312, s: 1.08 }, 'out').to(90, { y: 320 }).do(() => fx.plate()); const [r1, r2] = s.reach(s.mum, 62, 258), [r3, r4] = s.reach(s.mum, 136, 268); m.set({ fx: -58, fy: 170, hF: 'open', nx: r1, ny: r2, hN: 'grip', rN: null, bendN: 1, lean: -8, rF: null, mouth: 'calm' }).to(420, { nx: r3, ny: r4 }, 'out').hold(120).set({ hN: 'flat' }).to(200, { nx: 58, ny: 172, bendN: -1 }, 'io').to(200, { ...to(196, 214), rF: 92, lean: -10, bN: 5, bF: 5 }, 'back').hold(1500).to(300, { fx: -58, fy: 170, hF: 'flat', rF: null, lean: -4, bN: 0, bF: 0 }, 'io').to(200, { mouth: 'smile' });
      k.set({ ...PLAIN, mouth: 'smile', gx: -.7, gy: .9, hr: 6, fx: -30, fy: 78, lean: 0 }).hold(420).to(200, { ...HAPPY }).to(220, { fx: u, fy: v, lean: -10, eN: 'open', eF: 'open', gy: 1 }, 'out').hold(60).to(110, { fx: -30, fy: 64, lean: 5, eN: 'wide', eF: 'wide', mouth: 'oh', hr: 12 }, 'whip').hold(600).to(200, { ...PLAIN, mouth: 'press', gy: .9, hr: 6, lean: 0 }); s.at(3600, () => { if (!s.cool) s.def.blow(s); }); s.at(4700, () => { if (s.cool < 2) s.def.blow(s); });
    },
    blow(s) { const k = s.kid.t; s.cool++; fx.blow(); k.to(80, { mouth: 'puff', hr: 10, lean: 3 }, 'out').to(100, { mouth: 'oh', hr: -4, lean: -9, eN: 'half', eF: 'half' }, 'out').hold(240).to(180, { mouth: s.cool > 2 ? 'beam' : 'press', hr: 6, lean: 0, eN: 'open', eF: 'open' }); s.breath.t.set({ a: 1, x: 224, y: 262, s: .35 }).to(320, { x: 176, y: 292, s: .5 }, 'out').set({ a: 0 }); s.bowl.t.to(400, { hot: Math.max(0, s.bowl.t.p.hot - .8) }, 'out'); },
    touch(s, x, y) { if (Math.abs(x - 178) < 74 && y > 236 && y < 372) { this.blow(s); return true; } return false; },
    lively: () => !calm,
    draw(s) { draw1(s.mum, 'back'); draw1(s.kid); near(); draw1(s.mum, 'arm'); put1(s.bowl); const p = s.bowl.t.p; steam(s, p.x, p.y - 34, p.hot, s.clock); put1(s.breath); draw1(s.kid, 'arm'); } },

  { place: 'kitchen', speaker: 'kid', // I have eaten
    make(s) { s.mum = s.person('mum', 74, 0, .56, { y: 236, ...PLAIN, mouth: 'smile', gx: -.7, gy: .3 }, -1); s.dg = s.dog(330, 300, .5, { st: 'sit' }); s.kid = s.person('kid', 206, 0, .64, { y: 290, wear: 'yellow', ...PLAIN, mouth: 'smile', grain: 1, hold: 'kspoon', holdR: 10, hF: 'fist', fx: -54, fy: 40, nx: 12, ny: 98, rN: 172 }); s.bowl = s.thing('bowl0', 168, 330, { s: 1.12 }); },
    act(s) { const k = s.kid.t; k.set({ fx: -54, fy: 40, holdR: 10, ...PLAIN, mouth: 'smile', nx: 12, ny: 98, rN: 172, hr: 4 }).to(170, { fx: -70, fy: -6, holdR: -14, hr: 10, ...HAPPY }, 'back'); for (let i = 0; i < 4; i++) k.to(120, { nx: 20, ny: 92 }, 'io').to(120, { nx: 4, ny: 102 }, 'io'); s.mum.t.hold(700).to(180, { ...HAPPY, mouth: 'smile' }); s.at(700, () => nod(s.mum)); s.dg.t.hold(300).to(200, { hr: 12 }).hold(900).to(200, { hr: 0, tongue: 1 }); },
    draw(s) { draw1(s.mum); draw1(s.dg); draw1(s.kid); near(); put1(s.bowl); draw1(s.kid, 'arm'); } },

  { place: 'night', speaker: 'mum', // sleep well
    make(s) { bed(s); s.mum = s.person('mum', 104, 336, .5, { ...PLAIN, mouth: 'smile', gx: -.7, gy: .7, lean: -8, hy: 0 }, -1); },
    act(s) { const m = s.mum.t, k = s.kid.t, to = (x, y) => { const [a, b] = s.reach(s.mum, x, y); return { fx: a, fy: b }; }; m.set({ ...to(170, 208), hF: 'flat', rF: 6, lean: -14 }).to(260, to(196, 210), 'io').to(260, to(170, 206), 'io').to(260, to(196, 210), 'io').hold(100).to(400, { lean: -6, eN: 'happy', eF: 'happy' }, 'io'); k.set({ eN: 'open', eF: 'open', mouth: 'smile' }).hold(600).set({ eN: 'half', eF: 'half' }).hold(700).set({ eN: 'shut', eF: 'shut', mouth: 'calm' }).to(300, { hr: 8 }, 'io'); },
    draw(s) { draw1(s.mum, 'back'); inBed(s); draw1(s.mum, 'arm'); dogMat(s); } },

  { place: 'night', // the dog is sleeping
    make(s) { bed(s); Object.assign(s.kid.t.p, { eN: 'shut', eF: 'shut', mouth: 'calm', hr: 8 }); if (calm) Object.assign(s.cam.p, { cx: 130, cy: 288, z: 1.5 }); },
    act(s) { s.cam.set({ cx: 180, cy: 190, z: 1 }).hold(120).to(900, { cx: 130, cy: 288, z: 1.5 }, 'io'); s.at(1500, () => s.dg.t.to(70, { ear: 14 }).to(80, { ear: -6 }).to(90, { ear: 10 }).to(120, { ear: 0 })); },
    touch(s, x, y) { if (y > 312 && x < 190) { s.dg.t.cut().set({ eyes: 'open' }).to(80, { hr: 9 }, 'out').hold(620).to(200, { hr: 0 }, 'io').set({ eyes: 'shut' }); return true; } return false; },
    draw(s) { inBed(s); dogMat(s); } },
];

// The thirteen pictures of The Little Dog, in the order of dog.json. The same shape as scenes.js: make, act, turn, draw.
// Why each follows: she has a dog; it barks every night; she tells it off, and it lies down; Father comes home at night and nothing barks, so
// he has to ask for the door; he has bought shoes, so he wants hers to measure by; hers are under the bed; and that is where the dog is, asleep.
// The old shoe is too small; she wants the new pair on; she is sent to bed in them; and now the dog wakes, and barks.
import { S, calm, draw1, near, put1, shade } from './stage.js';
import { fx } from './sound.js';
import { hop, nod, shakes, HAPPY, PLAIN, GLUM, deal, bed, inBed, dogMat } from './acting.js';
const TALL = 526 - 205, dadAt = (s, x, ground, k = .5, more = {}) => s.person('dad', x, ground, k, { ...PLAIN, mouth: 'smile', gx: -.7, gy: .4, go: 0, ...more }, -1);
const hand = (s, a, x, y) => { const [fx, fy] = s.reach(a, x, y); return { fx, fy }; };
/** A bark: the head goes up, the ink flies, and the noise. */
const barks = (s, times, x, y) => { for (const t of times) s.at(t, () => { fx.bark(); s.dg.t.to(60, { hr: 16, up: 16, ear: -10 }, 'out').to(130, { hr: 6, up: 0, ear: 4 }, 'in'); s.bk.t.cut().set({ a: 1, s: .4, x: x + 8, y }).to(90, { s: 1, x }, 'out').hold(130).to(70, { s: 0 }, 'in'); }); };
const emptyBed = (s) => { on(264, 226, -4, .92, .95, () => put('pillow')); on(-6, 224, 0, 1, 1, () => put('blanket')); };

// ---- the front room: a door, a window and a cupboard, in an order that is dealt anew
function room(s) {
  deal(s, 196, [['door', 'door'], ['window', 'winback'], ['cupboard', 'cupboard']]); s.items[1].home[1] = s.items[1].t.p.y = 166; for (const a of s.items) a.box = [-57, a.key === 'window' ? -70 : -100, 114, 200];
}
function drawRoom(s) {
  const [door, win, cup] = s.items, w = win.t.p; put1(door); put1(cup); put1(win);
  if (s.outside) { const p = s.dad.t.p; g.save(); g.beginPath(); g.rect(w.x - 43, w.y - 53, 86, 106); g.clip(); p.x = w.x - 6 + (p.sway || 0); draw1(s.dad); g.restore(); }
  on(w.x, w.y, w.r, 1, 1, () => put('winfront'));
}
const outside = (s) => { s.outside = 1; s.dad = dadAt(s, 180, 0, .5, { y: 294, fx: -70, fy: 2, bend: -1, hF: 'fist', nx: 70, ny: 120, sway: 0, gx: -.2, gy: .5 }); };
const comeIn = (s, slow) => { const d = s.items[0], x = d.home[0]; d.t.p.cel = 'dooropen'; s.outside = 0; const p = { x, y: 300 - TALL * .4, s: .4, fx: -58, fy: 180, bend: 1, hF: 'flat', ...HAPPY, mouth: 'smile', sway: 0 }; s.dad.t.cut(); if (slow) s.dad.t.set(p).to(700, { s: .5, y: 338 - TALL * .5, go: 1, ph: 6 }, 'io').to(120, { go: 0 }); else Object.assign(s.dad.t.p, p, { s: .5, y: 338 - TALL * .5, go: 0 }); };
const tap = (s) => { fx.knock(); for (let i = 0; i < 3; i++) s.dad.t.to(80, { fx: -60, fy: -8 }, 'out').to(90, { fx: -70, fy: 2 }, 'io'); };

// ---- the bedroom: three places a thing could be, two of them the bed's
const hung = (a) => { const p = a.t.p; on(p.x, p.y, 0, 1, Math.max(.08, 1 - p.lift), () => put(p.cel)); };
function bedroom(s, open = 0) {
  s.old = s.thing('shoes', 128, 304, { s: .56 }); s.under = s.dog(92, 312, .5, { st: 'curl', eyes: 'shut' }); s.under.wag = 0; s.toy = s.thing('ball', 104, 176, { s: .9, a: 0 }); s.toy2 = s.thing('pillow', 298, 288, { s: .62 });
  const one = (key, cel, x, y, hx, hy, box) => { const a = s.thing(cel, x, y, { lift: 0 }); a.key = key; a.home = [hx, hy]; a.box = box; return a; };
  s.items = [one('under', 'valance', 17, 232, 104, 270, [-57, -40, 114, 108]), one('on', 'heap', 104, 192, 104, 164, [-57, -56, 114, 88]), one('table', 'tcloth', 243, 186, 297, 244, [-57, -60, 114, 134])]; s.items[0].t.p.lift = open;
}
function drawBedroom(s) { const [u, h, t] = s.items; if (u.t.p.lift > 0) { draw1(s.under); if (!s.taken) put1(s.old); } hung(u); put1(s.toy); put1(h); if (t.t.p.lift > 0) put1(s.toy2); hung(t); }
const lift = (s, by) => { fx.flap(); s.items[0].t.cut().to(260, { lift: by }, 'back'); };

export const SCENES = [
  { place: 'lane', speaker: 'kid', cam: { cx: 180, cy: 208, z: 1.12 }, // I have a little dog
    make(s) { s.kid = s.person('kid', 226, 350, .56, { ...PLAIN, mouth: 'smile', gx: -.6, gy: .5 }); s.dg = s.dog(118, 362, .42, { st: 'sit' }); },
    act(s) { const k = s.kid.t; k.set({ ...PLAIN, mouth: 'smile', up: 0, gx: -.6, gy: .5 }).to(240, { ...hand(s, s.kid, 160, 268), hF: 'up', lean: -7 }, 'back').hold(560).set({ hF: 'flat' }).to(200, { ...hand(s, s.kid, 128, 288), lean: -13 }, 'io'); for (let i = 0; i < 3; i++) k.to(130, hand(s, s.kid, 134, 278), 'io').to(130, hand(s, s.kid, 128, 290), 'io'); k.to(260, { ...HAPPY, lean: -4 }); s.at(120, () => s.dg.t.set({ st: 'stand' }).to(150, { up: 60 }, 'out').to(150, { up: 0 }, 'in').set({ st: 'sit' }).hold(500).set({ tongue: 1, eyes: 'happy' })); },
    draw(s) { shade(118, 364, 36); shade(226, 352, 40); draw1(s.dg); draw1(s.kid); } },

  { place: 'night', // it is always barking at night
    make(s) { bed(s); s.dg = s.dog(112, 366, .46, { st: 'sit', hr: 4 }); Object.assign(s.kid.t.p, { eN: 'shut', eF: 'shut', mouth: 'calm' }); s.bk = s.thing('bark', 66, 290, { a: 0 }); },
    act(s) { const k = s.kid.t; k.set({ eN: 'shut', eF: 'shut', mouth: 'calm', hr: 0 }); barks(s, [180, 520, 1150, 1480, 2150, 2480, 2900], 62, 284); s.at(230, () => k.set({ eN: 'wide', eF: 'wide', mouth: 'oh' }).to(90, { hr: 10 }, 'out').to(160, { hr: 0 }).hold(500).set({ ...GLUM, brN: 12, brF: -12 }).hold(500).set({ eN: 'squeeze', eF: 'squeeze', mouth: 'wince' })); },
    draw(s) { inBed(s); dogMat(s); put1(s.bk); } },

  { place: 'night', speaker: 'kid', cam: { cx: 170, cy: 214, z: 1.08 }, // don't do that. It stops, and lies down: that is why nobody hears it later
    make(s) { s.kid = s.person('kid', 226, 352, .52, { ...GLUM, wear: 'yellow', feet: 0, mouth: 'press', gx: -.7, gy: .7 }); s.dg = s.dog(112, 366, .46, { st: 'sit' }); s.bk = s.thing('bark', 66, 290, { a: 0 }); },
    act(s) { const k = s.kid.t, h = (x, y) => hand(s, s.kid, x, y); s.dg.t.set({ st: 'sit', eyes: 'open' }); s.dg.wag = 1; k.set({ ...GLUM, mouth: 'press', lean: 0 }).to(160, { ...h(170, 258), hF: 'grip', lean: -9 }, 'back'); for (let i = 0; i < 3; i++) k.to(110, h(168, 248), 'io').to(110, h(172, 264), 'io'); k.hold(500).to(260, { ...PLAIN, mouth: 'smile', fx: -43, fy: 108, hF: 'flat', lean: 0, gx: -.6, gy: .8 }); s.at(500, () => { s.dg.wag = 0; s.dg.t.to(160, { ear: 26, hr: -8 }, 'io').hold(500).to(120, { hr: 8 }).hold(200).set({ st: 'curl', hr: 0 }).to(200, { ear: 0 }).hold(300).set({ eyes: 'shut' }); }); },
    draw(s) { emptyBed(s); dogMat(s); shade(226, 354, 34, '#3a2620'); draw1(s.kid); } },

  { place: 'lanenight', // Father arrived home at night, and nothing barked
    make(s) { s.dad = dadAt(s, -70, 356, .5, { hold: 'box', hF: 'grip', fx: -40, fy: 128, holdR: 0 }); },
    act(s) { const d = s.dad.t; d.set({ x: -70, ph: 0, go: 1, eN: 'open', eF: 'open', hr: 4, gx: -.7 }).to(1900, { x: 218, ph: 17 }, 'lin').to(200, { go: 0, x: 224 }, 'out').to(200, { gx: -.9, gy: -.3, hr: -4 }).hold(260).to(240, { nx: 96, ny: 40, hN: 'open', eN: 'wide', eF: 'wide', bN: 5, bF: 5 }, 'back').hold(500); s.at(60, () => fx.steps(12)); s.at(1100, () => fx.steps(8)); },
    draw(s) { const p = s.dad.t.p; stride(p); shade(p.x, 358, 44, '#2f2a3c'); draw1(s.dad); } },

  { place: 'hall', speaker: 'dad', // please, open the door. He is at the window, which is where a child who only looks will go
    make(s) { room(s); outside(s); s.kid = s.person('kid', 121, 372, .4, { ...PLAIN, wear: 'yellow', feet: 0, mouth: 'calm', gx: -.1, gy: -.6 }); s.ball = s.thing('ball', 0, 0, { a: 0, s: .8 }); },
    turn: { won(s) { comeIn(s); },
      wrong(s, a) {
        const x = a.home[0], k = s.kid.t; fx.creak(); k.cut();
        if (a.key === 'window') { s.dad.t.cut().set({ mouth: 'oh', eN: 'wide', eF: 'wide' }).to(180, { y: 284, fx: -30, fy: 60 }, 'back'); s.at(240, () => shakes(s.dad, 3)); s.at(1000, () => s.dad.t.to(160, { y: 294, fx: -70, fy: 2, ...PLAIN, mouth: 'smile' })); } // he will not fit
        else { a.t.p.cel = 'cupopen'; s.ball.t.cut().set({ a: 1, x, y: 200 }).to(300, { y: 352, x: x - 20 }, 'in').do(() => fx.pat()).to(160, { y: 326, x: x - 34 }, 'out').to(160, { y: 354, x: x - 46 }, 'in').to(260, { x: x - 60 }, 'out'); s.at(1000, () => { a.t.p.cel = 'cupboard'; s.ball.t.p.a = 0; }); s.at(200, () => shakes(s.dad, 3)); }
        s.at(200, () => k.to(100, { eN: 'wide', eF: 'wide' }).hold(500).set(PLAIN)); return 1250;
      },
      right(s) { fx.creak(); comeIn(s, 1); s.kid.t.cut().set({ ...HAPPY }); hop(s.kid, 2, 40); s.at(300, () => fx.steps(4)); return 1300; } },
    act(s) { if (!s.outside) return; s.dad.t.set({ fx: -70, fy: 2, y: 294, ...PLAIN, mouth: 'smile' }); tap(s); s.dad.t.hold(700).to(160, { sway: 4 }).to(200, { sway: -4 }).to(160, { sway: 0 }); if (s.auto) s.at(2100, () => s.def.turn.right(s)); },
    draw(s) { drawRoom(s); const p = s.dad.t.p; if (!s.outside) { stride(p); shade(p.x, 340, 40, '#8d6146'); draw1(s.dad); } shade(s.kid.t.p.x, 374, 26, '#8d6146'); draw1(s.kid); put1(s.ball); } },

  { place: 'hall', speaker: 'dad', // I bought new shoes
    make(s) { room(s); s.dad = dadAt(s, 116, 356, .52, { fx: -92, fy: 150, hF: 'open', rF: 10, nx: 20, ny: 158, gy: .7 }); s.kid = s.person('kid', 272, 360, .52, { ...PLAIN, wear: 'yellow', feet: 0, mouth: 'smile', gx: -.8, gy: -.2 }); Object.assign(s.dad.t.p, hand(s, s.dad, 152, 202), { hF: 'grip', rF: 0 }); s.box = s.thing('box', 184, 214); s.nw = s.thing('newshoes', 184, 202, { s: .8, a: 0 }); s.gl = s.thing('gleam', 222, 148, { a: 0 }); },
    act(s) { const k = s.kid.t; s.box.t.set({ cel: 'box' }); s.nw.t.set({ a: 0, y: 202 }); k.set({ ...PLAIN, mouth: 'smile', up: 0 }); s.dad.t.set({ ...PLAIN, mouth: 'smile', gy: .7 }).hold(500).to(200, { ...HAPPY, mouth: 'smile' }); s.at(560, () => { fx.flap(); s.box.t.set({ cel: 'boxopen' }); s.nw.t.set({ a: 1 }).to(320, { y: 162 }, 'back'); s.gl.t.set({ a: 1, s: .2 }).to(160, { s: 1.1 }, 'back').hold(400).to(140, { s: 0 }, 'in'); k.to(120, { eN: 'wide', eF: 'wide', mouth: 'oh', fx: -66, fy: 40, nx: 66, ny: 40, bend: -1, bendN: 1, hF: 'open', hN: 'open' }, 'back').hold(300).set(HAPPY); hop(s.kid, 2, 30); }); },
    draw(s) { drawRoom(s); shade(116, 358, 44, '#8d6146'); shade(272, 362, 34, '#8d6146'); draw1(s.dad); draw1(s.kid); put1(s.nw); put1(s.box); put1(s.gl); } },

  { place: 'hall', speaker: 'dad', // bring your shoes: she has none on
    make(s) { room(s); s.dad = dadAt(s, 116, 356, .52, { fx: -92, fy: 150, hF: 'flat', nx: 66, ny: 176, gy: .8 }); s.kid = s.person('kid', 262, 360, .52, { ...PLAIN, wear: 'yellow', feet: 0, mouth: 'smile', gx: -.8, gy: -.2 }); s.box = s.thing('box', 176, 350, { s: .8 }); },
    act(s) {
      const d = s.dad.t, k = s.kid.t, h = (x, y) => hand(s, s.dad, x, y); d.set({ lean: 0, mouth: 'smile' }).hold(380).to(260, { ...h(186, 188), hF: 'grip', lean: -10 }, 'back').to(130, h(183, 180), 'io').to(130, h(188, 192), 'io').hold(300).set({ hF: 'up' }).to(240, { ...h(182, 168), lean: -3 }, 'back').to(150, h(166, 160), 'io').to(150, h(182, 168), 'io');
      k.set({ x: 262, ...PLAIN, mouth: 'smile', gx: -.8, gy: -.2, rx: 19, ry: 292, up: 0 }).hold(800).to(140, { gy: 1, gx: -.2, hr: -4, mouth: 'oh' }).to(150, { rx: 40, ry: 262 }, 'out').to(130, { aN: 16 }).to(130, { aN: -10 }).to(130, { aN: 0, ry: 292, rx: 19 }).to(140, { ...HAPPY, hr: 6 }); s.at(2300, () => nod(s.kid));
    },
    draw(s) { drawRoom(s); shade(116, 358, 44, '#8d6146'); shade(s.kid.t.p.x, 362, 34, '#8d6146'); draw1(s.dad); put1(s.box); draw1(s.kid); } },

  { place: 'bedroom', speaker: 'kid', // my shoes are under the bed. The bed twice over and "under" twice over: only the line says which
    make(s) { bedroom(s); s.kid = s.person('kid', 218, 366, .46, { ...PLAIN, wear: 'yellow', feet: 0, mouth: 'smile', gx: 0, gy: .1 }); },
    turn: { fixed: true, won(s) { s.items[0].t.p.lift = .82; },
      wrong(s, a) {
        const k = s.kid.t; k.cut(); fx.flap(); if (a.key === 'on') { a.t.cut().to(200, { y: 146, r: -12 }, 'out').hold(520).to(200, { y: 192, r: 0 }, 'in'); s.toy.t.p.a = 1; s.at(930, () => { s.toy.t.p.a = 0; }); } else a.t.cut().to(200, { lift: .7 }, 'back').hold(520).to(200, { lift: 0 }, 'io');
        k.to(120, { gx: a.key === 'on' ? -.9 : .9, gy: .2, eN: 'wide', eF: 'wide' }).hold(260); s.at(380, () => shakes(s.kid)); s.at(900, () => k.set({ ...PLAIN, mouth: 'smile', gx: 0 })); return 1150;
      },
      right(s) { lift(s, .82); s.kid.t.cut().to(160, { gx: -.9, gy: 1, lean: -12, eN: 'wide', eF: 'wide', mouth: 'oh', x: 224 }).hold(500).to(200, { mouth: 'smile', eN: 'open', eF: 'open' }); return 1100; } },
    act(s) { if (s.won) return; const k = s.kid.t; k.set({ gx: 0, hr: 4 }).to(200, { ...HAPPY, nx: 58, ny: 60, hN: 'up' }, 'back').hold(900).set({ ...PLAIN, mouth: 'smile' }).to(220, { nx: 45, ny: 108, hN: 'flat' }); if (s.auto) s.at(3000, () => s.def.turn.right(s)); }, // she looks at nobody and points at nothing
    draw(s) { drawBedroom(s); shade(s.kid.t.p.x, 368, 30, '#4a2f26'); draw1(s.kid); } },

  { place: 'bedroom', // the dog is sleeping: on her shoes. So that is why nothing barked
    make(s) { bedroom(s, .82); s.kid = s.person('kid', 224, 366, .46, { ...PLAIN, wear: 'yellow', feet: 0, mouth: 'smile', gx: -.9, gy: 1, lean: -12 }); if (calm) Object.assign(s.cam.p, { cx: 130, cy: 262, z: 1.6 }); },
    act(s) { s.cam.set({ cx: 180, cy: 190, z: 1 }).hold(100).to(900, { cx: 130, cy: 262, z: 1.6 }, 'io'); s.kid.t.set({ ...PLAIN, mouth: 'oh', eN: 'wide', eF: 'wide' }).hold(1300).to(200, { ...HAPPY, mouth: 'smile' }); s.at(1500, () => s.under.t.to(70, { ear: 14 }).to(80, { ear: -6 }).to(90, { ear: 10 }).to(120, { ear: 0 })); },
    touch(s, x, y) { if (y > 236 && y < 330 && x < 190) { s.under.t.cut().set({ eyes: 'open' }).to(80, { hr: 9 }, 'out').hold(620).to(200, { hr: 0 }, 'io').set({ eyes: 'shut' }); return true; } return false; },
    draw(s) { drawBedroom(s); shade(s.kid.t.p.x, 368, 30, '#4a2f26'); draw1(s.kid); } },

  { place: 'bedroom', speaker: 'dad', // the shoe does not fit you any more
    make(s) { bedroom(s, .82); s.taken = 1; s.dad = dadAt(s, 92, 364, .52, { fx: -90, fy: 150, nx: 66, ny: 176, gy: .8 }); s.kid = s.person('kid', 256, 366, .54, { ...PLAIN, wear: 'yellow', feet: 0, mouth: 'press', gx: -.4, gy: 1, lx: -58, ly: 236 }); s.shoe = s.thing('oldshoe', 0, 0, { s: .42 }); s.on = 1; },
    act(s) {
      const k = s.kid.t; s.on = 1; k.set({ ...PLAIN, mouth: 'press', gx: -.4, gy: 1, lx: -58, ly: 236, up: 0, lean: 0, fx: -56, fy: 190, hF: 'fist' }); for (let i = 0; i < 4; i++) k.to(130, { eN: 'squeeze', eF: 'squeeze', fx: -50, fy: 178, lean: 4 }, 'io').to(130, { fx: -56, fy: 190, lean: -2, up: 6 }, 'io'); k.set({ eN: 'wide', eF: 'wide', mouth: 'oh' }).to(140, { fx: -72, fy: 60, hF: 'open', lean: 6 }, 'out').hold(300).to(220, { ...HAPPY, lx: -18, ly: 292, fx: -43, fy: 108, lean: 0 });
      s.at(1100, () => { s.on = 0; fx.pop(); const p = s.shoe.t; p.to(330, { x: 190, y: 170, r: -250 }, 'out').to(330, { x: 168, y: 368, r: -360 }, 'in').do(() => fx.pat()); }); s.dad.t.set({ ...PLAIN, mouth: 'smile', gy: .8 }).hold(1200).to(140, { eN: 'wide', eF: 'wide', bN: 6, bF: 6, gy: -.2 }).hold(500).to(200, { ...HAPPY, bN: 0, bF: 0, mouth: 'smile' });
    },
    draw(s) { drawBedroom(s); shade(92, 366, 44, '#4a2f26'); draw1(s.dad); shade(256, 368, 34, '#4a2f26'); draw1(s.kid); if (s.on) { const p = s.kid.t.p; Object.assign(s.shoe.t.p, { x: p.x + (p.lx - 14) * p.s, y: p.y + (p.ly - 128 + 14 - p.up) * p.s, r: 0 }); } put1(s.shoe); } },

  { place: 'bedroom', speaker: 'kid', // I want to wear it: the new pair
    make(s) { bedroom(s, .82); s.taken = 1; s.dad = dadAt(s, 92, 364, .52, { fx: -90, fy: 150, hF: 'open', gy: .7 }); s.kid = s.person('kid', 256, 366, .54, { ...PLAIN, wear: 'yellow', feet: 0, mouth: 'smile', gx: -.8, gy: .3 }); s.box = s.thing('boxopen', 160, 282, { s: .9 }); s.nw = s.thing('newshoes', 160, 248, { s: .74 }); },
    act(s) { const k = s.kid.t, h = (x, y) => { const [a, b] = s.reach(s.kid, x, y), [c, d] = s.reach(s.kid, x + 34, y + 4); return { fx: a, fy: b, nx: c, ny: d }; }; s.nw.t.set({ x: 160, y: 248 }).hold(900).to(300, { x: 226, y: 256 }, 'io'); k.set({ ...PLAIN, mouth: 'smile', up: 0, lean: 0 }).to(260, { ...h(196, 252), hF: 'open', hN: 'open', lean: -8 }, 'back').hold(560).to(300, { ...h(212, 262), lean: 0, hF: 'flat', hN: 'flat', bendN: 1, ...HAPPY }, 'io'); s.at(1500, () => hop(s.kid, 3, 34)); s.dad.t.hold(1300).to(200, { ...HAPPY, mouth: 'smile' }); },
    draw(s) { drawBedroom(s); shade(92, 366, 44, '#4a2f26'); draw1(s.dad); shade(256, 368, 34, '#4a2f26'); if (s.nw.t.p.x < 200) put1(s.nw); put1(s.box); draw1(s.kid); if (s.nw.t.p.x >= 200) { const p = s.nw.t.p, u = s.kid.t.p.up * .54; on(p.x, p.y - u, 0, p.s, p.s, () => put('newshoes')); draw1(s.kid, 'arm'); } } },

  { place: 'night', speaker: 'dad', // sleep well: in the shoes
    make(s) { bed(s); s.nw = s.thing('newshoes', 14, 190, { s: .62, r: 74 }); s.dad = dadAt(s, 104, 346, .5, { gy: .7, lean: -8 }); },
    act(s) { const m = s.dad.t, k = s.kid.t, to = (x, y) => hand(s, s.dad, x, y); m.set({ ...to(170, 208), hF: 'flat', rF: 6, lean: -14 }).to(260, to(196, 210), 'io').to(260, to(170, 206), 'io').to(260, to(196, 210), 'io').hold(100).to(400, { lean: -6, eN: 'happy', eF: 'happy' }, 'io'); s.nw.t.set({ r: 74 }); for (let i = 0; i < 3; i++) s.nw.t.to(130, { r: 86 }, 'io').to(130, { r: 70 }, 'io'); k.set({ eN: 'happy', eF: 'happy', mouth: 'smile' }).hold(900).set({ eN: 'half', eF: 'half' }).hold(500).set({ eN: 'shut', eF: 'shut', mouth: 'calm' }).to(300, { hr: 8 }, 'io'); },
    draw(s) { draw1(s.dad, 'back'); put1(s.nw); inBed(s); draw1(s.dad, 'arm'); dogMat(s); } },

  { place: 'night', // it is always barking at night: the same line, and the same dog
    make(s) { bed(s); s.dg = s.dog(112, 366, .46, { st: 'curl', eyes: 'shut' }); s.nw = s.thing('newshoes', 14, 190, { s: .62, r: 74 }); Object.assign(s.kid.t.p, { eN: 'shut', eF: 'shut', mouth: 'calm', hr: 8 }); s.bk = s.thing('bark', 66, 290, { a: 0 }); },
    act(s) { const k = s.kid.t; s.dg.wag = 0; k.set({ eN: 'shut', eF: 'shut', mouth: 'calm', hr: 8 }); s.dg.t.set({ st: 'curl', eyes: 'shut', hr: 0, up: 0 }).hold(200).set({ eyes: 'open' }).to(80, { ear: 14 }).to(90, { ear: 0 }).hold(200).set({ st: 'sit' }).do(() => { s.dg.wag = 1; }); barks(s, [900, 1250, 1900, 2250, 2900, 3250], 62, 284); s.at(950, () => { k.set({ eN: 'wide', eF: 'wide', mouth: 'oh' }).to(90, { hr: 0 }, 'out').hold(1000).set({ ...HAPPY, mouth: 'smile' }); s.nw.t.to(90, { r: 96 }, 'out').to(160, { r: 74 }, 'io'); }); },
    draw(s) { put1(s.nw); inBed(s); dogMat(s); put1(s.bk); } },
];

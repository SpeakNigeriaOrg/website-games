// "Where Does the Bed Go?": a boy brings a mattress and the mother wants it in the room. She says the word for hurrying, and he runs in circles.
// How a shot is written: see shots.js.
import { draw1, put1, shade } from './stage.js';
import { fx } from './sound.js';
import { HAPPY, OPEN, WIDE, fullCap, hop, wallOf, wordCap } from './parts.js';
import { pairOf, signDown } from './pair.js';
const G = 344, ms = 1000, FLOOR = '#8b8172', UP = { fx: -60, fy: -92, nx: 60, ny: -92, bend: 1, bendN: -1, hF: 'open', hN: 'open', carry: 2 }; // both hands up, on what is on his head

function parlour(s, x = 214) {
  s.mum = s.person('mum', 58, 342, .39, { mouth: 'calm', gx: -.8, bend: -1 }, -1); s.speaker = s.mum;
  s.boy = s.person('boy', x, G, .5, { mouth: 'smile', gx: -.8, wear: 'play', ph: 0, gr: G, th: 0, z: .5, laps: 0 }); s.roll = s.thing('roll', 0, 0, { a: 1, s: 1 }); s.think = s.thing('', 136, 44, { s: 0 }); s.stars = s.thing('stars', 0, 0, { a: 0 }); s.bed = 'bed0'; s.sky = s.thing('', 0, 0, { a: 0 }); s.wash = 1;
}
/** Where the boy stands: on the ground line p.gr at the size p.z, or, on his laps, on a ring round his mother. */
function place(s) {
  const b = s.boy, p = b.t.p; if (p.laps) { const d = Math.sin(p.th); p.x = 104 + 124 * Math.cos(p.th); p.gr = 344 + 22 * d; p.z = .485 + .045 * d; b.flip = d > .02 || (d > -.02 && !s.running) ? 1 : -1; p.ph = p.th * 3.4; } p.s = p.z; p.y = p.gr - 184 * p.z;
}
const bubble = (s) => { const p = s.think.t.p; if (p.s > .02) on(p.x, p.y, p.r, p.s, p.s, () => { g.imageSmoothingQuality = 'high'; put('think'); on(-3, 20, 0, .44, .44, () => put('bed1')); }); }; // what she wants: a bed with the mattress on it
const inside = ([x, y, w, h], fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); };
function yard(s) { // what is seen through the window
  const [x, y] = OUTSIDE; inside(OUTSIDE, () => { const a = s.sky.t.p.a; if (a > .01) { g.globalAlpha = a * .7; g.fillStyle = '#6b7682'; g.fillRect(x, y, 66, 72); g.globalAlpha = a; on(x + 20, y + 10, 0, .8, .8, () => put('cloud')); on(x + 58, y + 8, 0, .7, .7, () => put('cloud')); g.globalAlpha = 1; } if (s.wash) on(x - 1, y + 14, 0, 1, 1, () => put('washing')); if (s.tiny) { draw1(s.tiny); }
    if (a > .4) { g.strokeStyle = '#dfe9ee'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 26; i++) { const u = (s.clock / 420 + i * .382) % 1, q = x + (i * 37 % 78) - 4 - u * 8, r = y - 10 + u * 90; g.moveTo(q, r); g.lineTo(q - 2, r + 9); } g.stroke(); } }); on(x, y, 0, 1, 1, () => put('winbars'));
}
function boyIn(s) { const p = s.boy.t.p, r = s.roll.t.p, k = p.s * 2; if (p.gr > 316) shade(p.x, p.gr + 2, 62 * p.s, FLOOR); draw1(s.boy); if (r.a && !s.dropped) { on(p.x - Math.sin(p.lean * .0175) * -250 * p.s, p.y - (128 + 118 + 24 + p.up + (r.up ?? 0)) * p.s, r.r, k, k, () => put('roll')); } if (s.pile) { on(p.x + 1, p.y - (p.up + 34) * p.s, 0, 1.5 * p.s, 1.5 * p.s, () => put('pile')); draw1(s.boy, 'arm'); } if (s.stars.t.p.a) on(p.x, p.y - 356 * p.s, Math.sin(s.clock / 160) * 9, 1, 1, () => put('stars')); }
function picture(s) {
  place(s); yard(s); const p = s.boy.t.p, m = s.mum.t.p; inside(DOORWAY, () => { on(294, 306, 0, 1, 1, () => put(s.bed)); if (s.gone) boyIn(s); });
  const back = !s.gone && p.gr < 342; if (back) boyIn(s); shade(m.x, 344, 40, FLOOR); draw1(s.mum); if (!back && !s.gone) boyIn(s); bubble(s); s.drawSign?.();
}

const WRONG = { name: 'She wants it in the room', place: 'parlour',
  plan(say, W) { const a = say('yara_hurry', 3), run = a.off + .5, end = run + 3.9; return { voices: [a], run, end, dur: end + 2.3, caps: [[.2, a.on - .1, { en: 'Where should the mattress go?' }], [a.on - .1, run + .3, wordCap(W.yara_hurry)], [run + .3, end + 2.3, { yo: W.yara_hurry.display, en: 'Round and round he hurries!' }]], stills: [[0, 2.4], [a.on - .1, a.off - .1], [run + .4, run + 1.6], [end, end + .8]] }; },
  make(s) { parlour(s, X0 - 70); s.boy.flip = -1; Object.assign(s.boy.t.p, UP); },
  act(s, c) {
    const [a] = c.voices, m = s.mum.t, b = s.boy.t, on = a.on * ms, off = a.off * ms, run = c.run * ms, end = c.end * ms;
    s.at(60, () => { fx.steps(9); b.p.gr = 366; b.to(1150, { x: 228, ph: 13, run: .5, gr: 350 }, 'lin').to(140, { run: 0 }).do(() => { s.boy.flip = 1; }); m.to(200, { gx: -.9, mouth: 'smile' }); }); s.at(250, () => { b.p.run = .6; });
    s.at(1650, () => s.think.t.to(280, { s: 1 })); s.at(1900, () => m.to(260, { ...s.far(s.mum, 124, 170), hF: 'open', gx: -.9, lean: -2 })); s.at(on - 80, () => m.to(160, { ...s.far(s.mum, 138, 166), lean: -5 })); s.at(off + 60, () => { b.to(110, { ...WIDE, mouth: 'oh', up: 10 }, 'out').to(100, { up: 0 }, 'in').set({ ...HAPPY }); });
    s.at(run, () => { s.running = 1; b.to(90, { run: 1, lean: 5 }).set({ laps: 1, th: .001 }).to(end - run - 90, { th: 6.283 * 3 }, 'io').to(120, { run: 0, lean: 0 }).do(() => { s.running = 0; }); m.set({ ...WIDE, mouth: 'oh' }).to(200, { ...s.far(s.mum, 96, 204), lean: 0 }); });
    for (let i = 0; i < 3; i++) { const t = run + (end - run) * [.2, .43, .57][i]; s.at(t, () => { fx.steps(6); fx.rush(); m.to(200, { gx: .9, hr: -8 }, 'io').to(260, { gx: -.9, hr: 10 }, 'io'); }); }
    for (let t = run + 300; t < end; t += 220) s.at(t, () => s.roll.t.to(110, { r: 5 }).to(110, { r: -5 })); s.at(end + 60, () => { s.roll.t.to(160, { r: 9 }).to(200, { r: 0 }); s.stars.t.p.a = 1; b.set({ ...OPEN, eN: 'half', eF: 'half', mouth: 'smile' }); }); for (let i = 0; i < 4; i++) s.at(end + 200 + i * 420, () => b.to(210, { up: 5, lean: 3 }, 'io').to(210, { up: 0, lean: -3 }, 'io'));
    s.at(end + 400, () => { m.to(240, { ...s.far(s.mum, 82, 116), hF: 'flat', eN: 'shut', eF: 'shut', mouth: 'glum', hr: 10, gx: -.8 }); s.think.t.to(110, { r: -9 }).to(110, { r: 9 }).to(110, { r: 0 }); });
  }, draw: picture };

const RIGHT = { name: 'Into the room', place: 'parlour',
  plan(say, W) { const a = say('yara_room', 1.4), go = a.off + .4, drop = go + 1.35; return { voices: [a], go, drop, dur: drop + 2.5, caps: [[0, a.on - .1, { en: 'She points, and tries again.' }], [a.on - .1, drop + 2.5, wordCap(W.yara_room)]], stills: [[0, a.on - .2], [a.on, a.off], [go + .3, go + .9], [drop + .3, drop + 1.2]] }; },
  make(s) { parlour(s, 200); Object.assign(s.boy.t.p, { ...UP, gr: 352, ...OPEN }); Object.assign(s.think.t.p, { s: 1 }); },
  act(s, c) {
    const m = s.mum.t, b = s.boy.t, on = c.voices[0].on * ms, off = c.voices[0].off * ms, go = c.go * ms, drop = c.drop * ms;
    s.at(on - 520, () => m.to(220, { ...s.far(s.mum, 136, 168), hF: 'open', lean: -5, gx: -.9 }).to(150, { ...s.far(s.mum, 124, 172) }).to(150, { ...s.far(s.mum, 140, 164) })); s.at(off - 60, () => { b.set({ ...WIDE, mouth: 'oh' }).to(130, { up: 9 }, 'out').to(110, { up: 0 }, 'in').do(() => { s.boy.flip = -1; }).set({ ...HAPPY }); });
    s.at(go, () => { fx.steps(7); b.to(90, { run: .5 }).to(760, { x: 268, gr: 326, z: .44, ph: 8 }, 'lin').do(() => { s.gone = 1; }).to(380, { x: 274, gr: 308, z: .4, ph: 11 }, 'lin').to(90, { run: 0 }); });
    s.at(drop, () => { fx.thump(); s.dropped = 1; s.bed = 'bed1'; s.think.t.to(180, { s: 0 }, 'in'); b.to(140, { fx: -60, fy: 40, nx: 60, ny: 40 }); m.set({ ...HAPPY }).to(240, { ...s.far(s.mum, 98, 203), lean: 0 }); hop(m, 30); });
    s.at(drop + 420, () => { s.boy.flip = 1; b.to(170, { up: 60 }, 'out').set({ gr: 262, z: .33, up: 34, x: 280 }).to(140, { up: 0 }, 'in').do(() => fx.soft()); for (let i = 0; i < 4; i++) b.to(170, { up: 46, fx: -98, fy: -22, nx: 98, ny: -22 }, 'out').to(170, { up: 0, fx: -88, fy: 44, nx: 88, ny: 44 }, 'in').do(() => fx.soft()); });
  }, draw: picture };

const RAIN = { name: 'Now he must hurry', place: 'parlour',
  plan(say, W) { const a = say('yara_hurry', 2.2), go = a.off + .15, back = go + 1.75; return { voices: [a], go, back, dur: back + 2.4, caps: [[.9, a.on - .1, { en: 'Rain! And the washing is outside.' }], [a.on - .1, back + 2.4, { yo: W.yara_hurry.display, en: 'Now it is the right one.' }]], stills: [[0, .5], [.9, 1.8], [a.on - .1, a.off - .1], [go + .7, go + 1.1], [back, back + 1.2]] }; },
  make(s) { parlour(s, 250); s.roll.t.p.a = 0; s.bed = 'bed1'; s.boy.t.p.gr = 356; Object.assign(s.boy.t.p, { ...HAPPY }); Object.assign(s.mum.t.p, { ...HAPPY }); },
  act(s, c) {
    const m = s.mum.t, b = s.boy.t, on = c.voices[0].on * ms, go = c.go * ms, back = c.back * ms; s.at(500, () => { s.sky.t.to(600, { a: 1 }, 'lin'); fx.rain(c.dur - .8); });
    s.at(1150, () => { m.set({ ...WIDE, mouth: 'oh' }).to(200, { hr: -4, gx: -.9, up: 6 }).to(120, { up: 0 }); }); s.at(1500, () => m.to(220, { ...s.far(s.mum, 116, 146), hF: 'open', lean: -3 })); s.at(1300, () => b.to(140, { ...WIDE, mouth: 'oh', gy: -.4 }));
    s.at(go, () => { fx.steps(7); fx.rush(); b.set({ ...OPEN, mouth: 'smile' }).to(80, { run: 1, lean: 7 }).to(520, { x: X0 - 80, ph: 13 }, 'in'); });
    s.at(go + 640, () => { s.tiny = s.person('boy', 118, 182, .15, { ...HAPPY, wear: 'play', run: 1, ph: 0, fx: -40, fy: -10 }, -1); s.tiny.t.to(620, { x: 214, ph: 13 }, 'lin').do(() => { s.tiny = null; }); }); s.at(go + 950, () => { s.wash = 0; fx.flip(); });
    s.at(back - 260, () => { s.boy.flip = -1; s.pile = 1; b.set({ fx: -40, fy: 108, nx: 40, ny: 108, hF: 'open', hN: 'open', bend: 1, carry: 2, gr: 360, lean: -5, ph: 0 }).to(620, { x: 176, ph: 12 }, 'out').to(120, { run: 0, lean: 0 }).set({ ...HAPPY, ny: 112 }).do(() => { s.boy.flip = 1; hop(b, 26); }); fx.steps(6); }); s.at(back + 500, () => { m.set({ ...HAPPY }).to(220, { ...s.far(s.mum, 98, 203), lean: 0 }); hop(m, 30); });
  }, draw: picture };

const cards = (s, ids) => { s.cards = {}; for (const id of ids) {
  if (id === 'yara_room') s.cards[id] = () => put('roompic');
  if (id === 'yara_hurry') { const a = s.person('boy', 78, 136, .27, { ...HAPPY, wear: 'play', run: 1, ph: .5, lean: -9 }, -1); s.cards[id] = () => { on(20, 92, 0, .5, .8, () => put('whoosh')); shade(78, 137, 22, '#8a5a42'); draw1(a); }; }
} };
const wall = wallOf(cards), LAST = { name: 'The closing line', place: 'parlour', plan() { return { voices: [], dur: 5, caps: [], stills: [[0, 2.1]] }; },
  make(s) { parlour(s, 176); s.mum.t.p.s = .35; s.mum.t.p.y = 342 - 321 * .35; s.roll.t.p.a = 0; s.bed = 'bed1'; s.wash = 0; s.pile = 1; Object.assign(s.boy.t.p, { ...HAPPY, z: .46, gr: 356, fx: -40, fy: 108, nx: 40, ny: 112, hF: 'open', hN: 'open' }); Object.assign(s.mum.t.p, { ...HAPPY }); signDown(s); }, act(s) { s.at(1300, () => hop(s.boy.t)); s.at(2300, () => s.mum.t.to(160, { hr: -4 }).to(200, { hr: 7 }).to(160, { hr: 3 })); }, draw: picture };

export const SHOTS = [WRONG, wall('yara_hurry', null, 'It starts high, then comes down.', 'High first'), wall('yara_room', 'yara_hurry', 'It starts low, then climbs.', 'Low first'), RIGHT, RAIN, pairOf(['yara_room', 'yara_hurry'], cards), LAST];

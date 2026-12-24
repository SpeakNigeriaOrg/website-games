// "Smile, Please!": a child is taking her father's photograph and wants a smile. She says the word for walking, and he walks out of the picture.
// How a shot is written: see shots.js.
import { draw1, placeIn, put1, shade } from './stage.js';
import { fx } from './sound.js';
import { HAPPY, OPEN, WIDE, fullCap, hop, wallOf, wordCap } from './parts.js';
import { pairOf, signDown } from './pair.js';
const G = 350, DAD = 128, KID = 298, ms = 1000, FLOOR = '#9c6a4a';

function garden(s, dadX = DAD) {
  s.dad = s.person('dad', dadX, 346, .41, { mouth: 'press', gx: -.7, bend: -1, ph: 0, go: 0 }, -1); s.kid = s.person('kid', KID, G, .5, { mouth: 'smile', gx: -.8, ph: 0 }); s.speaker = s.kid;
  s.think = s.thing('', 236, 50, { s: 0 }); s.face = s.person('dad', 0, 0, .27, { y: 70, ...HAPPY, gx: -.6 }, -1); s.shot = s.thing('', 0, 0, { a: 0, s: .2, x: 118, y: 178, r: 0 }); s.flash = s.thing('', 0, 0, { a: 0 }); s.phone = 0;
}
const hold = (s) => { s.phone = 1; return { ...s.far(s.kid, 252, 176), ...s.near(s.kid, 262, 196), hF: 'grip', hN: 'grip', bendN: 1 }; }; // the phone up before her eyes
const bubble = (s) => { const p = s.think.t.p; if (p.s > .02) on(p.x, p.y, p.r, p.s, p.s, () => { on(0, 0, 0, -1, 1, () => put('think')); g.save(); g.beginPath(); g.ellipse(0, -5, 37, 28, 0, 0, 7); g.clip(); draw1(s.face); g.restore(); }); }; // what she wants: her father, smiling
/** A printed photograph with its middle at x, y. who: whoever is in it; top: how high up the picture begins. */
function photo(s, x, y, r, z, who, top) { on(x, y, r, z, z, () => { put('print'); g.save(); g.beginPath(); g.rect(-70, -79, 140, 150); g.clip(); on(-70, -79, 0, .58, .58, () => on(-4, -top, 0, 1, 1, () => { placeIn('garden'); shade(who.t.p.x, 346, 34, FLOOR); draw1(who); })); g.restore(); line(rect(-70, -79, 140, 150), INKP, 2, { closed: 1, even: 1 }); }); }
const leaving = (s) => s.person('dad', 14, 346, .41, { mouth: 'calm', go: 1, ph: .25 }), smiling = (s) => s.person('dad', DAD, 346, .41, { ...HAPPY, lean: 2, hr: -2, fx: -66, fy: 178, nx: 66, ny: 178, bend: -1 }, -1);
function picture(s) {
  const d = s.dad.t.p, k = s.kid.t.p; if (d.x > X0 - 60) shade(d.x, 347, 34, FLOOR); draw1(s.dad); shade(k.x, G + 2, 32, FLOOR); draw1(s.kid); if (s.phone) { on(k.x + k.fx * k.s * s.kid.flip - 2, k.y + (k.fy - 128 - k.up) * k.s - 6, 6, .8, .8, () => put('phone')); draw1(s.kid, 'arm'); } bubble(s);
  const p = s.shot.t.p; if (p.a) photo(s, p.x, p.y, p.r, p.s, s.shown, s.top); const f = s.flash.t.p.a; if (f > .01) { g.globalAlpha = f; g.fillStyle = '#fffdf4'; g.fillRect(X0 - 10, Y0 - 10, X1 - X0 + 20, 440 - Y0); g.globalAlpha = 1; }
}
const snap = (s, t) => { s.at(t, () => { fx.shutter(); s.flash.t.to(40, { a: .92 }, 'lin').to(380, { a: 0 }, 'lin'); s.kid.t.to(70, { up: 3 }).to(90, { up: 0 }); }); s.at(t + 620, () => { fx.flip(); s.shot.t.set({ a: 1, r: -26, y: 240 }).to(360, { s: 1.24, r: -4, y: 178 }); }); };

const WRONG = { name: 'She wants a smile', place: 'garden',
  plan(say, W) { const a = say('rin_to_walk', 3.2), go = a.off + 1, click = go + .98; return { voices: [a], go, click, dur: click + 3.5, caps: [[.2, a.on - .1, { en: 'She wants a smile for the photo.' }], [a.on - .1, click, wordCap(W.rin_to_walk)], [click, click + 3.5, { yo: W.rin_to_walk.display, en: 'Off he walks!' }]], stills: [[0, 1.6], [1.9, 2.4], [a.on - .1, a.off - .1], [go, go + .7], [click + .6, click + 1.6]] }; },
  make(s) { garden(s); s.shown = leaving(s); s.top = 98; Object.assign(s.kid.t.p, s.far(s.kid, 262, 262), { hF: 'grip' }); s.phone = 1; },
  act(s, c) {
    const [a] = c.voices, d = s.dad.t, k = s.kid.t, on = a.on * ms, off = a.off * ms, go = c.go * ms, click = c.click * ms;
    s.at(250, () => d.to(220, { up: 4, lean: 1, hr: 0, mouth: 'glum' }).to(160, { up: 0 })); s.at(500, () => k.to(260, hold(s))); s.at(1250, () => s.think.t.to(280, { s: 1 }));
    s.at(1900, () => k.to(240, { ...s.far(s.kid, 256, 236), ...s.near(s.kid, 304, 186), hN: 'fist', ...HAPPY, hr: -4 })); for (const t of [2250, 2500]) s.at(t, () => k.to(110, { hr: 6 }).to(110, { hr: -3 })); // look: like this
    s.at(on - 220, () => k.to(180, { ...OPEN, mouth: 'smile', ...s.near(s.kid, 326, 262), hN: 'flat' })); s.at(off + 120, () => d.to(150, { ...WIDE, mouth: 'oh', gx: -.4 }).hold(260).to(180, { ...OPEN, mouth: 'smile', hr: 9 })); s.at(off + 620, () => k.to(200, hold(s)));
    s.at(go, () => { s.dad.flip = 1; s.think.t.to(160, { s: 0 }, 'in'); fx.steps(4); d.to(120, { go: 1, hr: 2, gx: -.6 }).to((198 - X0) * 6.9, { x: X0 - 70, ph: (198 - X0) * .0518 }, 'lin'); }); snap(s, click);
    s.at(click + 900, () => k.to(220, { ...s.far(s.kid, 262, 236), ...s.near(s.kid, 326, 262), ...WIDE, mouth: 'oh', gx: -.9 })); s.at(click + 1900, () => k.to(220, { ...OPEN, eN: 'half', eF: 'half', brN: 8, brF: -8, mouth: 'glum', hr: 9 }));
  }, draw: picture };

const RIGHT = { name: 'He smiles', place: 'garden',
  plan(say, W) { const a = say('rin_laugh', 1.5), click = a.off + 1.05; return { voices: [a], click, dur: click + 3, caps: [[0, a.on - .1, { en: 'Father comes back. She tries again.' }], [a.on - .1, click + 3, wordCap(W.rin_laugh)]], stills: [[0, 1.3], [a.on, a.off + .8], [click + .6, click + 1.6]] }; },
  make(s) { garden(s, -80); s.shown = smiling(s); s.top = 62; Object.assign(s.think.t.p, { s: 1 }); Object.assign(s.kid.t.p, s.far(s.kid, 256, 236), { hF: 'grip' }); s.phone = 1; Object.assign(s.dad.t.p, { go: 1 }); },
  act(s, c) {
    const d = s.dad.t, k = s.kid.t, on = c.voices[0].on * ms, off = c.voices[0].off * ms, click = c.click * ms; s.at(0, () => { fx.steps(3); d.to(1000, { x: DAD, ph: 9.42 }, 'lin').to(140, { go: 0 }); });
    s.at(on - 420, () => k.to(200, { ...s.near(s.kid, 304, 186), hN: 'fist' })); s.at(off, () => k.to(140, { ...HAPPY })); s.at(off + 120, () => { d.to(120, { ...WIDE, mouth: 'smile' }).to(200, { ...HAPPY, up: 6, lean: 2, hr: -2, fx: -66, fy: 178, nx: 66, ny: 178 }).to(140, { up: 0 }); s.think.t.to(180, { s: 0 }, 'in'); });
    s.at(off + 480, () => k.to(200, hold(s))); snap(s, click); s.at(click + 1000, () => { k.to(200, { ...s.far(s.kid, 262, 236), ...s.near(s.kid, 326, 262), ...HAPPY }); hop(k, 26); }); s.at(click + 1700, () => hop(k, 26));
  }, draw: picture };

const has = (s, x, y, side) => { const u = Math.floor(s.clock / 130) % 3; on(x, y, side * 30, .9 + u * .1, .9 + u * .1, () => put('ha')); };
const LAUGH = { name: 'The same word, laughing', place: 'garden',
  plan(say, W) { const a = say('rin_laugh', 1.9), dur = a.off + 2.7; return { voices: [a], dur, caps: [[0, a.on - .1, { en: 'And the first photo?' }], [a.on - .1, dur, { yo: W.rin_laugh.display, en: W.rin_laugh.gloss, note: 'A smile or a laugh: one word for both.' }]], stills: [[0, 1.2], [a.on - .1, a.off + .8]] }; },
  make(s) { garden(s, 70); s.gone = leaving(s); s.p = s.thing('', 176, 246, { s: .78, r: -4 }); s.phone = 0; Object.assign(s.dad.t.p, s.far(s.dad, 118, 200), { hF: 'open', ...OPEN, mouth: 'calm', gx: -.8, gy: .7, lean: -4 }); Object.assign(s.kid.t.p, { x: 276 }); Object.assign(s.kid.t.p, s.far(s.kid, 236, 246), { hF: 'open', ...OPEN, gx: -.8, gy: .7 }); },
  act(s, c) {
    const d = s.dad.t, k = s.kid.t, on = c.voices[0].on * ms, off = c.voices[0].off * ms; s.at(700, () => { d.to(140, { ...WIDE, mouth: 'oh' }); k.to(140, { ...WIDE, mouth: 'press' }); s.p.t.to(120, { r: 3 }).to(160, { r: -4 }); });
    s.at(1350, () => { d.set({ ...HAPPY, mouth: 'ha' }); k.set({ ...HAPPY, mouth: 'ha' }); s.ha = 1; }); for (let t = 1400; t < c.dur * ms - 200; t += 420) s.at(t, () => { d.to(130, { hr: -12, lean: 4, up: 4 }).to(130, { hr: 8, lean: -2, up: 0 }); k.to(130, { hr: 10, up: 8 }).to(130, { hr: -4, up: 0 }); s.p.t.to(130, { r: -1 }).to(130, { r: -5 }); });
  },
  draw(s) { shade(s.dad.t.p.x, 347, 34, FLOOR); shade(s.kid.t.p.x, G + 2, 32, FLOOR); draw1(s.dad, 'back'); draw1(s.kid, 'back'); draw1(s.dad, 'arm'); draw1(s.kid, 'arm'); const p = s.p.t.p; photo(s, p.x, p.y, p.r, p.s, s.gone, 98); if (s.ha) { has(s, 22, 74, -1); has(s, 330, 136, 1); } } };

const WALK = { name: 'Now they walk', place: 'garden',
  plan(say, W) { const a = say('rin_to_walk', 1.2), go = a.off + .45; return { voices: [a], go, dur: go + 2.5, caps: [[0, a.on - .1, { en: 'Time to go. Now for the other word.' }], [a.on - .1, go + 2.5, { yo: W.rin_to_walk.display, en: 'Now it is the right one.' }]], stills: [[0, a.off], [go, go + .9]] }; },
  make(s) { garden(s, 92); s.phone = 0; s.kid.flip = 1; Object.assign(s.kid.t.p, { x: 210, ...HAPPY }); Object.assign(s.dad.t.p, { mouth: 'smile' }); },
  act(s, c) {
    const d = s.dad.t, k = s.kid.t, on = c.voices[0].on * ms, go = c.go * ms; s.at(on - 200, () => { k.set({ ...OPEN, mouth: 'smile' }).to(180, { ...s.near(s.kid, 262, 236), hN: 'open' }); }); s.at(go - 200, () => { d.set({ ...HAPPY }); s.kid.flip = -1; k.set({ ...HAPPY, ...s.far(s.kid, 240, 268), ...s.near(s.kid, 184, 268), hN: 'flat' }); });
    s.at(go, () => { fx.steps(8); const far = X1 + 60 - 92, t = far * 7.6; d.to(140, { go: 1 }).to(t, { x: 92 + far, ph: far * .0518 }, 'lin'); k.to(140, { run: .55 }).to(t, { x: 210 + far, ph: far * .062 }, 'lin'); });
  }, draw: picture };

const cards = (s, ids) => { s.cards = {}; for (const id of ids) {
  if (id === 'rin_to_walk') { const a = s.person('dad', 72, 138, .19, { ...HAPPY, go: 1, ph: .35 }, -1); s.cards[id] = () => { shade(72, 139, 22, '#8a5a42'); draw1(a); }; }
  if (id === 'rin_laugh') { const a = s.person('dad', 66, 0, .66, { y: 240, ...HAPPY, gx: -.6, hr: 0 }, -1); s.cards[id] = () => draw1(a); }
} };
const wall = wallOf(cards), LAST = { name: 'The closing line', place: 'garden', plan() { return { voices: [], dur: 5, caps: [], stills: [[0, 2.1]] }; },
  make(s) { garden(s, 84); s.good = smiling(s); s.gone = leaving(s); s.phone = 0; for (const [a, z, y] of [[s.dad, .34, 346 - 321 * .34], [s.kid, .43, G - 184 * .43]]) Object.assign(a.t.p, { s: z, y, ...HAPPY }); s.kid.t.p.x = 284; Object.assign(s.dad.t.p, s.far(s.dad, 124, 226), { hF: 'open' }); Object.assign(s.kid.t.p, s.far(s.kid, 254, 276), { hF: 'open' }); signDown(s); }, act(s) { s.at(1300, () => hop(s.kid.t)); s.at(2300, () => s.dad.t.to(160, { hr: -4 }).to(200, { hr: 7 }).to(160, { hr: 3 })); },
  draw(s) { shade(s.dad.t.p.x, 347, 34, FLOOR); shade(s.kid.t.p.x, G + 2, 32, FLOOR); draw1(s.dad, 'back'); draw1(s.kid, 'back'); draw1(s.dad, 'arm'); draw1(s.kid, 'arm'); photo(s, 146, 236, -5, .52, s.good, 62); photo(s, 226, 256 - s.kid.t.p.up * .4, 5, .52, s.gone, 98); s.drawSign(); } };

export const SHOTS = [WRONG, wall('rin_to_walk', null, 'The mark leans down. So does the voice.', 'Low'), wall('rin_laugh', 'rin_to_walk', 'The mark leans up. The voice climbs.', 'High'), RIGHT, LAUGH, WALK, pairOf(['rin_laugh', 'rin_to_walk'], cards), LAST];

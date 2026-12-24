// "Come Back, Car!": a car has stopped too far away. The mother wants it to come to her, says the word for driving, and off it drives.
// How a shot is written: see shots.js.
import { S, draw1, placeIn, put1, shade, EASED } from './stage.js';
import { fx } from './sound.js';
import { CLOSING, FACE, HAPPY, OPEN, WIDE, card, fullCap, hop, label, lettering, signText, voiceLine, wallOf, wordCap } from './parts.js';
import { pairOf, signDown } from './pair.js';
const G = 326, ROAD = 368, SMOKE = '#6b625a', ms = 1000;

function street(s, carX, rider) {
  s.mum = s.person('mum', 58, G, .39, { mouth: 'calm', gx: -.8, bend: -1 }, -1); s.speaker = s.mum;
  s.dad = s.person('dad', 32, 0, .4, { y: -14, mouth: 'smile', gx: -.8 }, -1); s.car = s.thing('', carX, ROAD, { s: .86, up: 0, tilt: 0, w: 0 });
  if (rider) { Object.assign(s.mum.t.p, { x: -30, y: -14, s: .4 }); s.inside = 1; } s.bagA = s.thing('bagA', 98, G + 2); s.bagB = s.thing('bagB', 126, G + 4); s.think = s.thing('', 128, 48, { s: 0 }); s.puffs = [0, 1, 2].map(() => s.thing('puff', 0, 0, { a: 0, s: .4 }));
}
const seats = (s) => () => { if (s.inside) draw1(s.mum); draw1(s.dad); };
const roll = (s, ms, x, e) => { const from = s.car.t.p.x; s.car.t.to(ms, { x, w: s.car.t.p.w + (x - from) * 2.3 }, e); };
const dust = (s, x) => s.puffs.forEach((q, i) => { q.t.set({ x: x + i * 16, y: ROAD - 14, a: 1, s: .5 }).to(500 + i * 90, { x: x - 34 - i * 6, y: ROAD - 30 - i * 9, s: 1.15 }, 'out').set({ a: 0 }); });
const bubble = (s) => { const p = s.think.t.p; if (p.s > .02) on(p.x, p.y, p.r, p.s, p.s, () => { g.imageSmoothingQuality = 'high'; put('think'); drawCar({ x: 10, y: 16, s: .22, up: 0, tilt: 0, w: 0 }); on(-31, 17, 0, .4, .4, () => put('bagA')); }); }; // what she wants: the car beside her bags
function picture(s) {
  if (!s.inside) { shade(58, G + 1, 40, '#8f8a80'); draw1(s.mum); } for (const b of [s.bagA, s.bagB]) if (!s.loaded) { if (b.t.p.y > G - 6) shade(b.t.p.x, G + 3, 18, '#8f8a80'); put1(b); }
  const c = s.car.t.p, buzz = s.off ? 0 : Math.sin(s.clock / 26) * .5; shade(c.x, ROAD + 1, 126 * c.s, '#3f3a37'); if (s.loaded) for (const [n, x] of [['bagA', -22], ['bagB', 14]]) on(c.x + x, c.y - (166 + c.up) * c.s, 0, 1, 1, () => put(n)); drawCar({ ...c, up: c.up + buzz }, seats(s)); s.puffs.forEach(put1); if (!s.inside) bubble(s);
}
/** Come here: an arm out, the hand scooping towards herself. */
const beckon = (s, t0, n) => { for (let i = 0; i < n; i++) s.at(t0 + i * 420, () => s.mum.t.to(190, { ...s.far(s.mum, 138, 152), hF: 'up', lean: -4 }, 'io').to(200, { ...s.far(s.mum, 104, 138), lean: 1 }, 'io')); };

const WRONG = { name: 'She wants the car to come', place: 'road',
  plan(say, W) { const a = say('wa_drive', 3.1), go = a.off + .95; return { voices: [a], go, dur: go + 3, caps: [[.2, a.on - .1, { en: 'The car has stopped too far away.' }], [a.on - .1, go + .7, wordCap(W.wa_drive)], [go + .7, go + 3, { yo: W.wa_drive.display, en: 'Off he drives!' }]], stills: [[0, 2.2], [a.on - .1, a.off - .1], [go + .3, go + .75], [go + 1.2, go + 2.2]] }; },
  make(s) { street(s, X0 - 120); },
  act(s, c) {
    const [a] = c.voices, m = s.mum.t, d = s.dad.t, on = a.on * ms, off = a.off * ms, go = c.go * ms;
    s.at(60, () => { fx.motor(1); roll(s, 1050, 292, 'out'); m.to(300, { ...s.far(s.mum, 116, 92), hF: 'open', gx: -.8, ...OPEN, mouth: 'smile' }).hold(300).to(200, { ...WIDE, mouth: 'oh' }); }); s.at(780, () => { fx.brake(); s.car.t.p; }); s.at(1150, () => { s.dad.flip = 1; d.to(200, { gx: -.8, mouth: 'smile' }); });
    s.at(1500, () => { m.to(220, { ...s.far(s.mum, 98, 188), ...OPEN, mouth: 'calm', gy: -.7, hF: 'flat' }); s.think.t.to(280, { s: 1 }); }); beckon(s, 2120, 2); s.at(on - 100, () => m.to(200, { ...s.far(s.mum, 134, 150), hF: 'up', gx: -.9, gy: 0, lean: -5 }));
    s.at(off + 80, () => d.to(140, { ...WIDE, mouth: 'oh' }).hold(240).set({ ...HAPPY }).to(120, { hr: -6 }).to(120, { hr: 8 }).to(120, { hr: 2 })); s.at(go - 130, () => { s.dad.flip = -1; });
    s.at(go, () => { fx.motor(1.2); s.car.t.to(120, { tilt: -3 }); roll(s, 1000, X1 + 190, 'in'); dust(s, 196); }); s.at(go + 260, () => dust(s, 226)); s.at(go + 420, () => { fx.rush(); m.to(160, { ...WIDE, mouth: 'oh', lean: 4, ...s.far(s.mum, 148, 168), hF: 'open' }, 'out'); });
    s.at(go + 1350, () => { m.to(260, { ...OPEN, eN: 'half', eF: 'half', mouth: 'glum', brN: 8, brF: -8, lean: 0, ...s.far(s.mum, 94, 190), hF: 'flat', gx: -.2 }); s.think.t.to(110, { r: -9 }).to(110, { r: 9 }).to(110, { r: 0 }); });
  }, draw: picture };

const AGAIN = { name: 'The wrong word again', place: 'road',
  plan(say, W) { const a = say('wa_drive', 2), go = a.off + .5; return { voices: [a], go, dur: go + 2.6, caps: [[0, a.on - .1, { en: 'Round he comes again.' }], [a.on - .1, go + .5, wordCap(W.wa_drive)], [go + .5, go + 2.6, { yo: W.wa_drive.display, en: 'Off he drives again!' }]], stills: [[0, 1.5], [a.on - .1, a.off - .1], [go + .2, go + .6], [go + 1.1, go + 2]] }; },
  make(s) { street(s, X0 - 120); Object.assign(s.think.t.p, { s: 1 }); },
  act(s, c) {
    const m = s.mum.t, d = s.dad.t, on = c.voices[0].on * ms, off = c.voices[0].off * ms, go = c.go * ms; s.at(100, () => { fx.motor(.9); roll(s, 950, 292, 'out'); m.set({ ...WIDE, mouth: 'smile' }); }); s.at(780, () => fx.brake()); s.at(1050, () => { s.dad.flip = 1; });
    s.at(1150, () => m.set({ ...OPEN, gx: -.9 }).to(170, { ...s.far(s.mum, 142, 140), hF: 'up', lean: -7 }, 'io').to(170, { ...s.far(s.mum, 100, 128), lean: 2 }, 'io').to(170, { ...s.far(s.mum, 142, 140), lean: -7 }, 'io').to(170, { ...s.far(s.mum, 100, 128), lean: 2 }, 'io').to(150, { ...s.far(s.mum, 140, 146), lean: -7 }, 'io'));
    s.at(off + 40, () => d.set({ ...HAPPY }).to(100, { hr: -8 }).to(100, { hr: 9 }).to(100, { hr: 2 })); s.at(go - 100, () => { s.dad.flip = -1; }); s.at(go, () => { fx.motor(.9); s.car.t.to(90, { tilt: -5 }); roll(s, 760, X1 + 190, 'in'); dust(s, 196); }); s.at(go + 200, () => dust(s, 226));
    s.at(go + 380, () => { fx.rush(); m.to(130, { ...WIDE, mouth: 'oh', lean: 8, ...s.far(s.mum, 150, 160), hF: 'open' }, 'out').to(200, { lean: 0 }); s.bagB.t.to(200, { r: 78, x: 140, y: G + 2 }, 'in'); }); s.at(go + 560, () => fx.soft());
    s.at(go + 1250, () => { m.to(240, { ...OPEN, eN: 'shut', eF: 'shut', mouth: 'glum', ...s.far(s.mum, 82, 96), hF: 'flat', hr: 10 }); s.think.t.to(110, { r: -9 }).to(110, { r: 9 }).to(110, { r: 0 }); }); // a hand to her forehead
  }, draw: picture };

const RIGHT = { name: 'The car comes', place: 'road',
  plan(say, W) { const a = say('wa_come', 1), go = a.off + .35, stop = go + 1.15; return { voices: [a], go, stop, dur: stop + 2.4, caps: [[0, a.on - .1, { en: 'She tries again.' }], [a.on - .1, stop + 2.4, wordCap(W.wa_come)]], stills: [[0, a.on], [a.on, a.off - .1], [stop - .2, stop + .5], [stop + 1, stop + 1.7]] }; },
  make(s) { street(s, X1 + 190); s.dad.flip = 1; Object.assign(s.think.t.p, { s: 1 }); },
  act(s, c) {
    const m = s.mum.t, d = s.dad.t, on = c.voices[0].on * ms, go = c.go * ms, stop = c.stop * ms;
    s.at(on - 420, () => m.to(200, { ...s.far(s.mum, 138, 148), hF: 'up', lean: -6, gx: -.9 }, 'io').to(200, { ...s.far(s.mum, 104, 134), lean: 0 }, 'io').to(200, { ...s.far(s.mum, 138, 148), lean: -6 }, 'io').to(220, { ...s.far(s.mum, 102, 132), lean: 0 }, 'io'));
    s.at(go, () => { fx.motor(1.1); roll(s, 1150, 236, 'out'); d.set({ ...HAPPY }); m.to(200, { ...WIDE, mouth: 'smile' }); }); s.at(go + 850, () => fx.brake()); s.at(stop, () => { s.car.t.to(110, { tilt: 2.4 }).to(200, { tilt: 0 }); s.think.t.to(180, { s: 0 }, 'in'); m.set({ ...HAPPY }); hop(m, 34); });
    for (const [b, t, x] of [[s.bagA, stop + 650, -22], [s.bagB, stop + 950, 12]]) s.at(t, () => { fx.soft(); b.t.to(200, { y: 170, x: (b.t.p.x + 236 + x) / 2 }, 'out').to(200, { x: 236 + x, y: ROAD - 143 }, 'in'); m.to(200, { ...s.far(s.mum, 140, 168), hF: 'open' }).to(220, { ...s.far(s.mum, 98, 188) }); }); s.at(stop + 1500, () => { s.car.t.to(90, { up: -4 }).to(140, { up: 0 }); hop(m); });
  },
  draw(s) { // the bags end up on the roof, so here they are painted after the car
    shade(58, G + 1, 40, '#8f8a80'); draw1(s.mum); const c = s.car.t.p; shade(c.x, ROAD + 1, 126 * c.s, '#3f3a37'); for (const b of [s.bagA, s.bagB]) if (b.t.p.y > G - 6) { shade(b.t.p.x, G + 3, 18, '#8f8a80'); put1(b); } drawCar({ ...c, up: c.up + Math.sin(s.clock / 26) * .5 }, seats(s)); for (const b of [s.bagA, s.bagB]) if (b.t.p.y <= G - 6) put1(b); bubble(s); } };

const DRIVE = { name: 'Now he may drive', place: 'road',
  plan(say, W) { const a = say('wa_drive', 1.1), go = a.off + .55; return { voices: [a], go, dur: go + 1.75, caps: [[0, a.on - .1, { en: 'All in. Now for the other word.' }], [a.on - .1, go + 1.75, { yo: W.wa_drive.display, en: 'Now it is the right one.' }]], stills: [[0, a.off], [go, go + .55]] }; },
  make(s) { street(s, 150, 1); s.loaded = 1; Object.assign(s.mum.t.p, { ...HAPPY, gx: -.6 }); },
  act(s, c) {
    const m = s.mum.t, d = s.dad.t, on = c.voices[0].on * ms, off = c.voices[0].off * ms, go = c.go * ms; s.at(on - 300, () => { s.point = 1; m.set({ ...OPEN, mouth: 'smile' }).to(220, { fx: -190, fy: 34, hF: 'open', lean: -4 }); d.to(200, { gx: .8 }); });
    s.at(off + 60, () => { m.set({ ...HAPPY }); d.set({ ...HAPPY }).to(120, { hr: -6 }).to(120, { hr: 8 }).to(120, { hr: 2 }); }); s.at(go, () => { fx.motor(1.6); s.car.t.to(130, { tilt: -3 }); roll(s, 1500, X1 + 200, 'in'); dust(s, 40); }); s.at(go + 300, () => dust(s, 60));
  }, draw: picture };

const cards = (s, ids) => { s.cards = {}; for (const id of ids) {
  if (id === 'wa_come') { const a = s.person('mum', 50, 0, .62, { y: 236, bend: -1, ...HAPPY, gx: -.8 }, -1); Object.assign(a.t.p, s.far(a, 112, 92), { hF: 'up' }); s.cards[id] = () => { draw1(a); }; }
  if (id === 'wa_drive') { const d = s.person('dad', 32, 0, .4, { y: -14, ...HAPPY }, -1); s.cards[id] = () => { on(4, 116, 0, .5, .5, () => put('whoosh')); shade(76, 134, 52, '#8a5a42'); drawCar({ x: 71, y: 133, s: .44, up: 0, tilt: -2, w: 20 }, () => draw1(d)); }; }
} };
const wall = wallOf(cards), LAST = { name: 'The closing line', place: 'road', plan() { return { voices: [], dur: 5, caps: [], stills: [[0, 2.1]] }; },
  make(s) { street(s, -190, 1); s.loaded = 1; for (const a of [s.mum, s.dad]) Object.assign(a.t.p, { ...HAPPY }); signDown(s); }, act(s) { s.at(30, () => { fx.motor(1.4); roll(s, 1500, 182, 'out'); }); s.at(2300, () => { hop(s.car.t, 5, 110); s.mum.t.to(160, { hr: -4 }).to(200, { hr: 7 }); }); }, draw(s) { picture(s); s.drawSign(); } };

export const SHOTS = [WRONG, AGAIN, wall('wa_drive', null, 'The mark leans down. So does the voice.', 'Low'), wall('wa_come', 'wa_drive', 'The mark leans up. So does the voice.', 'High'), RIGHT, DRIVE, pairOf(['wa_come', 'wa_drive'], cards), LAST];

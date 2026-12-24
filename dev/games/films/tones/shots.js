// The nine shots. plan(say, W) sets the times, in seconds from the start of the shot, from the length of each recording and from where the voice
// is in it; make, act and draw are the picture. caps: what is written under it. stills: [from, moment shown], for people who asked for less motion.
import { S, draw1, put1, shade } from './stage.js';
import { fx } from './sound.js';
import { CLOSING, FACE, HAPPY, OPEN, WIDE, card, fullCap, hop, label, lettering, signText, voiceLine, wallOf, wordCap } from './parts.js';
const G = 346;

// ---- the lane: an old man on his chair, a child
function lane(s, kidX = 262) {
  s.eld = s.person('elder', 92, 336, .5, { mouth: 'calm', gx: -.7, nx: 60, ny: 150, fx: -86, fy: 150, bend: -1 }, -1); s.speaker = s.eld;
  s.kid = s.person('kid', kidX, G, .56, { mouth: 'smile', gx: -.7, hr: 2 }); s.think = s.thing('cup', 148, 52, { s: 0 });
}
const bubble = (s) => { const p = s.think.t.p; if (p.s > .02) on(p.x, p.y, 0, p.s, p.s, () => { put('think'); on(0, -2, p.r, .62, .62, () => put(p.cel)); }); };
const ground = (s) => { shade(80, 336, 78); const p = s.kid.t.p; if (p.x < 440) shade(p.x, G + 2, 38); };

const WRONG = { name: 'He wants a drink', place: 'lane',
  plan(say, W) { const a = say('mu_take', 2.4), hit = a.off + 1.15; return { voices: [a], hit, dur: hit + 2.5, caps: [[a.on - .1, hit + 2.5, wordCap(W.mu_take)]], stills: [[0, 1.9], [a.on - .1, a.off - .2], [hit - .1, hit + .9]] }; },
  make(s) { lane(s); Object.assign(s.kid.t.p, s.far(s.kid, 240, 216), s.near(s.kid, 254, 218), { hF: 'open', hN: 'open' }); s.ball = s.thing('ball', 242, 204); },
  act(s, c) {
    const [a] = c.voices, e = s.eld.t, k = s.kid.t, b = s.ball.t, ms = 1000, on = a.on * ms, off = a.off * ms, hit = c.hit * ms;
    for (const t of [250, 1050]) s.at(t, () => { b.to(260, { y: 150, r: 60 }, 'out').to(260, { y: 204, r: 120 }, 'in').do(() => fx.pat()); k.to(260, { gy: -.8, hr: 7 }).to(260, { gy: .5, hr: 2 }); }); // busy with the ball
    s.at(500, () => e.to(260, { ...s.far(s.eld, 104, 206), hF: 'flat', mouth: 'glum', eN: 'half', eF: 'half', lean: 3 }, 'io')); // a dry throat
    s.at(950, () => { s.think.t.to(260, { s: 1 }); e.to(200, { ...OPEN, mouth: 'smile', gx: -.4, gy: -.9 }); });
    s.at(on - 420, () => { e.to(240, { ...s.far(s.eld, 168, 196), hF: 'open', gx: -.9, gy: 0, lean: -5 }); }); s.at(on - 60, () => k.to(140, { gx: -1, gy: -.1, eN: 'wide', eF: 'wide' }));
    s.at(off + 80, () => { k.to(120, { ...HAPPY }); hop(k); }); s.at(off + 520, () => k.to(130, { ...s.far(s.kid, 262, 180), ...s.near(s.kid, 276, 184), lean: 7 }, 'out').to(90, { ...s.far(s.kid, 218, 186), ...s.near(s.kid, 230, 192), lean: -7 }, 'whip').hold(420).to(260, { lean: 0, ...s.far(s.kid, 232, 226), ...s.near(s.kid, 290, 226) }));
    s.at(off + 520, () => b.to(130, { x: 262, y: 166 }, 'out').to(90, { x: 222, y: 172 }, 'lin'));
    const fly = hit - off - 740; s.at(off + 740, () => { fx.flip(); b.to(fly * .5, { x: 186, y: 118, r: -200 }, 'lin').to(fly * .5, { x: 146, y: 208, r: -400 }, 'lin'); e.to(fly * .7, { ...WIDE, mouth: 'oh', ...s.far(s.eld, 162, 210), ...s.near(s.eld, 128, 214), hF: 'open', hN: 'open', lean: 5, gy: -.6 }, 'out'); s.think.t.to(120, { x: 156, y: 46 }); });
    s.at(hit, () => { fx.thump(); s.held = 1; e.to(80, { lean: 9, up: 4 }, 'out').to(160, { lean: 2, up: 0 }); s.think.t.to(90, { s: 1.12 }).to(160, { s: 1 }); });
    s.at(hit + 450, () => { e.to(160, { gy: .9, gx: -.5, mouth: 'press' }); hop(k); }); s.at(hit + 1100, () => { e.to(200, { gy: -.8, gx: -.3, mouth: 'glum', eN: 'half', eF: 'half', brN: 8, brF: -8 }); s.think.t.to(110, { r: -10 }).to(110, { r: 10 }).to(110, { r: 0 }); });
  },
  draw(s) { ground(s); draw1(s.eld); draw1(s.kid); if (s.held) { const p = s.eld.t.p; Object.assign(s.ball.t.p, { x: 146 + (p.lean - 2) * -1, y: 208 - p.up }); } put1(s.ball); if (s.held) draw1(s.eld, 'arm'); bubble(s); } };

const RIGHT = { name: 'The drink comes', place: 'lane',
  plan(say, W) { const a = say('mu_to_drink', .95), go = a.off + .15, back = go + 1.35, sip = back + .75; return { voices: [a], go, back, sip, dur: sip + 1.9, caps: [[a.on - .1, sip + 1.9, wordCap(W.mu_to_drink)]], stills: [[0, a.off - .1], [back - .2, back + .3], [sip, sip + .6]] }; },
  make(s) { lane(s); Object.assign(s.eld.t.p, s.near(s.eld, 122, 246), s.far(s.eld, 168, 200), { hF: 'open' }); s.ball = s.thing('ball', 120, 236); Object.assign(s.think.t.p, { s: 1 }); s.cup = s.thing('cup', 0, 0, { a: 0, s: .62 }); Object.assign(s.kid.t.p, { ...OPEN }); },
  act(s, c) {
    const e = s.eld.t, k = s.kid.t, ms = 1000, off = c.voices[0].off * ms, go = c.go * ms, back = c.back * ms, sip = c.sip * ms;
    s.at(300, () => e.to(200, { ...s.far(s.eld, 160, 186), lean: -4, gx: -.9 })); s.at(off - 80, () => { k.to(110, { eN: 'wide', eF: 'wide', mouth: 'oh', up: 10 }, 'out').to(100, { up: 0 }, 'in').set({ ...HAPPY }); });
    s.at(go + 120, () => { fx.steps(5); s.kid.flip = -1; k.set({ lean: -8, run: 1, ph: 0, ...OPEN, mouth: 'smile' }).to(500, { x: 480, ph: 8 }, 'lin').do(() => { s.kid.flip = 1; s.carry = 1; fx.steps(5); k.p.carry = 1; k.p.fx = -78; k.p.fy = 60; k.p.hF = 'grip'; }).to(back - go - 720, { x: 236, ph: 17 }, 'out').to(110, { run: 0, lean: -5 }, 'out'); });
    s.at(back + 60, () => { e.to(240, { ...s.far(s.eld, 186, 206), hF: 'grip', mouth: 'smile', gx: -.9, gy: .2, eN: 'wide', eF: 'wide' }); s.think.t.to(180, { s: 0 }, 'in'); });
    s.at(back + 380, () => { s.carry = 0; s.taken = 1; fx.plate(); k.set({ hF: 'open' }).to(260, { lean: 0, fx: -46, fy: 100, ...HAPPY }); e.to(sip - back - 440, { ...s.far(s.eld, 126, 172), lean: 0, ...OPEN }, 'io'); });
    s.at(sip, () => { fx.sip(); s.tilt = 1; e.to(200, { ...s.far(s.eld, 122, 166), hr: 12, mouth: 'press', eN: 'shut', eF: 'shut' }).hold(560).set({ ...HAPPY }).to(240, { hr: 3, ...s.far(s.eld, 158, 206), lean: -3 }); }); s.at(sip + 760, () => { s.tilt = 0; hop(k); });
  },
  draw(s) { ground(s); draw1(s.eld); put1(s.ball); const p = s.cup.t.p, who = s.taken ? s.eld : s.kid, q = who.t.p, h = CAST[who.who].hip[1]; p.a = s.carry || s.taken ? 1 : 0; Object.assign(p, { x: q.x + q.fx * q.s * who.flip + (s.taken ? 5 : -5), y: q.y + (q.fy - h) * q.s - 5 - q.up * q.s, r: s.tilt ? -32 : 0 }); draw1(s.kid, 'back'); put1(s.cup); draw1(s.kid, 'arm'); if (s.taken) draw1(s.eld, 'arm'); bubble(s); } };

const KICK = { name: 'The wrong word again', place: 'lane',
  plan(say, W) { const a = say('gba_sweep', 1.5), kick = a.off + .75; return { voices: [a], kick, dur: kick + 2.3, caps: [[a.on - .1, kick + 2.3, wordCap(W.gba_sweep)]], stills: [[0, a.off - .1], [kick - .1, kick + .12], [kick + .7, kick + 1.3]] }; },
  make(s) { lane(s, 250); Object.assign(s.eld.t.p, s.far(s.eld, 142, 214), { hF: 'open' }); s.gift = 1; s.ball = s.thing('ball', 208, 342); },
  act(s, c) {
    const e = s.eld.t, k = s.kid.t, b = s.ball.t, ms = 1000, on = c.voices[0].on * ms, off = c.voices[0].off * ms, hit = c.kick * ms;
    s.at(350, () => { e.to(300, { ...s.far(s.eld, 174, 214), lean: -5, mouth: 'smile', gx: -.8 }); k.to(200, { eN: 'wide', eF: 'wide', gy: .2 }); }); s.at(on - 60, () => k.to(100, { gx: -1, gy: 0 }));
    s.at(off + 60, () => k.to(120, { gy: 1, hr: -3 }).hold(120).set({ ...HAPPY })); s.at(hit - 330, () => k.to(200, { rx: 74, ry: 236, lean: 5, fx: -78, fy: 40, nx: 70, ny: 50, aN: 20 }, 'out').to(130, { rx: -92, ry: 222, lean: 11, aN: -24 }, 'in').hold(260).to(260, { rx: 19, ry: 292, lean: 0, aN: 0, fx: -43, fy: 108, nx: 45, ny: 108 }));
    s.at(hit, () => { fx.thump(); b.to(520, { x: 60, y: -60, r: -500, s: .7 }, 'lin').set({ a: 0 }); e.to(110, { ...WIDE, mouth: 'oh', gx: -.2, gy: -1, hr: 12, lean: 6 }, 'out'); }); s.at(hit + 700, () => { e.to(200, { ...OPEN, hr: 4, gx: -.6, gy: .9, lean: -2, mouth: 'press' }); hop(k); }); s.at(hit + 1350, () => e.to(200, { gx: -.9, gy: 0, mouth: 'glum', brN: 8, brF: -8 }));
  },
  draw(s) { ground(s); if (s.ball.t.p.y > 330) shade(s.ball.t.p.x, 362, 17); draw1(s.eld); draw1(s.kid); put1(s.ball); parcelIn(s, s.eld); draw1(s.eld, 'arm'); } };
function parcelIn(s, a) { const p = a.t.p, h = CAST[a.who].hip[1]; on(p.x + p.fx * p.s * a.flip + 3, p.y + (p.fy - h - p.up) * p.s - 24, 0, .95, .95, () => put('parcel')); }

const GIFT = { name: 'The present is taken', place: 'lane',
  plan(say, W) { const a = say('gba_to_take', .85), take = a.off + .75; return { voices: [a], take, dur: take + 1.9, caps: [[a.on - .1, take + 1.9, wordCap(W.gba_to_take)]], stills: [[0, a.off - .1], [take, take + 1]] }; },
  make(s) { lane(s, 250); Object.assign(s.eld.t.p, s.far(s.eld, 170, 214), { hF: 'open', mouth: 'smile', lean: -5 }); s.gift = { x: 173, y: 190 }; s.g = s.thing('parcel', 173, 190, { s: .95 }); },
  act(s, c) {
    const e = s.eld.t, k = s.kid.t, ms = 1000, off = c.voices[0].off * ms, take = c.take * ms; s.at(off, () => k.to(140, { ...WIDE, mouth: 'oh' }).to(take - off - 200, { x: 226, lean: -5, ...OPEN, mouth: 'smile', fx: -70, fy: 58, nx: -30, ny: 66, bendN: 1, hF: 'open', hN: 'open' }, 'io'));
    s.at(take, () => { fx.soft(); s.g.t.to(280, { x: 214, y: 206 }, 'io'); k.to(280, { x: 240, lean: 2, fx: -58, fy: 74, nx: -30, ny: 82, ...HAPPY }, 'io'); e.to(320, { ...s.far(s.eld, 150, 232), lean: 0, ...HAPPY }); }); s.at(take + 420, () => { hop(k); s.g.t.to(150, { y: 194 }, 'out').to(150, { y: 206 }, 'in'); }); s.at(take + 900, () => { k.to(150, { hr: 9 }).to(150, { hr: -3 }); });
  },
  draw(s) { ground(s); draw1(s.eld); draw1(s.kid, 'back'); put1(s.g); draw1(s.kid, 'arm'); } };

// the four pictures, each 140 x 154
function cardPeople(s, ids) {
  s.cards = {}; const E = (more) => s.person('elder', 52, 0, .62, { y: 236, gx: -.5, bend: -1, ...more }, -1);
  for (const id of ids) {
    if (id === 'mu_take') { const a = E({ mouth: 'smile', eN: 'wide', eF: 'wide', gy: .6, y: 220 }); Object.assign(a.t.p, s.far(a, 114, 122), s.near(a, 72, 128), { hF: 'open', hN: 'open' }); s.cards[id] = () => { draw1(a); on(94, 114, 0, 1, 1.05, () => put('ball')); draw1(a, 'arm'); }; }
    if (id === 'mu_to_drink') { const a = E({ mouth: 'press', eN: 'shut', eF: 'shut', hr: 10 }); Object.assign(a.t.p, s.far(a, 98, 108), { hF: 'grip' }); s.cards[id] = () => { draw1(a); on(90, 98, -26, .74, .74, () => put('cup')); draw1(a, 'arm'); }; }
    if (id === 'gba_sweep') { const a = s.person('kid', 92, 138, .285, { ...HAPPY, rx: -96, ry: 218, lean: 11, fx: -74, fy: 34, nx: 70, ny: 48, aN: -24 }); s.cards[id] = () => { shade(92, 139, 20, '#8a5a42'); draw1(a); on(32, 84, 40, .7, .7, () => put('ball')); }; }
    if (id === 'gba_to_take') { const a = s.person('kid', 82, 0, .6, { y: 182, ...HAPPY, fx: -56, fy: 72, nx: -20, ny: 80, bendN: 1, hF: 'open', hN: 'open' }); s.cards[id] = () => { draw1(a, 'back'); on(56, 136, 0, .95, .95, () => put('parcel')); draw1(a, 'arm'); }; }
  }
}
const wall = wallOf(cardPeople);

const FOUR = { name: 'All four', place: 'four',
  plan(say, W) { const voices = []; let t = 1; for (const id of ['mu_take', 'mu_to_drink', 'gba_sweep', 'gba_to_take']) { const a = say(id, voices.length === 2 ? t + .5 : t); voices.push(a); t = Math.max(a.end - .25, a.off + 1.05); } const dur = voices.at(-1).off + 1.3; return { voices, dur, caps: voices.map((v, i) => [i ? v.on - .15 : 0, i < 3 ? voices[i + 1].on - .15 : dur, fullCap(W[v.id])]), stills: voices.map((v, i) => [i ? v.on - .15 : 0, v.off - .02]) }; },
  make(s) { cardPeople(s, s.c.voices.map((v) => v.id)); },
  draw(s, t) {
    const { W, L, voices } = s.c; voices.forEach((v, i) => {
      const [x, y] = CELL[i], w = W[v.id], lit = t >= v.on - .15 && t < (voices[i + 1]?.on ?? 1e9) - .15, up = lit ? Math.sin(Math.min(1, Math.max(0, (t - v.on + .15) / .3)) * 3.1416) * 3 : 0; if (lit) { g.strokeStyle = T.red; g.lineWidth = 6; g.strokeRect(x + 1, y + 1, 170, 178); }
      card(s, v.id, x + 9, y + 8 - up, .62); g.font = `700 34px ${FACE}`; const tw = g.measureText(w.display).width; lettering(w, x + 133 - tw / 2, y + 60, 34); label(w.english, x + 134, y + 88, 18, '#6d2a1f');
      voiceLine(w, L, { high: y + 124, mid: y + 142, low: y + 160 }, x + 52, 70, t < v.on - .16 || t > v.off + .1 ? 9 : t - v.on, lit, .55);
    });
  } };

export { CLOSING };
const LAST = { name: 'The closing line', place: 'lane',
  plan() { return { voices: [], dur: 5, caps: [], stills: [[0, 2.1]] }; },
  make(s) { lane(s, 256); Object.assign(s.eld.t.p, s.far(s.eld, 154, 216), { hF: 'grip', ...HAPPY }); Object.assign(s.kid.t.p, { ...HAPPY, fx: -58, fy: 76, nx: -26, ny: 84, bendN: 1, hF: 'open', hN: 'open' }); s.sign = s.thing('sign', 16, Math.min(-110, Y0 - 100)); s.ball = s.thing('ball', 178, 352); },
  act(s) { s.sign.t.hold(200).to(420, { y: 6 }); s.at(420, () => fx.soft()); s.at(1300, () => hop(s.kid.t)); s.at(2300, () => s.eld.t.to(160, { hr: -4 }).to(200, { hr: 7 }).to(160, { hr: 3 })); },
  draw(s) { ground(s); draw1(s.eld); on(158, 210, 0, .62, .62, () => put('cup')); draw1(s.eld, 'arm'); draw1(s.kid, 'back'); on(s.kid.t.p.x - 28, 212 - s.kid.t.p.up * .56, 0, .95, .95, () => put('parcel')); draw1(s.kid, 'arm'); shade(178, 370, 17); put1(s.ball); put1(s.sign); signText(s.sign.t.p.y); } };

export const SHOTS = [WRONG, wall('mu_take', null, 'The mark leans up. So does the voice.', 'High'), wall('mu_to_drink', 'mu_take', 'No mark: the voice stays in the middle.', 'Middle'), RIGHT, KICK,
  wall('gba_sweep', null, 'The mark leans up: a high voice.', 'High again'), wall('gba_to_take', 'gba_sweep', 'The mark leans down. So does the voice.', 'Low'), GIFT, FOUR, LAST];

// What happens in a word film. One template is one small act in three beats that run on without a cut, unless `then` changes the place for the third:
//   make(s)  who and what is there         see(s)  beat 1: it is there, and the word is said
//   use(s)   beat 2: it does what it does  say(s)  beat 3: the whole recorded sentence, acted. s.on(i): ms at which word i of it is said
//   len      ms beat 2 needs at least; hit: ms into beat 2 at which the word is said again, on the action; tail: ms to stay after the sentence
//   still    ms into each beat of the picture that stands for it when the reader has asked for less movement (and the thumbnail: the middle one)
// s.who is the film's actor. Times are ms. A picture is 360 x 380 units; children stand on 350, half size. Nobody bares teeth.
import { S, calm, draw1, near, put1, shade } from './stage.js';
import { fx } from './sound.js';
import { hop, nod, HAPPY, PLAIN, GLUM, DOWN, steam, bed, inBed, dogMat } from './acting.js';
export const PLACES = { street: 'lane', yard: 'door', sitting: 'hall', table: 'kitchen', night: 'night', bath: 'bath', washing: 'wash' };
const G = 352, K = .56, SMILE = { ...PLAIN, mouth: 'smile' }, HOME = 312 - 128;
// f, n: far and near hand to a place in the picture; ox: where its owner will be standing by then, if on the way
const from = (s, a, x, y, ox) => { const p = a.t.p, was = p.x; p.x = ox ?? was; const q = s.reach(a, x, y); p.x = was; return q; };
const f = (s, a, x, y, ox) => { const [fx, fy] = from(s, a, x, y, ox); return { fx, fy }; }, n = (s, a, x, y, ox) => { const [nx, ny] = from(s, a, x, y, ox); return { nx, ny }; };
const child = (s, who, x, more = {}, flip = 1, k = K, ground = G) => s.person(who, x, ground, k, { ...SMILE, ...more }, flip);
const adult = (s, who, x, more = {}, k = .52) => s.person(who, x, G, k, { ...SMILE, gx: -.7, gy: .4, go: 0, ...more }, -1);
const ats = (a) => { const p = a.t.p; if (a.who === 'dad' && p.go) stride(p); shade(p.x, a.floor ?? G + 2, 76 * p.s); draw1(a); };
const other = (w) => (w === 'kid' ? 'boy' : 'kid');
const rest = (a) => ({ ...standing(a.who), x: a.t.p.x, y: a.t.p.y, s: a.t.p.s, wear: a.t.p.wear, ...SMILE });
// at the table: somebody behind it, waist up, bigger
const diner = (s, x = 180, more = {}) => s.person(s.who, x, 0, .66, { y: 292, wear: s.who === 'kid' ? 'yellow' : 'play', ...SMILE, gx: -.1, gy: .8, fx: -44, fy: 100, nx: 46, ny: 100, ...more });
const spoonful = (s, t, to, bowl) => { const [a, b] = s.reach(s.a, bowl[0], bowl[1]); s.a.t.to(t * .3, { fx: a, fy: b, lean: -6, gy: 1, holdR: -50, mouth: to }, 'io').to(t * .28, { fx: -22, fy: 6, lean: 2, holdR: 62, mouth: 'oh', gy: .6 }, 'out').to(t * .1, { fx: -14, fy: 0, holdR: 78 }, 'io').set({ mouth: 'press', eN: 'happy', eF: 'happy' }).to(t * .1, { fx: -34, fy: 34 }, 'io').to(t * .11, { hr: 9 }, 'io').to(t * .11, { hr: 2 }, 'io'); };
const sip = (s, hold) => { const a = s.a, c = s.cup.t, [u, v] = s.reach(a, 158, 306), [m, w] = s.reach(a, 162, 226); a.t.to(300, { fx: u, fy: v, hF: 'grip', gy: 1, lean: -5 }, 'io').to(420, { fx: m, fy: w, lean: 4, hr: 14, gy: .4, mouth: 'oh' }, 'io').set({ eN: 'shut', eF: 'shut' }).hold(hold).to(420, { fx: u, fy: v, lean: -3, hr: 2 }, 'io').set({ mouth: 'beam', eN: 'happy', eF: 'happy' }).to(260, { fx: -50, fy: 70, hF: 'open', lean: 0 }, 'io'); c.hold(300).to(420, { x: 164, y: 224, r: 40, s: .74 }, 'io').to(hold, { r: 74 }, 'lin').to(420, { x: 180, y: 326, r: 0, s: 1 }, 'io').do(() => fx.plate()); };
const cupDraw = (s) => { draw1(s.a, 'back'); near(); if (s.plate) put1(s.plate); if (s.cup.t.busy) { draw1(s.a, 'arm'); put1(s.cup); const p = s.a.t.p; } else { put1(s.cup); draw1(s.a, 'arm'); } };
// a door of its own in the sitting room, whose leaf swings: open 0 to 1
const doorway = (s, x = 226) => { s.dr = s.thing('dframe', x, 306, { open: 0, sh: 0 }); }, drawDoor = (s, inside) => { const p = s.dr.t.p; on(p.x + p.sh, p.y, 0, 1, 1, () => { put('dframe'); }); if (p.open > .02) inside?.(); on(p.x - 42 + p.sh, p.y, 0, Math.max(.12, 1 - p.open * .8), 1, () => g.transform(1, -.16 * p.open, 0, 1, 0, 0) || put('dleaf')); };
const chairUp = (s, x = 196) => { s.ch = s.thing('chair', x, G, { s: 1.06 }); }, SEAT = { up: 0, lap: 1, lx: -88, ly: 214, rx: -72, ry: 220, kF: 1, kN: 1 }, sitAt = (s, a, ms = 340) => { const x = s.ch.t.p.x; a.t.to(180, { x: x - 6, lean: -14, gy: .9 }, 'io').set({ lap: 1 }).to(ms, { ...SEAT, y: G - 70, x: x - 2, lean: 2 }, 'back').do(() => fx.soft()).to(160, { gy: .1, ...HAPPY, mouth: 'smile', fx: -48, fy: 104, nx: 22, ny: 108 }, 'io'); };
const beckon = (s, a, times) => { a.t.set({ mouth: 'smile' }).to(220, { ...f(s, a, a.t.p.x + 62, 172), hF: 'up', lean: -8 }, 'back'); for (let i = 0; i < times; i++) a.t.to(150, { ...f(s, a, a.t.p.x + 44, 156) }, 'io').to(170, { ...f(s, a, a.t.p.x + 66, 178) }, 'io'); };
const runTo = (a, x, ms, turns, more = {}) => { a.t.set({ run: 1, lean: -8, hF: 'fist', hN: 'fist', ph: 0 }).to(ms, { x, ph: turns * 6.283 }, 'lin').to(140, { run: 0, lean: 0, ...standing(a.who), x, y: a.t.p.y, s: a.t.p.s, wear: a.t.p.wear, ...SMILE, ...more }, 'out'); };
const walkTo = (a, x, ms, turns) => { const w = a.t.p.wear, y = a.t.p.y, k = a.t.p.s; a.t.set({ run: .55, lean: -2, ph: 0 }).to(ms, { x, ph: turns * 6.283 }, 'lin').to(160, { run: 0 }, 'out'); };
const barkNow = (s, x, y, times) => { for (const t of times) s.at(t, () => { fx.bark(); s.dg.t.to(60, { hr: 16, up: 16, ear: -10 }, 'out').to(130, { hr: 6, up: 0, ear: 4 }, 'in'); s.bk.t.cut().set({ a: 1, s: .5, x: x + 8, y }).to(90, { s: 1.5, x: x - 6 }, 'out').hold(130).to(70, { s: 0 }, 'in'); }); };
const fall = (s, a, x0, x1) => { const y = G - HOME * K; a.t.set({ x: x0, y, ph: 0, run: 1, rot: 0, lap: 0, lean: -10, feet: 1, ...SMILE, lx: -18, ly: 292, rx: 19, ry: 292, up: 0 }).to(620, { x: x1 + 30, ph: 11 }, 'lin').set({ mouth: 'oh', eN: 'wide', eF: 'wide', hF: 'open', hN: 'open' }).to(80, { run: 0, fx: -84, fy: -20, nx: -40, ny: -40, bendN: 1 }, 'lin').to(250, { rot: -82, x: x1, y: G - 14, lean: 0 }, 'in').do(() => { fx.thump(); s.puff.t.set({ x: x1 - 50, y: G - 6, a: 1, s: .4 }).to(420, { s: 1.6 }, 'out').to(200, { s: 0 }, 'in'); }).set({ mouth: 'wince', eN: 'squeeze', eF: 'squeeze' }).to(90, { y: G - 22 }, 'out').to(90, { y: G - 14 }, 'in').hold(560).set({ bendN: -1 }).to(280, { x: x1 + 16, y: G - 12, rot: 0, lean: 6, ...DOWN, feet: 1, run: 0, fx: -30, fy: 116, nx: 62, ny: 128, hF: 'flat', hN: 'flat', hr: 10, ...GLUM, gx: -.2, gy: .9 }, 'back'); };
const scrub = (s, a, n1) => { a.t.set({ fx: -52, fy: 40, nx: 54, ny: 72, bend: 1, bendN: -1 }); for (let i = 0; i < n1; i++) a.t.to(170, { fx: -34, fy: -92, nx: 44, ny: -88, hF: 'flat', hN: 'flat', hr: 10, ...HAPPY }, 'io').to(150, { fx: -46, nx: 30, hr: 0 }, 'io'); }, splash = (a, n1) => { a.t.to(220, { fx: -78, fy: 92, nx: 62, ny: 82, hF: 'open', hr: 4 }, 'back'); for (let i = 0; i < n1; i++) a.t.do(() => fx.splash()).to(110, { fy: 64, ny: 58 }, 'out').to(120, { fy: 98, ny: 88 }, 'in'); };
const bubbles = (s) => s.bub.forEach((b, i) => b.t.cut().hold(i * 230).set({ y: 286, a: 1 }).to(1900 + i * 200, { y: 60 - i * 12 }, 'out').set({ a: 0 }));
const rubs = (s, a, x, times) => { for (let i = 0; i < times; i++) a.t.to(150, { ...f(s, a, x - 16, 300), ...n(s, a, x + 14, 292), lean: -8 }, 'io').to(150, { ...f(s, a, x - 4, 292), ...n(s, a, x + 2, 302), lean: -3 }, 'io'); };
const dance = (a, bars, beat = 230) => { const y = 292; for (let i = 0; i < bars; i++) a.t.to(beat, { up: 10, hx: -7, lean: -7, fx: -114, fy: -34, nx: 58, ny: 66, bend: -1, bendN: -1, hF: 'fist', hN: 'fist', lx: -34, ly: 262, rx: 20, ry: y, hr: -6, ...HAPPY }, 'out').to(beat, { up: 0, ly: y }, 'in').to(beat, { up: 10, hx: 7, lean: 7, fx: -58, fy: 66, nx: 108, ny: -34, bend: 1, bendN: 1, lx: -20, rx: 36, ry: 262, hr: 9 }, 'out').to(beat, { up: 0, ry: y }, 'in'); };
const laugh = (a, times) => { a.t.to(160, { ...HAPPY, hr: 12, lean: 6, fx: -10, fy: 78, nx: 14, ny: 84, hF: 'flat', hN: 'flat' }, 'back'); for (let i = 0; i < times; i++) a.t.to(95, { up: 7, hr: 16 }, 'out').to(95, { up: 0, hr: 9 }, 'in'); };
const wave = (s, a, times) => { a.t.to(200, { fx: -78, fy: -36, hF: 'open', rF: -100, bend: -1, ...HAPPY }, 'back'); for (let i = 0; i < times; i++) a.t.to(130, { rF: -70, fx: -88 }, 'io').to(130, { rF: -120, fx: -66 }, 'io'); };

export const ACTS = {
  eat: { len: 3300, hit: 700, tail: 900, still: [500, 700, 900],
    make(s) { s.a = diner(s, 180, { hold: 'kspoon', hF: 'fist', holdR: -10, fx: -50, fy: 70 }); s.bowl = s.thing('bowl', 170, 330, { s: 1.15, hot: 1.2 }); }, lively: () => !calm,
    see(s) { spoonful(s, 1500, 'smile', [158, 318]); },
    use(s) { for (let i = 0; i < 2; i++) spoonful(s, 1400, 'smile', [158, 318]); },
    say(s) { s.bowl.t.set({ cel: 'bowl0', hot: 0 }); s.a.t.set({ ...SMILE, grain: 1 }).to(200, { fx: -72, fy: -8, holdR: -14, hr: 10, lean: 0, ...HAPPY }, 'back'); for (let i = 0; i < 5; i++) s.a.t.to(130, { nx: 16, ny: 92, rN: 172 }, 'io').to(130, { nx: 2, ny: 102 }, 'io'); },
    draw(s) { draw1(s.a, 'back'); near(); put1(s.bowl); const p = s.bowl.t.p; steam(s, p.x, p.y - 36, p.hot, s.clock); draw1(s.a, 'arm'); } },
  drink: { len: 2700, hit: 760, tail: 2300, still: [400, 1050, 1900],
    make(s) { s.a = diner(s); s.cup = s.thing('cup', 180, 326, { s: 1 }); },
    see(s) { hopThing(s.cup, 326); }, use(s) { sip(s, 900); },
    say(s) { const c = s.cup.t; c.set({ x: 292 }); s.a.t.set({ ...PLAIN, mouth: 'calm', gx: .9, gy: .8, fx: -44, fy: 100 }).to(260, { ...n(s, s.a, 268, 296), hN: 'open', lean: 9, brN: 8, brF: -8 }, 'back'); s.at(s.on(2) + 250, () => { c.to(320, { x: 180 }, 'out'); s.a.t.cut().to(320, { lean: 0, nx: 46, ny: 100, gx: -.1, ...SMILE }, 'io'); sip2(s); }); },
    draw: cupDraw },
  cup: { len: 2700, hit: 760, tail: 1100, still: [400, 1050, 700],
    make(s) { s.a = diner(s); s.cup = s.thing('cup', 180, 326, { s: 1 }); s.plate = s.thing('plate', 60, 334, { a: 0, s: 1.1 }); },
    see(s) { hopThing(s.cup, 326); }, use(s) { sip(s, 900); },
    say(s) { s.plate.t.set({ x: -60, a: 1 }).to(420, { x: 100 }, 'out').do(() => fx.plate()); s.a.t.to(200, { gx: -.4, gy: 1, ...SMILE }); s.at(s.on(2), () => { s.a.t.to(200, { ...f(s, s.a, 160, 318), hF: 'grip', lean: -6 }, 'io').to(260, { ...f(s, s.a, 172, 318) }, 'io').to(260, { fx: -50, fy: 80, hF: 'open', ...HAPPY, mouth: 'smile', lean: 0 }, 'io'); s.cup.t.hold(200).to(260, { x: 194 }, 'io').do(() => fx.plate()); }); },
    draw: cupDraw },
  hot: { len: 2600, hit: 900, tail: 700, still: [600, 1000, 1500],
    make(s) { s.a = diner(s, 214, { hold: 'kspoon', hF: 'fist', holdR: -10, fx: -52, fy: 70 }); s.bowl = s.thing('bowl', 146, 326, { s: 1.18, hot: 3 }); s.w = s.thing('whoosh', 200, 240, { a: 0, s: .4 }); }, lively: () => !calm,
    see(s) { hopThing(s.bowl, 326); s.a.t.to(300, { gx: -.7, gy: .9 }); },
    use(s) { s.a.t.to(420, { ...f(s, s.a, 158, 304), lean: -10, gy: 1 }, 'out').to(110, { fx: -36, fy: 40, lean: 8, eN: 'wide', eF: 'wide', mouth: 'oh', hr: 16, up: 8, nx: 70, ny: 10, hN: 'open' }, 'whip').to(120, { up: 0 }, 'in'); for (let i = 0; i < 4; i++) s.a.t.to(110, { nx: 84, rN: -40 }, 'io').to(110, { nx: 62, rN: -100 }, 'io'); s.a.t.set({ rN: null }).to(240, { nx: 46, ny: 100, hN: 'flat', lean: 0, hr: 4, ...PLAIN, mouth: 'press' }, 'io'); },
    say(s) { s.a.t.to(300, { gx: -.7, gy: 1 }); for (let i = 0; i < 3; i++) s.at(1900 + i * 1100, () => { fx.blow(); s.a.t.to(110, { mouth: 'puff', hr: 10, lean: 3 }, 'out').to(130, { mouth: 'oh', hr: -4, lean: -12, eN: 'half', eF: 'half' }, 'out').hold(280).to(200, { mouth: i > 1 ? 'beam' : 'press', hr: 6, lean: 0, eN: 'open', eF: 'open' }); s.w.t.set({ a: 1, x: 196, y: 236, s: .4 }).to(360, { x: 150, y: 286, s: .6 }, 'out').set({ a: 0 }); s.bowl.t.to(500, { hot: 2 - i }, 'out'); }); },
    draw(s) { draw1(s.a, 'back'); near(); put1(s.bowl); const p = s.bowl.t.p; for (const d of p.hot > 1.4 ? [-24, 22] : [0]) steam(s, p.x + d, p.y - 38, p.hot, s.clock + d * 20); put1(s.w); draw1(s.a, 'arm'); } },
  sleep: { len: 2900, hit: 1300, tail: 1100, still: [300, 2300, 700],
    make(s) { bed(s); s.mum = s.person('mum', 84, 336, .5, { ...SMILE, gx: -.7, gy: .7, lean: -8, x: -120 }, -1); },
    see(s) { s.kid.t.set({ eN: 'half', eF: 'half', mouth: 'oh' }).to(300, { hr: 12 }, 'io').hold(500).to(300, { hr: 2 }, 'io').set({ mouth: 'calm' }); },
    use(s) { const k = s.kid.t; k.set({ eN: 'half', eF: 'half' }).hold(300).set({ mouth: 'oh', eN: 'squeeze', eF: 'squeeze' }).to(400, { hr: 14 }, 'io').hold(200).set({ eN: 'shut', eF: 'shut', mouth: 'calm' }).to(400, { hr: 6 }, 'io'); s.dg.t.hold(1500).to(80, { ear: 14 }).to(90, { ear: 0 }); s.zz = 1; s.zs = s.clock + 900; },
    say(s) { s.mum.t.to(520, { x: 104 }, 'out').to(260, { ...f(s, s.mum, 176, 214, 104), rF: 6, lean: -14 }, 'io'); for (let i = 0; i < 3; i++) s.mum.t.to(240, f(s, s.mum, 196, 218, 104), 'io').to(240, f(s, s.mum, 174, 212, 104), 'io'); },
    draw(s) { if (s.mum.t.p.x > -110) draw1(s.mum, 'back'); inBed(s); if (s.zz && s.clock > s.zs) for (let i = 0; i < 3; i++) { const u = ((s.clock - s.zs) / 2600 + i / 3) % 1; on(262 + u * 30, 176 - u * 80, 8, .5 + u * .7, .5 + u * .7, () => { g.globalAlpha = Math.min(1, u * 5, (1 - u) * 4); put('zed'); g.globalAlpha = 1; }); } if (s.mum.t.p.x > -110) draw1(s.mum, 'arm'); dogMat(s); } },
  pillow: { len: 2900, hit: 700, tail: 900, still: [400, 900, 1400],
    make(s) { s.dad = adult(s, 'dad', 96, { ...SMILE, gy: .7 }, .5); s.pl = s.thing('pillow', 172, 170, { s: 1.15 }); },
    carry(s, x, y, ms) { s.pl.t.to(ms, { x, y }, 'io'); s.dad.t.to(ms, { ...f(s, s.dad, x + 6, y + 26), ...n(s, s.dad, x - 40, y + 18), hF: 'flat', hN: 'flat' }, 'io'); },
    see(s) { this.carry(s, 172, 178, 10); this.carry(s, 172, 162, 300); this.carry(s, 172, 178, 260); },
    use(s) { fx.flap(); for (let i = 0; i < 3; i++) { s.pl.t.to(120, { sx: .84 }, 'out').do(() => fx.soft()).to(180, { sx: 1.06 }, 'back'); s.dad.t.to(120, { ...f(s, s.dad, 196, 194), ...n(s, s.dad, 146, 190), up: 4 }, 'out').to(180, { ...f(s, s.dad, 210, 198), ...n(s, s.dad, 130, 192), up: 0 }, 'back'); } s.dad.t.hold(60).to(260, { hr: -14, ...HAPPY, mouth: 'smile' }, 'io').hold(700).to(200, { ...SMILE, hr: 4 }); s.pl.t.hold(60).to(260, { y: 150, x: 160 }, 'io').hold(700).to(200, { y: 178, x: 172 }); },
    say(s) { s.at(s.on(2), () => { this.carry(s, 200, 150, 260); s.dad.t.to(10, { lean: -4 }); s.pl.t.to(420, { x: 262, y: 218, r: -4 }, 'io').do(() => { fx.soft(); }); s.dad.t.to(420, { ...f(s, s.dad, 238, 214, 126), ...n(s, s.dad, 206, 214, 126), lean: -14, x: 126 }, 'io'); for (let i = 0; i < 2; i++) { s.dad.t.to(130, f(s, s.dad, 244, 200, 126), 'io').to(130, f(s, s.dad, 246, 208, 126), 'io'); } s.dad.t.to(300, { lean: 0, fx: -57, fy: 180, nx: 59, ny: 180, ...HAPPY, mouth: 'smile' }, 'io'); }); },
    draw(s) { on(-6, 224, 0, 1, 1, () => put('blanket')); draw1(s.dad, 'back'); put1(s.pl); draw1(s.dad, 'arm'); } },
  dog: { len: 2700, hit: 300, tail: 1000, still: [500, 60, 900],
    make(s) { s.dg = s.dog(186, 358, .82, { st: 'sit' }); s.bk = s.thing('bark', 90, 210, { a: 0 }); s.ball = s.thing('ball', -40, 340, { a: 0, s: 1.2 }); },
    see(s) { s.dg.t.set({ x: 420, st: 'stand', run: 1, ph: 0, tongue: 1 }).to(700, { x: 186, ph: 14 }, 'out').to(80, { run: 0 }).set({ st: 'sit', eyes: 'happy' }).hold(400).set({ eyes: 'open' }); },
    use(s) { s.dg.t.set({ tongue: 0, st: 'stand' }); barkNow(s, 74, 218, [40, 330]); s.at(1100, () => { s.dg.t.set({ run: 1, tongue: 1 }).to(420, { ph: s.dg.t.p.ph + 9 }, 'lin').to(100, { run: 0 }); hop(s.dg, 2, 46, 170); s.dg.t.set({ st: 'sit', eyes: 'happy' }); }); },
    say(s) { s.dg.t.set({ tongue: 0, eyes: 'open' }).hold(120).set({ st: 'curl' }).to(120, { hr: 4 }).hold(120).set({ eyes: 'shut' }).to(200, { hr: 0 }); s.dg.wag = 0; s.zs = s.clock + 500; },
    draw(s) { shade(s.dg.t.p.x, 360, 74); draw1(s.dg); put1(s.bk); if (s.zs && s.clock > s.zs) zeds(s, 92, 268); } },
  bark: { len: 2500, hit: 1200, tail: 700, still: [500, 80, 300],
    make(s) { s.dg = s.dog(200, 358, .82, { st: 'stand' }); s.bk = s.thing('bark', 90, 210, { a: 0 }); },
    see(s) { s.dg.t.hold(150).to(120, { ear: 16, hr: -6 }); barkNow(s, 84, 220, [380]); },
    use(s) { barkNow(s, 84, 220, [40, 330, 620, 1250, 1540]); hop(s.dg, 1, 20, 140); },
    then: { place: 'night', make(s) { bed(s); s.dg = s.dog(112, 366, .46, { st: 'sit', hr: 4 }); Object.assign(s.kid.t.p, { eN: 'shut', eF: 'shut', mouth: 'calm' }); s.bk = s.thing('bark', 66, 290, { a: 0 }); },
      say(s) { const k = s.kid.t; for (const t of [180, 520, 1150, 1480, 2050, 2380]) s.at(t, () => { fx.bark(); s.dg.t.to(60, { hr: 16, up: 16, ear: -10 }, 'out').to(130, { hr: 6, up: 0, ear: 4 }, 'in'); s.bk.t.cut().set({ a: 1, s: .4, x: 70, y: 284 }).to(90, { s: 1.1, x: 60 }, 'out').hold(130).to(70, { s: 0 }, 'in'); }); s.at(230, () => k.set({ eN: 'wide', eF: 'wide', mouth: 'oh' }).to(90, { hr: 10 }, 'out').to(160, { hr: 0 }).hold(600).set({ ...GLUM, brN: 12, brF: -12 }).hold(500).set({ eN: 'squeeze', eF: 'squeeze', mouth: 'wince' })); },
      draw(s) { inBed(s); dogMat(s); put1(s.bk); } },
    draw(s) { shade(s.dg.t.p.x, 360, 80); draw1(s.dg); put1(s.bk); } },
  small: { len: 2700, hit: 1200, tail: 1000, still: [500, 1500, 1500],
    make(s) { s.a = child(s, s.who, 252, { gx: -.7, gy: .9 }); s.dg = s.dog(124, 358, .26, { st: 'sit' }); s.big = s.thing('ball', -50, 334, { s: 2.4, a: 0 }); },
    see(s) { hop(s.dg, 2, 60, 150); s.a.t.to(300, { lean: -8 }, 'io'); },
    use(s) { s.a.t.set({ hF: 'flat' }).to(320, { ...f(s, s.a, 150, 290), rF: 180, lean: -16 }, 'io').hold(300); s.a.t.set({ hF: 'flat', hN: 'flat' }).to(300, { ...f(s, s.a, 206, 238), ...n(s, s.a, 206, 214), rF: 180, rN: 180, lean: -4, ...HAPPY }, 'back'); for (let i = 0; i < 3; i++) s.a.t.to(170, n(s, s.a, 206, 220), 'io').to(170, n(s, s.a, 206, 212), 'io'); s.dg.t.hold(300).set({ st: 'stand' }).to(400, { tongue: 1 }).set({ st: 'sit' }); },
    say(s) { s.a.t.set({ rF: null, rN: null, hF: 'flat', hN: 'flat', lap: 1 }).to(300, { x: 212, y: G - 12, lx: -84, ly: 146, rx: -66, ry: 154, nx: 48, ny: 118, lean: -8, ...SMILE }, 'back'); const u = { ...s.a, t: { p: { ...s.a.t.p, x: 212, y: G - 12 } } }; for (let i = 0; i < 5; i++) s.a.t.to(150, f(s, u, 142, 308), 'io').to(150, f(s, u, 152, 316), 'io'); s.a.t.set(HAPPY); s.dg.t.set({ eyes: 'happy', tongue: 1 }); s.cam.hold(300).to(900, { cx: 170, cy: 250, z: 1.35 }, 'io'); },
    draw(s) { shade(124, 360, 22); draw1(s.dg); shade(s.a.t.p.x - (s.a.t.p.lap ? 16 : 0), G + 2, s.a.t.p.lap ? 56 : 42); draw1(s.a); } },
  sit: { len: 2600, hit: 500, tail: 900, still: [300, 1700, 1500],
    make(s) { chairUp(s); s.a = child(s, s.who, 80, { gx: .6 }, -1); },
    see(s) { walkTo(s.a, 128, 700, 1.4); s.at(900, () => { s.a.flip = 1; s.a.t.set({ gx: -.4, x: 140 }); sitAt(s, s.a); }); },
    use(s) { s.a.t.cut().set({ ...rest(s.a), lap: 0, x: 134, y: G - HOME * K, gx: .8 }).to(200, { up: 0 }); s.a.t.hold(80); sitAt(s, s.a); s.at(1300, () => nod(s.a)); },
    say(s) { s.a.t.cut().set({ ...rest(s.a), lap: 0, x: 128, y: G - HOME * K, gx: .8 }).hold(Math.max(0, s.on(1) - 200)); sitAt(s, s.a); s.at(s.on(3), () => s.a.t.to(140, { ...n(s, s.a, 206, 292), hN: 'flat' }, 'io').to(120, n(s, s.a, 206, 286), 'io').to(120, n(s, s.a, 206, 292), 'io')); },
    draw(s) { shade(s.ch.t.p.x, G + 2, 50); if (!s.a.t.p.lap) shade(s.a.t.p.x, G + 2, 40); put1(s.ch); draw1(s.a); } },
  chair: { len: 2500, hit: 900, tail: 1100, still: [500, 1700, 900],
    make(s) { chairUp(s, 190); s.a = child(s, s.who, -90, { gx: -.4 }, -1); s.dg = s.dog(-90, 360, .4, { run: 0 }, -1); },
    see(s) { hopThing(s.ch, G); },
    use(s) { runTo(s.a, 122, 700, 2); s.at(900, () => { s.a.flip = 1; s.a.t.set({ gx: -.4 }); sitAt(s, s.a); }); },
    say(s) { s.a.t.to(160, { ...PLAIN, mouth: 'press', gx: 0, gy: 0, hr: 2, lean: 0, fx: -40, fy: 104, nx: 14, ny: 106 }, 'io'); s.a.breathes = 0; s.dg.t.set({ x: 400, run: 1, ph: 0 }).to(1000, { x: 76, ph: 16 }, 'out').to(80, { run: 0 }); s.dg.flip = 1; s.at(1200, () => { s.dg.flip = -1; hop(s.dg, 4, 50, 140); }); s.at(1500, () => s.a.t.to(160, { gx: -.9 }).hold(400).to(160, { gx: 0 }).hold(500).to(100, { mouth: 'smile' })); },
    draw(s) { shade(s.ch.t.p.x, G + 2, 50); if (!s.a.t.p.lap) shade(s.a.t.p.x, G + 2, 40); put1(s.ch); draw1(s.a); if (s.dg.t.p.x > -80) { shade(s.dg.t.p.x, 362, 34); draw1(s.dg); } } },
  open: { len: 2700, hit: 620, tail: 1900, still: [400, 1500, 2700],
    make(s) { doorway(s, 236); s.a = child(s, s.who, 116, { gx: .7 }, -1); s.dad = adult(s, 'dad', 236, { gx: 0, y: 330 - (526 - 205) * .32 }, .32); s.dad.floor = 306; s.out = 0; },
    see(s) { s.a.t.to(260, { ...f(s, s.a, 206, 222), hF: 'grip', lean: -8 }, 'io').hold(200); s.at(450, () => { fx.creak(); s.dr.t.to(900, { open: .5 }, 'io'); }); },
    use(s) { s.dr.t.cut().to(180, { open: 0 }, 'in'); s.a.t.to(180, { ...f(s, s.a, 262, 224, 142), hF: 'grip', lean: -10, x: 142 }, 'io').hold(200); s.at(560, () => { fx.creak(); s.dr.t.to(700, { open: 1 }, 'io'); s.a.t.to(700, { ...f(s, s.a, 190, 226), x: 112, lean: 6 }, 'io').to(260, { fx: -70, fy: 30, nx: 60, ny: 40, hF: 'open', hN: 'open', ...HAPPY }, 'back'); }); },
    say(s) { s.dr.t.cut().set({ open: 0 }); s.out = 1; s.a.t.cut().set({ ...rest(s.a), x: 112, gx: -.4 }); for (const t of [60, 1300]) s.at(t, () => { fx.knock(); s.dr.t.to(60, { sh: 2 }).to(60, { sh: -2 }).to(60, { sh: 2 }).to(60, { sh: 0 }); }); const t = s.on(3) + 250; s.at(t - 350, () => s.a.t.to(300, { ...f(s, s.a, 262, 224, 142), hF: 'grip', lean: -10, x: 142 }, 'io')); s.at(t, () => { fx.creak(); s.dr.t.to(600, { open: 1 }, 'io'); s.a.t.to(600, { ...f(s, s.a, 190, 226), x: 104, lean: 4 }, 'io').to(240, { fx: -70, fy: 30, nx: 60, ny: 40, hF: 'open', hN: 'open', ...HAPPY }, 'back'); s.dad.t.hold(500).set(HAPPY).to(200, { fx: -78, fy: 0, hF: 'open' }, 'back').to(150, { fx: -92 }).to(150, { fx: -70 }).to(150, { fx: -92 }); }); },
    draw(s) { drawDoor(s, () => { if (s.out) { g.save(); g.beginPath(); g.rect(194, 138, 84, 168); g.clip(); draw1(s.dad); g.restore(); } }); ats(s.a); } },
  door: { len: 2700, hit: 1200, tail: 1000, still: [500, 700, 1500],
    make(s) { doorway(s, 214); s.a = child(s, s.who, -90, { gx: .2 }, -1); s.a.t.p.wear = 'play'; },
    see(s) { s.dr.t.to(140, { sh: 3 }).to(140, { sh: 0 }); s.at(500, () => { fx.creak(); s.dr.t.to(500, { open: .4 }, 'io').to(400, { open: 0 }, 'io'); }); },
    use(s) { fx.creak(); s.dr.t.to(600, { open: 1 }, 'io').hold(500).to(420, { open: 0 }, 'in').do(() => fx.thump()).to(60, { sh: 3 }).to(60, { sh: -2 }).to(60, { sh: 0 }); runTo(s.a, 96, 900, 2.4); },
    say(s) { s.a.t.cut().set({ ...rest(s.a), run: 0 }).to(260, { x: 124, ...f(s, s.a, 180, 214, 124), ...n(s, s.a, 178, 236, 124), hF: 'flat', hN: 'flat', lean: -18 }, 'io').set({ ...PLAIN, mouth: 'puff', eN: 'squeeze', eF: 'squeeze' }); for (let i = 0; i < 4; i++) s.a.t.to(170, { x: 134, lean: -26, lx: 6, rx: 44 }, 'io').do(() => s.dr.t.to(50, { sh: 2 }).to(60, { sh: 0 })).to(170, { x: 126, lean: -20 }, 'io'); s.a.t.set({ ...PLAIN, mouth: 'oh' }).to(260, { x: 108, lean: 0, fx: -56, fy: 70, nx: 58, ny: 70, hF: 'up', hN: 'up', lx: -18, rx: 19 }, 'back'); },
    draw(s) { drawDoor(s); if (s.a.t.p.x > -80) ats(s.a); } },
  give: { len: 2800, hit: 620, tail: 1200, still: [500, 560, 1500],
    make(s) { s.dad = adult(s, 'dad', 96, { gy: .7 }); s.a = child(s, s.who, 268, { gx: -.7, gy: -.3 }); s.it = s.thing('ball', 150, 250, { s: 1.3 }); this.hold(s, 150, 250); },
    hold(s, x, y) { Object.assign(s.dad.t.p, f(s, s.dad, x - 8, y + 8), { hF: 'open' }); },
    see(s) { hop(s.a, 1, 20); s.it.t.to(200, { y: 240 }).to(200, { y: 250 }); s.dad.t.to(200, f(s, s.dad, 142, 248)).to(200, f(s, s.dad, 142, 258)); },
    pass(s, from) { const take = [202, 254]; s.dad.t.to(420, { ...f(s, s.dad, take[0] - 10, take[1] + 8), lean: -8 }, 'io').hold(260).to(320, { fx: -57, fy: 170, lean: 0, hF: 'flat', ...HAPPY, mouth: 'smile' }, 'io'); s.it.t.to(420, { x: take[0], y: take[1] }, 'io').hold(260).to(300, { x: 246, y: 262 }, 'io'); s.a.t.hold(180).to(260, { ...f(s, s.a, 212, 262), ...n(s, s.a, 226, 268), hF: 'open', hN: 'open', lean: -8 }, 'back').hold(240).to(300, { ...f(s, s.a, 234, 270), ...n(s, s.a, 258, 272), lean: 0, ...HAPPY }, 'io'); },
    use(s) { this.pass(s); s.at(1500, () => { hop(s.a, 2, 16, 120); for (let i = 0; i < 2; i++) s.it.t.to(120, { y: 253 }, 'out').to(120, { y: 262 }, 'in'); }); },
    say(s) { s.it.t.cut().set({ cel: 'note', x: 146, y: 240, s: 1.1, r: 0 }); s.dad.t.cut().set({ ...SMILE, lean: 0 }).set(f(s, s.dad, 128, 246)).set({ hF: 'grip' }); s.a.t.cut().set({ ...rest(s.a), gx: -.7 }); s.at(Math.max(60, s.on(1) - 150), () => { this.pass(s); s.at(1200, () => nod(s.a)); }); },
    draw(s) { ats(s.dad); ats(s.a); put1(s.it); } },
  dance: { len: 2900, hit: 920, tail: 1300, still: [300, 230, 700],
    make(s) { s.a = child(s, s.who, 180, {}, 1, .66); s.b = child(s, other(s.who), 480, {}, 1, .6); s.nt = [0, 1, 2].map((i) => s.thing('note1', 60 + i * 120, 120, { a: 0 })); s.fl = s.thing('flags', -5, -90); },
    tune(s) { s.nt.forEach((q, i) => q.t.cut().hold(i * 260).set({ a: 1, x: 50 + i * 130, y: 150, s: .7, r: -10 }).to(1300, { y: 64, s: 1.2, r: 14 }, 'out').set({ a: 0 })); },
    see(s) { dance(s.a, 1); this.tune(s); }, use(s) { dance(s.a, 3); this.tune(s); s.at(1500, () => this.tune(s)); },
    say(s) { s.fl.t.to(400, { y: 0 }, 'back'); s.a.t.to(300, { x: 112 }, 'io'); s.b.t.to(500, { x: 262 }, 'out'); this.tune(s); s.at(420, () => { dance(s.a, 4, 220); dance(s.b, 4, 220); }); s.at(1800, () => this.tune(s)); },
    draw(s) { put1(s.fl); if (s.b.t.p.x < 440) ats(s.b); ats(s.a); s.nt.forEach(put1); } },
  talk: { len: 2700, hit: 700, tail: 900, still: [500, 700, 900], speaker: 1,
    make(s) { s.a = adult(s, 'dad', 112); s.b = child(s, 'kid', 262, { gx: -.8, gy: -.5 }); s.arcs = 0; },
    chat(a, bars) { for (let i = 0; i < bars; i++) a.t.to(220, { nx: 84, ny: 86, hN: 'open', hr: -2 }, 'io').to(220, { nx: 96, ny: 60, hr: 6 }, 'io'); },
    see(s) { s.arcs = 1; s.a.t.to(200, { fx: -88, fy: 104, hF: 'open', lean: -6 }, 'back'); this.chat(s.a, 2); },
    use(s) { s.a.t.to(200, { fx: -92, fy: 100, hF: 'open' }); this.chat(s.a, 5); s.b.t.hold(900).to(160, HAPPY); s.at(1000, () => nod(s.b, 3)); },
    say(s) { s.b.t.to(300, { x: 480 }, 'in'); s.ph = 1; s.a.t.set({ hN: 'grip', rN: -80, bendN: -1 }).to(240, { nx: 58, ny: -14, lean: 0, hr: 2, ...SMILE }, 'back'); for (let i = 0; i < 6; i++) s.a.t.to(200, { fx: -92, fy: 78, hF: 'open', hr: -2 }, 'io').to(200, { fx: -84, fy: 108, hr: 5 }, 'io'); },
    draw(s) { if (s.b.t.p.x < 440) ats(s.b); s.a.L.say = calm ? 'oh' : s.arcs ? ['oh', 'press', 'oh', 'calm', 'oh'][Math.floor(s.clock / 125) % 5] : ''; ats(s.a); if (s.ph) { const p = s.a.t.p; as('dad:', () => { on(p.x - 46 * p.s, p.y - (205 + 34) * p.s, -10, 1.2 * p.s, 1.2 * p.s, () => { put('phone'); }); on(p.x - 56 * p.s, p.y - (205 + 14) * p.s, -80, 1.1 * p.s, 1.1 * p.s, () => put('h_grip')); }); } if (s.arcs) { const u = Math.floor(s.clock / 170) % 3; for (let i = 0; i <= (calm ? 2 : u); i++) on(s.a.t.p.x + 40 + i * 13, 74, 0, .8 + i * .35, .8 + i * .35, () => put('arc1')); } } },
  come: { len: 2600, hit: 0, tail: 1000, still: [700, 1200, 1200],
    make(s) { s.mum = adult(s, 'mum', 96, { gx: -.8 }); s.a = child(s, s.who, 330); },
    see(s) { beckon(s, s.mum, 3); },
    use(s) { beckon(s, s.mum, 2); s.a.t.set({ x: 340 }).hold(500); walkTo(s.a, 200, 1300, 3); s.at(1900, () => s.a.t.set(HAPPY)); },
    say(s) { s.mum.t.cut().set({ ...rest(s.mum), gx: -.8 }); s.a.t.cut().set({ ...rest(s.a), x: 400 }); walkTo(s.a, 196, 1300, 3.4); s.at(900, () => s.mum.t.to(260, { fx: -110, fy: 60, nx: -60, ny: 120, hF: 'open', hN: 'open', lean: -6, ...HAPPY, mouth: 'smile' }, 'back')); s.at(1500, () => hop(s.a, 1, 18)); },
    draw(s) { ats(s.mum); if (s.a.t.p.x < 440) ats(s.a); } },
  hurry: { len: 2600, hit: 350, tail: 1000, still: [600, 420, 900],
    make(s) { s.mum = adult(s, 'mum', -120, { gx: -.8 }); s.a = child(s, s.who, 420); s.wh = s.thing('whoosh', 520, 250, { a: 0 }); },
    dash(s, from, to, ms, turns) { s.a.t.set({ x: from, run: 1, ph: 0, lean: -14, hF: 'flat', hN: 'flat', ...SMILE }).to(ms, { x: to, ph: turns * 6.283 }, 'lin'); s.wh.t.cut().set({ a: 1, x: from + 80, y: 250 }).to(ms, { x: to + 96 }, 'lin').set({ a: 0 }); s.at(0, () => fx.steps(Math.round(turns * 2.4))); },
    see(s) { this.dash(s, 420, 90, 1500, 4.2); s.a.t.to(0, {}); },
    use(s) { this.dash(s, 440, -100, 900, 3.2); s.at(1150, () => this.dash(s, 440, -100, 900, 3.2)); },
    say(s) { s.a.t.cut().set({ ...rest(s.a), x: 420 }); s.wh.t.cut().set({ a: 0 }); s.mum.t.to(240, { x: 92 }, 'out'); s.at(200, () => { beckon(s, s.mum, 3); s.mum.t.to(200, { ...HAPPY, mouth: 'smile' }); }); s.at(650, () => { this.dash(s, 430, 206, 520, 2); s.a.t.to(140, { ...standing(s.who), x: 200, y: s.a.t.p.y, s: K, wear: 'play', run: 0, ...HAPPY }, 'back'); }); },
    draw(s) { if (s.mum.t.p.x > -110) ats(s.mum); const x = s.a.t.p.x; if (x > -90 && x < 430) ats(s.a); put1(s.wh); } },
  go: { len: 2900, hit: 300, tail: 1100, still: [500, 1500, 900],
    make(s) { s.mum = adult(s, 'mum', 312, { gx: .2 }, .5); s.mum.flip = 1; s.mum.t.p.gx = -.8; s.a = child(s, s.who, 224); },
    see(s) { wave(s, s.a, 2); s.mum.t.to(200, { fx: -124, fy: -30, hF: 'open' }, 'back'); },
    away(s, ms, to, small) { s.a.t.set({ bend: 1, rF: null, hF: 'flat', run: .6, ph: s.a.t.p.ph }).to(ms, { x: to, s: K * small, y: G - 26 * (1 - small) * 2 - HOME * K * small, ph: s.a.t.p.ph + ms / 95 }, 'lin').to(140, { run: 0 }); s.a.floor = undefined; for (let i = 0; i < ms / 360; i++) s.mum.t.to(170, { fx: -134, hF: 'open' }, 'io').to(170, { fx: -112 }, 'io'); },
    use(s) { this.away(s, 2700, 60, .86); },
    say(s) { s.a.t.cut().set({ ...rest(s.a), x: 250, s: K, y: G - HOME * K }); this.away(s, 2700, -80, .8); },
    draw(s) { ats(s.mum); const p = s.a.t.p; if (p.x > -90) { s.a.floor = p.y + HOME * p.s + 2; ats(s.a); } } },
  stand: { len: 2600, hit: 560, tail: 1300, still: [300, 1100, 1300],
    make(s) { s.a = child(s, s.who, 196, { ...DOWN, feet: 1, y: G - 12, x: 210, fx: -26, fy: 112, nx: 50, ny: 118 }); s.eld = s.person('dad', -120, G, .52, { ...SMILE, gx: -.7, gy: .6 }, -1); },
    down(s) { s.a.t.cut().set({ ...rest(s.a), ...DOWN, feet: 1, x: 210, y: G - 12, fx: -26, fy: 112, nx: 50, ny: 118, gx: -.6 }); },
    up(s) { s.a.t.to(200, { lean: -16, fx: -58, fy: 122, nx: 44, ny: 120 }, 'io').set({ lap: 0, lx: -70, ly: 176, rx: -20, ry: 190 }).to(480, { x: 200, y: G - HOME * K, lx: -18, ly: 292, rx: 19, ry: 292, lean: 0, fx: -46, fy: 108, nx: 48, ny: 108 }, 'back').to(160, { up: 14, fx: -70, fy: -30, nx: 70, ny: -30, bend: -1, bendN: 1, hF: 'open', hN: 'open', ...HAPPY }, 'out').to(160, { up: 0 }, 'in'); },
    see(s) { s.a.t.hold(500); this.up(s); }, use(s) { this.down(s); s.a.t.hold(420); this.up(s); },
    say(s) { this.down(s); s.eld.t.set({ ...f(s, s.eld, 40, 250), hF: 'up' }).to(260, { x: 84 }, 'out').to(300, { ...f(s, s.eld, 150, 200, 84), lean: -6, hF: 'up', rF: 0 }, 'back').to(160, f(s, s.eld, 150, 170, 84), 'io').to(160, f(s, s.eld, 150, 205, 84), 'io').hold(500).to(200, HAPPY); s.at(s.on(1) + 150, () => this.up(s)); },
    draw(s) { if (s.eld.t.p.x > -110) ats(s.eld); shade(s.a.t.p.x - (s.a.t.p.lap ? 26 : 0), G + 3, s.a.t.p.lap ? 66 : 40); draw1(s.a); } },
  fall: { len: 2500, hit: 780, tail: 1100, still: [300, 900, 2300],
    make(s) { s.a = child(s, s.who, 420); s.puff = s.thing('puff', 0, 0, { a: 0 }); s.b = child(s, other(s.who), 480, { gx: -.8 }, 1, .54); },
    see(s) { s.a.t.set({ x: 300, run: 1, lean: -10 }).to(500, { x: 230, ph: 5 }, 'lin').to(100, { run: 0, mouth: 'oh', eN: 'wide', eF: 'wide', hF: 'open', hN: 'open' }); for (let i = 0; i < 3; i++) s.a.t.to(150, { lean: 14, fx: -86, fy: 0, nx: 70, ny: 60, lx: -40, ly: 256 }, 'io').to(150, { lean: -16, fx: -70, fy: 60, nx: 88, ny: -4, ly: 292, lx: -18 }, 'io'); },
    use(s) { fall(s, s.a, 330, 170); }, say(s) { fall(s, s.a, 400, 160); s.at(1900, () => { runTo(s.b, 274, 420, 1.4); s.b.t.to(240, { lean: -16, ...f(s, s.b, 206, 258), hF: 'open', gy: .8 }, 'back'); }); },
    draw(s) { if (s.b.t.p.x < 460) ats(s.b); const p = s.a.t.p; shade(p.x - (p.lap ? 26 : 0), G + 4, p.lap || p.rot ? 66 : 40); draw1(s.a); put1(s.puff); } },
  play: { len: 2800, hit: 700, tail: 1200, still: [320, 400, 800],
    make(s) { s.a = child(s, s.who, 196, { gx: -.4, gy: -.8, hF: 'up', hN: 'up', fx: -44, fy: 34, nx: 6, ny: 34 }); s.ball = s.thing('ball', 178, 226, { s: 1.25 }); s.dg = s.dog(70, 358, .46, { st: 'sit' }); },
    toss(s, h, ms = 330) { const k = s.a.t; k.to(90, { up: -9, fy: 56, ny: 56 }, 'out').to(110, { up: 14, fx: -84, nx: 46, fy: -26, ny: -26, hr: 12, ...HAPPY }, 'whip').to(ms, { up: 0, fy: -10, ny: -10 }, 'in').to(ms - 160, { fx: -44, nx: 6, fy: 34, ny: 34 }, 'io').to(120, { fy: 40, ny: 40 }, 'out').to(100, { fy: 34, ny: 34 }); s.ball.t.to(90, { y: 240 }, 'out').to(ms, { y: h, r: s.ball.t.p.r + 160 }, 'out').to(ms, { y: 230, r: s.ball.t.p.r + 330 }, 'in').do(() => fx.pat()).to(100, { y: 226 }); fx.pat(); },
    see(s) { this.toss(s, 80); }, use(s) { for (const t of [0, 920, 1840]) s.at(t, () => this.toss(s, t === 920 ? 20 : 60)); s.at(1000, () => { s.dg.t.set({ st: 'stand' }); hop(s.dg, 2, 60, 170); s.dg.t.set({ st: 'sit' }); }); },
    say(s) { for (const t of [0, 920, 1840]) s.at(t, () => this.toss(s, 40)); for (const t of [100, 1000]) s.at(t, () => { s.dg.t.set({ st: 'stand' }); hop(s.dg, 2, 90, 170); }); },
    draw(s) { shade(70, 360, 38); draw1(s.dg); ats(s.a); put1(s.ball); } },
  kick: { len: 2600, hit: 640, tail: 1200, still: [500, 560, 420],
    make(s) { s.a = child(s, s.who, 268, { gx: -.7, gy: .8 }); s.b = child(s, other(s.who), -90, { gx: -.7, gy: .7 }, -1); s.ball = s.thing('ball', 190, 326, { s: 1.35 }); },
    foot(a, far) { a.t.to(170, { lx: 44, ly: 250, lean: 8, fx: -70, fy: 40, nx: 64, ny: 60 }, 'out').to(90, { lx: -92, ly: 246, lean: 10, up: 4 }, 'whip').do(() => fx.pat()).hold(160).to(240, { lx: -18, ly: 292, lean: 0, up: 0, fx: -43, fy: 110, nx: 45, ny: 110, ...HAPPY }, 'io'); },
    see(s) { s.ball.t.set({ y: 120 }).to(300, { y: 326 }, 'in').do(() => fx.pat()).to(160, { y: 270, r: 60 }, 'out').to(170, { y: 326, r: 120 }, 'in').do(() => fx.pat()); },
    use(s) { s.at(200, () => this.foot(s.a)); s.ball.t.hold(450).to(420, { x: -50, y: 250, r: -500 }, 'out').hold(300).to(700, { x: 190, y: 326, r: 100 }, 'out'); },
    say(s) { runTo(s.b, 66, 260, 1); s.ball.t.cut().set({ x: 200, y: 326 }); s.a.t.cut().set({ ...rest(s.a), gx: -.7, gy: .8 }); for (const t of [120, 1420]) s.at(t, () => { this.foot(s.a); s.ball.t.hold(250).to(400, { x: 118, r: s.ball.t.p.r - 300 }, 'out').hold(250).to(400, { x: 200, r: s.ball.t.p.r + 100 }, 'out'); s.at(650, () => this.foot(s.b)); }); },
    draw(s) { if (s.b.t.p.x > -80) ats(s.b); ats(s.a); shade(s.ball.t.p.x, G + 2, 24); put1(s.ball); } },
  laugh: { len: 2700, hit: 200, tail: 1200, still: [600, 500, 1100],
    make(s) { s.a = child(s, s.who, 252, { gx: -.7 }); s.b = child(s, other(s.who), -90, { gx: -.6 }, -1); s.ha = s.thing('ha', 206, 150, { a: 0, s: 1.1 }); s.hat = s.thing('basin', -90, 150, { s: .62, r: 180, sx: 1 }); s.solo = 1; },
    ink(s, t) { for (let i = 0; i < 4; i++) s.at(t + i * 380, () => s.ha.t.cut().set({ a: 1, s: .5, x: s.a.t.p.x - 52, y: 172 }).to(120, { s: 1.2, y: 158 }, 'back').hold(100).to(90, { s: 0 }, 'in')); },
    see(s) { laugh(s.a, 6); this.ink(s, 150); }, use(s) { s.a.t.to(60, {}); laugh(s.a, 11); this.ink(s, 100); s.at(1650, () => this.ink(s, 0)); },
    say(s) { s.b.t.set({ x: 92, run: 0, mouth: 'calm', eN: 'open', eF: 'open' }); s.worn = 1; s.a.t.to(180, { ...f(s, s.a, 186, 220), hF: 'grip', nx: 10, ny: 84, lean: 4, ...HAPPY }, 'back'); for (let i = 0; i < 10; i++) s.a.t.to(95, { up: 8, hr: 15 }, 'out').to(95, { up: 0, hr: 8 }, 'in'); this.ink(s, 200); s.at(1500, () => this.ink(s, 0)); s.b.t.hold(700).to(200, { gx: 0, gy: -1, mouth: 'press' }).to(300, { gx: -.8, gy: 0, nx: 60, ny: 60, fx: -58, fy: 60, hF: 'up', hN: 'up' }, 'back').hold(400).set(HAPPY); },
    draw(s) { if (s.b.t.p.x > -80) { ats(s.b); const p = s.b.t.p; on(p.x + 2, p.y - 128 * K - 60, 176 + p.hr, .52, .62, () => put('basin')); } ats(s.a); put1(s.ha); } },
  comfort: { len: 2900, hit: 500, tail: 900, still: [500, 900, 1300],
    make(s) { s.a = child(s, s.who, 0, { x: 228, y: G - 12, ...DOWN, feet: 1, ...GLUM, fx: -30, fy: 14, nx: 28, ny: 18, hF: 'fist', hN: 'fist', hr: 14 }); s.mum = adult(s, 'mum', -120, { gy: .8 }); s.tr = [0, 1].map((i) => s.thing('tear', 214 + i * 26, 262, { a: 0, s: 1.6 })); },
    cry(s, times) { for (let i = 0; i < times; i++) { s.at(i * 440, () => { s.a.t.set({ ...GLUM, mouth: 'oh', eN: 'squeeze', eF: 'squeeze' }).to(110, { up: 9, hr: 18 }, 'out').to(150, { up: 0, hr: 12 }, 'io').set({ mouth: 'glum' }); const t = s.tr[i % 2].t; t.cut().set({ a: 1, y: 258, x: 206 + (i % 2) * 34 }).to(460, { y: 318, x: 196 + (i % 2) * 54 }, 'in').set({ a: 0 }); }); } },
    see(s) { this.cry(s, 3); }, use(s) { this.cry(s, 6); },
    say(s) { this.cry(s, 2); const m = s.mum; m.t.to(380, { x: 92 }, 'out').to(260, { ...f(s, m, 206, 226, 92), lean: -16, rF: 24 }, 'io'); for (let i = 0; i < 4; i++) m.t.to(150, f(s, m, 208, 214, 92), 'io').to(150, f(s, m, 206, 226, 92), 'io'); s.at(1300, () => { s.a.t.cut().to(260, { ...PLAIN, mouth: 'calm', hr: 6, gx: -.8, gy: -.5, up: 0, fx: -26, fy: 112, nx: 50, ny: 116, hF: 'flat', hN: 'flat' }, 'io'); }); s.at(2300, () => { s.a.t.to(200, { mouth: 'smile' }); m.t.to(200, { ...HAPPY, mouth: 'smile' }); }); },
    draw(s) { const m = s.mum.t.p.x > -110; if (m) { shade(s.mum.t.p.x, G + 2, 42); draw1(s.mum, 'back'); } shade(s.a.t.p.x - 26, G + 3, 66); draw1(s.a); s.tr.forEach(put1); if (m) draw1(s.mum, 'arm'); } },
  wash: { len: 2700, hit: 400, tail: 1200, still: [500, 300, 800],
    make(s) { s.a = s.person(s.who, 184, 0, .64, { y: 316, ...HAPPY, wear: 'bath', legs: 0, fx: -52, fy: 40, nx: 54, ny: 72, hF: 'fist', hN: 'flat' }); s.sud = s.thing('suds', 182, 150); s.bub = [0, 1, 2, 3].map((i) => s.thing('bubble', 110 + i * 48, 290, { a: 0, s: .5 + i * .16 })); },
    see(s) { splash(s.a, 3); }, use(s) { scrub(s, s.a, 7); bubbles(s); }, say(s) { scrub(s, s.a, 3); splash(s.a, 5); bubbles(s); },
    draw(s) { on(184, 300, 0, 1, 1, () => put('tubback')); draw1(s.a); const p = s.a.t.p; on(p.x + 6, 164 - p.up * p.s, p.hr * .6, 1.1, 1.05, () => put('suds')); for (const n1 of ['foam', 'tubfront']) on(184, 300, 0, 1, 1, () => put(n1)); s.bub.forEach(put1); } },
  cloth: { len: 2800, hit: 200, tail: 1000, still: [500, 900, 700],
    make(s) { s.b = child(s, other(s.who), 66, { gx: -.5, gy: 1 }, -1, .56, 338); s.a = child(s, s.who, 294, { gx: -.5, gy: 1 }, 1, .56, 338); s.basin = s.thing('basin', 180, 312, { a: 1, s: 1.15 }); s.c = s.thing('opened', 180, 196, { s: .95 }); s.bub = [0, 1, 2, 3].map((i) => s.thing('bubble', 110 + i * 48, 290, { a: 0, s: .5 + i * .16 })); },
    see(s) { s.c.t.to(260, { r: 5 }, 'io').to(300, { r: -5 }, 'io').to(260, { r: 0 }, 'io'); Object.assign(s.a.t.p, f(s, s.a, 232, 168), { hF: 'grip' }); Object.assign(s.b.t.p, f(s, s.b, 128, 168), { hF: 'grip' }); },
    use(s) { s.c.t.to(300, { y: 170 }, 'out').to(300, { y: 296, s: .6 }, 'in').do(() => { fx.splash(); s.c.t.p.cel = 'folded'; }); s.at(620, () => this.rub(s, 7)); },
    rub(s, times) { rubs(s, s.a, 206, times); rubs(s, s.b, 154, times); bubbles(s); s.c.t.set({ cel: 'folded', y: 284, s: .9 }); for (let i = 0; i < times; i++) s.c.t.to(150, { x: 186, r: 4, sx: .92 }, 'io').to(150, { x: 174, r: -4, sx: 1 }, 'io'); },
    say(s) { this.rub(s, 11); s.a.t.set(HAPPY); s.b.t.set(HAPPY); },
    draw(s) { shade(66, 340, 40); shade(294, 340, 40); draw1(s.b, 'back'); draw1(s.a, 'back'); const up = s.c.t.p.cel === 'opened'; if (!up) { put1(s.basin); put1(s.c); on(180, 316, 0, .62, .8, () => put('foam')); } else { put1(s.c); put1(s.basin); } draw1(s.b, 'arm'); draw1(s.a, 'arm'); s.bub.forEach(put1); } },
  shoes: { len: 2700, hit: 1300, tail: 1100, still: [500, 1900, 1500],
    make(s) { s.a = child(s, s.who, 280, { feet: 0, gx: -.7, gy: .9 }); s.sh = s.thing('newshoes', 168, 338, { s: 1.15 }); s.mum = adult(s, 'mum', -120, { gx: -.8 }); s.on1 = 0; },
    see(s) { hopThing(s.sh, 338); },
    use(s) { s.a.t.to(300, { x: 226, lean: -8 }, 'io').to(260, { lx: -60, ly: 256 }, 'out').to(220, { lx: -30, ly: 292 }, 'in').do(() => { fx.pat(); s.a.t.p.feet = 1; s.sh.t.p.a = 0; }); s.at(900, () => { s.a.t.set(HAPPY); for (let i = 0; i < 3; i++) s.a.t.to(130, { lx: -46, ly: 262 }, 'out').to(130, { lx: -18, ly: 292 }, 'in').do(() => fx.steps(1)).to(130, { rx: 46, ry: 262 }, 'out').to(130, { rx: 19, ry: 292 }, 'in').do(() => fx.steps(1)); }); },
    say(s) { s.a.t.cut().set({ ...rest(s.a), feet: 0, x: 420, hF: 'grip', hN: 'grip' }).set(f(s, { t: { p: { ...s.a.t.p, x: 420 } }, who: s.who, flip: 1 }, 392, 262)); s.sh.t.set({ a: 1, x: 382, y: 262, s: .9 }); s.mum.t.to(300, { x: 88 }, 'out'); s.at(280, () => beckon(s, s.mum, 2)); s.at(700, () => { s.a.t.set({ go: 0 }).to(900, { x: 226, ...{} }, 'lin'); for (let i = 0; i < 1; i++) s.legs = 1; s.sh.t.to(900, { x: 188 }, 'lin').do(() => { s.legs = 0; Object.assign(s.a.t.p, { lx: -18, ly: 292, rx: 19, ry: 292, up: 0 }); s.a.t.to(240, { ...f(s, s.a, 174, 236), lean: -8, ...HAPPY }, 'back'); s.sh.t.to(240, { x: 160, y: 236 }, 'back'); s.mum.t.cut().to(240, { ...f(s, s.mum, 138, 246), hF: 'open', lean: -8, ...HAPPY, mouth: 'smile' }, 'back'); }); }); },
    draw(s) { if (s.legs) { const p = s.a.t.p, u = s.clock / 85; Object.assign(p, { lx: Math.cos(u) * 50, ly: 288 - Math.max(0, Math.sin(u)) * 44, rx: -Math.cos(u) * 50, ry: 288 - Math.max(0, -Math.sin(u)) * 44, up: Math.abs(Math.sin(u)) * 6 }); } if (s.mum.t.p.x > -110) ats(s.mum); if (s.a.t.p.x < 440) ats(s.a); put1(s.sh); } },
  hug: { len: 2700, hit: 560, tail: 1000, still: [500, 1100, 1300],
    make(s) { s.mum = adult(s, 'mum', 116, { gx: -.8 }); s.a = child(s, s.who, 270); s.puff = s.thing('puff', 0, 0, { a: 0 }); },
    into(s, from, ms) { const k = s.a.t, m = s.mum, H = (x, y) => f(s, m, x, y); k.cut().set({ ...rest(s.a), x: from, run: 1, ph: 0, lean: -8 }).to(ms, { x: 212, ph: ms / 62 }, 'lin').set({ ...HAPPY, mouth: 'smile' }).to(150, { run: 0, x: 174, lean: -8, fx: -104, fy: 66, nx: -44, ny: 74, bendN: 1, hF: 'flat', hN: 'flat', hr: -8 }, 'out').hold(250).to(240, { hr: -13 }).to(260, { hr: -6 }).to(260, { hr: -13 }); m.t.cut().set({ ...rest(m), ...H(208, 180), hF: 'open', gx: -.8, gy: .5 }).hold(ms).to(120, { lean: 3 }, 'out').set({ hF: 'flat', ...HAPPY, mouth: 'smile' }).to(220, { ...H(206, 226), lean: -9, hr: -6 }, 'back'); for (let i = 0; i < 4; i++) m.t.to(150, H(206, 216), 'io').to(150, H(206, 228), 'io'); s.at(ms + 80, () => fx.soft()); },
    see(s) { s.mum.t.to(260, { ...f(s, s.mum, 208, 180), ...n(s, s.mum, 176, 230), hF: 'open', hN: 'open', lean: -6, ...HAPPY, mouth: 'smile' }, 'back'); s.a.t.hold(200).to(200, { fx: -76, fy: 10, nx: 70, ny: 10, hF: 'open', hN: 'open', ...HAPPY }, 'back'); hop(s.a, 2, 14, 110); },
    use(s) { this.into(s, 290, 320); }, say(s) { this.into(s, 430, 700); },
    draw(s) { shade(s.mum.t.p.x, G + 2, 42); draw1(s.mum, 'back'); if (s.a.t.p.x < 440) ats(s.a); draw1(s.mum, 'arm'); } },
};
function hopThing(a, y) { a.t.set({ y: y - 90, sx: 1 }).to(260, { y }, 'in').do(() => fx.pat()).to(70, { sx: 1.12 }, 'out').to(110, { y: y - 22, sx: .96 }, 'out').to(130, { y, sx: 1 }, 'in'); }
function sip2(s) { sip(s, 700); }
function zeds(s, x, y) { for (let i = 0; i < 3; i++) { const u = ((s.clock - s.zs) / 2600 + i / 3) % 1; on(x + u * 26, y - u * 90, 8, .5 + u * .7, .5 + u * .7, () => { g.globalAlpha = Math.min(1, u * 5, (1 - u) * 4); put('zed'); g.globalAlpha = 1; }); } }

// The yard and what the five words do to it. No drawing, no words on the screen: world.on(what, value) tells the page. Units: x from 0 to 640, y up from
// the ground at 0. Whatever a word makes stays until something else changes it, so that the next word always meets the last one.
export const TONES = ['L', 'M', 'H'], TUNES = TONES.flatMap((a) => TONES.flatMap((b) => TONES.map((c) => a + b + c)));
export const AT = { fence: [150, 588], gap: 19, picket: 60, strong: 333, bus: 205, house: 522, eave: 104, roof: 158, home: [240, 304, 402], arms: 141, canoe: 326, cloud: 520 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mixn = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u), back = (u) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
export { clamp, mixn, ease, back };
export const PICKETS = Math.floor((AT.fence[1] - AT.fence[0]) / AT.gap) + 1, PRICES = [500, 1000, 2000, 5000, 10000, 20000, 50000], BIDDERS = ['father', 'grandma', 'father', 'goat', 'father', 'grandma', 'goat'];
export const hill = (x) => (x > 128 ? 0 : 96 * ease(clamp((128 - x) / 190, 0, 1)));

export class World {
  constructor(on = () => {}) {
    this.on = on; this.t = 0; this.due = []; this.count = {}; this.need = null;
    this.fence = { rows: 0, since: -9, goes: null, paint: 0, raft: null }; this.water = { level: 0, to: 0, dam: 0, damTo: 0, front: null, at: -99, flow: 0 };
    this.rod = { up: 0, since: -9, glow: 0, struck: 0 }; this.cloud = { x: 900, to: 900, dark: 0 }; this.bolt = null; this.lights = 0; this.fuzz = 0;
    this.strong = { on: 0, since: -9, x: AT.strong, holds: 0, lift: 0, liftTo: 0, bow: 0 }; this.house = 0; this.bus = { sunk: 0, x: AT.bus, float: 0 }; this.busUp = 0;
    this.sale = { on: 0, since: -9, n: 0, sold: 0, at: -9, hammer: -9 }; this.drummer = { on: 0, at: -9, size: 1 }; this.canoe = { on: 0, x: AT.canoe, v: 0, sleepy: 0 }; this.rain = 0; this.threat = 0;
    this.goats = AT.home.map((x, i) => ({ i, x, y: 0, home: x, mode: 'ground', from: null, since: -9, hop: null, face: i === 2 ? -1 : 1, wander: 0 }));
  }
  after(s, fn) { this.due.push({ t: this.t + s, fn }); }
  /** Whatever the last word had still to do, it does now, so that the next one meets it finished. */
  settle() { const q = this.due; this.due = q.filter((d) => d.fn.keep); for (const d of q.filter((e) => !e.fn.keep).sort((a, b) => a.t - b.t)) d.fn(); }
  later(s, fn) { fn.keep = true; this.after(s, fn); }

  // ---- goats go from one place to another in a jump, wherever the two places are
  goat(g, mode, wait = 0) { const go = () => { if (g.mode === mode) return; g.from = [g.x, g.y]; g.since = this.t; g.mode = mode; }; wait ? this.after(wait, go) : go(); }
  all(mode, gap = .07) { this.goats.forEach((g, i) => this.goat(g, mode, i * gap)); }
  spot(g) {
    const i = g.i, w = this.water, S = this.strong;
    if (g.mode === 'float') return [g.home + Math.sin(this.t * .5 + i * 2) * 13, w.level - 13 + Math.sin(this.t * 2.3 + i * 1.7) * 3];
    if (g.mode === 'post') { const k = [4, 7, 13][i]; return [AT.fence[0] + k * AT.gap, this.top(k) - 2]; }
    if (g.mode === 'raft') { const r = this.fence.raft ?? { x: 0 }; return [250 + r.x + i * 78, this.water.level + 16 + Math.sin(this.t * 2 + i * .5) * 4]; }
    if (g.mode === 'roof') return [AT.house - 44 + i * 44, (i === 1 ? AT.roof : AT.eave + 27) + this.lifted('house')];
    if (g.mode === 'aloft') { const b = S.holds >= 2 ? this.lifted('bus') + 74 : AT.arms * S.lift + 0; const x = S.holds >= 2 ? this.busX() : S.x; return S.holds >= 2 ? [x - 40 + i * 40, b - 12] : [x + [-20, 20, 0][i], b + (i === 2 ? 42 : 0)]; }
    if (g.mode === 'maize') return [mixn(g.home, 548 + i * 34, ease(clamp(g.walk ?? 1, 0, 1))), 0];
    if (g.mode === 'away') return [760 + i * 60, 0];
    if (this.canoe.on && !this.canoe.v) return [[168, 226, 440][i], 0]; if (this.bus.sunk) return [[318, 372, 428][i], 0];
    return [g.home + g.wander + (S.on && Math.abs(g.home + g.wander - S.x) < 62 ? (g.home < S.x ? -26 : 12) : 0), 0];
  }
  top(k) { const f = this.fence, up = back((this.t - f.since - k * .022) / .28); return !f.rows ? 0 : AT.picket * (f.rows === 2 ? mixn(1, 1.5, up) : up); }
  busX() { return this.strong.holds >= 3 ? mixn(AT.strong, AT.strong - 86, this.house) : mixn(this.bus.x, AT.strong, ease(clamp(this.busUp, 0, 1))); }
  lifted(what) { return what === 'bus' ? AT.arms * back(this.busUp) : AT.arms * back(this.house); }

  // ---- singing: each syllable makes its own goat jump to its own height, whatever the tune is
  syllable(i, tone) { const g = this.goats[i]; g.hop = { t: this.t, h: { L: 9, M: 26, H: 52 }[tone] }; }

  /** One of the five words. Returns { act, meets }: what happened, and what it met. */
  word(key) {
    this.settle(); this.count[key] = (this.count[key] ?? 0) + 1; const need = this.need, wanted = need?.next && need.word, r = this['do_' + key](); r.step = wanted === key || (need?.key === 'posts' && r.act === 'goats'); // on the way to something that takes more than one word
    this.last = { key, ...r };
    if (need && !need.done && need.solves(this, key, r)) { need.done = true; need.how = key; r.solved = true; } return r;
  }
  do_flood() {
    const f = this.fence, w = this.water, S = this.strong; w.at = this.t; w.flow = 1; this.on('fx', 'flood');
    if (this.bus.sunk && f.rows && !f.raft) this.drop();
    if (this.canoe.on && !this.canoe.v && this.need?.key === 'both' && this.strong.holds !== 'goats') { if (f.rows) this.drop(); this.wave(1); this.after(.6, () => this.wet()); this.later(4.2, () => this.dry(true)); return { act: 'soaked' }; }
    if (this.canoe.on && !this.canoe.v) { if (f.rows) this.drop(); this.wave(1); this.canoe.sleepy = 0; this.after(.75, () => { this.canoe.v = 95; this.on('fx', 'paddle'); }); this.after(.6, () => this.wet()); return { act: 'canoe' }; }
    if (f.rows && f.goes === null && !w.dam && !w.level) { w.front = -90; this.after(.42, () => { w.damTo = AT.picket - 6; w.dam = w.damTo * .6; this.on('fx', 'held'); this.on('splash', [150, 60, 26]); this.on('shake', .5); }); return { act: 'held' }; }
    if (f.rows && f.goes === null && !f.raft) { this.after(.4, () => { w.damTo = 0; this.wave(1); f.raft = { x: 0, v: 0 }; this.all('raft', .05); this.on('fx', 'splash'); this.on('splash', [180, 70, 40]); }); this.later(6.5, () => { if (f.raft) { f.raft = null; f.rows = 0; for (const g of this.goats) if (g.mode === 'raft') { g.x = 760 + g.i * 50; g.y = 0; g.mode = 'away'; this.goat(g, w.level > 5 ? 'float' : 'ground'); } } }); return { act: 'raft' }; }
    const up = () => { if (['roof', 'hair', 'visitor'].includes(this.need?.key) || (S.holds !== 'goats' && !(S.holds >= 2))) this.all('roof', .16); this.on('fx', 'hop'); };
    if (w.to >= 80) { this.after(.7, up); this.wave(2); if (!this.canoe.on) this.after(.9, () => { Object.assign(this.canoe, { on: 1, x: -80, v: 125, sleepy: 0, pass: 1 }); this.on('fx', 'paddle'); }); return { act: 'visitor' }; }
    if (w.to >= 40) { this.wave(2); this.after(.7, up); return { act: 'deeper' }; }
    this.wave(1); this.after(.55, () => this.wet()); if (this.bus.sunk) { this.after(.9, () => { this.bus.sunk = 0; this.bus.float = 1; }); return { act: 'floats' }; }
    return { act: S.on ? 'around' : 'swim' };
  }
  wave(n) { const w = this.water; w.to = n === 2 ? 84 : 44; w.front = w.level > 5 ? null : -90; if (w.level > 5) this.on('splash', [60, 70, 24]); }
  /** The water reaches the goats, those that are not up out of its way. */
  wet() { this.goats.forEach((g, i) => { if (['ground', 'maize'].includes(g.mode)) this.goat(g, 'float', i * .09); }); this.on('splash', [300, 30, 30]); }
  dry(quick) { const w = this.water; w.to = 0; w.damTo = 0; w.flow = 0; w.quick = quick; for (const g of this.goats) if (['float', 'roof', 'post'].includes(g.mode)) this.goat(g, 'ground', g.i * .12); }
  build() { const f = this.fence; f.rows = 1; f.paint = 0; f.since = this.t; f.goes = null; f.raft = null; for (let i = 0; i < PICKETS; i += 2) this.after(i * .022, () => this.on('fx', 'picket', i)); }
  /** The fence falls flat: a new day, or the goats leaning on it. */
  drop() { const f = this.fence; if (f.rows) { f.goes = this.t; this.on('fx', 'fall'); this.water.damTo = 0; this.later(.6, () => { if (f.goes !== null) { f.rows = 0; f.goes = null; } }); } }
  do_fence() {
    const f = this.fence, wet = this.water.to > 5; if (f.raft || f.goes !== null) { f.rows = 0; f.raft = null; f.goes = null; }
    // goats that are off the ground, in the water or in her arms, end up on top of the posts, whether the fence is new or was there already
    const held = this.strong.holds === 'goats', S = this.strong, lifted = this.goats.filter((g) => (g.mode === 'aloft' && (held || this.need?.key === 'posts')) || (wet && ['float', 'ground', 'roof', 'raft', 'away'].includes(g.mode)));
    if (lifted.length) { if (!f.rows) this.build(); if (wet) this.water.to = 44; for (const g of lifted) this.goat(g, 'post', .12 + g.i * .1); if (held) this.after(.4, () => this.putDown()); else if (this.need?.key === 'posts' && S.holds >= 2) S.holds = 1; return { act: 'posts' }; }
    if (!f.rows) { this.build(); for (const g of this.goats) if (g.mode === 'maize' || g.mode === 'away') { g.mode = 'x'; this.goat(g, 'ground', .1 + g.i * .1); } this.after(.35, () => this.on('fx', 'bleat')); return { act: 'fence' }; }
    if (f.rows === 1) { f.rows = 2; f.since = this.t; for (let i = 0; i < PICKETS; i += 3) this.after(i * .022, () => this.on('fx', 'picket', i + 6)); return { act: 'taller' }; }
    f.paint = (f.paint % 3) + 1; f.since = this.t; this.on('fx', 'lights'); return { act: 'paint' };
  }
  /** What the lightning had in mind before the rod caught it. */
  target() { const S = this.strong, L = []; if (S.on && S.holds >= 1) L.push(['bus', this.busX(), this.lifted('bus') + 70]); if (this.fence.rows && !this.fence.raft) L.push(['fence', 392, this.top(9)]); if (this.canoe.on && !this.canoe.v) L.push(['canoe', this.canoe.x, 60]); if (this.sale.on) L.push(['yam', 520, 66]); L.push(['goat', this.goats[1].x, this.goats[1].y + 50]); if (L[0][0] === 'bus') return L[0]; return L[(this.count.rod ?? 0) % Math.min(2, L.length)] ?? L[0]; }
  tip() { return [AT.house, AT.roof + this.lifted('house') + 26 + 16 * this.rod.up]; }
  do_rod() {
    const r = this.rod; r.up = Math.min(3, r.up + 1); r.since = this.t; this.on('fx', 'rod'); this.cloud.to = AT.cloud - 60; this.cloud.dark = 1; const near = Math.abs(this.cloud.x - this.cloud.to) < 60, wait = near ? .7 : 1.05; this.after(.15, () => this.on('fx', 'rumble')); const [what] = this.target();
    this.after(wait, () => { this.strike(this.target()); if (this.goats.every((g) => g.mode === 'roof')) this.after(.12, () => { this.fuzz = this.t; this.on('fx', 'bleat'); }); /* front row seats */ this.lights = (this.lights % 3) + 1; r.struck++; r.glow = 1; this.after(.25, () => this.on('fx', 'lights')); this.later(1.6, () => { this.cloud.to = 900; this.cloud.dark = 0; }); }); return { act: r.struck ? 'again' : 'rod', meets: what };
  }
  strike([, x, y], caught = true) { const c = [this.cloud.x, 305]; this.bolt = { t: this.t, from: c, aim: [x, y], to: caught ? this.tip() : null, seed: Math.random() * 99 }; this.on('fx', 'zap'); this.on('shake', .7); }
  rise(x = this.need?.key === 'both' ? 150 : AT.strong) { const S = this.strong; if (!S.holds) { if (S.x !== x) S.on = 0; S.x = x; } if (!S.on) { S.on = 1; S.since = this.t; this.on('fx', 'jump'); this.after(.38, () => { this.on('fx', 'land'); this.on('dust', [S.x, 0, 14]); }); return .55; } return .1; }
  do_strong() {
    const S = this.strong, wet = this.goats.some((g) => ['float', 'roof', 'raft', 'post', 'maize'].includes(g.mode)) || ['water', 'goats', 'both', 'posts'].includes(this.need?.key), stuck = this.bus.sunk > 0; S.bow = 0;
    if (S.holds === 'canoe') return { act: 'carry' }; if (this.canoe.on && !this.canoe.v && this.need?.key === 'canoe') { this.putDown(); S.bow = 0; const w = this.rise(this.canoe.x); S.holds = 'canoe'; this.after(w, () => { S.liftTo = 1; this.on('fx', 'heave', 1); this.later(1.1, () => { this.canoe.v = 90; }); }); return { act: 'carry' }; }
    if (wet && !stuck && S.holds === 0) { if (this.fence.raft) { this.fence.raft = null; this.fence.rows = 0; } const w = this.rise(); S.holds = 'goats'; this.after(w, () => { S.liftTo = 1; this.all('aloft', .13); this.on('fx', 'heave', 0); }); return { act: 'goats' }; }
    if (S.holds === 0 || S.holds === 'goats') { const had = S.holds === 'goats', w = this.rise(); S.holds = had ? 2 : 1; this.after(w, () => { S.liftTo = 1; this.on('fx', 'heave', 1); this.bus.sunk = 0; this.on('dust', [AT.bus, 0, 10]); this.on('shake', .3); }); return { act: had ? 'both' : 'bus' }; }
    if (S.holds === 1) { S.holds = 2; this.all('aloft', .14); this.on('fx', 'heave', 2); return { act: 'stack' }; }
    if (S.holds === 2) { S.holds = 3; this.on('fx', 'heave', 4); this.on('dust', [AT.house, 0, 22]); this.on('shake', .6); return { act: 'house' }; }
    this.putDown(); return { act: 'down' };
  }
  putDown() { const S = this.strong; if (!S.on) return; if (S.holds === 'canoe') { Object.assign(S, { on: 0, holds: 0, lift: 0, liftTo: 0 }); this.canoe.on = 0; this.canoe.v = 0; return; } S.holds = 0; S.liftTo = 0; S.bow = this.t; for (const g of this.goats) if (g.mode === 'aloft') this.goat(g, this.water.to > 5 ? 'float' : 'ground', g.i * .1); this.after(.45, () => { this.on('fx', 'land'); this.on('dust', [AT.bus, 0, 10]); }); this.later(2.6, () => { if (S.holds === 0) S.on = 0; }); }
  open(n = 0) { const s = this.sale; Object.assign(s, { on: 1, since: this.t, n, sold: 0, at: this.t }); this.on('fx', 'bell'); }
  do_outbid() {
    const s = this.sale; if (s.sold) s.on = 0; let wait = .1; if (!s.on) { this.open(0); wait = .85; } const n = s.n + 1; this.after(wait, () => { s.n = n; s.at = this.t; this.on('fx', 'bid', n); this.after(.25, () => this.on('fx', 'glum')); });
    if (n >= PRICES.length - 1) this.after(wait + 1.3, () => { s.sold = 1; s.hammer = this.t; this.on('fx', 'knock'); this.later(5, () => { if (s.sold) s.on = 0; }); }); return { act: n >= PRICES.length - 1 ? 'sold' : 'outbid', meets: BIDDERS[n], from: BIDDERS[n - 1] };
  }

  step(dt) {
    this.t += dt; for (let i = 0; i < this.due.length; i++) if (this.due[i].t <= this.t) { const [d] = this.due.splice(i--, 1); d.fn(); }
    const w = this.water, S = this.strong, to = (v, a, k) => v + (a - v) * (1 - Math.exp(-dt * k));
    if (w.front !== null) { w.front += 640 * dt * (this.fence.rows && !this.fence.raft && w.to < 5 ? 1.2 : 1); if (this.fence.rows && !this.fence.raft && w.to < 5 && w.front > 150) w.front = null; else if (w.front > 1500) w.front = null; }
    w.level = to(w.level, w.to, w.to > w.level ? 3.2 : w.quick ? 2.2 : 1); if (w.to === 0 && w.level < 1.5) w.level = 0; w.dam = to(w.dam, w.damTo, 4); if (w.dam < 1 && !w.damTo) w.dam = 0; w.flow = Math.max(0, w.flow - dt * .14);
    const f = this.fence; if (f.raft) { f.raft.v = Math.min(62, f.raft.v + 34 * dt); f.raft.x += f.raft.v * dt; }
    if (!this.need && w.to > 0 && this.t - w.at > 26) { this.dry(); } if (!this.need && w.damTo > 0 && this.t - w.at > 40) w.damTo = 0; if (!this.need && this.sale.on && this.t - this.sale.at > 30) this.sale.on = 0;
    this.cloud.x = to(this.cloud.x, this.cloud.to, 3.4); this.rod.glow = Math.max(0, this.rod.glow - dt * .9); S.lift = to(S.lift, S.liftTo, 7);
    const up = (v, on) => clamp(v + (on ? dt / .55 : -dt / .4), 0, 1); this.busUp = up(this.busUp, S.liftTo && [1, 2, 3].includes(S.holds)); this.house = up(this.house, S.holds === 3);
    if (S.holds && S.holds !== 'canoe' && this.need?.key !== 'both') S.x = to(S.x, AT.strong, 5); // back to the middle of the yard with whatever she has
    if (S.holds === 'canoe') { S.x = this.canoe.x; if (!this.canoe.on || this.canoe.x > 1050) { Object.assign(S, { on: 0, holds: 0, liftTo: 0, lift: 0, x: AT.strong }); this.canoe.on = 0; this.canoe.v = 0; } }
    if (w.to === 0 && w.level < 5) for (const g of this.goats) if (g.mode === 'float') this.goat(g, 'ground');
    if (this.fence.rows === 2 && this.t - this.fence.since > 1) for (const g of this.goats) if (g.mode === 'ground' && !g.from && !g.hop && (this.t * .55 + g.i * .33) % 1 < dt * .6) { g.hop = { t: this.t, h: 74 }; }
    if (this.bus.float && w.level < 6) this.bus.float = 0; const c = this.canoe; if (c.on && c.v) { c.x += c.v * dt; if (c.x > 1100) { c.on = 0; c.v = 0; c.pass = 0; } }
    for (const g of this.goats) { const [x, y] = this.spot(g), u = clamp((this.t - g.since) / .55, 0, 1), px = g.x; if (u < 1 && g.from) { const e = ease(u); g.x = mixn(g.from[0], x, e); g.y = mixn(g.from[1], y, e) + Math.sin(u * Math.PI) * (46 + Math.abs(y - g.from[1]) * .2); } else { if (g.from) { g.from = null; this.on(g.mode === 'float' ? 'splash' : 'dust', [x, y, 5]); } g.x = x; g.y = y; } if (Math.abs(g.x - px) > .4 * dt * 60 * .3 && !['float', 'aloft'].includes(g.mode)) g.face = g.x > px ? 1 : -1; if (g.mode === 'aloft') g.face = 1; g.moving = Math.abs(g.x - px) / dt; if (g.hop && this.t - g.hop.t > .3) g.hop = null; }
    if (this.need) this.need.step?.(this, dt);
  }
  hopOf(g) { return g.hop ? Math.sin(clamp((this.t - g.hop.t) / .3, 0, 1) * Math.PI) * g.hop.h : 0; }
}

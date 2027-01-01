// The tower and the goat, with no page in them: time, jumping, steps, water. app.js draws it, bots.js plays it. y goes up; a step is ROW high; the tower is W wide.
//
// Touch anywhere: the goat jumps at once and flies to the side the finger is on. If the finger is over a step of the next row, or on the step itself, the goat
// is bound for that step (sure) and comes down on it, moving or not. Touch a step while still in the air and the goat goes there as soon as it has landed.
// A syllable step that belongs to the word holds. One that does not cracks underfoot: a quick goat can still spring across to another, a slow one tumbles a step down.
// The word's last step is a drum: it throws the goat up through the empty steps, further the more words in a row were climbed without a wrong foot;
// every fifth in a row it is a flight, all the way to the next word, and the goat puts on something fine.
// Water rises from below. In it the goat floats, and has three breaths. From the water it leaps to the step the finger is over, or to any empty step; a touch over no step
// of a word only hops, because nobody is to be charged for a syllable they did not choose. The water never covers a step the word still needs, and it waits while
// there is something to listen to: the word itself, then the steps of a fork the first time the goat stands under it.
export const W = 360, ROW = 100, BOARD = 100, STEP = 1 / 120, REST = 6; // REST: empty steps between two words
const V0 = 792, UP = 1900, CUT = 3400, DOWN = 2700, FALL_MAX = 1000, RUN = 540, EDGE = 12;
/** Further below than this, the water hurries. Words in a row without a wrong foot let it lag: a lead that was earned. */
export const lead = (streak) => 360 + 70 * Math.min(6, streak);
export const TAP = .07, COYOTE = .1, BUFFER = .15;
const COLS = [66, 180, 294], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Which of the three places across the tower a step is in: -1 left, 0 middle, 1 right. The keys, and the keys drawn on the steps, both go by this. */
export const side = (p) => Math.round((p.x0 - W / 2) / 114);
/** How the water keeps pace. It is never faster than this player has climbed: skill.able is their own speed on empty steps, in units a second, thinking and all; skill.think
 * how long they take over a fork they know, skill.puzzle over one that is new. Both are measured as they play and kept from climb to climb. push says how much of that speed the water has. It grows a little with every
 * clean word and with height, and drops after a wrong step or a ducking, so a beginner stays dry and the fast game is where a climber arrives. */
export const NEW = { able: 45, think: 4, puzzle: 5 };
export const ease = (h) => clamp(1 - h / 14000, .1, 1); // 1 in the street, less and less help on the way up

export class World {
  /** next(n) -> a word to climb (words.js, planner). lesson: a first climb. on: handlers. */
  constructor({ next, on = {}, rand = Math.random, lesson = false, skill = null }) {
    Object.assign(this, { next, on, rand, lesson }); this.skill = { ...NEW, ...skill }; this.push = .5; this.clean = 0; this.t = 0; this.rows = []; this.words = []; this.k = 0; this.n = 0; this.uid = 0; this.ended = false; this.streak = 0; this.flow = 0; this.built = []; this.wrongs = 0; this.jumps = 0;
    this.g = { x: W / 2, y: 0, vx: 0, vy: 0, on: null, air: 0, landed: 0, face: 1, target: null, px: W / 2, py: 0 }; this.held = false; this.want = -9; this.top = 0; this.breath = 3; this.water = lesson ? -300 : -280; this.rise = !lesson; this.wet = false;
    this.last = this.row(0, 'floor', [{ x: W / 2, w: W + 40 }]).plats[0]; this.g.on = this.last;
    this.empty(lesson ? 3 : 2, true); this.word(); this.word(); this.words[0].at = 0;
  }
  /** How long a wrong step holds before it falls: time for a newcomer to see it and spring across. */
  get crack() { return .5 + .9 * ease(this.top); }
  get high() { return this.rows.at(-1).y; }
  get cur() { return this.words[this.k]; }
  row(y, kind, plats, more = {}) { const r = { y, kind, ...more }; r.plats = plats.map((p) => ({ uid: ++this.uid, row: r, y, w: BOARD, state: 'solid', t: 0, x0: p.x, dx: 0, sq: 0, ...p })); this.rows.push(r); return r; }
  empty(count, first) {
    let was = first ? 1 : null; for (let i = 0; i < count; i++) {
      const y = this.high + ROW, n = this.words.length; let a = Math.floor(this.rand() * 3); if (a === was) a = (a + 1 + Math.floor(this.rand() * 2)) % 3; was = a; const plats = [{ x: COLS[a], w: 104 }];
      if (!first && this.rand() < .5) plats.push({ x: COLS[(a + 1 + Math.floor(this.rand() * 2)) % 3], w: 92 });
      if (n > 6 && i < count - 1 && plats.length === 1 && this.rand() < .3 + Math.min(.3, n * .02)) Object.assign(plats[0], { x: 180, w: 92, sway: 70 + this.rand() * 30, ph: this.rand() * 6, rate: Math.min(2, .8 + n * .03) + this.rand() * .3 });
      if (n > 3 && (i === 1 || (i === 4 && count > REST)) && this.rand() < .5) Object.assign(plats.at(-1), { drum: true, w: 70 });
      this.row(y, 'empty', plats);
    }
  }
  word() {
    const spec = this.next(this.words.length), q = { ...spec, i: 0, wrong: 0, have: spec.rows.map(() => false), told: Infinity, rows: null, from: this.high + ROW }; let was = -1;
    q.rows = spec.rows.map((opts, i) => { const cols = [0, 1, 2]; if (opts.length === 2) { let off = Math.floor(this.rand() * 3); if (off === was) off = (off + 1) % 3; was = off; cols.splice(off, 1); } return this.row(this.high + ROW, 'say', opts.map((o, j) => ({ x: COLS[cols[j]] + (opts.length === 2 ? (this.rand() - .5) * 12 : 0), text: o.text, ok: o.ok })), { q, i, last: i === spec.rows.length - 1 }); });
    q.to = this.high; this.words.push(q); q.gap = REST; this.empty(REST);
  }
  /** Say it: the page plays the recording; told is about when it is over, for players who are not people. */
  begin(after = 0) { const q = this.cur; q.told = this.t + after + q.word.secs + .1; this.on.word?.(q, after); }

  // ---- the hand. x, y: where the finger is, in the tower's units; y only when there is one (a key has none)
  press(x, y = null) {
    const g = this.g; this.held = true; this.want = this.t; this.goal = null; if (y !== null) for (const r of this.rows) if (r.y > g.y + 20) for (const p of r.plats) if (p.state === 'solid' && !p.off && Math.abs(x - p.x) <= p.w / 2 + 6 && y < p.y + 12 && y > p.y - (r.kind === 'say' ? 52 : 32)) this.goal = p;
    this.wish = clamp(x, 18, W - 18); if (g.on || this.wet) g.target = this.wish; else if (!this.goal || this.goal.y <= (g.sure ? g.sure.y : g.up + ROW) + 5) this.aim(x); this.tryJump();
  }
  /** -1 left, 0 middle, 1 right: a key goes to the step in that place in the next row, as the directions say. A step alone in its row takes any key. With a choice of steps and none in
   * that place, the goat stays where it is (from the water it hops), because nobody is to be charged for a step they did not choose. */
  key(d) {
    const g = this.g, land = g.on || this.wet ? null : g.sure?.row ?? this.rows.find((r) => r.y > g.up + 10), r = land ? this.rows.find((q) => q.y > land.y + 10) : this.ahead_(); if (!r) return this.press(g.x);
    const open = this.open(r).filter((p) => p !== g.on), p = open.length < 2 ? open[0] : open.find((o) => side(o) === d); if (p) this.press(p.x, p.y - 10); else if (!open.length) this.press(g.x); else if (this.wet) this.press(COLS[d + 1]); else this.on.nothing?.();
  }
  aim(x) { const g = this.g; x = clamp(x, 18, W - 18); if (g.sure) { if (Math.abs(x - (g.aimed ?? x)) < 14 && x !== this.wish) return; const o = this.over(g.sure.row, x); if (o || g.leap === 'drum') g.sure = o ?? this.nearest(g.sure.row, x); else if (g.leap !== 'wet') { g.sure = null; g.target = x; } } else g.target = x; g.aimed = x; }
  open(row) { return row.plats.filter((p) => p.state === 'solid' && !p.off); }
  nearest(row, x) { const open = this.open(row); return open.reduce((a, b) => (Math.abs(b.x - x) + (b.sway ? 40 : 0) < Math.abs(a.x - x) + (a.sway ? 40 : 0) ? b : a), open[0]); }
  over(row, x) { return this.open(row).filter((p) => Math.abs(p.x - x) <= p.w / 2 + 8).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; }
  /** The row a jump from here goes to. */
  ahead_() { const g = this.g, crack = g.on?.state === 'crack' ? g.on.row : !g.on && g.from?.state === 'gone' ? g.from.row : null; return crack ?? this.rows.find((q) => q.y > (this.wet ? this.water + 8 : g.y + 10) && !(this.wet && q.kind === 'say' && q.q.have[q.i]) && this.open(q).length); }
  lift() { this.held = false; }
  tryJump() {
    const g = this.g, late = this.t - this.want; if (this.ended || late > (this.goal ? .7 : BUFFER) || g.spring) return false; const weak = g.on?.state === 'crack' || (!g.on && g.from?.state === 'gone'), wet = this.wet;
    if (!g.on && !wet && !(g.air < COYOTE && g.vy <= 0 && g.from?.state === 'gone')) return false;
    const r = this.ahead_(), goal = this.goal?.state === 'solid' && !this.goal.off ? this.goal : null; if (this.goal && late > .03 && goal?.row !== r) { this.want = -9; return false; } // it was for a step that is not the next one after all
    const near = goal && (goal.row === r || (wet && !(r?.kind === 'say' && !r.q.have[r.i]) && goal.y - g.y < 230 && goal.row.kind !== 'say')); g.target = near ? goal.x : this.wish; g.sure = near ? goal : (r && this.over(r, g.target)) ?? (wet && r?.kind === 'empty' ? this.nearest(r, g.target) : null);
    const pace = wet || weak ? 1 : 1 + .05 * this.flow; g.pace = pace; g.from = null; this.want = -9; this.goal = null; this.jumps++; if (r?.kind === 'say' && r.q === this.cur && !weak && !r.shown) { const took = Math.min(12, this.t - Math.max(g.landed, r.q.told)); const k = r.q.fresh || r.q.wrong ? 'puzzle' : 'think'; if (took > 0) this.skill[k] += (took - this.skill[k]) * (took > this.skill[k] ? .4 : .12); } g.leap = wet ? 'wet' : 'free'; g.up = g.y; g.aimed = g.target;
    g.vy = wet ? (g.sure ? Math.sqrt(2 * UP * (g.sure.y - g.y + 48)) : 520) : V0 * (weak ? .66 : 1) * pace; if (wet && !g.sure) { g.target = g.x; this.gulp = .8; } // (from a cracking step the jump is too weak for the next step up: across, never past)
    g.on = null; g.air = 0; g.tumble = false; g.launch = false; const to = g.sure?.x ?? g.target; g.vx = clamp((to - g.x) * 5, -RUN, RUN) * .7; if (Math.abs(to - g.x) > 6) g.face = Math.sign(to - g.x); this.wet = false; g.y += .1; this.on.jump?.(g, wet, weak); return true;
  }

  step(dt = STEP) {
    if (this.ended) return; const g = this.g; this.t += dt; g.px = g.x; g.py = g.y;
    for (const r of this.rows) for (const p of r.plats) {
      p.dx = 0; if (p.sway) { const x = p.x0 + Math.sin(this.t * p.rate + p.ph) * p.sway; p.dx = x - p.x; p.x = x; }
      if (p.state === 'crack' && (p.t += dt) > this.crack) { p.state = 'gone'; p.t = 0; if (g.on === p) { g.on = null; g.air = COYOTE - .04; g.from = p; g.vy = -40; g.vx = 0; g.tumble = true; g.target = this.last.x; g.own = false; this.on.tumble?.(p); } }
    }
    // ---- the water
    const gap = g.y - this.water, q = this.cur, need = q && !q.done && q.rows.find((r) => !q.have[r.i]), wait = this.t < q.told && q.told < 1e9, fork = g.on || this.wet ? need && !wait && this.rows.find((r) => r.y > Math.max(g.y, this.wet ? this.water : g.y) + 10) === need : false; let pace = 1;
    const soft = ease(this.top), S = this.skill; if (wait && (g.on || this.wet)) pace = 0;
    else if (fork) { need.wait ??= Math.max(1, 2.5 * (q.fresh || q.wrong ? S.puzzle : S.think)) + 1.5; if ((need.wait -= dt) > 0 || q.ringed) pace = 0; else pace = .5; } // looking, listening and thinking are free, two and a half times as long as this player usually takes, and at any height: only a climber who has shown they think fast is hurried
    if ((this.mercy = Math.max(0, (this.mercy ?? 0) - dt)) > 0) pace = 0; this.listening = pace === 0; this.calm = this.wet ? 1.2 : Math.max(0, (this.calm ?? 0) - dt);
    if (this.ebb > 0) { const d = Math.min(this.ebb, 260 * dt); this.ebb -= d; this.water -= d; }
    if (this.rise && !this.calm) { const near = Math.min(this.push, 2.5 + this.top / 8000) * S.able, far = Math.max(0, gap - lead(this.streak)) * .8; this.speed = (near + far) * pace; this.water += this.speed * dt; if (need) this.water = Math.min(this.water, Math.max(this.water - this.speed * dt, need.y - 40)); } // far below, it catches up, but only to where it can be seen coming
    if (g.spring) { g.spring -= dt; if (g.spring <= 0) { g.spring = 0; this.launch(g.rows); } }
    else if (g.on) { g.x += g.on.dx; if (g.on.row.kind !== 'floor') { const m = Math.max(0, g.on.w / 2 - 17); g.x += (clamp(g.x, g.on.x - m, g.on.x + m) - g.x) * Math.min(1, dt * 14); } g.vx = 0; g.air = 0; this.tryJump(); if (g.on && g.y < this.water - 14) { g.on = null; this.dip(); } }
    else if (this.wet) { g.y += (this.water - 12 - g.y) * Math.min(1, dt * 9); g.vy = 0; if (g.target != null) g.vx += (clamp((g.target - g.x) * 6, -120, 120) - g.vx) * Math.min(1, dt * 8); g.x = clamp(g.x + g.vx * dt, 20, W - 20); this.gulp = Math.max(0, (this.gulp ?? 0) - dt); if (!this.gulp && !this.listening) this.breath -= dt / (1.2 + 1.8 * ease(this.top)); if (this.breath <= 0) return this.end(); this.tryJump(); }
    else { this.gulp = Math.max(0, (this.gulp ?? 0) - dt); this.fly(g, dt); }
    while (this.rows.length && this.rows[0].y < this.water - 500) this.rows.shift();
  }
  fly(g, dt) {
    g.air += dt; const P = (g.pace ?? 1) ** 2, a = g.launch ? (g.vy > 0 ? 1250 : 2000) : g.vy > 0 ? (this.held || g.leap === 'wet' || g.air < TAP || Math.abs((g.sure?.x ?? g.target) - g.x) > 60 ? UP : CUT) * P : g.tumble ? 1200 : DOWN * P;
    if (g.sure) g.target = g.sure.x; const run = g.sure ? 760 : RUN; g.vy = Math.max(-FALL_MAX, g.vy - a * dt); if (g.target != null) { const v = clamp((g.target - g.x) * 13, -run, run), d = 6500 * dt; g.vx += clamp(v - g.vx, -d, d); }
    g.x += g.vx * dt; if (g.x < 20 || g.x > W - 20) { g.x = clamp(g.x, 20, W - 20); g.vx = 0; } const was = g.y; g.y += g.vy * dt;
    if (g.vy <= 0) for (const r of this.rows) { if (r.y > was + .01 || r.y < g.y || r.y < this.water - 10) continue; const p = g.sure ? (g.sure.row === r ? g.sure : null) : r.plats.find((q) => q.state !== 'gone' && !q.off && Math.abs(q.x - g.x) <= q.w / 2 + EDGE); if (p) return this.land(p); }
    if (g.y < this.water - 14) this.dip();
  }
  trouble(n) { this.push = Math.max(this.floor, this.push - n); }
  /** However much trouble there has been, the water has at least this much of the player's speed: next to nothing in the street, more with height, and less for every word climbed clean. */
  get floor() { return Math.max(.3, .3 + this.top / 4000 - .1 * this.clean); }
  dip() { this.wet = true; this.trouble(.05); if (!(this.gulp > 0)) this.breath = Math.max(Math.min(this.breath, .3), this.breath - .22 - this.top / 50000); /* every ducking costs a little, but not a hop */ this.g.tumble = this.g.launch = false; this.flow = 0; this.on.splash?.(); this.tryJump(); }
  launch(rows) { const g = this.g; g.on = null; g.air = 9; g.launch = true; g.leap = 'drum'; g.vy = Math.sqrt(2 * 1250 * (rows * ROW + 42)); const r = this.rows.find((q) => Math.abs(q.y - (g.y + rows * ROW)) < 5); g.sure = r && this.nearest(r, this.held ? this.wish : g.x); g.aimed = g.target; this.on.launch?.(rows); }
  land(p) {
    const g = this.g, hard = Math.min(1, -g.vy / 800), r = p.row; if (r.kind === 'empty' && g.leap === 'free' && r.y - g.up === ROW) this.skill.able += (clamp(ROW / (this.t - g.landed), 20, 220) - this.skill.able) * .15; g.y = p.y; g.vy = 0; g.on = p; g.air = 0; g.landed = this.t; g.tumble = g.launch = false; g.sure = null; p.sq = 1; if (p.state === 'crack') return; const up = p.y > this.top + 1; this.top = Math.max(this.top, p.y); this.on.land?.(p, hard);
    if (r.kind === 'say') {
      const q = r.q; if (!p.ok) { p.state = 'crack'; p.t = 0; r.shown = true; q.wrong++; this.wrongs++; this.mercy = .5 + 2 * ease(this.top); if (q.wrong < 3) r.wait = Math.max(r.wait ?? 0, 2 * this.skill.think); this.trouble(.02); this.streak = 0; this.flow = 0; this.on.wrong?.(p, q); return; }
      this.last = p; if (!q.have[r.i]) { for (let i = 0; i < r.i; i++) if (!q.have[i]) { q.have[i] = true; q.wrong++; } // (cannot happen: the water waits for them)
        q.have[r.i] = true; q.i = r.i + 1; this.flow = Math.min(5, this.flow + 1); for (const o of r.plats) if (o !== p && o.state === 'solid') { o.off = true; o.offT = this.t; } this.on.right?.(p, q); if (r.last) return this.finish(q); }
    } else { this.last = p; if (this.cur && p.y > this.cur.to) this.lost(); if (p.drum && up) { g.spring = .1; g.rows = 3; this.on.drum?.(p); } }
    this.tryJump();
  }
  finish(q) {
    this.next.done?.(q.word);
    const clean = !q.wrong; q.done = true; if (clean) this.clean++; this.push = Math.max(this.floor, Math.min(this.push, this.floor + .3) + .03); if (clean) this.ebb = 230; /* a clean word, and the water sinks back two steps and more */ if (clean) { this.streak++; q.breath = this.breath < 3; this.breath = Math.min(3, this.breath + (this.top < 25000 ? 1 : .5)); } else { this.streak = 0; this.next.missed?.(q.word, q.n); }
    this.built.push(q); if (!this.rise) { this.rise = true; this.water = Math.max(this.water, this.g.y - 520); this.on.water?.(); } const fly = clean && this.streak % 5 === 0; if (fly) this.prize = (this.prize ?? 0) + 1; const rows = fly ? q.gap : clean ? Math.min(REST, 2 + this.streak) : 2; this.g.spring = .14; this.g.rows = rows; this.want = -9; this.on.finish?.(q, clean, rows, fly); this.ahead(q.word.secs + .15);
  }
  lost() { const q = this.cur; if (q.done) return; this.next.missed?.(q.word, q.n); this.streak = 0; this.on.lost?.(q); if (!this.rise) this.rise = true; this.ahead(0); }
  ahead(after) { if (this.streak % 5 === 4 && this.words.length === this.k + 2) { this.empty(8); this.words.at(-1).gap += 8; } this.k++; if (this.words.length < this.k + 2) this.word(); this.begin(after); }
  end() { this.ended = true; this.on.over?.(); }
}

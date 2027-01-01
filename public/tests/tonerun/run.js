// The rules of the run, with no page in them: time, the ground, the runner's height, what counts. app.js draws it.
//
// A word is said. LEAD beats later its ground arrives, one plank a beat, each at the height of its syllable. The runner is at one of three
// heights: high while the upper pad is held, low while the lower one is, the middle with hands off. For each plank one of three things happens:
//   step   at its height as it arrives. The streak, the speed and the stars are all made of these and of nothing else.
//   late   got there after it was plain to see. It is not a miss, and it is not counted as right.
//   miss   never got there.
// A plank carries the runner to its end once they are on it, so a tap does a whole syllable and letting go early costs nothing.
// By ear, the runner sees to the planks that are given; the player only says where the hidden ones are. An answer may come any time after the word
// is said, and stands until its plank has come. wait: how many seconds the street will stop at the edge for an answer. For a word not yet
// known that is for ever: thinking is not on the clock.
// Dust hides a plank's height until the moment it arrives, so nobody can be in step with a dusty one by looking. Nothing ever stops the run.
import { LANE } from './tones.js';

export const MOVE = 0.12;    // seconds from one height to the next; it begins on the frame after the touch
export const IN_STEP = 0.2;  // the hand may be this much behind the plank's edge: quicker than anybody can see and answer
const SAVE = 0.62, SAVE_MAX = 0.55; // after that, late, until this part of a beat (or this many seconds) has gone
const TAP = 0.35;            // a touch shorter than this is a tap, and a tap means "the next plank": the runner stays up, or down, until it has come
const FLAIL = 6, FLAIL_IN = 0.75;   // this many changes in this time is mashing: nothing counts until it settles

export class Run {
  /** next(run) gives the next word, or null when the run is over: { word, help, hidden: [per syllable], open: [the heights each could be at], note }. on: event handlers. teach: the tones not met yet. */
  constructor({ beat, next, on = {}, lead = 2, teach = null }) {
    Object.assign(this, { beat, next, on, leadBeats: lead, teach });
    this.t = 0; this.real = 0; /* the hand's clock: it goes on when the street waits */ this.items = []; this.cursor = 2 * beat; this.over = false; this.beatNo = -1; this.count = 0; this.stun = 0; this.rate = 1;
    this.want = 0; this.prev = 0; this.from = 0; this.moved = -9; this.pending = null; this.aim = null; this.on_ = null; this.leave = null; this.auto = -9; this.changes = []; this.judged = -9; this.answering = this.flicked = this.steered = false; this.held = 0; this.stopped = null;
    this.flow = 0; this.streak = 0; this.bestStreak = 0; this.trip = 0; this.steps = 0; this.lates = 0; this.misses = 0; this.decks = []; this.slow = 1; this.waiting = null;
    this.more();
  }
  get total() { return this.steps + this.lates + this.misses; }
  get height() { const u = Math.min(1, (this.t - this.moved) / MOVE), k = 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; return this.from + (this.want - this.from) * k; } // a little past, then settled
  get speed() { if (this.home) return Math.max(0, 1 - (this.t - this.finishAt) / 0.7); return (1 + 0.9 * this.flow) * (1 - 0.6 * this.trip); }
  /** The hidden plank an answer now would be for, if there is one: the next that is still to come in a word that has been said. */
  get asked() { const d = this.decks.find((q) => q.state === 'ahead' && !q.given); return d?.dusty && d.it.said ? d : null; }
  /** Which cloud a pad means. After a plank that is known, High is up from it and Low is down: there is one cloud each way. At the start of a word it is the height itself. */
  meant(d, lane) {
    const before = d.it.decks[d.i - 1]; if (!before || d.it.help === 'read') return lane;
    const base = before.lane; return this.cloud(d, lane === 0 ? (d.open.includes(0) ? Math.sign(-base) : 0) : Math.sign(lane - base));
  }
  /** The cloud up (1), level (0) or down (-1) from the plank before; if there is none that way, the nearest to it. */
  cloud(d, way) { const base = d.it.decks[d.i - 1].lane, at = (w) => d.open.find((l) => Math.sign(l - base) === w); return at(way) ?? at(0) ?? d.open.at(way < 0 ? 0 : -1); }
  choose(d, lane) { if (d.choice !== lane) { d.choice = lane; this.on.choose?.(d); } d.answered ??= this.real; }
  /** A flick of the pointer, up (1) or down (-1). It needs no aim and nothing held: the height stays until the next flick, or the word's end. */
  flick(way) {
    const q = this.asked, d = q ?? this.decks.find((x) => x.state === 'ahead'), before = q && q.i && q.it.help !== 'read' ? q.it.decks[q.i - 1].lane : null;
    if (q) { this.choose(q, before === null ? Math.max(-1, Math.min(1, (q.choice ?? this.want) + way)) : this.cloud(q, way)); this.answering = true; return; }
    this.flicked = true; this.go(d && Math.sign(d.lane - this.want) === way ? d.lane : Math.max(-1, Math.min(1, this.want + way)));
  }
  /** A click or the space bar: the same height again, or the middle where nothing came before. */
  same() { const q = this.asked; if (!q) { this.flicked = false; this.go(0); return; } this.choose(q, q.i && q.it.help !== 'read' ? this.cloud(q, 0) : q.choice ?? 0); this.answering = true; }
  /** Where the hand is: 1 up, -1 down, 0 off (or on the middle: firm, which ends a tap at once). */
  hand(lane, firm = false) {
    if (lane === this.held && !firm) return; const was = this.held; this.held = lane;
    const q = this.asked; if (q) { if (lane || firm) { this.pending = this.aim = this.leave = null; this.choose(q, this.meant(q, lane)); this.answering = true; } if (lane) { this.pressed = this.real; this.pressedAt = this.t; } return; }
    if (!lane && !firm && this.answering) { this.answering = false; if (!this.steered) this.go(0); return; }
    this.answering = this.flicked = false;
    if (lane !== 0) { this.pending = this.aim = this.leave = null; this.go(lane); this.pressed = this.real; this.pressedAt = this.t; return; }
    if (!was && !firm) return;
    const under = this.on_, end = under && under.at + this.beat * 0.8, next = this.decks.find((d) => d.state === 'ahead'); // it may be underfoot already
    if (firm) { this.pending = this.aim = this.leave = null; this.go(0); }
    else if (under && this.t < end && this.want === under.lane && !(this.pressedAt > under.doneAt && this.real - this.pressed < TAP && next)) this.leave = end; // (a new tap while on it is for the next one)
    else if (this.real - this.pressed >= TAP || this.judged >= this.pressedAt) { this.pending = this.aim = null; this.go(0); }
    else if (next && next.at - this.t < this.beat * 1.05) this.aim = next; else this.pending = this.pressed + 0.42;
  }
  go(lane) {
    if (lane === this.want) return; this.from = this.height; this.prev = this.want; this.want = lane; this.moved = this.t;
    this.changes = this.changes.filter((c) => this.t - c < FLAIL_IN); this.changes.push(this.t); this.on.move?.(lane, this.prev);
  }
  get flailing() { return this.changes.filter((c) => this.t - c < FLAIL_IN).length >= FLAIL; }
  /** The next word is chosen when this one is over, so that how it went can count, and so a word that went wrong stays up long enough to look at. */
  more() {
    if (this.done || this.items.some((it) => it.missed === undefined)) return;
    const n = this.next(this); if (!n) { this.done = true; this.finishAt = this.cursor + this.beat; this.endAt = this.finishAt + 1.7; return; }
    if (n.beat) this.nextBeat = n.beat; const B = n.beat ?? this.beat, w = n.word, len = w.end - w.start, lead = Math.max(this.leadBeats, Math.ceil((len + 0.3) / B)); let noteAt; if (n.note) { noteAt = this.cursor; this.cursor += (n.rest ?? 2) * this.beat; }
    const it = { ...n, beat: B, noteAt, say: this.cursor, said: false, decks: [] }, s = this.cursor + lead * B;
    w.tones.forEach((tone, i) => { it.decks.push({ it, i, tone, lane: LANE[tone], at: s + i * B, state: 'ahead', open: n.open?.[i] ?? [-1, 0, 1], dusty: !!n.hidden?.[i], clear: !n.hidden?.[i], given: !!n.hidden?.some(Boolean) && !n.hidden[i] }); });
    this.items.push(it); this.decks.push(...it.decks); this.cursor = it.decks.at(-1).at + B * (1 + (n.rest2 ?? 0.5)); // the finished word is left up for a moment
  }
  step(dt) {
    // the first time a height is met, and for every plank of a word that is being shown (it.shown: a ring round the right pad; nothing in it is counted), time all but stops at the plank's edge until the hand has found it
    const first = this.decks.find((d) => d.state === 'ahead'), shown = first?.it.shown && !first.dusty && !first.given, w = first && (this.teach?.has(first.tone) || shown) && first.at - this.t < 0.45 && this.want !== first.lane ? first : null;
    if (w !== this.waiting) { this.waiting = w; this.on.teach?.(w); }
    if (w) { this.changes = []; if (this.aim && this.aim.lane !== this.want) { this.aim = null; if (!this.held) this.go(0); } } // finding the right hand while time waits is not mashing
    const s = !w && this.asked, stop = s && (s.waited ?? 0) < (s.it.wait ?? 0) && s.choice === undefined && s.at - this.t < 0.42 ? s : null; if (stop !== this.stopped) { this.stopped = stop; this.on.wait?.(stop); }
    if (stop) { this.changes = []; stop.waited = (stop.waited ?? 0) + dt; }
    if (stop && stop.at - this.t < 0.05) this.slow = 0;
    this.slow += ((stop ? (stop.at - this.t < 0.14 ? 0 : 0.25) : w ? (w.at - this.t < 0.12 ? 0 : 0.18) : 1) - this.slow) * Math.min(1, dt * 14); if (w && w.at - this.t < 0.04) this.slow = 0;
    this.real += dt; this.stun = Math.max(0, this.stun - dt); this.rate = this.slow * (this.stun ? 0.35 : 1); dt *= this.rate; this.t += dt; const t = this.t;
    if (this.pending !== null && this.real >= this.pending) { this.pending = null; this.go(0); }
    for (const it of this.items) if (!it.said && t >= it.say) { this.beat = it.beat; this.count = 0; this.beatNo = -1; } // the walking beat starts afresh on each word, at that word's pace
    this.count += dt / this.beat; const b = Math.floor(this.count * 2); if (b !== this.beatNo) { this.beatNo = b; this.on.beat?.(b); }
    for (const it of this.items) { if (it.note && !it.noted && t >= it.noteAt) { it.noted = true; this.on.note?.(it); } if (!it.said && t >= it.say) { it.said = true; this.on.say?.(it); } }
    this.steer(t);
    for (const d of this.decks) {
      if (d.state !== 'ahead' || t < d.at) continue; const late = t - d.at; d.first ??= this.want; // where the runner was as it arrived
      if (!d.clear) { d.clear = true; d.clearAt = t; }
      // where a tap leaves the runner when it runs out is nobody's answer
      const drifted = this.want === 0 && this.auto >= d.at;
      if (this.want === d.lane && !this.flailing && !drifted) this.land(d, this.moved > d.at ? this.moved - d.at : 0);
      else if (late > Math.min(SAVE_MAX, SAVE * this.beat)) this.miss(d);
    }
    if (this.aim && this.aim.state !== 'ahead') { const a = this.aim; this.aim = null; if (!this.held) { if (a.state === 'miss') { this.go(0); this.auto = t; } else this.leave = a.at + this.beat * 0.8; } }
    if (this.leave !== null && t >= this.leave) { this.leave = null; if (!this.held) this.go(0); }
    while (this.decks.length && this.decks[0].at < t - 6) this.decks.shift(); while (this.items.length && this.items[0].decks.at(-1).at < t - 6) this.items.shift();
    this.trip = Math.max(0, this.trip - dt / 0.55); if (this.finishAt && t >= this.finishAt && !this.home) { this.home = true; this.on.home?.(); } this.more();
    if (this.done && t >= this.endAt && !this.over) { this.over = true; this.on.over?.(); }
  }
  /** In a word with hidden planks the runner goes by itself: to each given plank, and to each answer once the plank before is behind. */
  steer(t) {
    const d = this.decks.find((q) => q.state === 'ahead' || t < q.at + q.it.beat * 0.8); this.steered = !!d && d.it.said && d.it.hidden?.some(Boolean); if (!this.steered) { if (this.was_) { this.was_ = false; this.answering = false; this.go(0); } else if (this.flicked && !this.decks.some((q) => q.it.said && (q.state === 'ahead' || t < q.at + q.it.beat * 0.8))) { this.flicked = false; this.go(0); } return; }
    this.was_ = true; this.aim = this.leave = this.pending = null; const n = this.decks.find((q) => q.state === 'ahead'); if (!n || n.it !== d.it) return; const before = n.it.decks[n.i - 1]; if (before && t < before.at + n.it.beat * 0.35) return;
    if (n.given) { if (n.at - t < 0.32) this.go(n.lane); } else if (n.choice !== undefined) this.go(n.choice);
  }
  land(d, late) {
    d.doneAt = this.judged = this.t; this.on_ = d; this.teach?.delete(d.tone);
    if (d.given) { d.state = 'step'; this.on.given?.(d); this.ended(d); return; }
    if (late <= IN_STEP) { d.state = 'step'; if (!d.it.shown) { this.steps++; this.streak++; } this.bestStreak = Math.max(this.bestStreak, this.streak); this.flow = Math.min(1, this.flow + 0.09); this.on.land?.(d); }
    else { d.state = 'late'; if (!d.it.shown) { this.lates++; this.streak = 0; } this.flow = Math.max(0, this.flow - 0.06); this.on.late?.(d); }
    this.ended(d);
  }
  miss(d) { d.state = 'miss'; d.her = this.want; d.doneAt = this.judged = this.t; if (!d.it.shown) { this.misses++; this.streak = 0; } this.flow = Math.max(0, this.flow - 0.28); this.trip = 1; this.stun = 0.5; // the street catches its breath too: a moment to see what it was
    this.on.miss?.(d); this.ended(d); }
  ended(d) { const it = d.it; if (d.i !== it.decks.length - 1) return; const n = (s) => it.decks.filter((x) => x.state === s).length; it.missed = n('miss'); it.late = n('late'); if (d.state !== 'step') this.cursor += this.beat; this.on.word?.(it); }
}

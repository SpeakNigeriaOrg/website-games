// Three players for finding out whether listening pays. They see what a person sees (Shift's public state) and have a person's hands: one touch at a
// time, a reaction to anything new, and the way from one thing to the next. Used by Node (many shifts, no screen) and by the page's check (real touches).
//   ear     acts on what was said, when the sentence is over      eye   waits for the picture      wild  touches anything
//   slow    like ear, but takes twice as long over every touch (somebody new to the game)
//   guess   gives anybody who has begun to speak any dish at all, and then another
//   half    knows half of the orders by ear, waits for the picture of the others
import { ORDERS, THINGS } from './orders.js';
export class Bot {
  constructor(kind, rand = Math.random) { this.kind = kind; this.rand = rand; this.next = 0; this.seen = new Map(); this.knows = {}; }
  r(a, b) { return a + (b - a) * this.rand(); }
  /** The orders this player has understood by now, each some 400 to 700 ms after it could be. */
  known(g) {
    const out = []; for (const c of g.seats) { if (c?.phase !== 'want') continue; const k = c.id + c.order + (c.more ? 'b' : ''), ear = this.kind === 'ear' || this.kind === 'slow' || (this.kind === 'half' && (this.knows[c.order] ??= this.rand() < .5)), can = c.shown || (ear && c.ended !== null); if (!can) continue;
      if (!this.seen.has(k)) this.seen.set(k, g.t + this.r(.4, .7)); if (g.t >= this.seen.get(k)) out.push(c); } return out.sort((a, b) => a.left - b.left);
  }
  /** What to touch now, or null. */
  move(g) {
    if (g.t < this.next) return null; const id = this.kind === 'wild' ? this.any(g) : this.kind === 'guess' ? this.guess(g) : this.pick(g); if (id) this.next = g.t + (this.kind === 'wild' ? this.r(.3, .5) : this.kind === 'slow' ? this.r(.8, 1.3) : this.r(.35, .65)); return id;
  }
  guess(g) { if (g.hand) { const c = g.seats.find((q) => q?.phase === 'want' && q.begun); return c ? (ORDERS[c.order].do === 'plate' && c.shown ? 'plate' + c.seat : 'seat' + c.seat) : null; } if (g.dirty) return 'sink'; const d = g.seats.find((q) => q?.plate && q.phase === 'want' && q.begun && this.rand() < .5); if (d) return 'plate' + d.seat; const l = g.tops.filter((k) => g.out(k) && k !== 'sink'); return l[this.rand() * l.length | 0]; }
  any(g) { const l = [...g.tops.filter((k) => g.out(k)), ...g.seats.flatMap((c, i) => (c ? ['seat' + i, 'seat' + i, 'plate' + i] : []))]; return l[this.rand() * l.length | 0]; }
  pick(g) {
    const l = this.known(g), h = g.hand, fits = (c, k) => ORDERS[c.order].take?.includes(k), can = (k) => g.tops.includes(k) && g.out(k) && (!g.stock[k] || g.stock[k].hot.some((x) => x < .4)) && (!THINGS[k].plated || g.clean > 0);
    if (h) { if (h.n === 1 && l.filter((c) => fits(c, h.item)).length > 1 && can(h.item)) return h.item; const c = l.find((x) => fits(x, h.item)); if (c) return 'seat' + c.seat; }
    for (const c of l) { const o = ORDERS[c.order]; if (o.do === 'plate') return 'plate' + c.seat; if (o.do) return o.do;
      const best = o.take.filter(can).sort((a, b) => l.filter((x) => fits(x, b)).length - l.filter((x) => fits(x, a)).length)[0]; if (best) return best; if (g.dirty) return 'sink'; }
    if (g.dirty && g.clean < 3) return 'sink'; const w = g.talk ? null : g.seats.filter((c) => c?.phase === 'want' && !c.shown && c.ended !== null && g.t - c.ended > .8).sort((a, b) => a.left - b.left)[0]; return this.kind !== 'ear' && this.kind !== 'slow' && w ? 'ask' + w.seat : null; // nothing to do: hear one again
  }
}
/** Plays shifts 1 to `to` in a row, remembering between them what was heard and caught, as the page does. */
export function career(make, kind, to, rand = Math.random, dt = 1 / 30) { const out = [], kept = { ear: {}, heard: {} }; const bot = new Bot(kind, rand); for (let n = 1; n <= to; n++) { const g = make(n, kept, rand); bot.next = 0; bot.seen.clear(); while (!g.over && g.t < 900) { g.step(dt); const id = bot.move(g); if (id) g.tap(id); } Object.assign(kept, { ear: g.ear, heard: g.heard, me: g.me }); out.push(g); } return out; }

/** Somebody new to it, with a person's ears, memory and hands. Nothing here is fast because it is a program:
 *  ear     a sentence heard once or twice is recognised a third of the time the next time it comes, and more with every hearing; half as well while busy with something else
 *  memory  one plan at a time; whatever was understood about anybody else has gone by the time this one is served, and has to be heard or seen again
 *  doubt   not sure, six in ten ask to hear it again (the page tells them they can); the rest wait
 *  head    two to three seconds from the end of what was said to a decision; a second or more from a picture; now and then the wrong idea altogether
 *  hand    travel by distance and size (Fitts), on a trackpad or with a thumb or on the keys; some touches land beside the thing
 * at(id) -> { x, y, w, h } or null: where a thing is on this screen. step(g) is called often; it answers { id, x, y } when a finger comes down, or null. */
export class Human {
  constructor({ hand = 'pad', at, rand = Math.random, keys = false }) { Object.assign(this, { hand, at, rand, keys, heard: {}, minds: new Map(), plan: null, move: null, here: null, last: null, busyUntil: 0 }); }
  r(a, b) { return a + (b - a) * this.rand(); }
  n() { return Math.sqrt(-2 * Math.log(1 - this.rand())) * Math.cos(6.2832 * this.rand()); }
  /** How likely a sentence is known, by how often it has been heard before now. */
  knows(order) { const h = this.heard[order] ?? 0; return h < 1 ? 0 : 1 - Math.exp(-.4 * h); }
  /** Seconds for the hand to get to a thing and press it. */
  travel(b) { const p = this.here ?? { x: b.x, y: b.y + 200 }, d = Math.hypot(b.x - p.x, b.y - p.y), bits = Math.log2(d / Math.max(20, Math.min(b.w, b.h)) + 1); return (this.hand === 'keys' ? this.r(.45, .9) : this.hand === 'pad' ? .45 + .27 * bits : .25 + .13 * bits) * this.r(.85, 1.25); }
  go(id, g, think) { this.plan = { id, at: g.t + think }; }
  step(g) {
    for (const c of g.seats) { // what has reached the ear or the eye
      if (c?.phase !== 'want') continue; const k = c.id + c.order + (c.more ? 'b' : ''); let m = this.minds.get(k); if (!m) this.minds.set(k, (m = { k, c, order: c.order, idea: null, ready: 0, said: 0, saw: false }));
      const over = c.ended !== null && g.talk?.c !== c; if (over && c.said > m.said) { m.said = c.said; if (!c.shown || c.teach) { const only = g.tops.filter((q) => g.out(q)).length === 1, p = only ? .9 : this.knows(c.order) * (this.move || this.plan ? .5 : 1); if (!c.shown && !m.idea) { if (this.rand() < p) { m.idea = 'right'; m.ready = g.t + this.r(2, 3) * (p > .75 ? .7 : 1); } else if (this.rand() < .1) { m.idea = 'wrong'; m.ready = g.t + this.r(2, 3); } else m.unsure = g.t + this.r(1.5, 2.5); } } this.heard[c.order] = (this.heard[c.order] ?? 0) + 1; }
      if (c.shown && !m.saw) { m.saw = true; m.ready = g.t + this.r(1, 1.7); m.idea = 'seen'; }
    }
    if (this.move) { if (g.t < this.move.at) return null; const v = this.move, b = this.at(v.id); this.move = null; if (!b) { this.plan = null; return null; } const s = this.hand === 'keys' ? 0 : this.hand === 'pad' ? .24 : .27, x = b.x + this.n() * b.w * s, y = b.y + this.n() * b.h * s; this.here = { x, y }; const hit = Math.abs(x - b.x) <= b.w / 2 && Math.abs(y - b.y) <= b.h / 2; this.plan = hit ? null : { id: v.id, at: g.t + this.r(.3, .6) }; this.last = g.t; return { id: hit ? v.id : null, x, y, key: this.hand === 'keys' ? v.id : null }; }
    if (this.plan) { if (g.t < this.plan.at) return null; const b = this.at(this.plan.id); if (!b) { this.plan = null; return null; } this.move = { id: this.plan.id, at: g.t + this.travel(b) }; return null; }
    this.think(g); return null;
  }
  think(g) {
    const alive = (m) => g.seats[m.c.seat] === m.c && m.c.phase === 'want' && m.c.order === m.order, l = [...this.minds.values()].filter((m) => alive(m) && m.idea && g.t >= m.ready), can = (k) => g.tops.includes(k) && g.out(k) && (!g.stock[k] || g.stock[k].n > 0) && (!THINGS[k].plated || g.clean > 0), say = (a, b) => this.r(a, b);
    let m = this.mine && alive(this.mine) && this.mine.idea ? this.mine : null; if (!m) { this.mine = null; if (g.hand && !l.length) return; m = l.sort((a, b) => a.c.left - b.c.left)[0] ?? null; }
    if (!m) { const q = [...this.minds.values()].find((a) => alive(a) && !a.idea && a.unsure && g.t >= a.unsure && !a.c.shown); if (q && (q.asks ??= this.rand() < .6)) { q.unsure = null; this.go('ask' + q.c.seat, g, say(.1, .4)); return; }
      if (g.dirty && g.clean < 3 && this.at('sink')) this.go('sink', g, say(.4, .9)); return; }
    if (this.mine !== m) { for (const q of this.minds.values()) if (q !== m && q.idea === 'right' && this.rand() < .6) q.idea = null; this.mine = m; } const c = m.c, o = ORDERS[c.order];
    if (m.idea === 'wrong') { if (!m.wrong) m.wrong = g.tops.filter((k) => can(k) && !['sink', 'pot', 'cloth'].includes(k) && !o.take?.includes(k)).sort(() => this.rand() - .5)[0]; if (!m.wrong) { m.idea = null; return; } if (g.hand?.item === m.wrong) { this.go('seat' + c.seat, g, say(.1, .3)); m.idea = null; m.said = c.said; } else this.go(m.wrong, g, say(.1, .3)); return; }
    if (o.do) { this.go(o.do === 'plate' ? 'plate' + c.seat : o.do, g, say(.1, .4)); return; }
    if (g.hand && o.take.includes(g.hand.item)) { this.go('seat' + c.seat, g, say(.1, .35)); return; } const k = o.take.filter(can)[0]; this.go(k ?? (g.dirty ? 'sink' : 'ask' + c.seat), g, say(.2, .6));
  }
}

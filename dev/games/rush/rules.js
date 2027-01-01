// One shift, without a screen: who comes, what they say, what is in the hand, what it earns. Pure: the page draws it, Node can play it (bots.js).
// Nothing here ever waits for a picture or a sound to finish: every touch counts at once, whoever is speaking.
import { ORDERS, THINGS, HOT, EDIBLE, CHORES, worktop } from './orders.js';
const CHORE_OF = { pot: 'cover', cloth: 'cloth' };
const COME = .45, HEAR_GAP = .12, PLATES = 4, WASH = .55, HEART = 8, READ = 2.4, GRACE = .35, GAP = .85; // HEART: so many by ear in a row win back somebody who walked out
/** What an order caught by ear pays, times ten coins. Only beating the lid raises it, and only a mistake takes it away: a wrong dish, or somebody walking out.
 * Serving from the picture pays a plain ten and leaves the run as it was. */
export const times = (streak) => (streak <= 21 ? 1 + Math.ceil(streak / 3) : 8 + Math.floor((streak - 21) / 10));

/** What is known about the player, and it is only ever what they have shown: ear, seconds from the end of the words to serving somebody without the picture;
 * eye, the same from the moment the picture is there. Somebody new is taken to be slow. The page keeps it from shift to shift. */
export const newcomer = () => ({ ear: 6, eye: 4 });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export class Shift {
  /** s: shiftOf(n). ms: order id (or 'hot') -> seconds its recording lasts; an order without one is never asked. ear: how often each order has been caught by ear before; heard: how often heard. me: newcomer(), or what it had become. */
  constructor(s, { ms, ear = {}, heard = {}, me = null, rand = Math.random, emit = () => {}, ring = null }) { // ring(order): is it to be shown first, with a ring round the right thing?
    Object.assign(this, { s, ring, ms, ear: { ...ear }, heard: { ...heard }, me: { ...newcomer(), ...me }, rand, emit, t: 0, heat: 0, width: s.places[0], good: 0, lastPay: 0, lives: s.lives ?? 0, over: false, coins: 0, streak: 0, best: 0, served: 0, people: 0, byEar: 0, lost: 0, wrong: 0, caught: {}, asked: {} });
    this.tops = worktop(s); this.pool = s.on.filter((o) => ms[o] && !CHORES.includes(o) && !(s.night && !(ear[o] >= 3))); this.chores = (s.chores ?? []).filter((o) => ms[o] && !(s.night && !(ear[o] >= 3))); this.bag = [];
    this.stock = {}; for (const k of this.tops) if (THINGS[k].max) this.stock[k] = { n: THINGS[k].max, next: 0, hot: Array(THINGS[k].max).fill(0) };
    this.clean = s.sit ? PLATES : Infinity; this.dirty = 0; this.washing = 0; this.lid = 0; this.cloth = 0;
    this.hand = null; this.seats = Array(s.places[1]).fill(null); this.free = this.seats.map((_, i) => .2 + i * 1.6); this.intro = [...this.pool, ...this.chores].filter((o) => !(this.heard[o] > 0) && o !== 'eaten').sort((a, b) => s.on.indexOf(a) - s.on.indexOf(b)); this.mine = {}; this.come_ = 0; this.since = 9; this.again = []; this.lastCome = -9; this.queue = []; this.talk = null; this.ids = 0; this.lesson = null; this.used = false; // lesson: { c, until }, a new order being heard for the first time; used: a plate has come back
  }
  // ---- who comes
  /** Orders already brought in that this player has yet to catch by ear. */
  shaky() { return this.pool.filter((o) => !this.intro.includes(o) && !(this.ear[o] > 0)); }
  /** Is it time for something new? Only when what is already here has been caught by ear, or has had a fair number of tries. */
  ripe() { return this.intro.length && (this.shaky().length < this.s.shaky || this.since >= (this.s.lives ? 8 : 5)) && this.since >= (this.come_ < 2 ? 0 : this.s.apart ?? 1); }
  /** What the next person wants. A new order is asked again at once if it is the only thing there is, and in any case two, four and seven people later, while it is still in the ear. */
  draw() {
    const at = ++this.come_; this.since++; if (this.ripe() && !CHORES.includes(this.intro[0])) { const o = this.intro.shift(), alone = this.pool.length - this.intro.filter((q) => !CHORES.includes(q)).length < 2; this.since = 0; for (const d of alone ? [1, 3, 5] : [2, 4, 7]) this.again.push([at + d, o]); return (this.lastOrder = o); }
    const due = this.again.filter(([t, o]) => t <= at && (o !== this.lastOrder || this.come_ < 3)).sort((a, b) => (this.ear[a[1]] ?? 0) - (this.ear[b[1]] ?? 0))[0]; if (due) { this.again.splice(this.again.indexOf(due), 1); return (this.lastOrder = due[1]); }
    const pool = this.pool.filter((o) => !this.intro.includes(o)), weak = this.shaky().filter((o) => o !== this.lastOrder); if (weak.length && this.rand() < .5) return (this.lastOrder = weak[this.rand() * weak.length | 0]);
    this.bag = this.bag.filter((o) => pool.includes(o)); if (!this.bag.length) { const b = [...pool]; for (let i = b.length - 1; i > 0; i--) { const j = this.rand() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } this.bag = b; }
    let o = this.bag.pop(); if (o === this.lastOrder && this.bag.length) { this.bag.unshift(o); o = this.bag.pop(); } return (this.lastOrder = o);
  }
  /** Is this on the worktop yet? A thing only a new order asks for is put there when that order is first said. */
  out(k) { if (k === 'sink') return this.used || this.heard.eaten > 0; const wants = (o) => (ORDERS[o].take?.length === 1 && ORDERS[o].take[0] === k) || ORDERS[o].do === k; if (this.s.night && ![...this.pool, ...this.chores].some(wants)) return false; return !this.intro.some(wants) || this.pool.some((o) => !this.intro.includes(o) && wants(o)); }
  come(i) {
    const steps = [this.draw()], busy = (o) => this.seats.some((c) => c?.steps.includes(o) || c?.order === o); if (CHORES.includes(this.intro[0]) && this.since >= 3 && this.ripe()) { steps.unshift(this.intro.shift()); this.since = 0; } else if (this.s.chore && this.rand() < this.s.chore) { const l = this.chores.filter((o) => this.heard[o] > 0 && !busy(o) && !(o === 'cover' && this.lid > 0) && !(o === 'cloth' && this.cloth > 0)); if (l.length) steps.unshift(l[this.rand() * l.length | 0]); }
    this.seats[i] = { id: ++this.ids, seat: i, phase: 'in', until: this.t + COME, steps, order: null, plate: false }; this.lastCome = this.t; this.emit('come', { c: this.seats[i] });
  }
  ask(c, order) {
    const wait = this.patience() * (ORDERS[order].rush ?? 1); Object.assign(c, { phase: 'want', order, wait, left: wait, said: 0, begun: false, ended: null, again: undefined, shown: false, tried: false, teach: !(this.heard[order] > 0), open: !(this.heard[order] > 0) || (order === 'eaten' && !(this.heard.jeun > 0)), // a dirty plate can only mean one thing until somebody has asked for more
      lid: this.lidTime(), full: this.lidTime() });
    // shown first: the picture is out, nobody loses patience, and it is not caught by ear. It comes back two people later under its lid, and somebody more comes for it
    c.ring = !this.s.night && !!this.ring?.(order) && !this.seats.some((q) => q && q !== c && q.ring && q.order === order); if (c.ring && !c.teach) { c.open = true; if (this.pool.includes(order)) { if (!this.s.lives) this.s.people++; this.again.push([this.s.lives ? this.come_ + 2 : Math.min(this.come_ + 2, this.s.people), order]); } }
    this.asked[order] = (this.asked[order] ?? 0) + 1; this.say(c);
  }
  /** How long a lid stays on: well over what this player has been needing without it. */
  lidTime() { return this.s.night ? 1e9 : clamp(this.me.ear * 1.6, 3, 11); }
  /** How long somebody waits: long enough for the lid, and then for this player to see to everybody at the counter. In the long lunch that shrinks and shrinks; a walk-out gives some of it back. */
  patience() { const easy = clamp(this.me.ear * 1.6, 3, 11) + 2.4 * this.me.eye * this.width + 2; return this.s.lives ? Math.max(2.8, easy * (.2 + 1.05 * Math.exp(-this.heat / 220))) : easy * (this.s.easy ?? 1.25); }
  /** Another place at the counter once the last few were served with time to spare; one fewer after a walk-out. */
  pace(c, ear) {
    const m = this.me, since = Math.max(this.lastPay, ear ? c.ended ?? this.t : c.shownAt ?? this.t); if (ear) m.ear = clamp(m.ear + (this.t - since - m.ear) * .3, 1, 9); else if (!c.open && !c.tried) m.ear = Math.min(9, m.ear * 1.06); if (!ear && c.shownAt !== undefined) m.eye = clamp(m.eye + (this.t - since - m.eye) * .25, .8, 8);
    this.lastPay = this.t; this.good = this.s.calm || c.left > c.wait * .4 ? this.good + 1 : 0; if (this.good >= (this.s.calm ? 6 : 4) && this.width < this.s.places[1] && (!this.s.calm || this.byEar > 1)) { this.width++; this.good = 0; this.free[this.width - 1] = this.t + .4; }
  }
  // ---- one voice at a time
  say(c, first = false, echo = false) { this.queue = this.queue.filter((q) => q.c !== c); if (first) this.queue.unshift({ c, order: c.order, now: true }); else this.queue.push({ c, order: c.order, echo }); }
  /** While somebody says something new, nobody talks over it and nobody's patience runs, until there has been time to read it. */
  learning() { const l = this.lesson; if (l && (this.t > l.until || this.seats[l.c.seat] !== l.c || l.c.phase !== 'want')) this.lesson = null; return !!this.lesson; }
  hush() { if (!this.talk) return; const { c, order, echo } = this.talk; this.talk = null; this.emit('hush', { c }); if (c.phase === 'want' && c.order === order && c.ended === null) { if (!echo) this.queue.push({ c, order }); } }
  speak(dt) {
    if (this.talk && this.t >= this.talk.end) { const { c, order } = this.talk; this.talk = null; this.quiet = this.t + HEAR_GAP; if (c.order === order && c.phase === 'want') c.ended ??= this.t; this.emit('said', { c }); }
    if (this.talk || this.t < (this.quiet ?? 0) || (this.learning() && this.queue[0]?.c !== this.lesson.c && !this.queue[0]?.now)) return;
    while (this.queue.length) { const q = this.queue.shift(), { c, order, echo } = q; if (this.seats[c.seat] !== c || (order !== 'hot' && (c.phase !== 'want' || c.order !== order)) || (order === 'hot' && c.phase !== 'cool')) continue; if ((echo || order === 'hot') && this.queue.length) continue;
      this.talk = { ...q, from: this.t, end: this.t + this.ms[order] }; if (order !== 'hot') { if (c.open && !c.shown) { c.shown = true; c.shownAt = this.t + this.ms[order]; if (c.teach) { this.lesson = { c, until: this.t + this.ms[order] + READ }; this.emit('teach', { c, order }); } } c.begun = true; c.said++; if (!echo) this.heard[order] = (this.heard[order] ?? 0) + 1; } this.emit('say', { c, order, ms: this.ms[order] * 1000 }); return; }
  }
  // ---- time
  step(dt) {
    if (this.over) return; this.t += dt; this.heat += dt; if (this.come_ >= this.s.people && !this.seats.some(Boolean)) { this.over = true; this.emit('end', {}); return; }
    for (const [k, q] of Object.entries(this.stock)) { const T = THINGS[k]; q.hot = q.hot.map((h) => Math.max(0, h - dt)); if (q.n < T.max) { q.next -= dt; if (q.next <= 0) { q.n++; q.hot.push(T.hot ?? 0); q.next = T.every; this.emit('ready', { thing: k }); } } }
    if (this.hand?.hot) this.hand.hot = this.hand.hot.map((h) => Math.max(0, h - dt));
    if (this.washing && (this.wash -= dt) <= 0) { this.washing--; this.clean++; this.wash = WASH; this.emit('washed', { more: this.washing }); }
    if (this.lid > 0 && (this.lid -= dt) <= 0) this.emit('lidoff', {}); if (this.cloth > 0 && (this.cloth -= dt) <= 0) this.emit('clothdry', {});
    this.seats.forEach((c, i) => {
      if (!c) { if (this.t >= this.free[i] && this.t - this.lastCome > .7 && i < this.width && !(this.come_ >= this.s.people)) this.come(i); return; }
      if (c.phase === 'in' && this.t >= c.until) this.ask(c, c.steps.shift());
      else if (c.phase === 'want') {
        if (c.begun && !this.s.calm && !this.learning() && !(c.teach && !this.s.lives) && !c.ring) c.left -= dt; // nobody loses patience before they have had their turn to speak
        if (!c.shown && c.ended !== null && ((this.opens(c) <= 0 && this.talk?.c !== c) || (!this.s.night && c.left < Math.min(this.me.eye * 1.2, c.wait * .3)))) { c.shown = true; c.shownAt = this.t; this.emit('show', { c }); this.say(c, false, true); } // the picture, and the words once more with it
        // a heart gone gives everybody else a moment
        if (c.left <= 0) { this.lost++; const cost = this.s.lives ? 0 : Math.min(this.coins, 20); this.coins -= cost; if (this.s.lives) { this.lives--; for (const o of this.seats) if (o && o !== c) o.left = Math.min(o.wait, o.left + 2.5); } this.heat = Math.max(0, this.heat - 40); this.width = Math.max(1, this.width - 1); this.good = 0; this.emit('lost', { c, cost, was: this.drop() }); this.go(c); if (this.s.lives && !this.lives) { this.over = true; this.emit('end', {}); } }
      } else if (c.phase === 'cool' && this.t >= c.until) this.pay(c, c.due);
      else if (c.phase === 'eat' && this.t >= c.until) { const more = !c.more && this.ms.jeun && this.pool.includes('jeun') && this.rand() < (this.s.more ?? 0); c.more = true; this.ask(c, more ? 'jeun' : 'eaten'); }
    });
    this.speak(dt);
  }
  go(c) { if (c.plate) { c.plate = false; this.dirty++; this.used = true; } this.seats[c.seat] = null; this.free[c.seat] = this.t + GAP * (1 + this.rand() * .3); if (this.talk?.c === c) this.hush(); }
  pay(c, { item, ear, last }) {
    this.pace(c, ear);    if (ear) { this.streak++; this.byEar++; this.ear[c.order] = (this.ear[c.order] ?? 0) + 1; this.caught[c.order] = (this.caught[c.order] ?? 0) + 1; } 
    this.best = Math.max(this.best, this.streak); const x = ear ? times(this.streak) : 1, coins = c.tried ? 5 : 10 * x; this.coins += coins; this.served++; this.emit('paid', { c, order: c.order, item, ear, coins, x, tried: c.tried }); if (ear && this.s.lives && this.lives < this.s.lives && this.streak % HEART === 0) { this.lives++; this.emit('heart', { c }); }
    if (item && !c.fed) { c.fed = true; this.people++; } if (last) { this.coins += 10; this.emit('two', { c, coins: 10 }); }
    if (c.steps.length) { this.ask(c, c.steps.shift()); return; }
    if (this.s.sit && item && THINGS[item].plated) { c.phase = 'eat'; c.until = this.t + this.s.sit; this.emit('eat', { c, item }); return; }
    c.phase = 'out'; this.emit('leave', { c, item }); this.go(c);
  }
  /** Did they catch it by ear: they had begun to say it, the lid was still on (or had that moment begun to lift), and nothing wrong had been tried first. */
  earOf(c) { const heard = c.ended !== null || (this.talk?.c === c && this.t - this.talk.from > .35), ear = heard && !c.open && (!c.shown || this.t - c.shownAt < GRACE) && !c.tried; if (this.talk?.c === c) this.hush(); return ear; }
  /** Not what they asked for: it goes back where it came from, they have waited longer for nothing, and they say it again. A mistake over something never heard before costs nothing. */
  drop() { const was = times(this.streak); this.streak = 0; return was; }
  no(c, item) { if (!c.teach && !c.ring) { c.left -= c.wait * .18; c.tried = true; } this.wrong++; this.emit('wrong', { c, item, was: c.teach || c.ring ? 1 : this.drop() }); if (item) this.putBack(true); if (this.talk?.c !== c) this.say(c, false, true); }
  // ---- touches
  /** id: a thing on the worktop, 'seat0'.. (the person), 'ask0'.. (their bubble), 'plate0'.. or 'hand'. */
  tap(id) {
    if (this.over) return; const m = /^(seat|ask|plate)(\d)$/.exec(id); if (!m) return id === 'hand' ? this.putBack() : this.thing(id);
    const c = this.seats[+m[2]]; if (!c || c.phase === 'in') return this.emit('nothing', { id });
    if (c.phase === 'want' && !c.begun && (m[1] === 'plate' || (this.hand && m[1] === 'seat'))) { this.hush(); this.say(c, true); this.quiet = 0; return this.emit('early', { c }); } // they have not said it yet: now they do
    if (m[1] === 'plate' && c.plate) { if (c.phase === 'want' && c.order === 'eaten') { const ear = this.earOf(c); c.plate = false; this.dirty++; this.used = true; this.emit('clear', { c }); this.pay(c, { ear }); } else if (c.phase === 'want') this.no(c, null); else this.emit('nothing', { id, keep: c }); return; }
    if (this.hand && m[1] !== 'ask') return this.give(c);
    if (c.phase !== 'want') return this.emit('nothing', { id });
    if (this.talk?.c !== c) { this.hush(); this.say(c, true); this.quiet = 0; c.asks = (c.asks ?? 0) + 1; if (!c.shown && c.ended !== null && !this.s.night) { if (c.asks > 1) c.lid = 0; if (c.asks < 3) c.again = Math.max(this.t + this.ms[c.order] + (c.asks > 1 ? .2 : Math.min(3.5, this.me.ear)), c.again ?? 0); } } this.emit('again', { c }); // asked once they say it again and there is time to act on it; asked twice the lid comes off
  }
  thing(k) {
    if (!this.tops.includes(k) || !this.out(k)) return;
    if (k === 'sink') { const n = this.dirty; if (!n) return this.emit('nothing', { id: k }); this.dirty = 0; if (!this.washing) this.wash = WASH; this.washing += n; return this.emit('wash', { n }); }
    if (k === 'pot' || k === 'cloth') { const o = k === 'pot' ? 'cover' : 'cloth', c = this.seats.find((x) => x?.phase === 'want' && x.order === o); if (k === 'pot') this.lid = 7; else this.cloth = 3; this.emit('chore', { thing: k, c }); if (c) this.pay(c, { ear: this.earOf(c) }); return; }
    const T = THINGS[k], q = this.stock[k], h = this.hand, second = h?.item === k; if (second && h.n > 1) return this.emit('nothing', { id: k });
    if (q && !q.n) return this.emit('none', { thing: k }); const back = h && !second && THINGS[h.item].plated ? h.n : 0; if (T.plated && this.clean + back < 1) return this.emit('noplate', { thing: k });
    if (h && !second) this.putBack(); if (T.plated) this.clean--; let hot = 0; if (q) { if (q.n === T.max) q.next = T.every; q.n--; q.hot.sort((a, b) => b - a); hot = q.hot.pop() ?? 0; }
    if (second) { h.n++; h.pair = 0; h.hot.push(hot); } else this.hand = { item: k, n: 1, hot: [hot], pair: null }; this.emit('take', { thing: k, n: this.hand.n, hot });
  }
  putBack(quiet = false) { const h = this.hand; if (!h) return; this.hand = null; if (THINGS[h.item].plated) this.clean += h.n; const q = this.stock[h.item]; if (q) for (let i = 0; i < h.n && q.n < THINGS[h.item].max; i++) { q.n++; q.hot.push(h.hot[i] ?? 0); } this.emit('back', { thing: h.item, n: h.n, quiet }); }
  give(c) {
    if (c.phase !== 'want') return this.emit('nothing', { id: 'seat' + c.seat, keep: c }); const h = this.hand, o = ORDERS[c.order], item = h.item; if (!o.take?.includes(item)) return this.no(c, item);
    const ear = this.earOf(c), hot = h.hot.shift(), last = h.pair === 1; if (h.pair !== null) h.pair++; if (--h.n === 0) this.hand = null; if (c.plate) { c.plate = false; this.dirty++; this.used = true; } if (THINGS[item].plated && this.s.sit) c.plate = true;
    this.emit('give', { c, item, hot, n: h.n }); const due = { item, ear, last };
    if (hot > .3) { c.phase = 'cool'; c.until = this.t + hot; c.due = due; c.left = Math.max(1, c.left - hot * 1.5); if (this.ms.hot && !this.queue.length) this.queue.push({ c, order: 'hot' }); this.emit('hot', { c, hot }); } else this.pay(c, due);
  }
  /** Seconds until their lid lifts. */
  opens(c) { return Math.max(c.ended + c.lid, c.again ?? 0) - this.t; }
  /** How near the next heart is, 0 to 1. */
  mending() { return this.lives < this.s.lives ? (this.streak % HEART) / HEART : 0; }
  stars() { return this.s.stars.filter((x) => this.coins >= x).length; }
}
export { HOT, EDIBLE };

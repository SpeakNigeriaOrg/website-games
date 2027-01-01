// The stall's rules, with no page in them: the page, the attract mode, the robots and the simulator all run this.
//
// Pieces fall one at a time into a well COLS wide and ROWS high. When the pieces of a wanted word stand side by side in one row, in order, the word is
// built: they go, and every loose piece touching them goes with them. What was above drops, and may build something by dropping. A piece that would
// rest above the top row rolls to the nearest place with room; when there is none anywhere, the run ends. Two pieces that stand side by side as the word has them, with room left for the rest of it, are sewn together, and a sewn piece is not swept away.
import { bare } from './words.js';
export const COLS = 6, ROWS = 7;

/** Seconds a piece takes to fall the whole well at its quickest, by level. The player's own pace comes first: see Stall.fall. */
export const fallTime = (l) => Math.max(0.8, 10.5 * 0.8 ** (l - 1));
/** How much more time than they have been needing a player is given: plenty at first, always some. */
export const slack = (l) => Math.max(1.2, 2.8 - 0.16 * (l - 1));
/** A run is one day at the market: this many seconds of play, and whoever still has room on the shelf when it is over has kept the stall all day. Each day starts where the one before was going. */
export const DAY_S = 230, DAY_WORDS = 6; /* and that many words make it a day's work */ export const startLevel = (day) => 1 + Math.floor((day - 1) * 1.5);
/** How many pieces come down before the first letters appear on a wanted word: one finished before that counts double. Counted in pieces, not seconds, so that
 * standing and waiting brings nothing. Then one box more every NEXT_BOX pieces. */
export const quiet = (n, l) => n * 2 + Math.min(8, l + 2), NEXT_BOX = 2;
/** A word made before is to be remembered: its letters take this many times longer. */
const AGAIN = 2;
/** From this level a row of loose cloth is pushed in from below now and then, but only under a low pile: it asks more of whoever is safe, and nothing of whoever is not. */
export const RISE_FROM = 4; export const riseHigh = (l) => (l < 7 ? 3 : l < 11 ? 4 : 5), riseEvery = (l) => Math.max(6, 21 - l); // counted in pieces
/** The next level comes with every fourth word, sooner while the pile is kept low. */
export const PER_LEVEL = 4;

export class Stall {
  /** pool: words.js. on: { spawn, land, near, sew, clear, order, reveal, rise, roll, level, over, close }. long: seconds the day lasts. need: seconds a piece this player has been needing, from an earlier run. made: how often each word has been built on earlier days, by id. */
  constructor({ pool, on = {}, rand = Math.random, seen = new Set(), level = 1, lesson = true, made = {}, need = 4, long = DAY_S }) {
    Object.assign(this, { pool, rand, seen, lesson, made, score: 0, ears: 0, heat: 0, third: false, riseAt: 0, rest: 0, ease: 0, clock: 0, long, closed: false, times: [need, need, need, need, need], shy: lesson ? 6 : 0, sweep: 0, t: 0, pieces: [], orders: [], active: null, queue: [], built: [], junk: 0, dry: 0, over: false, wait: 0.5, uid: 1, bigAt: lesson ? 3 : 2, base: level, landed: 0, chain: 0, given: [] });
    this.on = new Proxy(on, { get: (o, k) => o[k] ?? (() => {}) }); this.lately = []; this.back = []; /* words to ask for again: { word, at } */ this.ringed = false; /* the page shows where this piece goes: it falls more slowly */ this.level = level;
  }
  pick(a) { return a[Math.floor(this.rand() * a.length)]; }
  begin() { this.fillOrders(); while (this.queue.length < 2) this.queue.push(this.make()); }

  // ---- the pace. It follows the player: a piece is never given less time than they have lately been needing, and more after trouble.
  /** Seconds this player needs for a piece: the slower ones of the last eight. */
  get need() { const l = [...this.times].sort((a, b) => a - b); return l[Math.floor(l.length * 0.75)]; }
  took(s) { this.times.push(Math.min(9, s)); if (this.times.length > 8) this.times.shift(); }
  get kind() { return (this.ease > 0 ? 1.35 : 1) * (this.ringed ? 1.8 : 1); }
  get fall() { return Math.min(14, Math.max(fallTime(this.level), this.need * slack(this.level)) * this.kind); }
  /** Everything holds still for s seconds (there is something to read); the hand still works. */
  breathe(s) { this.rest = Math.max(this.rest, s); }

  // ---- the wanted words
  get slots() { const n = this.built.length + (this.base - 1) * 3; return n < this.shy ? 1 : n < 16 && !this.third ? 2 : 3; }
  fillOrders() {
    let added = false; while (this.orders.length < this.slots) { const w = this.nextWord(); if (!w) break; const o = { uid: this.uid++, word: w, big: !!w.big, at: this.t, said: null, shown: false, peeked: false, seen: w.pieces.map(() => false), have: [], fed: this.landed }; this.orders.push(o); this.lately.push(w.id); if (this.lately.length > 14) this.lately.shift(); added = true; this.on.order(o); }
    if (added) { this.measure(); this.breathe(Math.min(2.5, this.need * 0.6)); } return added;
  }
  nextWord() {
    const n = this.built.length, used = (w) => this.orders.some((o) => o.word.id === w.id), fresh = (w) => !used(w) && !this.lately.includes(w.id) && !this.orders.some((o) => o.word.gloss === w.gloss), L = this.level;
    const due = this.back.findIndex((b) => b.at <= n && !used(b.word) && !(b.word.big && this.top >= 5)); if (due >= 0) return this.back.splice(due, 1)[0].word;
    if (n >= this.bigAt && !this.orders.some((o) => o.big) && this.top < 5) { // four free columns are asked of nobody in trouble // first the ones not built before; among those, one that uses a word built a moment ago
      const ids = new Set(this.built.map((w) => w.id)), rank = (q) => (this.made[q.id] ?? 0) * 10 - (q.parts.some((p) => ids.has(p.id)) ? 1 : 0), b = this.pool.bigs.filter(fresh).sort((p, q) => rank(p) - rank(q)), k = this.lesson && n < this.shy ? 1 : Math.min(b.length, L < 3 ? 3 : 6), w = b[Math.floor(this.rand() * k)]; if (w) { this.bigAt = n + 4; return w; } }
    const len = n < this.shy ? [2] : L < 2 ? [2, 2, 3] : L < 4 ? [2, 3, 3] : [2, 3, 3, 4], want = this.pick(len), long = (k) => this.pool.words.filter((w) => fresh(w) && !this.clash(w) && w.pieces.length === k && new Set(w.pieces).size > (n < 3 ? 1 : 0)); let all = long(want); if (!all.length) all = long(3); if (!all.length) all = long(2); // there are few long words
    if (n < 2 && this.lesson) { const easy = all.filter((w) => EASY.includes(w.id)); if (easy.length) return this.pick(easy); }
    // a word that can use what already lies in the well comes round more often: a pile is also a store
    const lying = new Set(this.pieces.filter((p) => !p.part && !p.sewn).map((p) => p.text)), w = all.map((q) => [q, 1 + 1.6 * q.pieces.filter((s) => lying.has(s)).length]); let r = this.rand() * w.reduce((a, b) => a + b[1], 0);
    for (const [q, k] of w) { r -= k; if (r <= 0) return q; } return w[0]?.[0];
  }
  /** Two cards at once whose pieces are each other's near twins ask too much. */
  clash(w) { const other = this.orders.filter((o) => !o.big).flatMap((o) => o.word.pieces); return w.pieces.some((t) => other.some((q) => q !== t && bare(q) === bare(t))); }
  /** The voice has said it: the writing follows after a while (at once while the game is being learned). */
  said(o) { if (o.said === null) { o.said = this.t; o.from = this.landed; } }
  /** How long the writing of this word stays away: not at all while the game is being learned, longer for a word made before. */
  hush(o) { if (this.lesson && this.built.length < 4) return 0; // (said again below: a card's bar is as long as when it came)
    if (o.hush) return o.hush; const again = (this.made[o.word.id] ?? 0) > 0 || this.built.some((w) => w.id === o.word.id); return (o.hush = quiet(o.word.pieces.length, this.level) * (again ? AGAIN : 1)); }
  /** How many pieces may still come down before its first letters appear. */
  left(o) { return o.peeked ? 0 : Math.max(0, this.hush(o) - (o.said === null ? 0 : this.landed - o.from)); }
  /** Box i shows its letters: all of them at once in the lesson, else one by one. */
  show(o, i, free = false) { if (o.seen[i]) return; o.seen[i] = true; if (!free) o.peeked = true; o.shown = o.seen.every(Boolean); this.on.reveal(o); }

  // ---- what falls next
  heightAt(c) { let h = 0; for (const p of this.pieces) if (p.x <= c && c < p.x + p.w) h = Math.max(h, p.y + 1); return h; }
  at(x, y) { return this.pieces.find((p) => p.y === y && p.x <= x && x < p.x + p.w); }
  /** Could the word stand here, its first piece at x, y? { got: [bool per piece], cells: [{x, y, i}] still open }, or null when something is in the way or an open place can no longer be reached. */
  fit(o, x, y) {
    const n = o.word.pieces.length, w = o.big ? 2 : 1, got = [], cells = []; let rise = 0; if (x < 0 || x + n * w > COLS) return null;
    for (let i = 0; i < n; i++) {
      const cx = x + i * w, p = this.at(cx, y); if (p) { if (p.x !== cx || p.w !== w || p.text !== o.word.pieces[i]) return null; got.push(true); continue; }
      let now = false; for (let k = 0; k < w; k++) { const h = this.heightAt(cx + k); if (this.at(cx + k, y) || h > y) return null; rise += y - h; now ||= h === y; } got.push(false); cells.push({ x: cx, y, i, w, now });
    } return { n: got.filter(Boolean).length, got, cells, rise };
  }
  /** The best start of a word already in the well. */
  start(o) {
    const n = o.word.pieces.length, w = o.big ? 2 : 1; let best = { n: 0, got: Array(n).fill(false), cells: [] }, top = -1;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x + n * w <= COLS; x++) { const f = this.fit(o, x, y); if (f?.n && f.n * 10 - f.rise > top) { top = f.n * 10 - f.rise; best = f; } } return best;
  }
  measure() { for (const o of this.orders) { const s = this.start(o); o.have = s.got; o.open = s.cells; } }
  make() {
    const n = this.built.length, L = this.level, coming = [...this.queue, this.active].filter(Boolean), teach = this.lesson && n < 2;
    const lacks = this.orders.map((o) => { const c = coming.map((p) => p.text), l = []; o.word.pieces.forEach((t, i) => { if (o.have[i]) return; const k = c.indexOf(t); if (k >= 0) c.splice(k, 1); else l.push(i); }); return { o, l }; }).filter((q) => q.l.length);
    const hard = this.top >= 5; if (hard) for (let i = lacks.length - 1; i >= 0; i--) if (lacks[i].o.big && !this.house(lacks[i].o) && lacks.length > 1) lacks.splice(i, 1); // no wide cloth for a word there is no room to build
    const odds = hard ? 0.12 : teach || (this.lesson && n === 3) ? 0 : n < 4 ? 0.22 : Math.min(0.56, 0.21 + L * 0.027);
    if (!teach && this.dry < 2 && !this.hungry(lacks) && ((!lacks.length && !(this.lesson && n === 3)) || this.rand() < odds)) { this.dry++; return this.stray(); } // never three in a row that no card wants
    this.dry = 0; const starved = lacks.filter((q) => this.landed - q.o.fed >= 4).sort((p, q) => p.o.fed - q.o.fed)[0]; if (!lacks.length) for (const o of this.orders) { const open = o.word.pieces.map((_, i) => i), l = open.filter((i) => !o.have[i]); lacks.push({ o, l: l.length ? l : open }); }
    const q = starved ?? (lacks.length > 1 && this.rand() < 0.62 ? lacks[0] : this.pick(lacks)), i0 = q.l.filter((j) => !this.given.includes(q.o.word.pieces[j])), i = L < 2 ? q.l[0] : this.pick(i0.length ? i0 : q.l); this.given = [...this.given.slice(-1), q.o.word.pieces[i]]; q.o.fed = this.landed; return this.piece(q.o, i); // not the same piece again and again
  }
  /** No card waits longer than four pieces for something it lacks. */
  hungry(lacks) { return lacks.some((q) => this.landed - q.o.fed >= 4); }
  piece(o, i) { const b = o.big ? o.word.parts[i] : null; return { uid: this.uid++, text: o.word.pieces[i], part: b, w: b ? 2 : 1, x: 0, y: 0 }; }
  /** Is there still a stretch where this word could be laid out? */
  house(o) { const n = o.word.pieces.length * 2; if (o.have.some(Boolean)) return true; for (let x = 0; x + n <= COLS; x++) { let h = 0; for (let k = 0; k < n; k++) h = Math.max(h, this.heightAt(x + k)); if (h < ROWS - 1) return true; } return false; }
  /** A piece no wanted word is waiting for. From level 3 it is often the double of one that is wanted: same letters, another tune. */
  stray() {
    const wanted = this.orders.filter((o) => !o.big).flatMap((o) => o.word.pieces), alike = wanted.flatMap((t) => this.pool.like.get(t) ?? []).filter((t) => !wanted.includes(t));
    let text; if (this.level >= 3 && alike.length && this.rand() < 0.35) text = this.pick(alike);
    const lying = this.pieces.map((p) => p.text), much = (t) => lying.filter((q) => q === t).length > 0 || lying.filter((q) => bare(q) === bare(t)).length > 1; // not the same few over and over
    for (let k = 0; k < 30 && (!text || wanted.includes(text) || much(text)); k++) text = this.pick(this.pick(this.pool.words).pieces);
    return { uid: this.uid++, text, part: null, w: 1, x: 0, y: 0, stray: true };
  }

  // ---- the hand
  /** Bring the piece over column c (its middle). It goes there at once. */
  steer(c) { const a = this.active; if (!a) return false; const x = Math.max(0, Math.min(COLS - a.w, a.w === 2 ? Math.round(c - 0.5) : Math.floor(c + 0.5))); if (x === a.x) return false; a.x = x; a.y = Math.max(a.y, this.floor(a)); return true; }
  floor(p) { let h = 0; for (let k = 0; k < p.w; k++) h = Math.max(h, this.heightAt(p.x + k)); return h; }
  drop() { const a = this.active; if (!a) return false; a.dropped = true; this.land(); return true; }

  // ---- time
  get top() { return this.pieces.reduce((h, p) => Math.max(h, p.y + 1), 0); }
  /** A full row of loose cloth comes in underneath and lifts everything by one, so nothing standing side by side is parted. */
  /** How many pieces until the next row, or Infinity while none is due: never on a high pile, never soon after trouble, never early in a first run. */
  get rising() { return this.level < RISE_FROM || this.top > riseHigh(this.level) || this.ease > 0 || (this.lesson && this.built.length < 14) ? Infinity : Math.max(0, this.riseAt - this.landed); }
  rise() {
    this.riseAt = this.landed + riseEvery(this.level); for (const p of this.pieces) p.y++; const row = []; let k = 0;
    do { row.length = 0; for (let x = 0; x < COLS; x++) { const o = this.pick(this.orders.filter((q) => !q.big)), t = o && this.rand() < 0.3 ? this.pick(o.word.pieces) : this.stray().text; row.push({ uid: this.uid++, text: t, part: null, w: 1, x, y: 0 }); } this.pieces.push(...row); if (!this.found().length) break; this.pieces = this.pieces.filter((p) => !row.includes(p)); } while (++k < 30);
    this.wait = 0.9; this.sew(); this.measure(); this.on.rise(row);
  }
  climb() { const was = this.level, f = this.fall; this.level = Math.min(was + 1, Math.max(was, this.base + Math.floor(Math.max(0, this.built.length - this.shy) / PER_LEVEL + this.heat))); if (this.level > was) this.on.level(this.level, this.fall < f * 0.93); }
  step(dt) {
    if (this.over) return; this.t += dt;
    for (const o of this.orders) if (!o.shown && o.said !== null) { const h = this.hush(o), late = this.landed - o.from - h; if (late >= 0) { const n = h ? 1 + Math.floor(late / NEXT_BOX) : 99; for (let i = 0; i < Math.min(n, o.seen.length); i++) this.show(o, i); } }
    if (this.rest > 0) { this.rest -= dt; if (this.active) this.active.born += dt; return; }
    this.clock += dt; if (!this.active) { if (this.clock >= this.long) { this.over = this.closed = true; return this.on.close(); } if (this.rising <= 0 && this.wait < 0.2) this.rise(); this.wait -= dt; if (this.wait <= 0) this.spawn(); return; }
    const a = this.active, f = this.floor(a); a.y -= dt * ROWS / this.fall; if (a.y <= f) { a.y = f; if (this.t - a.born >= a.hold) this.land(); }
  }
  /** Is there a place w wide under the top line? */
  room(w) { for (let x = 0; x + w <= COLS; x++) { let h = 0; for (let k = 0; k < w; k++) h = Math.max(h, this.heightAt(x + k)); if (h < ROWS) return true; } return false; }
  /** Would a piece let fall here lie in a place a started word is waiting for? */
  taken(x, w) { return this.orders.some((o) => o.have.some(Boolean) && (o.open ?? []).some((c) => c.x < x + w && x < c.x + c.w)); }
  /** A piece starts over the lowest place, nearest the middle, so that a heap there is no worse than one at the side; never over a place that is being kept, so nothing is spoiled or built by itself. */
  low(w) { let best = 0, top = 1e9; for (let x = 0; x + w <= COLS; x++) { let h = 0; for (let k = 0; k < w; k++) h = Math.max(h, this.heightAt(x + k)); const s = h * 10 + (h >= ROWS - 1 ? 200 : 0) + (this.taken(x, w) ? 25 : 0) + Math.abs(x + w / 2 - COLS / 2) + this.rand() * 0.2; if (s < top) { top = s; best = x; } } return best; }
  /** The right letters in a wanted word's open place, but another tone or a missing dot: -> { o, want, text } or null. Asked before the piece is laid down. */
  near(a) {
    if (a.w !== 1) return null; for (const o of this.orders) if (!o.big) for (let i = 0; i < o.word.pieces.length; i++) { const want = o.word.pieces[i]; if (want === a.text || bare(want) !== bare(a.text)) continue; const f = this.fit(o, a.x - i, a.y); if (f?.n && !f.got[i]) return { o, want, text: a.text, piece: a }; } return null;
  }
  spawn() {
    let a = this.queue.shift() ?? this.make(); if (a.w === 2 && !this.room(2)) a = this.stray(); this.active = a; a.x = this.low(a.w); a.y = Math.max(ROWS, this.floor(a)); a.born = this.t; a.hold = Math.max(1.1, this.need * 1.35, this.fresh ? 2.2 : 0) * this.kind; if (this.ease > 0) this.ease--; this.fresh = false;
    this.queue.push(this.make()); this.on.spawn(a);
  }
  land() {
    const a = this.active; a.y = this.floor(a); this.active = null; this.landed++; this.took(a.dropped ? this.t - a.born : Math.max(this.t - a.born, this.need) * 1.25); if (!a.dropped || this.top >= 5) this.ease = 4; const near = this.near(a); this.pieces.push(a); this.chain = 0; this.wait = 0.12; this.on.land(a);
    const done = this.resolve(); if (near && !done) { this.fresh = true; this.ease = Math.max(this.ease, 2); this.show(near.o, near.o.word.pieces.indexOf(near.want), true); this.on.near(near); } if (!done && this.lesson && this.built.length < 2) { this.queue = []; this.queue.push(this.make()); } // while it is being learned, a wasted piece simply comes again
    if (!done && a.y >= ROWS) {
      this.pieces.splice(this.pieces.indexOf(a), 1); let to = -1, d = 99; for (let x = 0; x + a.w <= COLS; x++) { let h = 0; for (let k = 0; k < a.w; k++) h = Math.max(h, this.heightAt(x + k)); if (h < ROWS && Math.abs(x - a.x) < d) { d = Math.abs(x - a.x); to = x; } }
      this.pieces.push(a); if (to < 0) { this.over = true; this.on.over(a); } else { this.pieces.pop(); a.x = to; a.y = this.floor(a); this.pieces.push(a); this.on.roll(a); this.resolve(); }
    }
  }
  /** Finds every wanted word standing in a row. */
  found() {
    const out = []; for (const o of this.orders) { const n = o.word.pieces.length, w = o.big ? 2 : 1; let hit = null; for (let y = 0; y <= ROWS && !hit; y++) for (let x = 0; x + n * w <= COLS && !hit; x++) { const ps = []; for (let i = 0; i < n; i++) { const p = this.at(x + i * w, y); if (!p || p.x !== x + i * w || p.w !== w || p.text !== o.word.pieces[i] || out.some((q) => q.ps.includes(p))) break; ps.push(p); } if (ps.length === n) hit = ps; } if (hit) out.push({ o, ps: hit }); }
    return out;
  }
  sew() {
    const before = new Set(this.pieces.filter((p) => p.sewn).map((p) => p.uid)); for (const p of this.pieces) p.sewn = p.sewR = false; const fresh = [];
    for (const o of this.orders) { const g = o.word.pieces, w = o.big ? 2 : 1; for (const p of this.pieces) for (let i = 0; i + 1 < g.length; i++) { if (p.w !== w || p.text !== g[i]) continue; const q = this.at(p.x + w, p.y); if (q && q.x === p.x + w && q.w === w && q.text === g[i + 1] && this.fit(o, p.x - i * w, p.y)) { p.sewn = q.sewn = p.sewR = true; for (const z of [p, q]) if (!before.has(z.uid)) fresh.push(z); } } }
    if (fresh.length) this.on.sew(fresh); return fresh;
  }
  resolve() {
    const hits = this.found(); if (!hits.length) { this.sew(); this.measure(); return false; }
    this.chain++; const gone = new Set(hits.flatMap((h) => h.ps)), big = hits.some((h) => h.o.big), swept = [];
    for (const p of this.pieces) { if (gone.has(p)) continue; const touch = [...gone].some((g) => (p.y === g.y && (p.x + p.w === g.x || g.x + g.w === p.x)) || (Math.abs(p.y - g.y) === 1 && p.x < g.x + g.w && g.x < p.x + p.w)), row = hits.some((h) => h.o.big && Math.abs(h.ps[0].y - p.y) <= 1); if (row || (touch && !p.sewn)) swept.push(p); }
    this.pieces = this.pieces.filter((p) => !gone.has(p) && !swept.includes(p)); 
    for (const h of hits) { this.orders.splice(this.orders.indexOf(h.o), 1); this.built.push(h.o.word); h.ear = !h.o.peeked && h.o.said !== null; h.points = h.o.word.pieces.length * (h.ear ? 2 : 1); this.score += h.points; // a point for every cloth in it
      this.ears += h.ear; h.known = (this.made[h.o.word.id] ?? 0) > 0 || this.seen.has(h.o.word.id); this.seen.add(h.o.word.id); } this.sweep = Math.max(this.sweep, swept.length);
    const moved = this.settle(); if (this.top <= 2 && this.built.length > this.shy) { this.heat += 0.15; if (this.built.length >= (this.lesson ? 12 : 8)) this.third = true; } this.climb(); this.fresh = true; this.wait = big ? 1.5 : 0.62;
    this.on.clear({ hits, swept, moved, chain: this.chain, big });
    this.measure(); this.resolve(); if (this.fillOrders()) { // (the first word made of two comes alone, with nothing in between)
      this.queue = this.queue.map((p) => (p.stray || this.orders.some((o) => o.word.pieces.includes(p.text)) ? p : this.make())); if (this.lesson && this.built.length === 3) { this.queue = []; this.queue.push(this.make()); } this.resolve(); } return true;
  }
  settle() { const moved = []; for (const p of [...this.pieces].sort((a, b) => a.y - b.y)) { const y0 = p.y; while (p.y > 0 && !this.pieces.some((q) => q !== p && q.y === p.y - 1 && q.x < p.x + p.w && p.x < q.x + q.w)) p.y--; if (p.y !== y0) moved.push([p, y0]); } return moved; }
}
/** The first two words of a first visit: two plain pieces, a picture anybody can name. Ids only. */
const EASY = ['aja_dog', 'erin_elephant', 'keke_bicycle', 'fila_hat', 'aga_chair']; // not iṣu: the kit's picture of it looks like a loaf

// Players for finding out whether listening pays. All of them have the same hands: the same reaction, the same aim, the same slips. They differ only in what they know.
//   ear     knows the way once the voice has said the word           half   the same, but mishears one syllable in four
//   eye     knows a syllable only when it is written on the card     wild   jumps at any step it could reach, letters or not
// Where a player does not know, it guesses at once (waiting would tell it nothing).
export class Bot {
  constructor(kind, rand = Math.random, slow = 0) { this.kind = kind; this.slow = slow; // slow: seconds more over every jump, as somebody new to it
    this.rand = rand; this.at = 0; this.up = null; this.seen = null; this.knows = new Map(); }
  r(a, b) { return a + (b - a) * this.rand(); }
  known(w, r) { const q = r.q, k = q.n + ':' + r.i; if (r.shown) return true; if (this.kind === 'wild') return false; // (a wrong step shows everybody which one it was)
    if (q.give === 'written' || (q.give === 'part' && r.i === 0)) return true; if (this.kind === 'eye') return false; if (q !== w.cur || w.t < q.told) return null; if (this.kind === 'half' && !this.knows.has(k)) this.knows.set(k, this.rand() < .75); return this.knows.get(k) ?? true; }
  /** Call every step, before world.step(). hand: { press(x), lift() } */
  play(w, hand) {
    if (this.up !== null && w.t >= this.up) { this.up = null; hand.lift(); } const g = w.g, ground = g.on ?? (w.wet ? 'water' : null); if (!ground || g.spring || w.ended) { this.seen = null; return; }
    if (this.seen !== ground) { this.seen = ground; this.at = w.t + (g.on?.state === 'crack' ? this.r(.25, .5) : this.r(.16, .34)) + this.slow * this.r(.6, 1.4); } if (w.t < this.at || this.up !== null) return;
    const y = w.wet ? w.water : g.y, crack = g.on?.state === 'crack', r = w.rows.find((q) => (crack ? q === g.on.row : q.y > y + (w.wet ? 8 : 40) && !(q.kind === 'say' && q.q.have[q.i])) && q.plats.some((p) => p !== g.on && p.state !== 'gone' && !p.off)); if (!r) return; let open = r.plats.filter((p) => p !== g.on && p.state === 'solid' && !p.off), p;
    if (r.kind === 'say') { const k = this.known(w, r); if (k === null) return; p = k ? open.find((o) => o.ok) : open[Math.floor(this.rand() * open.length)]; } else p = open.reduce((a, b) => (Math.abs(b.x - g.x) < Math.abs(a.x - g.x) ? b : a));
    if (!p) return; const lead = p.sway ? Math.cos((w.t + .25) * p.rate + p.ph) * p.sway * p.rate * .4 : 0, slip = this.rand() < .03 ? this.r(-70, 70) : 0; hand.press(p.x + lead + this.r(-20, 20) + slip); this.up = w.t + this.r(.07, .3); this.at = w.t + .25;
  }
}

/** A player with a person's limits, in real time: sees that the goat has landed, takes in the fork, decides, and only then moves a hand that needs time to get there and does not arrive exactly.
 *   who     beginner  2 to 4 s over every fork of a word not climbed before, about 1 s over one that is familiar; hears right three times in four at first      good  half that time, and a good ear
 *           lost      a beginner who hears nothing in it and guesses                                                                                      (all of them: people, not the robots above)
 *   device  thumb | trackpad | mouse | keys                                                      times and misses for the pointer after Fitts: longer for further and smaller */
export class Human {
  constructor(who = 'beginner', device = 'thumb', rand = Math.random) { Object.assign(this, { who, device, rand, at: null, x: 180, y: 0, met: new Map(), knows: new Map(), seen: null, jumps: 0, up: null }); }
  r(a, b) { return a + (b - a) * this.rand(); }
  gauss() { return Math.sqrt(-2 * Math.log(1 - this.rand())) * Math.cos(6.283 * this.rand()); }
  think(w, r) {
    const slow = this.who === 'good' ? .5 : 1; if (r.kind !== 'say') return this.r(.45, .9) * (slow + .5) / 1.5 + (this.jumps < 6 ? .8 * slow : 0) + (this.rand() < .03 ? 1.5 : 0);
    if (r.shown) return this.r(.5, .9); const n = this.met.get(r.q.word.id) ?? 0; return (n ? this.r(.7, 1.4) : this.r(2, 4)) * slow + (n || this.who === 'good' || this.rand() < .4 || r.spoken ? 0 : 1.5); // more than half the time a beginner lets the steps speak first
  }
  right(r) { const k = r.q.n + ':' + r.i, n = this.met.get(r.q.word.id) ?? 0; if (r.shown) return true; if (r.q.give === 'written' || (r.q.give === 'part' && !r.i)) return this.knows.set(k, this.rand() < .97).get(k); if (this.who === 'lost') return null; if (!this.knows.has(k)) this.knows.set(k, this.rand() < (this.who === 'good' ? .96 : n ? .88 : .75)); return this.knows.get(k); }
  /** hand: { press({ x, y, key }), lift() }; x and y in the tower's units, key: -1 left, 0 middle, 1 right. */
  play(w, hand) {
    if (this.up !== null && w.t >= this.up) { this.up = null; hand.lift(); } for (; (this.done ?? 0) < w.built.length; this.done = (this.done ?? 0) + 1) { const id = w.built[this.done ?? 0].word.id; this.met.set(id, (this.met.get(id) ?? 0) + 1); }
    const g = w.g, ground = g.on ?? (w.wet ? 'water' : null); if (!ground || g.spring || w.ended) { this.seen = this.go = null; return; } const r = w.ahead_(); if (!r) return;
    if (this.seen !== ground) { this.seen = ground; this.go = null; this.look = r.kind === 'say' ? null : w.t + .2 + this.think(w, r); if (g.on?.state === 'crack') this.look = w.t + this.r(.45, .8); }
    if (this.look === null) { if (r.q !== w.cur || w.t < r.q.told) return; this.look = Math.max(w.t, g.landed) + .2 + this.think(w, r); } // a word has to be heard to the end before it can be thought about
    if (w.t < this.look) return; const open = w.open(r).filter((p) => p !== g.on).sort((a, b) => a.x - b.x); if (!open.length) return;
    if (!this.go) {
      let p; if (r.kind === 'say') { const k = this.right(r), no = open.filter((o) => !o.ok); p = k === null ? open[Math.floor(this.rand() * open.length)] : k || !no.length ? open.find((o) => o.ok) : no[Math.floor(this.rand() * no.length)]; } else p = this.nearestTo(open, g.x);
      const y = this.device === 'thumb' ? this.y : p.y - 18, D = Math.hypot(p.x - this.x, this.device === 'thumb' ? 0 : y - this.y), id = Math.log2(D / 85 + 1), move = { keys: this.r(.12, .3), thumb: .12 + .16 * id, mouse: .22 + .2 * id + .1, trackpad: .35 + .33 * id + .18 }[this.device]; // the last figure is the click
      this.go = { p, t: w.t + move * this.r(.85, 1.25), miss: { keys: 0, thumb: 15, mouse: 9 + D * .03, trackpad: 11 + D * .05 }[this.device] * this.gauss(), was: p.x };
    }
    const o = this.go; if (w.t < o.t) { if (o.t - w.t > .12) o.was = o.p.x; return; } // they aim where the step was a moment ago
    const x = o.was + o.miss, y = o.p.y - 18 + (this.device === 'keys' || this.device === 'thumb' ? 0 : this.gauss() * 6); this.x = x; this.y = y; const at = open.indexOf(o.p); this.jumps++; hand.press({ x, y: this.device === 'thumb' ? null : y, key: open.length === 1 ? 0 : at === 0 ? -1 : at === open.length - 1 ? 1 : 0 }); this.up = w.t + this.r(.08, .2); this.go = null; this.look = w.t + .6;
  }
  nearestTo(open, x) { return open.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)); }
}

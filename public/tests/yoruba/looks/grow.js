// How a word grows out of older ones. The original words stand on top and stay there. A copy of them comes down onto the three lines (low, middle and high voice), and there the letters and
// the tone marks move until the new word is made: what is lost falls away, a tone goes to its new letter, and whatever is new or changed is red. So the beginning and the end are both in
// sight, which they never are with a cloth (looks.js). The data are made by grown() in page_kit.mjs: of, the older words; keep, which old letter each new letter was; marks, where a tone came from.
import { D, FADED, INKY, LINEN, clamp, ease, hush, letter, letters, mark, mixn, now, setOut, small, Scene, speak, still, write } from './looks.js';
import { arrow } from './acts.js';
const INK = '#1f3170', NEW = '#b3261c', SHADE = '#cdb27c', MS = 4200, GAP = 46, same = (a, b) => a.c === b.c && !!a.dot === !!b.dot;
export class Grow extends Scene {
  init() {
    this.fixed = 1; const w = this.w = D.words[this.box.dataset.word]; this.t = 0; let x = 0;
    this.of = w.of.map((p) => { const ls = letters(p.yo), S = setOut(ls), a = x; x += S.w + GAP; return { p, ls, at: S.at.map((q) => q + a), x: a, w: S.w }; }); this.wide = x - GAP;
    this.old = this.of.flatMap((o) => o.ls.map((l, i) => ({ l, x: o.at[i] }))); this.new = letters(w.yo); this.out = setOut(this.new); this.z = Math.min(.46, 318 / this.wide);
  }
  /** a tone mark reaches 146 above the line its letter stands on (blot in looks.js), so the room above the top row follows from the size of the letters: no page needs a layout of its own */
  plan() { const more = Math.max(0, Math.ceil(146 * this.z + 9) - 62); this.top = 62 + more;
    // the meaning under a word with a dot stands lower; a high mark below it then needs the lines lower too
    const low = this.of.some((o) => o.p.en && o.ls.some((l) => l.dot)) && this.new.some((l) => l.up && l.tone === 2) ? Math.max(0, Math.ceil(this.top + 46 + 142 * this.z - (164 + more))) : 0; this.H = 240 + more + low; this.line = [192, 178, 164].map((y) => y + more + low); }
  back() { this.wall(LINEN); for (const y of this.line) line([[24, y + 3], [180, y + 4], [336, y + 3]], SHADE, 1.6, { even: 1 }); }
  /** how far it is, 0 to 1, always at the same speed */
  get far() { const a = this.anim.t; return a ? clamp((now() - a.t0) / a.ms) : this.t; }
  play(sound) { hush(); this.t = 1; this.anim.t = { from: 0, v: 1, t0: now(), ms: still ? 1 : MS }; this.live.textContent = `${this.w.of.map((p) => `${p.yo}, ${p.en}`).join('; ')}: ${this.w.yo}, ${this.w.en}`; this.go(); if (sound && this.w.say) speak(this.w.say); }
  draw() {
    const { z, w, line: Y } = this, u = this.far, x0 = 180 - this.wide * z / 2, X0 = 180 - this.out.w * z / 2, down = ease(u, .1, .34), lose = ease(u, .42, .6), move = ease(u, .52, .84), turn = ease(u, .46, .66);
    for (const o of this.of) { write(o.p.yo, x0 + o.x * z, this.top, z, FADED, null); small(o.p.en, x0 + (o.x + o.w / 2) * z, this.top + (o.ls.some((l) => l.dot) ? 38 : 23), { z: .95, max: (o.w + GAP) * z - 4 }); }
    if (u > .04) { const at = new Map(), put = (l, x, y, k, col) => k > .02 && letter(l, x, y, z, col, null, k);
      const from = (i) => { const o = this.old[i]; return [x0 + o.x * z, mixn(this.top, Y[o.l.tone], down)]; };
      this.old.forEach((o, i) => { if (w.keep.includes(i)) return; const [x, y] = from(i); put(o.l, x, y + lose * 26, 1 - lose, INK); if (o.l.up && !Object.values(w.marks).includes(i) && lose < .98) mark(o.l, x, y + lose * 26, z, INK, null, 1 - lose); });
      this.new.forEach((l, n) => { const i = w.keep[n], o = this.old[i].l, [x, y] = from(i), X = mixn(x, X0 + this.out.at[n] * z, move), G = mixn(y, Y[l.tone], u < .34 ? 0 : move), p = [X, G], changed = !same(o, l), moved = !!'AEIOU'.includes(l.c) && o.tone !== l.tone; at.set(n, p);
        put(turn > .5 ? l : o, X, G, changed ? Math.max(.05, Math.abs(1 - 2 * turn)) : 1, (changed || moved) && turn > .5 ? NEW : INK); });
      this.new.forEach((l, n) => { const i = w.keep[n], o = this.old[i].l, [X, G] = at.get(n), src = w.marks[n];
        if (src !== undefined) { const [x, y] = from(src), q = this.old[src].l, f = ease(u, .56, .84); mark({ ...l, c: f > .5 ? l.c : q.c }, mixn(x, X, f), mixn(y, G, f) - Math.sin(f * Math.PI) * 14, z, f > .1 ? NEW : INK, null, 1); return; }
        if (o.up && o.up !== l.up) { if (lose < .98) mark(o, X, G - lose * 12, z, INK, null, 1 - lose); } if (l.up) { const fresh = o.up !== l.up; mark(l, X, G, z, fresh || o.tone !== l.tone ? NEW : INK, null, fresh ? ease(u, .62, .84) : 1); } }); }
    if (u < .1) arrow(180, this.top + 42, 0, 1, 24); small(w.en, 180, this.H - 11, { z: 1.15, a: ease(u, .82, .95), col: INKY });
    this.spot('grow', 'g', 20, 20, 320, 196, `How ${w.yo}, ${w.en}, is made. Touch to see it again`, () => this.play(true));
  }
}

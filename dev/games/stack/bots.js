// Three players for the same stall. All of them see the well; they differ in how they learn which word is wanted. Used by the self-playing
// start screen, by the simulator and, through the page's own touch handler, by tools/devcheck.
import { COLS, ROWS } from './rules.js';
import { bare } from './words.js';
/** Where to put piece a. knows(o): what the player knows of a wanted word: true for all of it, or its pieces with null for the ones not known, or false. -> x. noise: how often the hand misjudges. */
export function choose(g, a, knows, rand = Math.random, noise = 0) {
  const h = Array.from({ length: COLS }, (_, c) => g.heightAt(c)), mean = h.reduce((p, q) => p + q, 0) / COLS; let best = 0, top = -1e9;
  if (rand() < noise) return Math.floor(rand() * (COLS - a.w + 1));
  const known = g.orders.flatMap((o) => { const k = knows(o); return !k ? [] : k === true ? [o] : k.some(Boolean) ? [{ ...o, word: { ...o.word, pieces: k } }] : []; }), open = known.map((o) => ({ o, s: g.start(o) }));
  for (let x = 0; x + a.w <= COLS; x++) {
    let y = 0; for (let k = 0; k < a.w; k++) y = Math.max(y, h[x + k]); let s = -y * y * 0.35 - (y >= ROWS - 1 ? 60 : 0); for (let k = 0; k < a.w; k++) s -= (y - h[x + k]) * 3;
    for (const { o, s: st } of open) {
      const w = o.big ? 2 : 1; if (st.n) { for (const c of st.cells) { if (c.x < x + a.w && x < c.x + c.w) { if (c.y === y) s += a.w === w && a.text === o.word.pieces[c.i] && c.x === x ? 26 + 12 * st.n : -11 - 6 * st.n; else if (c.y > y) s += 2; } } }
      else if (a.w === w) o.word.pieces.forEach((t, i) => { if (t !== a.text) return; const x0 = x - i * w; if (x0 < 0 || x0 + o.word.pieces.length * w > COLS) { s -= 7; return; } let flat = 0; for (let k = 0; k < o.word.pieces.length * w; k++) if (x0 + k < x || x0 + k >= x + a.w) flat += h[x0 + k] > y ? -4 : 1.2 - (y - h[x0 + k]) * 0.9; s += 6 + flat; });
    }
    s += -Math.abs(x - 2.5) * 0.05 + (open.every((q) => q.o.word.pieces.indexOf(a.text) < 0) ? Math.abs(x - 2.5) * 0.8 : 0) - Math.max(0, y - mean) * 0.8 + rand() * 0.4;
    if (s > top) { top = s; best = x; }
  }
  return best;
}
export const KNOWS = { hears: (o) => o.said !== null || o.shown, reads: (o) => o.word.pieces.map((t, i) => (o.seen[i] || o.have[i] ? t : null)), random: () => false };
/** People, roughly: seconds to take in a new card, to read a piece and to find its place on n cards, how often they judge wrongly, how they point. A person new to
 * Yorùbá hears the letters of a word but not its tones or dots, so until a box shows them near twins are the same to them. */
export const PEOPLE = {
  newcomer: { card: [2, 4], piece: [1.1, 2.2], each: 0.5, slip: 0.12, deaf: true }, // the first time
  settled: { card: [1.2, 2.4], piece: [0.7, 1.4], each: 0.25, slip: 0.06, deaf: true }, // after some runs
  quick: { card: [0.6, 1.2], piece: [0.4, 0.8], each: 0.12, slip: 0.03, deaf: false },
};
/** Hand: seconds to bring the pointer d pixels to a column w wide, and how far off it lands (standard deviation in pixels). */
export const HANDS = { trackpad: { a: 0.35, b: 0.24, off: 0.17 }, mouse: { a: 0.2, b: 0.15, off: 0.13 }, thumb: { a: 0.3, b: 0.08, off: 0.19 }, keys: { a: 0.3, b: 0, step: 0.17, off: 0 } };
export const reach = (hand, d, w) => hand.a + (hand.step ? hand.step * Math.round(d / w) : hand.b * Math.log2(d / w + 1));
export function person(name, rand = Math.random) {
  const p = PEOPLE[name], met = new Set(), span = ([a, b]) => a + (b - a) * rand();
  /** What they make of piece a: { after: seconds of looking and thinking, x }. */
  return (g, a) => {
    let after = span(p.piece) + p.each * g.orders.length; for (const o of g.orders) if (!met.has(o.uid)) { met.add(o.uid); after += span(p.card); }
    const knows = (o) => (o.said === null ? false : o.word.pieces.map((t, i) => (p.deaf && !o.seen[i] && !o.have[i] && bare(t) === bare(a.text) ? a.text : t))); return { after, x: choose(g, a, knows, rand, p.slip) };
  };
}

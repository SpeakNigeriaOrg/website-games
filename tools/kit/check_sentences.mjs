// Are the sentence files whole, and do the rules hold? No page, no database.   node tools/kit/check_sentences.mjs
// The files (timings.json, sentence-links.json against examples.json), the bands of engine/coverage.js, and the listening turn's own
// rules (sentences/round.js) played thousands of times by players who cannot hear.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { bandOf, bestOf, coverageOf, knows } from '../../dev/games/engine/coverage.js';
import { after } from '../../dev/games/engine/learner.js';
import { Round, mentions } from '../../dev/games/sentences/round.js';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../../dev/games/content/' + f, import.meta.url), 'utf8')), { examples } = read('examples.json'), T = read('timings.json'), L = read('sentence-links.json'), kit = new Map(read('content.json').words.map((w) => [w.id, w]));

// ---- the files
const missing = examples.filter((e) => !T.sentences[e.id]); if (missing.length) console.log(`note ${missing.length} sentences have no word timings and play without lights`);
for (const e of examples) {
  const t = T.sentences[e.id], l = L.sentences[e.id]; assert(l, `no links for ${e.id}: run link_sentences.mjs`); assert.equal(l.tokens.length, e.tokens.length); assert.equal(e.display.split(/\s+/).length, e.tokens.length, e.display);
  for (const o of l.tokens) { assert(['content', 'small', 'name'].includes(o.kind)); if (o.by === 'kit') assert(kit.has(o.id), o.id); if (o.by === 'machine') assert(!kit.has(o.id) && L.dictionary[o.id]); if (o.id) assert(o.by, 'a link that does not say where it is from'); }
  if (!t) continue; assert.equal(t.length, e.tokens.length); let was = 0; for (const [a, b, c] of t) { assert(a >= was - 0.011 && b > a && b <= e.durationS + 0.1, `${e.display} ${a} ${b}`); assert(c >= 0 && c <= 1); was = b; }
}

// ---- the bands
assert.deepEqual([bandOf(0, 3), bandOf(1, 0), bandOf(1, 2), bandOf(1, 1, true), bandOf(1, 1, false), bandOf(2, 1, false), bandOf(3, 1, false), bandOf(3, 1, true), bandOf(2, 0)], ['later', 'exposure', 'exposure', 'context', 'exposure', 'exposure', 'comprehension', 'context', 'review']);
const now = Date.now(), yes = { n: 3, clean: 3, days: [1, 2], s: 3, t: now }, shown = after(null, { kind: 'shown' }, now), C = (id) => ({ kind: 'content', id, by: 'kit' }), S = (frame) => ({ kind: 'small', ...(frame ? { frame } : {}) }), teach = () => true;
const l = { tokens: [C('a'), S(), S('frame:f'), C('b')] };
assert.equal(knows({ a: shown }, 'a', now), false, 'being shown a word is not knowing it');
let c = coverageOf(l, { a: yes }, { teach, now }); assert.deepEqual([c.band, c.learn, c.content.share, c.all.share, c.ask], ['context', 'b', 0.5, 0.25, false]);
c = coverageOf(l, { a: yes, b: yes }, { teach, now }); assert.deepEqual([c.band, c.strict, c.ask, c.patterns], ['review', 'exposure', true, { known: 0, missing: 1, none: 1 }], 'small words are never counted as known without evidence');
c = coverageOf(l, { a: yes, b: yes, 'frame:f': yes }, { teach, now }); assert.deepEqual([c.strict, c.patterns.known], ['comprehension', 1]);
assert.equal(coverageOf(l, { a: yes, b: yes, 'frame:f': { ...yes, days: [1] } }, { now }).patterns.known, 0, 'a pattern needs two days');
assert.equal(coverageOf({ tokens: [C('a'), { kind: 'content' }, C('b')] }, { a: yes, b: yes }, { teach, now }).ask, false, 'a word nobody linked is unknown');
assert.equal(coverageOf({ tokens: [C('a'), C('b')], phrases: [{ id: 'ab', from: 0, to: 1 }] }, { ab: yes }, { now }).content.known, 1, 'a known phrase is one known thing');
assert.equal(bestOf([{ id: '1', links: { tokens: [C('b'), C('x'), C('y')] } }, { id: '2', links: l }], 'b', { a: yes }, { teach, now }).id, '2', 'a new word is met where it is the only stranger');

// ---- the listening turn, by players who cannot hear
assert(mentions('The dog is sleeping', 'to sleep') && !mentions('The dog is sleeping', 'hat'));
let seed = 7; const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, TURNS = 28; // about what 100 s holds for the robot
const deaf = {
  'touches at random': (t) => t.choices[Math.floor(rand() * t.choices.length)],
  'never the picture that was right last time': (t, m) => { const o = t.choices.filter((x) => x !== m.last); return o[Math.floor(rand() * o.length)]; },
  'leaves out what is settled': (t, m) => { let o = t.choices.filter((x) => x !== m.last && !m.won.has(x)); if (!o.length) o = t.choices; return o[Math.floor(rand() * o.length)]; },
  'the picture it has seen most': (t, m) => [...t.choices].sort((a, b) => (m.seen[b] ?? 0) - (m.seen[a] ?? 0) || rand() - 0.5)[0],
};
for (const [who, play] of Object.entries(deaf)) for (const size of [3, 6]) {
  let right = 0, turns = 0, filled = 0, full = 0; const N = 2000;
  for (let k = 0; k < N; k++) {
    const r = new Round(Array.from({ length: size }, (_, i) => ({ id: 'w' + i, sentences: ['s' + i, 'z' + i] })), ['o1', 'o2', 'o3', 'o4'], () => false, rand), m = { last: null, won: new Set(), seen: {} };
    for (let i = 0; i < TURNS && !r.done; i++) { const t = r.next(); assert(t.choices.length === 4 && new Set(t.choices).size === 4 && t.choices.includes(t.id)); const ok = play(t, m) === t.id; if (r.first(ok) === 1) m.won.add(t.id); for (const x of t.choices) m.seen[x] = (m.seen[x] ?? 0) + 1; m.last = t.id; right += ok; turns++; }
    filled += r.settled / size; if (r.done) full++;
  }
  console.log(`cannot hear, ${size} words, ${who}: right ${(100 * right / turns).toFixed(0)}% of turns, fills ${(100 * filled / N).toFixed(0)}% in ${TURNS} turns, finishes ${(100 * full / N).toFixed(1)}%`);
}
console.log(`check_sentences: ${examples.length} sentences, ${T.counts.alone} of ${T.counts.words} words may be played alone; all checks passed`);

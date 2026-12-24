// Where each word of each recorded example sentence starts and ends: dev/games/content/timings.json.
//
//   node tools/kit/timings.mjs        a second; no model, no database. build_kit.mjs runs it.
//
// The measuring is done before, by two tools that need Python and models (tools/aligner/README.md):
//   python tools/aligner/examples_timings.py    the word aligner: the stretch of each word, and p, the lowest letter probability in it
//   python tools/aligner/examples_check.py      our own tone model's opinion of those stretches, the edges, and each file's hash
// This puts their results together, one entry per token of examples.json. A sentence whose text or recording has changed since it was
// measured is left out and named: it still plays whole. Run the two tools again to bring it back.
//
// Confidence, 0 to 1, and the cut-off. A word may be played alone at 0.5 or more. It starts as the aligner's p. Then:
//   - the tone model finds the vowels by itself. A stretch without all its own vowels, or with another word's vowel, gets 0.25 at most;
//   - an unsure word (p under 0.5) whose vowels are right and whose two cuts both fall where the sound drops by 6 dB or more gets 0.5:
//     the cuts sit in real gaps, whatever the aligner thought of the letters;
//   - a stretch under 0.15 s gets 0.4 at most: it is a click, not a word.
// Nobody has listened to a cut. 0.5 and 6 dB are the pilot's own gates (plan/prototypes/aligner-pilot.md).
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const ROOT = new URL('../../', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, ROOT), 'utf8')), KIT = 'dev/games/content/';
export const CUT_OFF = 0.5; const EDGE_DB = 6, SHORTEST = 0.15;
const { examples } = read(KIT + 'examples.json'), timed = read('tools/aligner/results/examples.json').sentences, checks = read('tools/aligner/results/example-checks.json').sentences;
/** The aligner's words, as tools/aligner/lib.py splits them: "Wòó,aṣọ" is one token and two words. */
const WORD = /(?:\p{L}[\u0300-\u036f]*)+(?:[-'](?:\p{L}[\u0300-\u036f]*)+)*/gu, split = (t) => t.normalize('NFC').replace(/[\u2018\u2019]/g, "'").match(WORD) ?? [];
const r2 = (x) => Math.round(x * 100) / 100, sentences = {}, stale = [], n = { sentences: 0, words: 0, alone: 0, sure: 0, rescued: 0, disagree: 0, short: 0 };
for (const e of examples) {
  const s = timed[e.id], c = checks[e.id], sha = createHash('sha256').update(fs.readFileSync(new URL(KIT + e.audio, ROOT))).digest('hex').slice(0, 16), parts = e.tokens.map((t) => split(t.text));
  if (!s || !c || s.yo !== e.display || c.sha !== sha || parts.flat().length !== s.words.length || parts.some((p) => !p.length)) { stale.push(`${e.id} ${e.display}`); continue; }
  let k = 0; const words = parts.map((p) => {
    const ws = s.words.slice(k, k + p.length), cs = c.words.slice(k, k + p.length); k += p.length;
    const start = ws[0].start, end = ws.at(-1).end, low = Math.min(...ws.map((w) => w.p)), agree = cs.every((x) => x.inside !== false && x.alone), edge = Math.min(cs[0].edge[0], cs.at(-1).edge[1]);
    let conf = low; if (!agree) { conf = Math.min(conf, 0.25); n.disagree++; } else if (low >= CUT_OFF) n.sure++; else if (edge >= EDGE_DB) { conf = CUT_OFF; n.rescued++; }
    if (end - start < SHORTEST) { if (conf >= CUT_OFF) n.short++; conf = Math.min(conf, 0.4); }
    n.words++; if (conf >= CUT_OFF) n.alone++; return [r2(start), r2(end), Math.floor(conf * 100) / 100];
  });
  sentences[e.id] = words; n.sentences++;
}
const out = { note: 'Made by tools/kit/timings.mjs. sentences[id][i] = [start s, end s, confidence] for token i of that sentence in examples.json, in its shipped mp3. At cutOff or more a word may be played alone. Measured by machine; nobody has listened to a cut.', cutOff: CUT_OFF, counts: n, untimed: stale.map((s) => s.slice(0, 36)), sentences };
fs.writeFileSync(new URL(KIT + 'timings.json', ROOT), JSON.stringify(out).replace(/("sentences":\{|\]\],)(?=")/g, '$1\n') + '\n');
console.log(`timings.json: ${n.sentences} sentences, ${n.words} words, ${n.alone} (${Math.round(100 * n.alone / n.words)}%) may be played alone; ${JSON.stringify(n)}`);
if (stale.length) console.log(`no timings, or the text or recording changed since (run tools/aligner/examples_timings.py and examples_check.py): ${stale.length}\n  ${stale.join('\n  ')}`);

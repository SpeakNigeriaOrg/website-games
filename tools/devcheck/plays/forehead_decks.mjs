// Orí! (dev/games/forehead): the decks as the kit fills them today, and the checks no browser is needed for.
//   node tools/devcheck/plays/forehead_decks.mjs
// Fails (exit 1) when a deck is too thin for a 60-second round, or a First Words id is not in the kit. Prints where the tune
// read off a spelling differs from the kit's own tone record.
import fs from 'node:fs';
import { build, clip, usable, tune, dots, FIRST_WORDS, LEFT_OUT, DECKS, KNOWN_MIN } from '../../../dev/games/forehead/decks.js';

const kit = JSON.parse(fs.readFileSync(new URL('../../../dev/games/content/content.json', import.meta.url), 'utf8'));
const words = kit.words.filter((w) => w.standalone ?? true), byId = Object.fromEntries(kit.words.map((w) => [w.id, w]));
const problems = [];

const decks = build(words);
const inAny = new Set(decks.flatMap((d) => d.words.map((w) => w.id)));
console.log(`kit ${kit.words.length} words, ${words.filter((w) => w.image && w.audio).length} standalone with picture and recording, ${words.filter(usable).length} usable as cards, ${inAny.size} in at least one deck`);
for (const d of decks) {
  const sec = d.words.reduce((s, w) => s + clip(w).duration, 0);
  console.log(`${d.id.padEnd(8)} ${String(d.words.length).padStart(3)} cards  ${sec.toFixed(0).padStart(3)} s of speech  ${d.words.map((w) => w.display).join(', ')}`);
  if (!d.fromMemory && d.words.length < 15) problems.push(`${d.id}: only ${d.words.length} cards`);
}

// First words: every id exists; which are not usable
const missing = FIRST_WORDS.filter((id) => !byId[id]); if (missing.length) problems.push('First Words ids not in the kit: ' + missing.join(' '));
const unusable = FIRST_WORDS.filter((id) => byId[id] && !usable(byId[id])); console.log(`first words: ${FIRST_WORDS.length} listed, ${FIRST_WORDS.length - unusable.length - missing.length} usable${unusable.length ? ', not usable: ' + unusable.join(' ') : ''}`);

// recordings: trimmed to the word, or refused
const trimmed = words.filter((w) => w.image && clip(w)?.trimmed), refused = words.filter((w) => w.image && w.audio && !clip(w));
console.log(`recordings played in part (the word found inside a longer take): ${trimmed.map((w) => `${w.display} ${w.durationS}s -> ${clip(w).duration.toFixed(2)}s`).join('; ') || 'none'}`);
console.log(`recordings refused (too long, word not located): ${refused.map((w) => `${w.display} ${w.durationS}s`).join('; ') || 'none'}`);
console.log(`left out by hand: ${[...LEFT_OUT].map((id) => byId[id]?.display ?? id).join(', ')}`);
const pictured = words.filter((w) => usable(w) && !LEFT_OUT.has(w.id) && !inAny.has(w.id));
console.log(`usable but in no deck (${pictured.length}): ${pictured.map((w) => `${w.display} (${w.category ?? 'no category'})`).join(', ')}`);

// the tune read from the spelling against the kit's written tones
let same = 0, differ = [];
for (const w of kit.words) { const k = w.tone?.perSyllable?.map((s) => s.written); if (!k) continue; const t = tune(w.display); if (t.join() === k.join()) same++; else differ.push(`${w.display}: spelling ${t.join('-')} kit ${k.join('-')}`); }
console.log(`tune from spelling agrees with the kit's written tones for ${same} of ${same + differ.length} words`);
// Where they differ the kit disagrees with itself (its spelling against its own tone record): those cards get no dots, and a speaker should look.
console.log(`kit spelling against the kit's own tone record (no dots drawn): ${differ.join('; ') || 'none'}`);
if (differ.length > 12) problems.push('tune() disagrees with the kit too often to be the kit: ' + differ.length);
const withDots = [...inAny].filter((id) => dots(byId[id])); console.log(`cards with dots: ${withDots.length} of ${inAny.size} (the rest: the kit has no tone record, or it differs from the spelling)`);

// the "Words we know" deck for an invented child
const mem = Object.fromEntries(decks.find((d) => d.id === 'animals').words.slice(0, 7).map((w, i) => [w.id, { n: 2, clean: 1, t: Date.now() - i * 864e5, s: 1 }]));
const known = build(words, mem, (e, now) => 2 ** (-(now - e.t) / 864e5 / e.s)).find((d) => d.id === 'known');
if (!known.open || known.words.length !== 7 || known.words[0].id !== decks.find((d) => d.id === 'animals').words[6].id) problems.push('known deck: wrong contents or order');
if (build(words, {}).find((d) => d.id === 'known').open) problems.push('known deck open with no memory');
console.log(`known deck: opens at ${KNOWN_MIN} words; shakiest first: ok`);
console.log(`${DECKS.length} decks`);
if (problems.length) { console.log('FAIL\n  ' + problems.join('\n  ')); process.exit(1); } console.log('PASS');

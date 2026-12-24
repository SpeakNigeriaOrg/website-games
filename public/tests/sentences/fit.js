// What People Say, for the planner on packs: when it is worth opening, and about which words. Pure module: Node imports it too.
// It never teaches a new word: it is for words the learner knows already (engine/coverage.js, knows), met again in real speech. The page
// chooses the words itself and does not read ?focus=, so what the planner names here is what the page will find, not an instruction to it.
//   explore   choose a picture, hear the sentence, tap its words. Records "shown". It has no end, so the village never hears it was played.
//   say       hear a sentence and say it, with or without the microphone. Records nothing at all: nobody judges how it was said.
//   ask       hear a sentence, choose the picture of something said in it. Records "chosen" for that word. It ends, and comes back.
import { HEARD } from '../curriculum/heard.js';
import { coverageOf, knows } from '../engine/coverage.js';

const has = new Set(HEARD.flatMap((s) => s.links.tokens.map((t) => t.id).concat((s.links.phrases ?? []).map((p) => p.id))).filter(Boolean));
const canUse = (w) => !!w?.audio && !!w.image && has.has(w.id);
/** Known words that stand in a sentence the learner can mostly follow; asking: only sentences the listening turn may use. Those that need it
 * most are the planner's business; the order here is the kit's. */
export function wordsNow(memory, now, asking) {
  const out = new Set(), mine = Object.fromEntries(Object.keys(memory).filter((id) => knows(memory, id, now)).map((id) => [id, memory[id]]));
  for (const { links, ask } of HEARD) { const l = links.tokens.map((t) => t.id).concat((links.phrases ?? []).map((p) => p.id)).filter((id) => id && mine[id]); if (l.length && (ask || !asking) && coverageOf(links, mine, { now }).ask) for (const id of l) out.add(id); }
  return [...out];
}
export const LEAST = 3; // round.js: with fewer the page has nothing to ask
export const fit = { game: 'sentences', job: 'explore', turn: 'shown', later: true, voices: 'any', minFocus: 1, maxFocus: 6, roundSize: 6, curated: [], canUse };
export const modes = [
  { mode: 'ask', job: 'check', turn: 'chosen', minFocus: LEAST, now: (memory, t) => wordsNow(memory, t, true) },
  { mode: 'explore', now: (memory, t) => wordsNow(memory, t, false) },
  { mode: 'say', now: (memory, t) => wordsNow(memory, t, false) },
];
export const why = (w) => (has.has(w.id) ? 'the page needs a picture for it' : 'none of our recorded sentences has this word, or they wait for an answer about their text');

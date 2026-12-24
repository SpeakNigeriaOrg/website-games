// How much of a sentence does this learner already know, and so what is the sentence good for? Pure module, like learner.js: no page,
// no storage; Node uses it too (tools/kit/check_sentences.mjs, tools/kit/sentences_report.mjs). A page gets it through sentences.js.
//
// links:  one entry of content/sentence-links.json: { tokens: [{ kind, id?, by?, frame? }], phrases?, hold? }.
// memory: the learner model's record, memory.read(): { [word or pattern id]: entry }.
//
// Two counts, always both, so that the first never flatters:
//   content  words for things, actions and qualities. Small grammar words are left out: not known, not held against the learner.
//   all      every word. A small word is known only when the learner model holds evidence for the pattern it belongs to here
//            (a frame node, e.g. frame:subject_n_verb for ń), or for the small word itself.
// Names of people and places are in neither. A word said twice counts once. A word nobody has linked to an entry is unknown.
import { state } from './learner.js';

/** A word counts as known here once the learner has answered about it and got it right at least once. Being shown it is not enough
 * (learner.js builds on scored answers only): otherwise hearing a sentence would raise that sentence's own score. */
export const knows = (memory, id, now = Date.now()) => { const e = memory?.[id]; return !!e && e.n > 0 && e.clean > 0 && state(e, now) !== 'new'; };
/** A pattern asks for more: right on two different days at least. */
export const knowsPattern = (memory, id, now = Date.now()) => !!id && ['recognised', 'known', 'slipping'].includes(memory?.[id] ? state(memory[id], now) : 'new') && knows(memory, id, now);

/** How much must be known before the learner is asked to understand. Work on reading puts comfortable understanding at 95 to 98
 * words in a hundred, which no sentence of three or four words can express: here it is every word, or all but one of four or more.
 * So three in four, and never on the strength of one word alone. */
export const ASK = { share: 0.75, atLeast: 2 };

/** One counting: what is a sentence with these many words known and unknown good for?
 *   review         everything known: hear it again, say it yourself
 *   context        everything but one word known, and that word can be taught here: a good place to meet it
 *   comprehension  most of it known (ASK): the learner can be asked what it is about
 *   exposure       something known, too little to follow: hear the word in real speech
 *   later          nothing known */
export function bandOf(known, unknown, teachable = false) {
  if (!known) return 'later';
  if (!unknown) return known >= ASK.atLeast ? 'review' : 'exposure';
  if (unknown === 1 && teachable) return 'context';
  return known >= ASK.atLeast && known / (known + unknown) >= ASK.share ? 'comprehension' : 'exposure';
}

/** teach(id): could this unknown word be taught here (a kit word with a picture, say)? Without it, no sentence is 'context'.
 * Returns {
 *   content: { known, total, share }, all: { known, total, share },
 *   band       by content words; what a game goes by
 *   strict     the same rule over every word; what to believe about how much is understood
 *   learn      in 'context': the id of the one word to learn; else null
 *   ask        may the learner be asked about it? (ASK, by content words)
 *   unknown    [{ index, id }] content words not known; id null when nobody has linked the word
 *   patterns   { known, missing, none }: small words explained by a pattern the learner has, by one they lack, by no pattern node } */
export function coverageOf(links, memory, { now = Date.now(), teach = () => false } = {}) {
  const inPhrase = new Map(); // a phrase the learner knows is one known thing; one they do not know falls back on its words
  for (const p of links.phrases ?? []) if (knows(memory, p.id, now)) for (let i = p.from; i <= p.to; i++) inPhrase.set(i, p.id);
  const units = new Map(), patterns = { known: 0, missing: 0, none: 0 };
  links.tokens.forEach((t, index) => {
    if (t.kind === 'name') return;
    const phrase = inPhrase.get(index), small = !phrase && t.kind === 'small', key = phrase ?? t.id ?? `${t.kind}:${t.key ?? index}`;
    const known = !!phrase || (!!t.id && knows(memory, t.id, now)) || (small && knowsPattern(memory, t.frame, now));
    if (small) patterns[known ? 'known' : t.frame ? 'missing' : 'none']++;
    const u = units.get(key); if (u) u.known ||= known; else units.set(key, { index, id: t.id ?? null, small, known });
  });
  const list = [...units.values()], count = (l) => { const known = l.filter((u) => u.known).length; return { known, total: l.length, share: l.length ? known / l.length : 0 }; };
  const words = list.filter((u) => !u.small), content = count(words), all = count(list), unknown = words.filter((u) => !u.known), one = unknown.length === 1 && unknown[0].id && teach(unknown[0].id) ? unknown[0].id : null;
  const band = bandOf(content.known, unknown.length, !!one), left = list.filter((u) => !u.known);
  return { content, all, band, strict: bandOf(all.known, left.length, left.length === 1 && !left[0].small && !!one), learn: band === 'context' ? one : null,
    ask: content.known >= ASK.atLeast && content.share >= ASK.share, unknown: unknown.map(({ index, id }) => ({ index, id })), patterns };
}

/** The best sentence for a word now, out of [{ id, links }] in the kit's own order. A word not yet known: the sentence where it is the
 * only stranger, if there is one; else the one with most known company. A known word: one that can be asked about, else likewise.
 * Returns { id, coverage, first } or null; first: this is a good first meeting (context). */
export function bestOf(list, wordId, memory, opts = {}) {
  let best = null;
  list.forEach(({ id, links }, i) => {
    const c = coverageOf(links, memory, opts), met = knows(memory, wordId, opts.now), first = !met && c.learn === wordId;
    const score = (first ? 100 : 0) + (met && c.ask ? 50 : 0) + 10 * c.content.share + 3 * c.all.share + Math.min(4, c.content.known) * 0.5 - 0.15 * c.unknown.length - i * 0.01;
    if (!best || score > best.score) best = { id, coverage: c, first, score };
  });
  return best && { id: best.id, coverage: best.coverage, first: best.first };
}

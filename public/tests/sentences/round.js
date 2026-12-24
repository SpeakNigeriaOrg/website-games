// The listening turn's rules, without a page, so Node can play thousands of rounds of them (tools/kit/check_sentences.mjs).
// A round: up to six words the learner knows, each in a sentence they can mostly follow (engine/coverage.js, ask). Hear the
// sentence, choose the picture of something said in it. A word is settled when it has been picked first time in two separate
// turns running (three when the round has fewer than five words), in two different sentences where it has two; a miss starts its count again.
export const WORDS = 6, LEAST = 3, CHOICES = 4, AGAIN = 0.3, POOL = 7;
const pick = (a, rand) => a[Math.floor(rand() * a.length)];
const mix = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Round {
  /** targets: [{ id, sentences: [ids] }]. others: ids that may only stand as wrong pictures. clash(id, sentenceId, targetId): true when
   * this picture would be right too, or cannot be told from the right one. */
  constructor(targets, others, clash, rand = Math.random) {
    Object.assign(this, { need: targets.length < 5 ? 3 : 2, targets: targets.map((t) => ({ ...t, run: 0, settled: false, turn: 0 })), others: mix(others.filter((id) => !targets.some((t) => t.id === id)), rand), clash, rand, seen: {}, last: null, now: null });
  }
  get done() { return this.targets.every((t) => t.settled); }
  get settled() { return this.targets.filter((t) => t.settled).length; }
  /** The next turn: { id, sentence, choices }. A word already settled comes back now and then: were it never asked again, a child could
   * leave its picture out without listening. */
  next() {
    const open = this.targets.filter((t) => !t.settled), rest = this.targets.filter((t) => t.settled && t.id !== this.last); let from = open.filter((t) => t.id !== this.last);
    if (rest.length && (!from.length || this.rand() < AGAIN)) from = rest; if (!from.length) from = open;
    const few = Math.min(...from.map((t) => t.turn)), t = pick(from.filter((x) => x.turn <= few + 1), this.rand), sentence = t.sentences[t.turn % t.sentences.length];
    // the same few pictures all round, those seen least a little ahead, so that how often a picture turns up is no hint. The word just
    // asked sits out, because it is never asked twice running and leaving its picture out would be a free start.
    const wrong = [], gone = this.last; const extra = Math.max(0, POOL - this.targets.length), near = mix([...this.targets.map((x) => x.id), ...this.others.slice(0, extra)], this.rand).map((id) => [id, (this.seen[id] ?? 0) + 6 * this.rand()]).sort((a, b) => a[1] - b[1]).map(([id]) => id); for (const id of [...near, ...this.others.slice(extra)]) if (wrong.length < CHOICES - 1 && id !== t.id && id !== gone && !wrong.includes(id) && !this.clash(id, sentence, t.id) && !wrong.some((w) => this.clash(id, null, w))) wrong.push(id);
    if (wrong.length < 2 && gone && gone !== t.id && !this.clash(gone, sentence, t.id)) wrong.push(gone);
    for (const id of [t.id, ...wrong]) this.seen[id] = (this.seen[id] ?? 0) + 1;
    t.turn++; this.last = t.id; return (this.now = { id: t.id, sentence, choices: mix([t.id, ...wrong], this.rand) });
  }
  /** The first answer of the turn. Returns how far the word is, 0 to 1 (settled). */
  first(right) { const t = this.targets.find((x) => x.id === this.now.id); if (t.settled) return 1; t.run = right ? t.run + 1 : 0; if (t.run >= this.need) t.settled = true; return t.run / this.need; }
}

const STOP = new Set('to a an the of or in on at for with is be it something someone one as by from and that small young'.split(' '));
const wordsOf = (s) => (s ?? '').toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter((w) => w.length > 2 && !STOP.has(w));
/** Does the sentence's English mention this thing? Then its picture could be right, whatever the links say. */
export const mentions = (english, gloss) => { const E = wordsOf(english); return wordsOf(gloss).some((g) => E.some((e) => e === g || (Math.min(e.length, g.length) >= 4 && e.slice(0, 4) === g.slice(0, 4)))); };

/** The words that can be asked about now, and the pictures that can stand beside them. S: engine/sentences.js; ok(word): may it be asked. */
export function material(S, words, memory, knows, apart, ok, foil, rand = Math.random) {
  const list = Object.values(words), targets = [];
  for (const w of list) if (w.image && ok(w) && knows(memory, w.id)) {
    const sentences = S.sentencesFor(w.id).filter((id) => { const e = S.sentence(id); return e.kind === 'sentence' && !e.checks.length && S.spanOf(id, 0) && S.placesOf(id, w.id).length && S.coverage(id, memory).ask; });
    if (sentences.length) targets.push({ id: w.id, sentences: sentences.slice(0, 2) });
  }
  const pairs = new Set(apart.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  const clash = (id, sentence, other) => {
    if (other && (pairs.has(`${id}|${other}`) || words[id].components?.some((c) => c === other || words[other].components?.includes(c)) || words[other].components?.includes(id) || mentions(words[other].gloss, words[id].gloss))) return true;
    return !!sentence && (S.placesOf(sentence, id).length > 0 || S.readings(sentence).has(id) || mentions(S.sentence(sentence).gloss, words[id].gloss));
  };
  // a wrong picture answers with a sentence of its own word, so it needs one; words the learner has met come before strangers
  const others = list.filter((w) => w.image && foil(w) && knows(memory, w.id) && S.sentencesFor(w.id).some((id) => S.placesOf(id, w.id).length)).map((w) => w.id);
  return { targets: mix(targets, rand).slice(0, WORDS), others, clash, askable: targets.length };
}

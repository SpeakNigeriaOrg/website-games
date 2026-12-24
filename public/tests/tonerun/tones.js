// Which words may be run, and what their ground is. Pure module: the page, the robots and the check script read it.
// Every Yorùbá form comes from the kit (content/content.json); nothing here is typed.
import { usable } from '../engine/recording.js';
import { may } from '../engine/roles.js';

export const LANE = { low: -1, mid: 0, high: 1 };
/** The tone a written syllable carries: grave low, acute high, no mark (or a macron, the written middle) mid. Null when there is
 * not exactly one tone to read: two different marks in one syllable, or no vowel and no syllabic nasal to carry one. */
export function toneOf(syllable) {
  const s = String(syllable ?? '').normalize('NFD').toLowerCase(), marks = new Set([...s].filter((c) => '\u0300\u0301\u0304\u0302\u030C'.includes(c)));
  if (!/[aeiou]/.test(s) && !/^[mn]\p{M}*$/u.test(s)) return null;
  if (marks.size > 1 || marks.has('\u0302') || marks.has('\u030C')) return null; // a circumflex or caron is two tones on one vowel
  return marks.has('\u0300') ? 'low' : marks.has('\u0301') ? 'high' : 'mid';
}
/** Tones of a kit word, syllable by syllable, or null. The syllables must spell the word: nothing dropped, nothing added. */
export function tonesOf(word) {
  const parts = word.syllables?.map((s) => s.text) ?? []; if (!parts.length) return null;
  const bare = (t) => t.normalize('NFC').toLowerCase().replace(/[\s-]/g, ''); if (bare(parts.join('')) !== bare(word.display)) return null;
  const t = parts.map(toneOf); return t.includes(null) ? null : t;
}

/** Where this speaker's three heights lie, in semitones from his middle (the same figures as tonelesson/lesson.js). */
export const HEIGHT = { high: 3.8, mid: 0.7, low: -2.4 };
const nearest = (st) => Object.keys(HEIGHT).reduce((a, b) => (Math.abs(st - HEIGHT[b]) < Math.abs(st - HEIGHT[a]) ? b : a));
const STEP = 1, LEVEL = 2.2, LONGEST = 1.3; // semitones a change must move, semitones a level pair may drift, seconds of speech

/** null if the word may be run, else why not. tune: its row in content/melodies.json. The ground is what the ear is taught, so the recording
 * has to carry it: the kit lets it be used for tone, the tone model heard the written tones, and the measured pitch steps the way they say. */
export function whyNot(word, tune, person = 'Femi') {
  if (!usable(word, 'tone')) return 'the kit rules the recording out for tone';
  if (word.tone?.learner?.matchesWritten !== true) return 'the recording is not confirmed to carry its written tones';
  if (word.person !== person) return 'another voice';
  if (!word.image) return 'no picture';
  const r = may(word, 'prompt'); if (!r.ok) return r.why;
  const t = tonesOf(word); if (!t) return 'its tones cannot be read from its syllables';
  if (t.length > 3) return 'more than three syllables';
  const syl = tune?.syl; if (syl?.length !== t.length) return 'no measured tune';
  if (syl.at(-1)[3] - syl[0][2] > LONGEST) return 'said too slowly, or twice';
  const st = syl.map((s) => s[4]); if (st.some((v) => typeof v !== 'number')) return 'pitch not measured on every syllable';
  if (t.length === 1) return nearest(st[0]) === t[0] ? null : 'measured nearer another height';
  for (let i = 1; i < t.length; i++) {
    const d = st[i] - st[i - 1], way = Math.sign(LANE[t[i]] - LANE[t[i - 1]]);
    if (way ? d * way < STEP : Math.abs(d) > LEVEL) return 'measured pitch does not step the way it is written';
  }
  return null;
}
/** Can its steps be heard for certain, each from the one before? Every change moves plainly and every level pair really stays level. In a recording
 * the step between two syllables is dependable; the height a word starts at is not (one word's middle is another word's low). */
export function stepsPlain(syl) {
  for (let i = 1; i < syl.length; i++) { const d = syl[i].st - syl[i - 1].st, way = Math.sign(LANE[syl[i].tone] - LANE[syl[i - 1].tone]); if (way ? d * way < 1.5 : d > 0.6 || d < -0.95) return false; } // a level voice sinks a little by itself; it does not rise
  return true;
}
/** Does it also start where its first tone should lie, so that nothing need be given? One syllable alone has only this to go by. */
export function startPlain(syl) { const { st, tone } = syl[0]; return tone === 'high' ? st >= 2.3 : tone === 'low' ? st <= (syl.length === 1 ? -2.1 : -1.7) && st > -6 : syl.length > 1 && st >= -0.4 && st <= 1; }
const skeleton = (w) => w.display.normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').toLowerCase();
/** The words that can be run: { id, display, gloss, tones, syl: [{ text, tone, audio, from, to }], start, end, audio, image, plain, twin }. words: kit rows; melodies: melodies.json's words. */
export function pool(words, melodies) {
  const out = [];
  for (const w of words) {
    const tune = melodies[w.id]; if (whyNot(w, tune)) continue; const tones = tonesOf(w);
    out.push({ id: w.id, display: w.display, gloss: w.gloss, tones, audio: w.audio, image: w.image, start: tune.syl[0][2], end: tune.syl.at(-1)[3],
      syl: w.syllables.map((s, i) => ({ text: s.text, tone: tones[i], audio: s.audio, from: tune.syl[i][2], to: tune.syl[i][3], st: tune.syl[i][4] })) });
  }
  for (const w of out) { w.steps = stepsPlain(w.syl); w.begins = startPlain(w.syl); w.way = w.tones.slice(1).map((x, i) => Math.sign(LANE[x] - LANE[w.tones[i]])); } // way: up 1, level 0, down -1
  // two words with the same letters and another tune
  for (const a of out) a.twin = out.find((b) => b !== a && skeleton(b.display.trim() ? b : a) === skeleton(a) && b.tones.join() !== a.tones.join())?.id ?? null;
  return out;
}

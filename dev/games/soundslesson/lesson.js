// What the lesson teaches, as data. Words are named by kit id only: every spelling comes from content/content.json. Pure module (Node imports it).

/** A word is used when the kit's own path rule keeps its recording, no check failed (some were never measured: gates 'unknown', or none), nothing
 * extra was heard in it, and it is in the main voice, so that the speaker never tells two words apart. */
export const passes = (w) => !!w?.audio && w.person === 'Femi' && w.inclusion?.path === 'included' && !w.flags.includes('extra_sound') && !w.flags.includes('clipping') && Object.values(w.gates ?? {}).every((g) => (g?.outcome ?? g) !== 'fail');

const T = '[\\u0300\\u0301]*', DOT = '\\u0323';
/** letter: on the lesson's button. sides: the two spellings compared, the familiar one first. re: the letter(s) this step is about, in decomposed text.
 * learn: the two words heard first. pair: they differ in that one letter and nothing else (checked by the page and by tools/devcheck/plays/soundslesson.js).
 * pairs: more true pairs for the questions. words: [familiar side, other side], for questions with a gap, where no true pair is held.
 * tell: one sentence. ‹› marks Yorùbá. The only sound described by an English spelling is ‹ṣ›, from plan/groundwork/linguistics-grammar.md, 4.5. */
export const STEPS = [
  { id: 'o', letter: 'ọ', sides: ['o', 'ọ'], re: `o${DOT}?${T}`, learn: ['wo_to_look', 'wo_wear'], pairs: [['fo_jump', 'fo_wash'], ['ro_think', 'ro_soft']],
    tell: 'The dot makes ‹ọ› a different letter from ‹o›, with a different sound.' },
  { id: 'e', letter: 'ẹ', sides: ['e', 'ẹ'], re: `e${DOT}?${T}`, learn: ['gege_pencil', 'keke_bicycle'], words: [['gege_pencil', 'aye_world', 'ere_game', 'eyin_tooth'], ['keke_bicycle', 'peja_to_fish', 'we_to_bathe', 'keru_carry_load']],
    tell: 'The dot makes ‹ẹ› a different letter from ‹e›, with a different sound.' },
  { id: 's', letter: 'ṣ', sides: ['s', 'ṣ'], re: `s${DOT}?`, learn: ['sun_to_sleep', 'sere_play'], words: [['sun_to_sleep', 'so_say', 'ferese_window'], ['sere_play', 'si_open', 'sokoto_pants', 'subu_to_fall']],
    tell: 'With a dot, ‹ṣ› is said “sh”.' },
  { id: 'gb', letter: 'gb', sides: ['g', 'gb'], re: 'gb?', learn: ['ge_cut', 'gbe_put'], words: [['ge_cut', 'ogi_pap_raw', 'digi_mirror'], ['gbe_put', 'agba_adult', 'egbon_older_sibling']], pairs: [],
    tell: '‹gb› is one letter with one sound, not g and then b.' },
  { id: 'p', letter: 'p', sides: ['gb', 'p'], re: 'gb|p', learn: ['agba_adult', 'ijapa_tortoise'], words: [['agba_adult', 'gbe_put', 'egbon_older_sibling'], ['ijapa_tortoise', 'peja_to_fish', 'pari_finish', 'pako_timber']],
    tell: '‹p› is not the English p. Like ‹gb›, it is made by closing the mouth in two places at once.' },
  { id: 'n', letter: 'n', sides: ['', 'n'], re: `[aeiou]${DOT}?${T}(?:n(?![aeiou\\u0300\\u0301]))?`, learn: ['ri_see', 'rin_laugh'], pairs: [['ka_read', 'kan_touch'], ['ra_buy', 'ran_shine']],
    tell: 'This ‹n› is not said by itself. It shows that the vowel before it goes through the nose.' },
];
export const idsOf = (s) => [...new Set([...s.learn, ...(s.pairs ?? []).flat(), ...(s.words ?? []).flat()])];
/** A word in pieces: [text, is it the letter this step is about?]. */
export function pieces(text, step) {
  const d = text.normalize('NFD'), out = []; let at = 0;
  for (const m of d.matchAll(new RegExp(step.re, 'gi'))) { if (m.index > at) out.push([d.slice(at, m.index).normalize('NFC'), false]); out.push([m[0].normalize('NFC'), true]); at = m.index + m[0].length; }
  if (at < d.length) out.push([d.slice(at).normalize('NFC'), false]); return out;
}
/** Which of the step's two spellings a word has: 0, 1, or null when it has both or neither. */
export function sideOf(text, step) {
  const bare = (x) => x.normalize('NFD').replace(/[\u0300\u0301]/g, '').toLowerCase(), hits = pieces(text, step).filter((p) => p[1]).map((p) => bare(p[0]));
  const kind = hits.map((h) => (step.id === 'n' ? +h.endsWith('n') : step.sides.findIndex((s) => bare(s) === h))); return kind.length && kind.every((k) => k === kind[0]) && kind[0] >= 0 ? kind[0] : null;
}
/** Two spellings that are the same but for this one letter (and its own tone mark is the same too). */
export function truePair(a, b, step) {
  const mark = (x) => (x.normalize('NFD').match(/[\u0300\u0301]/g) ?? []).join(''), p = pieces(a, step), q = pieces(b, step), vowel = (x) => x.normalize('NFD').replace(/n$/, '');
  return sideOf(a, step) === 0 && sideOf(b, step) === 1 && p.length === q.length && p.filter((x) => x[1]).length === 1 && p.every((x, i) => x[1] === q[i][1] && (x[1] ? mark(x[0]) === mark(q[i][0]) && (step.id !== 'n' || vowel(x[0]) === vowel(q[i][0])) : x[0] === q[i][0]));
}

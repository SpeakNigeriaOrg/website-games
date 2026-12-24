// The role of a dictionary entry: what a game may do with it (plan/spec/words-and-curriculum.md, sections 1.3 and 6.2).
// Pure module: no database, no files. The export (export_unused.mjs) and the test (check_roles.mjs) both use it.
//
// Nine roles: word, chunk (said whole to somebody), grammar (a separate word that only works in a sentence), echo (the
// object pronoun that copies the verb's vowel), half (the second piece of a split verb), affix, fossil (was a word,
// survives only inside others), name, letter. The dictionary cannot say chunk, echo or half: those come from
// role_overrides.json, with a reason each.
const nfc = (s) => (s ?? '').normalize('NFC');
export const ROLES = ['word', 'chunk', 'grammar', 'echo', 'half', 'affix', 'fossil', 'name', 'letter'];
const AFFIX = new Set(['prefix', 'interfix', 'infix', 'suffix']), GRAMMAR = new Set(['pron', 'particle', 'conj', 'prep', 'det']);

/** `e`: { display_text, pos, not_standalone }, where pos is the entry's own, else its citation's. `override`: its line
 * in role_overrides.json, if any. The order matters: every affix is also tagged not standalone, so it is tested first. */
export function deriveRole(e, override) {
  if (override) return { role: override.role, roleFrom: 'override' };
  if (AFFIX.has(e.pos)) return { role: 'affix', roleFrom: 'dictionary' };
  if (/^-|-$/.test(nfc(e.display_text))) return { role: 'affix', roleFrom: 'shape' };
  if (e.pos === 'character') return { role: 'letter', roleFrom: 'dictionary' };
  if (e.not_standalone) return { role: 'fossil', roleFrom: 'dictionary' };
  if (e.pos === 'name') return { role: 'name', roleFrom: 'dictionary' };
  if (GRAMMAR.has(e.pos)) return { role: 'grammar', roleFrom: 'dictionary' };
  return { role: 'word', roleFrom: 'dictionary' };
}

/** Overrides the dictionary now agrees with: they can be deleted. */
export const spareOverrides = (entries, overrides) => entries.filter((e) => overrides[e.word_id] && deriveRole(e).role === overrides[e.word_id].role).map((e) => e.word_id);

/** Wiki markup out of a gloss: [[page|shown]] and [[page]] keep what is shown, templates and quote marks go. */
export const plain = (s) => nfc(s).replace(/\{\{[^{}]*\}\}/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/\s+/g, ' ').trim() || null;

const spelt = (d) => nfc(d).toLocaleLowerCase('en');
/** The same letters without tone marks. The dots under ẹ, ọ and ṣ are letters, not tones, and stay. */
export const letters = (d) => spelt(d).normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').normalize('NFC');
/** For each id: homographs (same spelling and tones, another entry) and toneTwins (same letters, other tones). */
export function twins(list) {
  const by = new Map(); for (const w of list) (by.get(letters(w.display)) ?? by.set(letters(w.display), []).get(letters(w.display))).push(w);
  return new Map(list.map((w) => { const others = by.get(letters(w.display)).filter((o) => o.id !== w.id), same = (o) => spelt(o.display) === spelt(w.display);
    return [w.id, { homographs: others.filter(same).map((o) => o.id), toneTwins: others.filter((o) => !same(o)).map((o) => o.id) }]; }));
}

/** Rule 2.4: does a compound wait until this part has been met? Only for a free, unlabelled, recorded word whose
 * breakdown is one children are taught. */
export const counts = (part, breakdown) => breakdown === 'teach' && part.role === 'word' && !part.labels.length && !!part.usableTake;

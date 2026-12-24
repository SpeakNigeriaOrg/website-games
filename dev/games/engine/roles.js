// May this word be used this way? The one question a game asks about a word's role; it never tests a flag itself.
// Roles and why each is refused: plan/spec/words-and-curriculum.md, sections 1.3, 2.1 and 6.3. Pure module: no page, no
// storage; Node uses it too (engine/fits.js, tools/kit/check_roles.mjs).
import { ROLE, LABELS } from '../content/roles.js';

const NO = { // use -> roles that are never used that way
  prompt: ['grammar', 'echo', 'half', 'affix', 'fossil', 'name', 'letter'],
  foil: ['grammar', 'echo', 'half', 'affix', 'fossil', 'name', 'letter'],
  newItem: ['grammar', 'echo', 'half', 'affix', 'fossil', 'name', 'letter'],
  frame: ['affix', 'fossil', 'letter'], // inside a sentence
  brick: ['letter'], // as a piece of a word being built
};
// a dated, archaic, obsolete, historical or rare word is never a child's new word, prompt or wrong answer
const LABEL_BLOCKS = { prompt: true, foil: true, newItem: true };

/** The word's role: from its kit row, else from content/roles.js. A row neither knows falls back on the kit's older flag. */
export const roleOf = (w) => w.role ?? ROLE[w.id] ?? (w.standalone === false ? 'grammar' : 'word');
export const labelsOf = (w) => w.labels ?? LABELS[w.id] ?? [];

/** { ok, why }. use: 'prompt', 'foil', 'newItem', 'frame' or 'brick'. allow: roles this game is made for, e.g. ['grammar']. */
export function may(w, use, allow = []) {
  if (!NO[use]) throw new Error(`may(): no such use as ${use}`);
  if (!w) return { ok: false, why: 'not in the kit' };
  const role = roleOf(w), labels = labelsOf(w);
  if (NO[use].includes(role) && !allow.includes(role)) return { ok: false, why: `${role}: not used as a ${use}` };
  if (labels.length && LABEL_BLOCKS[use]) return { ok: false, why: labels.join(', ') };
  return { ok: true, why: null };
}

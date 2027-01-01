// Copy Me: which words it can use. Pure module: the page, the topic pages' check and Node read it.
import { usable } from '../engine/recording.js';
import { may } from '../engine/roles.js';
/** Each action the child can do: the kit word, the clip (clips.js) and the gesture that makes it happen. Three share the mouth: only one of them is in a round, the one asked for
 * in ?focus=, else the first. Drinking comes before eating because the kit's tone check doubts the recording for eating. */
export const VERBS = [
  { id: 'fo_jump', act: 'jump', by: 'up' }, { id: 'sare_run', act: 'run', by: 'side' }, { id: 'jokoo_sit', act: 'sit', by: 'down' }, { id: 'sun_to_sleep', act: 'sleep', by: 'hold' },
  { id: 'patewo_clap', act: 'clap', by: 'hands' }, { id: 'rerin-in_laugh', act: 'laugh', by: 'belly' }, { id: 'jo_dance', act: 'dance', by: 'feet' },
  { id: 'mu_to_drink', act: 'drink', by: 'head' }, { id: 'jeun_eat', act: 'eat', by: 'head' }, { id: 'korin_sing', act: 'sing', by: 'head' },
];
const IDS = new Set(VERBS.map((v) => v.id));
export const canUse = (w) => !!w && IDS.has(w.id) && usable(w) && may(w, 'prompt').ok && !!w.gloss;
/** Two actions that a small picture could confuse are not offered side by side while there is another choice. */
export const APART = [['fo_jump', 'jo_dance'], ['rerin-in_laugh', 'korin_sing'], ['mu_to_drink', 'jeun_eat'], ['patewo_clap', 'rerin-in_laugh']];
export const apart = (a, b) => APART.some((p) => p.includes(a) && p.includes(b));
/** The actions of one round: one for each gesture. */
export function inRound(words, focus = []) {
  const have = VERBS.filter((v) => words.some((w) => w.id === v.id && canUse(w))), by = new Map();
  for (const v of [...have.filter((v) => focus.includes(v.id)), ...have]) if (!by.has(v.by)) by.set(v.by, v);
  return [...by.values()].sort((a, b) => VERBS.indexOf(a) - VERBS.indexOf(b));
}
export const fit = { game: 'copyme', job: 'practice', voices: 'any', minFocus: 2, roundSize: 5, curated: VERBS.map((v) => v.id), canUse };

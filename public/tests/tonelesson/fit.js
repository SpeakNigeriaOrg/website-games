// The tone lesson: which words it is about, for the planner. Pure module.
import { PAIRS, passes } from './lesson.js';
const ids = PAIRS[0].ids;
// The words are shown with their meaning and never asked for it: what is asked is which tune was heard.
export const fit = { game: 'tonelesson', job: 'sound', turn: 'shown', voices: 'single', minFocus: 1, roundSize: 2, curated: ids, canUse: (w) => ids.includes(w?.id) && passes(w) };
export const why = () => 'it has no partner here with the same letters and another tune';
export const ladder = [
  { rung: 1, en: 'Same letters, two tunes, two words; and the marks that write them', words: ids, teaches: ['sound:mu-pair'] },
  { rung: 2, en: 'Low, middle, high: sort one syllable by ear', words: [], teaches: ['sound:high-low', 'sound:mid'] },
  { rung: 3, en: 'A second pair, low against high', words: [], teaches: ['sound:gba-pair'], waits: { for: 'recording', what: 'gbà and gbá, recorded again: both were said nearer the middle than their marks' } },
];

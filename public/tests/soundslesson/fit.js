// The letters lesson: which words it is about, for the planner. Pure module.
import { STEPS, passes } from './lesson.js';
const ids = [...new Set(STEPS.flatMap((s) => s.learn))];
// The words are shown with their meaning and never asked for it: what is asked is which spelling was heard.
export const fit = { game: 'soundslesson', job: 'apply', turn: 'shown', voices: 'single', minFocus: 1, roundSize: 2, curated: ids, canUse: (w) => ids.includes(w?.id) && passes(w) };
export const why = () => 'it is not one of the words this lesson compares';
// No node of the curriculum is about a letter yet, so nothing is listed under teaches. Proposed: letter:o-dot, letter:e-dot, letter:s-dot, letter:gb, letter:p, letter:nasal-n.
export const ladder = STEPS.map((s, i) => ({ rung: i + 1, en: `The letter ${s.letter}`, words: s.learn, teaches: [] }));

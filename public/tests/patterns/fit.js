// The pattern lessons: which small words this page teaches, and with which kit words. Pure module (the planner's files and Node import it).
import { LESSONS, actionOf } from './lessons.js';
const main = LESSONS['want-done'], dont = LESSONS.dont, ids = (l) => l.map((k) => actionOf(k).id);
export const FRAMES = [...new Set(Object.values(LESSONS).flatMap((l) => l.sides.map((s) => s.node)).filter(Boolean))];
/** The kit words each pattern is met with here. The planner offers the pattern with these only, because the page picks its lesson by them. An action
 * both lessons have (eat) is not listed for the second: alone, or beside another of the first lesson's, it would not say which lesson is meant. */
export const USES = { 'frame:mo_fe': ids(main.actions), 'frame:mo_ti': ids(main.actions), 'frame:ma_verb': ids(dont.actions).filter((id) => !ids(main.actions).includes(id)) };
// job and turn are about the words: they are shown here, never asked (the small word decides every question), so the planner must not
// send a child here to learn or bring back a word. The patterns are another matter: see teaches.
// The words are the actions; the small words themselves are never offered as items (engine/roles.js): the pattern is the new thing.
export const fit = { game: 'patterns', job: 'apply', turn: 'shown', voices: 'single', minFocus: 1, roundSize: 5, curated: ids([...main.actions, ...dont.actions]), canUse: (w) => !!w?.audio && ids([...main.actions, ...dont.actions]).includes(w.id) };
export const why = () => 'no picture here shows this action both ways';
export const ladder = [
  { rung: 1, en: 'Swap the small word: want to, or have done', words: ids(['eat']), teaches: ['frame:mo_fe', 'frame:mo_ti'] },
  { rung: 2, en: 'Make them with other actions', words: ids(['drink', 'bathe']), teaches: ['frame:mo_fe', 'frame:mo_ti'] },
  { rung: 3, en: 'Which picture was it? With actions not met in the lesson', words: ids(['cook', 'fish']), teaches: ['frame:mo_fe', 'frame:mo_ti'] },
  { rung: 4, en: 'Do it, or don’t', words: ids(['sing', 'sleep', 'laugh', 'talk']), teaches: ['frame:ma_verb'] },
  { rung: 5, en: 'Is doing it, against has done it', words: [], teaches: ['frame:subject_n_verb'], waits: { for: 'recording', what: 'whole sentences with the same person and action on both sides (plan/patterns-inventory.md)' } },
  { rung: 6, en: 'Is, against is not', words: [], teaches: ['frame:ko_verb'], waits: { for: 'recording', what: 'whole sentences', lines: ['S1-132', 'S1-133'] } },
];

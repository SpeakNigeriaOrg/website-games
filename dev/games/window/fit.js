// What At the Window can carry, for the learner model, the planner and app.js: the one rule for which words reach the window.
// Pure module: Node imports it too.

/** The ten foods and drinks painted for it (paint/food.js), in the order they are met: unlike things first. */
export const FOODS = ['ogede_banana', 'iresi_rice', 'buredi_bread', 'isu_yam', 'osan_orange', 'ibepe_papaya', 'ewa_beans', 'amala_amala', 'wara_milk', 'iyan_pounded_yam'];
/** The animals that can be asked for by name: rigged (paint/guests.js) and recorded. The goat is rigged, but the kit has no recording of its
 * name (S3-030 in plan/RECORDING_SCRIPT.md), so it comes to eat and is never asked for. */
export const ANIMALS = ['adiye_chicken', 'ijapa_tortoise', 'aja_dog'];
/** Foods a child is likelier to mix up: at the top of the ear dial the wrong plates come from the same group. */
export const KIN = [['ogede_banana', 'osan_orange', 'ibepe_papaya'], ['isu_yam', 'iresi_rice', 'amala_amala', 'ewa_beans', 'buredi_bread', 'iyan_pounded_yam', 'wara_milk']];
export const APART = []; // no two of the painted ten look alike

export const fit = {
  game: 'window',
  job: 'practice',
  voices: 'any',
  minFocus: 1,
  maxFocus: 5,
  roundSize: 6,
  curated: [...ANIMALS, ...FOODS],
  canUse: (w) => !!w?.audio && (FOODS.includes(w.id) || ANIMALS.includes(w.id)),
};
export const why = (w) => (w.category === 'animal' ? 'this game has no moving drawing of this animal yet' : w.category === 'food' ? 'this game has not painted this food' : 'this game is about animals and food');
// The game's own curriculum. words: new on this rung; waits: what is missing before it can be played.
export const ladder = [
  { rung: 1, en: 'Who is at the window?', words: ANIMALS, teaches: [] },
  { rung: 2, en: 'What does it want?', words: FOODS, teaches: [] },
  { rung: 3, en: 'Who and what, in one sentence', words: [], teaches: [], waits: { for: 'recording', what: 'whole sentences that name an animal and a food (NOTES.md lists them); never two words joined' } },
  { rung: 4, en: 'Two windows: the sentence says which guest and which plate', words: [], teaches: [], waits: { for: 'recording', what: 'the same sentences, both ways round (NOTES.md)' } },
  { rung: 5, en: 'More guests', words: ['maluu_cow'], teaches: [], waits: { for: 'picture', what: 'a moving drawing of her (a still exists in artlab/r3-animated/animals.js)' } },
];

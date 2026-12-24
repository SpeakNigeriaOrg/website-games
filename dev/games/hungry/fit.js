// What You're Hungry! can play with, for the learning path (dev/games/path/SPEC.md). Pure module: app.js and
// Node both import it, so this is the one rule for which words reach the goat.

// Foods whose pictures are clear and distinct (no two bananas; water's picture is a river, milk's is cheese).
export const FOODS = ['buredi_bread', 'ogede_banana', 'osan_orange', 'ibepe_papaya', 'guafa_guava', 'iresi_rice', 'isu_yam',
  'akara_oyinbo_cake', 'eyin_egg', 'alubosa_onion', 'ata_pepper', 'ewuro_bitterleaf'];
// Foods the goat never asks for: their pictures show something else, or every food is one.
const NOT_ON_A_PLATE = new Set(['omi_water', 'wara_milk', 'ounje_food']);
// Never on the table together (look alike): when a path word is one of a pair, the other stays off.
export const APART = [['ogede_banana', 'ogede_agbagba_plantain'], ['oka_grain', 'oka_baba_sorghum']];

export const usable = (w) => !!(w && w.image && w.audio);

export const fit = {
  game: 'hungry',
  job: 'practice',
  voices: 'any',
  minFocus: 1,
  roundSize: 4,
  curated: FOODS,
  canUse(w) {
    if (!usable(w)) return false;
    if (FOODS.includes(w.id)) return true;
    // other foods from the kit: a food the goat can eat, with a picture the judge had no doubts about
    return w.category === 'food' && !w.imageCheck && !NOT_ON_A_PLATE.has(w.id);
  },
};
// The game's own curriculum (plan/spec/words-and-curriculum.md, 4.3). Data only: the game does not play by it yet; the planner and
// why() (engine/fits.js) read it. words: new on this rung; waits: what is missing before it can be played.
export const ladder = [
  { rung: 1, en: 'Two foods that look nothing alike', words: ['ogede_banana', 'iresi_rice', 'buredi_bread', 'isu_yam'], teaches: [] },
  { rung: 2, en: 'Three plates', words: ['osan_orange', 'ibepe_papaya', 'iyan_pounded_yam', 'ewa_beans'], teaches: [] },
  { rung: 3, en: 'Four plates', words: ['alubosa_onion', 'amala_amala', 'kasu_cashew', 'ewuro_bitterleaf'], teaches: [] },
  { rung: 4, en: 'Two foods in one breath', words: [], teaches: [] }, // any pair from rungs 1 to 3
  { rung: 5, en: 'The second word decides', words: ['ogede_banana', 'ogede_agbagba_plantain', 'oka_grain', 'oka_baba_sorghum'], teaches: [], waits: { for: 'picture', what: 'a clear picture for each, and an exception to APART' } },
  { rung: 6, en: 'How many', words: ['osan_orange', 'isu_yam'], teaches: ['set:one-to-five'], waits: { for: 'recording', what: 'two to five, and whole phrases', lines: ['S1-054', 'S1-055', 'S1-056', 'S1-057'] } },
];

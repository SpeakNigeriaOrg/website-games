// What this class can say, by id. No Yorùbá is written here: text and sound both come from the kit (content.json, examples.json), and the sentences are the
// ones The Playroom says itself (space-play/table.js).

/** The six animals a child can be. word: the kit word whose picture and recording they use. */
export const ANIMALS = {
  rabbit: { word: 'ehoro_rabbit', en: 'Rabbit', colour: '#7b3fb5' },
  lion: { word: 'kiniun_lion', en: 'Lion', colour: '#c62f21' },
  elephant: { word: 'erin_elephant', en: 'Elephant', colour: '#1f62b5' },
  tortoise: { word: 'ijapa_tortoise', en: 'Tortoise', colour: '#2c8a3c' },
  cow: { word: 'maluu_cow', en: 'Cow', colour: '#d96a0b' },
  duck: { word: 'pepeye_duck', en: 'Duck', colour: '#e0b000' },
};

/** What each thing in The Playroom is called. A thing that is not here has no word in the kit: touched in "Everybody" it lights up and stays silent. */
export const NAMES = {
  door: 'ilekun_door', win: 'ferese_window', lamp: 'ina_fire', clock: 'aago_clock', bed: 'ibusun_bed', pillow: 'irori_pillow', shoes: 'bata_shoe', chair: 'aga_chair', table: 'tabili_table',
  cup: 'ife_cup', key: 'kokoro_key', plate: 'awo_plate', pot: 'ikoko_pot', toys: 'isere_toy', ball: 'boolu_ball', dog: 'aja_dog', cloth: 'aso_cloth', shirt: 'aso_cloth', hat: 'fila_hat',
  child: 'omo_child', dad: 'baba_father', friend: 'aburo_younger_sibling', elder: 'egbon_older_sibling', kitten: 'omo_ologbo_kitten', puddle: 'omi_water',
};

/** "Today": what the class is about, and for each the sentence The Playroom says when it is first touched (a key of space-play/table.js).
 * They stand apart in the room, so that their labels do not cover each other on a phone. */
export const TODAY = [
  { thing: 'dog', en: 'dog', line: 'dog_sleep' },
  { thing: 'ball', en: 'ball', line: 'ball_kick' },
  { thing: 'chair', en: 'chair', line: 'chair_sit' },
  { thing: 'cup', en: 'cup', line: 'cup_plate' },
  { thing: 'clock', en: 'clock', line: 'clock_on' },
  { thing: 'cloth', en: 'cloth', line: 'cloth_dirty' },
];
/** "Can the children hear this?" */
export const TRY = 'aja_dog';

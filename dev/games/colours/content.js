// What the colour shop teaches, in one place. No DOM: clips.mjs (Node) reads it to write the recording list.
// Every Yorùbá string typed in this file is listed in plan/prototypes/colours.md under "For a speaker to check".
// Nouns are never typed here: the game reads their spelling from the content kit by id.

/** The tones of a written word, one per syllable, read off its marks: acute is high, grave is low, none is mid (a
 * marked n or m is a syllable of its own). This draws a word's tune and plays it on the drum where no recording exists. */
export function tonesOf(text) {
  const s = text.normalize('NFD').toLowerCase(), out = [];
  for (let i = 0; i < s.length; i++) {
    let marks = ''; for (let j = i + 1; j < s.length && /[\u0300-\u036f]/.test(s[j]); j++) marks += s[j];
    const tone = marks.includes('\u0301') ? 'high' : marks.includes('\u0300') ? 'low' : 'mid';
    if ('aeiou'.includes(s[i]) || ('nm'.includes(s[i]) && tone !== 'mid')) out.push(tone);
  }
  return out;
}

/** The three basic colour words. */
export const FAMILIES = {
  pupa: { id: 'pupa', word: 'pupa', focal: '#d7281f', clip: 'w-pupa', en: 'red, and the warm colours: orange, yellow, brown' },
  dudu: { id: 'dudu', word: 'dúdú', focal: '#1c1a1d', clip: 'w-dudu', en: 'black, and the dark colours: deep blue, deep green' },
  funfun: { id: 'funfun', word: 'funfun', focal: '#fbfaf5', clip: 'w-funfun', en: 'white, and the pale colours: cream, pale grey' },
};
export const FAMILY_ORDER = ['pupa', 'dudu', 'funfun'];

/** The colours of the things that arrive in act 1. `focal` are the three a child from an English-speaking home would
 * already guess; the rest are the discovery. `basis` is where the placing comes from (see the decision sheet). */
export const SHADES = [
  { id: 'red', fam: 'pupa', hex: '#d7281f', focal: true, en: 'red', basis: 'every source' },
  { id: 'black', fam: 'dudu', hex: '#1c1a1d', focal: true, en: 'black', basis: 'every source' },
  { id: 'white', fam: 'funfun', hex: '#fbfaf5', focal: true, en: 'white', basis: 'every source' },
  { id: 'orange', fam: 'pupa', hex: '#f07f13', en: 'orange', basis: 'groundwork (linguistics-grammar 4.18): pupa runs from red through yellow' },
  { id: 'navy', fam: 'dudu', hex: '#1b2a6b', en: 'deep blue', basis: 'Wiktionary dúdú: "black; dark; deep green; deep blue"' },
  { id: 'cream', fam: 'funfun', hex: '#f3e9cf', en: 'cream', basis: 'groundwork: funfun is "white and all pale"; no source names cream' },
  { id: 'yellow', fam: 'pupa', hex: '#f6c915', en: 'yellow', basis: 'groundwork (linguistics-grammar 4.18); a ripe banana is pupa' },
  { id: 'green', fam: 'dudu', hex: '#175c38', en: 'deep green', basis: 'Wiktionary dúdú, with the example "ọ̀gẹ̀dẹ̀ dúdú", green banana' },
  { id: 'brown', fam: 'pupa', hex: '#8a4a22', en: 'brown', basis: 'Yorùbá Yé Mi ch. 4: brown is described as pupa' },
  { id: 'ash', fam: 'funfun', hex: '#d9d9d6', en: 'pale grey', basis: 'Yorùbá Yé Mi ch. 4: grey is "funfun bí eérú", white like ash' },
  { id: 'denim', fam: 'dudu', hex: '#2f55a4', en: 'blue (jeans)', basis: 'Yorùbá Yé Mi ch. 4: blue jeans are described as dúdú' },
];

/** Kit nouns that can be drawn here and tinted. `art` names the drawing in art.js. */
export const THINGS = [
  { id: 'aso_cloth', art: 'top' },
  { id: 'fila_hat', art: 'cap' },
  { id: 'bata_shoe', art: 'shoe' },
  { id: 'sokoto_pants', art: 'trousers' },
  { id: 'boolu_ball', art: 'ball' },
  { id: 'moto_automobile', art: 'car' },
];
/** Short ids for clip names: ph-aso-pupa is "aṣọ pupa" said as one phrase. */
export const SHORT = { aso_cloth: 'aso', fila_hat: 'fila', bata_shoe: 'bata', sokoto_pants: 'sokoto', boolu_ball: 'boolu', moto_automobile: 'moto' };

/** The noun for "colour": the block every described colour is built on. */
export const AWO = { word: 'àwọ̀', clip: 'w-awo', en: 'colour' };

/** Colours named after a thing: àwọ̀ + the thing. Each name is in Wiktionary's colour list; the ones for green and grey are also in a university lesson, the one for indigo is not (see the decision sheet). `kit` is the
 * thing's kit entry where it has one (its recording plays today); `part` is the thing's own word where the kit has
 * none (clip needed). */
export const DERIVED = [
  { id: 'ewe', kit: 'ewe_leaf', part: 'ewé', art: 'leaf', hex: '#2f9a45', en: 'green: "leaf colour"', clip: 'ph-awo-ewe' },
  { id: 'eeru', kit: null, part: 'eérú', art: 'ashes', hex: '#9b9b99', en: 'grey: "ash colour"', clip: 'ph-awo-eeru', partClip: 'w-eeru' },
  { id: 'aro', kit: null, part: 'aró', art: 'indigo', hex: '#27307f', en: 'indigo, deep blue: "indigo-dye colour"', clip: 'ph-awo-aro', partClip: 'w-aro' },
];

/** The one recording in the database that already says colour words: an example sentence for "zebra". Played as the
 * round's last word when dev/games/content/examples.json lists it. Text and gloss are read from that file. */
export const ZEBRA = { example: '55280e75-09ec-4aea-b979-73e4a166c678', kit: 'ketekete_abila_zebra' };

/** ?clips=test on the dev server only: stand-in kit recordings so the audio path can be exercised before the real
 * clips exist. They are other words. The page says so in a banner for as long as the flag is on. */
export const TEST_STANDINS = { 'w-pupa': 'ata_pepper', 'w-dudu': 'irun_hair', 'w-funfun': 'wara_milk', 'w-awo': 'aworan_picture', 'w-eeru': 'ina_fire', 'w-aro': 'omi_water', 'ph-aso-pupa': 'aso_cloth' };

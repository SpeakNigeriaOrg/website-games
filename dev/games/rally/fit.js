// Gate Rally on the learning path: which words it can use. Pure module (the path page imports it too).
// The path plays the syllables lap by default (hear which gate's syllable is in the word): a one-word, 2- or
// 3-syllable take with clean syllable clips. `modes` lists every mode for the path builder; the path opens one
// with ?mode=syllables|pictures|sequence.
export const BAD = /clip|no_speech|repair_rejected|more_than_one_utterance/;
export const CONCRETE = new Set(['animal', 'food', 'object', 'body', 'placeNature', 'people']);

/** A single word of min-max syllables, clean take, clean syllable clips. */
const cleanWord = (w, min, max) => !!w && w.syllables.length >= min && w.syllables.length <= max && !/\s/.test(w.display.trim())
  && !w.flags.some((f) => BAD.test(f)) && w.syllables.every((s) => s.audio && !s.flags.some((f) => BAD.test(f)));
/** Syllables mode: a single word of 2-3 syllables, clean take, clean syllable clips. */
export const syllableWord = (w) => cleanWord(w, 2, 3);
/** Sequence mode (build the word gate by gate, its syllables in order): the same rule, 2-4 syllables (the level
 * sets the most: 2, 3, 4). */
export const sequenceWord = (w) => cleanWord(w, 2, 4);
/** Pictures mode: a clear (not doubted) picture of something concrete. */
import { VERBS } from '../verbs.js';
// Pictures mode: concrete things, and the vetted verbs (an action picture on a gate works as well).
export const pictureWord = (w) => !!w && !!w.image && !w.imageCheck && (CONCRETE.has(w.category) || VERBS.includes(w.id)) && !w.flags.some((f) => BAD.test(f));

/** Pictures that must not hang side by side: each could fairly be taken for the other's word, because one is a thing and the
 * other the act done with it (food, eating), or because both show the same thing (a hand, a load on a head). The two
 * gates always carry words of different categories, so the kit's near-synonyms within one category never meet here. */
const LOOK_ALIKE = [
  ['ika_owo_finger', 'owo_hand', 'atelewo_palm', 'kan_touch', 'patewo_clap'],
  ['ounje_food', 'jeun_eat', 'dana_cook', 'ogi_pap_raw', 'iresi_rice', 'ewa_beans', 'ikoko_pot', 'awo_plate', 'abo_plate', 'sibi_spoon', 'enu_mouth'],
  ['dana_cook', 'ile_idana_kitchen', 'ina_fire'], ['omi_water', 'mu_to_drink', 'peja_to_fish', 'luwe_swim', 'we_to_bathe'],
  ['ibusun_bed', 'sun_to_sleep', 'yara_room'], ['aga_chair', 'jokoo_sit', 'yara_igbalejo_living_room'],
  ['baluwe_bathroom', 'we_to_bathe', 'ose_soap', 'inura_towel'], ['ose_soap', 'goomu_gum', 'nu_clean'],
  ['oja_market', 'ra_buy', 'soro_talk', 'owo_money', 'aso_cloth'], ['ra_buy', 'owo_money'], ['ina_fire', 'pana_extinguish_fire', 'ikoko_pot'],
  ['oyiya_comb', 'ya_comb', 'irun_hair'], ['bata_shoe', 'di_bind', 'ese_leg'], ['aja_dog', 'gbo_to_bark', 'igbe_feces', 'irun_hair'],
  ['ile_land', 'igbe_feces', 'owo_hand', 'atelewo_palm'], ['ewe_leaf', 'ewuro_bitterleaf'], ['igbo_forest', 'lo_go'],
  ['ru_carry', 'akeru_carries_loads'], ['mama_mother', 'omo_mi_my_baby', 'ra_crawl'], ['oju_eye', 'sun_to_cry', 'wo_to_look'],
  ['ese_leg', 'itan_thigh', 'orunkun_knee', 'rin_to_walk', 'sare_run'], ['osan_orange', 'mu_take', 'ounje_food'],
  ['isere_toy', 'boolu_ball'], ['eyin_tooth', 'ifoyin_toothbrush'], ['ofuurufu_sky', 'irawo_star', 'osupa_moon'],
  ['enu_mouth', 'ete_lip', 'so_say', 'soro_talk', 'rerin-in_laugh'], ['ori_head', 'ro_think', 'fila_hat', 'irun_hair', 'eti_ear'],
  ['oka_baba_sorghum', 'oka_grain', 'ewe_leaf'],
];
export const lookAlike = (a, b) => LOOK_ALIKE.some((g) => g.includes(a) && g.includes(b));

export const fit = {
  game: 'rally',
  job: 'sound',
  voices: 'single', // the gates speak syllables cut from other words
  minFocus: 1,
  roundSize: 8,
  curated: [],
  canUse: syllableWord,
};

/** Every mode, for the path builder (rally/?path=..&mode=<mode>; no mode: syllables). canUse is pure. */
export const modes = [
  { mode: 'syllables', job: 'sound', canUse: syllableWord, roundSize: 8 },   // which gate's syllable is in the word
  { mode: 'pictures', job: 'practice', canUse: pictureWord, roundSize: 8 },  // steer through the word's picture
  { mode: 'sequence', job: 'sound', canUse: sequenceWord, roundSize: 4 },    // the word's syllables gate by gate, in order
];

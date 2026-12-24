// Word Bricks: the words of its own curriculum (plan/spec/words-and-curriculum.md, 4.5). Data only: app.js does not read this file
// and still plays the list in blocks.json. Pure module.
export const ladder = [
  { rung: 1, en: 'Two words you know, side by side', words: ['mu_omi_drink_water', 'ile_idana_kitchen', 'yara_igbalejo_living_room', 'ketekete_abila_zebra'], teaches: [] },
  { rung: 2, en: 'A small word changes everything', words: ['ma_sunkun_not_cry', 'ma_se_bee_stop_that', 'ma_fowo_kan_an_no_touch', 'o_doti_dirty', 'o_gbona_hot', 'o_ti_to_enough', 'fi_sile_leave_it', 'lale_yii_tonight'], teaches: ['family:dont', 'family:it-is'] },
  { rung: 3, en: 'The echo', words: ['nu_u_cleanit', 'wo_o_wear_it', 'dii_mu_hold', 'dimu_hold'], teaches: ['family:echo', 'family:hold'] },
  { rung: 4, en: 'A sound falls out', words: ['soro_talk', 'korin_sing', 'atelewo_palm', 'fowo_with_hand', 'fowokan_touch', 'dimora_hug'], teaches: ['family:hand'] },
  { rung: 5, en: 'Doing becomes thing', words: ['idana_cooking', 'ife_love', 'erin_smile', 'ina_spending_money'], teaches: ['family:maker'] },
  { rung: 6, en: 'Three facts in one name', words: ['aburo_baba_okunrin_younger_paternal_uncle', 'egbon_baba_okunrin_older_paternal_uncle'], teaches: ['family:aunts-and-uncles'] },
  { rung: 7, en: 'Riddles, ages 6 and up', words: ['ebi_n_pa_e_you_hungry', 'irori_pillow', 'amotekun_cheetah', 'yara_hurry', 'pade_shut', 'nisinyii_now'], teaches: [] },
];
const ids = new Set(ladder.flatMap((r) => r.words));
// steered: false. The game picks its own words and ignores ?focus=, so the planner cannot send a child there for one word.
export const fit = { game: 'blocks', job: 'apply', voices: 'any', turn: 'made', steered: false, minFocus: 1, roundSize: 6, curated: [...ids], canUse: (w) => !!w && !!w.audio && ids.has(w.id) };

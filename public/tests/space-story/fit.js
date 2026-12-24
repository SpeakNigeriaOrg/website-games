// What this stage can carry, for the learner model and the planner. Pure module: Node imports it too.
// It asks about these words (two in the telling, five in the shuffled part of the retelling) and shows the others. It never drills, so it is no place to send a child to practise a word.
export const ASKED = ['ilekun_door', 'ibusun_bed', 'gbo_to_bark', 'baba_father', 'sun_to_sleep'];
export const SHOWN = ['kekere_small', 'ma_se_bee_stop_that', 'ile_home', 'si_open', 'bata_shoe', 'wa_come', 'aja_dog', 'e_you_underdot_high', 'wo_o_wear_it'];
export const APART = [];
export const fit = { game: 'space-story', job: 'explore', voices: 'any', minFocus: 1, maxFocus: 2, roundSize: 13, curated: [...ASKED, ...SHOWN], canUse: (w) => !!w && (ASKED.includes(w.id) || SHOWN.includes(w.id)) };
export const why = () => 'the story has its own thirteen sentences';

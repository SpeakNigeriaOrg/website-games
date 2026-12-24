// What the story can carry, for the learner model and the planner. Pure module: Node imports it too.
// It asks about two words and shows the others; it never drills, so it is no place to send a child to practise a word.
export const ASKED = ['aso_cloth', 'ebi_hunger'];
export const SHOWN = ['omo_child', 'agba_adult', 'ya_ready', 'subu_to_fall', 'ma_sunkun_not_cry', 'dide_stand', 'dimo_hug', 'doti_dirty', 'luwe_swim', 'kun_growl', 'ebi_n_pa_e_you_hungry', 'gbona_hot', 'ti_have', 'sun_to_sleep', 'aja_dog'];
export const APART = [];
export const fit = { game: 'story', job: 'explore', voices: 'any', minFocus: 1, maxFocus: 2, roundSize: 15, curated: [...ASKED, ...SHOWN], canUse: (w) => !!w && (ASKED.includes(w.id) || SHOWN.includes(w.id)) };
export const why = () => 'the story has its own fifteen sentences';
/** The same for The Little Dog (?s=dog). */
export const DOG = { asked: ['ilekun_door', 'ibusun_bed'], shown: ['kekere_small', 'gbo_to_bark', 'ma_se_bee_stop_that', 'ile_home', 'si_open', 'bata_shoe', 'wa_come', 'ibusun_bed', 'aja_dog', 'e_you_underdot_high', 'wo_o_wear_it', 'sun_to_sleep'] };

// Gángan, the talking drum: which words it can use. Pure module (the path page and builder import it too).
// The child copies the word's tune, so the tune must be plain to hear: the tone model heard the written tones, and the
// measured pitch agrees with them (melodies.json `clear`, applied in app.js, which has that file).
const BAD = /clip|no_speech|repair_rejected|more_than_one_utterance/;
const sure = (w) => { const l = w.tone?.learner; return !!l && l.matchesWritten === true && l.highLowSwaps === 0 && w.tone.perSyllable.every((s) => s.pWritten >= 0.9); };
export const MAX_SYL = [2, 3, 4]; // most syllables, by level
export const fit = {
  game: 'gangan', job: 'sound', voices: 'single', minFocus: 1, roundSize: 6, curated: [],
  canUse: (w) => !!w && !!w.audio && !!w.image && !w.imageCheck && w.alignStatus === 'ok' && w.syllables.length <= 4 && !w.flags.some((f) => BAD.test(f)) && sure(w),
};
// The game's own curriculum (plan/spec/words-and-curriculum.md, 4.2). Data only: the game does not play by it yet; the planner and
// why() (engine/fits.js) read it. words: new on this rung; teaches: curriculum nodes.
export const ladder = [
  { rung: 1, en: 'High or low, one beat', words: ['gbo_to_bark', 'mu_take', 'gba_sweep', 'sun_to_sleep', 'we_to_bathe', 'rin_to_walk', 'ra_buy', 'wo_to_look', 'nu_clean', 'kan_touch', 'gba_to_take'], teaches: ['sound:high-low'] },
  { rung: 2, en: 'The middle', words: ['mu_to_drink', 'pa_kill', 'so_say'], teaches: ['sound:mid', 'sound:mu-pair', 'sound:gba-pair'] },
  { rung: 3, en: 'Two beats, level', words: ['ebi_hunger', 'irun_hair', 'erin_elephant', 'peja_to_fish', 'wara_milk', 'luwe_swim', 'fila_hat'], teaches: ['sound:flat-two'] },
  { rung: 4, en: 'Two beats, moving', words: ['aja_dog', 'ere_game', 'aye_world', 'sunkun_weep', 'keke_bicycle', 'yara_room', 'gege_pencil', 'egbon_older_sibling', 'ile_land', 'oka_grain', 'ekun_leopard'], teaches: ['sound:rise-from-mid', 'sound:rise-from-low', 'sound:fall-to-low'] },
  { rung: 5, en: 'Three beats', words: ['sokoto_pants', 'oyiya_comb', 'idana_cooking', 'ferese_window', 'jokoo_sit', 'kekere_small'], teaches: ['sound:three-low', 'sound:three-moving'] },
  { rung: 6, en: 'The tune of a phrase', words: ['mu_omi_drink_water', 'ma_sunkun_not_cry', 'dii_mu_hold', 'wo_o_wear_it', 'oka_baba_sorghum'], teaches: [] },
];

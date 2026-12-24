// Word Magic: whole sentences, who + ń + does what. Pure module (the path page and builder import it too).
// Eyes and mouths are fractions of each sprite (art/combo/<key>.png), read off a grid laid over it.
export const WHO = [
  { id: 'aja_dog', key: 'dog', faces: 1, size: 0.95, eyes: [[0.57, 0.257, 0.05], [0.802, 0.221, 0.05]], lid: '#f3c78b', line: '#4a1f0e', mouth: [0.72, 0.36] },
  { id: 'adiye_chicken', key: 'chicken', faces: 1, size: 0.86, eyes: [[0.735, 0.216, 0.052]], lid: '#ffffff', line: '#1c1d44', mouth: [0.86, 0.265] },
  { id: 'maluu_cow', key: 'cow', faces: 1, size: 1.16, eyes: [[0.565, 0.268, 0.05], [0.812, 0.26, 0.045]], lid: '#1f1a1c', line: '#ffffff', mouth: [0.72, 0.47] },
  { id: 'ehoro_rabbit', key: 'rabbit', faces: -1, size: 1, eyes: [[0.105, 0.44, 0.04], [0.395, 0.461, 0.058]], lid: '#cdcccd', line: '#1b2140', mouth: [0.215, 0.55] },
];
// In teaching order: each new action looks nothing like the ones before it.
export const DOES = [
  { id: 'sun_to_sleep', key: 'sleep' }, { id: 'sare_run', key: 'run' }, { id: 'mu_omi_drink_water', key: 'drink' }, { id: 'sunkun_weep', key: 'cry' },
  { id: 'jeun_eat', key: 'eat' }, { id: 'luwe_swim', key: 'swim' }, { id: 'rerin-in_laugh', key: 'laugh' }, { id: 'rin_to_walk', key: 'walk' },
  // recorded, but with no picture yet: `act` has the bubble's little goat show the action instead
  { id: 'jo_dance', key: 'dance', act: 'dance' }, { id: 'fo_jump', key: 'jump', act: 'jump' }, { id: 'subu_to_fall', key: 'fall', act: 'fall' }, { id: 'korin_sing', key: 'sing', act: 'sing' },
];
// What a tap on a busy animal says: the kit's own commands.
export const TELL = { cry: 'ma_sunkun_not_cry', sleep: 'dide_nle_get_up', run: 'duro_stop', fall: 'dide_nle_get_up' };
export const IS = 'n_is';
export const FRAME = 'frame:subject_n_verb'; // the curriculum node the child's sentences are reported to
const ids = new Set([...WHO, ...DOES].map((x) => x.id));
export const fit = { game: 'magic', job: 'apply', voices: 'any', minFocus: 1, roundSize: 6, curated: [...ids], canUse: (w) => !!w && !!w.audio && ids.has(w.id) };
// The game's own curriculum (plan/spec/words-and-curriculum.md, 4.1). Data only: the game does not play by it yet; the planner and
// why() (engine/fits.js) read it. words: new on this rung; teaches: curriculum nodes; waits: what is missing before it can be played.
export const ladder = [
  { rung: 1, en: 'Who acts', who: ['aja_dog'], words: ['aja_dog', 'sun_to_sleep', 'sare_run', 'mu_omi_drink_water', 'sunkun_weep'], teaches: ['frame:subject_n_verb'] },
  { rung: 2, en: 'Choose the who', who: WHO.map((w) => w.id), words: ['adiye_chicken', 'maluu_cow', 'ehoro_rabbit'], teaches: ['frame:subject_n_verb'] },
  { rung: 3, en: 'More to do', words: ['jeun_eat', 'luwe_swim', 'rerin-in_laugh', 'rin_to_walk'], teaches: ['frame:subject_n_verb'] },
  { rung: 4, en: 'Actions with no picture, acted out', words: ['jo_dance', 'fo_jump', 'subu_to_fall', 'korin_sing'], teaches: ['frame:subject_n_verb'] },
  { rung: 5, en: 'Stop them', words: ['sunkun_weep', 'sun_to_sleep', 'sare_run', 'jeun_eat'], teaches: ['frame:ma_verb'], waits: { for: 'game', what: 'the animal does not stop yet (Sticker Studio has the frame)' } },
  { rung: 6, en: 'It has happened', words: ['sun_to_sleep', 'jeun_eat', 'subu_to_fall'], teaches: ['frame:mo_ti'], waits: { for: 'picture', what: 'three "finished" pictures' } },
  { rung: 7, en: 'It is not happening', words: ['sun_to_sleep', 'jeun_eat'], teaches: ['frame:ko_verb'], waits: { for: 'recording', what: 'whole sentences', lines: ['S1-132', 'S1-133'] } },
];

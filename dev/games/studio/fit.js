// Sticker Studio: who + ń + does what, for every pictured subject and every recorded action in one voice.
// Pure module (no page): the path builder, the learner model and the play scripts can import it.
//
// WHO: every animate noun in the kit that has a picture, is in the kit's main voice, and whose cut points are aligned
// (alignStatus 'ok'), so engine/sentence.js can trim it to its speech. m = the mouth, e = between the eyes, d = half the
// distance between the eyes, as fractions of the kit picture (content/img/<id>.webp), read off a grid laid over it.
// z (optional) = the square of the picture the sticker shows (x, y, side), where the figure is small or shares its picture
// with somebody else. That one line is all a new subject needs: no picture is made per sentence.
export const WHO = [
  { id: 'aja_dog', m: [0.45, 0.48], e: [0.45, 0.28], d: 0.12 },
  { id: 'mama_mother', m: [0.33, 0.29], e: [0.31, 0.23], d: 0.03 },
  { id: 'omo_child', m: [0.5, 0.49], e: [0.5, 0.44], d: 0.04, z: [0.18, 0.3, 0.64] },
  { id: 'erin_elephant', m: [0.26, 0.47], e: [0.33, 0.36], d: 0.02 },
  { id: 'baba_father', m: [0.5, 0.52], e: [0.5, 0.46], d: 0.05 },
  { id: 'ehoro_rabbit', m: [0.76, 0.47], e: [0.72, 0.42], d: 0.03 },
  { id: 'ijapa_tortoise', m: [0.33, 0.38], e: [0.36, 0.33], d: 0.02 },
  { id: 'egbon_older_sibling', m: [0.67, 0.2], e: [0.66, 0.16], d: 0.02, z: [0.42, 0, 0.56] },
  { id: 'elede_pig', m: [0.83, 0.5], e: [0.77, 0.39], d: 0.02 },
  { id: 'okere_squirrel', m: [0.44, 0.47], e: [0.445, 0.4], d: 0.07 },
  { id: 'omo_mi_my_baby', m: [0.37, 0.58], e: [0.36, 0.52], d: 0.05 },
  { id: 'ketekete_donkey', m: [0.34, 0.5], e: [0.345, 0.41], d: 0.06 },
  { id: 'ekun_leopard', m: [0.3, 0.3], e: [0.3, 0.22], d: 0.05 },
  { id: 'agba_adult', m: [0.56, 0.7], e: [0.545, 0.52], d: 0.145 },
  { id: 'odo_agutan_lamb', m: [0.27, 0.5], e: [0.27, 0.42], d: 0.05 },
  { id: 'tolotolo_turkey', m: [0.19, 0.74], e: [0.21, 0.68], d: 0.02 },
  { id: 'akeru_carries_loads', m: [0.5, 0.33], e: [0.49, 0.29], d: 0.03 },
  { id: 'ketekete_abila_zebra', m: [0.78, 0.67], e: [0.74, 0.55], d: 0.02 },
  { id: 'amotekun_cheetah', m: [0.28, 0.28], e: [0.28, 0.2], d: 0.05 },
  { id: 'alejo_guest', m: [0.67, 0.48], e: [0.67, 0.45], d: 0.015, z: [0.5, 0.38, 0.5] },
];
// DOES: verbs that stand after ń with no object, in the same voice. key = the animation in actor.js.
// The first fifteen have aligned cut points. The last four (aligned: false) have no slow take to align against; the engine
// plays their whole trimmed clip, exactly as Word Magic already does for the same four.
// In teaching order: each new action looks nothing like the ones before it.
export const DOES = [
  { id: 'sun_to_sleep', key: 'sleep' }, { id: 'jeun_eat', key: 'eat' }, { id: 'jo_dance', key: 'dance', aligned: false },
  { id: 'sunkun_weep', key: 'cry' }, { id: 'sere_play', key: 'play' }, { id: 'fo_jump', key: 'jump', aligned: false },
  { id: 'mu_omi_drink_water', key: 'drink' }, { id: 'rerin-in_laugh', key: 'laugh' }, { id: 'luwe_swim', key: 'swim' },
  { id: 'korin_sing', key: 'sing', aligned: false }, { id: 'jokoo_sit', key: 'sit' }, { id: 'dana_cook', key: 'cook' },
  { id: 'rin_to_walk', key: 'walk' }, { id: 'subu_to_fall', key: 'fall', aligned: false }, { id: 'soro_talk', key: 'talk' },
  { id: 'we_to_bathe', key: 'bathe' }, { id: 'peja_to_fish', key: 'fish' }, { id: 'keru_carry_load', key: 'carry' }, { id: 'dide_stand', key: 'stand' },
];
export const IS = 'n_is';
export const FRAME = 'frame:subject_n_verb'; // the learner-model id this game reports the frame under
// A second frame, in MAKE only: a touch on somebody busy says "má" + the action, and they stop. plan/prototypes/stitch-bench.md
// measured "Má V" and found no defect ("stitch as is"); nobody has listened to it. keys: the actions that bench counted as things
// one can tell a child not to do (tools/stitchbench/frames.py, CHILD_VERBS). ?noma switches it off.
export const STOP = { id: 'ma_not', frame: 'frame:ma_verb', keys: ['sleep', 'eat', 'play', 'walk', 'stand', 'sit', 'jump', 'fall', 'swim', 'bathe', 'sing', 'cry', 'talk', 'laugh', 'dance'] };
/** Actions whose animations could be mistaken for each other. Never in the same session, so a wrong answer in the
 * UNDERSTAND turn is about the words and not about the drawing. */
export const ALIKE = [['sit', 'stand'], ['walk', 'carry'], ['swim', 'bathe'], ['talk', 'sing'], ['sleep', 'fall']];
export const alike = (a, b) => ALIKE.some((p) => p.includes(a) && p.includes(b));
/** Subjects whose pictures could be mistaken for each other (two spotted cats; two women holding a baby; two men;
 * a child twice). Never in the same session either, for the same reason. Judged by eye by the reviewer, not tested on anyone. */
export const ALIKE_WHO = [['ekun_leopard', 'amotekun_cheetah'], ['mama_mother', 'omo_mi_my_baby'], ['omo_child', 'omo_mi_my_baby'], ['omo_child', 'egbon_older_sibling'], ['baba_father', 'agba_adult']];
export const alikeWho = (a, b) => ALIKE_WHO.some((p) => p.includes(a) && p.includes(b));
const ids = new Set([...WHO, ...DOES].map((x) => x.id)); // ń and má are particles: a game teaches them, the path does not offer them
export const fit = { game: 'studio', job: 'apply', voices: 'single', minFocus: 1, roundSize: 10, curated: [...ids], canUse: (w) => !!w && !!w.audio && ids.has(w.id) };

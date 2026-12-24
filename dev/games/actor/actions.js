// What the character can do: every action is a handful of keyed poses for engine/rig.js (see the channel list there),
// sometimes with a small function on top for the quick part (a sob, a chew, a rub). `word` is the kit recording that
// names it; null means nobody has recorded it yet and the pages say so instead of pretending.
// `foil` is the action most likely to be mistaken for it: the silent test shows the two side by side.
import { cycle } from '../engine/rig.js';
const PI = Math.PI, sin = Math.sin, abs = Math.abs, SIDE = { pw: 1.15, px: -0.28 };
const KNEEL = { py: -0.43, lk: 1.62, rk: 1.62, lf: 0.9, rf: 0.9 }, PRONE = { pp: PI / 2, py: -0.78, lf: 1.25, rf: 1.25 }, FOURS = { pp: 1.05, py: -0.46, lh: 1.05, rh: 1.05, lk: 1.75, rk: 1.75, lf: 0.9, rf: 0.9, lx: 0.2, rx: -0.2, ly: 0.3, ry: 0.3, lz: 0.39, rz: 0.39 };
const SEAT = { py: -0.34, pz: -0.03, lh: 1.5, rh: 1.5, lk: 1.5, rk: 1.5, lx: 0.11, rx: -0.11, ly: 0.02, ry: 0.02, lz: 0.2, rz: 0.2, smile: 0.7 };
const CROUCH = { py: -0.27, lh: 0.9, rh: 0.9, lk: 1.6, rk: 1.6, tp: 0.45, hp: -0.25, lx: 0.27, rx: -0.27, ly: 0.02, ry: 0.02, lz: -0.24, rz: -0.24 }, UP = { lx: 0.2, rx: -0.2, ly: 0.74, ry: 0.74, lz: 0.05, rz: 0.05, mouth: 0.8, smile: 1 };
const EYES = { lx: 0.085, rx: -0.085, ly: 0.55, ry: 0.55, lz: 0.3, rz: 0.3, le: 0.3, re: 0.3, hp: 0.3, tp: 0.2 }, WAIL = { hp: -0.22, tp: -0.05, mouth: 1, lx: 0.26, rx: -0.26, ly: 0.08, ry: 0.08, lz: 0.1, rz: 0.1 };
const BOWL = { rx: 0.05, ry: 0.18, rz: 0.27 }, BITE = { rx: -0.01, ry: 0.49, rz: 0.27, hp: 0.02 }, SIP = { rx: -0.02, ry: 0.52, rz: 0.2, rt: -1.1, hp: -0.5, tp: -0.08 }, CUP = { rx: -0.12, ry: 0.17, rz: 0.25 };

export const ACTIONS = {
  idle: { d: 3.2, k: [[0, {}], [1.6, { tr: 0.025, hw: 0.1, hr: 0.03 }]] },
  walk: cycle(1.0, { lh: 0.5, lk: 0.08, rh: -0.38, rk: 0.3, lz: -0.12, rz: 0.17, tw: 0.1, py: -0.025, lf: -0.25, rf: 0.3 }, { lh: 0.12, lk: 0.1, rh: 0.25, rk: 0.95, lz: 0, rz: 0.05 }, { travel: 0.9 }),
  run: cycle(0.5, { lh: 1.15, lk: 1.25, rh: -0.55, rk: 0.45, lx: 0.22, ly: 0.05, lz: -0.2, rx: -0.18, ry: 0.27, rz: 0.24, py: -0.04, tw: 0.18 }, { lh: 0.6, lk: 0.5, rh: 0.1, rk: 1.5, lx: 0.23, ly: 0.12, lz: 0, rx: -0.22, ry: 0.13, rz: 0.06, py: 0.1 }, { base: { tp: 0.32, pp: 0.08, hp: -0.22, smile: 0.6, mouth: 0.3 }, travel: 3 }),
  jump: { d: 1.7, tall: true, k: [[0, {}], [0.38, CROUCH], [0.55, CROUCH], [0.75, { ...UP, py: 0.5, lf: 0.7, rf: 0.7, tp: -0.05 }, 'o'], [0.98, { ...UP, py: 0.74, lh: 0.55, rh: 0.55, lk: 1.05, rk: 1.05 }, 'o'], [1.22, { py: -0.2, lh: 0.7, rh: 0.7, lk: 1.25, rk: 1.25, tp: 0.3, lz: 0.16, rz: 0.16, smile: 1 }, 'i'], [1.45, { smile: 1 }], [1.7, {}]] },
  dance: cycle(1.3, { px: 0.07, pr: -0.1, tr: 0.16, pw: 0.25, tw: -0.2, py: -0.07, lh: 0.35, lk: 0.7, rh: 0.15, rk: 0.35, la: 0.15, lx: 0.34, ly: 0.64, lz: 0.1, rx: -0.3, ry: 0.18, rz: 0.22, hr: 0.12, le: 0.3 }, { lx: 0.3, ly: 0.45, lz: 0.16, rx: -0.3, ry: 0.3, rz: 0.2, lh: 0.1, rh: 0.1, lk: 0.2, rk: 0.2 }, { base: { smile: 1, mouth: 0.3 } }),
  wave: { d: 0.7, base: { smile: 1, mouth: 0.2, hr: 0.08, tr: 0.04, ry: 0.62, rz: 0.08, re: 0.3 }, k: [[0, { rx: -0.44 }], [0.35, { rx: -0.25 }]] },
  sit: { d: 5.2, prop: { G: 'stool' }, k: [[0, { pz: 0.26 }], [0.5, { pz: 0.26, hw: -0.5, tw: -0.2 }], [1.0, { py: -0.2, pz: 0.05, tp: 0.5, lh: 1.3, rh: 1.3, lk: 1.15, rk: 1.15, lz: 0.2, rz: 0.2 }], [1.4, SEAT], [4.2, SEAT], [4.7, { py: -0.15, pz: 0.12, tp: 0.5, lh: 1.1, rh: 1.1, lk: 1.0, rk: 1.0 }], [5.2, { pz: 0.26 }]], f: (t, V, I) => { if (t > 1.5 && t < 4.1) { V[I.lk] += 0.35 * sin(t * 5); V[I.rk] -= 0.35 * sin(t * 5); } } },
  kneel: { d: 5.4, base: { pw: 0.55 }, k: [[0, {}], [0.5, { hp: 0.15 }], [1.0, { py: -0.26, lh: 0.75, rh: 0.75, lk: 1.5, rk: 1.5, tp: 0.3, lf: 0.5, rf: 0.5 }], [1.5, { ...KNEEL, tp: 0.12, hp: 0.25, lx: 0.05, rx: -0.05, ly: 0.02, ry: 0.02, lz: 0.17, rz: 0.17 }], [2.6, { ...KNEEL, tp: 0.26, hp: 0.4, lx: 0.05, rx: -0.05, ly: 0.02, ry: 0.02, lz: 0.17, rz: 0.17 }], [3.9, { ...KNEEL, tp: 0.12, hp: 0.2, lx: 0.05, rx: -0.05, ly: 0.02, ry: 0.02, lz: 0.17, rz: 0.17 }], [4.6, { py: -0.24, lh: 0.75, rh: 0.75, lk: 1.4, rk: 1.4, tp: 0.3 }], [5.4, {}]] },
  prostrate: { d: 6.4, base: SIDE, k: [[0, {}], [0.6, { hp: 0.2, tp: 0.15 }], [1.4, { ...KNEEL, tp: 0.25, hp: 0.1 }], [2.2, FOURS], [3.0, { ...PRONE, lx: 0.3, rx: -0.3, ly: 0.36, ry: 0.36, lz: 0.1, rz: 0.1, hp: -0.25 }], [4.3, { ...PRONE, lx: 0.3, rx: -0.3, ly: 0.36, ry: 0.36, lz: 0.1, rz: 0.1, hp: -0.1 }], [5.0, FOURS], [5.7, { ...KNEEL, tp: 0.25 }], [6.4, {}]] },
  fall: { d: 4.4, base: SIDE, k: [[0, { lh: 0.5, rh: -0.36, rk: 0.3, lz: -0.12, rz: 0.16 }], [0.4, { lh: -0.36, lk: 0.3, rh: 0.5, lz: 0.16, rz: -0.12 }], [0.62, { tp: 0.6, pp: 0.5, lh: -0.7, lk: 1.0, rh: 0.5, lx: 0.32, rx: -0.32, ly: 0.56, ry: 0.5, lz: 0.3, rz: 0.34, mouth: 1, py: -0.1, hp: -0.4 }, 'i'], [0.9, { ...PRONE, lx: 0.3, rx: -0.34, ly: 0.66, ry: 0.6, lz: 0.1, rz: 0.1, hp: 0.1, blink: 1, smile: -1, la: 0.3, ra: 0.2, lk: 0.5 }, 'i'], [1.02, { ...PRONE, py: -0.74, lx: 0.3, rx: -0.34, ly: 0.66, ry: 0.6, lz: 0.1, rz: 0.1, blink: 1, smile: -1, la: 0.3, ra: 0.2, lk: 0.9 }, 'o'], [1.2, { ...PRONE, lx: 0.3, rx: -0.34, ly: 0.66, ry: 0.6, lz: 0.1, rz: 0.1, hp: 0.1, blink: 1, smile: -1, la: 0.3, ra: 0.2 }, 'i'], [2.3, { ...PRONE, lx: 0.3, rx: -0.34, ly: 0.6, ry: 0.6, lz: 0.1, rz: 0.1, hp: -0.6, smile: -1, la: 0.3, ra: 0.2, mouth: 0.4 }], [3.1, { ...FOURS, smile: -0.8 }], [3.8, { smile: -0.5, lh: 0.2 }], [4.4, { lh: 0.5, rh: -0.36, rk: 0.3 }]] },
  sleep: { d: 4, prop: { G: 'mat' }, base: { pr: PI / 2, px: 0.3, py: -0.67, lh: 0.95, rh: 0.6, lk: 1.35, rk: 1.0, rx: -0.2, ry: 0.5, rz: 0.12, lx: -0.04, ly: 0.4, lz: 0.24, blink: 1, smile: 0.4, hr: -0.25 }, k: [[0, {}], [2, { tp: 0.05, mouth: 0.25 }]], fx: 'z' },
  eat: { d: 1.9, prop: { L: 'bowl' }, base: { lx: 0.07, ly: 0.1, lz: 0.25, le: 0.2, hp: 0.12 }, k: [[0, BOWL], [0.18, { ...BOWL, ry: 0.14 }], [0.6, { ...BITE, mouth: 0.95 }], [0.82, { ...BITE, mouth: 0.1 }], [1.2, BOWL], [1.9, BOWL]], f: (t, V, I) => { if (t > 0.85 && t < 1.8) { V[I.mouth] = 0.4 * abs(sin(t * 11)); V[I.hp] += 0.03 * sin(t * 11); } } },
  drink: { d: 3.4, prop: { R: 'cup' }, k: [[0, CUP], [0.5, CUP], [1.0, { rx: -0.02, ry: 0.44, rz: 0.27, rt: -0.4, hp: -0.1 }], [1.3, SIP], [2.3, SIP], [2.75, { ...CUP, ry: 0.2, mouth: 0.8, smile: 1 }], [3.4, CUP]], f: (t, V, I) => { if (t > 1.3 && t < 2.3) V[I.hp] += 0.035 * sin(t * 12); } },
  cry: { d: 2.8, base: { tear: 1, smile: -1, blink: 1 }, k: [[0, EYES], [1.3, EYES], [1.65, WAIL], [2.3, WAIL], [2.8, EYES]], f: (t, V, I) => { const s = abs(sin(t * 7)); V[I.py] -= 0.014 * s; V[I.tp] += 0.05 * s; V[I.lx] += 0.012 * sin(t * 9); V[I.rx] += 0.012 * sin(t * 9); if (t < 1.3) V[I.mouth] = 0.35 * s; } },
  laugh: { d: 2.4, base: { smile: 1, mouth: 0.9, blink: 0.85, lx: 0.1, rx: -0.1, ly: 0.1, ry: 0.1, lz: 0.17, rz: 0.17, le: 0.5, re: 0.5 }, k: [[0, { tp: -0.24, hp: -0.36, pp: -0.05 }], [1.0, { tp: -0.24, hp: -0.36, pp: -0.05 }], [1.4, { tp: 0.45, hp: 0.2, py: -0.06, lh: 0.3, rh: 0.3, lk: 0.5, rk: 0.5 }], [1.95, { tp: 0.45, hp: 0.2, py: -0.06, lh: 0.3, rh: 0.3, lk: 0.5, rk: 0.5 }]], f: (t, V, I) => { const s = sin(t * 24); V[I.py] += 0.014 * s; V[I.tp] += 0.03 * s; V[I.ly] += 0.012 * s; V[I.ry] += 0.012 * s; } },
  sing: { d: 3.6, base: { smile: 0.5, rx: -0.02, ry: 0.24, rz: 0.17, lx: 0.42, ly: 0.3, lz: 0.14 }, k: [[0, { hr: 0.12, tr: 0.05, hp: -0.22, mouth: 0.9 }], [0.9, { hr: 0.05, mouth: 0.5, blink: 0.9 }], [1.8, { hr: -0.12, tr: -0.05, hp: -0.3, mouth: 1, lx: 0.4, ly: 0.52 }], [2.7, { hr: -0.04, mouth: 0.45, hp: -0.1 }]], f: (t, V, I) => { V[I.mouth] *= 0.85 + 0.15 * sin(t * 14); }, fx: 'note' },
  wash: { d: 2.8, prop: { G: 'basin' }, base: { tp: 0.5, hp: 0.3, pz: 0.06, lx: 0.045, rx: -0.045, ly: 0.1, ry: 0.1, lz: 0.29, rz: 0.29 }, k: [[0, {}], [1.7, {}], [1.95, { ly: 0.05, ry: 0.05 }], [2.15, { lx: 0.15, rx: -0.15, ly: 0.18, ry: 0.18 }], [2.6, { lx: 0.15, rx: -0.15, ly: 0.18, ry: 0.18 }]], f: (t, V, I) => { if (t < 1.8) { const a = t * 13; V[I.lx] += 0.03 * sin(a); V[I.lz] += 0.03 * Math.cos(a); V[I.rx] -= 0.03 * sin(a); V[I.rz] -= 0.03 * Math.cos(a); V[I.ly] += 0.015 * sin(a); } else if (t > 2.1 && t < 2.65) { V[I.ly] += 0.035 * sin(t * 40); V[I.ry] += 0.035 * sin(t * 40); } }, fx: 'drop' },
  sweep: { d: 1.3, prop: { R: 'broom' }, base: { tp: 1.0, pz: -0.1, lh: 0.25, rh: 0.25, lk: 0.3, rk: 0.3, py: -0.04, hp: -0.4, lx: 0.1, ly: 0.06, lz: -0.14, le: 0.3 }, k: [[0, { rx: -0.38, ry: 0.1, rz: 0.32, tw: -0.22, rt: -0.75 }], [0.55, { rx: 0.1, ry: 0.13, rz: 0.34, tw: 0.22, rt: -1.2 }, 'o'], [0.75, { rx: 0.1, ry: 0.16, rz: 0.33, tw: 0.2, rt: -1.2 }]] },
  // three more, to show the other things the rig can hold
  read: { d: 4, prop: { L: 'book' }, base: { lx: 0.1, rx: -0.1, ly: 0.2, ry: 0.2, lz: 0.27, rz: 0.27, hp: 0.32, lt: -0.2 }, k: [[0, { hw: 0.12 }], [1.6, { hw: -0.12 }], [1.9, { hw: -0.1, rx: 0.02, ry: 0.3, smile: 0.6 }], [2.3, { hw: 0.12 }], [3.6, { hw: -0.1, smile: 0.6 }]] },
  call: { d: 3, prop: { R: 'phone' }, base: { rx: -0.27, ry: 0.58, rz: 0.08, re: 0.2, hr: -0.1, smile: 0.6 }, k: [[0, { lx: 0.3, ly: 0.2, lz: 0.2 }], [0.8, { lx: 0.34, ly: 0.28, lz: 0.16, hw: 0.15 }], [1.6, {}], [2.3, { hp: 0.12 }]], f: (t, V, I) => { if (t < 1.5) V[I.mouth] = 0.55 * abs(sin(t * 9)); } },
  play: { d: 1.2, tall: true, prop: { R: 'ball' }, base: { smile: 1, mouth: 0.3 }, k: [[0, { lx: 0.1, rx: -0.1, ly: 0.16, ry: 0.16, lz: 0.26, rz: 0.26, py: -0.06, lk: 0.4, rk: 0.4, lh: 0.2, rh: 0.2 }], [0.45, { lx: 0.1, rx: -0.1, ly: 0.74, ry: 0.74, lz: 0.1, rz: 0.1, py: 0.12, lf: 0.6, rf: 0.6, hp: -0.3 }, 'o'], [0.75, { lx: 0.1, rx: -0.1, ly: 0.7, ry: 0.7, lz: 0.1, rz: 0.1, hp: -0.3 }, 'i']] },
};

/** The actions in the order the pages offer them. `word` is the start of the kit id; `say` is plain English for adults.
 * `floor` actions need room to lie down, so a crowd watches them and does not join in. */
export const LIST = [
  { id: 'sleep', word: 'sun_to_sleep', icon: '😴', say: 'to sleep', foil: 'fall', floor: true },
  { id: 'run', word: 'sare_run', icon: '🏃', say: 'to run', foil: 'walk' },
  { id: 'walk', word: 'rin_to_walk', icon: '🚶', say: 'to walk', foil: 'run' },
  { id: 'eat', word: 'jeun_eat', icon: '🍚', say: 'to eat', foil: 'drink' },
  { id: 'drink', word: 'mu_to_drink', icon: '🥤', say: 'to drink', foil: 'eat' },
  { id: 'cry', word: 'sunkun_weep', icon: '😢', say: 'to cry', foil: 'laugh' },
  { id: 'laugh', word: 'rerin-in_laugh', icon: '😂', say: 'to laugh', foil: 'sing' },
  { id: 'dance', word: 'jo_dance', icon: '💃', say: 'to dance', foil: 'jump' },
  { id: 'jump', word: 'fo_jump', icon: '⬆️', say: 'to jump', foil: 'dance' },
  { id: 'fall', word: 'subu_to_fall', icon: '💥', say: 'to fall', foil: 'prostrate', floor: true },
  { id: 'sing', word: 'korin_sing', icon: '🎵', say: 'to sing', foil: 'laugh' },
  { id: 'sit', word: 'jokoo_sit', icon: '🪑', say: 'to sit down', foil: 'kneel' },
  { id: 'wash', word: 'fo_wash', icon: '🧼', say: 'to wash (hands)', foil: 'eat' },
  { id: 'sweep', word: 'gba_sweep', icon: '🧹', say: 'to sweep', foil: 'wash' },
  { id: 'wave', word: null, icon: '👋', say: 'to wave, to greet', foil: 'dance', need: 'a word or phrase for waving a greeting' },
  { id: 'kneel', word: null, icon: '🧎', say: 'to kneel (greeting an elder)', foil: 'sit', need: 'the word for kneeling to greet', greet: true },
  { id: 'prostrate', word: null, icon: '🙇', say: 'to prostrate (greeting an elder)', foil: 'fall', need: 'the word for prostrating to greet', greet: true, floor: true },
  { id: 'read', word: 'ka_read', icon: '📖', say: 'to read', extra: true },
  { id: 'play', word: 'sere_play', icon: '⚽', say: 'to play', extra: true },
  { id: 'call', word: null, icon: '📱', say: 'to phone someone', extra: true, need: 'a word or phrase for making a phone call' },
];

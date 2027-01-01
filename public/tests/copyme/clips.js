// How the child moves in this game. Most clips are the family's own (actor/actions.js); these are quicker, so that a swipe is answered at once, and clapping is new.
// Each: clip, turn (which way the body faces), len (seconds it goes on when asked for once), box (metres: width, height, middle height, for framing a small figure), still (a telling moment).
import { ACTIONS } from '../actor/actions.js';
const sin = Math.sin, SEAT = { py: -0.34, pz: -0.03, lh: 1.5, rh: 1.5, lk: 1.5, rk: 1.5, lx: 0.16, rx: -0.16, ly: 0.02, ry: 0.02, lz: 0.2, rz: 0.2, smile: 1 };
const AIR = { lx: 0.3, rx: -0.3, ly: 0.7, ry: 0.7, lz: 0.05, rz: 0.05, mouth: 0.9, smile: 1, la: 0.35, ra: 0.35, lk: 0.5, rk: 0.5 };
const clip = {
  idle: { d: 2.4, base: { smile: 1, lx: 0.33, rx: -0.33, ly: 0.12, ry: 0.12, lz: 0.16, rz: 0.16 }, k: [[0, {}], [0.6, { py: -0.03, lk: 0.15, rk: 0.15, lh: 0.08, rh: 0.08, hr: 0.07 }], [1.2, {}], [1.8, { py: -0.03, lk: 0.15, rk: 0.15, lh: 0.08, rh: 0.08, hr: -0.07 }]] },
  ask: { d: 2.6, base: { smile: 0.7, mouth: 0, rx: -0.3, ry: 0.55, rz: 0.1, re: 0.5, lx: 0.38, ly: 0.16, lz: 0.2, hr: 0.2, tr: 0.04 }, k: [[0, {}], [1.3, { ly: 0.21, hr: 0.15 }]] }, // a hand at the ear: listen
  laugh: { d: 0.9, base: { smile: 1, mouth: 1, blink: 1, lx: 0.07, rx: -0.07, ly: 0.1, ry: 0.13, lz: 0.19, rz: 0.19, le: 0.6, re: 0.6, hp: -0.16 }, k: [[0, { tp: -0.16, tr: 0.14, hr: 0.16, lh: 0.95, lk: 1.2, pr: -0.04 }], [0.45, { tp: -0.16, tr: -0.14, hr: -0.16, rh: 0.95, rk: 1.2, pr: 0.04 }]], f: (t, V, I) => { const s = sin(t * 28); V[I.tp] += 0.035 * s; V[I.ly] += 0.014 * s; V[I.ry] += 0.014 * s; V[I.hp] += 0.03 * s; } },
  jump: { d: 1.15, k: [[0, { py: -0.1, lh: 0.4, rh: 0.4, lk: 0.7, rk: 0.7, tp: 0.2, lz: -0.2, rz: -0.2 }], [0.1, { py: -0.16, lh: 0.55, rh: 0.55, lk: 0.95, rk: 0.95, tp: 0.25, lz: -0.2, rz: -0.2 }], [0.3, { ...AIR, py: 0.5, lk: 0.1, rk: 0.1 }, 'o'], [0.48, { ...AIR, py: 0.72 }, 'o'], [0.74, { py: -0.2, lh: 0.6, rh: 0.6, lk: 1.1, rk: 1.1, tp: 0.3, lx: 0.36, rx: -0.36, ly: 0.2, ry: 0.2, smile: 1 }, 'i'], [0.95, { smile: 1, mouth: 0.4 }], [1.15, { smile: 1 }]] },
  hop: { d: 1, k: [[0, { ...AIR, py: -0.12, lh: 0.45, rh: 0.45, lk: 0.8, rk: 0.8, la: 0.1, ra: 0.1, ly: 0.3, ry: 0.3 }], [0.14, { ...AIR, py: 0.3, lk: 0.1, rk: 0.1 }, 'o'], [0.45, { ...AIR, py: 0.72 }, 'o'], [0.84, { ...AIR, py: 0.1, lk: 0.1, rk: 0.1 }, 'i']] }, // on a card: nearly always in the air, so that one glance is enough
  sit: { d: 2, prop: { G: 'stool' }, base: SEAT, k: [[0, {}], [1, { hr: 0.08, tp: 0.05 }]], f: (t, V, I) => { V[I.lk] += 0.35 * sin(t * Math.PI * 2); V[I.rk] -= 0.35 * sin(t * Math.PI * 2); } },
  clap: { d: 0.4, base: { smile: 1, mouth: 0.5, ly: 0.36, ry: 0.36, lz: 0.3, rz: 0.3, le: 0.6, re: 0.6, hp: -0.06 }, k: [[0, { lx: 0.3, rx: -0.3 }], [0.16, { lx: 0.045, rx: -0.045, py: -0.02, lk: 0.1, rk: 0.1 }, 'i'], [0.22, { lx: 0.045, rx: -0.045 }]] },
};
const STAND = [1.0, 1.75, 0.77];
export const MOVES = {
  idle: { clip: clip.idle, turn: 0 }, ask: { clip: clip.ask, turn: 0 },
  jump: { clip: clip.jump, small: clip.hop, turn: 0, len: 1.15, once: true, box: [1.25, 2.2, 1.02], still: 0.45 },
  run: { clip: ACTIONS.run, turn: 1.15, len: 1.3, box: [1.15, 1.76, 0.8], still: 0.02 },
  sit: { clip: clip.sit, turn: 0.55, len: 1.7, box: [1.1, 1.66, 0.65], still: 0.3, fade: 0.14 },
  sleep: { clip: ACTIONS.sleep, turn: 0, len: 1.6, box: [1.9, 1.0, 0.36], still: 1.9, fade: 0.25, fx: 'sleep', high: 0.55 },
  clap: { clip: clip.clap, turn: 0.12, len: 1.5, box: STAND, still: 0.18, fade: 0.1 },
  laugh: { clip: clip.laugh, turn: 0.12, len: 1.7, box: STAND, still: 0.02, fade: 0.12 },
  dance: { clip: ACTIONS.dance, turn: 0, len: 1.9, box: [1.2, 1.8, 0.8], still: 0.05, fade: 0.14, fx: 'sing' },
  drink: { clip: ACTIONS.drink, turn: 0.4, len: 2, box: STAND, still: 1.02, at: 0.75, fade: 0.14 },
  eat: { clip: ACTIONS.eat, turn: 0.3, len: 1.9, box: STAND, still: 0.65, at: 0.15, fade: 0.14 },
  sing: { clip: ACTIONS.sing, turn: 0.2, len: 1.9, box: STAND, still: 0.1, fade: 0.14, fx: 'sing' },
};

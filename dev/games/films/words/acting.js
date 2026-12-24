// Small pieces of acting that every story's scenes may use: a hop, a nod, faces, the bed, and the three things of a turn. Nothing here knows a story.
import { draw1 } from './stage.js';
export const G = 346; // where the children's soles are in the lane
export const hop = (a, n = 1, h = 26, ms = 170) => { for (let i = 0; i < n; i++) a.t.to(ms, { up: h }, 'out').to(ms, { up: 0 }, 'in'); return a; };
export const nod = (a, n = 2) => { const h = a.t.p.hr; for (let i = 0; i < n; i++) a.t.to(110, { hr: h - 7 }, 'io').to(130, { hr: h + 3 }, 'io'); a.t.to(90, { hr: h }, 'io'); };
export const shakes = (a, n = 2) => { const h = a.t.p.hr, x = a.t.p.hx; for (let i = 0; i < n; i++) a.t.to(90, { hx: x - 5, hr: h - 4 }, 'io').to(110, { hx: x + 5, hr: h + 4 }, 'io'); a.t.to(80, { hx: x, hr: h }, 'io'); };
export const HAPPY = { mouth: 'beam', eN: 'happy', eF: 'happy' }, PLAIN = { mouth: 'calm', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0 }, GLUM = { mouth: 'glum', eN: 'half', eF: 'half', bN: 3, bF: 3, brN: 12, brF: -12 };
export const DOWN = { lap: 1, lx: -150, ly: 146, rx: -132, ry: 154, kF: 1, kN: 1, feet: 0 }; // sitting on the ground, legs out in front
export const elderAt = (s, more = {}) => s.person('elder', 92, 336, .5, { mouth: 'calm', nx: 60, ny: 150, fx: -86, fy: 150, hF: 'flat', ...more }, -1);
export const steam = (s, x, y, n, t) => { if (n <= 0) return; for (let i = 0; i < 3; i++) { const u = ((t / 1500 + i / 3) % 1), k = Math.min(1, n - i * .6) * Math.sin(u * 3.1416); if (k > .05) on(x - 20 + i * 20, y - u * 26, 0, .9 * Math.sqrt(k), .9 * Math.sqrt(k), () => put('steam' + (1 + i % 2))); } };

// ---- items of a turn: three places along the plank or the table
export const SPOTS = [62, 180, 298];
export function deal(s, y, cels) { s.items = cels.map(([key, cel], i) => { const a = s.thing(cel, SPOTS[i], y); a.key = key; a.home = [SPOTS[i], y]; return a; }); }
export function shuffleItems(s, order) { s.items.forEach((a, i) => { a.home = [SPOTS[order[i]], a.home[1]]; a.t.cut(); Object.assign(a.t.p, { x: a.home[0], y: a.home[1] }); }); }
/** A thing may bring its own box, [dx, dy, w, h] from its home. */
export const boxOf = (a) => a.box ? [a.home[0] + a.box[0], a.home[1] + a.box[1], a.box[2], a.box[3]] : [a.home[0] - 57, a.home[1] - 62, 114, 108]; // where a finger may land, in picture units
export const knock = (a) => { if (!a.t.busy) a.t.to(50, { r: 6 }, 'out').to(60, { r: -5 }, 'io').to(100, { r: 0 }); };
export const goHome = (a, ms = 260) => a.t.to(ms, { x: a.home[0], y: a.home[1] - 8, r: 0, s: 1 }, 'io').to(90, { y: a.home[1] });

export function bed(s) { s.kid = s.person('kid', 150, 0, .5, { y: 238, rot: 84, wear: 'yellow', legs: 0, ...PLAIN, mouth: 'smile', gx: -.6, gy: .2, hr: 0, fx: -40, fy: 110, nx: 36, ny: 110 }); s.kid.breathes = 0; s.dg = s.dog(108, 366, .42, { st: 'curl', eyes: 'shut' }); s.dg.wag = 0; }
export function inBed(s) { on(264, 226, -4, .92, .95, () => put('pillow')); draw1(s.kid); on(-6, 224, 0, 1, 1 + s.kid.L.breath * .006, () => put('blanket')); }
export function dogMat(s) { on(108, 364, 0, 1, 1, () => put('mat')); draw1(s.dg); }

// The yard on washing day, and the things in it: the tree with the water pot, the clothes line, the tub, the ball, the goat and the chickens. C is the middle of the picture, y the ground.
import { ground, hill, turned } from '../looks/acts.js';
import { DARK, WOODY, doorway, oval, shape } from '../looks/props.js';
import { mixn } from '../looks/looks.js';
export const SHEET = '#eef0ea', CLAY = '#a7552f', WATER = '#8fc0cf', INDIGO = '#1f3170';
/** the line hangs from the corner of the house to the tree */
export const ROPE = (C, y, x) => { const a = C - 172, b = C + 128, t = (x - a) / (b - a); return y - 214 + 4 * t + (t > 1 ? -(t - 1) * 26 : Math.sin(Math.max(0, t) * Math.PI) * 12); };
export const yard = (W, y, { line: l = 1, shirts = [], near = 1, house = 1 } = {}) => { const C = W / 2; paint(rect(-4, 0, W + 8, y, 0), '#cfe4e6', { dir: 3, bw: 22, coat: 1.4 }); hill(W, y - 104, mix(T.green, T.yellow, .38));
  paint(rect(-4, y - 86, W + 8, 62, 0), '#d9ab6c', { dir: 2, bw: 12 }); line([[-4, y - 86], [W / 2, y - 88], [W + 4, y - 85]], T.black, 2.2, { even: 1 }); // the wall round the yard
  ground(W, y - 30, 92, '#cf9562');
  if (house) { paint(rect(-4, 0, C - 168, y - 22, 0), '#e9cd8e', { dir: 88, bw: 14 }); line([[C - 172, 0], [C - 171, y - 22]], T.black, 2.6, { even: 1 }); if (C > 300) { doorway(C - 244, y - 22, 62, 150); shape(rect(C - 356, y - 168, 56, 56, .3), '#7fa9b3', 4, { dir: 4 }); line([[C - 328, y - 168], [C - 328, y - 112]], DARK, 4, { even: 1 }); } } // the house
  const X = C + 150; if (near) { for (const [a, b, r] of [[-26, -226, 50], [30, -232, 60], [4, -262, 62], [66, -250, 52]]) dab(X + a, y + b, r, r * .72, mix(T.green, T.black, .1)); for (let i = 0; i < 20; i++) dab(X + rr(-60, 80), y - rr(200, 290), 9, 5, mix(T.green, T.yellow, .25)); shape([[X - 13, y - 12, 1], [X - 9, y - 120], [X - 14, y - 216, 1], [X + 16, y - 216, 1], [X + 12, y - 110], [X + 20, y - 12, 1]], '#7d5533', 2.6, { dir: 88 });
  g.save(); g.globalAlpha *= .22; dab(X - 20, y - 4, 92, 15, '#2a2018'); g.restore(); }
  if (l) { const P = []; const to = near ? C + 128 : W + 4; for (let i = 0; i <= 14; i++) { const x = mixn(house ? C - 172 : -4, to, i / 14); P.push([x, ROPE(C, y, x)]); } line(P, T.black, 2.4, { even: 1 }); for (const [x, c, k] of shirts) shirt(C + x, ROPE(C, y, C + x), .8, c, k); } };
/** a shirt on the line, from its shoulders down. sway: how far the wind has it */
export const shirt = (x, y, s, c, sway = 0, pegs = 1) => turned(x, y, sway * .1, () => { shape([[-22 * s, 0, 1], [22 * s, 0, 1], [44 * s, 14 * s, 1], [34 * s, 32 * s, 1], [22 * s, 22 * s, 1], [24 * s, 72 * s, 1], [-23 * s, 73 * s, 1], [-22 * s, 22 * s, 1], [-34 * s, 32 * s, 1], [-44 * s, 14 * s, 1]], c, 2.2, { dir: 88 }); line([[-8 * s, 0], [0, 7 * s], [8 * s, 0]], T.black, 2, { even: 1 }); if (pegs) for (const k of [-17, 17]) peg(k * s, 0); });
export const peg = (x, y) => { paint(rect(x - 2.6, y - 8, 5.2, 14, .3), T.yellow, { coat: 0 }); line(rect(x - 2.6, y - 8, 5.2, 14, .3), T.black, 1.2, { closed: 1, even: 1 }); };
/** the big water pot; without the top it is the piece that was left */
export const waterPot = (x, y, s) => { const P = [[x - 20 * s, y - 92 * s, 1], [x - 17 * s, y - 80 * s], [x - 44 * s, y - 58 * s], [x - 46 * s, y - 28 * s], [x - 24 * s, y - 2 * s], [x, y], [x + 24 * s, y - 2 * s], [x + 46 * s, y - 28 * s], [x + 44 * s, y - 58 * s], [x + 17 * s, y - 80 * s], [x + 20 * s, y - 92 * s, 1]]; shape(P, CLAY, 2.8, { dir: 20 }); for (const k of [-62, -52]) line([[x - 42 * s, y + k * s], [x, y + (k + 7) * s], [x + 42 * s, y + k * s]], '#7a351c', 2.4, { even: 1 }); shape(oval(x, y - 92 * s, 20 * s, 5.5 * s), '#7a351c', 2.2, { coat: 0 }); paint(oval(x, y - 91 * s, 15 * s, 3.4 * s), WATER, { coat: 0 }); };
const BIT = [[-15, 6, 1], [-9, -9, 1], [8, -10, 1], [15, 5, 1]];
export const bits = (x, y, s, out = 1, list = [[-52, 2, .2], [-22, 9, -.4], [8, 10, .5], [36, 6, -.1], [58, 0, .9]]) => { for (const [a, b, r] of list) turned(x + a * s * out, y + b * s * out, r, () => shape(BIT.map(([p, q, c]) => [p * s, q * s, c]), CLAY, 2.2, { dir: 4 })); };
/** the biggest piece: the belly of the pot with a broken edge */
export const piece = (x, y, s, a = 0) => turned(x, y, a, () => { shape([[-40 * s, -34 * s, 1], [-26 * s, -42 * s, 1], [-16 * s, -32 * s, 1], [-2 * s, -46 * s, 1], [12 * s, -34 * s, 1], [26 * s, -40 * s, 1], [40 * s, -28 * s, 1], [30 * s, -8 * s], [8 * s, 0], [-14 * s, -1 * s], [-34 * s, -14 * s]], CLAY, 2.6, { dir: 20 }); line([[-36 * s, -22 * s], [0, -14 * s], [36 * s, -20 * s]], '#7a351c', 2.4, { even: 1 }); });
export const puddle = (x, y, w, a = 1) => { if (a < .02) return; g.save(); g.globalAlpha *= .85; paint([[x - w, y], [x - w * .6, y - 8], [x, y - 6], [x + w * .5, y - 10], [x + w, y - 1], [x + w * .6, y + 8], [x, y + 9], [x - w * .55, y + 7]], WATER, { dir: 2, bw: 4 }); line([[x - w * .5, y - 1], [x, y], [x + w * .4, y - 2]], '#dfeff2', 2.4, { even: 1 }); g.restore(); };
export const broken = (x, y, v = 1, wet = 1) => { puddle(x - 8, y + 6, 74 * v, wet * v); bits(x, y, .95, v); piece(x + 4, y - 2, 1, -.16 * v); };
export const ball = (x, y, r = 12, a = 0) => { dab(x, y, r + 1.8, r + 1.8, T.black); dab(x, y, r, r, '#d9482f'); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); turned(x, y, a, () => { line([[-r, -2], [0, -r * .3], [r, -2]], T.white, r * .42, { even: 1 }); }); g.restore(); };
/** a tub of water, painted over whoever kneels behind it */
export const tub = (x, y, w, suds = 1) => { const h = w * .4; shape([[x - w / 2, y - h, 1], [x + w / 2, y - h, 1], [x + w * .4, y, 1], [x - w * .4, y, 1]], '#3d78a8', 2.6, { dir: 3 }); line([[x - w * .47, y - h * .55], [x, y - h * .48], [x + w * .47, y - h * .55]], '#2b567b', 3, { even: 1 }); shape(oval(x, y - h, w / 2, w * .09), WATER, 2.4, { coat: 0 }); if (suds) { reseed(8); for (let i = 0; i < 16; i++) { const a = rr(-.42, .42) * w; dab(x + a, y - h + rr(-4, 4), rr(3, 7), rr(3, 6), '#f4f8f6'); } } };
/** the same tub upside down, to sit on */
export const seat = (x, y, w, h = 66) => { shape([[x - w * .4, y - h, 1], [x + w * .4, y - h, 1], [x + w / 2, y, 1], [x - w / 2, y, 1]], '#3d78a8', 2.6, { dir: 3 }); line([[x - w * .46, y - h * .4], [x, y - h * .34], [x + w * .46, y - h * .4]], '#2b567b', 3, { even: 1 }); };
/** a cloth that hangs between two hands, or from one hand to the ground */
export const sheet = (ax, ay, bx, by, sag, c = SHEET, h = 46) => { const mx = (ax + bx) / 2, my = (ay + by) / 2 + sag; shape([[ax, ay, 1], [mix2(ax, mx), mix2(ay, my) + sag * .2], [mx, my], [mix2(mx, bx), mix2(my, by) + sag * .2], [bx, by, 1], [bx + 2, by + h * .7, 1], [mx, my + h], [ax - 2, ay + h, 1]], c, 2.3, { dir: 86 }); for (const t of [.3, .55, .8]) line([[mixn(ax, bx, t), mixn(ay, by, t) + sag * .8 + 4], [mixn(ax, bx, t) + 3, mixn(ay, by, t) + sag * .8 + h * .7]], '#c9cfc6', 2.4, { even: 1 }); };
const mix2 = (a, b) => (a + b) / 2;
export const rope = (a, b, sag = 10) => { line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], T.black, 4.6, { even: 1 }); line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], '#d8c08a', 2.6, { even: 1 }); };
export const post = (x, y, h) => shape(rect(x - 5, y - h, 10, h, .5), WOODY, 2.2, { dir: 88 });
export const step = (x, y, w) => { shape(rect(x - w / 2, y - 20, w, 20, .4), '#b9b0a0', 2.3, { dir: 2 }); };
export { DARK };
// The small lettering keeps the dot of an i under its accent, and the two together look like a third sign: here í and ì have the accent alone.
if (typeof HG !== 'undefined' && !HG['\ue001']) {
  HG['\ue001'] = [3.6, '1.6,-9.8 1.6,0', '1,-12.2! 4.2,-15.4!']; HG['\ue000'] = [3.6, '1.6,-9.8 1.6,0', '-.8,-15.4! 2.2,-12.2!'];
  const plain = window.handText; window.handText = (s, ...a) => plain(s.normalize('NFD').replace(/i\u0301/g, '\ue001').replace(/i\u0300/g, '\ue000'), ...a);
}

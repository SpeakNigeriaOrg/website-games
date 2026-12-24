// Word pictures: a drawing on an alphabet-card ground. card(name, px) gives a canvas, url(name, px) an image source.
import { T, g, mix, dk, lt, paint, line, stroke, dab, inside, at, solid, rr, render, drips, flat, trace } from './brush.js';
import { OBJ, ANIMAL, pointer, arrow } from './objects.js';
import { POSE } from './people.js';
const put = (fn, x, y, s, r = 0) => () => at(x, y, s, r, fn);
const oche = mix(T.yellow, T.white, .15), pink = mix(T.red, T.white, .45), sky = mix(T.blue, T.white, .4), leaf = mix(T.green, T.white, .25);
// name: [kind, ground colour, drawing]. The ground is picked against the thing: never the thing's own colour.
export const WORDS = {
  house: ['object', sky, put(OBJ.house, 100, 180, 1)], shoe: ['object', oche, put(OBJ.shoe, 102, 148, 1.08)], pot: ['object', T.yellow, put(OBJ.pot, 100, 176, .97)],
  bread: ['object', T.blue, put(OBJ.bread, 106, 156, .95)], bucket: ['object', pink, put(OBJ.bucket, 100, 186, .98)], chair: ['object', T.green, put(OBJ.chair, 100, 190, .98)],
  goat: ['animal', leaf, put(ANIMAL.goat, 112, 182, .92)], hen: ['animal', T.yellow, put(ANIMAL.hen, 91, 186, .95)], dog: ['animal', T.green, put(ANIMAL.dog, 98, 186, 1.02)],
  cow: ['animal', T.red, put(ANIMAL.cow, 100, 188, .99)], tortoise: ['animal', leaf, put(ANIMAL.tortoise, 109, 166, .87)], fish: ['animal', T.yellow, put(ANIMAL.fish, 101, 158, .95)],
  eat: ['action', T.yellow, POSE.eat], sleep: ['action', T.blue, POSE.sleep], wash: ['action', leaf, POSE.wash], run: ['action', sky, POSE.run], sweep: ['action', leaf, POSE.sweep], carry: ['action', oche, POSE.carry],
  red: ['hard', T.grey, () => { // the word is the paint itself: two loaded passes, the brush still on the second
    for (const [a, b, w] of [['14,58 90,50 176,46', '184,48', 44], ['176,84 100,92 22,98', '', 46], ['20,134 90,130 136,124', '', 46]]) { stroke(a, T.red, w, { dry: .14, hair: 1.6 }); stroke(a, T.red, w * .8, { dry: .05 }); }
    stroke('46,140 47,164 46,182', T.red, 8, { dry: .1 });
    at(134, 124, 1.12, -118, () => { solid('-20,-4! -20,-36! 20,-36! 20,-4! 10,12 -6,14', T.red, { sh: '4,-44! 4,20! 28,20! 28,-44!' }); solid('-21,-56! 21,-56! 21,-34! -21,-34!', T.white, { w: 5, sh: '4,-60! 4,-30! 30,-30! 30,-60!', dark: T.grey }); solid('-17,-56! -8,-80 -9,-130! 9,-130! 8,-80 17,-56!', T.yellow, { sh: '2,-140! 2,-50! 20,-50! 20,-140!' }); });
  }],
  big: ['hard', T.yellow, () => { at(126, 190, 1.08, 0, () => OBJ.bucket({ col: T.blue })); at(30, 190, .3, 0, () => OBJ.bucket({ col: T.blue })); at(74, 62, .4, 0, () => pointer({ cuff: T.red })); }],
  under: ['hard', T.yellow, () => { // not on it (chalk), under it (paint): the word is the difference
    at(100, 190, .98, 0, OBJ.table); at(68, 189, .46, 0, ANIMAL.hen);
    at(74, 77, .4, 0, () => { line('-58,-148 -40,-158 -26,-146 -18,-116 14,-100 56,-104 82,-92 74,-58 42,-36 2,-32 -34,-46 -52,-76 -54,-112', T.white, 12, { closed: 1, even: 1 }); line('-60,-134 -82,-124 -58,-120', T.white, 11, { even: 1 }); for (const x of [-8, 18]) line([[x, -34], [x, 0]], T.white, 11, { even: 1 }); line('70,-96 84,-142', T.white, 11, { even: 1 }); });
    at(139, 137, .58, 90, () => arrow(T.blue, { w: 6, bridge: 0 }));
  }],
  greeting: ['hard', T.yellow, POSE.greet], mine: ['hard', sky, POSE.mine],
  three: ['hard', T.blue, () => { at(100, 126, 1.12, 0, () => OBJ.oranges({ n: 3 })); for (const x of [42, 100, 158]) stroke([[x, 146], [x + 1, 166], [x - 1, 186]], T.white, 13, { dry: .15 }); }]
};
/** The alphabet-card ground: a colour brushed in from the edge, white left round the thing, a black ruled box. */
export function ground(c, s = 200) { halo.on = c;
  paint([[4, 5, 1], [s - 4, 3, 1], [s - 5, s - 4, 1], [5, s - 5, 1]], c, { dir: 74, bw: 15, coat: 1.2 });
}
export function halo(c = T.white) { // as on a schoolroom card: white left bare, the colour scribbled in from the edges and stopping where it likes
  inside([[4, 5, 1], [196, 3, 1], [195, 196, 1], [5, 195, 1]], () => {
    paint('26,60 40,28 84,22 140,18 172,34 184,80 176,128 184,160 150,182 90,178 46,184 20,160 28,112', c, { coat: 1 });
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + rr(-.1, .1), x = 100 + Math.cos(a) * 92, y = 100 + Math.sin(a) * 92, l = rr(8, 34); stroke([[x + l * .5, y - l], [x, y], [x - l * .5, y + l]], halo.on, rr(13, 22), { dry: .7, rag: 1 }); } });
}
export const frame = (w = 6) => { line('4,6! 100,4 196,3!', T.black, w, { even: 1 }); line('196,2! 195,100 195,197!', T.black, w, { even: 1 }); line('197,196! 100,196 3,195!', T.black, w, { even: 1 }); line('5,197! 4,100 5,3!', T.black, w, { even: 1 }); };
const PALE = new Set(['bread', 'chair', 'dog', 'cow', 'three', 'red', 'under']); // pale things sit on the full colour, with no white halo
/** o.bare: no ground, for use inside a scene. */
export function card(name, px = 96, o = {}) {
  const [, c, fn] = WORDS[name];
  return render(px, px, 200, () => { if (!o.bare) { ground(c); if (!PALE.has(name)) halo(); inside([[4, 5, 1], [196, 3, 1], [195, 196, 1], [5, 195, 1]], fn); frame(px < 64 ? 8 : 6); } else fn(); if (o.state) o.state(); }, { seed: [...name].reduce((s, ch) => s * 31 + ch.charCodeAt(0) | 0, 7), surface: px < 64 ? .5 : .8, ...o });
}
const made = new Map();
export function url(name, px = 96, o = {}) { const k = name + px + (o.bare ? 'b' : ''); if (!made.has(k)) made.set(k, card(name, px, o).toDataURL()); return made.get(k); }

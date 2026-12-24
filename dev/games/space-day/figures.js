// Everybody who lives in the house, baked once from the shared art kit into one sheet: each pose is a flat painted board, standing on y 0.
import { T, as, at, cel, dab, dk, frame, line, lt, mix, on, paint, paintFrame, place, put, bounds, Track, wear } from '../artkit/core.js';
import { FACES, cast, dims, personFrame, pose } from '../artkit/people.js';
import { animalAct, animalFrame, beast } from '../artkit/animals.js';
import { plateFrame, propFrame } from '../artkit/props.js';
export const M = .00222; // one unit of the art kit, in metres of the set
const OWN = () => as('day:', () => {
  cel('phone', [-14, -34, 14, 34], () => { paint([[-11, -30, 1], [11, -30, 1], [11, 30, 1], [-11, 30, 1]], T.black, { coat: 0 }); paint([[-8, -25, 1], [8, -25, 1], [8, 22, 1], [-8, 22, 1]], mix(T.blue, T.white, .4), { coat: 0 }); });
  cel('broom', [-34, -150, 34, 160], () => { for (let i = -6; i <= 6; i++) line([[i * .7, -130], [i * 1.1, 0], [i * 4.4, 146 - Math.abs(i) * 2]], i % 2 ? mix(T.yellow, T.earth, .45) : mix(T.earth, T.black, .2), 3.4, { even: 1 }); paint([[-8, -60, 1], [8, -60, 1], [8, -34, 1], [-8, -34, 1]], T.red, { coat: 0 }); paint([[-8, -96, 1], [8, -96, 1], [8, -84, 1], [-8, -84, 1]], T.blue, { coat: 0 }); });
  cel('spoon', [-10, -110, 16, 24], () => { line([[0, 16], [0, -80]], mix(T.earth, T.black, .15), 7, { even: 1 }); dab(0, -90, 9, 13, mix(T.earth, T.black, .15)); });
  cel('rag', [-34, -14, 34, 44], () => wear('-26,-6 0,-10 26,-4 30,18 18,38 -4,30 -24,36 -30,14', lt(T.yellow, .3), { sh: '8,-20! 4,50! 50,50! 50,-20!' }));
  cel('shirt', [-44, -10, 44, 96], () => wear('-18,-4! 18,-4! 40,8 34,34! 24,30! 26,90! -26,90! -24,30! -34,34! -40,8', T.white, { sh: '8,-10! 6,100! 50,100! 50,-10!' }));
  cel('dress', [-52, -10, 52, 120], () => { wear('-26,-4! -12,8 12,8 26,-4! 40,22! 24,30! 46,112! -46,112! -24,30! -40,22!', '#7a59a8', { sh: '10,-10! 14,120! 60,120! 60,-10!', folds: ['-18,50 -26,106', '6,50 8,106'] }); line('-22,40 0,45 22,40', T.white, 3.4, { even: 1 }); });
  cel('drops', [-60, -20, 60, 130], () => { for (const [x, y] of [[0, 0], [-10, 24], [8, 38], [-22, 60], [4, 72], [20, 90], [-30, 100], [-6, 112]]) dab(x, y, 4, 4, T.yellow); });
  cel('barks', [-60, -50, 20, 50], () => { line([[-8, -30], [-34, -42]], T.black, 6, { even: 1 }); line([[-14, 0], [-46, 0]], T.black, 6, { even: 1 }); line([[-8, 30], [-34, 42]], T.black, 6, { even: 1 }); });
  cel('steamA', [-40, -110, 40, 10], () => { for (const x of [-20, 6, 28]) line([[x, 0], [x - 9, -24], [x + 7, -52], [x - 6, -80], [x + 3, -102]], T.white, 8); });
  cel('steamB', [-40, -110, 40, 10], () => { for (const x of [-22, 4, 26]) line([[x, 0], [x + 9, -26], [x - 7, -54], [x + 6, -82], [x - 3, -104]], T.white, 8); });
  const bird = (wing) => () => { const c = mix(T.blue, T.black, .1); line([[-6, 22], [-8, 40]], T.black, 3, { even: 1 }); line([[6, 22], [6, 40]], T.black, 3, { even: 1 }); wear('-44,-16 -26,-30 -4,-20 26,-8 58,-14! 52,2 24,18 0,26 -26,18 -38,2', c, {}); paint('-34,4 -10,14 14,14 0,24 -22,18', lt(T.yellow, .2), { coat: 0 }); paint('-43,-16! -60,-9! -42,-8!', T.yellow, { coat: 0 }); dab(-31, -15, 3.6, 3.6, T.white); dab(-32, -15, 2, 2, T.black);
    if (wing) wear('-8,-8 -2,-44 24,-66 36,-60! 28,-30 18,-2', lt(c, .2), {}); else wear('-10,-10 12,-12 44,-2! 20,10 -2,8', lt(c, .2), {}); };
  cel('birdA', [-64, -72, 64, 44], bird(0)); cel('birdB', [-64, -72, 64, 44], bird(1));
});
const one = (n) => frame(() => as('day:', () => put(n)));
/** Somebody in a pose. facing: L or R on the screen. joints(d): numbers from the neck, always as if facing left. over/under: things drawn with them, from the neck. */
function P(who, side, name = 'stand', face = 'neutral', joints = null, o = {}) {
  const c = cast({ ...(typeof who === 'string' ? { preset: who } : who), facing: side === 'L' ? 'left' : 'right' }), d = dims(c), p = pose(c, name, { ...FACES[face], ...(joints ? joints(d) : {}) }); if (o.bare) p.shoes = 0;
  let f = personFrame(c, p); if (o.only) f = f.filter((q) => !/torso|sat|skirt|hips|lap|thigh|shin|foot|bare|sleeve/.test(q.n));
  const own = (fn) => fn && frame(() => on(0, -p.base * c.small, 0, c.small * c.flip, c.small, () => fn(d, p)));
  return [...(own(o.under) || []), ...f, ...(own(o.over) || [])];
}
const beastAt = (name, act, ms, flip = 1, more = {}) => { const d = beast(name), t = new Track({ ...d.pose }), F = new Track({ ...d.feet }); if (act) { animalAct(name, act, t, F); while (ms > 0) { t.step(16); F.step(16); ms -= 16; } } return animalFrame(name, { ...t.p, ...more }, null, F.p, 0, flip); };
const it = (n, x, y, r = 0, s = 1) => on(x, y, r, s, s, () => place(typeof n === 'string' ? one(n) : n));

export const WHO = { F: 'father', M: 'mother', G: 'grandfather', V: { preset: 'grandmother', skin: 'light', wear: { col: '#ece4d0', lowPrint: 'alaari' } }, A: 'beads', B: 'lowcut', C: 'puffs' };
/** name -> { items, s: units to metres, x, y: where its foot is } */
function list() {
  OWN(); const out = {}, add = (n, items, o = {}) => { out[n] = { items, k: o.k ?? 1, ox: 0, oy: 0 }; if (o.foot) { const b = bounds(items); out[n].ox = (b[0] + b[2]) / 2; out[n].oy = b[3]; } };
  for (const [w, who] of Object.entries(WHO)) {
    for (const s of 'LR') { add(`${w}_stand${s}`, P(who, s, 'stand', 'smile')); for (const [i, ph] of [[0, .6], [1, 3.74]]) add(`${w}_go${s}${i}`, P(who, s, 'walk', 'neutral', () => ({ ph }))); }
  }
  // a hand held out in front of them, and a hand at work in front
  const reach = (x, y, more = {}) => ({ w, h, L }) => ({ fx: -w - L * x, fy: h + L * y, ...more }), both = (x, y, more = {}) => ({ w, h, L }) => ({ fx: -w - L * x, fy: h + L * y, nx: -w * .2 - L * x * .6, ny: h + L * y, bend: 1, bendN: -1, hF: 'grip', hN: 'grip', ...more });
  // Father
  const ear = (more = {}) => ({ w, h, L }) => ({ nx: 52, ny: -30, hN: 'fist', rN: -100, bendN: 1, ...more }), phone = { over: () => it('phone', 50, -42, 12, .9) };
  add('F_phone0', P('father', 'L', 'stand', 'talking', ear(), phone)); add('F_phone1', P('father', 'L', 'stand', 'neutral', ear({ hr: 9 }), phone)); add('F_phone2', P('father', 'L', 'stand', 'talking', (d) => ({ ...ear()(d), ...reach(.42, .3, { hF: 'up', rF: -150 })(d) }), phone));
  const pil = propFrame('pillow'), pb = bounds(pil), pc = [(pb[0] + pb[2]) / 2, (pb[1] + pb[3]) / 2];
  add('F_pillow', P('father', 'L', 'carry', 'smile', null, { under: null, over: ({ h, L }) => on(-34, h + L * .42, 0, .95, .95, () => on(-pc[0], -pc[1], 0, 1, 1, () => place(pil))) })); add('F_bend', P('father', 'L', 'stand', 'smile', both(.62, .8, { lean: -30, hF: 'flat', hN: 'flat' })));
  add('F_reach', P('father', 'L', 'stand', 'neutral', reach(.62, .3, { lean: -8, hF: 'point', rF: 178 }))); add('F_waveR', P('father', 'R', 'wave', 'joy')); add('F_waveL', P('father', 'L', 'wave', 'joy'));
  // Mother
  for (const [i, x, r, l] of [[0, .42, 34, -20], [1, .12, 6, -16]]) add('M_sweep' + i, P('mother', 'L', 'stand', 'neutral', both(x, .6, { lean: l, hr: -4 }), { over: ({ w, h, L }) => it('broom', -w - L * x - 14, h + L * .6 + 108, r, 1.25) }));
  for (const i of [0, 1]) add('M_stir' + i, P('mother', 'R', 'stand', i ? 'smile' : 'neutral', reach(.46 + i * .12, .34, { lean: -6, hF: 'grip', rF: 180 }), { over: ({ w, h, L }) => it('spoon', -w - L * (.46 + i * .12) - 16, h + L * .34 + 34, 188 + i * 14, 1.05) }));
  add('M_wait', P('mother', 'R', 'stand', 'talking', reach(.5, .12, { hF: 'open', rF: -120, lean: -3 }))); add('M_calm', P('mother', 'R', 'stand', 'neutral')); add('M_smile', P('mother', 'R', 'stand', 'smile', () => ({ lean: -5, hr: -4 }))); add('M_joy', P('mother', 'R', 'stand', 'joy', () => ({ lean: -8, hr: -6 })));
  add('M_dry0', P('mother', 'R', 'stand', 'smile', both(.24, .46), { over: ({ w, h, L }) => { on(-w - L * .24 - 8, h + L * .4, 0, .9, .9, () => place(plateFrame('iresi_rice', 0))); it('rag', -w - L * .1, h + L * .44, 10, .7); } })); add('M_dry1', P('mother', 'R', 'stand', 'neutral', both(.3, .42, { hr: 8 }), { over: ({ w, h, L }) => { on(-w - L * .3 - 8, h + L * .36, 8, .9, .9, () => place(plateFrame('iresi_rice', 0))); it('rag', -w - L * .22, h + L * .44, -14, .7); } }));
  add('M_sit', P('mother', 'R', 'sit', 'smile')); add('M_sit1', P('mother', 'R', 'sit', 'talking', () => ({ hr: 9 })));
  // Grandfather and the visitor
  const chair = propFrame('chair'), cb = bounds(chair), seat = (s) => ({ under: (d, p) => on(s === 'R' ? 26 : 26, p.base, 0, 1.12, 1.12, () => on(-(cb[0] + cb[2]) / 2, -cb[3], 0, 1, 1, () => place(chair))) });
  add('G_chair0', P('grandfather', 'R', 'sit', 'smile', null, seat('R'))); add('G_chair1', P('grandfather', 'R', 'sit', 'sleeping', () => ({ hr: -7 }), seat('R'))); add('G_sit', P('grandfather', 'R', 'sit', 'smile')); add('G_sit1', P('grandfather', 'R', 'sit', 'joy', () => ({ hr: -3 })));
  add('G_say0', P('grandfather', 'L', 'stand', 'talking', reach(.44, .1, { hF: 'open', rF: -120, lean: -4 }))); add('G_say1', P('grandfather', 'L', 'stand', 'smile', reach(.36, .2, { hF: 'open', rF: -130, lean: -4 })));
  add('V_wave0', P(WHO.V, 'L', 'wave', 'joy')); add('V_wave1', P(WHO.V, 'L', 'wave', 'smile', ({ w, h, L }) => ({ nx: w + L * .38, rN: -100 }))); add('V_sit', P(WHO.V, 'R', 'sit', 'smile')); add('V_sit1', P(WHO.V, 'R', 'sit', 'talking', reach(.3, .3, { hF: 'up', rF: -150 })));
  // the children
  const bowl = propFrame('bowlEmpty'), bb = bounds(bowl), pan = (d, k = .62) => on(-(bb[0] + bb[2]) / 2 * k, -(bb[1] + bb[3]) / 2 * k, 0, k, k, () => place(bowl));
  for (const [w, s] of [['A', 'R'], ['B', 'L']]) {
    add(w + '_feed0', P(WHO[w], s, 'stand', 'smile', ({ w: q, h, L }) => ({ nx: q * .2, ny: h + L * .5, hN: 'up', rN: 180, fx: -q - L * .3, fy: h + L * .4, hF: 'fist' }), { over: ({ w: q, h, L }) => on(q * .2, h + L * .4, 0, 1, 1, () => pan()) }));
    add(w + '_feed1', P(WHO[w], s, 'stand', 'smile', ({ w: q, h, L }) => ({ nx: q * .2, ny: h + L * .5, hN: 'up', rN: 180, fx: -q - L * .74, fy: h + L * .5, hF: 'open', lean: -9 }), { over: ({ w: q, h, L }) => { on(q * .2, h + L * .4, 0, 1, 1, () => pan()); it('drops', -q - L * .9, h + L * .62, 0, .9); } }));
    for (const i of [0, 1]) add(w + '_wash' + i, P(WHO[w], s, 'stand', i ? 'joy' : 'smile', both(i ? .62 : .36, i ? .56 : .66, { lean: -20, hr: 0 }), { over: ({ w: q, h, L }) => it('rag', -q - L * (i ? .5 : .26), h + L * (i ? .62 : .72), i * 12, 1.15) }));
    add(w + '_kick', P(WHO[w], s, 'stand', 'joy', ({ w: q, h, L, hip, q: y, leg }) => ({ lx: -hip - (leg[0] + leg[1]) * .62, ly: y + (leg[0] + leg[1]) * .74, aF: 24, lean: 9, fx: -q - L * .4, fy: h + L * .5, nx: q + L * .5, ny: h + L * .5 }))); add(w + '_cheer', P(WHO[w], s, 'cheer', 'joy'));
  }
  for (const w of 'ABC') add(w + '_sleep', P(WHO[w], 'L', 'sleep', 'sleeping', null, { bare: 1 })); add('C_cheer', P('puffs', 'L', 'cheer', 'joy')); add('A_rise', P('beads', 'L', 'cheer', 'smile', null, { bare: 1 })); add('B_rise', P('lowcut', 'L', 'cheer', 'smile', null, { bare: 1 })); add('C_rise', P('puffs', 'R', 'cheer', 'smile', null, { bare: 1 }));
  const tub = propFrame('tub'), tb = bounds(tub), tw = 1.5, tubAt = (y) => on(-(tb[0] + tb[2]) / 2 * tw, y - tb[3] * tw, 0, tw, tw, () => place(tub));
  for (const [i, f, j] of [[0, 'smile', ({ w, h, L }) => ({ fx: -w - L * .3, fy: h - L * .1, nx: w + L * .36, ny: h - L * .3, hN: 'open', hF: 'flat', bend: -1, bendN: 1 })], [1, 'joy', ({ w, h, L }) => ({ fx: -w - L * .36, fy: h - L * .44, nx: w + L * .3, ny: h - L * .05, hF: 'open', hN: 'flat', bend: -1, bendN: 1, hr: -6 })]]) add('bath' + i, [...frame(() => on(0, 0, 0, 1, 1, () => { const all = P('puffs', 'L', 'stand', f, j, { only: 1 }), c = cast({ preset: 'puffs', facing: 'left' }); on(0, pose(c, 'stand').base * c.small - 232, 0, 1, 1, () => place(all)); })), ...frame(() => tubAt(0))]);
  const stool = propFrame('stool'), sb = bounds(stool); add('washtub', [...frame(() => on(-(sb[0] + sb[2]) / 2 * 1.3, -sb[3], 0, 1.3, 1, () => place(stool))), ...frame(() => tubAt(-(sb[3] - sb[1]) + 8))]);
  add('C_ball0', P('puffs', 'L', 'stand', 'joy', both(.4, .45, { hF: 'up', hN: 'up', rF: 170, rN: 180 }))); add('C_ball1', P('puffs', 'L', 'cheer', 'joy', () => ({ hF: 'open', hN: 'open', up: 14 }), {}));
  const cup = propFrame('cup'), ub = bounds(cup), mug = (r, x, y) => on(x, y, r, .55, .55, () => on(-(ub[0] + ub[2]) / 2, -(ub[1] + ub[3]) / 2, 0, 1, 1, () => place(cup)));
  add('C_cup', P('puffs', 'L', 'stand', 'smile', both(.42, .36), { over: ({ w, h, L }) => mug(0, -w - L * .42 - 14, h + L * .3) })); add('C_tip', P('puffs', 'L', 'stand', 'surprised', both(.56, .4, { lean: -6 }), { over: ({ w, h, L }) => mug(-112, -w - L * .56 - 18, h + L * .42) })); add('C_oh', P('puffs', 'L', 'stand', 'unsure', both(.3, .6, { hr: -10 }), { over: ({ w, h, L }) => mug(-100, -w - L * .3 - 12, h + L * .62) }));
  for (const i of [0, 1]) add('B_wipe' + i, P('lowcut', 'L', 'stand', 'neutral', ({ w, h, L, hip, q, leg }) => ({ sit: 0, base: q + (leg[0] + leg[1]) * .62, lx: -hip + 12, ly: q + (leg[0] + leg[1]) * .56, rx: hip + 40, ry: q + (leg[0] + leg[1]) * .56, kF: 1, kN: 1, lean: -38, hr: 6, fx: -w - L * (i ? 1.0 : .72), fy: h + L * 1.22, nx: -w * .4, ny: h + L * .9, hF: 'flat', bend: 1, bendN: -1 }), { over: ({ w, h, L }) => it('rag', -w - L * (i ? 1.0 : .72) - 10, h + L * 1.24, 0, 1) })); add('B_done', P('lowcut', 'L', 'stand', 'joy', reach(.4, .4, { hF: 'grip' }), { over: ({ w, h, L }) => it('rag', -w - L * .4 - 8, h + L * .44, 0, .9) }));
  const sit = { under: (d, p) => on(12, p.base, 0, .9, .82, () => on(-(sb[0] + sb[2]) / 2, -sb[3], 0, 1, 1, () => place(stool))) }; add('A_stool0', P('beads', 'L', 'sit', 'smile', null, sit)); add('A_stool1', P('beads', 'L', 'sit', 'puffed', null, sit)); add('C_stool0', P('puffs', 'R', 'sit', 'smile', null, sit)); add('C_stool1', P('puffs', 'R', 'sit', 'unsure', reach(.5, .5), sit));
  add('C_look', P('puffs', 'L', 'stand', 'smile', () => ({ hr: 9 }))); add('C_glad', P('puffs', 'L', 'stand', 'joy', () => ({ hr: 6 }))); add('C_floor', P('puffs', 'L', 'floor', 'smile')); add('A_sofa', P('beads', 'R', 'sit', 'smile')); add('A_sofa1', P('beads', 'R', 'sit', 'joy')); add('B_floor', P('lowcut', 'R', 'floor', 'smile')); add('B_floor1', P('lowcut', 'R', 'floor', 'joy', () => ({ hr: -4 }))); add('C_floorR', P('puffs', 'R', 'floor', 'smile'));
  // animals
  add('dog_curl', beastAt('laneDog', 'sleep', 300)); add('dog_curl1', beastAt('laneDog', 'sleep', 300, 1, { rot: 1 })); add('dog_stand', beastAt('laneDog', null, 0, -1)); add('dog_sit', beastAt('laneDog', 'sit', 200, -1)); add('dog_bark', [...beastAt('laneDog', null, 0, -1, { hr: -16, up: 10, tail: 14 }), ...frame(() => on(0, 0, 0, -1, 1, () => it('barks', -150, -170, 10, .9)))]);
  const hen = (n, act, ms, flip) => { const f = beastAt('hen', act, ms, flip), b = bounds(beastAt('hen', null, 0, flip)); out[n] = { items: f, k: .62, ox: (b[0] + b[2]) / 2, oy: 336 }; }; hen('hen0', null, 0, 1); hen('hen1', 'chomp', 100, 1); hen('henL0', null, 0, -1); hen('henL1', 'chomp', 100, -1);
  add('bird0', one('birdA'), { k: .8 }); add('bird1', one('birdB'), { k: .8 }); out.bird0.oy = out.bird1.oy = 40;
  // things
  const R = plateFrame('iresi_rice'), pl = bounds(R); for (const [i, n] of [[0, 'steamA'], [1, 'steamB']]) add('rice' + i, [...frame(() => on(-(pl[0] + pl[2]) / 2 * 1.5, -pl[3] * .95, 0, 1.5, .95, () => place(R))), ...frame(() => it(n, 0, -64, 0, .85))]);
  add('steam0', one('steamA')); add('steam1', one('steamB')); add('pillow', pil, { foot: 1, k: 1.1 }); add('ball', propFrame('ball'), { foot: 1, k: 1.7 }); add('shoes', propFrame('shoes'), { foot: 1, k: 1 }); add('broom', one('broom'), { foot: 1, k: 1.3 });
  add('muddy', propFrame('muddyPinafore'), { foot: 1, k: 1.45 }); add('dress', one('dress'), { foot: 1, k: 1.7 }); add('shirt', one('shirt'), { foot: 1, k: 1.7 });
  return out;
}
/** -> { canvas, FR: { name: { w, h, x0, y0 (metres from the foot), uv } }, alpha(u, v) } */
export function paintFigures(size = 2048) {
  const all = Object.entries(list()).map(([n, f]) => ({ n, ...f, b: bounds(f.items) })).sort((a, b) => (b.b[3] - b.b[1]) * b.k - (a.b[3] - a.b[1]) * a.k), S = 2 * size; let k = .76, spots;
  for (; !spots; k -= .01) { const s = []; let x = 0, y = 0, row = 0, ok = true; for (const f of all) { const w = Math.ceil((f.b[2] - f.b[0]) * f.k * k) + 6, h = Math.ceil((f.b[3] - f.b[1]) * f.k * k) + 6; if (x + w > S) { x = 0; y += row; row = 0; } if (y + h > size) { ok = false; break; } s.push([f, x, y, w, h]); x += w; row = Math.max(row, h); } if (ok) spots = s; }
  k += .01; const canvas = document.createElement('canvas'); canvas.width = S; canvas.height = size; const x = canvas.getContext('2d', { willReadFrequently: true }), FR = {};
  for (const [f, X, Y, w, h] of spots) { x.save(); x.beginPath(); x.rect(X + 1, Y + 1, w - 2, h - 2); x.clip(); x.translate(X + 3 - f.b[0] * f.k * k, Y + 3 - f.b[1] * f.k * k); x.scale(f.k * k, f.k * k); paintFrame(x, f.items, Math.round(f.k * k * 20) / 20); x.restore();
    const q = f.k * M; FR[f.n] = { w: (f.b[2] - f.b[0]) * q, h: (f.b[3] - f.b[1]) * q, x0: (f.b[0] - f.ox) * q, y0: (f.oy - f.b[3]) * q, uv: [(X + 3) / S, 1 - (Y + h - 3) / size, (X + w - 3) / S, 1 - (Y + 3) / size] }; }
  return { canvas, FR, k, clear: (u, v) => x.getImageData(Math.min(S - 1, u * S | 0), Math.min(size - 1, (1 - v) * size | 0), 1, 1).data[3] < 90 };
}

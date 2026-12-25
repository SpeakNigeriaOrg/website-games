// The wall colours of the house and the cloth that goes with each. Used by build.mjs only: the page is given the finished colours in house.json.
// Every wall is made from the eight tins of paint/brush.js. Their hues are walked in a ring, tin to tin, and each stop is cut with the house's cream until it is as light as a painted
// wall. Mixing goes by hue, not through the middle, because blue and red stirred together make grey. No chance in it: the same tins always give the same walls.
import fs from 'node:fs'; import vm from 'node:vm';
const T = vm.runInNewContext(fs.readFileSync(new URL('./paint/brush.js', import.meta.url), 'utf8') + '\n;({ ...T })');

// ---- OKLab: distances in it are distances to the eye
const lin = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), gam = (v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
export const lab = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const hex = ([L, A, B]) => { const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3; return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map((v) => Math.round(255 * Math.min(1, Math.max(0, gam(Math.max(0, v))))).toString(16).padStart(2, '0')).join(''); };
export const apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));

// ---- the walls
const RING = [['red', 'earth', [0, .5]], ['earth', 'yellow', [0, .34, .67]], ['yellow', 'green', [0, .22, .5, .75]], ['green', 'blue', [0, .25, .5, .75]], ['blue', 'red', [0, .22, .85]]]; // from tin to tin, and where to stop on the way: seldom between blue and red, where the lilacs are, which no tin holds
const LIGHT = [.69, .76, .83], STRONG = [.1, .09, .07], CLOSEST = .036; // how light a wall may be, how much colour it holds at each, and the least the eye must tell two walls apart by
const hue = (t) => { const [, a, b] = lab(T[t]); return Math.atan2(b, a) * 180 / Math.PI; };
function walls() {
  const cream = lab(T.white), out = [];
  for (const [p, q, stops] of RING) for (const at of stops) { const a = hue(p), turn = (hue(q) - a + 360) % 360, h = (a + turn * at) * Math.PI / 180, warm = .5 + .5 * Math.cos(h - 1.2);
    LIGHT.forEach((L, k) => { if (!k && h > 1.5 && h < 2.3) return; /* a deep yellow-green is mud */ const C = STRONG[k] * (.62 + .5 * warm), cut = .18; const c = hex([L, C * Math.cos(h) + cream[1] * cut, C * Math.sin(h) + cream[2] * cut]); if (out.every((d) => apart(c, d) >= CLOSEST)) out.push(c); }); }
  return out;
}
export const WALLS = walls();

// ---- the cloths, in the order of paint/sheet.js, each with the one colour it comes to when seen from across the room. Measured from the cloths; the check space_words_all measures them again.
export const CLOTHS = Object.entries({ wheels: '#bebaaf', fans: '#668192', adire: '#4d5e8c', gingred: '#ca9382', feather: '#c2993c', keys: '#436c91', lattice: '#b34627', plaid: '#98a0a7', comb: '#839881', lozenge: '#404e73', oniko: '#3a4b7f', school: '#ccc2a4', gingham: '#96aab9', sanyan: '#c9a999', alaari: '#c07c59', etu: '#688aae' });

// ---- a wall and a cloth for every room
const SHOWS = .085, DOOR = .085, STEP = .045; // a cloth stands out from its own wall by this much; the walls on the two sides of a door should be this far apart; rooms two doors apart, this
/**
 * near: Map room -> Set of the rooms it has a door to or from, in a fixed order. Gives Map room -> [wall, cloth].
 * Always: no two rooms of the house have the same pair, and no two joined by a door have the same wall. As far as it can be had: their walls are plainly different and so are their cloths
 * (a long word puts a dozen rooms in reach of each other, so not every pair of neighbours can differ in both; one that is close in the one differs in the other).
 */
export function dress(near) {
  const all = WALLS.flatMap((w, i) => CLOTHS.flatMap(([, c], j) => (apart(w, c) >= SHOWS ? [[i, j]] : []))), far = WALLS.map((a) => WALLS.map((b) => apart(a, b))), got = new Map(), used = new Set(), walls = WALLS.map(() => 0), cloths = CLOTHS.map(() => 0);
  const rooms = [...near.keys()].sort((a, b) => near.get(b).size - near.get(a).size), beyond = new Map(rooms.map((r) => [r, [...new Set([...near.get(r)].flatMap((q) => [...near.get(q)]))].filter((q) => q !== r && !near.get(r).has(q))]));
  if (all.length < rooms.length) throw new Error(`${rooms.length} rooms and only ${all.length} pairs of wall and cloth: add a stop to RING, or a cloth`);
  const cost = (r, [i, j]) => { let n = walls[i] * .06 + cloths[j] * .04; for (const q of near.get(r)) { const g = got.get(q); if (!g) continue; if (g[0] === i) return Infinity; const close = Math.max(0, 1 - far[g[0]][i] / DOOR); n += close * 2 + (g[1] === j ? 1 + close * 6 : 0); } for (const q of beyond.get(r)) { const g = got.get(q); if (g && far[g[0]][i] < STEP) n += .1; } return n; };
  const off = (r) => { const g = got.get(r); if (g) { got.delete(r); used.delete(g.join(' ')); walls[g[0]]--; cloths[g[1]]--; } return g; }, put = (r, p) => { got.set(r, p); used.add(p.join(' ')); walls[p[0]]++; cloths[p[1]]++; };
  // Once round, the rooms with most doors first; then round again, each room looking for something better, until none finds it
  for (let round = 0, moved = true; moved && round < 60; round++) { moved = false; for (const r of rooms) { const was = off(r); let best = was, n = was ? cost(r, was) : Infinity; for (const p of all) { if (used.has(p.join(' '))) continue; const c = cost(r, p); if (c < n - 1e-6) { n = c; best = p; } } if (!best) throw new Error(`no wall left for ${r.id ?? r}, which has ${near.get(r).size} rooms next to it: add a stop to RING`); put(r, best); moved ||= best !== was; } }
  return got;
}
/** What came of it: how many doors there are, the least the walls on two sides of one differ, and how many doors have the same cloth on both sides. */
export function judge(near, got) { let doors = 0, least = 9, plain = 0, same = 0; for (const [r, l] of near) for (const q of l) { const [a, b] = got.get(r), [c, d] = got.get(q), n = apart(WALLS[a], WALLS[c]); doors += .5; least = Math.min(least, n); if (n >= DOOR) plain += .5; if (b === d) same += .5; } return { doors, least: +least.toFixed(3), plain, same, pairs: new Set([...got.values()].map(String)).size }; }

// The street Okada Dash rides down: three lanes, a drain and a wide pavement each side, and houses set back behind it. Every house front is shut, so the only goods in sight are a shop's.
import { Build, Fr, gl, gd, rn, rg, pick, reseedK, face } from '../road/kit.js';
import { RECIPES, WALL as C, prop, rib, tar, con, EARTH as earth } from '../road/world.js';
export const LANE = 2.1, ROAD = 3.3, CH = 26, N = 6, BACK = 3.5, KERB = 4.05; // BACK: how much further back the houses stand than in the kit's narrow street
const K = T.black;
const ROWS = [ // [left], [right]: recipe, length, how it is painted
  [[['storey', 11.4, { wall: C.cream, low: C.grime, shops: ['shop', 'door', 'clothshop'] }], ['bungalow', 13.4, { wall: C.ochre, row: ['door', 'shutter', 'shutter', 'door', 'shutter'] }]], [['bungalow', 8, { wall: C.mint, roof: 'zinc', row: ['shutter', 'door', 'shutter'] }], ['rocks', 6, {}], ['arcade', 11, { wall: C.pink, k: 1 }]]],
  [[['compound', 13, { wall: lt(C.cream, .3), house: C.mint, rooftint: '#cfc6c0' }], ['rocks', 7, {}], ['bungalow', 5.3, { wall: C.turq, row: ['door', 'shutter'] }]], [['modern', 11, { wall: lt(C.mint, .1) }], ['storey', 14, { wall: C.pink, low: mix(T.red, K, .35), roof: 'zinc2', shops: ['clothshop', 'door', 'shop'], rail: 'balusters' }]]],
  [[['arcade', 12.8, { wall: C.cream }], ['bungalow', 11.6, { wall: C.sky, low: dk(C.sky, .45), roof: 'zinc', row: ['shutter', 'door', 'shutter', 'door'] }]], [['bungalow', 9, { wall: C.cream, roof: 'zinc', row: ['shutter', 'door', 'shutter'] }], ['compound', 15.6, { wall: lt(C.sky, .5), house: C.cream, rooftint: '#d8b0a4' }]]],
  [[['modern', 11.4, { wall: lt(C.ochre, .45), rooftint: '#c9a8a0' }], ['storey', 13, { wall: C.sky, low: dk(C.sky, .5), shops: ['clothshop', 'door', 'shop'], rail: 'hoops', roof: 'zinc2' }]], [['storey', 12, { wall: C.ochre, low: dk(earth, .4), ac: 1, shops: ['shop', 'door', 'clothshop', 'door'] }], ['rocks', 6, {}], ['bungalow', 6.4, { wall: C.mint, row: ['door', 'shutter'] }]]],
  [[['bungalow', 9.4, { wall: C.mint, roof: 'zinc2', row: ['shutter', 'door', 'shutter'] }], ['storey', 15, { wall: C.pink, low: C.grime, rail: 'balusters', shops: ['clothshop', 'door', 'shop', 'door'], roof: 'zinc' }]], [['arcade', 13, { wall: C.ochre, k: 2 }], ['bungalow', 11.6, { wall: C.pink, row: ['door', 'shutter', 'door', 'shutter'] }]]],
  [[['rocks', 8, {}], ['modern', 16, { wall: lt(C.pink, .2) }]], [['storey', 10, { wall: C.mint, low: mix(T.green, K, .2), rail: 'hoops', ac: 1, shops: ['clothshop', 'door', 'shop'], roof: 'zinc2' }], ['bungalow', 14.6, { wall: C.cream, roof: 'zinc', row: ['shutter', 'door', 'shutter', 'door', 'shutter'] }]]]
];
/** Stretch i: { left, right, poles, ground }. left and right are the kit's houses, to be moved BACK metres out. */
export function stretch(i) {
  const side = (s) => { const b = new Build(); reseedK(977 * (i + 3) + s); let z = -.4; for (const [k, L, o] of ROWS[i][s < 0 ? 0 : 1]) { RECIPES[k](b, s, z - L + (k === 'rocks' ? 0 : .3), z, o); z -= L + .35; } return b; };
  const left = side(-1), right = side(1), P = new Build(), G = new Build(); reseedK(71 * (i + 2)); ground(G); poles(P, i); return { left, right, poles: P, ground: G };
}
function poles(b, i) { // on the left, close to the houses; wires run on to the next stretch and one drops over the road
  const x = -8.35, z = -14, h = 8.2, f = face(b, x - .13, 0, z, 'z'), post = mix(earth, T.grey, .45); f.put('plank', 0, 0, .26, h, { tint: post, uv: [.05, 0, .19, 1], t: 0 }); f.ln(0, 0, 0, h, .04); f.ln(.26, 0, .26, h, .04); f.put('plank', -.75, h - .75, 1.75, .14, { tint: mix(earth, K, .5), uv: [0, .1, 1, .16], t: 0 }); f.frame(-.75, h - .75, 1.75, .14, .03);
  const sag = (p, q, d) => { let a = p; for (let j = 1; j <= 8; j++) { const t = j / 8, c = p.map((v, n) => v + (q[n] - v) * t); c[1] -= Math.sin(t * Math.PI) * d; rib(b, a, c, .028, K, 'solid'); a = c; } }; [-.65, -.1, .8].forEach((e, j) => sag([x + e, h - .58, z], [x + e, h - .58, z - CH], .5 + j * .16)); if (i % 2) sag([x, h - .9, z], [9, 6.6, z - 4], 1);
  prop(b, i % 2 ? 'palm' : 'tree', (i % 3 ? 1 : -1) * 8.9, -25.6, i % 2 ? 4 : 5.2);
}
function ground(G) {
  const L = CH, q = (x0, x1, col) => { for (let i = 0; i < 8; i++) G.q([x0, 0, -L * i / 8], [x1, 0, -L * i / 8], [x1, 0, -L * (i + 1) / 8], [x0, 0, -L * (i + 1) / 8], 'solid', col); };
  const along = (x, w, l, c, cell = 'dry') => { const z = -rg(l / 2 + .1, L - l / 2 - .1); gl(G, x + rg(-.1, .1), z + l / 2, x + rg(-.1, .1), z - l / 2, w, c, cell); };
  for (let i = 0; i < 80; i++) along(rg(-13, 13), rg(.3, .9), rg(1.5, 4), pick([lt(earth, .2), dk(earth, .13), mix(earth, T.white, .12), mix(earth, T.red, .16)]));
  q(-ROAD, ROAD, tar); for (let i = 0; i < 74; i++) along(rg(-ROAD + .2, ROAD - .2), rg(.25, .8), rg(1.6, 5), pick([lt(tar, .14), dk(tar, .14), mix(tar, earth, .3), lt(tar, .08)]));
  for (const s of [-1, 1]) for (let z = -.2; z > -L + 2.4; z -= rg(.9, 1.7)) gl(G, s * (ROAD - rg(-.1, .1)), z, s * (ROAD - rg(-.1, .16)), z - rg(1.4, 2.5), rg(.2, .45), pick([earth, mix(earth, T.white, .12), dk(earth, .1)]), rn() < .5 ? 'brush' : 'dry');
  for (const x of [-LANE / 2, LANE / 2]) for (let z = -1.2; z > -L + 1; z -= 3.25) gl(G, x + rg(-.03, .03), z, x + rg(-.03, .03), z - 1.6, .14, mix(T.white, tar, rg(.05, .3)), 'brush');
  for (let i = 0; i < 2; i++) for (let z = 0; z > -L + .5; z -= 3.7) { const l = Math.min(3.9, L + z), X = -8.65 + .25 + i * .35; gl(G, X, z, X, z - l, 1.1, dk(earth, .42), i ? 'brush' : 'solid'); } // the houses' shade, thrown right
  for (const s of [-1, 1]) { const lo = Math.min(s * 3.5, s * 3.92), hi = Math.max(s * 3.5, s * 3.92); q(lo - .12, hi + .12, con); q(lo, hi, '#17120f'); const o = s < 0 ? [lo, lo + .18] : [hi - .18, hi]; q(...o, dk(con, s < 0 ? .5 : .32)); for (const x of [lo - .12, lo, hi, hi + .12]) for (let i = 0; i < 6; i++) gl(G, x, -L * i / 6 + .03, x + rg(-.02, .02), -L * (i + 1) / 6 - .03, .045, x === lo || x === hi ? K : dk(earth, .5), 'line2'); }
  for (let i = 0; i < 90; i++) { const x = rg(-9, 9); if (Math.abs(x) < 3.2) continue; const s = rg(.04, .13), z = -rg(.8, L - .8); gd(G, 'blob', x + .01, z + .02, s * 1.2, s, dk(earth, .5)); gd(G, 'blob', x, z, s, s * .8, i % 6 ? lt(earth, .4) : T.white); }
}

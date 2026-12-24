// A copy of story/paint/props.js for this film.
// Copied from window/paint/places.js (which copied it from artlab/r3-animated; its STYLE.md holds the rules) and changed here for the story.
// Walls, plants, roofs, windows and tables that the story's places (places.js) are put together from.
'use strict';
const SK = mix(mix(T.grey, T.white, .5), T.blue, .1), MINT = mix(mix(T.green, T.blue, .45), T.white, .6), BUTTER = mix(T.yellow, T.white, .62), PINKW = mix(mix(T.red, T.yellow, .3), T.white, .6), LEAF = mix(T.green, T.yellow, .24), INKC = '#1b1210';
let X0, X1, Y0, TIGHT; // what the screen can see, in stage units; TIGHT: no room above the heads
const seen = (a, b) => b > X0 - 20 && a < X1 + 20;

const leaf = (x, y, l, w, r, col) => { const a = r * .0174533, c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + u * c - v * s, y + u * s + v * c]; g.fillStyle = col; g.beginPath(); g.moveTo(...p(0, 0)); g.lineTo(...p(l * .45, -w)); g.lineTo(...p(l, 0)); g.lineTo(...p(l * .45, w)); g.fill(); };
function bush(x, y, w, h, col, o = {}) { // a clump of leaves: dark mass, then two flat tones of leaf laid on from the light side
  const P = []; const n = 13; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = rr(.86, 1.12); P.push([x + Math.cos(a) * w * k, y + Math.sin(a) * h * k]); } paint(P, dk(col, .42), { coat: .3 });
  const N = Math.round((o.n || 1) * w * h / 26); for (let i = 0; i < N; i++) { const a = rr(0, 6.283), q = Math.sqrt(rnd()) * 1.04, X = x + Math.cos(a) * w * q, Y = y + Math.sin(a) * h * q, lit = (X - x) / w + (Y - y) / h < rr(-.7, .5); leaf(X, Y, rr(6, 11) * (o.s || 1), rr(1.8, 3.2) * (o.s || 1), rr(0, 360), lit ? (o.hi && rnd() < .3 ? o.hi : lt(col, rr(.04, .2))) : dk(col, rr(.1, .3))); }
}
function frond(x, y, l, r, col, n = 9) { at(x, y, 1, r, () => { const p = u => [u * l, l * .34 * u * u]; line([p(0), p(.5), p(1)], dk(col, .45), 2); for (let i = 1; i <= n; i++) { const u = i / n, [a, b] = p(u), q = l * .34 * (1 - Math.abs(u - .4)); for (const s of [-1, 1]) leaf(a, b, q, 2.3, s * 52 + 24 * u, s < 0 ? lt(col, .12) : dk(col, .18)); } }); }
function banana(x, y, h, n = 6) { stroke([[x, y], [x + 2, y - h * .5], [x, y - h]], mix(LEAF, T.earth, .4), 11, { dry: .1 }); for (let i = 0; i < n; i++) { const a = -165 + i * 150 / (n - 1), l = h * rr(.62, .82); at(x, y - h, 1, a, () => { const D = [[0, 0], [l * .3, -l * .13], [l * .75, -l * .1 + l * .06], [l, l * .16, 1], [l * .7, l * .15], [l * .3, l * .1]]; paint(D, i % 2 ? LEAF : lt(LEAF, .16), { dir: 5, bw: 4 }); line([[0, 0], [l * .5, l * .02], [l * .97, l * .15]], lt(LEAF, .45), 1.8); line(D, dk(LEAF, .6), 1.6, { closed: 1 }); }); } }
const flatLeafPot = (x, y, s, kind) => at(x, y, s, 0, () => { if (kind === 'palm') for (const [r, l] of [[-150, 50], [-122, 62], [-96, 66], [-70, 64], [-44, 56], [-20, 46]]) frond(0, -40, l, r, LEAF, 8); else bush(0, -58, 27, 24, kind === 'croton' ? mix(T.red, T.yellow, .3) : LEAF, { hi: kind === 'croton' ? T.yellow : lt(LEAF, .35), s: 1.1 });
  const D = '-19,-40! 19,-40! 14,0! -14,0!'; paint(D, mix(T.earth, T.red, .22), { dir: 88 }); inside(D, () => paint('6,-44! 24,-44! 24,4! 4,4!', dk(mix(T.earth, T.red, .22), .28), { coat: .4 })); R(-22, -47, 44, 9, lt(T.earth, .12), { coat: .3 }); line('-22,-47 22,-47 22,-38 19,-38 14,0 -14,0 -19,-38 -22,-38 -22,-47'.split(' ').map(p => p.split(',').map(Number).concat(1)), INKC, 2); });
function tiles(x, y, w, h, s, a, b) { R(x, y, w, h, a, { coat: .3, k: 0 }); for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) if ((i + j) % 2) R(x + i * s, y + j * s, Math.min(s, w - i * s), Math.min(s, h - j * s), b, { coat: 0, k: .3 }); }
function floorTiles(y0, y1, cx, a, b, n = 5) { R(X0 - 10, y0, X1 - X0 + 20, y1 - y0, a, { coat: .3 }); const row = i => y0 + (y1 - y0) * Math.pow(i / n, 1.7), px = (u, y) => cx + u * (26 + (y - y0) * .62); for (let j = 0; j < n; j++) { const ya = row(j), yb = row(j + 1), m = Math.ceil((X1 - X0) / 26); for (let i = -m; i < m; i++) if ((i + j) & 1) { if (px(i + 1, ya) < X0 && px(i + 1, yb) < X0 || px(i, ya) > X1 && px(i, yb) > X1) continue; paint([[px(i, ya), ya, 1], [px(i + 1, ya), ya, 1], [px(i + 1, yb), yb, 1], [px(i, yb), yb, 1]], b, { coat: 0 }); } } }
function roofline(x0, x1, y, h, col, n) { paint([[x0, y, 1], [x0 + h * .9, y - h, 1], [x1 - h * .9, y - h, 1], [x1, y, 1]], col, { dir: 86 }); for (let i = 1; i < n; i++) { const u = i / n; line([[x0 + (x1 - x0) * u, y], [x0 + h * .9 + (x1 - x0 - h * 1.8) * u, y - h]], dk(col, .22), 1.3, { even: 1 }); } line([[x0, y], [x0 + h * .9, y - h], [x1 - h * .9, y - h], [x1, y]].map(p => [...p, 1]), own(col), 2, { closed: 1 }); }
function pane(x, y, w, h, frame, cur) { R(x - 5, y - 5, w + 10, h + 10, frame, { coat: .2 }); R(x, y, w, h, dk(T.blue, .5), { coat: .3 }); if (cur) { paint([[x, y, 1], [x + w * .44, y, 1], [x + w * .2, y + h * .6], [x + w * .24, y + h, 1], [x, y + h, 1]], cur, { dir: 88 }); paint([[x + w, y, 1], [x + w * .56, y, 1], [x + w * .8, y + h * .6], [x + w * .76, y + h, 1], [x + w, y + h, 1]], cur, { dir: 88 }); } for (const u of [.2, .4, .6, .8]) line([[x + w * u, y], [x + w * u, y + h]], T.white, 1.6, { even: 1 }); for (const v of [.33, .67]) line([[x, y + h * v], [x + w, y + h * v]], T.white, 1.6, { even: 1 }); line(rect(x - 5, y - 5, w + 10, h + 10), dk(frame, .6), 2, { closed: 1, even: 1 }); }
function kerb(x0, x1, y, h) { let i = 0; for (let x = x0; x < x1; x += 30, i++) R(x, y, 30, h, i % 2 ? T.white : T.black, { coat: .2, k: .4 }); line([[x0, y], [x1, y]], INKC, 1.6, { even: 1 }); }

// The table the plates stand on: scrubbed, dry, looked after.
function table(E, H, wood) {
  const D = H - E, rows = [0, .24, .5, .76, 1.05], w = X1 - X0; R(X0 - 10, E - 1, w + 20, D + 20, wood, { dir: 1, bw: 10, coat: 1 });
  for (let i = 0; i < 4; i++) { const a = E + D * rows[i], b = E + D * rows[i + 1], col = [wood, lt(wood, .07), dk(wood, .05), lt(wood, .04)][i]; paint([[X0 - 10, a, 1], [X1 + 10, a + 1, 1], [X1 + 10, b + 1, 1], [X0 - 10, b, 1]], col, { dir: 1, bw: 12, coat: .9 }); for (let j = 0; j < w / 60; j++) { const x = rr(X0 - 40, X1), y = rr(a + 5, b - 5); line([[x, y], [x + rr(30, 80), y + rr(-1.5, 1.5)], [x + rr(90, 180), y + rr(-1, 1)]], j % 2 ? dk(col, .14) : lt(col, .2), rr(.8, 1.5), { t0: .1, t1: 0 }); } if (i) line([[X0 - 10, a], [(X0 + X1) / 2, a + .8], [X1 + 10, a + 1]], dk(wood, .5), 2, { even: 1 }); }
  R(X0 - 10, E - 5, w + 20, 8, lt(wood, .3), { dir: 1, bw: 3 }); line([[X0 - 10, E - 6], [(X0 + X1) / 2, E - 5], [X1 + 10, E - 6]], INKC, 3, { even: 1 }); line([[X0 - 10, E + 4], [X1 + 10, E + 4]], dk(wood, .42), 1.6);
}
// a cloth on a line or a rod, swinging from its top edge
const cloth = (n, w, h, col, pr) => cel(n, [-6, -4, w + 6, h + 8], () => { sheetUp(0, 0, w, h, col, pr); for (const x of [w * .12, w * .88]) R(x - 1.5, -3, 3, 8, T.earth, { coat: 0 }); }, { relief: 1 });
const rings = (a, b) => q => { let r = 0; for (let y = q[1] + 7; y < q[3]; y += 15, r++) for (let x = q[0] + 7 + (r % 2) * 8; x < q[2]; x += 16) { dab(x, y, 5.4, 5.4, a); dab(x, y, 3, 3, b); } };
const bars = (...c) => q => { let i = 0; for (let x = q[0]; x < q[2]; x += 5, i++) R(x, q[1], c[i % c.length][1] || 4, q[3] - q[1], c[i % c.length][0], { coat: 0, k: .3 }); };

// ---- 1. The kitchen window: the goat has come in as far as a goat can ------------------------------------------
const WIN = { x0: 6, x1: 226, y0: 26, y1: 336 }; // the opening; the sill's top is y1
/** The open window in WIN's own units: what is outside, the open bar gate, frame and reveal. Drawn under any transform. */
function kitchenWindow() {
  const { x0, x1, y0, y1 } = WIN;
  // --- through the window: a painted compound wall, the neighbour's roof, a banana tree
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); R(x0, y0, 230, 90, SK, { dir: 3 });
  R(150, 42, 90, 40, PINKW, { coat: .3 }); R(178, 54, 13, 16, dk(T.blue, .4), { coat: 0 }); R(206, 54, 13, 16, dk(T.blue, .4), { coat: 0 }); roofline(136, 262, 46, 17, mix(T.red, T.earth, .4), 13); banana(34, 124, 62, 6);
  R(x0, 88, 230, 128, MINT, { dir: 88, bw: 12, coat: .8 }); R(x0, 82, 230, 9, lt(T.earth, .16), { coat: .4 }); line([[x0, 91], [x1, 91]], dk(T.earth, .5), 1.8, { even: 1 }); line([[x0, 82], [x1, 82]], dk(T.earth, .4), 1.6, { even: 1 });
  kerb(x0 - 8, x1 + 6, 208, 9); R(x0, 217, 230, 130, mix(T.earth, T.white, .36), { dir: 2, coat: .7 }); for (let j = 0; j < 6; j++) { const y = 222 + j * j * 3.4 + j * 5; line([[x0, y], [x1, y]], mix(T.earth, T.white, .12), 1.3, { even: 1 }); for (let i = 0; i < 14; i++) line([[x0 + i * 19 + (j % 2) * 9, y], [x0 + i * 19 + (j % 2) * 9 - 2, y + 7 + j * 6]], mix(T.earth, T.white, .12), 1.1, { even: 1 }); }
  // the bar gate has been left open: that is how it got in
  paint([[x0, y0, 1], [x0 + 22, y0 + 10, 1], [x0 + 22, y1 - 22, 1], [x0, y1, 1]], T.white, { coat: .3 }); paint([[x0 + 1, y0 + 9, 1], [x0 + 17, y0 + 17, 1], [x0 + 17, y1 - 30, 1], [x0 + 1, y1 - 12, 1]], MINT, { coat: 0 }); for (const u of [5, 11]) line([[x0 + u, y0 + 10], [x0 + u, y1 - 16]], T.white, 2, { even: 1 }); for (let y = y0 + 40; y < y1 - 30; y += 46) line([[x0 + 1, y], [x0 + 17, y + 2]], T.white, 2, { even: 1 }); line([[x0 + 22, y0 + 10], [x0 + 22, y1 - 22]], dk(T.grey, .55), 2.2, { even: 1 });
  g.restore();
  // --- frame, reveal and sill
  const fr = mix(T.white, T.grey, .15); R(x0 - 13, y0 - 13, x1 - x0 + 26, 13, fr, { coat: .3 }); R(x0 - 13, y0, 13, y1 - y0, fr, { coat: .3 }); R(x1, y0, 13, y1 - y0, dk(fr, .13), { coat: .3 }); R(x1 - 5, y0, 5, y1 - y0, dk(fr, .34), { coat: 0 }); R(x0, y0, x1 - x0, 5, dk(fr, .4), { coat: 0 });
  line(rect(x0 - 13, y0 - 13, x1 - x0 + 26, y1 - y0 + 14), INKC, 2.8, { closed: 1, even: 1 }); line([[x0, y1, 1], [x0, y0, 1], [x1, y0, 1], [x1, y1, 1]], INKC, 2.2, { even: 1 });
}
function kitchenSill() { const { x0, x1, y1 } = WIN; paint([[x0 - 20, y1 - 1, 1], [x1 + 20, y1 - 1, 1], [x1 + 23, y1 + 10, 1], [x0 - 23, y1 + 10, 1]], lt(T.grey, .45), { dir: 1, coat: .5 }); R(x0 - 23, y1 + 9, x1 - x0 + 46, 6, dk(T.grey, .22), { coat: .2 }); line([[x0 - 20, y1 - 1, 1], [x1 + 20, y1 - 1, 1], [x1 + 23, y1 + 15, 1], [x0 - 23, y1 + 15, 1]], INKC, 2.4, { closed: 1, even: 1 }); }

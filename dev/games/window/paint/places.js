// Copied from artlab/r3-animated/places.js (its STYLE.md holds the rules) and changed here for the game.
// Three places for the same two actors. Everything is written in stage units (the goat's and child's own units), painted once
// into a still canvas; "life" is the two or three small things that move, drawn as cels twelve times a second at most.
// Painter's order: sky, far, middle, near, table. Far things take a dark cut of their own paint as outline, near things take black.
'use strict';
// A sign word goes in exactly as the kit spells it (content.json, display); this turns it into the sign-writer's codes, marks and all.
const kitWord = s => [...s.normalize('NFD').toUpperCase()].map(c => ({ '\u0301': '/', '\u0300': '\\', '\u0323': '.' })[c] ?? c).join('');
const SIGN = kitWord('oúnjẹ'); // kit id ounje_food
const SK = mix(mix(T.grey, T.white, .5), T.blue, .1), MINT = mix(mix(T.green, T.blue, .45), T.white, .6), BUTTER = mix(T.yellow, T.white, .62), PINKW = mix(mix(T.red, T.yellow, .3), T.white, .6), LEAF = mix(T.green, T.yellow, .24), INKC = '#1b1210';
let SIGNX = -1e4; // the sign starts right of this: the home button is in the corner
let X0, X1, Y0, TIGHT; // what the screen can see, in stage units; TIGHT: no room above the heads
const seen = (a, b) => b > X0 - 20 && a < X1 + 20;

function board(x, y, w, hang) { // the painted sign, hung by two cords
  const h = w * .36; if (hang) for (const a of [.14, .86]) line([[x + w * a, y + 3], [x + w * a + 1, y - hang]], T.black, 2, { even: 1 });
  plank(x, y, w, h, -1.4, SIGN, { ground: T.white, face: dk(T.blue, .2), shade: T.red, throw: [9, 8], hi: lt(T.blue, .3), cap: .43, base: .725, wide: 1.2, pad: 22, rust: 0, extra: (W, H) => { for (const [a, b] of [[5, 5], [W - 5, 6], [5, H - 6], [W - 6, H - 5]]) dab(a, b, 1.7, 1.7, T.black); } });
}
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
const kitchen = {
  name: 'Kitchen window', window: true, wood: mix(mix(T.earth, T.yellow, .3), T.grey, .16),
  cels() {
    cel('drape', [-8, -4, 34, 250], () => { const D = '0,0! 26,0! 27,60 20,120 24,190 28,240! 4,244! 6,180 0,110 2,50'; wear(D, lt(T.white, .3), { print: q => { let r = 0; for (let y = q[1] + 10; y < q[3]; y += 21, r++) for (let x = q[0] + 3 + (r % 2) * 9; x < q[2]; x += 18) { dab(x, y, 5, 4.4, lt(T.red, .12)); dab(x, y, 2, 2, T.yellow); } }, folds: ['8,2 9,80 7,160 12,240', '18,2 19,80 15,150 20,238'], fw: 2, line: 2.4 }); });
    cel('headload', [-26, -34, 26, 14], () => { for (const [x, y] of [[-12, -13], [1, -15], [13, -12], [-5, -23], [8, -23]]) { const D = [[x - 8, y - 5], [x, y - 8], [x + 8, y - 5], [x + 8, y + 6, 1], [x - 8, y + 6, 1]]; paint(D, mix(T.earth, T.yellow, .4), { coat: 0 }); line(D, own(T.earth), 1.5, { closed: 1, even: 1 }); } paint('-23,-9! 23,-9! 17,4! -17,4!', T.blue, { coat: 0 }); line('-23,-9 23,-9 17,4 -17,4 -23,-9'.split(' ').map(p => p.split(',').map(Number).concat(1)), own(T.blue), 1.8, { even: 1 }); dab(0, 9, 8.5, 6, T.yellow); dab(0, 13, 6, 5, '#4a2d20'); }, { relief: 0 });
  },
  paint(E, bare) {
    const { x0, x1, y0, y1 } = WIN, wall = BUTTER;
    R(X0 - 10, Y0 - 10, X1 - X0 + 20, E - Y0 + 20, wall, { dir: 86, bw: 16, coat: .6 });
    kitchenWindow();
    // --- tiles under and beside the window, up to a border, then paint
    const ta = lt(T.white, .3), tb = mix(T.blue, T.white, .55); for (const [a, b] of [[X0 - 6, x0 - 13], [x1 + 13, X1 + 6]]) if (b > a) { tiles(a, 250, b - a, E - 250, 20.5, ta, tb); R(a, 242, b - a, 9, T.blue, { coat: .3 }); line([[a, 242], [b, 242]], INKC, 1.6, { even: 1 }); } tiles(x0 - 13, y1 + 14, x1 - x0 + 26, E - y1 - 14, 20.5, ta, tb);
    kitchenSill();
    // --- curtain rod across the top
    line([[x0 - 26, y0 - 20], [x1 + 26, y0 - 20]], INKC, 5, { even: 1 }); line([[x0 - 26, y0 - 21], [x1 + 26, y0 - 21]], T.yellow, 2, { even: 1 }); for (const x of [x0 - 27, x1 + 27]) dab(x, y0 - 20, 5, 5, T.yellow);
    // --- cupboards over the child, blue gloss, with an open shelf of pots
    const cup = (x, y, w, h, n, col = T.blue) => { if (!seen(x, x + w)) return; R(x, y, w, h, col, { dir: 88, coat: .5 }); for (let i = 0; i < n; i++) { const q = w / n; line(rect(x + i * q + 6, y + 6, q - 12, h - 12), dk(col, .35), 1.8, { closed: 1, even: 1 }); line([[x + i * q + (i % 2 ? 11 : q - 11), y + h * .42], [x + i * q + (i % 2 ? 11 : q - 11), y + h * .66]], T.yellow, 3, { even: 1 }); if (i) line([[x + i * q, y], [x + i * q, y + h]], INKC, 2, { even: 1 }); } line(rect(x, y, w, h), INKC, 2.8, { closed: 1, even: 1 }); };
    const cy = TIGHT ? Math.max(Y0 - 60, -70) : -72; cup(262, cy, 226, 78, 4);
    const pot = (x, y, w, h, c, lid) => { R(x - w / 2, y - h, w, h, c, { dir: 88 }); R(x + w * .16, y - h, w * .34, h, dk(c, .3), { coat: .2 }); line(rect(x - w / 2, y - h, w, h), INKC, 2.2, { closed: 1, even: 1 }); line([[x - w / 2 - 6, y - h * .7], [x - w / 2, y - h * .7]], INKC, 3.4); line([[x + w / 2 + 6, y - h * .7], [x + w / 2, y - h * .7]], INKC, 3.4); if (lid) { paint([[x - w / 2 - 2, y - h, 1], [x, y - h - 8], [x + w / 2 + 2, y - h, 1]], lt(c, .2), { coat: .2 }); line([[x - w / 2 - 2, y - h], [x, y - h - 8], [x + w / 2 + 2, y - h]], INKC, 2); dab(x, y - h - 8, 3, 2.6, INKC); } };
    R(262, 6, 226, 46, dk(T.blue, .5), { coat: .3 }); R(258, 52, 234, 6, lt(T.blue, .25), { coat: .2 }); line(rect(258, 6, 234, 52), INKC, 2.6, { closed: 1, even: 1 });
    pot(286, 52, 34, 21, lt(T.grey, .25), 1); for (let i = 0; i < 5; i++) { R(312, 47 - i * 5, 32, 4.4, i % 2 ? T.white : lt(T.blue, .6), { coat: 0, k: .3 }); line([[312, 51.5 - i * 5], [344, 51.5 - i * 5]], INKC, 1.1, { even: 1 }); } pot(366, 52, 22, 27, T.yellow); pot(400, 52, 36, 24, T.red, 1); pot(446, 52, 40, 18, T.white, 1);
    // --- the sign over the window, and a wall clock hung high
    if (bare) return; if (TIGHT) board(Math.max(X0 + 6, x0 - 2, SIGNX), Math.max(Y0 + 4, -2), 104, 0); else board(Math.max(x0 + 22, SIGNX), Y0 + (y0 - 32 - Y0) * .16 , Math.min(176, (y0 - 34 - Y0) / .4), 10);
    // --- wide screens: the rest of the kitchen
    if (seen(-330, -30)) {
      cup(-330, -72, 190, 158, 3); R(-330, 268, 270, 14, dk(T.grey, .5), { dir: 1 }); for (let i = 0; i < 60; i++) dab(rr(-330, -62), rr(269, 281), rr(.7, 1.8), 1, i % 2 ? T.white : T.black); line(rect(-330, 268, 270, 14), INKC, 2.4, { closed: 1, even: 1 }); cup(-330, 282, 268, 100, 4);
      R(-206, 258, 112, 10, T.black, { coat: .2 }); pot(-176, 256, 50, 34, lt(T.grey, .2), 1); pot(-120, 256, 38, 24, T.red, 1); // hob with two pots
      R(-300, 214, 26, 54, lt(T.blue, .7), { coat: .3 }); R(-304, 246, 34, 22, T.white, { coat: .3 }); line(rect(-300, 214, 26, 32), INKC, 2, { closed: 1, even: 1 }); line(rect(-304, 246, 34, 22), INKC, 2, { closed: 1, even: 1 }); // blender
      line([[-128, 128], [-44, 128]], INKC, 3.6, { even: 1 }); for (const [x, l, k] of [[-118, 40, 0], [-98, 46, 1], [-78, 38, 0], [-58, 44, 1]]) { line([[x, 128], [x, 128 + l]], lt(T.grey, .1), 3.4, { even: 1 }); k ? R(x - 7, 128 + l, 14, 17, lt(T.grey, .1), { coat: 0 }) : dab(x, 134 + l, 7.6, 9, lt(T.grey, .1)); if (k) for (const q of [-3, 1]) line([[x + q, 132 + l], [x + q, 142 + l]], INKC, 1.4, { even: 1 }); }
    }
    if (seen(400, 760)) {
      R(520, 40, 118, 340, mix(T.white, T.earth, .2), { coat: .2 }); R(530, 50, 98, 330, MINT, { dir: 88 }); R(530, 300, 98, 80, mix(T.earth, T.red, .3), { dir: 2 }); // doorway to the sitting room
      R(546, 116, 34, 42, T.yellow, { coat: .2 }); R(551, 121, 24, 32, dk(T.blue, .2), { coat: 0 }); dab(563, 133, 5, 6, '#5a3726'); R(556, 140, 14, 12, T.white, { coat: 0 }); paint('540,250! 628,244! 628,330! 540,334!', T.red, { dir: 86 }); paint('552,214 628,208! 628,252! 552,256!', dk(T.red, .2), { dir: 86 }); line('552,256 552,214 628,208', INKC, 2.4); line('540,334 540,250 628,244', INKC, 2.4); line(rect(520, 40, 118, 340), INKC, 2.8, { closed: 1, even: 1 }); line([[530, 372], [530, 50, 1], [628, 50, 1], [628, 372]], INKC, 2, { even: 1 });
      cup(662, 96, 110, 290, 1, T.white); line([[662, 186], [772, 186]], INKC, 2.6, { even: 1 }); // fridge
    }
  },
  life(t) { // the curtain breathes; now and then somebody's bread goes past the compound wall on a head
    const s = Math.sin(t / 900) * 1.6 + Math.sin(t / 370) * .7, lap = 15000, q = (t + 11500) % lap; if (q < 5200) { g.save(); g.beginPath(); g.rect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, 82 - WIN.y0); g.clip(); on(WIN.x0 - 30 + q / 5200 * 280, 74 + (q / 260 & 1), (q / 260 & 1) * 2 - 1, 1, 1, () => put('headload')); g.restore(); }
    on(WIN.x1 + 6, WIN.y0 - 19, s * -.8, 1, .92, () => put('drape')); if (X0 < -14) on(WIN.x0 - 8, WIN.y0 - 19, s * .8, -1, .92, () => put('drape'));
  }
};

// ---- 2. In front of the provisions shop -------------------------------------------------------------------------
const shop = {
  name: 'Provisions shop', wood: mix(mix(T.earth, T.white, .2), T.grey, .15),
  cels() {
    cel('sachets', [-9, -2, 9, 78], () => { line('0,0 0,10', INKC, 1.4, { even: 1 }); for (let i = 0; i < 5; i++) { const c = [T.red, T.yellow, T.red, T.yellow, T.red][i]; R(-7, 6 + i * 13.5, 14, 12.5, c, { coat: 0, k: .5 }); dab(0, 12.5 + i * 13.5, 3.6, 3, T.white); line([[-7, 19 + i * 13.5], [7, 19 + i * 13.5]], INKC, 1.1, { even: 1 }); } line(rect(-7, 6, 14, 67), INKC, 1.5, { closed: 1, even: 1 }); }, { relief: 0 });
    cel('sachetb', [-9, -2, 9, 66], () => { line('0,0 0,10', INKC, 1.4, { even: 1 }); for (let i = 0; i < 4; i++) { R(-6, 6 + i * 13.5, 12, 12.5, i % 2 ? lt(T.green, .3) : lt(T.blue, .3), { coat: 0, k: .5 }); dab(0, 12.5 + i * 13.5, 3, 3, T.white); } line(rect(-6, 6, 12, 54), INKC, 1.5, { closed: 1, even: 1 }); }, { relief: 0 });
    cel('keeper', [-34, -44, 34, 60], () => { const k = ['#6b4330', '#452a1e', '#20120d', '#94644a']; limb('-9,-4! -8,14! 9,14! 9,-4!', k); wear('-28,60! -27,24 -18,12 -6,9 6,9 19,12 28,24 29,60!', PINKW, { sh: '6,4! 10,64! 40,64! 40,4!', line: 2.4, print: q => { for (let i = 0; i < 16; i++) dab(rr(q[0], q[2]), rr(q[1], q[3]), 3, 3, T.red); } }); limb('-14,-22 -14,-8 -7,3 1,6 9,2 14,-9 14,-22 0,-30', k, '6,-32! 6,10! 24,10! 24,-32!'); paint('-18,-19! -14,-34 0,-40 15,-35 19,-20! 0,-25', T.yellow, { coat: .4 }); line('-18,-19 -14,-34 0,-40 15,-35 19,-20 0,-25', INKC, 2, { closed: 1 }); dab(16, -34, 6, 5, T.yellow); for (const x of [-6, 4]) { line([[x - 3, -13], [x, -14.5], [x + 3, -13]], k[2], 1.8); dab(x, -11.6, 1.5, 1.6, k[2]); } line('-3,-6 -1,-5 1,-6', k[2], 1.5); line('-5,-1 -1,.6 4,-1.4', k[2], 1.8); dab(-14.5, -6, 1.8, 1.8, T.white); });
    cel('fan', [-16, -34, 16, 14], () => { const D = '-12,-12 -10,-26 0,-32 10,-26 12,-12 5,-3 -5,-3'; paint(D, mix(T.yellow, T.earth, .35), { dir: 45, bw: 2.4 }); for (let i = -8; i < 10; i += 4) line([[i, -5], [i * 1.1, -28]], dk(T.earth, .2), 1.1, { even: 1 }); line(D, INKC, 1.9, { closed: 1 }); line('0,-3 0,10', T.earth, 3.4, { even: 1 }); dab(0, 9, 5, 4.4, '#6b4330'); }, { relief: 0 });
  },
  paint(E) {
    const base = 296, tq = mix(mix(T.green, T.blue, .55), T.white, .5), g0 = 300;
    R(X0 - 10, Y0 - 10, X1 - X0 + 20, 260 - Y0, SK, { dir: 2 });
    if (seen(-330, -60)) { banana(-210, 150, 96, 7); R(-330, 60, 150, 240, PINKW, { dir: 88 }); roofline(-346, -160, 62, 40, mix(T.red, T.earth, .45), 14); pane(-290, 120, 60, 62, T.white, T.yellow); R(-330, 246, 150, 54, mix(T.red, T.earth, .5), { coat: .4 }); R(-180, 150, 130, 150, BUTTER, { dir: 88 }); R(-184, 142, 138, 9, lt(T.earth, .1), { coat: .3 }); flatLeafPot(-92, base, 1.15, 'croton'); flatLeafPot(-140, base, 1.3, 'palm'); }
    if (seen(420, 760)) { R(420, 40, 350, 260, BUTTER, { dir: 88 }); roofline(404, 800, 44, 36, lt(T.blue, .15), 24); pane(640, 120, 70, 70, T.white, T.red); R(480, 112, 78, 188, dk(T.green, .1), { dir: 88 }); line([[519, 112], [519, 300]], INKC, 2.2, { even: 1 }); line(rect(480, 112, 78, 188), INKC, 2.6, { closed: 1, even: 1 }); R(420, 256, 350, 44, mix(T.red, T.earth, .5), { coat: .4 }); flatLeafPot(448, base + 2, 1.2, 'palm'); flatLeafPot(600, base + 2, 1.1, 'croton'); }
    // --- the shop: turquoise boards below, a wide hatch with the goods above
    const x0 = -36, x1 = 404; R(x0, -40, x1 - x0, base + 40, tq, { dir: 88, bw: 12, coat: .7 });
    for (let x = x0 + 26; x < x1; x += 27) line([[x, 104], [x + rr(-1, 1), base]], dk(tq, .24), 1.6, { even: 1 });
    const hx = -8, hw = 376, hy = -14, hb = 90; R(hx, hy, hw, hb - hy, mix(T.blue, T.black, .62), { coat: .5 });
    const cols = [T.red, T.yellow, lt(T.green, .3), T.white, lt(T.blue, .35), mix(T.earth, T.yellow, .4), PINK, T.blue]; let q = 0;
    const row1 = (y, h0) => { let x = hx + 7; while (x < hx + hw - 12) { const kind = q++ % 6, c = cols[(q * 3) % 8], c2 = cols[(q * 5 + 2) % 8], n = 2 + q % 3, w = [12, 17, 9, 24, 15, 11][kind], h = h0 * [.72, .95, .98, .62, .8, .9][kind]; for (let i = 0; i < n && x < hx + hw - w; i++, x += w + 1.4) { if (kind === 2) { R(x + 2, y - h, w - 4, 6, c2, { coat: 0, k: .3 }); paint([[x + 2, y - h + 5, 1], [x + w - 2, y - h + 5, 1], [x + w, y - h * .62], [x + w, y, 1], [x, y, 1], [x, y - h * .62]], c, { coat: 0 }); } else if (kind === 3) paint([[x, y, 1], [x + 1, y - h * .7], [x + w * .5, y - h], [x + w - 1, y - h * .7], [x + w, y, 1]], mix(T.earth, T.yellow, .4), { coat: 0 }); else R(x, y - h, w, h, c, { coat: 0, k: .5 }); if (kind !== 3) R(x + 1.5, y - h * .55, w - 3, h * .26, c === c2 ? T.white : c2, { coat: 0, k: .3 }); line([[x + w, y - h + 3], [x + w, y]], INKC, 1.4, { even: 1 }); } x += 5; } };
    for (const y of [18, 53, hb - 2]) { row1(y, 29); R(hx, y, hw, 4.5, mix(T.earth, T.white, .2), { coat: .2 }); line([[hx, y + 4.5], [hx + hw, y + 4.5]], INKC, 1.8, { even: 1 }); }
    R(298, hy, 62, hb - hy, mix(T.blue, T.black, .56), { coat: .3 }); // where she sits
    for (const x of [hx - 8, 288, hx + hw]) { R(x, hy - 26, 9, hb - hy + 26, lt(tq, .25), { dir: 88 }); line([[x, hy], [x, hb]], INKC, 1.8, { even: 1 }); line([[x + 9, hy], [x + 9, hb]], INKC, 2, { even: 1 }); }
    R(x0 - 6, hb, x1 - x0 + 12, 11, lt(T.earth, .3), { dir: 1 }); line([[x0 - 6, hb], [x1 + 6, hb]], INKC, 2, { even: 1 }); line([[x0 - 6, hb + 11], [x1 + 6, hb + 11]], INKC, 2.4, { even: 1 }); R(x0, hb + 12, x1 - x0, 6, dk(tq, .3), { coat: 0 });
    R(x0, base - 24, x1 - x0, 24, dk(T.blue, .15), { dir: 1, coat: .4 }); line([[x0, base - 24], [x1, base - 24]], INKC, 1.6, { even: 1 }); for (const x of [x0, x1]) line([[x, -30], [x, base]], INKC, 3, { even: 1 });
    // --- awning in two paints, and the name board over it
    const ay = TIGHT ? Y0 - 30 : hy - 4; for (let x = x0 - 12, i = 0; x < x1 + 12; x += 21, i++) paint([[x + (184 - x) * .05, ay - 30, 1], [x + 21 + (163 - x) * .05, ay - 30, 1], [x + 21, ay, 1], [x + 17, ay + 9], [x + 10, ay + 12], [x + 4, ay + 9], [x, ay, 1]], i % 2 ? T.white : T.red, { dir: 88, coat: .3 }); const sc = []; for (let x = x0 - 12; x < x1 + 12; x += 21) sc.push([x, ay + 1, 1], [x + 4, ay + 9], [x + 10, ay + 12], [x + 17, ay + 9]); line(sc, INKC, 2.2, { even: 1 }); line([[x0 - 2, ay - 30], [x1 - 2, ay - 30]], INKC, 2.4, { even: 1 });
    if (TIGHT) board(Math.max(X0 + 6, 4, SIGNX), Y0 + 5, 104, 0); else board(Math.max(16, SIGNX), Math.max(Y0 + 6, ay - 64), 160, 0);
    // --- forecourt: interlocking blocks in three colours, swept
    R(X0 - 10, base, X1 - X0 + 20, E - base + 6, mix(T.earth, T.white, .3), { dir: 2 }); for (let j = 0, y = base + 1; y < E; j++) { const h = 6 + j * 2.4; for (let x = X0 - 40 + (j % 2) * 12, i = 0; x < X1 + 30; x += 25, i++) R(x, y, 23.5, h - 1.6, [mix(T.earth, T.red, .3), lt(T.yellow, .28), lt(T.grey, .1)][((i >> 1) + j) % 3], { coat: 0, k: .6 }); y += h; }
    // crates of empties, stacked at the edges
    const crate = (x, y, c) => { R(x, y - 26, 48, 26, c, { dir: 1, coat: .4 }); for (let i = 0; i < 4; i++) { R(x + 4 + i * 11, y - 33, 7, 9, mix(T.green, T.black, .2), { coat: 0 }); } for (const v of [-18, -9]) line([[x + 3, y + v], [x + 45, y + v]], dk(c, .4), 2, { even: 1 }); line(rect(x, y - 26, 48, 26), INKC, 2.4, { closed: 1, even: 1 }); };
    crate(-34, 330, T.red); crate(-34, 303, T.yellow); crate(-32, 276, T.red); crate(350, 332, T.yellow); crate(351, 305, lt(T.green, .2)); if (seen(-330, -60)) { crate(-290, 336, lt(T.green, .2)); crate(-240, 338, T.red); }
  },
  life(t) { const f = Math.sin(t / 210); on(330, 32, 0, 1, 1, () => { g.save(); g.beginPath(); g.rect(-34, -46, 68, 104); g.clip(); put('keeper'); g.restore(); }); on(352, 72, f * 13 - 14, 1, 1, () => put('fan')); const s = Math.sin(t / 800) * 2.4; for (const [n, x, k] of [['sachets', 200, 1], ['sachetb', 222, .7], ['sachets', 280, .8], ...(TIGHT ? [] : [['sachetb', 10, 1], ['sachets', -10, .6]])]) on(x, TIGHT ? Y0 - 16 : -12, s * k, 1, 1, () => put(n)); }
};

// ---- 3. The garden side of a family bungalow ---------------------------------------------------------------------
const garden = {
  name: 'Garden side', wood: mix(mix(T.earth, T.red, .12), T.white, .1),
  cels() {
    cloth('wash1', 46, 62, T.blue, rings(T.white, T.blue)); cloth('wash2', 40, 54, T.red, bars([T.red, 5], [T.white, 2], [mix(T.red, T.black, .4), 5], [T.yellow, 2])); cloth('wash4', 52, 66, lt(T.yellow, .1), rings(T.red, T.yellow)); cel('wash3', [-8, -4, 44, 50], () => { shirtUp(2, 2, 32, 42, T.white); });
    cel('lizard', [-32, -16, 30, 8], () => { const b = mix(T.blue, T.black, .5), o = mix(T.red, T.yellow, .45); paint('-2,-7 10,-8 14,-3 8,1 -6,1 -10,-3', b, { coat: 0 }); paint('10,-8 17,-12 25,-10 27,-6 22,-3 13,-3', o, { coat: 0 }); stroke('-7,-2 -18,0 -24,3', b, 4, { dry: .1 }); stroke('-22,2 -30,1', o, 3, { dry: .1 }); for (const p of ['-4,0 -8,3 -5,5', '8,-1 12,3 9,5']) line(p, b, 2.4); dab(22, -8, 1.1, 1.1, INKC); line('-10,-3 -2,-7 10,-8 17,-12 25,-10 27,-6 22,-3', INKC, 1.5); }, { relief: 0 });
  },
  paint(E) {
    const wall = lt(T.white, .3), top = 74, base = 268, grass = mix(LEAF, T.yellow, .16);
    R(X0 - 10, Y0 - 10, X1 - X0 + 20, 140 - Y0, SK, { dir: 2, coat: .7 });
    // --- far: a granite hill, roofs going up it
    paint('150,90 190,40 236,14 290,6 340,22 380,54 440,92', mix(T.grey, T.earth, .3), { dir: 60, bw: 9 }); line('150,90 190,40 236,14 290,6 340,22 380,54 440,92', dk(T.grey, .4), 2); for (const [x, y] of [[262, 24], [300, 34]]) line([[x, y], [x - 12, y + 26], [x - 10, y + 44]], dk(T.grey, .28), 1.6);
    for (const [x, y, w, c] of [[196, 46, 54, mix(T.red, T.earth, .5)], [250, 54, 60, mix(T.earth, T.black, .15)], [214, 64, 62, lt(T.blue, .2)], [286, 66, 66, mix(T.red, T.earth, .4)], [352, 62, 70, mix(T.earth, T.red, .3)], [150, 66, 58, mix(T.earth, T.white, .1)]]) { R(x + 5, y, w - 10, 20, [BUTTER, PINKW, T.white][x % 3], { coat: .2 }); for (const q of [.3, .65]) R(x + w * q, y + 4, 6, 7, dk(T.blue, .4), { coat: 0 }); roofline(x, x + w, y + 1, 12, c, 8); }
    if (seen(-330, -60)) { banana(-60, 130, 84, 7); R(-330, 30, 220, 250, BUTTER, { dir: 88 }); roofline(-356, -90, 34, 60, mix(T.earth, T.black, .3), 20); pane(-280, 96, 74, 70, T.white, T.blue); R(-330, 226, 220, 50, mix(T.red, T.earth, .45), { coat: .4 }); line([[-110, 34], [-110, 280]], INKC, 2.6, { even: 1 }); }
    if (seen(430, 760)) { bush(560, 40, 66, 50, LEAF); bush(700, 30, 80, 60, mix(LEAF, T.green, .5)); }
    // --- the tank on its tower
    at(TIGHT ? 334 : 328, 0, 1, 0, () => { for (const [a, b] of [[-17, -21], [17, 21]]) line([[a, -6], [b, 84]], dk(T.blue, .25), 3.4, { even: 1 }); line('-18,20 19,46 -20,70', dk(T.blue, .25), 2, { even: 1 }); line('18,20 -19,46 20,70', dk(T.blue, .25), 2, { even: 1 }); R(-23, -8, 46, 5, dk(T.blue, .3), { coat: 0 }); const D = '-19,-8! -20,-44! -14,-52 14,-52 20,-44! 19,-8!'; paint(D, T.black, { dir: 88 }); for (const y of [-38, -28, -18]) line([[-20, y], [0, y + 2], [20, y]], mix(T.black, T.grey, .3), 1.8, { even: 1 }); stroke('-13,-42 -13,-12', mix(T.black, T.grey, .4), 4, { dry: .4 }); R(-7, -57, 14, 5, T.black, { coat: 0 }); });
    // --- mango tree, heavy with fruit, over the hedge
    stroke('18,150 24,90 14,30', dk(T.earth, .4), 20, { dry: .05 }); stroke('22,80 50,40 74,20', dk(T.earth, .4), 9, { dry: .1 }); const my = TIGHT ? -34 : -30; bush(20, my, 92, 52, mix(LEAF, T.green, .4), { s: 1.35 }); bush(96, my + 12, 52, 34, LEAF, { s: 1.3 }); for (const [x, y] of [[70, my + 50], [92, my + 58], [112, my + 46], [134, my + 36], [30, my + 60], [6, my + 52], [52, my + 62]]) { line([[x, y - 14], [x, y - 5]], dk(LEAF, .4), 1.5, { even: 1 }); paint([[x, y - 7], [x + 6, y], [x + 3, y + 9], [x - 4, y + 7], [x - 6, y - 1]], mix(T.yellow, T.red, .22), { coat: 0 }); line([[x, y - 7], [x + 6, y], [x + 3, y + 9], [x - 4, y + 7], [x - 6, y - 1]], own(T.yellow), 1.5, { closed: 1, even: 1 }); }
    // --- cream compound wall with a pierced course along the top, coped in clay
    R(X0 - 10, top, X1 - X0 + 20, base - top, wall, { dir: 86, bw: 14, coat: .6 }); R(X0 - 10, top - 7, X1 - X0 + 20, 9, mix(T.earth, T.red, .25), { coat: .4 }); line([[X0 - 10, top - 7], [X1 + 10, top - 7]], INKC, 1.8, { even: 1 }); line([[X0 - 10, top + 2], [X1 + 10, top + 2]], INKC, 1.8, { even: 1 });
    for (let x = 206 - Math.ceil((206 - X0) / 25) * 25; x < X1 + 20; x += 25) { R(x + 1, top + 4, 23, 23, mix(LEAF, T.black, .2), { coat: 0 }); line(ell(9.6, 1, 12, x + 12.5, top + 15.5), mix(T.earth, T.red, .2), 4.4, { closed: 1, even: 1 }); for (const [a, b] of [[1, 4], [24, 4], [1, 27], [24, 27]]) dab(x + a, top + b, 3.4, 3.4, mix(T.earth, T.red, .2)); } line([[X0 - 10, top + 29], [X1 + 10, top + 29]], dk(T.earth, .3), 1.8, { even: 1 });
    R(X0 - 10, 236, X1 - X0 + 20, base - 236, mix(T.blue, T.white, .35), { dir: 1, coat: .5 }); line([[X0 - 10, 236], [X1 + 10, 236]], dk(T.blue, .3), 1.8, { even: 1 });
    // --- clipped hedge behind the goat
    const H1 = 212, hd = mix(LEAF, T.green, .3); const D = [[X0 - 20, 108, 1], [40, 105], [120, 108], [H1 - 8, 105], [H1, 114], [H1 + 2, 200], [H1 - 2, base + 6, 1], [X0 - 20, base + 6, 1]]; if (X0 < -110) D[0][0] = D[7][0] = -112; paint(D, dk(hd, .16), { dir: 80, bw: 10 }); inside(D, () => { for (let i = 0; i < 520; i++) { const x = rr(Math.max(X0 - 10, -112), H1), y = rr(104, base); leaf(x, y, rr(5, 9), rr(1.6, 2.6), rr(0, 360), y < 120 + rr(0, 14) ? lt(hd, rr(.12, .26)) : i % 3 ? hd : dk(hd, .3)); } }); line(D, own(hd), 2.2, { closed: 1 });
    // --- grass strip, stepping slabs, pots
    R(X0 - 10, base, X1 - X0 + 20, E - base + 8, grass, { dir: 2, coat: .8 }); for (let i = 0; i < (X1 - X0) / 3; i++) leaf(rr(X0, X1), rr(base + 6, E), rr(5, 10), 1.3, rr(-110, -70), i % 2 ? lt(grass, .16) : dk(grass, .2)); for (let x = X0 - 10 - (X0 % 74), i = 0; x < X1 + 20; x += 74, i++) { const y = 306 + (i % 2) * 5; paint([[x + 4, y, 1], [x + 60, y - 2, 1], [x + 66, y + 22, 1], [x, y + 24, 1]], lt(T.grey, .3), { dir: 2, coat: .4 }); line([[x + 4, y, 1], [x + 60, y - 2, 1], [x + 66, y + 22, 1], [x, y + 24, 1]], dk(T.grey, .5), 1.8, { closed: 1 }); }
    for (const [x, y, s, k] of [[206, 318, 1.05, 'croton'], [364, 300, 1.1, 'palm'], [-60, 318, 1.2, 'croton'], [450, 310, 1.2, 'croton'], [-150, 312, 1.4, 'palm'], [690, 316, 1.3, 'palm']]) if (seen(x - 40, x + 40)) flatLeafPot(x, y, s, k);
    if (seen(440, 760)) { R(530, 92, 118, 190, T.blue, { dir: 88 }); for (let i = 0; i < 8; i++) line([[537 + i * 15, 98], [537 + i * 15, 278]], dk(T.blue, .3), 2, { even: 1 }); for (const x of [512, 648]) { R(x, 66, 20, 214, lt(T.earth, .3), { dir: 88 }); R(x - 4, 60, 28, 9, T.white, { coat: .2 }); line(rect(x, 66, 20, 214), INKC, 2.4, { closed: 1, even: 1 }); } line(rect(530, 92, 118, 190), INKC, 2.4, { closed: 1, even: 1 }); }
    line([[TIGHT ? 128 : 110, this.ly(0)], [230, this.ly(.5)], [X1 + 20, this.ly(1)]], INKC, 1.8, { even: 1 });
    if (TIGHT) board(Math.max(X0 + 6, 4, SIGNX), Y0 + 6, 104, 0); else board(Math.max(10, SIGNX), Math.max(Y0 + 10, -56), 150, 16);
  },
  ly: u => (TIGHT ? Y0 + 8 : -34) + Math.sin(u * 3.14) * 7,
  life(t) {
    const w = i => Math.sin(t / 760 + i * .9) * 3 + Math.sin(t / 310 + i) * 1.1; [['wash1', 176], ['wash3', 230], ['wash2', 268], ...(X1 > 420 ? [['wash4', 392], ['wash3', 460], ['wash1', 500]] : [])].forEach(([n, x], i) => on(x, this.ly((x - 110) / (X1 - 90)) + 1, w(i), 1, 1, () => put(n)));
    const q = t % 9000, up = q < 3200 ? Math.max(0, Math.sin(q / 170)) * 4 : 0, x = q < 5200 ? 318 : q < 5700 ? 318 + (q - 5200) * .07 : q < 8500 ? 353 : 353 - (q - 8500) * .07; on(x, 63 - up, up * -2.2, q >= 5200 && q < 8500 ? -1 : 1, 1, () => put('lizard')); // press-ups on the wall, as they do
  }
};

const PLACES = [null, kitchen, shop, garden];
let PLACE = kitchen;
function paintPlace(cv, n, W, H, E, s, ox, dpr) { // E: table edge, in pixels
  const c = cv.getContext('2d', { willReadFrequently: true }); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); use(c); const oy = E - 372 * s; g.setTransform(dpr * s, 0, 0, dpr * s, ox * dpr, oy * dpr); reseed(41 + n);
  X0 = -ox / s; X1 = (W - ox) / s; Y0 = -oy / s; TIGHT = Y0 > -34; PLACE = PLACES[n]; PLACE.paint(372); table(372, (H - oy) / s, PLACE.wood);
  g.setTransform(1, 0, 0, 1, 0, 0); const keep = PX; TILE = null; PX = dpr; roughen(cv, .9, 12345, 1, 1); PX = keep; TILE = null; PLACE.cels();
}

// A house with its front taken off: a bedroom and a sitting room, and ten things in it that move when touched.
// Brush and lettering come from ../brother-sister. Each room is 344 by 205 of its own units; upstairs and downstairs on a phone, side by side on a wide screen.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), SKY = lt(mix(T.blue, T.grey, .6), .4), RW = 344, RH = 205, FLOOR = 172;
const BEDWALL = lt(mix(T.blue, T.green, .35), .62), SITWALL = lt(mix(T.yellow, T.red, .22), .5), CREAM = lt(T.white, .3);
function plan(iw, ih) {
  const wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), s = .92, x = (W - RW * 2 * s) / 2, y = H - 16 - RH * s; return { wide, W, H, k: iw / W, s, rooms: { bed: [x, y], sit: [x + RW * s, y] }, x0: x, x1: x + RW * 2 * s, top: y, foot: H - 16, rh: 48, head: [24, 32, 1.2, 28], say: [25, 92, 1.05, 24, 330], word: [W * .47, 92, W * .5, 66, 28] }; }
  const W = 360, H = Math.max(700, Math.min(732, ih / iw * 360)), y = H - 18 - RH * 2; return { wide, W, H, k: iw / W, s: 1, rooms: { bed: [8, y], sit: [8, y + RH] }, x0: 8, x1: 352, top: y, foot: H - 18, rh: 62, head: [14, 32, 1.52, 33], say: [15, 97 + (H - 700) * .06, 1.12, 25, 330], word: [18, y - 82, 324, 70, 28] };
}
const oval = (x, y, rx, ry) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const shape = (P, c, w = 1.8, o) => { paint(P, c, { coat: .5, bw: 5, ...o }); line(P, T.black, w, { closed: 1, t0: .7, t1: .7, even: 1 }); };
const block = (x, y, w, h, c, l = 1.8, o) => shape(rect(x, y, w, h), c, l, o);
const flatR = (x, y, w, h, c, o) => paint(rect(x, y, w, h), c, { coat: 0, ...o });
function tree(x, y, r, c) { line([[x, y + r * 1.7], [x + 1, y]], dk(T.earth, .3), r * .22); for (const [a, b, k] of [[-.5, .15, .62], [.5, .1, .66], [0, -.35, .74]]) paint(oval(x + a * r, y + b * r, r * k, r * k * .82), c, { bw: 5, coat: .7 }); for (let i = 0; i < 9; i++) dab(x + rr(-r, r) * .7, y + rr(-.8, .4) * r, 3.4, 2, lt(c, .22), rr(-30, 30)); }
function flats(x, y, w, h, c) { flatR(x, y - h, w, h, c, { coat: .5 }); flatR(x - 2, y - h - 3, w + 4, 5, dk(c, .3)); for (let j = y - h + 8; j < y - 10; j += 15) for (let i = x + 5; i < x + w - 6; i += 12) flatR(i, j, 6, 8, dk(c, .42)); }

function backdrop(L) { // the wall, the heading, the street behind, the roof, the two empty rooms
  const { W, H, x0, x1, top, foot, rh } = L, bg = cvs(W, H, SC); reseed(12); paint(rect(0, 0, W, H), WALL, { dir: 86, bw: 20, coat: .5 });
  const gy = foot + 2, base = L.wide ? foot : top + 4;
  if (L.wide) { for (const [x, w, h, c] of [[-8, 52, 128, lt(T.blue, .5)], [W - 46, 60, 140, lt(T.green, .5)]]) flats(x, base, w, h, c); tree(x0 - 26, base - 52, 28, T.green); tree(x1 + 26, base - 46, 26, lt(T.green, .1)); }
  else { tree(20, base - 40, 20, T.green); tree(W - 20, base - 36, 19, lt(T.green, .1)); }
  // roof: long blue sheets, a solar panel, and the water tank where no words stand (wide)
  const e = 7, ry = top - rh, R = [[x0 - e, top, 1], [x0 + 40, ry, 1], [x1 - 40, ry, 1], [x1 + e, top, 1]], rc = mix(T.red, T.earth, .15), tx = x1 - 84;
  if (L.wide) { block(tx, ry - 21, 28, 22, T.black, 1.6, { dir: 88 }); flatR(tx + 5, ry - 25, 18, 5, dk(T.grey, .5)); } paint(R, rc, { dir: 88, bw: 6 });
  inside(R, () => { for (let x = x0 - 20; x < x1 + 20; x += 13) line([[x, top], [x + (((x0 + x1) / 2 - x) * .12), ry]], dk(rc, .3), 1.4, { even: 1 }); flatR(x0 - 9, top - 8, x1 - x0 + 18, 9, CREAM); });
  line(R, T.black, 2.2, { closed: 1, even: 1 }); const px = x0 + 66, py = ry + 11, P = [[px, py + 24, 1], [px + 9, py, 1], [px + 72, py, 1], [px + 68, py + 24, 1]]; paint(P, dk(T.blue, .45), { coat: .3 }); inside(P, () => { for (let i = 1; i < 5; i++) line([[px + i * 14, py + 26], [px + 4 + i * 14, py - 2]], lt(T.blue, .45), 1.2, { even: 1 }); line([[px, py + 12], [px + 80, py + 12]], lt(T.blue, .45), 1.2, { even: 1 }); }); line(P, T.black, 1.7, { closed: 1, even: 1 });
  // ground
  paint(rect(-4, foot, W + 8, H - foot + 6), mix(T.green, T.yellow, .3), { dir: 1, bw: 5 }); line([[0, gy - 2], [W, gy - 2]], T.black, 1.8, { even: 1 });
  for (const n of ['bed', 'sit']) at(...L.rooms[n], L.s, 0, () => inside(rect(0, 0, RW, RH), ROOM[n]));
  const [bx, by] = L.rooms.bed; line(rect(bx, by, L.wide ? x1 - x0 : RW, foot - by), T.black, 3, { closed: 1, even: 1 }); if (L.wide) line([[L.rooms.sit[0], by], [L.rooms.sit[0], foot]], T.black, 4, { even: 1 }); else paint(rect(x0 - 2, L.rooms.sit[1] - 3, x1 - x0 + 4, 6), CREAM, { coat: 0 }), line([[x0 - 2, L.rooms.sit[1] + 3], [x1 + 2, L.rooms.sit[1] + 3]], T.black, 1.8, { even: 1 }), line([[x0 - 2, L.rooms.sit[1] - 3], [x1 + 2, L.rooms.sit[1] - 3]], T.black, 1.8, { even: 1 });
  const [hx, hy, z, hl] = L.head; if (L.wide) handText('House words in Yorùbá', hx, hy, z, T.black, 2.4); else { handText('How do you say', hx, hy, z, T.black, 2.5); handText('house in Yorùbá?', hx, hy + hl, z, T.black, 2.5); }
  rough(bg, SC, .8); return bg;
}
const ROOM = {
  bed() {
    flatR(0, 0, RW, RH, BEDWALL); for (let y = 18; y < FLOOR; y += 26) for (let x = (y / 26 | 0) % 2 ? 26 : 10; x < RW; x += 32) line([[x - 4, y], [x, y - 5, 1], [x + 4, y]], lt(BEDWALL, .45), 1.6, { even: 1 });
    const f = lt(T.earth, .28); flatR(0, FLOOR, RW, RH - FLOOR, f, { dir: 1, bw: 5, coat: 1 }); for (const y of [183, 195]) line([[0, y], [RW, y]], dk(f, .28), 1.2, { even: 1 }); for (const [x, y] of [[60, 172], [150, 172], [250, 172], [100, 183], [210, 183], [310, 183]]) line([[x, y], [x, y + 11]], dk(f, .28), 1.2, { even: 1 });
    flatR(0, FLOOR - 6, RW, 6, CREAM); line([[0, FLOOR], [RW, FLOOR]], T.black, 1.5, { even: 1 });
  },
  sit() {
    flatR(0, 0, RW, RH, SITWALL); flatR(0, 0, RW, 7, CREAM); line([[0, 7], [RW, 7]], dk(SITWALL, .35), 1.2, { even: 1 });
    const f = lt(T.grey, .45); flatR(0, FLOOR, RW, RH - FLOOR, f, { dir: 1, bw: 5 }); line([[0, 186], [RW, 186]], dk(f, .25), 1.3, { even: 1 }); for (let i = -4; i < 14; i++) line([[172 + (i - 5) * 34, FLOOR], [172 + (i - 5) * 44, RH]], dk(f, .25), 1.3, { even: 1 });
    const c = mix(T.blue, T.green, .3), M = [[18, 186, 1], [170, 186, 1], [180, 202, 1], [6, 202, 1]]; paint(M, c, { dir: 1, bw: 4 }); inside(M, () => { for (let x = 4; x < 180; x += 15) line([[x, 202], [x + 7, 187, 1], [x + 15, 202]], T.yellow, 2, { even: 1 }); }); line(M, T.black, 1.5, { closed: 1, even: 1 });
    flatR(0, FLOOR - 6, RW, 6, CREAM); line([[0, FLOOR], [RW, FLOOR]], T.black, 1.5, { even: 1 });
  }
};
const ease = u => u * u * (3 - 2 * u), hop = u => Math.sin(u * Math.PI * 3) * (1 - u);
// Each thing: its room, the box a finger gets, where its name goes, how long it moves, and how it looks.
// draw(p, u): p is 0 before it is touched, 1 after the word, 2 after the sentence; u runs 0 to 1 while it changes.
const THINGS = {
  window: { room: 'bed', box: [22, 2, 170, 90], tag: [107, 102], ms: 900, draw(p, u) {
    const o = p === 1 ? ease(u) : p === 2 ? 1 : 0, s = p === 2 ? ease(u) : 0; flatR(47, 14, 120, 72, SKY, { coat: .5, dir: 2 }); inside(rect(47, 14, 120, 72), () => { flats(54, 88, 30, 46, lt(T.red, .45)); flats(122, 88, 40, 36, lt(T.yellow, .4)); tree(104, 62, 15, T.green); });
    const pane = (x) => { flatR(x, 14, 61, 4, CREAM); flatR(x, 82, 61, 4, CREAM); flatR(x, 14, 4, 72, CREAM); flatR(x + 57, 14, 4, 72, CREAM); line(rect(x, 14, 61, 72), T.black, 1.5, { closed: 1, even: 1 }); line([[x + 14, 40], [x + 28, 24]], T.white, 2.4, { even: 1 }); }; pane(47); pane(107 - 54 * s);
    line(rect(45, 12, 124, 76), T.black, 2.2, { closed: 1, even: 1 }); block(40, 86, 134, 6, CREAM, 1.6);
    const w = 58 - 34 * o, b = s ? Math.sin(u * 9) * 7 * (1 - u) + 9 * s : 0, c = mix(T.yellow, T.red, .18); for (const d of [-1, 1]) { const x = d < 0 ? 42 : 172, P = [[x, 8, 1], [x - d * w, 8, 1], [x - d * (w - 4 + b * .4), 50], [x - d * (w + b), 90, 1], [x, 90, 1]]; shape(P, c, 1.8); inside(P, () => { for (let i = 0; i < 4; i++) { const q = x - d * w * (i + .5) / 4; line([[q, 8], [q - d * b * .5, 90]], dk(c, .25), 1.6, { even: 1 }); dab(q, 26, 2.4, 2.4, T.blue); dab(q, 60, 2.4, 2.4, T.blue); } }); } line([[34, 8], [180, 8]], dk(T.earth, .4), 4, { even: 1 });
  } },
  bed: { room: 'bed', box: [2, 94, 226, 110], tag: [132, 164], ms: 800, draw(p, u) {
    const wd = mix(T.earth, T.red, .15), h = p === 1 ? Math.abs(hop(u)) * 14 : 0, q = p === 1 ? Math.abs(hop(u)) * 3 : 0; if (p === 2) { const x = 60 - 0 * u, y = 188 + 6 * ease(u); for (const i of [0, 1]) { const X = x + i * 27 + 34 * ease(u); shape([[X - 12, y, 1], [X - 12, y - 9], [X - 4, y - 8], [X + 4, y - 4], [X + 12, y - 2], [X + 12, y + 3, 1], [X - 12, y + 3, 1]], T.red, 1.5, { coat: 0 }); line([[X - 11, y + 2], [X + 12, y + 2]], T.white, 2, { even: 1 }); } }
    block(10, 104, 12, 88, wd); block(208, 136, 10, 56, wd); block(20, 158, 190, 13, wd, 1.8, { dir: 1 }); shape([[20, 160, 1], [20, 142 + q], [30, 138 + q], [200, 138 + q], [209, 143 + q], [209, 160, 1]], CREAM);
    const B = [[78, 160 + q, 1], [80, 137 + q], [96, 134 + q], [200, 134 + q], [212, 142 + q], [212, 164, 1], [150, 166], [78, 164, 1]], c = T.blue; shape(B, c); inside(B, () => { for (let x = 84; x < 214; x += 18) for (let y = 142; y < 166; y += 14) { line([[x - 5, y + q], [x, y - 5 + q, 1], [x + 5, y + q], [x, y + 5 + q, 1]], T.white, 1.5, { closed: 1, even: 1 }); } flatR(78, 130 + q, 9, 40, T.yellow); });
    at(49, 130 - h, 1, p === 1 ? hop(u) * 10 : 0, () => { shape([[-25, 8], [-23, -9, 1], [0, -12], [24, -9, 1], [25, 8], [0, 11]], CREAM); line([[-16, -5], [0, -7], [15, -5]], T.red, 2, { even: 1 }); line([[-16, 5], [0, 6], [15, 5]], T.red, 2, { even: 1 }); });
  } },
  clothes: { room: 'bed', box: [232, 4, 110, 200], tag: [286, 186], ms: 1100, draw(p, u) {
    const k = dk(T.grey, .45); for (const x of [244, 330]) { line([[x, 24], [x, 190]], k, 4, { even: 1 }); line([[x - 8, 191], [x + 8, 191]], k, 4, { even: 1 }); } line([[240, 24], [334, 24]], k, 4.4, { even: 1 });
    const hang = (x, c, len, dress, i) => at(x, 24, 1, p ? hop(Math.max(0, u - i * .08)) * (p === 2 ? 11 : 7) : 0, () => { line([[0, 0], [0, 8]], T.black, 1.6, { even: 1 }); const P = dress ? [[-7, 8, 1], [-15, 14, 1], [-19, 32, 1], [-11, 34, 1], [-10, 52], [-20, len, 1], [20, len, 1], [10, 52], [11, 34, 1], [19, 32, 1], [15, 14, 1], [7, 8, 1], [0, 15]] : [[-7, 8, 1], [-18, 15, 1], [-23, 40, 1], [-14, 42, 1], [-14, len, 1], [14, len, 1], [14, 42, 1], [23, 40, 1], [18, 15, 1], [7, 8, 1], [0, 14]]; shape(P, c); inside(P, () => dress ? (() => { for (let y = 18; y < len; y += 15) for (let q = -18 + (y % 2) * 7; q < 22; q += 14) { dab(q, y, 4, 4, T.yellow); dab(q, y, 1.8, 1.8, T.red); } })() : (() => { line([[0, 14], [0, len]], dk(c, .4), 1.5, { even: 1 }); for (let y = 24; y < len; y += 13) dab(3, y, 1.5, 1.5, T.white); })()); });
    hang(262, T.green, 138, 1, 0); hang(312, T.red, 98, 0, 2); hang(289, lt(T.blue, .25), 116, 0, 1);
  } },
  television: { room: 'sit', box: [0, 6, 128, 86], tag: [66, 98], ms: 2600, draw(p, u) {
    block(12, 18, 108, 65, T.black, 2, { coat: .3 }); const S = rect(17, 23, 98, 53); if (!p) { flatR(17, 23, 98, 53, dk(T.blue, .72)); line([[28, 48], [48, 28]], dk(T.blue, .4), 3, { even: 1 }); line([[36, 52], [60, 28]], dk(T.blue, .4), 1.6, { even: 1 }); return; }
    inside(S, () => { flatR(17, 23, 98, 18, lt(T.blue, .4)); for (let i = 0; i < 34; i++) dab(rr(17, 115), rr(27, 40), 2, 2, [T.red, T.white, T.yellow, T.green][i % 4]); const f = lt(T.green, .22); flatR(17, 41, 98, 36, f); for (let x = 17; x < 116; x += 28) flatR(x, 41, 14, 36, lt(f, .14)); line([[17, 43], [115, 43]], T.white, 1.6, { even: 1 }); flatR(88, 30, 2.4, 24, T.white); flatR(88, 30, 30, 2.4, T.white);
      const q = ease(Math.min(1, u * 1.2)), x = 34 + q * 68, y = 66 - Math.sin(q * 3.14) * 20 - q * 14; at(30, 62, 1, 0, () => { dab(0, -13, 3.4, 3.8, dk(T.earth, .55)); line([[0, -9], [0, 0]], T.white, 7, { even: 1 }); line([[-1, 0], [-4, 10]], dk(T.earth, .55), 3, { even: 1 }); line([[1, 0], [u < .25 ? 9 : 4, u < .25 ? 6 : 10]], dk(T.earth, .55), 3, { even: 1 }); }); dab(x, y, 3.6, 3.6, T.black); dab(x, y, 2.7, 2.7, T.white); });
  } },
  clock: { room: 'sit', box: [130, 6, 100, 86], tag: [170, 97], ms: 2400, draw(p, u) {
    shape(oval(180, 48, 31, 31), T.red, 2.2, { coat: .3 }); shape(oval(180, 48, 25, 25), CREAM, 1.4, { coat: .2 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line([[180 + Math.sin(a) * 19, 48 - Math.cos(a) * 19], [180 + Math.sin(a) * 23, 48 - Math.cos(a) * 23]], T.black, i % 3 ? 1.4 : 2.8, { even: 1 }); }
    const m = p === 1 ? ease(u) * 720 : 0, hand = (deg, l, w, c) => { const a = deg * Math.PI / 180; line([[180, 48], [180 + Math.sin(a) * l, 48 - Math.cos(a) * l]], c, w, { even: 1 }); }; hand(300 + m / 12, 12, 3.4, T.black); hand(60 + m, 18, 2.6, T.black); if (p === 2) hand(Math.floor(u * 6) * 30 + 180, 21, 1.5, T.red); dab(180, 48, 2.6, 2.6, T.red);
  } },
  chair: { room: 'sit', box: [0, 94, 86, 110], tag: [43, 199], ms: 700, draw(p, u) {
    const c = mix(T.green, T.blue, .25), d = p === 2 ? 8 * Math.sin(Math.min(1, u * 1.3) * 3.14) : 0, j = p === 1 ? hop(u) * 4 : 0; at(0, -Math.abs(j), 1, 0, () => { for (const x of [16, 70]) line([[x, 178], [x, 189]], dk(T.earth, .4), 5, { even: 1 });
      shape([[14, 160, 1], [13, 116], [22, 106], [43, 103], [64, 106], [73, 116], [72, 160, 1]], c); for (const x of [30, 56]) dab(x, 122, 1.8, 1.8, dk(c, .5)); shape([[16, 172, 1], [16, 150 + d], [43, 147 + d * 1.5], [70, 150 + d], [70, 172, 1]], lt(c, .16)); for (const x of [6, 66]) shape([[x, 180, 1], [x, 143], [x + 7, 138], [x + 14, 143], [x + 14, 180, 1]], c); block(18, 168, 50, 12, c);
      at(43, 137 + d - Math.abs(j) * 2, 1, 8 + j * 3, () => { shape([[-14, -12, 1], [0, -10], [14, -12, 1], [12, 0], [14, 12, 1], [0, 10], [-14, 12, 1], [-12, 0]], T.yellow, 1.6); line([[-7, 0], [0, -7, 1], [7, 0], [0, 7, 1]], T.red, 2, { closed: 1, even: 1 }); }); });
  } },
  table: { room: 'sit', box: [87, 94, 86, 110], tag: [130, 200], ms: 750, draw(p, u) {
    const w = T.earth, r = p === 1 ? hop(u) * 3 : 0; at(130, 188, 1, r, () => { for (const x of [-31, 31]) line([[x, -40], [x * 1.08, 0]], dk(w, .3), 5.4, { even: 1 }); block(-40, -48, 80, 9, w, 1.9, { dir: 1 }); line([[-36, -45], [36, -45]], lt(w, .3), 1.8, { even: 1 });
      if (p === 2) { const y = -53 - 46 * (1 - Math.min(1, u * u * 2.6)); at(0, y, 1, (1 - Math.min(1, u * 1.6)) * -16, () => { block(-19, -5, 38, 10, T.blue, 1.6, { coat: 0 }); flatR(-15, -2, 33, 4.4, CREAM); line([[-19, 4], [19, 4]], T.black, 1.4, { even: 1 }); }); } });
  } },
  water: { room: 'sit', box: [174, 94, 84, 110], tag: [216, 200], ms: 1700, draw(p, u) {
    const wt = lt(T.blue, .3), P = [[205, 129, 1], [204, 124], [197, 118], [197, 99], [203, 95], [230, 95], [236, 99], [236, 118], [229, 124], [228, 129, 1]]; shape(P, wt); line([[201, 104], [232, 104]], lt(wt, .5), 1.8, { even: 1 }); line([[201, 112], [232, 112]], lt(wt, .5), 1.8, { even: 1 }); if (p && u < 1) for (let i = 0; i < 3; i++) dab(208 + i * 8, 121 - (u * 60 + i * 9) % 22, 2.2, 2.2, T.white);
    block(194, 128, 45, 63, CREAM); block(199, 142, 35, 29, dk(T.grey, .35), 1.4, { coat: 0 }); flatR(204, 138, 7, 8, T.red); flatR(222, 138, 7, 8, T.blue); if (!p) return;
    const x = p === 2 ? 207.5 : 225.5, f = ease(Math.min(1, u * 1.2)); if (u < .85) line([[x, 146], [x, 168]], lt(T.blue, .55), 3.4, { even: 1 }); flatR(x - 5, 169 - 9 * f, 10, 9 * f + .1, lt(T.blue, .4)); line([[x - 6, 157], [x - 5, 170, 1], [x + 5, 170, 1], [x + 6, 157]], T.white, 1.8, { even: 1 });
    if (p === 2) for (const i of [-1, 0, 1]) { const q = Math.sin(u * 12 + i) * 2; line([[x + i * 5, 155], [x + i * 5 + 3 + q, 150], [x + i * 5 - q, 145]], T.white, 1.8, { even: 1 }); }
  } },
  door: { room: 'sit', box: [259, 6, 85, 198], tag: [302, 197], ms: 650, draw(p, u) {
    const x = 272, y = 24, w = 60, h = 160, o = p === 1 ? ease(u) : p === 2 ? 1 - Math.min(1, u * u * 1.6) : 0; block(x - 6, y - 6, w + 12, h + 6, CREAM, 1.9, { coat: .2 });
    const D = rect(x, y, w, h); inside(D, () => { flatR(x, y, w, h, SKY, { coat: .4 }); flats(x + 24, y + 104, 40, 50, lt(T.yellow, .3)); tree(x + 18, y + 72, 17, T.green); flatR(x, y + 102, w, 60, mix(T.green, T.yellow, .3), { coat: .4 }); paint([[x + 24, y + 102, 1], [x + 38, y + 102, 1], [x + 56, y + h, 1], [x + 4, y + h, 1]], lt(T.earth, .45), { coat: .3 }); }); line(D, T.black, 1.8, { closed: 1, even: 1 });
    const lw = w * (1 - .76 * o), dy = 11 * o, c = T.blue, X = x + w; paint([[X, y, 1], [X - lw, y + dy * .6, 1], [X - lw, y + h + dy * .7, 1], [X, y + h, 1]], c, { coat: .7, dir: 88 }); const q = t => X - lw * t; for (const [a, b] of [[14, 64], [82, 148]]) line([[q(.8), y + a + dy * .5, 1], [q(.2), y + a, 1], [q(.2), y + b, 1], [q(.8), y + b + dy * .5, 1]], dk(c, .4), 2, { closed: 1, even: 1 }); line([[X, y, 1], [X - lw, y + dy * .6, 1], [X - lw, y + h + dy * .7, 1], [X, y + h, 1]], T.black, 2, { closed: 1, even: 1 }); dab(q(.9), y + 76, 3.2, 3.2, T.black); dab(q(.9), y + 76, 2.2, 2.2, T.yellow);
  } }
};

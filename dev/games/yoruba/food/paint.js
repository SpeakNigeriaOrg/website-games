// The wall, the table and six dishes. Brush, lettering and the boy come from ../brother-sister. Units: 360 across on a phone.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), CHALK = mix(T.blue, WALL, .25), CLOTH = dk(T.green, .08);
const DISHES = ['rice', 'iyan', 'amala', 'beans', 'yam', 'plantain'];
function plan(iw, ih) {
  const wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), x = W - 440, T0 = 148, F = 336; return { wide, W, H, k: iw / W, tx: x, tw: 426, T: T0, F, head: [24, 38, 1.5, 33], say: [25, 107, 1.12, 24, x - 45], word: [30, 262, x - 60, 96, 32], boy: [x + 82, T0 - 48, .52], ds: .84, cols: [x + 76, x + 213, x + 350], rows: [T0 + 42, T0 + 133], tag: 39, sign: 40 }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = (W - 360) / 2, T0 = 316 + e * .5, F = H - 74; return { wide, W, H, k: iw / W, tx: -6, tw: W + 12, T: T0, F, head: [o + 14, 32, 1.52, 33 + e * .02], say: [o + 15, 97 + e * .07, 1.12, 24 + e * .02, 330], word: [o + 18, T0 - 48 - e * .1, 212, 66, 29], boy: [o + 296, T0 - 62 - e * .03, .6 + e * .0014], ds: 1, cols: [64, 180, 296].map(x => x + o), rows: [T0 + 48 + e * .06, T0 + 164 + e * .3], tag: 45, sign: 46, o };
}
const oval = (x, y, rx, ry, a0 = 0) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832 + a0; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const shape = (P, c, w = 1.9, o) => { paint(P, c, { coat: .5, bw: 5, ...o }); line(P, T.black, w, { closed: 1, t0: .7, t1: .7 }); };
function wall(L) {
  const { W, H } = L, bg = cvs(W, H, SC); reseed(12); paint(rect(0, 0, W, H), WALL, { dir: 86, bw: 20, coat: 1.4 });
  const [hx, hy, z, hl] = L.head; handText('How do you say', hx, hy, z, T.black, 2.5); handText('food in Yorùbá?', hx, hy + hl, z, T.black, 2.5); rough(bg, SC, 1); return bg;
}
function table(L, signs) { // cloth, then the wooden front with the two boards on it
  const { W, H, T: t, F, tx, tw } = L, c = cvs(W, H, SC), x1 = tx + tw; reseed(40);
  const top = L.wide ? [[tx + 16, t, 1], [x1 - 16, t, 1], [x1, F, 1], [tx, F, 1]] : rect(tx, t, tw, F - t); paint(top, CLOTH, { dir: 2, bw: 14 });
  inside(top, () => { const m = lt(CLOTH, .24); for (let y = t + 14, r = 0; y < F; y += 29, r++) for (let x = tx + (r % 2 ? 34 : 12); x < x1; x += 44) { line([[x - 5, y], [x, y - 4, 1], [x + 5, y], [x, y + 4, 1]], m, 1.8, { closed: 1, even: 1 }); dab(x, y, 1.2, 1, lt(T.yellow, .1)); } });
  paint(rect(tx, F - 9, tw, 9), dk(CLOTH, .25), { coat: .4, dir: 1 }); line(top, T.black, 2.2, { closed: 1, even: 1 });
  paint(rect(tx + (L.wide ? 8 : 0), F, tw - (L.wide ? 16 : 0), H - F + 8), T.earth, { dir: 1, bw: 9 }); line([[tx, F], [x1, F]], T.black, 2.4, { even: 1 });
  for (const [n, [x, y, w, h]] of Object.entries(signs)) { paint(rect(x + 3, y + 4, w, h), dk(T.earth, .5), { coat: 0 }); shape(rect(x, y, w, h, .8), T.white, 2.2, { dir: 1, bw: 9 }); for (const q of [6, w - 6]) dab(x + q, y + 6, 1.7, 1.7, T.black); }
  return c;
}
const plate = (x, y, rx, ry, rim = T.blue) => { paint(oval(x + 3, y + 6, rx + 2, ry + 1), dk(CLOTH, .45), { coat: 0 }); shape(oval(x, y, rx, ry), rim, 1.9, { coat: 0 }); paint(oval(x, y - .6, rx - 3, ry - 2.4), T.white, { coat: .4, dir: 4, bw: 5 }); line(oval(x, y + .6, rx * .74, ry * .66), dk(T.white, .16), 1.2, { closed: 1, even: 1 }); };
const bowl = (x, y, r, fill) => { const D = [[x - r, y - 4, 1], [x - r * .82, y + r * .5], [x - r * .4, y + r * .78], [x + r * .4, y + r * .78], [x + r * .82, y + r * .5], [x + r, y - 4, 1]]; paint(oval(x + 3, y + r * .74, r * .8, 6), dk(CLOTH, .45), { coat: 0 }); shape(D, T.white, 1.9); line([[x - r * .8, y + r * .3], [x, y + r * .52], [x + r * .8, y + r * .3]], T.blue, 2.4, { even: 1 }); shape(oval(x, y - 4, r, r * .4), T.blue, 1.9, { coat: 0 }); paint(oval(x, y - 3.6, r - 2.4, r * .4 - 2), fill || dk(T.white, .1), { coat: .4 }); };
const mound = (x, y, w, h) => [[x - w, y, 1], [x - w * .9, y - h * .55], [x - w * .45, y - h * .95], [x + w * .1, y - h], [x + w * .6, y - h * .82], [x + w * .93, y - h * .4], [x + w, y, 1], [x + w * .5, y + 7], [x - w * .5, y + 7]];
// Each is painted about 0,0 and told how much is left: 3 is a full plate, 0 an empty one.
const FOOD = {
  rice(n) { const c = mix(T.red, T.yellow, .45); plate(0, 6, 50, 24); if (!n) return void [[-12, 4], [8, 9], [15, 3]].forEach(([x, y]) => dab(x, y, 2.4, 1, c));
    const w = [0, 20, 29, 36][n], h = [0, 12, 21, 29][n], M = mound(0, 9, w, h); shape(M, c); inside(M, () => { for (let i = 0; i < 130; i++) { const x = rr(-w, w), y = rr(9 - h, 16), a = rr(-1, 1); line([[x, y], [x + 4.4 * Math.cos(a), y + 3 * Math.sin(a)]], rnd() < .6 ? mix(c, T.yellow, rr(.3, .7)) : dk(c, .25), 1.5, { even: 1 }); } for (let i = 0; i < n * 3; i++) dab(rr(-w * .7, w * .7), rr(12 - h * .8, 11), 2.3, 1.7, lt(T.green, .2)); }); },
  iyan(n) { const c = lt(T.white, .3); plate(-17, 6, 36, 20); if (n) { const w = [0, 15, 21, 26][n], M = mound(-17, 9, w, [0, 13, 22, 29][n]); shape(M, mix(c, '#fffaf0', .5), 1.9, { coat: .3 }); line([[-17 + w * .5, -4 + (3 - n) * 4], [-17 + w * .72, 3], [-17 + w * .6, 10]], dk(T.white, .22), 2.4); } soup(30, 8, mix(T.yellow, T.earth, .25), n, 1); },
  amala(n) { const c = mix(T.earth, T.black, .55); plate(-17, 6, 36, 20, T.red); if (n) { const w = [0, 15, 21, 26][n], h = [0, 12, 20, 27][n]; shape(mound(-17, 9, w, h), c); line([[-17 - w * .5, 9 - h * .5], [-17 - w * .15, 9 - h * .78], [-17 + w * .2, 9 - h * .8]], lt(c, .28), 3); } soup(30, 8, mix(T.green, T.yellow, .22), n, 0); },
  beans(n) { const c = mix(T.earth, T.red, .25); bowl(0, 2, 41, n ? dk(c, .3) : null); if (!n) return; const w = [0, 20, 30, 35][n], P = []; for (let i = 0; i < 26 * n; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()); P.push([Math.cos(a) * r * w, -2 + Math.sin(a) * r * 11 - (1 - r) * n * 3.4]); } for (const [x, y] of P.sort((a, b) => a[1] - b[1])) { const a = rr(-40, 40); dab(x, y, 4.7, 3.3, dk(c, .55), a); dab(x - .3, y - .5, 3.7, 2.4, mix(c, T.yellow, rr(0, .3)), a); if (rnd() < .5) dab(x + 1, y - .4, .9, .9, T.black); } },
  yam(n) { plate(0, 6, 50, 24, T.green); [[-17, 3, -5], [19, 1, 6], [1, 11, 0]].slice(0, n).forEach(([x, y, r]) => at(x, y, 1, r, () => { shape([[-18, -9], [-17, 3], [-8, 9], [8, 9], [17, 3], [18, -9], [0, -4]], dk(T.white, .18), 1.9); shape(oval(0, -9, 18, 8.5), mix('#fffaf0', T.yellow, .1), 1.9, { coat: .3 }); for (let i = 0; i < 7; i++) dab(rr(-11, 11), rr(-13, -5), 1.2, .6, dk(T.white, .2)); })); },
  plantain(n) { plate(0, 6, 50, 24, T.red); const c = T.yellow; [[-25, 0], [-6, -4], [15, -3], [30, 4], [-15, 11], [4, 9], [20, 13]].slice(0, [0, 3, 5, 7][n]).forEach(([x, y], i) => at(x, y, 1, [-22, 12, -8, 24, 8, -16, 6][i], () => { shape(oval(0, 1, 13, 7), dk(mix(c, T.red, .45), .25), 1.7, { coat: 0 }); paint(oval(-.4, -.4, 10.4, 5), mix(c, T.red, .1), { coat: .6, bw: 3 }); line([[-5, -.4], [0, .6], [5, -.2]], dk(c, .35), 1.3); })); },
};
function soup(x, y, c, n, leaf) { bowl(x, y, 21, n ? c : null); if (n) for (let i = 0; i < 9; i++) dab(x + rr(-14, 14), y - 4 + rr(-3.4, 3.4), rr(1.4, 2.8), 1.2, leaf ? (i % 3 ? T.green : lt(c, .35)) : i % 3 ? lt(c, .2) : T.red); }
// what travels to his mouth: a spoon for rice and beans, a ball or a slice in the fingers for the rest
const BITE = {
  spoon: (c) => { line([[4, 1], [16, 6], [28, 12]], T.black, 5, { even: 1 }); line([[4, 1], [16, 6], [27, 11.5]], T.grey, 2.8, { even: 1 }); shape(oval(0, 0, 8, 5), T.grey, 1.6, { coat: 0 }); dab(0, -2, 6.4, 3.6, c); },
  piece: (c) => shape(oval(0, 0, 7, 5.6), c, 1.7, { coat: 0 }),
};
const BITES = { rice: ['spoon', mix(T.red, T.yellow, .45)], beans: ['spoon', mix(T.earth, T.red, .25)], iyan: ['piece', '#f7f0e0'], amala: ['piece', mix(T.earth, T.black, .55)], yam: ['piece', '#f7eccb'], plantain: ['piece', T.yellow] };

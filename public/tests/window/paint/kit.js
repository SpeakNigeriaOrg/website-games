// Copied from artlab/r3-animated/kit.js (its STYLE.md holds the rules) and changed here for the game.
// Furniture helpers (cloth, roofs, boards), taken from the round-two sign-paint trial (street.js, people.js), unchanged.
'use strict';
const ext = d => box(flat(d, true));
// clothes: base, printed motif, flat dark side, fold strokes, contour
let INK = c => T.black; // contour colour; far things take a dark cut of their own paint
const own = c => dk(c, .66);
function wear(d, col, o = {}) {
  const ink = INK(col);
  paint(d, col, { dir: o.dir ?? 84, bw: o.bw || 11 });
  inside(d, () => { if (o.print) o.print(ext(d)); if (o.sh) { if (o.print) { g.globalCompositeOperation = 'multiply'; paint(o.sh, o.mul || '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; } else paint(o.sh, o.dark || dk(col, .3), { coat: .7, dir: 80 }); } (o.folds || []).forEach(f => line(f, dk(col, .5), o.fw || 4)); (o.hi || []).forEach(f => stroke(f, lt(col, .45), o.hw || 8, { dry: .55 })); });
  if (o.out) o.out.forEach(f => line(f, ink, 3.4, { t0: .3, t1: .4 })); else if (o.line !== 0) at(rr(-1.4, 1.4), rr(-1.2, 1.2), 1, 0, () => line(d, ink, o.line || 3.2, { closed: 1, t0: .6, t1: .5 }));
}
const R = (x, y, w, h, col, o = {}) => paint(rect(x, y, w, h, o.k ?? 1), col, { coat: .5, ...o });
const drips = (x0, x1, y, len, col, n, w = 7) => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), l = len * rr(.25, 1); stroke([[x, y], [x + rr(-1.5, 1.5), y + l * .5], [x + rr(-2, 2), y + l]], col, w * rr(.5, 1.5), { dry: .85, hair: 1.2 }); } };
const scab = (x, y, w, h, col, edge) => { const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, k = rr(.65, 1.15); p.push([x + Math.cos(a) * w * k, y + Math.sin(a) * h * k, rnd() < .4 ? 1 : 0]); } if (edge) paint(p.map(q => [q[0] + 1.2, q[1] + 1.6, q[2]]), edge, { coat: 0 }); paint(p, col, { coat: 1 }); };
const crack = (x, y, dx, dy, col) => { const p = [[x, y]]; for (let i = 0; i < 6; i++) p.push([x += dx / 6 + rr(-3, 3), y += dy / 6 + rr(-2, 2), 1]); line(p, col, 1.5); };
const mould = (x, y, w, h, col, n, dir = 90) => { for (let i = 0; i < n; i++) { const X = x + rr(0, w), Y = y + rr(-3, h * .35), l = h * rr(.3, .9), a = dir * Math.PI / 180; stroke([[X, Y], [X + Math.cos(a) * l * .5 + rr(-2, 2), Y + Math.sin(a) * l * .5], [X + Math.cos(a) * l, Y + Math.sin(a) * l]], col, rr(8, 18), { dry: .95, hair: 2.2, rag: 1 }); } };
const bill = (x, y, w, h, c, r) => at(x, y, 1, r, () => { R(0, 0, w, h, c, { coat: .3 }); R(2, 2, w - 4, h * .22, [T.red, T.blue, T.green][x * 7 % 3 | 0], { coat: 0, k: .4 }); for (let i = 0; i < 3; i++) line([[3, h * (.4 + i * .17)], [w - 4 - rr(0, 5), h * (.4 + i * .17)]], T.black, 1, { even: 1 }); });
const shirtUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .32, y - 1, 1], [x + w * .5, y + 4], [x + w * .68, y - 1, 1], [x + w, y, 1], [x + w * 1.12, y + h * .36, 1], [x + w * .86, y + h * .4, 1], [x + w * .84, y + h, 1], [x + w * .16, y + h + 1, 1], [x + w * .14, y + h * .4, 1], [x - w * .12, y + h * .36, 1]]; wear(D, col, { print: pr, sh: [[x + w * .6, y - 5, 1], [x + w * .55, y + h * .5], [x + w * .62, y + h + 5, 1], [x + w * 1.3, y + h + 5, 1], [x + w * 1.3, y - 5, 1]], line: 1.8, bw: 4 }); };
const sheetUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .5, y + 2], [x + w, y, 1], [x + w - 1, y + h, 1], [x + w * .5, y + h - 3], [x + 1, y + h + 1, 1]]; wear(D, col, { print: pr, folds: [[[x + w * .3, y + 2], [x + w * .26, y + h]], [[x + w * .66, y + 2], [x + w * .7, y + h]]], fw: 1.8, line: 1.8, bw: 4 }); };
function drum(x, y, s, bowl) { at(x, y, s, 0, () => { const D = '-34,-108! -36,-70 -35,-30 -32,0! 0,8 32,0! 35,-30 36,-70 34,-108!'; paint('-40,-2 0,12 60,8 74,2 40,-6', dk(T.earth, .5), { coat: 0 }); paint(D, T.blue, { dir: 88 }); inside(D, () => { paint('8,-120! 4,-60 12,20! 60,20! 60,-120!', dk(T.blue, .42), { dir: 88 }); stroke('-24,-100 -26,-50 -23,-8', lt(T.blue, .5), 6, { dry: .5 }); drips(-30, 30, -20, 26, T.earth, 8, 6); }); for (const y of [-74, -38]) line([[-36, y], [0, y + 9], [36, y]], dk(T.blue, .6), 3.4, { even: 1 }); line(D, T.black, 2.8, { closed: 1, even: 1 }); dab(0, -108, 34, 9, dk(T.blue, .6)); if (bowl) { paint('-28,-112! -24,-134! 26,-136! 30,-112! 0,-106', T.black, { coat: .4 }); dab(1, -135, 25, 6, mix(T.black, T.grey, .35)); } else { dab(0, -109, 30, 7, mix(T.earth, T.grey, .5)); line('-28,-110 0,-104 28,-110', T.black, 2); } }); }
function sheets(x0, x1, yt, yb, inset, col, n) { // a zinc slope: sheets of different ages, each rib a dark line with a pale one beside it
  const P = [[x0 + inset, yt, 1], [x1 - inset, yt, 1], [x1, yb, 1], [x0, yb, 1]], m = (u, y) => { const t = (y - yt) / (yb - yt); return (x0 + inset * (1 - t)) * (1 - u) + (x1 - inset * (1 - t)) * u; };
  paint(P, col, { dir: 88, bw: 6 });
  inside(P, () => {
    const mid = yt + (yb - yt) * .48, ages = [mix(T.earth, T.black, .3), mix(T.earth, T.grey, .6), mix(T.red, T.earth, .5), lt(T.grey, .15), mix(T.earth, T.white, .3), col, dk(T.earth, .5)];
    for (const [a, z] of [[yt, mid + 3], [mid, yb + 2]]) { let u = -rnd() * .1; while (u < 1) { const w = rr(.09, .17); if (rnd() < .72) paint([[m(u, a), a + rr(-2, 2), 1], [m(u + w, a), a + rr(-2, 2), 1], [m(u + w, z), z + rr(-3, 3), 1], [m(u, z), z + rr(-3, 3), 1]], mix(col, ages[rnd() * 7 | 0], rr(.45, .85)), { dir: 88, bw: 5 }); u += w; } }
    for (let i = 0; i <= n; i++) { const u = i / n + rr(-.002, .002), ym = (yt + yb) / 2; if (rnd() < .06) continue; line([[m(u, yt), yt], [m(u, ym), ym], [m(u, yb), yb]], dk(col, rr(.3, .55)), 1.5, { t0: .7, t1: .8 }); if (rnd() < .5) line([[m(u + .4 / n, yt), yt], [m(u + .4 / n, yb), yb]], lt(col, .32), 1.1, { t0: .5, t1: .3 }); }
    line([[m(0, mid), mid + 3], [m(.5, mid), mid + 2], [m(1, mid), mid + 3]], dk(col, .55), 1.6, { t0: .6 });
  });
  const e = []; for (let i = 0; i <= n; i++) e.push([x0 + (x1 - x0) * i / n, yb + (i % 2 ? 1.6 : -1)]); line(e, dk(col, .72), 2.6, { even: 1 }); line([[x0, yb], [x0 + inset, yt], [x1 - inset, yt], [x1, yb]].map(p => [...p, 1]), dk(col, .7), 2, { t0: .7, t1: .7 });
}
function louvre(x, y, w, h, cur) {
  R(x - 5, y - 5, w + 10, h + 10, dk(T.earth, .5)); R(x, y, w, h, dk(T.blue, .66)); if (cur) R(x + 2, y, w * .4, h, cur, { dir: 90 });
  const n = Math.round(h / 8); for (let i = 0; i < n; i++) { const Y = y + (i + .5) * h / n; if (rnd() < .07) continue; line([[x, Y], [x + w / 2 - 2, Y + rr(-.5, .5)]], mix(T.grey, T.blue, rr(.1, .4)), 4.2, { even: 1 }); line([[x + w / 2 + 2, Y], [x + w, Y + rr(-.7, .7)]], mix(T.grey, T.blue, rr(.1, .5)), 4.2, { even: 1 }); }
  R(x + w / 2 - 2, y, 4, h, dk(T.earth, .5), { coat: 0 }); R(x - 8, y + h + 4, w + 16, 6, T.grey, { coat: 0 }); line([[x - 8, y + h + 11], [x + w + 8, y + h + 11]], T.black, 2, { even: 1 });
}
function plank(x, y, w, h, rot, s, o) { // hung board: ground, ruled chalk lines, lettering, nails, rust
  at(x, y, 1, rot, () => {
    paint([[3, 4, 1], [w + 3, 3, 1], [w + 4, h + 4, 1], [4, h + 5, 1]], T.black, { coat: 0 });
    const B = [[0, 0, 1], [w * .5, -1, 1], [w, 1, 1], [w - 1, h, 1], [w * .4, h + 1, 1], [0, h - 1, 1]]; paint(B, o.ground, { dir: 1, bw: h / 5, coat: 1.6 });
    line([[4, h * (o.base - o.cap)], [w - 4, h * (o.base - o.cap)]], lt(o.ground, .3), .8, { even: 1 }); line([[4, h * o.base], [w - 4, h * o.base]], lt(o.ground, .3), .8, { even: 1 });
    const W = wordW(s, o.gap), k = Math.min((w - (o.pad || 16)) / W, h * (o.cap || .62) / 100); const sx = o.wide || 1; at((w - W * k * sx) / 2 + (o.dx || 0), h * (o.base || .82), 1, 0, () => { g.scale(k * sx, k); word(s, o); });
    if (o.frame) { const m = 7, n = 9, q = [[m + n, m, 1], [w - m - n, m + 1, 1], [w - m - n, m + n, 1], [w - m, m + n, 1], [w - m - 1, h - m - n, 1], [w - m - n, h - m - n, 1], [w - m - n, h - m, 1], [m + n, h - m - 1, 1], [m + n, h - m - n, 1], [m, h - m - n, 1], [m, m + n, 1], [m + n, m + n, 1]]; line(q, o.frame, 2.6, { closed: 1, t0: .8, t1: .7 }); }
    if (o.extra) o.extra(w, h); if (o.star) for (const [a, b, r] of o.star) for (let i = 0; i < 4; i++) { const t = i * .785 + .2, l = r * (i % 2 ? .7 : 1); line([[a - Math.cos(t) * l, b - Math.sin(t) * l], [a, b], [a + Math.cos(t) * l, b + Math.sin(t) * l]], o.face, 3, { t0: .2, t1: .2 }); }
    if (o.rust !== 0) { drips(4, w - 4, 1, h * .22, dk(mix(T.earth, T.red, .3), .25), 9, 2.4); for (const [a, b] of [[5, 5], [w - 5, 6], [5, h - 6], [w - 6, h - 5]]) dab(a, b, 1.8, 1.8, T.black); }
    line(B, T.black, 1.8, { closed: 1, even: 1 });
  });
}
function limb(d, k, sh, hi) { paint(d, k[0], { dir: 80, bw: 7 }); inside(d, () => { if (sh) paint(sh, k[1], { coat: .4 }); (hi || []).forEach(f => stroke(f, k[3], 6, { dry: .5 })); }); at(rr(-1, 1), rr(-1, 1), 1, 0, () => line(d, k[2], 2.6, { closed: 1, t0: .6, t1: .5 })); }

// The street. Buildings are painted square-on in their own units and then pushed into a quad (WARP).
'use strict';
const quad = (q, w, h, fn) => warped((x, y) => { const u = x / w, v = 1 + y / h, [a, b, c, d] = q, t = 1 - v; return [(a[0] * t + d[0] * v) * (1 - u) + (b[0] * t + c[0] * v) * u, (a[1] * t + d[1] * v) * (1 - u) + (b[1] * t + c[1] * v) * u]; }, fn);
const R = (x, y, w, h, col, o = {}) => paint(rect(x, y, w, h, o.k ?? 1), col, { coat: .5, ...o });
const drips = (x0, x1, y, len, col, n, w = 7) => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), l = len * rr(.25, 1); stroke([[x, y], [x + rr(-1.5, 1.5), y + l * .5], [x + rr(-2, 2), y + l]], col, w * rr(.5, 1.5), { dry: .85, hair: 1.2 }); } };
const scab = (x, y, w, h, col, edge) => { const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, k = rr(.65, 1.15); p.push([x + Math.cos(a) * w * k, y + Math.sin(a) * h * k, rnd() < .4 ? 1 : 0]); } if (edge) paint(p.map(q => [q[0] + 1.2, q[1] + 1.6, q[2]]), edge, { coat: 0 }); paint(p, col, { coat: 1 }); };
const crack = (x, y, dx, dy, col) => { const p = [[x, y]]; for (let i = 0; i < 6; i++) p.push([x += dx / 6 + rr(-3, 3), y += dy / 6 + rr(-2, 2), 1]); line(p, col, 1.5); };

function sky(W, y1) {
  const c = lt(T.grey, .42); paint([[0, 0, 1], [W, 0, 1], [W, y1, 1], [0, y1, 1]], c, { dir: 3, bw: 26, coat: 1.3 });
  for (let i = 0; i < W * y1 / 9000; i++) { const x = rr(-60, W), y = rr(10, y1 * .9), l = rr(70, 190); stroke([[x, y], [x + l * .5, y - rr(2, 8)], [x + l, y + rr(-3, 3)]], rnd() < .62 ? lt(c, .55) : dk(lt(T.grey, .3), .06), rr(12, 30), { dry: .7, hair: 1.8 }); }
}
const mould = (x, y, w, h, col, n, dir = 90) => { for (let i = 0; i < n; i++) { const X = x + rr(0, w), Y = y + rr(-3, h * .35), l = h * rr(.3, .9), a = dir * Math.PI / 180; stroke([[X, Y], [X + Math.cos(a) * l * .5 + rr(-2, 2), Y + Math.sin(a) * l * .5], [X + Math.cos(a) * l, Y + Math.sin(a) * l]], col, rr(8, 18), { dry: .95, hair: 2.2, rag: 1 }); } };
const weeds = (x, y, s, n = 9) => { for (let i = 0; i < n; i++) { const a = rr(-14, 14) * s; line([[x + rr(-6, 6) * s, y], [x + a * .5, y - rr(5, 10) * s], [x + a * 1.2, y - rr(8, 18) * s]], i % 3 ? mix(T.green, T.yellow, rr(.1, .45)) : dk(T.green, .2), 2.6 * s, { t0: .8, t1: .1 }); } };
function boulder(x, y, w, h, cloths) { // granite: ochre skin, black rain-tracks bending with the form
  at(x, y, 1, 0, () => {
    const X = p => p.map(q => [q[0] * w, q[1] * h, q[2]]), rock = mix(mix(T.yellow, T.earth, .35), T.grey, .56), dark = mix(rock, T.black, .5);
    const B = X([[0, 0, 1], [.03, -.22], [.12, -.45], [.26, -.62], [.42, -.82], [.6, -.96], [.76, -1], [.88, -.88], [.95, -.6], [.99, -.3], [1, 0, 1]]);
    paint(B, rock, { dir: 64, bw: 12, coat: 1.4 });
    inside(B, () => {
      paint(X([[.84, -1.1, 1], [.8, -.8], [.74, -.62], [.84, -.42], [.76, -.2], [.8, 0, 1], [1.2, 0, 1], [1.2, -1.1, 1]]), dark, { dir: 86, bw: 10 });
      paint(X([[.3, -.72], [.44, -.84], [.4, -.6], [.33, -.36], [.36, -.12], [.28, .05], [.18, .05], [.24, -.2], [.2, -.44]]), dark, { dir: 70, bw: 9 });
      paint(X([[.56, -.98], [.66, -1], [.62, -.74], [.54, -.5], [.56, -.3], [.5, -.24], [.48, -.5], [.52, -.76]]), mix(rock, T.black, .36), { dir: 80, bw: 8 });
      for (let i = 0; i < 10; i++) { const u = .16 + i * .07 + rr(-.03, .03), t = -.4 - .55 * Math.sin(u * 2.1); stroke(X([[u + .05, t], [u + rr(-.02, .02), t * .55], [u - .04, -.04]]), i % 3 ? mix(rock, T.black, .28) : lt(rock, .35), rr(6, 16), { dry: .9, hair: 2 }); }
      stroke(X([[.44, -.66], [.42, -.4], [.4, -.16]]), lt(rock, .4), w * .05, { dry: .8, hair: 2 }); stroke(X([[.68, -.86], [.66, -.6], [.62, -.36]]), lt(rock, .3), w * .05, { dry: .8, hair: 2 });
    });
    line(B, dk(rock, .7), 2.4, { t0: .5, t1: .5 });
    if (cloths) for (const [u, v, cw, ch, c, r] of cloths) at(u * w, v * h, 1, r, () => sheetUp(0, 0, cw, ch, c));
  });
}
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
const tyre = (x, y, s, k = .4) => at(x, y, s, 0, () => { dab(0, 3, 30, 30 * k, T.black); dab(0, 0, 30, 30 * k, mix(T.black, T.grey, .22)); dab(0, 0, 16, 16 * k, T.black); line([[-24, -4 * k], [-14, -18 * k], [2, -23 * k]], mix(T.black, T.grey, .5), 2.6); });
const bill = (x, y, w, h, c, r) => at(x, y, 1, r, () => { R(0, 0, w, h, c, { coat: .3 }); R(2, 2, w - 4, h * .22, [T.red, T.blue, T.green][x * 7 % 3 | 0], { coat: 0, k: .4 }); for (let i = 0; i < 3; i++) line([[3, h * (.4 + i * .17)], [w - 4 - rr(0, 5), h * (.4 + i * .17)]], T.black, 1, { even: 1 }); });
function louvre(x, y, w, h, cur) {
  R(x - 5, y - 5, w + 10, h + 10, dk(T.earth, .5)); R(x, y, w, h, dk(T.blue, .66)); if (cur) R(x + 2, y, w * .4, h, cur, { dir: 90 });
  const n = Math.round(h / 8); for (let i = 0; i < n; i++) { const Y = y + (i + .5) * h / n; if (rnd() < .07) continue; line([[x, Y], [x + w / 2 - 2, Y + rr(-.5, .5)]], mix(T.grey, T.blue, rr(.1, .4)), 4.2, { even: 1 }); line([[x + w / 2 + 2, Y], [x + w, Y + rr(-.7, .7)]], mix(T.grey, T.blue, rr(.1, .5)), 4.2, { even: 1 }); }
  R(x + w / 2 - 2, y, 4, h, dk(T.earth, .5), { coat: 0 }); R(x - 8, y + h + 4, w + 16, 6, T.grey, { coat: 0 }); line([[x - 8, y + h + 11], [x + w + 8, y + h + 11]], T.black, 2, { even: 1 });
}
const shirtUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .32, y - 1, 1], [x + w * .5, y + 4], [x + w * .68, y - 1, 1], [x + w, y, 1], [x + w * 1.12, y + h * .36, 1], [x + w * .86, y + h * .4, 1], [x + w * .84, y + h, 1], [x + w * .16, y + h + 1, 1], [x + w * .14, y + h * .4, 1], [x - w * .12, y + h * .36, 1]]; wear(D, col, { print: pr, sh: [[x + w * .6, y - 5, 1], [x + w * .55, y + h * .5], [x + w * .62, y + h + 5, 1], [x + w * 1.3, y + h + 5, 1], [x + w * 1.3, y - 5, 1]], line: 1.8, bw: 4 }); };
const sheetUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .5, y + 2], [x + w, y, 1], [x + w - 1, y + h, 1], [x + w * .5, y + h - 3], [x + 1, y + h + 1, 1]]; wear(D, col, { print: pr, folds: [[[x + w * .3, y + 2], [x + w * .26, y + h]], [[x + w * .66, y + 2], [x + w * .7, y + h]]], fw: 1.8, line: 1.8, bw: 4 }); };

// Storey building: 240 wide, 430 tall. Flats over a provisions shop.
function storey(q) {
  const wall = lt(mix(T.yellow, T.earth, .22), .5), low = mix(T.green, T.grey, .35);
  quad(q, 240, 430, () => {
    R(0, -430, 240, 432, wall, { dir: 86, bw: 13, coat: 1.2 });
    R(0, -70, 240, 72, low, { dir: 4 }); line([[0, -70], [120, -71], [240, -70]], T.black, 2, { even: 1 });
    scab(26, -250, 17, 24, mix(T.grey, T.white, .25), dk(wall, .4)); scab(104, -318, 9, 30, mix(T.grey, T.white, .2), dk(wall, .4)); scab(14, -84, 15, 30, mix(T.earth, T.grey, .4), T.black); scab(222, -100, 13, 24, mix(T.earth, T.grey, .4), T.black);
    mould(2, -424, 110, 70, mix(mix(T.black, T.green, .2), wall, .45), 13); mould(4, -196, 26, 90, mix(T.black, wall, .5), 5); mould(200, -192, 38, 60, mix(T.black, wall, .45), 5); drips(2, 116, -428, 60, mix(T.black, T.green, .3), 16, 8); drips(2, 116, -428, 105, mix(T.black, wall, .4), 7, 6);
    crack(104, -282, 10, 60, dk(wall, .6)); crack(18, -300, -8, 50, dk(wall, .6));
    louvre(28, -386, 68, 84, lt(T.red, .1)); drips(24, 100, -290, 44, mix(T.black, wall, .35), 9, 5);
    // balcony, cut into the front
    R(122, -404, 118, 198, dk(wall, .74), { dir: 88 }); R(130, -392, 60, 184, dk(wall, .42), { dir: 88 });
    R(150, -366, 30, 158, dk(T.earth, .55)); sheetUp(151, -364, 28, 118, T.yellow, b => cloth.leaves(b, T.red, T.white, 15));
    R(196, -380, 34, 60, dk(T.blue, .6)); for (let i = 0; i < 6; i++) line([[196, -374 + i * 10], [230, -374 + i * 10]], mix(T.grey, T.blue, .4), 4, { even: 1 });
    { const [px, py] = WARP(210, -262), w0 = WARP; WARP = null; at(px, py, .21 * Math.min((q[2][0] - q[3][0]) / 240, (q[3][1] - q[0][1]) / 430), -3, P.washer); WARP = w0; }

    line([[118, -352], [176, -344], [240, -354]], T.black, 1.5, { even: 1 });
    shirtUp(126, -348, 24, 30, T.white); sheetUp(182, -346, 20, 40, T.red); shirtUp(208, -349, 22, 27, T.blue);
    R(114, -410, 10, 206, lt(wall, .3), { dir: 88 }); line([[125, -410], [125, -204]], T.black, 2, { even: 1 });
    for (let i = 0; i < 15; i++) line([[128 + i * 8, -262], [128 + i * 8 + (i === 6 ? 4 : 0), -206]], T.black, i === 6 ? 1.6 : 2.4, { even: 1 }); line([[122, -262], [180, -260], [240, -262]], T.black, 4.4, { even: 1 }); line([[122, -236], [240, -236]], T.black, 2, { even: 1 });
    sheetUp(136, -264, 30, 46, T.blue, b => cloth.wheels(b, T.yellow, T.white, 17));
    R(-4, -212, 250, 15, T.grey, { dir: 2 }); line([[-4, -197], [120, -196], [246, -197]], T.black, 3, { even: 1 }); drips(0, 240, -200, 26, mix(T.black, T.green, .3), 20, 6);
    // shop mouth and shelves
    R(26, -160, 172, 162, '#17110f', { coat: 0 });
    for (const [sy, sh, kind] of [[-128, 24, 0], [-96, 24, 1], [-62, 25, 2]]) { let x = 32; while (x < 188) {
      const c = [T.red, T.yellow, T.blue, T.white, T.green, T.earth][rnd() * 6 | 0], d = dk(c, .25), l = [T.white, T.yellow, T.red][rnd() * 3 | 0], n = 1 + (rnd() * 4 | 0), t = rnd();
      for (let i = 0; i < n && x < 188; i++) { // several of the same thing side by side
        if (t < .34) { R(x, sy - 14, 9, 14, d, { coat: 0, k: .3 }); line([[x, sy - 14], [x + 9, sy - 14]], T.grey, 2.6, { even: 1 }); R(x + 1, sy - 10, 7, 5, l, { coat: 0, k: .3 }); if (kind) { R(x + .5, sy - 26, 9, 11, d, { coat: 0, k: .3 }); line([[x + .5, sy - 26], [x + 9.5, sy - 26]], T.grey, 2.2, { even: 1 }); } x += 10.5; }
        else if (t < .6) { paint([[x, sy], [x + 1, sy - sh * .8, 1], [x + 7, sy - sh * .86, 1], [x + 14, sy - sh * .78, 1], [x + 15, sy]], d, { coat: 0 }); dab(x + 7.5, sy - sh * .38, 4.6, 4, l); x += 13; }
        else if (t < .8) { paint([[x, sy, 1], [x, sy - 14], [x + 2.4, sy - 18], [x + 2.4, sy - 23, 1], [x + 5, sy - 23, 1], [x + 5, sy - 18], [x + 7, sy - 14], [x + 7, sy, 1]], d, { coat: 0 }); R(x + 1, sy - 11, 5, 5, l, { coat: 0, k: .3 }); x += 8.4; }
        else { for (let j = 0; j < 3; j++) R(x + (j % 2), sy - 7 - j * 7, 17, 6.4, j % 2 ? d : dk(c, .1), { coat: 0, k: .5 }); x += 18; }
      } x += rr(1, 5); }
      line([[28, sy + 1], [112, sy + 2], [196, sy + 1]], dk(T.earth, .3), 3.4, { even: 1 }); }
    R(206, -156, 28, 158, dk(T.green, .15), { dir: 88 }); line([[220, -154], [220, -2]], T.black, 2, { even: 1 }); for (const y of [-150, -110, -60]) { line([[209, y], [217, y], [217, y + 32], [209, y + 32]].map(p => [...p, 1]), dk(T.green, .6), 1.8, { closed: 1 }); line([[223, y], [231, y], [231, y + 32], [223, y + 32]].map(p => [...p, 1]), dk(T.green, .6), 1.8, { closed: 1 }); } line([[205, 0], [205, -157], [235, -157], [235, 0]].map(p => [...p, 1]), T.black, 2.6, { even: 1 });
  });
}
function leanTo(q) { // zinc over the shop, on crooked poles, with the board and hanging sachets
  quad(q, 240, 430, () => {
    for (const x of [20, 196]) { line([[x, -150], [x + 3, -70], [x - 1, 12]], T.black, 8.5, { even: 1 }); line([[x - .5, -150], [x + 2.5, -70], [x - 1.5, 11]], mix(T.earth, T.grey, .4), 5.5, { even: 1 }); }
    sheets(-6, 214, -200, -156, 12, mix(T.earth, T.grey, .25), 34);
  });
}
function strips(q, list) { quad(q, 240, 430, () => { for (const [x, c, d, n] of list) for (let i = 0; i < n; i++) { const X = x + Math.sin(i * .7 + x) * 1.6; R(X, -122 + i * 9.4, 9, 9, c, { coat: 0, k: .7 }); R(X + 2, -119 + i * 9.4, 5, 3.4, d, { coat: 0, k: .5 }); line([[X, -113 + i * 9.4], [X + 9, -113 + i * 9.4]], T.black, .9, { even: 1 }); } }); }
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
function bungalow(q, wall, o = {}) { // 200 x 120, hip roof
  quad(q, 200, 120, () => {
    R(0, -82, 200, 84, wall, { dir: 86, bw: 9 }); R(0, -20, 200, 22, dk(T.earth, .3), { dir: 3 }); mould(4, -78, 190, 30, mix(T.black, wall, .5), 9); drips(2, 198, -80, 26, mix(T.black, wall, .3), 14, 6); drips(2, 198, -22, 12, dk(wall, .5), 14, 8); scab(152, -30, 13, 11, mix(T.earth, T.grey, .4), T.black);
    R(82, -62, 28, 64, T.black, { coat: 0 }); R(79, -65, 34, 5, dk(T.earth, .5), { coat: 0 }); for (const x of [28, 138]) { R(x - 3, -65, 34, 38, dk(T.earth, .5), { coat: 0 }); R(x, -62, 13, 32, T.green, { dir: 88 }); R(x + 15, -62, 13, 32, o.shut || mix(T.green, T.grey, .4), { dir: 88 }); }
    sheets(-14, 214, -124, -80, 46, o.roof || mix(T.earth, T.black, .18), 32);
  });
}
function tree(x, y, s, dark) { // almond tree: flat shelves of leaf, each built from loaded dabs
  at(x, y, s, 0, () => {
    const lf = T.green, tk = mix(T.earth, T.black, .5); stroke('0,0 4,-50 -4,-104', tk, 15, { dry: .05 }); stroke('0,-60 -34,-96 -62,-112', tk, 6, { dry: .1 }); stroke('0,-70 30,-104 58,-120', tk, 6, { dry: .1 });
    for (const [cx, cy, w, h, n] of [[-46, -112, 56, 17, 70], [44, -124, 60, 19, 80], [0, -152, 66, 22, 90], [-14, -186, 42, 17, 55]]) { dab(cx, cy, w, h, dk(lf, .45)); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); const X = cx + Math.cos(a) * w * r * 1.08, Y = cy + Math.sin(a) * h * r * 1.15, up = Y < cy; dab(X, Y, rr(4, 7.5), rr(2.2, 3.6), i % 23 === 0 ? T.red : up ? mix(lf, T.yellow, rr(.12, .42)) : dk(lf, rr(.05, .3)), rr(-50, 50)); } }
  });
}
const palm = (x, y, s) => at(x, y, s, 0, () => { stroke('0,0 5,-46 0,-96', mix(T.earth, T.black, .5), 7, { dry: .05 }); for (let i = 0; i < 11; i++) { const a = -2.95 + i * .275, L = rr(36, 50), ex = Math.cos(a) * L, ey = -96 + Math.sin(a) * L * .7 + Math.abs(Math.cos(a)) * 22; stroke([[0, -96], [ex * .55, -104 + Math.sin(a) * L * .55], [ex, ey]], i % 2 ? T.green : dk(T.green, .3), 6, { dry: .6 }); } });

// Abeokuta taxi: dark green, two yellow lines, one white, black rubbing strip. 366 long.
function taxi(x, y, s) {
  at(x, y, s, 0, () => {
    paint('-8,-4! 40,-12 330,-12 380,-3! 384,8 330,14 30,14 -14,8', dk(T.earth, .5), { dir: 1 });
    const B = '2,-22! 0,-44 8,-60 34,-70 82,-80! 122,-128 142,-138 250,-139 280,-132 326,-86! 352,-78 362,-64 366,-24! 330,-14! 40,-13!';
    paint(B, T.green, { dir: 2, bw: 9 });
    inside(B, () => {
      paint('0,-30! 120,-26 240,-32 370,-30! 370,0! 0,0!', dk(T.green, .45), { dir: 1 }); paint('80,-140! 250,-150! 330,-132! 280,-131! 140,-132!', lt(T.green, .18), { coat: 0 });
      R(182, -80, 74, 66, mix(T.red, T.earth, .25), { dir: 2, coat: .8 }); scab(40, -44, 15, 9, T.grey, T.black);
      for (const [yy, c, w] of [[-67, T.yellow, 4.6], [-58, T.yellow, 4.6], [-47, T.white, 5.4]]) line([[2, yy + 3], [90, yy], [260, yy - 1], [366, yy + 1]], c, w, { even: 1 }); line([[2, -34], [180, -37], [366, -35]], T.black, 6.5, { even: 1 });
      stroke('16,-63 50,-72 78,-78', lt(T.green, .4), 4, { dry: .6 });
    });
    const gl = mix(T.grey, T.blue, .22), W1 = '96,-82! 130,-126! 178,-128! 180,-82!', W2 = '190,-82! 188,-128! 246,-128 262,-122 300,-84!';
    for (const w of [W1, W2]) { paint(w, dk(T.blue, .72), { coat: .5 }); inside(w, () => { stroke('90,-84 130,-132', gl, 9, { dry: .3 }); stroke('240,-84 276,-130', gl, 12, { dry: .3 }); paint('142,-82! 140,-108 150,-114 160,-108 162,-82!', T.black, { coat: 0 }); paint('216,-82! 214,-104 224,-110 234,-104 236,-82!', T.black, { coat: 0 }); }); line(w, T.white, 4, { closed: 1, even: 1 }); }
    line('92,-80! 90,-50 88,-22!', T.black, 2); line('185,-128! 184,-60 182,-18!', T.black, 2.6, { even: 1 }); line('258,-82! 256,-52 244,-34 236,-18!', T.black, 2.4); line('168,-73 180,-73', T.black, 4, { even: 1 }); line('240,-73 252,-73', T.black, 4, { even: 1 });
    paint('104,-86! 86,-90! 84,-76! 102,-74!', T.black, { coat: 0 }); paint('2,-54! 14,-64! 26,-62! 22,-48! 3,-44!', T.white, { coat: 0 }); paint('22,-48! 26,-62! 34,-62! 32,-48!', T.yellow, { coat: 0 }); line('2,-54! 14,-64! 34,-62! 32,-48! 3,-44!', T.black, 2, { closed: 1 }); paint('356,-74! 364,-60! 365,-48! 352,-50!', T.red, { coat: 0 });
    paint('-6,-36! 30,-33! 32,-20! -4,-18!', dk(T.grey, .55), { coat: 0 }); paint('336,-34! 372,-37! 372,-20! 338,-17!', dk(T.grey, .55), { coat: 0 }); paint('8,-38! 18,-38! 19,-17! 9,-17!', T.white, { coat: 0 });
    line(B, T.black, 3, { closed: 1, t0: .7, t1: .7 });
    for (const [wx, hub] of [[74, lt(T.green, .5)], [300, T.grey]]) { paint([[wx - 37, -16, 1], [wx - 33, -40], [wx, -52], [wx + 33, -40], [wx + 37, -16, 1]], '#140f0f', { coat: 0 }); dab(wx, -17, 29, 28, T.black); dab(wx, -17, 16, 16, hub); dab(wx, -17, 5, 5, T.black); for (let i = 0; i < 5; i++) dab(wx + Math.cos(i * 1.257) * 11, -17 + Math.sin(i * 1.257) * 11, 2.4, 2.4, T.black); line([[wx - 22, -32], [wx - 8, -42], [wx + 8, -42]], mix(T.black, T.grey, .4), 3); }
  });
}
function drum(x, y, s, bowl) { at(x, y, s, 0, () => { const D = '-34,-108! -36,-70 -35,-30 -32,0! 0,8 32,0! 35,-30 36,-70 34,-108!'; paint('-40,-2 0,12 60,8 74,2 40,-6', dk(T.earth, .5), { coat: 0 }); paint(D, T.blue, { dir: 88 }); inside(D, () => { paint('8,-120! 4,-60 12,20! 60,20! 60,-120!', dk(T.blue, .42), { dir: 88 }); stroke('-24,-100 -26,-50 -23,-8', lt(T.blue, .5), 6, { dry: .5 }); drips(-30, 30, -20, 26, T.earth, 8, 6); }); for (const y of [-74, -38]) line([[-36, y], [0, y + 9], [36, y]], dk(T.blue, .6), 3.4, { even: 1 }); line(D, T.black, 2.8, { closed: 1, even: 1 }); dab(0, -108, 34, 9, dk(T.blue, .6)); if (bowl) { paint('-28,-112! -24,-134! 26,-136! 30,-112! 0,-106', T.black, { coat: .4 }); dab(1, -135, 25, 6, mix(T.black, T.grey, .35)); } else { dab(0, -109, 30, 7, mix(T.earth, T.grey, .5)); line('-28,-110 0,-104 28,-110', T.black, 2); } }); }
function table(x, y, s) { // planks on trestles: cartons, bread, sachets, bottles of oil
  at(x, y, s, 0, () => {
    for (const X of [6, 118]) { line([[X, -44], [X + 2, 0]], T.black, 8, { even: 1 }); line([[X, -44], [X + 2, -1]], mix(T.earth, T.yellow, .3), 5, { even: 1 }); }
    paint('-6,-52! 132,-54! 134,-42! -6,-40!', mix(T.earth, T.yellow, .3), { dir: 1 }); line('-6,-52! 132,-54! 134,-42! -6,-40!', T.black, 2.2, { closed: 1, even: 1 });
    const bx = (a, b, w, h, c, l) => { R(a, b - h, w, h, c, { dir: 2 }); R(a + w * .72, b - h, w * .28, h, dk(c, .3), { coat: 0 }); R(a + w * .1, b - h * .62, w * .5, h * .26, l, { coat: 0 }); line(rect(a, b - h, w, h), T.black, 2, { closed: 1, even: 1 }); };
    bx(0, -53, 34, 26, mix(T.earth, T.yellow, .4), T.red); bx(4, -80, 27, 20, T.yellow, T.green); bx(98, -54, 30, 34, mix(T.earth, T.yellow, .4), T.blue);
    for (let i = 0; i < 4; i++) { const X = 42 + i * 13; paint([[X, -54, 1], [X, -76], [X + 4, -82], [X + 4, -90, 1], [X + 8, -90, 1], [X + 8, -82], [X + 11, -76], [X + 11, -54, 1]], i % 2 ? mix(T.yellow, T.red, .3) : dk(T.yellow, .25), { coat: 0 }); R(X + 3.5, -93, 5, 5, [T.red, T.blue][i % 2], { coat: 0 }); line([[X + 2.5, -58], [X + 2.5, -76]], lt(T.yellow, .6), 1.6); line([[X, -54, 1], [X, -76], [X + 4, -82], [X + 4, -90, 1], [X + 8, -90, 1], [X + 8, -82], [X + 11, -76], [X + 11, -54, 1]], T.black, 1.5); }
    bx(14, 2, 44, 36, mix(T.earth, T.yellow, .4), T.green); bx(66, 3, 38, 28, T.red, T.white);
  });
}
const pole = (x, y, h, r) => at(x, y, 1, r, () => { stroke([[0, 0], [0, -h / 2], [1, -h]], dk(mix(T.earth, T.grey, .4), .45), 8, { dry: .03 }); stroke([[-2, 0], [-2, -h / 2], [-1, -h]], mix(T.earth, T.grey, .5), 3, { dry: .2 }); line([[-20, -h + 12], [22, -h + 9]], T.black, 4.4, { even: 1 }); for (const a of [-17, -4, 10, 19]) dab(a, -h + 6, 2.2, 4, T.white); });
const wire = (a, b, sag, w = 1.5) => line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], T.black, w, { even: 1 });

// ---- people of the street, small ---------------------------------------------
Object.assign(P, {
  mum() { const k = SK.warm; // seen from behind, baby tied on
    slipper(-34, 0, 0, k, T.yellow); slipper(44, -6, -8, k, T.yellow); limb('-52,-170! -50,-70 -46,-16! -20,-16! -18,-80 -12,-170!', k); limb('10,-170! 20,-80 28,-24! 54,-24! 52,-90 50,-170!', k, '34,-170! 38,-20! 80,-20! 80,-170!');
    wear('-66,-400! -88,-320 -80,-160! 0,-150 74,-162! 84,-320 62,-400!', dk(T.blue, .35), { sh: '14,-410! 24,-150! 110,-150! 110,-410!', folds: ['-20,-380 -26,-260 -20,-160'] });
    const T1 = '-34,-606 -76,-586 -104,-490 -84,-476! -72,-390! 68,-390! 82,-476! 104,-490 78,-586 34,-606'; wear(T1, T.white, { print: b => cloth.stripes(b, T.black, 24, 9), sh: '22,-610! 20,-380! 120,-380! 120,-610!' });
    limb('-104,-492! -118,-440 -70,-400! -58,-420! -88,-446 -80,-484!', k); limb('104,-492! 120,-440 74,-400! 60,-420! 90,-446 80,-484!', k);
    wear('-78,-512 0,-534 78,-512 74,-430 40,-396 -40,-396 -76,-430', T.earth, { print: b => cloth.wheels(b, T.white, T.black, 40), sh: '20,-540! 20,-390! 100,-390! 100,-540!' });
    limb('-34,-612! -28,-590 28,-590 30,-612!', k); dab(0, -664, 50, 58, T.black); at(6, -528, .32, 14, () => { dab(-10, -90, 74, 84, T.black); dab(-52, -70, 28, 44, k[1]); }); line('-40,-690 0,-706 40,-690', mix(T.black, T.grey, .3), 4); dab(2, -724, 26, 22, T.black); line('-18,-706 2,-700 22,-706', T.red, 6, { even: 1 });
  },
  sack() { const k = SK.dark; // porter, sack on the head, one arm up
    slipper(-54, 0, 0, k, T.black); slipper(50, -10, -20, k, T.black); limb('-60,-250! -70,-100 -66,-18! -40,-18! -30,-110 -8,-250!', k); limb('-6,-250! 26,-110 42,-24! 66,-34! 60,-120 48,-250!', k, '30,-250! 44,-120 56,-20! 90,-20! 90,-250!');
    wear('-66,-400! -76,-300 -72,-220! -14,-214! 0,-290! 20,-214! 66,-226! 66,-400!', T.green, { sh: '14,-400! 30,-200! 100,-200! 100,-400!' }); wear('-34,-606 -74,-588 -84,-480 -70,-380! 66,-380! 80,-480 72,-588 34,-606', mix(T.red, T.yellow, .4), { sh: '16,-610! 26,-480 14,-370! 110,-370! 110,-610!', folds: ['-50,-430 -20,-416 10,-424'] });
    limb('-74,-580! -112,-540 -104,-460 -96,-420! -76,-424! -84,-470 -80,-530 -58,-560!', k); limb('50,-592! 96,-640 88,-720 76,-760! 56,-752! 62,-710 66,-650 40,-616!', k, '80,-600! 84,-700 70,-770! 130,-770! 130,-600!');
    limb('-26,-640! -26,-590 22,-590 26,-640!', k); at(-6, -616, .55, 0, () => { face34({ skin: k, jaw: 2, nose: 3, lid: 4, fold: 2 }); crop34(); });
    wear('-110,-742 -96,-722 0,-714 96,-722 116,-744 118,-800 90,-838 0,-846 -90,-836 -116,-800', lt(T.grey, .5), { sh: '30,-850! 20,-780 40,-700! 150,-700! 150,-850!', dark: T.grey, folds: ['-60,-830 -50,-780 -66,-730', '60,-830 70,-780 50,-730'] }); line('-80,-790 0,-780 90,-792', T.blue, 9, { even: 1 });
  },
  washer() { // at the rail, waist up; origin at the rail
    const k = SK.ochre; wear('-60,-10! -72,-120 -50,-170 -20,-180 26,-180 56,-168 74,-120 62,-10!', T.red, { print: b => cloth.wheels(b, T.white, T.red, 38), sh: '16,-190! 18,0! 100,0! 100,-190!' });
    limb('-66,-150! -100,-90 -66,-14! -46,-24! -70,-88 -44,-130!', k); limb('60,-150! 98,-90 70,-14! 50,-24! 72,-88 44,-130!', k); limb('-22,-210! -20,-168 24,-168 26,-210!', k); at(-4, -190, .56, 8, () => { face34({ skin: k, jaw: 2, cheek: 4, nose: 1, lid: 5, down: 2, fold: 1 }); tie34(T.white, { kr: 20 }); });
  }
});

function blocks(x, y, s) { // sandcrete blocks and a heap of sharp sand: somebody is always building
  at(x, y, s, 0, () => {
    const sand = mix(T.earth, T.white, .42), H = '-92,4! -70,-14 -42,-40 -18,-50 4,-38 30,-14 52,4!'; paint(H, sand, { dir: 30, bw: 7 }); inside(H, () => { paint('-14,-60! -8,-34 4,-18 2,10! 80,10! 80,-60!', dk(sand, .26), { dir: 50, bw: 6 }); }); line(H, dk(sand, .6), 2, { t0: .4 });
    const b = (X, Y, w = 36) => { paint([[X, Y, 1], [X + 1, Y - 17, 1], [X + w, Y - 18, 1], [X + w, Y - 1, 1]], mix(T.grey, T.black, rr(.05, .28)), { dir: 2, bw: 5 }); paint([[X + w, Y - 1, 1], [X + w, Y - 18, 1], [X + w + 10, Y - 23, 1], [X + w + 10, Y - 7, 1]], mix(T.grey, T.black, .5), { coat: 0 }); paint([[X + 1, Y - 17, 1], [X + 11, Y - 23, 1], [X + w + 10, Y - 23, 1], [X + w, Y - 18, 1]], lt(T.grey, .3), { coat: 0 }); line([[X, Y, 1], [X + 1, Y - 17, 1], [X + w, Y - 18, 1], [X + w, Y - 1, 1]], T.black, 1.8, { closed: 1, t0: .7, t1: .6 }); };
    b(34, 4); b(73, 5); b(112, 4); b(46, -13); b(85, -13); b(58, -30); b(20, 16, 34);
  });
}
P.sweeper = () => { // bent double over a short palm broom, free hand behind her back
  const k = SK.deep, w = T.red;
  slipper(8, 0, 0, k, T.green); slipper(86, -4, -6, k, T.green); limb('10,-90! 8,-20 34,-18 44,-90!', k); limb('76,-90! 84,-24 110,-24 112,-90!', k);
  wear('24,-352 0,-290 -8,-180 -10,-72! 60,-62 124,-78! 134,-180 132,-290 104,-352', w, { print: b => { cloth.stripes(b, T.white, 40, 5); cloth.wheels(b, T.yellow, T.black, 60); }, sh: '80,-370! 64,-260 84,-160 70,-50! 170,-50! 170,-370!', folds: ['40,-320 24,-200 20,-90', '96,-310 104,-200 90,-90'] });
  limb('-96,-330! -112,-270 -104,-200! -84,-198! -84,-262 -62,-316!', k, '-84,-330! -92,-260 -94,-190! -60,-190! -50,-320!'); hand(-95, -200, 6, .9, k, 'fist');
  for (let i = 0; i < 22; i++) line([[-96 + rr(-4, 4), -178], [-124 + rr(-16, 12), -100], [-156 + i * 3.4 + rr(-5, 5), -8 - rr(0, 16)]], i % 3 ? mix(T.earth, T.yellow, .5) : dk(T.earth, .4), 3, { t0: .8 }); line([[-108, -164], [-88, -160]], T.black, 6, { even: 1 });
  wear('120,-352 60,-400 -30,-416 -104,-398 -140,-360 -120,-316! -40,-314 40,-312 110,-318', mix(T.green, T.grey, .3), { sh: '130,-330! 40,-344 -50,-350 -130,-336! -130,-290! 130,-290!', folds: ['60,-388 40,-360 44,-326', '-60,-400 -74,-370 -64,-336'], hi: ['-80,-396 -20,-406 40,-394'] });
  limb('-60,-392! -10,-424 40,-430 74,-416! 78,-398! 40,-406 0,-396 -36,-368!', k); hand(66, -408, -84, .8, k);
  limb('-124,-388! -160,-380 -176,-352! -150,-330! -122,-336 -104,-352!', k);
  at(-172, -322, .55, -46, () => { faceSide({ skin: k, fore: 2, nose: -5, lip: -5, chin: 0 }); hairSide.crop({}); paint('-54,-168 -30,-206 20,-222 72,-204 96,-150 88,-104 60,-96 40,-130 4,-146 -30,-152', T.yellow, { dir: 20 }); line('-44,-160 0,-184 50,-168 86,-120', dk(T.yellow, .5), 4); line('-54,-168 -30,-206 20,-222 72,-204 96,-150 88,-104 60,-96 40,-130 4,-146 -30,-152', T.black, 3.4, { closed: 1 }); paint('84,-110 116,-96 108,-66 84,-84', T.yellow, { coat: 0 }); });
};

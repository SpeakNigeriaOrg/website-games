// From story/paint, cut down to what this film uses.
'use strict';
const EARTHW = mix(T.earth, T.white, .36), NIGHT = mix(mix(T.blue, T.black, .5), T.white, .06);
const wide = () => X1 - X0 + 20, bandR = (y0, y1, c, o) => R(X0 - 10, y0, wide(), y1 - y0, c, o), rule = (y, c, w) => line([[X0 - 10, y], [(X0 + X1) / 2, y + .8], [X1 + 10, y]], c, w, { even: 1 });
function mango(x, y, top) { // trunk and a head of dark leaves that goes on up past the picture
  const c = mix(T.earth, T.black, .42), D = [[x - 20, y, 1], [x - 13, y - 60], [x - 15, y - 130], [x - 40, top + 40, 1], [x - 14, top + 44, 1], [x + 2, top + 74], [x + 26, top + 30, 1], [x + 46, top + 36, 1], [x + 17, y - 120], [x + 15, y - 50], [x + 26, y, 1]];
  paint(D, c, { dir: 86, bw: 7 }); inside(D, () => paint([[x + 4, y + 5, 1], [x + 3, y - 60], [x + 5, y - 140], [x + 30, top, 1], [x + 70, top, 1], [x + 70, y + 5, 1]], dk(c, .35), { coat: .4 })); line(D, INKC, 2.6, { closed: 1, t0: .6, t1: .6 });
  const L = mix(T.green, T.yellow, .1); for (const [a, b, w, h] of [[x + 60, top + 6, 74, 40], [x - 66, top + 12, 70, 42], [x, top - 8, 84, 48], [x + 118, top - 22, 56, 34], [x - 6, top - 74, 120, 62], [x + 90, top - 92, 80, 54], [x - 100, top - 70, 80, 60]]) if (b + h > Y0 - 20) bush(a, b, w, h, L, { hi: mix(L, T.yellow, .4), s: 1.25 });
  for (const [a, b] of [[x + 44, top + 36], [x + 86, top + 28], [x - 44, top + 42], [x - 88, top + 34]]) { line([[a, b - 12], [a, b]], INKC, 1.4, { even: 1 }); paint(ell(7, 1.25, 10, a, b + 7), mix(T.yellow, T.green, .3), { coat: .3 }); paint([[a + 1, b, 1], [a + 3, b + 14, 1], [a + 9, b + 12], [a + 8, b + 1]], mix(T.yellow, T.red, .35), { coat: 0 }); line(ell(7, 1.25, 10, a, b + 7), INKC, 1.8, { closed: 1 }); }
}
function tank(x, y) { for (const d of [-20, 20]) line([[x + d, y], [x + d * .8, y - 86]], dk(T.blue, .2), 4, { even: 1 }); for (const b of [0, -30, -60]) { line([[x - 19, y + b], [x + 17, y + b - 28]], dk(T.blue, .2), 2.2, { even: 1 }); line([[x + 19, y + b], [x - 17, y + b - 28]], dk(T.blue, .2), 2.2, { even: 1 }); } const D = [[x - 26, y - 86, 1], [x - 27, y - 128], [x - 14, y - 140], [x + 14, y - 140], [x + 27, y - 128], [x + 26, y - 86, 1]]; paint(D, T.black, { dir: 88 }); inside(D, () => stroke([[x - 20, y - 126], [x - 19, y - 90]], T.grey, 6, { dry: .6 })); line(D, INKC, 2.4, { closed: 1 }); }
const PLACE = {
  lane: { paint() {
    bandR(Y0 - 10, 150, SK, { dir: 3, bw: 16 }); tank(372, 140); if (X0 < -60) { R(-150, 70, 100, 80, lt(T.yellow, .4), { coat: .3 }); roofline(-164, -40, 74, 24, mix(T.blue, T.grey, .5), 14); }
    R(206, 70, 116, 80, PINKW, { coat: .4 }); for (const x of [224, 280]) pane(x, 92, 22, 28, T.white); roofline(190, 338, 74, 30, mix(T.red, T.earth, .4), 16); if (X1 > 400) banana(440, 150, 90, 6);
    bandR(136, 230, MINT, { dir: 88, bw: 14, coat: .8 }); bandR(128, 138, lt(T.earth, .16), { coat: .3 }); rule(138, dk(T.earth, .5), 1.8); rule(128, dk(T.earth, .4), 1.8);
    { const G = mix(T.green, T.blue, .2); R(262, 118, 78, 112, G, { dir: 88, coat: .6 }); for (const x of [262, 301]) { line(rect(x + 4, 126, 31, 96), lt(G, .4), 2.4, { closed: 1, even: 1 }); for (let i = 0; i < 3; i++) line([[x + 20, 134 + i * 28], [x + 31, 148 + i * 28], [x + 20, 162 + i * 28], [x + 9, 148 + i * 28]].map((q) => [...q, 1]), T.yellow, 2.2, { closed: 1, even: 1 }); } line([[301, 118], [301, 230]], INKC, 2.4, { even: 1 }); line(rect(262, 118, 78, 112), INKC, 2.6, { closed: 1, even: 1 }); for (const x of [250, 340]) { R(x, 108, 12, 122, lt(T.white, .1), { coat: .3 }); line(rect(x, 108, 12, 122), INKC, 2, { closed: 1, even: 1 }); dab(x + 6, 104, 8, 7, T.yellow); line(ell(7.5, .9, 10, x + 6, 104), INKC, 1.8, { closed: 1 }); } }
    kerb(X0 - 20, X1 + 20, 228, 9); bandR(237, 400 + 20, EARTHW, { dir: 2, bw: 16, coat: .8 }); for (let i = 0; i < 26; i++) { const x = rr(X0, X1), y = rr(248, 396); line([[x, y], [x + rr(14, 46), y + rr(-1, 1)]], i % 2 ? mix(T.earth, T.white, .2) : mix(T.earth, T.white, .5), rr(1.2, 2.2), { t0: .1, t1: .1 }); }
    for (const [x, y, l] of [[160, 239, 9], [168, 239, 12], [176, 239, 8], [236, 239, 10], [-40, 239, 11], [352, 240, 11], [360, 240, 8]]) leaf(x, y, l, 2, -90 + (x % 7) * 6 - 18, LEAF);
    paint([[-70, 330], [-20, 306], [80, 300], [170, 312], [190, 334], [120, 356], [0, 360]], mix(T.earth, T.white, .12), { coat: .3 }); // the shade under the tree
    mango(52, 312, 40);
  } },
};

// For the film "Come Back, Car!": a small red car seen from the side, turned to the right, the shopping, and the road.
'use strict';
const WINB = '-56,-96! -40,-148! -5,-151! -5,-96!', WINF = '7,-96! 7,-151! 34,-149! 64,-96!', CARC = lt(T.red, .1); // its two windows
function carWindows() { g.beginPath(); for (const d of [WINB, WINF]) { flat(d, true).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } }
globalThis.moreCels = () => {
  cel('carin', [-70, -156, 74, -84], () => { paint('-60,-90! -44,-153! 36,-153! 70,-90!', mix(T.blue, T.white, .6), { coat: .3 }); for (const x of [-34, 24]) wear([[x - 20, -88, 1], [x - 21, -112], [x - 14, -122], [x - 3, -118], [x + 2, -88, 1]], mix(T.earth, T.black, .3), { line: 2.2 }); }); // inside: two seats against the light
  cel('carbody', [-134, -176, 138, -14], () => {
    g.save(); g.beginPath(); g.rect(-200, -200, 400, 220); for (const d of [WINB, WINF]) { flat(d, true).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } g.clip('evenodd');
    const D = '-122,-32! -126,-62 -120,-88 -104,-97! -70,-101! -50,-150 -38,-161 0,-164 32,-161 46,-151 76,-101! 108,-94 124,-80 128,-56 125,-32!'; wear(D, CARC, { line: 3.6, sh: '-130,-50! 0,-46 130,-50! 130,-20! -130,-20!', bw: 9 });
    stroke('-112,-88 -60,-92 40,-92 104,-86', lt(CARC, .3), 5, { dry: .5 }); line('-124,-60 0,-57 126,-60', T.white, 5, { even: 1 }); line('-124,-63.5 0,-60.5 126,-63.5', INKP, 1.4, { even: 1 }); line('-124,-56.5 0,-53.5 126,-56.5', INKP, 1.4, { even: 1 }); g.restore();
    for (const d of [WINB, WINF]) line(d, INKP, 3, { closed: 1, even: 1 }); line('1,-96! 1,-36!', INKP, 2, { even: 1 }); for (const x of [-14, 48]) line([[x - 8, -82], [x + 4, -82]], INKP, 4.4, { even: 1 }); // doors and handles
    for (const [x, c] of [[-123, lt(T.red, .2)], [121, lt(T.yellow, .35)]]) { paint(ell(8, 1.2, 10, x, -76), c, { coat: 0 }); line(ell(8, 1.2, 10, x, -76), INKP, 2.4, { closed: 1, even: 1 }); }
    for (const x of [-74, 76]) paint([[x - 32, -26, 1], [x - 30, -46], [x - 16, -59], [x, -62], [x + 16, -59], [x + 30, -46], [x + 32, -26, 1]], T.black, { coat: 0 }); for (const [a, b] of [[-132, -104], [106, 134]]) { R(a, -40, b - a, 11, T.grey, { coat: .2 }); line(rect(a, -40, b - a, 11), INKP, 2.4, { closed: 1, even: 1 }); } R(-44, -34, 90, 6, dk(CARC, .6), { coat: 0 });
    line('-44,-166 40,-166', INKP, 5, { even: 1 }); for (const x of [-38, 0, 34]) line([[x, -166], [x, -160]], INKP, 4, { even: 1 }); // a rack on the roof
  });
  cel('wheel', [-29, -29, 29, 29], () => { paint(ell(25, 1, 16), T.black, { coat: .3 }); line(ell(25, 1, 16), INKP, 2.4, { closed: 1, even: 1 }); paint(ell(14, 1, 14), T.grey, { coat: .3 }); line(ell(14, 1, 14), INKP, 2, { closed: 1, even: 1 }); for (let i = 0; i < 5; i++) line([[0, 0], [Math.cos(i * 1.257) * 12, Math.sin(i * 1.257) * 12]], INKP, 2.4, { even: 1 }); dab(0, 0, 4, 4, T.white); });
  const bag = (n, c, what) => cel(n, [-26, -56, 26, 6], () => { line('-10,-32 -8,-48 8,-48 10,-32', INKP, 6, { even: 1 }); line('-10,-32 -8,-48 8,-48 10,-32', lt(c, .3), 2.6, { even: 1 }); what(); wear('-20,-32! 20,-32! 17,0! -17,0!', c, { line: 2.8, sh: '5,-34! 7,2! 24,2! 24,-34!' }); line('-18,-20 18,-20', lt(c, .5), 3.4, { even: 1 }); });
  bag('bagA', T.yellow, () => { for (const [x, l] of [[-12, 18], [-4, 24], [6, 20]]) leaf(x, -30, l, 5, -95 + x * 2, LEAF); }); bag('bagB', T.blue, () => { for (const [x, y] of [[-8, -34], [5, -36]]) { paint(ell(8, 1, 10, x, y), lt(T.red, .12), { coat: 0 }); line(ell(8, 1, 10, x, y), INKP, 2, { closed: 1 }); } });
  cel('puff', [-30, -20, 30, 18], () => { const c = mix(T.grey, T.white, .5); for (const [x, y, r] of [[-14, 2, 10], [0, -6, 12], [14, 1, 10], [4, 6, 9]]) dab(x, y, r, r * .8, c); line('-24,4 -18,-8 -6,-10 2,-19 12,-10 22,-6 25,4', dk(c, .4), 2.4); }, { relief: 0 });
};
/** The car. p: x, y (the road under its middle), s, up (a jolt), tilt, w (its wheels, in degrees). seats: draws whoever is inside, in the car's own units. */
function drawCar(p, seats) {
  on(p.x, p.y, 0, p.s, p.s, () => {
    on(0, -p.up, p.tilt, 1, 1, () => { put('carin'); g.save(); carWindows(); g.clip(); seats?.(); g.restore(); put('carbody'); });
    for (const x of [-74, 76]) on(x, -25, p.w, 1, 1, () => put('wheel'));
  });
}
const palm = (x, y, h) => { stroke([[x, y], [x + 5, y - h * .5], [x - 2, y - h]], mix(T.earth, T.white, .12), 9, { dry: .1 }); line([[x - 5, y], [x, y - h * .5], [x - 6, y - h]], INKC, 1.8); line([[x + 5, y], [x + 10, y - h * .5], [x + 3, y - h]], INKC, 1.8); for (const r of [-172, -140, -108, -74, -40, -8]) frond(x - 2, y - h, h * .62, r, LEAF, 9); };
function shopfront(x, w, y, h, wall, roof, door, stripe) { // a small painted shop with a striped cloth over its counter
  R(x, y - h, w, h, wall, { dir: 88, coat: .4 }); line(rect(x, y - h, w, h), INKC, 2.2, { closed: 1, even: 1 }); roofline(x - 9, x + w + 9, y - h + 2, 26, roof, Math.round(w / 8)); R(x + w - 34, y - 62, 24, 62, door, { dir: 88 }); line(rect(x + w - 34, y - 62, 24, 62), INKC, 2, { closed: 1, even: 1 }); dab(x + w - 15, y - 30, 2, 2, T.yellow);
  const a = x + 9, b = x + w - 42, n = 5, d = (b - a + 8) / n; R(a, y - 60, b - a, 34, dk(T.blue, .5), { coat: .2 }); for (let i = 0; i < 4; i++) { dab(a + 7 + i * (b - a - 12) / 3, y - 32, 5, 5, [T.red, T.yellow, lt(T.green, .3), T.white][i]); } line(rect(a, y - 60, b - a, 34), INKC, 2, { closed: 1, even: 1 }); for (let i = 0; i < n; i++) paint([[a - 4 + i * d, y - 66, 1], [a - 4 + (i + 1) * d, y - 66, 1], [a - 7 + (i + 1) * (d + 1.2), y - 48, 1], [a - 7 + i * (d + 1.2), y - 48, 1]], i % 2 ? T.white : stripe, { coat: 0 }); line([[a - 7, y - 48, 1], [a - 4, y - 66, 1], [b + 4, y - 66, 1], [b + 6, y - 48, 1]], INKC, 2, { closed: 1, even: 1 });
}
PLACE.road = { paint() {
  bandR(Y0 - 10, 220, SK, { dir: 3, bw: 16 }); if (Y0 < -20) { for (const [x, y] of [[80, -60], [270, -110], [200, -180]]) if (y > Y0) for (const [a, b, r] of [[-20, 4, 13], [0, -4, 18], [20, 3, 14]]) dab(x + a, y + b, r * 1.3, r * .8, lt(SK, .5)); }
  dab(300, 34, 19, 19, lt(T.yellow, .25)); for (const [x, y, k] of [[214, 62, .8], [330, 78, 1]]) for (const [a, b, r] of [[-20, 4, 13], [0, -4, 18], [20, 3, 14]]) dab(x + a * k, y + b * k, r * 1.3 * k, r * .8 * k, lt(SK, .55)); R(118, 122, 96, 110, lt(T.yellow, .3), { dir: 88, coat: .4 }); line(rect(118, 122, 96, 110), INKC, 2, { closed: 1, even: 1 }); for (const [a, b] of [[140, 142], [180, 142], [140, 182], [180, 182]]) pane(a - 6, b, 20, 24, T.white); roofline(110, 222, 124, 22, mix(T.green, T.grey, .3), 12); palm(206, 230, 104); shopfront(-6, 128, 232, 108, PINKW, mix(T.blue, T.grey, .3), mix(T.green, T.blue, .2), T.red); shopfront(222, 146, 232, 118, BUTTER, mix(T.red, T.earth, .4), T.blue, lt(T.green, .25));
  if (X1 > 370) { palm(398, 226, 176); shopfront(432, 130, 232, 104, MINT, mix(T.red, T.earth, .4), T.red, T.yellow); palm(600, 226, 140); } if (X0 < -12) { palm(-34, 226, 170); shopfront(-200, 136, 232, 112, lt(T.blue, .5), mix(T.red, T.earth, .4), T.yellow, T.blue); palm(-236, 226, 150); }
  bandR(230, 330, mix(T.white, T.grey, .45), { dir: 2, bw: 14, coat: .7 }); rule(232, INKC, 1.8); for (let y = 246, i = 0; y < 326; y += 20 + i * 5, i++) { rule(y, mix(T.grey, T.earth, .35), 1.4); } for (let i = -14; i < 15; i++) line([[180 + i * 34, 233], [180 + i * 56, 326]], mix(T.grey, T.earth, .35), 1.4, { even: 1 });
  kerb(X0 - 20, X1 + 20, 326, 11); bandR(337, 430, mix(T.grey, T.black, .55), { dir: 1, bw: 14, coat: .7 }); rule(337, INKC, 2.2); for (let x = Math.floor(X0 / 90) * 90 + 10; x < X1; x += 90) R(x, 372, 48, 6, T.white, { coat: .3 });
} };

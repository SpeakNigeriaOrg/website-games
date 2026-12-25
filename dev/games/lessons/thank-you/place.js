// The place behind the friend beside the answer, painted once with the art kit's brush: a swept compound.
import { T, as, at, box as span, cel, dab, dk, ell, frame, inside, leaf, line, lt, mix, paint, put, reseed, rr, stroke, use } from '../../artkit/core.js';
import { flatLeafPot, frond } from '../../artkit/props.js';
const INK = '#1b1210', box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]], out = (d, w = 3, c = INK) => line(d, c, w, { closed: 1, t0: .6, t1: .6 });
void span; void put;

function flats(x0, w, base, night) { // the neighbours: blocks of flats and roofs over the wall
  for (let X = x0 - 60, i = 0; X < x0 + w + 60; i++) {
    const W = rr(150, 220), H = [250, 170, 330, 200, 290][i % 5], day = [mix(T.yellow, T.white, .5), mix(T.red, T.white, .6), mix(T.blue, T.white, .58), mix(T.green, T.white, .62)][i % 4], c = night ? mix(day, '#1c2547', .74) : day, y = base - H; paint(box(X, y, W, H + 40), c, { dir: 88, bw: 15 });
    paint(box(X - 8, y - 10, W + 16, 14), dk(c, .28), { dir: 2, bw: 6 }); line([[X - 8, y - 10], [X + W + 8, y - 10]], dk(c, .55), 2.4); line([[X, y], [X, base]], dk(c, .4), 2.4); line([[X + W, y], [X + W, base]], dk(c, .4), 2.4);
    for (let r = 0; r < Math.floor(H / 78); r++) for (let q = 0; q < 3; q++) { const px = X + W * (.12 + q * .3), py = y + 20 + r * 78, lit = night && (r * 3 + q * 5 + i) % 4 !== 1, P = box(px, py, W * .17, 38); paint(P, lit ? mix(T.yellow, T.white, .35) : night ? '#1b2440' : mix(T.blue, T.white, .34), { coat: .2 }); line(P, dk(c, .55), 2.4, { closed: 1 }); line([[px + W * .085, py], [px + W * .085, py + 38]], dk(c, .5), 1.6); }
    X += W + rr(4, 40);
  }
}
function sky([x, y, w], base, night) {
  if (night) { for (let i = 0; i < 9; i++) paint(box(x - 20, y + i * (base - y) / 9 - 10, w + 40, (base - y) / 9 + 24), mix('#141b3a', '#4a3f6b', i / 9), { dir: 2, bw: 26, coat: .8 }); for (let i = 0; i < w / 14; i++) dab(rr(x, x + w), rr(y, base - 120), rr(1, 2.6), rr(1, 2.6), mix(T.white, T.yellow, .3)); dab(x + w * .84, y + 76, 34, 34, lt(T.yellow, .75)); dab(x + w * .84 - 13, y + 68, 29, 29, '#1b2246'); return; }
  const c = mix(mix(T.blue, T.white, .72), T.grey, .2); for (let i = 0; i < 7; i++) paint(box(x - 20, y + i * (base - y) / 7 - 10, w + 40, (base - y) / 7 + 24), mix(c, mix(T.white, T.yellow, .3), i * .1), { dir: 2, bw: 26, coat: .8 });
  for (let i = 0; i < Math.ceil(w / 420); i++) for (const [a, b, r] of [[-46, 6, 34], [0, -6, 46], [48, 7, 36]]) paint(ell(r, .5, 14, x + 160 + i * 430 + a, y + 70 + (i * 83) % 60 + b), lt(T.white, .6), { dir: 5, coat: .5 });
}
function compound(V, night) {
  const [x, y, w, h] = V, top = -210, low = y + h; sky(V, top, night); flats(x, w, top + 20, night);
  const wc = night ? mix(mix(T.earth, T.white, .3), '#2a2547', .5) : mix(T.yellow, T.white, .5), band = night ? mix(T.green, '#1c2040', .45) : T.green; paint(box(x - 20, top, w + 40, -top + 10), wc, { dir: 3, bw: 18 }); paint(box(x - 20, top - 14, w + 40, 20), dk(wc, .2), { dir: 2, bw: 8 }); line([[x - 20, top - 14], [x + w + 20, top - 14]], dk(wc, .6), 3); paint(box(x - 20, -62, w + 40, 66), band, { dir: 2, bw: 12 }); line([[x - 20, -62], [x + w + 20, -62]], dk(band, .5), 2.6);
  for (let X = x - 10; X < x + w; X += 118) { const D = [[X + 59, -178, 1], [X + 92, -136, 1], [X + 59, -94, 1], [X + 26, -136, 1]]; paint(D, mix(wc, night ? T.red : T.earth, .34), { coat: .4 }); line(D, dk(wc, .34), 2.2, { closed: 1 }); dab(X + 59, -136, 8, 9, wc); }
  const g = night ? mix(mix(T.earth, T.white, .1), '#2a2547', .5) : mix(T.earth, T.white, .52); paint(box(x - 20, -4, w + 40, low + 30), g, { dir: 2, bw: 20 }); line([[x - 20, -3], [x + w + 20, -3]], dk(g, .55), 3); for (let X = x - 40; X < x + w + 60; X += 104) line([[X, -2], [X + (X - x - w / 2) * .16, low + 10]], dk(g, .2), 2.2); line([[x - 20, low * .42], [x + w + 20, low * .42]], dk(g, .2), 2.2);
  for (const [X, k] of [[x + 44, 'palm'], [x + w - 46, 'croton']]) flatLeafPot(X, 14, 1.5, k); void frond;
}
export function backdrop(cv, kind, view, k) {
  cv.width = Math.ceil(view[2] * k); cv.height = Math.ceil(view[3] * k); const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -view[0] * k, -view[1] * k); use(c); reseed(kind.length * 7 + 3);
  compound(view, kind !== 'compound');
}

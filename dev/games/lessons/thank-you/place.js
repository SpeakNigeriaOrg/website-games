// The places, painted once with the art kit's brush: a swept compound by day, the same street at night with its windows lit, and the parlour.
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
function strings(V) { // lights over the party: an evening in the same compound
  const [x, y, w] = V; for (const [d, n] of [[y + 40, 0], [y + 96, 1]]) { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([x - 10 + u * (w + 20), d + Math.sin(u * Math.PI) * 50]); } line(P, INK, 2.6, { even: 1 }); P.slice(1, -1).forEach(([X, Y], i) => { const c = [T.yellow, T.red, lt(T.blue, .3), lt(T.green, .4)][(i + n) % 4]; dab(X, Y + 15, 22, 22, mix(c, '#2a2547', .62)); paint(ell(11, 1.15, 12, X, Y + 14), lt(c, .25), { coat: .2 }); line(ell(11, 1.15, 12, X, Y + 14), INK, 2, { closed: 1 }); }); }
}
function parlour([x, y, w, h]) {
  const c = mix(T.blue, T.white, .66), low = y + h; paint(box(x - 20, y - 10, w + 40, -y + 20), c, { dir: 86, bw: 22 }); paint(box(x - 20, -120, w + 40, 124), mix(T.blue, T.green, .35), { dir: 2, bw: 14 }); paint(box(x - 20, -130, w + 40, 14), lt(T.white, .3), { dir: 2, bw: 6 }); line([[x - 20, -130], [x + w + 20, -130]], INK, 2.2); line([[x - 20, -116], [x + w + 20, -116]], INK, 2.2);
  const f = mix(T.red, T.white, .3); paint(box(x - 20, 0, w + 40, low + 20), f, { dir: 2, bw: 16 }); line([[x - 20, 0], [x + w + 20, 0]], INK, 3); for (let X = x - 80; X < x + w + 80; X += 92) line([[X, 0], [X + (X - x - w / 2) * .2, low + 10]], dk(f, .2), 2.4); line([[x - 20, low * .45], [x + w + 20, low * .45]], dk(f, .2), 2.4);
  const X = x + w * .5 - 128, Y = -560, P = box(X, Y, 256, 270); paint(box(X - 16, Y - 16, 288, 302), lt(T.white, .3), { coat: .3 }); out(box(X - 16, Y - 16, 288, 302), 3); paint(P, mix(T.blue, T.white, .82), { dir: 4, bw: 16 }); inside(P, () => { for (const [a, b, q, k] of [[-10, 120, 130, T.yellow], [110, 90, 90, T.red], [190, 140, 110, T.green]]) { paint(box(X + a, Y + b, q, 200), mix(k, T.white, .5), { dir: 88, bw: 12 }); for (let j = 0; j < 2; j++) paint(box(X + a + 18 + j * 36, Y + b + 24, 20, 28), mix(T.blue, T.white, .3), { coat: .2 }); } }); out(P, 3); line([[X + 128, Y], [X + 128, Y + 270]], INK, 5); // the window
  for (const s of [0, 1]) { const D = s ? [[X + 262, Y - 30, 1], [X + 352, Y - 30, 1], [X + 350, Y + 380, 1], [X + 292, Y + 380, 1], [X + 268, Y + 200]] : [[X - 6, Y - 30, 1], [X - 96, Y - 30, 1], [X - 94, Y + 380, 1], [X - 36, Y + 380, 1], [X - 12, Y + 200]]; paint(D, T.yellow, { dir: 88, bw: 14 }); inside(D, () => { for (let j = 0; j < 6; j++) { const a = X + (s ? 272 : -92) + j * 16; line([[a, Y - 30], [a + (s ? 5 : -5), Y + 390]], dk(T.yellow, .26), 3); } }); out(D, 3); } line([[X - 110, Y - 32], [X + 366, Y - 32]], INK, 8);
  for (const [a, k] of [[x + 60, 'palm'], [x + w - 60, 'croton']]) flatLeafPot(a, 12, 1.7, k);
}
export function backdrop(cv, kind, view, k) {
  cv.width = Math.ceil(view[2] * k); cv.height = Math.ceil(view[3] * k); const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -view[0] * k, -view[1] * k); use(c); reseed(kind.length * 7 + 3);
  if (kind === 'parlour') parlour(view); else compound(view, kind !== 'compound'); if (kind === 'party') strings(view);
}

// The long table at the party, laid with a cloth. Its top edge is y 0.
as('ty:', () => cel('table', [-470, -14, 470, 260], () => { const c = lt(T.white, .25), D = box(-460, 0, 920, 250); paint(D, T.red, { dir: 88, bw: 18 }); inside(D, () => { for (let X = -450; X < 470; X += 46) { const q = [[X, 150, 1], [X + 23, 112, 1], [X + 46, 150, 1], [X + 23, 188, 1]]; paint(q, T.yellow, { coat: .3 }); dab(X + 23, 150, 7, 8, T.red); } for (const y of [92, 208]) line([[-470, y], [470, y]], c, 7); }); out(D, 3.4); const E = box(-466, -8, 932, 74); paint(E, c, { dir: 1, bw: 12 }); inside(E, () => { for (let X = -460; X < 470; X += 40) line([[X, 48], [X + 20, 60], [X + 40, 48]], T.blue, 3); line([[-470, 40], [470, 40]], T.blue, 3); }); out(E, 3.4); }, { rough: .5 }));
export const tableFrame = () => frame(() => as('ty:', () => put('table')));

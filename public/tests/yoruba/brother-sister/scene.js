// The photographer's studio: the wall, the painted cloth, the door. Painted once. Units are the layout's own, 360 wide on a small phone.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), SKY = lt(mix(T.blue, T.grey, .72), .42), CHALK = mix(T.blue, WALL, .25);
function plan(iw, ih) {
  const wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), x = W - 440; return { wide, W, H, k: iw / W, ox: 0, x0: 34, x1: x - 26, low: 300, gap: 32, z: 100, head: [24, 38, 1.5, 33], say: [25, 107, 1.12, 24, x - 50], foot: 352, s: .52, slots: [x + 40, x + 121, x + 202, x + 283], three: [x + 62, x + 160, x + 258], cloth: [x - 4, 26, 330, 331], door: [W - 100, 44], mum: [W - 40, .52], gran: [W - 62, 134, .5], paper: [x - 62, 160], tall: 366 }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = (W - 360) / 2, s = .487 + e * .0006, f = H - 55; return { wide, W, H, k: iw / W, ox: o, x0: o + 34, x1: o + 340, low: 296 + e * .3, gap: 31 + e * .035, z: 96 + e * .06, head: [o + 14, 32, 1.52, 33 + e * .02], say: [o + 15, 97 + e * .09, 1.12, 24 + e * .02, 330], foot: f, s, slots: [40, 116, 192, 268].map(x => x + o), three: [58, 154, 250].map(x => x + o), cloth: [o + 4, 345 + e * .36, 300, f - 347 - e * .36], door: [W - 54 - o * .5, 326 + e * .4], mum: [W - 17 - o * .5, .47 + e * .0004], gran: [W - 24 - o * .5, 392 + e * .5, .42 + e * .0004], paper: [o + 317, 130 + e * .14], tall: 338 + e * .34 };
}
function studio(L) {
  const { W, H, foot } = L, R = (x, y, a, b, c, o) => paint(rect(x, y, a, b, o?.k ?? 0), c, o), bg = cvs(W, H, SC); reseed(12);
  R(0, 0, W, H, WALL, { dir: 86, bw: 20, coat: 1.4 });
  const fl = mix(T.red, T.earth, .45); R(-4, foot - 16, W + 8, H - foot + 24, fl, { dir: 1, bw: 8, coat: 1.4 }); line([[0, foot - 16], [W / 2, foot - 15], [W, foot - 16]], T.black, 1.8, { even: 1 });
  // the cloth hangs from a pole and is painted as such cloths are: far bank, lake, a balustrade nobody could reach, one swan
  const [cx, cy, cw, ch] = L.cloth, b = cy + ch, hz = b - ch * .37, C = [[cx, cy, 1], [cx + cw * .5, cy + 2], [cx + cw, cy, 1], [cx + cw + 1, b - 40], [cx + cw - 1, b, 1], [cx + cw * .5, b + 2], [cx + 1, b, 1], [cx - 1, b - 50]];
  paint(C, SKY, { dir: 3, bw: 16 });
  inside(C, () => {
    for (const [x, y, w] of [[.2, .1, 46], [.68, .16, 60]]) paint([[cx + cw * x - w, cy + ch * y], [cx + cw * x - w * .3, cy + ch * y - 9], [cx + cw * x + w * .5, cy + ch * y - 7], [cx + cw * x + w, cy + ch * y + 3], [cx + cw * x, cy + ch * y + 6]], lt(SKY, .5), { coat: .5, dir: 2 });
    const far = mix(T.green, SKY, .45); paint([[cx - 5, hz + 4, 1], [cx - 5, hz - 13, 1], [cx + cw * .2, hz - 20], [cx + cw * .42, hz - 9], [cx + cw * .7, hz - 17], [cx + cw + 5, hz - 10, 1], [cx + cw + 5, hz + 4, 1]], far, { coat: .8, dir: 88, bw: 6 });
    const lake = mix(T.blue, T.white, .38); R(cx - 5, hz, cw + 10, ch * .4, lake, { dir: 1, bw: 6 }); for (let i = 0; i < 16; i++) { const x = rr(cx, cx + cw), y = rr(hz + 4, b - 34); line([[x, y], [x + 9, y - 1.4], [x + 20, y]], lt(lake, .5), 1.6); }
    const sx = (L.slots[0] + L.slots[1]) / 2 - 2, sy = hz + 17; at(sx, sy, L.wide ? 1 : .92, 0, () => { const D = '-19,0! -15,-9 -2,-12 14,-9 23,-15 20,-2 12,6 -10,7'; paint(D, T.white, { coat: .3 }); line(D, T.black, 1.6, { closed: 1 }); line('-14,-3 -20,-14 -15,-25 -8,-27', T.white, 6, { even: 1 }); line('-17,-3 -23,-14 -17,-28 -7,-30 -4,-26', T.black, 1.5); line('-11,-5 -16,-14 -12,-22 -7,-24', T.black, 1.3); line('-6,-28 1,-24', T.red, 3.4); line('-2,-6 8,-4 17,-9', T.black, 1.3); });
    const st = lt(T.grey, .45), y0 = b - 33; for (let x = cx + 8; x < cx + cw; x += 18) { const D = [[x - 4, y0 + 6, 1], [x - 2.5, y0 + 11], [x - 6, y0 + 19], [x - 3, y0 + 27, 1], [x + 3, y0 + 27, 1], [x + 6, y0 + 19], [x + 2.5, y0 + 11], [x + 4, y0 + 6, 1]]; paint(D, st, { coat: 0 }); line(D, dk(st, .55), 1.3, { closed: 1 }); }
    for (const [y, h] of [[y0 - 1, 7], [b - 7, 8]]) { R(cx - 5, y, cw + 10, h, st, { dir: 1, coat: .4 }); line([[cx, y + h], [cx + cw, y + h]], dk(st, .55), 1.5, { even: 1 }); }
    for (const u of [.16, .5, .83]) line([[cx + cw * u, cy], [cx + cw * u + 3, cy + ch * .3], [cx + cw * u - 1, cy + ch * .62]], dk(SKY, .16), 2.4);
  });
  line(C, T.black, 2.2, { closed: 1, t0: .7, t1: .7 }); line([[cx - 4, cy], [cx + cw * .5, cy + 1], [cx + cw + 4, cy]], dk(T.earth, .45), 5, { even: 1 }); for (let i = 0; i < 7; i++) { const x = cx + 10 + i * (cw - 20) / 6; line([[x, cy - 4], [x, cy + 6]], T.black, 2.2, { even: 1 }); }
  // the door, open on a lit room
  const [dx, dy] = L.door; R(dx, dy, W - dx + 6, foot - 16 - dy, lt(T.yellow, .72), { coat: .6 }); R(dx - 7, dy - 8, W - dx + 12, 8, T.green, { dir: 1, coat: .6 }); R(dx - 7, dy - 8, 8, foot - 8 - dy, T.green, { coat: .6 }); line([[dx + 1, dy], [dx + 1, foot - 17]], T.black, 1.8); line([[dx - 7, foot - 16], [dx - 7, dy - 8, 1], [W, dy - 8]], T.black, 2.2, { even: 1 });
  const [hx, hy, hz2, hl] = L.head, h2 = 'brother or sister in Yorùbá?', z2 = Math.min(hz2, hz2 * (L.wide ? 316 : 334) / handW(h2, hz2)); handText('How do you say', hx, hy, z2, T.black, 2.5); handText(h2, hx, hy + hl, z2, T.black, 2.5);
  rough(bg, SC, 1); return bg;
}
// three chalked lines, snapped with a blue string, each with the mark that belongs to it: the heights of the voice
function lines3(x0, x1, low, gap) {
  const was = g, c = cvs(x1 - x0 + 24, gap * 2 + 40, SC); reseed(31); g.translate(12 - x0, 26 - (low - gap * 2)); const L3 = [0, 1, 2].map(i => low - i * gap);
  for (const y of L3) { for (let k = 0; k < 3; k++) line([[x0 + rr(-8, -5), y + 1.5 + rr(-.5, .5)], [(x0 + x1) / 2, y + 1.5 + rr(-.8, .8)], [x1 - rr(0, 6), y + 1.5 + rr(-.5, .5)]], CHALK, k ? .5 : 1.3, { t0: .8, t1: .8 }); for (let k = 0; k < 40; k++) dab(rr(x0 - 6, x1), y + rr(-1.5, 5), .5, .4, CHALK); }
  const u = Math.min(1, gap / 26), m = (y, d) => line(d.map(([x, v]) => [x0 - 1 + x * u, y - 9 * u + v * u]), T.red, 4.6 * u, { t0: .9, t1: .4 }); m(L3[2], [[-6, 6], [0, 0], [6, -7]]); m(L3[0], [[6, 7], [0, 0], [-6, -6]]);
  rough(c, SC, .8); use(was); return { c, x: x0 - 12, y: low - gap * 2 - 26 };
}
function arrow(d, w = 2.6, col = T.black) { const F = flat(d); line(d, col, w, { t0: .5, t1: .8 }); const e = F[F.length - 1], p = F[Math.max(0, F.length - 5)], a = Math.atan2(e[1] - p[1], e[0] - p[0]); for (const q of [2.5, -2.6]) line([[e[0] + Math.cos(a + q) * 9, e[1] + Math.sin(a + q) * 9], [e[0] + Math.cos(a + q) * 4, e[1] + Math.sin(a + q) * 4.6], [e[0], e[1]]], col, w, { t0: .6, t1: .8 }); }
function pull(d, ends, col = T.red) { const F = flat(d); stroke(d, col, 5, { dry: .1 }); for (const [e, p] of ends > 1 ? [[F[0], F[2]], [F[F.length - 1], F[F.length - 3]]] : [[F[F.length - 1], F[F.length - 3]]]) { const a = Math.atan2(e[1] - p[1], e[0] - p[0]), c = Math.cos(a), s = Math.sin(a); paint([[e[0] + c * 9, e[1] + s * 9, 1], [e[0] - s * 7, e[1] + c * 7, 1], [e[0] + s * 7, e[1] - c * 7, 1]], col, { coat: 0 }); } }

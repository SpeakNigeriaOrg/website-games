// The photographer's studio of brother-sister, without its door: the wall, the painted cloth, the floor. Painted once.
"use strict";
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const WALL = mix(lt(T.yellow, .5), T.white, .25), SKY = lt(mix(T.blue, T.grey, .72), .42), CHALK = mix(T.blue, WALL, .25);
function plan(iw, ih) {
  const wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), x = W - 416; return { wide, W, H, k: iw / W, head: [24, 38, 1.5, 33], say: [25, 106, 1.12, x - 50], low: 240, gap: 22, z: 92, two: [34, 178, 268, 60], cap: x - 60, foot: 338, s: .5, slots: [x + 52, x + 154, x + 256, x + 358], cloth: [x - 2, 24, 408, 316], on: [x + 10, 34, 262, 46], btn: [174, 326, 190, 54], dots: [34, 354], tag: 19 }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = (W - 360) / 2, f = H - 106 - e * .06; return { wide, W, H, k: iw / W, head: [o + 14, 32, 1.52, 33 + e * .02], say: [o + 15, 97 + e * .09, 1.12, 330], low: 232 + e * .36, gap: 20 + e * .05, z: 82 + e * .12, two: [o + 18, 162 + e * .2, 236 + e * .36, 56 + e * .05], cap: o + 346, foot: f, s: .456 + e * .0006, slots: [50, 136, 222, 308].map(x => x + o), cloth: [o + 4, 262 + e * .42, 352, f - 264 - e * .42], on: [o + 12, 274 + e * .45, 238, 46], btn: [o + 154, f + 52 + e * .03, 190, 48], dots: [o + 24, f + 77 + e * .03], tag: 19 };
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
  const [hx, hy, hz2, hl] = L.head, h2 = 'brother or sister in Yorùbá?', z2 = Math.min(hz2, hz2 * 334 / handW(h2, hz2)); handText('How do you say', hx, hy, z2, T.black, 2.5); handText(h2, hx, hy + hl, z2, T.black, 2.5);
  rough(bg, SC, 1); return bg;
}
function arrow(d, w = 2.6, col = T.black) { const F = flat(d); line(d, col, w, { t0: .5, t1: .8 }); const e = F[F.length - 1], p = F[Math.max(0, F.length - 5)], a = Math.atan2(e[1] - p[1], e[0] - p[0]); for (const q of [2.5, -2.6]) line([[e[0] + Math.cos(a + q) * 9, e[1] + Math.sin(a + q) * 9], [e[0] + Math.cos(a + q) * 4, e[1] + Math.sin(a + q) * 4.6], [e[0], e[1]]], col, w, { t0: .6, t1: .8 }); }

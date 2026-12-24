// The front of a house, painted once: the wall that carries the lettering, the lit hall behind the door, and the door leaf on its own.
'use strict';
function layout(iw, ih) {
  const wide = iw > ih * 1.15; let W, H; if (wide) { H = 400; W = Math.max(800, Math.min(1000, iw / ih * H)); } else { W = 360; H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); } }
  const e = wide ? 0 : H - 640, o = wide ? 0 : (W - 360) / 2, s = wide ? .43 : .57 + e * .0007, foot = H - (wide ? 24 : 34), x = wide ? W - 440 : o, R = wide ? W - 14 : W - o - 12, dw = 212 * s, dh = 486 * s, top = wide ? 14 : 144 + e * .06, h = wide ? 58 : 60 + e * .12;
  return { wide, W, H, k: iw / W, s, foot, x, you: x + (wide ? 90 : 78), door: [R - dw - (wide ? 20 : 6), foot - 8 - dh, dw, dh], head: [wide ? 24 : x + 15, wide ? 44 : 34, 1.5, wide ? W - 490 : 330, 33], say: [wide ? 25 : x + 16, wide ? 112 : 97, 1.12, 26, wide ? W - 490 : 328],
    mine: { x: x + 10, y: top, h, max: 326 }, his: { r: R, y: top + h + (wide ? 10 : 12 + e * .06), h, max: wide ? 330 : 278 } };
}
function front(L) {
  const { W, H, foot, s } = L, [dx, dy, dw, dh] = L.door, floor = foot - 14, bg = cvs(W, H, SC), R = (x, y, w, h, c, o) => paint(rect(x, y, w, h, 0), c, o); reseed(12);
  R(0, 0, W, H, WALL, { dir: 86, bw: 20, coat: 1.4 }); R(-4, floor - 46, W + 8, 48, mix(T.blue, T.grey, .35), { dir: 1, bw: 9 }); line([[0, floor - 46], [W, floor - 46]], T.black, 1.6, { even: 1 });
  R(-4, floor, W + 8, H - floor + 8, mix(T.red, T.earth, .5), { dir: 1, bw: 8, coat: 1.4 }); line([[0, floor], [W / 2, floor + 1], [W, floor]], T.black, 1.8, { even: 1 }); for (let x = -20; x < W; x += 38) line([[x, H], [x + 16, floor + 2]], dk(T.red, .3), 1.3, { even: 1 });
  // the hall inside: a lit wall, a framed picture, a shelf of shoes
  R(dx, dy, dw, dh + 8, lt(T.yellow, .66), { coat: .6 }); R(dx, foot - 34, dw, 28, mix(T.earth, T.white, .2), { dir: 1, coat: .5 }); const px = dx + dw * .1, py = dy + dh * .08; R(px, py, dw * .3, dh * .14, lt(T.blue, .45), { coat: .3 }); paint([[px, py + dh * .14, 1], [px + dw * .1, py + dh * .07], [px + dw * .2, py + dh * .1], [px + dw * .3, py + dh * .06, 1], [px + dw * .3, py + dh * .14, 1]], T.green, { coat: 0 }); line(rect(px, py, dw * .3, dh * .14), dk(T.earth, .4), 3, { closed: 1, even: 1 });
  R(dx - 8, dy - 9, dw + 16, 9, T.white, { dir: 1, coat: .4 }); for (const x of [dx - 8, dx + dw]) R(x, dy - 2, 8, dh + 6, T.white, { coat: .4 }); line([[dx - 8, foot - 6], [dx - 8, dy - 9, 1], [dx + dw + 8, dy - 9, 1], [dx + dw + 8, foot - 6]], T.black, 2.2, { even: 1 }); line([[dx, foot - 8], [dx, dy, 1], [dx + dw, dy, 1], [dx + dw, foot - 8]], T.black, 1.6, { even: 1 });
  R(dx - 14, foot - 8, dw + 28, 12, lt(T.grey, .35), { dir: 1, coat: .4 }); line(rect(dx - 14, foot - 8, dw + 28, 12), T.black, 1.8, { closed: 1, even: 1 });
  // a croton in a white pot
  const qx = (L.you + dx) / 2 + 26 * s, z = s * 1.6; at(qx, foot - 4, z, 0, () => { for (const [a, b, c] of [[-24, -74, T.green], [-13, -92, lt(T.green, .2)], [0, -100, T.red], [13, -90, T.green], [25, -72, T.yellow], [-19, -56, T.red], [18, -54, lt(T.green, .2)]]) { paint([[0, -30, 1], [a * .5 - 5, (b - 30) / 2], [a, b, 1], [a * .5 + 6, (b - 30) / 2 + 3]], c, { coat: .3 }); line([[0, -30], [a * .5, (b - 30) / 2], [a, b]], T.black, 1.1); } wear('-16,-34! 16,-34! 12,0! -12,0!', T.white, { line: 2.2 }); });
  if (L.wide) { const x = 60, y = 176, w = 150, h = 118; R(x - 7, y - 7, w + 14, h + 14, T.white, { coat: .4 }); R(x, y, w, h, mix(T.blue, T.grey, .45), { coat: .5 }); for (const d of [0, 1]) { const X = d ? x + w : x, q = d ? -1 : 1; paint([[X, y, 1], [X + q * w * .36, y, 1], [X + q * w * .22, y + h * .55], [X + q * w * .26, y + h, 1], [X, y + h, 1]], lt(T.red, .35), { coat: .5 }); } line([[x + w / 2, y], [x + w / 2, y + h]], T.white, 5, { even: 1 }); line(rect(x, y, w, h), T.black, 1.8, { closed: 1, even: 1 }); line(rect(x - 7, y - 7, w + 14, h + 14), T.black, 1.8, { closed: 1, even: 1 }); }
  const [hx, hy, hz, max, lh] = L.head, H2 = ['Meeting somebody', 'new in Yorùbá']; H2.forEach((t, i) => handText(t, hx, hy + i * lh, Math.min(hz, hz * max / handW(t, hz) * .9), T.black, 2.5));
  rough(bg, SC, 1); return bg;
}
function leaf(L) {
  const [, , w, h] = L.door, c = cvs(w, h, SC), G = T.green; reseed(8); paint(rect(0, 0, w, h), G, { bw: 9 });
  for (const [y, q] of [[.06, .36], [.5, .42]]) { paint(rect(w * .16, h * y, w * .68, h * q), lt(G, .13), { bw: 6 }); line(rect(w * .16, h * y, w * .68, h * q), dk(G, .5), 2.4, { closed: 1, even: 1 }); }
  dab(w * .08, h * .47, 4.4, 4.4, T.yellow); line([[w * .08, h * .47], [w * .17, h * .47]], T.yellow, 4, { even: 1 }); line(rect(1, 1, w - 2, h - 2), T.black, 2.4, { closed: 1, even: 1 }); return c;
}

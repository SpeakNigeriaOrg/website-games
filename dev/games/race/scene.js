// The road, painted: a street going by behind, three lanes, lorries with a picture on the side, and the okada that catches them up. Nothing here knows what is right.
import { T, mix, dk, lt, g, use, rr, reseed, paint, line, dab, R, INK2, roughen } from '../artkit/core.js';
import { bush, frond, roofline, pane, kerb, SK, MINT, BUTTER, PINKW, LEAF } from '../artkit/props.js';
import { paintFrame, bounds } from '../artkit/puppet.js';
import { okadaFrame } from '../artkit/props.js';
const canvas = (w, h, k) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d'); x.scale(k, k); return [c, x]; };
const painted = (w, h, k, seed, fn, rough = .4) => { const [c, x] = canvas(w, h, k); use(x); reseed(seed); fn(); x.setTransform(1, 0, 0, 1, 0, 0); if (rough) roughen(c, rough, seed, .8, false); return c; };
const STREET = 1500, ROAD = '#a9877a', EARTH = '#c98a5c', BODY = [['#2f6fa8', '#f2c14e'], ['#b5432c', '#f4e3bd'], ['#1f7a4d', '#f2c14e'], ['#7a4a86', '#f6d9a8'], ['#c77a1f', '#fff1cf']];

export function makeScene(cv) {
  const x = cv.getContext('2d', { alpha: false }); let W = 0, H = 0, k = 1, L = null, A = {}; const bits = [], lorries = new Map(), rider = okadaFrame({ rider: 'father', passenger: 'beads', colour: 'red', facing: 'right' }), b = bounds(rider);
  paintFrame(canvas(4, 4, 1)[1], rider, 1); // the paper's grain takes its scale from the first puppet part painted: without one the road comes out black
  function layout() {
    W = innerWidth; H = innerHeight; k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); const wide = W > H, top = wide ? Math.max(96, H * .27) : Math.max(196, H * .29), low = H - (wide ? 8 : Math.min(84, H * .1)), lane = (low - top) / 3, board = Math.min(lane * .8, wide ? W * .16 : W * .36);
    L = { W, H, wide, top, low, lane, board, body: board * 1.16, long: board * 1.72, bike: Math.min(lane * .98, W * .3) / (b[3] - b[1]), bx: wide ? W * .2 : W * .17, y: (i) => top + lane * (i + 1) - lane * .1 }; L.nose = L.bx + (b[2] - b[0]) * L.bike * .46; lorries.clear(); build(); return L;
  }
  function build() {
    const sky = L.top - 24; A.sky = painted(W, L.top + 10, 1, 3, () => { R(-10, -10, W + 20, L.top + 30, SK, { dir: 3, bw: 26, coat: .7 }); for (let i = 0; i < 5; i++) { const cx = rr(0, W), cy = rr(sky * .12, sky * .5); for (let j = 0; j < 4; j++) dab(cx + rr(-46, 46), cy + rr(-6, 6), rr(24, 44), rr(6, 12), lt(SK, .45)); } });
    const h = 150; A.street = painted(STREET, h, k, 9, () => { for (const o of [-STREET, 0]) { reseed(21); g.save(); g.translate(o, 0); let X = 16, i = 0;
      while (X < STREET - 190) { const w = rr(140, 190), t = rr(66, 88), col = [PINKW, BUTTER, MINT, lt(T.earth, .5)][i % 4], pal = [T.green, T.blue, mix(T.red, T.earth, .3)][i % 3];
        bush(X + w + 34, h - 22, rr(28, 40), rr(24, 42), i % 2 ? LEAF : dk(LEAF, .15)); R(X, h - 14 - t, w, t, col, { coat: .6, k: 0 }); roofline(X - 10, X + w + 10, h - 12 - t, 26, [mix(T.red, T.earth, .35), '#7d8a93'][i % 2], 7); pane(X + 16, h - t + 2, 24, 22, T.white); R(X + w * .42, h - 14 - t * .72, 32, t * .72, pal, { coat: .5 }); line([[X + w * .42, h - 14, 1], [X + w * .42, h - 14 - t * .72, 1], [X + w * .42 + 32, h - 14 - t * .72, 1], [X + w * .42 + 32, h - 14, 1]], INK2, 2, { even: 1 });
        if (i % 3 === 1) { for (let j = 0; j < 5; j++) R(X + w * .64 + j * 12, h - 14 - t * .7, 12, 11, j % 2 ? T.white : T.red, { coat: .2, k: 0 }); R(X + w * .64, h - 34, 60, 20, mix(T.earth, T.white, .2), { coat: .4 }); for (let j = 0; j < 5; j++) dab(X + w * .64 + 8 + j * 11, h - 38, 6, 6, ['#e08a1f', '#c8372a', '#e9c03a'][j % 3]); } else pane(X + w - 42, h - t + 2, 24, 22, T.white);
        if (i % 2) { const px = X + w + 62; line([[px, h - 12], [px + 4, h - 70], [px + 1, h - 122]], '#7a5636', 8); for (const r of [-165, -138, -105, -72, -42, -15]) frond(px + 1, h - 122, 54, r, '#3f7a45', 9); } X += w + 92; i++; } g.restore(); } R(-10, h - 15, STREET + 20, 20, EARTH, { dir: 1, bw: 8, coat: .6, k: 0 }); });
    const rh = H - L.top + 10; A.road = painted(STREET, rh, 1, 5, () => { const lo = L.low - L.top; R(-10, -10, STREET + 20, rh + 20, ROAD, { dir: 1, bw: 22, coat: .7, k: 0 }); kerb(0, STREET, 0, 9); R(-10, lo, STREET + 20, rh - lo + 10, EARTH, { dir: 1, bw: 16, coat: .7, k: 0 }); kerb(0, STREET, lo - 4, 9); for (const i of [1, 2]) for (let X = 20; X < STREET; X += 100) R(X, L.lane * i - 2, 52, 5, '#f4ead2', { coat: .3, k: .6 }); for (let i = 0; i < 70; i++) line([[rr(0, STREET), rr(lo + 10, rh)], [rr(0, STREET), rr(lo + 10, rh)]].map((p, j, a) => (j ? [a[0][0] + 5, a[0][1] - 8] : p)), '#7c8f4a', 2, { even: 1 }); });
  }
  /** A wooden-bodied lorry, going right; the board on its side takes a picture. */
  function lorry(n) {
    const key = n % BODY.length; if (lorries.has(key)) return lorries.get(key); const [col, trim] = BODY[key], B = L.board, w = L.long, bw = L.body, h = B * 1.3;
    const c = painted(w + 12, h + 8, k, 40 + key, () => { g.translate(6, 4); const y = B * 1.02, r = B * .15; R(4, y, w - 12, B * .1, '#332b26', { coat: .3, k: 0 }); R(0, 0, bw, y, col, { dir: 1, bw: 9, coat: .6 }); for (let i = 0; i < Math.floor(bw / 13); i++) { R(3 + i * 13, 2, 7, 6, trim, { coat: .2, k: .4 }); R(3 + i * 13, y - 9, 7, 6, trim, { coat: .2, k: .4 }); } line([[0, 0, 1], [bw, 0, 1], [bw, y, 1], [0, y, 1]], INK2, 3, { closed: 1, even: 1 });
      paint([[bw + 3, B * .24, 1], [bw + (w - bw) * .58, B * .24, 1], [w - 9, B * .62], [w - 5, y + B * .06, 1], [bw + 3, y + B * .06, 1]], mix(col, T.white, .12), { dir: 1, bw: 9, coat: .6 }); paint([[bw + 11, B * .33, 1], [bw + (w - bw) * .55, B * .33, 1], [w - 22, B * .6, 1], [bw + 11, B * .6, 1]], '#284a5d', { coat: .2 }); line([[bw + 3, B * .24, 1], [bw + (w - bw) * .58, B * .24, 1], [w - 9, B * .62], [w - 5, y + B * .06, 1], [bw + 3, y + B * .06, 1]], INK2, 3, { closed: 1, even: 1 }); dab(w - 12, B * .82, 4, 5, '#fff0b0');
      R(B * .12, B * .085, B * .92, B * .84, '#fff8ec', { coat: .1, k: .5 }); line([[B * .12, B * .085, 1], [B * 1.04, B * .085, 1], [B * 1.04, B * .925, 1], [B * .12, B * .925, 1]], INK2, 2.4, { closed: 1, even: 1 });
      for (const q of [bw * .24, bw * .7, w - B * .3]) { dab(q, y + B * .13, r, r, INK2); dab(q, y + B * .13, r * .55, r * .55, trim); dab(q, y + B * .13, r * .2, r * .2, INK2); } }, .3);
    const o = { c, w: w + 12, h: h + 8 }; lorries.set(key, o); return o;
  }
  const strip = (c, w, y, h, off) => { let X = -(((off % w) + w) % w); for (; X < W; X += w) x.drawImage(c, X, y, w + .6, h); };
  /** One frame. s: { road, bike: { lane, hop, tilt }, lorries: [{ x, lane, n, img, out }], clock } */
  function draw(s, dt) {
    x.setTransform(k, 0, 0, k, 0, 0); x.drawImage(A.sky, 0, 0, W, L.top + 10); strip(A.street, STREET, L.top - 146, 150, s.road * .45); strip(A.road, STREET, L.top, H - L.top + 10, s.road);
    const bounce = (q) => Math.sin(s.clock / 46 + q * 2) * 1.3, list = [...s.lorries.map((o) => ({ y: o.lane, f: () => { const q = lorry(o.n), Y = L.y(o.lane) - q.h + bounce(o.n) - (o.up ?? 0); x.save(); x.globalAlpha = o.alpha ?? 1; x.drawImage(q.c, o.x - 6, Y, q.w, q.h); const B = L.board, z = B * .74; if (o.img?.naturalWidth) { const r = Math.min(z / o.img.naturalWidth, z / o.img.naturalHeight), iw = o.img.naturalWidth * r, ih = o.img.naturalHeight * r; x.drawImage(o.img, o.x + B * .58 - iw / 2, Y + 4 + B * .505 - ih / 2, iw, ih); } x.restore(); } })),
      { y: s.bike.lane + .01, f: () => { const c = (b[0] + b[2]) / 2; x.save(); x.translate(L.bx, L.y(s.bike.lane) + bounce(0) - (s.bike.hop ?? 0)); x.rotate(s.bike.tilt ?? 0); x.scale(L.bike, L.bike); x.translate(-c, -b[3]); paintFrame(x, rider, Math.min(2, Math.max(.5, Math.ceil(L.bike * k * 4) / 4))); x.restore(); } }].sort((p, q) => p.y - q.y); for (const q of list) q.f();
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.t -= dt; if (p.t <= 0) { bits.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; x.globalAlpha = Math.min(1, p.t * 3); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  return { layout, draw, get L() { return L; }, /** the picture board of a lorry, on the page */ board: (o) => ({ x: o.x + L.board * .1, y: L.y(o.lane) - L.board * 1.3, w: L.board * .96, h: L.board * .96 }), puff(X, Y, n, cols) { for (let i = 0; i < n; i++) bits.push({ x: X, y: Y, vx: -40 - Math.random() * 160, vy: -Math.random() * 150, r: 2 + Math.random() * 4, t: .3 + Math.random() * .5, c: cols[i % cols.length] }); } };
}

// The painted eating place: a wall with a window, a counter people stand behind, and the worktop in front of you. Everything still is painted once, into
// two layers (behind the people, in front of them) and a set of cut-out pictures; the page only moves those about, so a frame is cheap.
// The brush and most of the things are the Kitchen's (space-kitchen/paint, plain scripts loaded by index.html); the people are the art kit's.
/* global LIST, T, mix, dk, lt, use, reseed, rr, rnd, rect, paint, line, inside, dab, at, makeCloth, cache, stroke */
const cellOf = (n) => LIST.find((c) => c.n === n);
// two things the Kitchen does not have
LIST.push({ n: 'ewa', w: 130, h: 92, fn() { // a bowl of beans, as painted for yoruba/food
  const c = mix(T.earth, T.red, .25), x = 65, y = 40, r = 58, D = [[x - r, y - 4, 1], [x - r * .82, y + r * .5], [x - r * .4, y + r * .78], [x + r * .4, y + r * .78], [x + r * .82, y + r * .5], [x + r, y - 4, 1]], O = (rx, ry) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832; return [x + Math.cos(a) * rx, y - 4 + Math.sin(a) * ry]; });
  paint(D, T.white, { coat: .5 }); line(D, T.black, 2.8, { closed: 1, t0: .7, t1: .7 }); line([[x - r * .8, y + r * .3], [x, y + r * .52], [x + r * .8, y + r * .3]], T.blue, 3.6, { even: 1 }); paint(O(r, r * .4), T.blue, { coat: 0 }); line(O(r, r * .4), T.black, 2.8, { closed: 1, t0: .7, t1: .7 }); paint(O(r - 4, r * .4 - 3), dk(c, .3), { coat: .4 });
  const P = []; for (let i = 0; i < 95; i++) { const a = rr(0, 6.28), q = Math.sqrt(rnd()); P.push([x + Math.cos(a) * q * 48, y - 4 + Math.sin(a) * q * 15 - (1 - q) * 15]); } for (const [X, Y] of P.sort((a, b) => a[1] - b[1])) { const a = rr(-40, 40); dab(X, Y, 6.4, 4.6, dk(c, .55), a); dab(X - .4, Y - .6, 5, 3.4, mix(c, T.yellow, rr(0, .3)), a); if (rnd() < .5) dab(X + 1.4, Y - .5, 1.2, 1.2, T.black); } } },
{ n: 'ear', w: 40, h: 48, fn() { const E = '8,14! 14,4 25,2 34,9 35,21 29,29 26,38 19,45 11,42 9,34', c = '#a96f3b'; paint(E, c, { coat: .5 }); line(E, T.black, 3.4, { closed: 1, t0: .8, t1: .8 }); line('14,17 19,10 26,11 27,19 21,24 20,31', dk(c, .6), 3.2, { even: 1 }); } },
{ n: 'tray', w: 150, h: 62, fn() { const O = (rx, ry, y) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.2832; return [75 + Math.cos(a) * rx, y + Math.sin(a) * ry]; }); paint(O(72, 27, 33), dk(T.red, .35), { coat: 0 }); paint(O(72, 27, 29), T.red, { dir: 4 }); line(O(72, 27, 29), T.black, 3, { closed: 1, t0: .8, t1: .8 }); paint(O(62, 21, 30), lt(T.red, .12), { coat: .7, dir: 4 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; dab(75 + Math.cos(a) * 67, 29 + Math.sin(a) * 24, 2.4, 1.9, T.yellow); } stroke('30,24 60,16 90,15', lt(T.red, .45), 4, { dry: .5 }); } });

let made = false, dpr = 2; const sprites = new Map();
/** A thing cut out of the painting, w CSS pixels wide. -> { c, w, h } */
export function sprite(name, w) {
  w = Math.round(w); const id = name + w + '@' + dpr; let q = sprites.get(id); if (q) return q; const o = cellOf(name); if (!o) throw new Error('rush: no picture of ' + name);
  const k = w / o.w, pad = 4, c = document.createElement('canvas'); c.width = Math.ceil((o.w + pad * 2) * k * dpr); c.height = Math.ceil((o.h + pad * 2) * k * dpr); const x = c.getContext('2d'); x.setTransform(k * dpr, 0, 0, k * dpr, pad * k * dpr, pad * k * dpr);
  use(x); reseed(name.split('').reduce((a, b) => a * 31 + b.charCodeAt(0) | 0, 7)); cache.clear(); o.fn(); q = { c, w: c.width / dpr, h: c.height / dpr, k }; sprites.set(id, q); return q;
}
export const aspect = (name) => { const o = cellOf(name); return o.w / o.h; };
/** The picture of a thing on the worktop. */
export const PIC = { isu: 'isu', iyan: 'iyan', iresi: 'iresi', buredi: 'buredi', osan: 'osan', omi: 'ifefull', wara: 'wara', ogede: 'ogede', ewa: 'ewa', sink: 'basin', pot: 'pot', cloth: 'asoclean' };

/** Every thing has one place, on every screen of this shape and in every shift, so a hand can learn it. What comes first is nearest the people. */
export const DOWN = ['isu', 'omi', 'buredi', 'osan', 'iyan', 'iresi', 'sink', 'wara', 'ogede', 'ewa', 'pot', 'cloth'];
const ACROSS = ['ewa', 'wara', 'iyan', 'isu', 'omi', 'buredi', 'osan', 'iresi', 'sink', 'pot', 'cloth', 'ogede'];
/** Where everything is, in CSS pixels. n: people at once; tops: what is on the worktop. safe: insets of the screen. */
export function layout(w, h, n, tops, safe = { t: 0, b: 0 }) {
  const wide = w > h * 1.15, low = h < 760, desk = wide && h >= 470,  L = { w, h, wide, seats: [], slots: {} };
  if (wide) { L.counter = Math.round(desk ? 204 : h * .5); L.front = desk ? 233 : Math.round(h * .575); L.work = desk ? 260 : Math.round(h * .645); } else { L.counter = Math.max(Math.round(h * .43), (low ? 326 : 0) + safe.t); L.front = L.counter + Math.round(h * .048); L.work = L.front + Math.round(h * .052); }
  const band = Math.min(w, wide ? 960 : 560), x0 = (w - band) / 2, sw = band / n, tall = L.counter - (wide ? 58 : 118) - safe.t;
  for (let i = 0; i < n; i++) { // on a wide screen the bubble is beside the head, on an upright one above it
    const cx = x0 + sw * (i + .5), s = {}; if (wide) { const bw = Math.min(120, sw * .42), bh = 86; s.x = cx - bw * .5; s.bubble = { x: s.x + 52, y: 62 + safe.t, w: bw, h: bh, side: 1 }; s.head = L.counter - Math.min(118, tall); } else { const bw = Math.min(126, sw - 14), bh = low ? 74 : 84; s.x = cx; s.bubble = { x: cx - bw / 2, y: (low ? 116 : 138) + safe.t, w: bw, h: bh, side: 0 }; s.head = Math.max(s.bubble.y + bh + 24, L.counter - 128); }
    s.plate = { x: s.x, y: (L.counter + L.front) / 2 }; L.seats.push(s);
  }
  const all = wide && !desk ? ACROSS : DOWN, k = all.length, top = L.work + (wide ? 34 : 40), room = h - top - safe.b, cols = desk ? 6 : wide ? k : low ? 4 : 3, rows = Math.ceil(k / cols), W = Math.min(w - 8, wide ? (desk ? 118 : 130) * cols : 560), cw = W / cols, ch = Math.min(rows > 1 || !wide ? 165 : 999, (room - 8) / rows), y0 = top + (room - ch * rows) / 2;
  all.forEach((t, i) => { if (!tops.includes(t)) return; const r = i / cols | 0, inRow = r === rows - 1 ? k - cols * (rows - 1) : cols; L.slots[t] = { x: (w - cw * inRow) / 2 + cw * (i % cols + .5), y: y0 + ch * (r + .5), w: cw, h: ch, d: Math.min(ch, cw * 1.12) }; }); // w, h: what a finger may touch; d: how tall things are drawn
  const ww = Math.min(w * (wide ? .3 : .52), 300), wh = wide ? L.counter * .62 : Math.min(150, L.counter * .4); L.wins = (wide ? [w * .14, w * .86] : [w * .5]).map((m) => ({ x: m - ww / 2, y: wide ? 48 : 128, w: ww, h: wh }));
  L.tray = wide ? { x: n % 2 ? w / 2 + 80 : w / 2, y: (L.front + L.work) / 2 + 4, w: 104 } : { x: w / 2, y: L.work + 14, w: 118 }; // clear of the plate of whoever is in the middle
  return L;
}
/** The two still layers for a layout. */
export function backdrop(L, ratio, have = {}) {
  if (dpr !== ratio) { dpr = ratio; sprites.clear(); } if (!made) { made = true; const c = document.createElement('canvas').getContext('2d'); use(c); makeCloth(); }
  const { w, h, wide } = L, sheet = () => { const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, x]; };
  const cellAt = (x, name, X, Y, W, H) => { const o = cellOf(name); x.save(); x.translate(X, Y); x.scale(W / o.w, H / o.h); x.beginPath(); x.rect(0, 0, o.w, o.h); x.clip(); o.fn(); x.restore(); };
  const [back, b] = sheet(); use(b); reseed(12); const WALL = mix(lt(T.yellow, .5), T.white, .25); paint(rect(-4, -4, w + 8, L.counter + 30), WALL, { dir: 86, bw: 20, coat: 1.4 });
  // the street outside, in the middle of the wall; curtains; blue and white tiles behind the counter
  const ww = Math.min(w * (wide ? .3 : .52), 300), wh = wide ? L.counter * .62 : Math.min(150, L.counter * .4), wx = wide ? w * .5 - ww / 2 : w / 2 - ww / 2, wy = wide ? 48 : 128;
  const hung = wide ? [w * .14, w * .86] : [w * .5]; for (const mx of hung) { const X = wide ? mx - ww / 2 : wx; use(b); cellAt(b, 'street', X, wy, ww, wh); line(rect(X, wy, ww, wh), T.white, 9, { closed: 1, even: 1 }); line(rect(X - 4, wy - 4, ww + 8, wh + 8), T.black, 2.6, { closed: 1, even: 1 }); line([[X + ww / 2, wy], [X + ww / 2, wy + wh]], T.white, 6, { even: 1 }); cellAt(b, 'curtain', X - 26, wy - 12, 44, wh + 30); cellAt(b, 'curtain', X + ww - 18, wy - 12, 44, wh + 30); line([[X - 36, wy - 12], [X + ww + 36, wy - 12]], dk(T.earth, .4), 6, { even: 1 }); }
  const ts = 60, ty = L.counter - ts; for (let x = 0; x < w; x += ts) cellAt(b, 'tiles', x, ty, ts, ts); line([[0, ty], [w, ty]], T.black, 2.4, { even: 1 });
  if (wide) { const X = w / 2; for (const [i, dx] of [-70, 0, 70].entries()) lamp(X + dx, 46 + (i === 1 ? 16 : 0)); } else for (const X of [34, w - 34]) lamp(X, 172);
  function lamp(x, y) { line([[x, 0], [x, y]], T.black, 2.4, { even: 1 }); const D = [[x - 7, y, 1], [x + 7, y, 1], [x + 20, y + 20, 1], [x - 20, y + 20, 1]]; dab(x, y + 21, 9, 7, lt(T.yellow, .5)); paint(D, T.red, { coat: .6 }); line(D, T.black, 2.4, { closed: 1, even: 1 }); }
  // what the coins have bought, and the night
  if (have.night) { b.save(); b.globalCompositeOperation = 'multiply'; b.fillStyle = '#6f74a6'; b.fillRect(0, 0, w, L.counter + 30); b.restore(); }
  if (have.night || have.lights) { const y0 = wide ? 40 : 104, sag = 26, at_ = (t) => [t * w, y0 + sag * 4 * t * (1 - t)]; line(Array.from({ length: 13 }, (_, i) => at_(i / 12)), T.black, 2.2, { even: 1 }); const n = Math.round(w / 34); for (let i = 1; i < n; i++) { const [X, Y] = at_(i / n), c = [T.yellow, T.red, lt(T.blue, .2), lt(T.green, .25)][i % 4]; if (have.night) { const g_ = b.createRadialGradient(X, Y + 9, 1, X, Y + 9, 30); g_.addColorStop(0, 'rgba(255,214,110,.75)'); g_.addColorStop(1, 'rgba(255,214,110,0)'); b.fillStyle = g_; b.fillRect(X - 30, Y - 21, 60, 60); } dab(X, Y + 9, 6.4, 7.8, T.black); dab(X, Y + 9, 4.8, 6.2, have.night ? lt(c, .55) : c); } }
  if (have.plants) for (const X of L.seats.slice(1).map((s, i) => (wide ? s.x - 74 : (s.x + L.seats[i].x) / 2)).concat(wide ? w - 26 : [])) plant(X, L.counter + 2);
  function plant(x, y) { const P = [[x - 11, y - 22, 1], [x + 11, y - 22, 1], [x + 8, y, 1], [x - 8, y, 1]]; for (const [dx, a, l] of [[-9, -.75, 26], [-4, -.3, 34], [2, .08, 37], [6, .42, 33], [9, .85, 25]]) { const X = x + dx * .5, ex = X + Math.sin(a) * l, ey = y - 21 - Math.cos(a) * l, nx = Math.cos(a) * 6, ny = Math.sin(a) * 6, D = [[X, y - 20, 1], [(X + ex) / 2 - nx, (y - 21 + ey) / 2 - ny], [ex, ey, 1], [(X + ex) / 2 + nx, (y - 21 + ey) / 2 + ny]]; paint(D, lt(T.green, .18), { coat: .4 }); line(D, T.black, 1.8, { closed: 1, even: 1 }); } paint(P, T.red, { coat: .5 }); line(P, T.black, 2.2, { closed: 1, even: 1 }); }
  const [front, f] = sheet(); use(f); reseed(40);
  paint(rect(-4, L.counter, w + 8, L.front - L.counter), lt(T.earth, .3), { dir: 1, bw: 8 }); line([[-4, L.counter], [w + 4, L.counter]], T.black, 2.8, { even: 1 });
  const fr = rect(-4, L.front, w + 8, L.work - L.front); paint(fr, T.blue, { dir: 88, bw: 9 }); inside(fr, () => { for (let x = 22; x < w; x += 44) line([[x, L.front], [x, L.work]], dk(T.blue, .4), 2, { even: 1 }); }); line([[-4, L.front], [w + 4, L.front]], T.black, 2.8, { even: 1 });
  const CL = have.cloth ? mix(dk(T.blue, .55), '#5b3f86', .45) : dk(T.green, .04), top = rect(-6, L.work, w + 12, h - L.work + 8); paint(top, CL, { dir: 2, bw: 16 }); inside(top, () => { const m = lt(CL, .2); for (let y = L.work + 16, r = 0; y < h; y += 34, r++) for (let x = r % 2 ? 38 : 14; x < w; x += 50) { line([[x - 5, y], [x, y - 4, 1], [x + 5, y], [x, y + 4, 1]], m, 1.7, { closed: 1, even: 1 }); dab(x, y, 1.2, 1, lt(T.yellow, .1)); } }); line([[-4, L.work], [w + 4, L.work]], T.black, 3, { even: 1 });
  return { back, front };
}

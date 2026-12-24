// What this game adds to the kitchen: shutters, a tin lid, the small ink things, and a wall with two of the same window in it.
'use strict';
const INK2 = '#1b1210', closed = (d, w = 3.8) => line(d, INK2, w, { closed: 1, t0: .5, t1: .5 });
// one part: paint, a hard dark side, an outline
const part = (d, c, sh, o = {}) => { paint(d, c, { dir: o.dir ?? 80, bw: o.bw || 10, coat: o.coat ?? .8 }); inside(d, () => { if (sh) paint(sh, o.dark || dk(c, .3), { coat: .5, dir: 76 }); o.in && o.in(); }); if (o.line !== 0) closed(d, o.line); };
const mirror = d => d.trim().split(/\s+/).map(s => { const [x, y] = s.split(','); return -x + ',' + y; }).join(' ');

// ---- shutters: two leaves of painted boards. Low enough at the top to show a comb, high enough at the foot to show toes
const SHUT = { y0: 116, y1: 292 };
const GLOSS = mix(T.green, T.blue, .3);
function bitCels() {
  const h = SHUT.y1 - SHUT.y0, W = (WIN.x1 - WIN.x0) / 2;
  for (const s of [1, -1]) cel(s > 0 ? 'shutL' : 'shutR', [s > 0 ? -3 : -W - 1, -3, s > 0 ? W + 1 : 3, h + 3], () => {
    const a = s > 0 ? 0 : -W, c = lt(GLOSS, .1); R(a, 0, W, h, c, { dir: 88, bw: 9, coat: .8 });
    for (let i = 1; i < 5; i++) line([[a + W * i / 5, 2], [a + W * i / 5 + rr(-.6, .6), h - 2]], dk(c, .38), 1.8, { even: 1 });
    for (const y of [20, h - 34]) { R(a + 4, y, W - 8, 15, lt(c, .14), { dir: 1, bw: 5 }); line(rect(a + 4, y, W - 8, 15, .5), dk(c, .55), 1.8, { closed: 1, even: 1 }); }
    line([[a + (s > 0 ? 8 : W - 8), h - 34], [a + (s > 0 ? W - 10 : 10), 36]], lt(c, .14), 11, { even: 1 }); line([[a + (s > 0 ? 13 : W - 13), h - 32], [a + (s > 0 ? W - 5 : 5), 37]], dk(c, .55), 1.8, { even: 1 });
    dab(s > 0 ? W - 9 : -W + 9, h * .52, 4.6, 4.6, T.yellow); line(ell(4.8, 1, 10, s > 0 ? W - 9 : -W + 9, h * .52), INK2, 1.8, { closed: 1, even: 1 });
    line(rect(a + 1, 1, W - 2, h - 2, 1), INK2, 3.4, { closed: 1, even: 1 });
  });
  // the lid on a food nobody has named yet
  cel('lid', [-53, -58, 53, 50], () => {
    const c = mix(T.grey, T.white, .22), D = ell(48, RY, 18); paint(ell(49, RY, 18, 0, 5), dk(T.earth, .7), { coat: 0 }); paint(D, c, { dir: 30, bw: 8 });
    inside(D, () => { paint('10,-60! 30,-30 34,4 8,50! 70,50! 70,-60!', mix(c, T.black, .24), { coat: .5, dir: 70 }); stroke('-36,-6 -28,-24 -8,-34', T.white, 8, { dry: .5 }); line(ell(37, RY, 16, -1, -3), mix(c, T.black, .3), 2, { closed: 1, even: 1 }); });
    line(D, FK, 3.2, { closed: 1, t0: .8, t1: .8 }); paint(ell(10.5, .9, 12, -1, -5), dk(T.blue, .06), { coat: .4 }); line(ell(10.5, .9, 12, -1, -5), FK, 2.6, { closed: 1, even: 1 }); stroke('-7,-8 -3,-11 2,-11', lt(T.blue, .6), 3, { dry: .4 });
  }, { rough: .5 });
  // interface marks are ink: a line, and flat colour that misses it
  cel('bubble', [-52, -50, 52, 66], () => { const D = '-40,8 -44,-14 -30,-36 0,-42 32,-36 45,-10 38,16 18,29 -2,31! -26,52! -20,28 -34,20'; paint(D, T.white, { coat: .4 }); at(1.4, -1, 1, 0, () => line(D, INK2, 3, { closed: 1, t0: .8, t1: .6 })); line('44,-16 41,14 22,28', INK2, 2.4); }, { relief: 0 });
  for (const n of [1, 2, 3]) cel('wave' + n, [-16, -34, 34, 22], () => { const r = 9 + n * 8, P = []; for (let i = -4; i <= 4; i++) P.push([-14 + Math.cos(i * .2) * r, -6 + Math.sin(i * .2) * r]); line(P, dk(T.blue, .15), 5, { t0: .7, t1: .7 }); }, { relief: 0 });
  cel('mouthlet', [-30, -20, -4, 10], () => { paint('-26,-13! -18,-13 -8,-19! -8,7! -18,1 -26,1!', dk(T.blue, .15), { coat: 0 }); }, { relief: 0 });
}
/** Drawn once each for the page's own buttons and strip: returned as pictures a style sheet can use. */
function inkPictures(dpr) {
  const pic = (w, fn) => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(w * dpr); const keep = g; use(c.getContext('2d')); g.setTransform(dpr * w / 100, 0, 0, dpr * w / 100, 50 * dpr * w / 100, 50 * dpr * w / 100); reseed(77); fn(); g = keep; return `url(${c.toDataURL()})`; };
  const disc = col => { paint(ell(42, 1, 14, 1.5, 2), INK2, { coat: 0 }); paint(ell(41, 1, 14), col, { dir: 20, bw: 8 }); line(ell(41, 1, 14), INK2, 4, { closed: 1, t0: .8, t1: .7 }); };
  return {
    go: pic(170, () => { disc(T.yellow); paint('-13,-22! 25,0! -13,22!', T.white, { coat: .3 }); line('-13,-22! 25,0! -13,22!', INK2, 3.4, { closed: 1, even: 1 }); }),
    again: pic(96, () => { disc(lt(T.green, .22)); line('20,-14 6,-23 -13,-18 -22,0 -14,18 5,23 20,12', T.white, 8, { t0: .9, t1: .9 }); paint('27,-26! 24,-3! 6,-12!', T.white, { coat: 0 }); }),
    on: pic(96, () => { disc(T.yellow); paint('-15,-23! 24,0! -15,23!', T.white, { coat: .3 }); line('-15,-23! 24,0! -15,23!', INK2, 4, { closed: 1, even: 1 }); }),
    home: pic(60, () => { paint(ell(46, 1, 14), T.white, { coat: .3 }); line(ell(45, 1, 14), INK2, 4, { closed: 1, t0: .8, t1: .7 }); paint('-20,0! -20,25! 20,25! 20,0! 0,-18', lt(T.blue, .1), { coat: 0 }); paint('-5,25! -5,8! 7,8! 7,25!', T.white, { coat: 0 }); line('-30,2 0,-26! 30,3', T.red, 9, { t0: .8, t1: .8 }); line('-20,2 -20,25! 20,25! 20,2', INK2, 3.4, { even: 1 }); }),
    slot: pic(30, () => { line(ell(38, .84, 12), INK2, 6, { closed: 1, t0: .8, t1: .7 }); line(ell(23, .84, 10, 1, 1), INK2, 4, { closed: 1 }); }),
    full: pic(30, () => { paint(ell(40, .84, 12, 4, 3), T.white, { coat: 0 }); paint(ell(25, .84, 10, 4, 4), T.yellow, { coat: 0 }); line(ell(38, .84, 12), INK2, 7, { closed: 1, t0: .8, t1: .7 }); line('-15,0 -3,13 22,-16', T.red, 11, { t0: .7, t1: .4 }); })
  };
}
/** The other side of the kitchen: two windows, the same outside. f: the two window frames { s, x, y } in px. low: where the tiles begin, px. */
function paintWall(cv, W, H, f, low, dpr) {
  const c = cv.getContext('2d', { willReadFrequently: true }); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); use(c); reseed(43);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); R(-8, -8, W + 16, H + 16, BUTTER, { dir: 86, bw: 16, coat: .6 });
  const u = f[0].s; tiles(-6, low + 9 * u, W + 12, H - low, 20.5 * Math.max(.8, u), lt(T.white, .3), mix(T.blue, T.white, .55)); R(-6, low, W + 12, 9 * u, T.blue, { coat: .3 }); line([[-6, low], [W + 6, low]], INKC, 1.6, { even: 1 });
  for (const q of f) { g.setTransform(dpr * q.s, 0, 0, dpr * q.s, q.x * dpr, q.y * dpr); kitchenWindow(); kitchenSill(); }
  g.setTransform(1, 0, 0, 1, 0, 0); const keep = PX; TILE = null; PX = dpr; roughen(cv, .9, 12345, 1, 1); PX = keep; TILE = null;
}
/** The table alone, h px deep and a little more, to slide up and down in front of that wall. */
function paintTable(cv, W, h, s, dpr) {
  const c = cv.getContext('2d', { willReadFrequently: true }); cv.width = Math.round(W * dpr); cv.height = Math.round((h + 10) * dpr); use(c); reseed(44);
  const x0 = X0, x1 = X1; X0 = 0; X1 = W / s; g.setTransform(dpr * s, 0, 0, dpr * s, 0, 10 * dpr); table(0, h / s, kitchen.wood); X0 = x0; X1 = x1;
  g.setTransform(1, 0, 0, 1, 0, 0); const keep = PX; TILE = null; PX = dpr; roughen(cv, .9, 777, 1); PX = keep; TILE = null;
}

// The painted wall and the few painted signs on it (arrow, ear, house), drawn with brush.js. Shapes from patterns/scene.js.
'use strict';
const ring = (r, n = 14) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r]);
const SIGNS = {
  next: () => { const D = '-32,-9! 4,-10! 3,-30! 38,1 4,31! 4,11! -32,10!'; paint(D, T.red, { dir: 4, bw: 8 }); line(D, T.black, 4, { closed: 1, t0: .8, t1: .8 }); },
  back: () => { const D = '32,-9! -4,-10! -3,-30! -38,1 -4,31! -4,11! 32,10!'; paint(D, T.red, { dir: 4, bw: 8 }); line(D, T.black, 4, { closed: 1, t0: .8, t1: .8 }); },
  home: () => { paint('-26,-2! 26,-3! 25,32! -25,33!', T.white, { dir: 88 }); line('-26,-2 -25,33 25,32 26,-2', T.black, 3.4, { even: 1 }); const D = '-38,2! 0,-34! 38,1! 30,6! 0,-22! -30,7!'; paint(D, T.blue, { coat: .4 }); line(D, T.black, 3, { closed: 1 }); paint('-7,32! -7,12! 8,12! 8,32!', T.green, { coat: 0 }); },
  go: () => { paint(ring(43), T.red, { dir: 60, bw: 10 }); line(ring(43), T.black, 4.6, { closed: 1 }); paint('-13,-22! 25,1! -13,24!', T.white, { coat: .4 }); line('-13,-22! 25,1! -13,24!', T.black, 3, { closed: 1 }); },
  again: () => { line('26,-20 6,-32 -20,-24 -32,0 -20,24 6,31 28,18', T.red, 11, { even: 1 }); paint('12,-34! 42,-30! 26,-4!', T.red, { coat: 0 }); },
  say: () => { const D = '-38,-13! -20,-14! 2,-33! 3,33! -20,14! -38,13!'; paint(D, T.blue, { dir: 80 }); line(D, T.black, 3.4, { closed: 1 }); for (const [x, h] of [[14, 13], [26, 22], [38, 31]]) line([[x, -h], [x + 7, 0], [x, h]], T.black, 4.6, { t0: .7, t1: .7 }); },
};
window.Wall = {
  sign(name) { const c = document.createElement('canvas'), k = 2; c.width = c.height = 100 * k; const x = c.getContext('2d'); x.scale(k, k); x.translate(50, 50); use(x); reseed(5); SIGNS[name](); return c.toDataURL('image/png'); },
  /** The wall itself: yellow, a green skirting, the ground. */
  paint(c) {
    const x = c.getContext('2d'), W = c.width, H = c.height, s = Math.round(H * .93); use(x); reseed(11);
    paint([[-9, -9, 1], [W + 9, -9, 1], [W + 9, H + 9, 1], [-9, H + 9, 1]], lt(T.yellow, .28), { dir: 88, bw: Math.max(18, W / 22), coat: 1.1 });
    paint([[-9, s, 1], [W * .5, s - 2], [W + 9, s, 1], [W + 9, H + 9, 1], [-9, H + 9, 1]], T.green, { dir: 1, bw: 12 });
  },
};

// The painted buttons, copied from story/paint/things.js with a pause and a captions button added.
'use strict';
/** Drawn once for the page's own buttons: pictures a style sheet can use. */
function inkPictures(dpr) {
  const pic = (w, fn) => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(w * dpr); const keep = g; use(c.getContext('2d')); g.setTransform(dpr * w / 100, 0, 0, dpr * w / 100, 50 * dpr * w / 100, 50 * dpr * w / 100); reseed(77); fn(); g = keep; return `url(${c.toDataURL()})`; };
  const disc = (col) => { paint(ell(42, 1, 14, 1.5, 2), INKP, { coat: 0 }); paint(ell(41, 1, 14), col, { dir: 20, bw: 8 }); line(ell(41, 1, 14), INKP, 4, { closed: 1, t0: .8, t1: .7 }); };
  const arrow = '-22,-9! 2,-10! 1,-26! 28,1! 1,27! 2,11! -22,10!', tri = '-14,-23! 25,0! -14,23!';
  return {
    pause: pic(72, () => { disc(T.white); for (const x of [-17, 6]) { paint(rect(x, -20, 12, 40, 1), dk(T.blue, .1), { coat: 0 }); line(rect(x, -20, 12, 40), INKP, 3, { closed: 1, even: 1 }); } }),
    play: pic(72, () => { disc(T.yellow); paint(tri, T.white, { coat: .3 }); line(tri, INKP, 4, { closed: 1, even: 1 }); }),
    go: pic(170, () => { disc(T.yellow); paint(tri, T.white, { coat: .3 }); line(tri, INKP, 3.6, { closed: 1, even: 1 }); }),
    next: pic(96, () => { disc(T.yellow); paint(arrow, T.white, { coat: .2 }); line(arrow, INKP, 3.8, { closed: 1, even: 1 }); }),
    back: pic(72, () => { disc(T.white); g.scale(-.86, .86); paint(arrow, lt(T.blue, .3), { coat: .2 }); line(arrow, INKP, 4, { closed: 1, even: 1 }); }),
    hear: pic(72, () => { disc(T.white); const S = '-24,-9! -13,-10! 2,-22! 3,23! -13,11! -24,10!'; paint(S, dk(T.blue, .1), { coat: 0 }); line(S, INKP, 3, { closed: 1 }); for (const r of [12, 22]) line([-.8, -.4, 0, .4, .8].map((a) => [4 + Math.cos(a) * r, Math.sin(a) * r]), dk(T.blue, .1), 5, { t0: .7, t1: .7 }); }),
    home: pic(60, () => { paint(ell(46, 1, 14), T.white, { coat: .3 }); line(ell(45, 1, 14), INKP, 4, { closed: 1, t0: .8, t1: .7 }); paint('-20,0! -20,25! 20,25! 20,0! 0,-18', lt(T.blue, .1), { coat: 0 }); paint('-5,25! -5,8! 7,8! 7,25!', T.white, { coat: 0 }); line('-30,2 0,-26! 30,3', T.red, 9, { t0: .8, t1: .8 }); line('-20,2 -20,25! 20,25! 20,2', INKP, 3.4, { even: 1 }); }),
    again: pic(96, () => { disc(lt(T.green, .22)); line('20,-14 6,-23 -13,-18 -22,0 -14,18 5,23 20,12', T.white, 8, { t0: .9, t1: .9 }); paint('27,-26! 24,-3! 6,-12!', T.white, { coat: 0 }); }),
    film: pic(150, () => { const D = '-46,-30! 46,-31! 47,30! -45,31!'; paint('-43,-26! 49,-27! 50,34! -42,35!', INKP, { coat: 0 }); paint(D, T.red, { dir: 4, bw: 9 }); for (let i = 0; i < 8; i++) for (const y of [-26, 20]) paint(rect(-42 + i * 11.4, y, 6, 5.4, .5), T.white, { coat: 0 }); paint('-14,-15! 18,0! -14,15!', T.white, { coat: .3 }); line('-14,-15! 18,0! -14,15!', INKP, 3.4, { closed: 1, even: 1 }); line(D, INKP, 4, { closed: 1, t0: .8, t1: .8 }); }),
  };
}

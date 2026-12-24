// From story/paint, cut down to what this film uses.
// Copied from window/paint/kit.js (which copied it from artlab/r3-animated; its STYLE.md holds the rules) and changed here for the story.
// Furniture helpers (cloth, roofs, boards), taken from the round-two sign-paint trial (street.js, people.js), unchanged.
'use strict';
const ext = d => box(flat(d, true));
// clothes: base, printed motif, flat dark side, fold strokes, contour
let INK = c => T.black; // contour colour; far things take a dark cut of their own paint
const own = c => dk(c, .66);
function wear(d, col, o = {}) {
  const ink = INK(col);
  paint(d, col, { dir: o.dir ?? 84, bw: o.bw || 11 });
  inside(d, () => { if (o.print) o.print(ext(d)); if (o.sh) { if (o.print) { g.globalCompositeOperation = 'multiply'; paint(o.sh, o.mul || '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; } else paint(o.sh, o.dark || dk(col, .3), { coat: .7, dir: 80 }); } (o.folds || []).forEach(f => line(f, dk(col, .5), o.fw || 4)); (o.hi || []).forEach(f => stroke(f, lt(col, .45), o.hw || 8, { dry: .55 })); });
  if (o.out) o.out.forEach(f => line(f, ink, 3.4, { t0: .3, t1: .4 })); else if (o.line !== 0) at(rr(-1.4, 1.4), rr(-1.2, 1.2), 1, 0, () => line(d, ink, o.line || 3.2, { closed: 1, t0: .6, t1: .5 }));
}
const R = (x, y, w, h, col, o = {}) => paint(rect(x, y, w, h, o.k ?? 1), col, { coat: .5, ...o });
const shirtUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .32, y - 1, 1], [x + w * .5, y + 4], [x + w * .68, y - 1, 1], [x + w, y, 1], [x + w * 1.12, y + h * .36, 1], [x + w * .86, y + h * .4, 1], [x + w * .84, y + h, 1], [x + w * .16, y + h + 1, 1], [x + w * .14, y + h * .4, 1], [x - w * .12, y + h * .36, 1]]; wear(D, col, { print: pr, sh: [[x + w * .6, y - 5, 1], [x + w * .55, y + h * .5], [x + w * .62, y + h + 5, 1], [x + w * 1.3, y + h + 5, 1], [x + w * 1.3, y - 5, 1]], line: 1.8, bw: 4 }); };
const sheetUp = (x, y, w, h, col, pr) => { const D = [[x, y, 1], [x + w * .5, y + 2], [x + w, y, 1], [x + w - 1, y + h, 1], [x + w * .5, y + h - 3], [x + 1, y + h + 1, 1]]; wear(D, col, { print: pr, folds: [[[x + w * .3, y + 2], [x + w * .26, y + h]], [[x + w * .66, y + 2], [x + w * .7, y + h]]], fw: 1.8, line: 1.8, bw: 4 }); };
function limb(d, k, sh, hi) { paint(d, k[0], { dir: 80, bw: 7 }); inside(d, () => { if (sh) paint(sh, k[1], { coat: .4 }); (hi || []).forEach(f => stroke(f, k[3], 6, { dry: .5 })); }); at(rr(-1, 1), rr(-1, 1), 1, 0, () => line(d, k[2], 2.6, { closed: 1, t0: .6, t1: .5 })); }

// A crowd of describing verbs. Each word is painted so that it looks like what it means: a huge "big", a "heavy" that bends the ground, a "hot" that burns.
import { D, INKY, LINEN, Scene, letter, letters, mark, setOut, small, width, write } from '../looks/looks.js';
import { flame } from '../looks/acts.js';
const n = (t) => t.normalize('NFC'), BLUE = '#1f3170', ICE = '#4f8fb0', GOLD = '#d9932a', GREEN = '#2f6b3f', RED = '#b3261c';
const rays = (x, y, r, R, k, c, w = 3) => { for (let i = 0; i < k; i++) { const a = i / k * 6.283 + .2; line([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * R, y + Math.sin(a) * R]], c, w, { even: 1 }); } };
/** z: size; sx, sy: stretched; col, shade; up: how far off the ground; turn; behind and over: what is painted round it, in a box w wide and h high that stands on 0, 0 */
const LOOK = {
  kéré: { z: .12 }, tóbi: { z: .4, col: RED },
  ga: { z: .25, sy: 1.65 }, gùn: { z: .24, sx: 2.1, col: GREEN }, kúrú: { z: .27, sy: .6 },
  wúwo: { z: 0.27, col: INKY, up: -3, behind: (w) => line([[-12, -1], [-6, 1], [w / 2, 4], [w + 6, 1], [w + 12, -1]], '#7a5232', 4, { even: 1 }) },
  fúyẹ́: { z: 0.25, col: ICE, up: 7, over: (w) => { for (const [a, b] of [[4, 20], [w / 2 - 8, w / 2 + 10], [w - 18, w - 4]]) line([[a, 7], [(a + b) / 2, 4], [b, 7]], '#9bb9c0', 2.4, { even: 1 }); } },
  rẹlẹ̀: { z: 0.25, sy: .8, col: '#7a5232', up: -2 },
  fẹ̀: { z: 0.27, sx: 2 }, kún: { z: 0.27, col: '#2f77a8', over: (w, h) => { for (const [a, b] of [[-7, .55], [w + 7, .45], [w + 13, .75]]) dab(a, -h * b, 3, 4.4, '#2f77a8'); } }, le: { z: 0.27, sx: 1.15, col: '#55565a', shade: '#2b2c30' },
  gbóná: { z: 0.27, col: RED, behind: (w, h) => { for (let i = 0; i < 6; i++) flame(w * (i + .5) / 6, 4, w / 11, h * (1.25 + (i % 3) * .22), i % 2 ? '#f0b13c' : '#e2742c'); } },
  tutù: { z: 0.27, col: ICE, shade: '#dcebee', over: (w) => { for (let i = 0; i < 5; i++) { const x = w * (i + .5) / 5; paint([[x - 4, 1, 1], [x + 4, 1, 1], [x, 5 + (i % 2) * 3, 1]], '#a9cfdb', { coat: 0 }); } } },
  dúdú: { z: 0.27, col: '#17130f' }, funfun: { z: 0.27, col: '#fffdf6', shade: '#8a7a5c' }, pupa: { z: 0.27, col: '#c22a1e' },
  mọ́: { z: 0.27, col: '#2f77a8', over: (w, h) => { for (const [x, y, r] of [[-9, -h * .9, 7], [w + 10, -h * .5, 8]]) rays(x, y, 1, r, 4, GOLD, 2.6); } },
  gbó: { z: 0.27, col: '#9a8464', over: (w, h) => { for (const x of [w * .2, w * .52, w * .84]) line([[x, -h, 1], [x + 4, -h * .66, 1], [x - 3, -h * .4, 1], [x + 3, -h * .08, 1]], LINEN, 2.2, { even: 1 }); } },
  rẹwà: { z: 0.27, col: '#a83a6b', over: (w, h) => { for (const [x, y] of [[-10, -h * .35], [w + 10, -h * .75]]) { for (let i = 0; i < 5; i++) dab(x + Math.cos(i * 1.257) * 4.6, y + Math.sin(i * 1.257) * 4.6, 3.4, 3.4, '#d9608f'); dab(x, y, 2.8, 2.8, GOLD); } } },
  dùn: { z: 0.27, col: GOLD, shade: '#8a5512' }, // no drips of honey: under a letter they would be read as a dot
  dára: { z: 0.27, col: GREEN }, burú: { z: 0.27, col: '#5c2a2a', turn: .05, up: 3 },
  rọrùn: { z: 0.27, col: GREEN, sx: 1.05 }, ṣòro: { z: 0.27, col: '#7a3f22', climb: 1 },
  gbọ́n: { z: 0.27, col: BLUE, behind: (w, h) => { rays(w + 9, -h * 1.05, 3, 8, 7, GOLD, 2.2); } }, gbajúmọ̀: { z: 0.25, col: RED }, yàtọ̀: { z: 0.27, many: [BLUE, RED, GREEN, GOLD, '#a83a6b'] }
};
const looks = new Map(Object.entries(LOOK).map(([k, v]) => [n(k), v]));
export class Verbs extends Scene {
  plan() {
    const L = D.verbs, f = this.big ? 1.3 : 1; this.lines = this.big ? L.filter((_, i) => i % 2 === 0).map((l, i) => [...l, ...(L[i * 2 + 1] ?? [])]) : L; let y = 2;
    this.set = this.lines.flatMap((l) => {
      const it = l.map((w) => { const o = looks.get(n(w.yo)), z = o.z * f; return { w, o, wide: Math.max(width(w.yo, z) * (o.sx ?? 1), 34) }; }), sum = it.reduce((a, x) => a + x.wide, 0), q = Math.min(1, (this.W - 17 * (l.length + 1)) / sum), gap = (this.W - sum * q) / (l.length + 1); let x = gap;
      // a row is as high as its highest word with its tone marks, and the English stands clear of the dots under the letters
      const up = Math.max(...it.map(({ w, o }) => (/[\u0300\u0301]/.test(w.yo.normalize('NFD')) ? 146 : 108) * o.z * f * q * (o.sy ?? 1) + (o.up ?? 0) + (o.climb ? 8 : 0))), dots = l.some((w) => /\u0323/.test(w.yo.normalize('NFD'))), low = (this.big ? 24 : 19) + (dots ? 6 : 0); y += up;
      const r = it.map((i) => { const e = { ...i, z: i.o.z * f * q, x, y, wide: i.wide * q, label: low - 2 }; x += e.wide + gap; return e; }); y += low + (this.big ? 10 : 2); return r;
    }); this.H = y + 2;
  }
  back() {
    this.wall(LINEN); for (const { w, o, z, x, y, wide } of this.set) {
      const own = width(w.yo, z), sx = o.sx ?? 1, sy = o.sy ?? 1, h = 104 * z * sy, col = o.col ?? BLUE; g.save(); g.translate(x + (wide - own * sx) / 2, y - (o.up ?? 0)); if (o.turn) g.rotate(o.turn);
      o.behind?.(own * sx, h); g.save(); g.scale(sx, sy);
      if (o.many || o.climb) { const ls = letters(w.yo), { at } = setOut(ls); ls.forEach((l, i) => { const c = o.many ? o.many[i % o.many.length] : col, Y = o.climb ? -i * 4 : 0; letter(l, at[i] * z, Y, z, c, null); mark(l, at[i] * z, Y, z, c, null); }); } else write(w.yo, 0, 0, z, col, o.shade ?? null);
      g.restore(); o.over?.(own * sx, h); g.restore();
    }
    for (const { w, x, y, wide, label } of this.set) small(w.en, x + wide / 2, y + label, { z: this.big ? 1.1 : .9, col: INKY });
  }
  draw() { }
}

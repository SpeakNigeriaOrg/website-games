// The people of the lessons, drawn with the art kit: somebody on a stage, or one or several of them in a small picture. elder decides which "you" they are.
import { actor, calm, paintFrame, plateFrame, stage, thing } from '../../artkit/puppet.js';
export { actor, calm, plateFrame, stage, thing };
export const CAST = {
  friend: { en: 'your friend', who: { preset: 'natural', facing: 'left' } },
  pal: { en: 'another friend', who: { preset: 'tall', facing: 'left' } },
  brother: { en: 'your little brother', who: { preset: 'lowcut', small: .78, facing: 'left' } },
  girl: { en: 'your classmate', who: { preset: 'rows', facing: 'left' } },
  gran: { en: 'your grandmother', elder: true, who: { preset: 'grandmother', facing: 'left' } },
  aunt: { en: 'your aunty', elder: true, who: { preset: 'mother', facing: 'left', wear: { print: 'fans', lowPrint: 'fans' } } },
  aunt2: { en: 'your other aunty', elder: true, who: { preset: 'mother', skin: 'deep', small: .94, facing: 'left', wear: { print: 'alaari', lowPrint: 'alaari' } } },
  teacher: { en: 'your teacher', elder: true, who: { preset: 'father', facing: 'left', wear: { col: '#ece4d0', trim: '#27609c' } } },
};
export const person = (id, o = {}) => { const a = actor(CAST[id].who, { face: 'smile', ...o }); a.id = id; return a; };
/** Where somebody's two hands are, on the stage. */
export const hands = (a) => { const p = a.t.p, k = a.s * a.c.small; return [a.x + p.x * a.s + k * a.c.flip * (p.fx + p.nx) / 2, a.y + k * ((p.fy + p.ny) / 2 - p.base - p.up)]; };
/** What somebody holds: 'ball', 'folded' or the name of a food picture of the art kit. */
export const gift = (name) => (/_/.test(name) ? thing(plateFrame(name), { s: 1.2 }) : thing(name, { s: name === 'ball' ? 1.9 : 1.25 }));
/** A head and shoulders in a small canvas, for a button; or, with 'feet', the other end of them. */
export function portrait(id, face = 'smile') {
  const feet = face === 'feet', a = person(id, feet ? {} : { face }), c = document.createElement('canvas'), m = a.c.small, big = a.c.build !== 'child', e = big ? 92 : 78, top = feet ? -132 : -(a.t.p.base + (big ? 146 : 136)) * m; c.width = c.height = 176; c.className = 'portrait'; c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d'), z = 176 / (2 * e * m); x.setTransform(z, 0, 0, z, 88, -top * z); paintFrame(x, a.items(), Math.min(2, Math.max(.5, z))); return c;
}
/** One or several people in a picture w by h, down to the waist (or whole: true), the first of them holding something if holds is given. */
export function group(ids, { w = 240, h = 240, face = 'smile', holds = null, whole = false } = {}) {
  const c = document.createElement('canvas'), k = 2; c.width = w * k; c.height = h * k; c.className = 'group'; c.setAttribute('aria-hidden', 'true');
  const all = ids.map((id) => person(id, { face, pose: holds && id === ids[0] ? 'carry' : 'stand' })), tall = Math.max(...all.map((a) => (a.t.p.base + 150) * a.c.small)), gap = ids.length > 2 ? 150 : 175, wide = gap * (ids.length - 1) + 300, high = whole ? tall + 30 : holds ? 420 : 330, z = Math.min(w * k / wide, h * k / high), x = c.getContext('2d'), foot = whole ? h * k - 12 * z : tall * z + 6;
  const put = (o, X, Y) => { x.save(); x.setTransform(z * (o.s ?? 1), 0, 0, z * (o.s ?? 1), w * k / 2 + X * z, foot + Y * z); paintFrame(x, o.items(), Math.min(2, Math.max(.4, z))); x.restore(); };
  all.forEach((a, i) => { const X = (i - (ids.length - 1) / 2) * gap; put(a, X, 0); if (holds && !i) { const [hx, hy] = hands(a); put(gift(holds), X + hx, hy - 26); } }); return c;
}

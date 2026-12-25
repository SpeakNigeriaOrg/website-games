// Pictures for the lesson: people and things of the art kit on a painted place.
import { paintFrame, actor, calm, plateFrame, stage, thing } from '../../artkit/puppet.js';
import { backdrop } from './place.js';
export { actor, calm, plateFrame, thing };

// Who is in this lesson. The first words are what a caption calls them; elder decides which "you" they are.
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

/** A stage in host with a painted place behind it. view: [x, y, w, h], soles at y 0. */
export function scene(host, { view, place, title }) {
  const back = document.createElement('canvas'), k = Math.min(2, (host.clientWidth || 700) * Math.min(2, devicePixelRatio || 1) / view[2]); back.className = 'back'; back.setAttribute('aria-hidden', 'true');
  backdrop(back, place, view, k); host.append(back); const s = stage(host, { view, title }); s.hooks = []; s.onframe = () => { for (const f of s.hooks) f(); }; return s;
}
/** Where somebody's two hands are, on the stage. */
export const hands = (a) => { const p = a.t.p, k = a.s * a.c.small; return [a.x + p.x * a.s + k * a.c.flip * (p.fx + p.nx) / 2, a.y + k * ((p.fy + p.ny) / 2 - p.base - p.up)]; };
/** What somebody carries goes where their hands go, until it is let go of. */
export function carry(s, a, t, up = 26) { a.pose('carry', 1); const f = () => { if (t.free) return; const [x, y] = hands(a); t.x = x; t.y = y - up; }; f(); s.hooks.push(f); return () => { t.free = true; s.hooks.splice(s.hooks.indexOf(f), 1); }; }
/** Walk to x (stage units), getting up first if they are sitting. */
export const walkTo = (a, x, ms = 900) => { const dx = x - (a.x + a.t.p.x * a.s); a.t.cut(); a.t.p.up = 0; if (a.t.p.sit) a.pose('stand', 160); if (Math.abs(dx) < 3) return a.joints({ go: 0, lean: 0 }, 60); return a.go(dx, calm() ? 1 : ms); };

/** A head and shoulders in a small canvas, for a button; or, with 'feet', the other end of them. */
export function portrait(id, face = 'smile') {
  const feet = face === 'feet', a = person(id, feet ? {} : { face }), c = document.createElement('canvas'), m = a.c.small, big = a.c.build !== 'child', e = big ? 92 : 78, top = feet ? -132 : -(a.t.p.base + (big ? 146 : 136)) * m; c.width = c.height = 176; c.className = 'portrait'; c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d'), z = 176 / (2 * e * m); x.setTransform(z, 0, 0, z, 88, -top * z); paintFrame(x, a.items(), Math.min(2, Math.max(.5, z))); return c;
}
/** A thing of the art kit in a small canvas. */
export function still(what, size = 150, r = 62) { const c = document.createElement('canvas'), x = c.getContext('2d'), z = size / (2 * r); c.width = c.height = size; c.className = 'still'; c.setAttribute('aria-hidden', 'true'); x.setTransform(z, 0, 0, z, size / 2, size / 2); paintFrame(x, thing(what).items(), Math.min(3, z)); return c; }

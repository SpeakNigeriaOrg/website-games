// The picture beside the answer: a person of the lesson pieces on a painted place, holding something out.
import { calm, hands, person, plateFrame, portrait, stage, thing } from '../../engine/pieces/people.js';
import { backdrop } from './place.js';
export { calm, person, plateFrame, portrait, thing };

/** A stage in host with a painted place behind it. view: [x, y, w, h], soles at y 0. */
export function scene(host, { view, place, title }) {
  const back = document.createElement('canvas'), k = Math.min(2, (host.clientWidth || 700) * Math.min(2, devicePixelRatio || 1) / view[2]); back.className = 'back'; back.setAttribute('aria-hidden', 'true');
  backdrop(back, place, view, k); host.append(back); const s = stage(host, { view, title }); s.hooks = []; s.onframe = () => { for (const f of s.hooks) f(); }; return s;
}
/** What somebody carries goes where their hands go, until it is let go of. */
export function carry(s, a, t, up = 26) { a.pose('carry', 1); const f = () => { if (t.free) return; const [x, y] = hands(a); t.x = x; t.y = y - up; }; f(); s.hooks.push(f); return () => { t.free = true; s.hooks.splice(s.hooks.indexOf(f), 1); }; }

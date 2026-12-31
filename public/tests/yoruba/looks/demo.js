// Many readers never find out that a picture can be touched. So each one does its thing once by itself, silently, when it comes into view. A hand on it always goes first, and then it speaks.
import { still } from './looks.js';
import { Joined } from './acts.js';
import './pull.js'; // it gives Joined its whole()
for (const f of ['whole', 'tell']) { const was = Joined.prototype[f]; if (was) Joined.prototype[f] = function (...a) { return this.quiet ? (f === 'tell' ? Promise.resolve(true) : undefined) : was.apply(this, a); }; }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** own: { scene name: what that picture does by itself }. The others are pulled through all their stops, done once, or played */
export function demo(scenes, own = {}) {
  const all = { off: false }, touched = new WeakSet();
  const run = async (s) => {
    await wait(still ? 0 : 500); if (all.off || window.__film_quiet || touched.has(s)) return; s.quiet = true;
    if (own[s.box.dataset.scene]) own[s.box.dataset.scene](s);
    else if (s.stops) for (let i = 0; i < s.stops.length; i++) { s.to('v', s.stops[i], i ? 1000 : 700); await wait(still ? 1200 : 2600); if (all.off || touched.has(s)) return; }
    else if (s.play) s.play(false); else if (s.reach) s.reach(1);
  };
  const eye = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { eye.unobserve(e.target); run(e.target.scene); } }, { threshold: .7 });
  for (const s of scenes) { if (s.box.dataset.scene === 'gate') continue; const mine = () => { touched.add(s); s.quiet = false; }; for (const t of ['pointerdown', 'click']) s.box.addEventListener(t, mine, true); s.picks?.forEach((b) => b.addEventListener('click', mine, true)); eye.observe(s.box); }
  return all;
}

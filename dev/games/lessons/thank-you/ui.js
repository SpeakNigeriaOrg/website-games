// Small pieces every part of the lesson uses.
import { pop } from './sound.js';
export const $ = (s, e = document) => e.querySelector(s);
/** An element. kids: nodes or strings. */
export const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...kids.filter((x) => x != null)); return e; };
export const btn = (cls, props, ...kids) => el('button', { type: 'button', class: cls, ...props }, ...kids);
export const yo = (t, cls = '') => el('b', { lang: 'yo', class: ('yo ' + cls).trim() }, t);
/** English with {Yorùbá} in it. */
export const text = (e, s, isNew = '') => { if (isNew) e.dataset.new = isNew; else delete e.dataset.new; return fill(e, s); };
const fill = (e, s) => { e.replaceChildren(...s.split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p[0] === '{' ? yo(p.slice(1, -1)) : p))); return e; };
export const mute = (long = true) => el('span', { class: 'mute' }, long ? 'not recorded yet' : 'no recording');
/** The same mark, naming the form that is silent. */
export const muteOf = (t) => el('span', { class: 'mute' }, yo(t), ' not recorded yet');
/** The thanks as two tiles, its first word in the colour of its "you". */
export const thanks = (w, cls = '') => { const [a, b] = w.yo.split(' '); return el('span', { class: 'thanks ' + cls, lang: 'yo' }, el('i', { class: a === 'o' ? 't-o' : 't-e' }, a), ' ', el('i', { class: 't-se' }, b)); };
export const bump = (e, frames = [{ transform: 'scale(.8)' }, { transform: 'scale(1.08)' }, { transform: 'none' }], ms = 260) => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) e.animate(frames, { duration: ms, easing: 'ease-out' }); };
/** Something that can be dragged onto a target or simply touched. A touch does the same as a drop. drop(target) is called with the element it was let go over, or null for a touch. */
export function draggable(e, targets, drop) {
  let s = null; const near = (x, y) => targets().find((t) => { const r = t.getBoundingClientRect(); return x > r.left - 26 && x < r.right + 26 && y > r.top - 26 && y < r.bottom + 26; });
  e.addEventListener('pointerdown', (v) => { if (e.disabled || v.button) return; s = { x: v.clientX, y: v.clientY, far: false }; try { e.setPointerCapture(v.pointerId); } catch { /* a made-up touch */ } });
  e.addEventListener('pointermove', (v) => { if (!s) return; const dx = v.clientX - s.x, dy = v.clientY - s.y; if (!s.far && Math.hypot(dx, dy) < 8) return; if (!s.far) { s.far = true; e.classList.add('held'); pop(); } e.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`; const t = near(v.clientX, v.clientY); for (const q of targets()) q.classList.toggle('over', q === t); });
  const end = (v, ok) => { if (!s) return; const far = s.far, t = ok && near(v.clientX, v.clientY); s = null; for (const q of targets()) q.classList.remove('over'); if (!far) return; e.classList.remove('held'); e.dataset.dragged = 1; setTimeout(() => delete e.dataset.dragged, 60); const from = e.style.transform; e.style.transform = ''; if (t) drop(t); else e.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.6,1)' }); };
  e.addEventListener('pointerup', (v) => end(v, true)); e.addEventListener('pointercancel', (v) => end(v, false)); e.addEventListener('click', () => { if (!e.dataset.dragged) drop(null); });
}

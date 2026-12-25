// What every lesson piece uses. A piece is a well-known mechanic of this site, taken out of its game so that a lesson can hold it. One interface for all:
//   import { mount } from '../../engine/pieces/<name>.js';
//   const piece = mount(container, { ...data, sound, words, onDone });      piece.destroy();
// data     is described at the top of each piece. Every Yorùbá form and every sound is given by the lesson; a piece makes none up.
// sound    what plays (default: ./sound.js). Another object with the same functions will do.
// words    (text) => element: how a lesson writes Yorùbá, so that its words can be touched (default: plain bold text)
// onDone   called once, when what there is to do has been done. The piece goes on working after it.
// A piece is as wide as its container (from 320 px), has no page, no score and no clock, works with a finger, a mouse or the keyboard, and stands still with reduced motion.
// Some data are nodes made when they are needed: a function that returns an element. Text is English with {Yorùbá} in it.
import * as player from './sound.js';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** An element. kids: nodes or strings. */
export const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...kids.filter((x) => x != null)); return e; };
export const btn = (cls, props, ...kids) => el('button', { type: 'button', class: cls, ...props }, ...kids);
export const yo = (t, cls = '') => el('b', { lang: 'yo', class: ('yo ' + cls).trim() }, t);
/** English with {Yorùbá} in it, written into e; or a function that returns a node. */
export const text = (e, s) => { if (typeof s === 'function') { e.replaceChildren(s()); return e; } e.replaceChildren(...String(s ?? '').split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p[0] === '{' ? yo(p.slice(1, -1)) : p))); return e; };
export const bump = (e, frames = [{ transform: 'scale(.85)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], ms = 260) => { if (!calm() && e.isConnected) e.animate(frames, { duration: ms, easing: 'ease-out' }); };
export const shake = (e) => bump(e, [{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'none' }], 420);
/** Moves e from where it was (a rectangle) to where it now is. */
export const fly = (e, from, ms = 420, hop = 26) => { if (calm()) return Promise.resolve(); const b = e.getBoundingClientRect(), x = from.left + from.width / 2 - b.left - b.width / 2, y = from.top + from.height / 2 - b.top - b.height / 2; return e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x / 2}px,${y / 2 - hop}px)`, offset: .5 }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' }).finished.catch(() => {}); };
/** A piece's own rules, put in the page once. Colours come from the page's own names where it has them (--ink, --card, --yellow, --blue, --green, --red). */
export function rules(name, css) { if (document.getElementById('piece-' + name)) return; const e = el('style', { id: 'piece-' + name }, css), last = [...document.querySelectorAll('style[id^=piece-]')].at(-1); last ? last.after(e) : document.head.prepend(e); } // before the page's own rules, which win
rules('base', `
.pc{--pi:var(--ink,#211c1b);--pc:var(--card,#fbf4e2);--py:var(--yellow,#dba02c);--pb:var(--blue,#27609c);--pg:var(--green,#23523a);--pr:var(--red,#a33a2a);position:relative;min-width:0;color:var(--on,var(--pi));font-family:Andika,system-ui,sans-serif}
:where(.pc) *{box-sizing:border-box}:where(.pc) button{font:inherit;color:var(--pi);cursor:pointer;-webkit-tap-highlight-color:transparent}:where(.pc) p{margin:0}.pc [hidden]{display:none!important}
.pc-box{background:var(--pc);color:var(--pi);border:4px solid var(--pi);border-radius:18px;padding:12px 14px}.pc-pic{color:var(--pi);border:4px solid var(--pi);border-radius:18px;overflow:hidden;position:relative}
.pc-pic+.pc-box{margin-top:10px}.pc-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px}.pc-row:empty{display:none}
.pc-hear,.pc-go{color:var(--pi);min-height:48px;border:3px solid var(--pi);border-radius:14px;background:var(--py);font-weight:700;padding:6px 16px;line-height:1.25;display:inline-flex;align-items:center;gap:8px}
.pc-hear::before{content:"";flex:none;border:9px solid transparent;border-left:15px solid var(--pi);border-right:0}.pc-hear.on{background:var(--pi);color:var(--pc)}.pc-hear.on::before{border-left-color:var(--py)}.pc-hear.quiet{background:var(--pc)}
.pc-tell{min-height:1.5em;line-height:1.45}.pc-line{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}.pc-line>.pc-tell{flex:1 1 170px}.pc-line>.pc-row{margin-top:0}.pc-tell p+p{margin-top:4px}.pc-none{display:inline-block;font-size:15px;line-height:1.3;border:2px dashed #a08f72;border-radius:8px;padding:2px 8px;color:#5e5145;background:var(--pc)}
@media(prefers-reduced-motion:reduce){.pc *{animation:none!important;transition:none!important}}`);

/** What a mount begins with: the root in the container, the options with their defaults, and onDone that is called once. clean(f): f runs when the piece is destroyed. */
export function begin(container, name, o) {
  const root = el('div', { class: `pc ${name}` }), off = []; let over = false; container.append(root);
  const P = { root, sound: o.sound ?? player, words: o.words ?? ((t) => yo(t)), alive: true, clean: (f) => { off.push(f); return f; }, done() { if (!over) { over = true; o.onDone?.(); } }, get isDone() { return over; },
    on(target, type, f, opt) { target.addEventListener(type, f, opt); off.push(() => target.removeEventListener(type, f, opt)); }, later(f, ms) { const t = setTimeout(() => P.alive && f(), ms); off.push(() => clearTimeout(t)); return t; },
    /** Runs f(ms since the last frame) at every frame while the piece is on the screen. */ frames(f) { let raf = 0, last = 0, seen = true; const io = new IntersectionObserver((l) => { seen = l.at(-1).isIntersecting; }, { rootMargin: '60px' }), t = (now) => { raf = requestAnimationFrame(t); const d = Math.min(50, now - (last || now)); last = now; if (seen) f(d, now); }; io.observe(root); raf = requestAnimationFrame(t); off.push(() => { cancelAnimationFrame(raf); io.disconnect(); }); },
    resize(f) { const r = new ResizeObserver(() => P.alive && f()); r.observe(root); off.push(() => r.disconnect()); },
    /** A button that plays an item { audio, cut }, or the mark for one that nobody has recorded. */ hear(item, label = 'Hear it', cls = '', before) { if (!item?.audio && !item?.kit) return el('span', { class: 'pc-none' }, 'not recorded yet'); const b = btn('pc-hear ' + cls, { onclick: async () => { before?.(); b.classList.add('on'); await P.sound.say(item); b.classList.remove('on'); } }, label); return b; },
    destroy(more) { if (!P.alive) return; P.alive = false; P.sound.hush(); more?.(); for (const f of off.splice(0)) f(); root.remove(); } };
  return P;
}
/** Something that can be dragged onto a place or simply touched; a touch does the same as a drop. place(x, y) says whether this is the place. */
export function carry(P, e, { place, drop, ok = () => true }) {
  let s = null, at = 0;
  P.on(e, 'pointerdown', (v) => { if (v.button || !ok()) return; s = { x: v.clientX, y: v.clientY, far: false }; try { e.setPointerCapture(v.pointerId); } catch { /* a made-up touch */ } });
  P.on(e, 'pointermove', (v) => { if (!s) return; const x = v.clientX - s.x, y = v.clientY - s.y; if (!s.far && Math.hypot(x, y) < 9) return; if (!s.far) { s.far = true; e.classList.add('held'); } e.style.transform = `translate(${x}px,${y}px) scale(1.05)`; });
  const end = (v, good) => { if (!s) return; const far = s.far; s = null; if (!far) return; at = performance.now(); e.classList.remove('held'); const from = e.getBoundingClientRect(); e.style.transform = ''; if (good && place(v.clientX, v.clientY)) drop(from); else fly(e, from, 260, 0); };
  P.on(e, 'pointerup', (v) => end(v, true)); P.on(e, 'pointercancel', (v) => end(v, false)); P.on(e, 'click', () => { if (performance.now() - at > 80 && ok()) drop(null); });
}
/** The letters of a form, each with its marks. */
export const letters = (t) => t.normalize('NFC').match(/\P{M}\p{M}*/gu) ?? [];

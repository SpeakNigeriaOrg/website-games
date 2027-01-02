// What the pictures of this page with lines of their own have in common: a painted box, one line of words under it, buttons, and a hand that can carry something.
// The lines are in words.json (acts), made by build.mjs.
import { D, Scene, hush, now, speak, still } from '../looks/looks.js';
const el = (tag, o = {}) => Object.assign(document.createElement(tag), o);
export const held = (v) => ({ from: v, v, t0: 0, ms: 1 });
export class Act extends Scene {
  /** silent while the picture shows itself; after a reader has touched it, it can no longer be made to */
  get quiet() { return !!this.hushed; } set quiet(v) { this.hushed = v && !this.touched; }
  init() {
    this.fixed = 1; this.A = D.acts[this.box.dataset.scene]; this.root = this.box.closest('.act'); this.cap = this.root.querySelector('.cap'); this.bar = this.root.querySelector('.picks'); this.mine = {};
    for (const t of ['pointerdown', 'click']) this.root.addEventListener(t, () => { if (this.quiet) { this.quiet = false; this.mine = {}; this.fresh?.(); } this.touched = true; }, true); // a hand always goes first
    this.set?.();
  }
  /** a line under the picture, and its recording if there is one */
  line(c, more) { this.cap.replaceChildren(...(!c ? [] : [...(c.yo ? [el('span', { lang: 'yo', textContent: c.yo })] : []), c.en]), ...(more ? [el('br'), ...[more].flat()] : [])); if (c?.say && !this.quiet) speak(c.say); else if (!this.quiet) hush(); }
  /** the buttons under the picture: [key, words, what it does] */
  buttons(...list) { this.bar.replaceChildren(...list.filter(Boolean).map(([key, t, fn, on]) => { const b = el('button', { type: 'button', textContent: t, onclick: fn }); b.dataset.k = key; if (on !== undefined) b.setAttribute('aria-pressed', !!on); return b; })); }
  later(ms, fn) { const me = this.mine; setTimeout(() => { if (this.mine === me) { fn(); this.go(); } }, still ? Math.min(ms, 40) : ms); }
  jump(name, v) { this.anim[name] = held(v); this.go(); }
  /** a value that goes from a to b in ms, always at the same speed */
  run(name, a, b, ms) { this.runs ??= {}; this.runs[name] = { a, b, t0: now(), ms: still ? 1 : ms }; this.anim['run' + name] = { from: 0, v: 1, t0: now(), ms: still ? 1 : ms }; this.go(); }
  at(name, d = 0) { const r = this.runs?.[name]; return r ? r.a + (r.b - r.a) * Math.min(1, (now() - r.t0) / r.ms) : d; }
  /** carry a thing: move(x, y) while it is carried, drop() when it is let go */
  carry(b, move, drop) {
    b.style.touchAction = 'none'; if (b.held) return; b.held = 1; let d = null; const at = (e) => { const r = this.box.getBoundingClientRect(); return [(e.clientX - r.left) / this.k, (e.clientY - r.top) / this.k]; };
    b.addEventListener('pointerdown', (e) => { if (e.button || d) return; d = { id: e.pointerId, p: at(e) }; try { b.setPointerCapture(e.pointerId); } catch { /* a made-up touch */ } });
    b.addEventListener('pointermove', (e) => { if (e.pointerId !== d?.id) return; const p = at(e); if (!d.far && Math.hypot(p[0] - d.p[0], p[1] - d.p[1]) < 6) return; const first = !d.far; d.far = 1; move(p[0], p[1], first, d.p); this.go(); });
    const off = (e) => { if (e.pointerId !== d?.id) return; const { far } = d; d = null; if (far) { this.pulled = now(); drop?.(); } }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
  }
  get tapped() { return now() - (this.pulled ?? -1e9) > 350; }
}
/** Yorùbá under a picture, in the type of the page: the painted hand of small() is too thick for two marks side by side */
export const label = (t, x, y, px = 21, col = '#211c1b', rim) => { g.save(); g.font = `${px}px Andika`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (rim) { g.lineJoin = 'round'; g.lineWidth = px * .26; g.strokeStyle = rim; g.strokeText(t, x, y); } g.fillStyle = col; g.fillText(t, x, y); g.restore(); };

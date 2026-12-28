// One thing in a picture that the reader pulls along, and the words under it change with it. Used by describing and first.
import { CREAM, clamp, hush, now, small, still } from './looks.js';
import { Joined, Moments, arrow, held } from './acts.js';
export const said = (row) => `${row.words.map((x) => x.yo).join(' ')}: ${row.en}`;
Joined.prototype.whole ??= function () { if (this.row.say || this.row.words.every((w) => w.say)) this.all(); }; // never a sentence with a hole in it
/** a picture with one thing in it that the reader pulls bigger or smaller. The words under it change while it is pulled; when it is let go it settles at the nearest stop, and they are said */
export class Pull extends Joined {
  setup(D, stops, id) { this.D = D; this.stops = stops; this.anim.v = held(stops[0]); this.i = 0; this.row = D[0]; this.like = D; this.tells = [...document.querySelectorAll(`#${id} > div`)]; }
  plan() { super.plan(); this.rows = this.fold(this.row.words); this.y = this.floor; this.top = this.y + (this.big ? 58 : 52); this.most = Math.max(...this.like.map((r) => this.fold(r.words).length)); this.H = this.top + this.most * this.step + 34; }
  back() { reseed(21); this.scene(); Moments.prototype.ground.call(this); }
  near(v) { return this.stops.reduce((b, s, i) => (Math.abs(s - v) < Math.abs(this.stops[b] - v) ? i : b), 0); }
  put(i) { if (i === this.i) return; this.i = i; this.row = this.D[i]; this.rows = this.fold(this.row.words); this.on = null; this.tells.forEach((t, n) => t.classList.toggle('on', n === i)); }
  draw() { const v = this.val('v'); this.put(this.near(v)); this.thing(v); const [x, y, w, h, a, b] = this.grip(v); if (!this.moved) arrow(x + a * w * .28, y + b * h * .28, a, b, 34); small(this.act, this.W / 2, this.y + 49, { z: 1.12, col: CREAM }); this.boards();
    const s = this.spot('pull', 'pull', x - w / 2, y - h / 2, w, h, `${this.act}. Now: ${this.row.en}`, () => { if (now() - (this.pulled ?? -1e9) > 350) this.next(); }); s.style.touchAction = 'none'; if (!s.held) { s.held = 1; this.hold(s); } }
  next() { hush(); this.settle((this.near(this.anim.v.v) + 1) % this.stops.length, 650); }
  settle(i, ms) { this.moved = 1; const me = this.mine = {}; this.to('v', this.stops[i], ms); setTimeout(() => { if (this.mine !== me) return; this.put(i); this.bump('m', 520); this.live.textContent = said(this.row); this.go(); this.whole(); }, still ? 20 : ms + 30); }
  hold(el) { let d = null; el.addEventListener('pointerdown', (e) => { if (e.button || d) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, v: this.val('v') }; try { el.setPointerCapture(e.pointerId); } catch { /* a made-up touch */ } });
    el.addEventListener('pointermove', (e) => { if (e.pointerId !== d?.id) return; const dx = (e.clientX - d.x) / this.k, dy = (e.clientY - d.y) / this.k; if (!d.far) { if (Math.hypot(dx, dy) < 6) return; d.far = 1; hush(); this.moved = 1; this.mine = {}; } this.anim.v = held(clamp(d.v + this.along(dx, dy))); this.go(); });
    const off = (e) => { if (e.pointerId !== d?.id) return; const { far } = d; d = null; if (!far) return; this.pulled = now(); this.settle(this.near(this.val('v')), 220); }; el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); }
}

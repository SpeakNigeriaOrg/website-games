// The pictures of the page about the important word first. The people are in people.js, the yard is in yard.js, and the words are in words.json (build.mjs).
// Every sentence is shown in the same way: the word in front on a red sign, ni or kọ́ on a yellow one behind it, and below them, small, what both people know already.
import { CREAM, INKY, NOTE, Scene, clamp, ease, hush, letter, links, load, mixn, now, read, scenes, small, speak, start, still, width, write } from '../looks/looks.js';
import { Grow } from '../looks/grow.js';
import { held, mark, nav } from '../looks/acts.js';
import { demo } from '../looks/demo.js';
import { PIC } from './pictures.js';
const DATA = await read(); load({ ...DATA, words: DATA.grown }); await document.fonts.load('20px Andika', 'ẹọṣàáèéìíòóùúń');
const RED = '#a3281f', $ = (id) => document.getElementById(id), GRASS = () => mix(T.green, T.yellow, .3);
/** a sign on short posts. It answers how wide it is */
const pad = (z) => 26 * z / .4, one = (t) => t.length === 1 && GL[t.toUpperCase()] && !/[aeiou]/i.test(t) /* the l that is left of ni */, wide = (t, z) => (one(t) ? GL[t.toUpperCase()][0] * z : width(t, z)) + pad(z);
const sign = (t, x, top, z, bg, col, { w, hop = 0, turn = 0, a = 1 } = {}) => { const W = w ?? wide(t, z), h = 204 * z, Y = top - hop; g.save(); g.globalAlpha *= a; if (turn) { g.translate(x + W / 2, Y + h); g.rotate(turn); g.translate(-x - W / 2, -Y - h); } reseed(Math.round(W) + t.length); for (const p of W > 60 ? [x + W * .22, x + W * .78] : [x + W / 2]) line([[p, top + h + 11], [p, Y + h - 4]], dk(T.earth, .3), 6, { even: 1 }); paint(rect(x + 3, Y + 4, W, h, 1), dk(T.green, .6), { coat: 0 }); paint(rect(x, Y, W, h, 1), bg, { dir: 3, bw: 10 }); line(rect(x + 2.5, Y + 2.5, W - 5, h - 5, 1), bg === RED ? '#e9c9a8' : INKY, 2, { closed: 1, even: 1 }); if (one(t)) letter({ c: t.toUpperCase() }, x + pad(z) / 2, Y + 148 * z, z, col, null); else if (t) write(t, x + pad(z) / 2, Y + 148 * z, z, col, null); g.restore(); return W; };
const NAME = DATA.grown.omolara.yo;
const YEL = '#f0b93a';
/** a sentence on the grass under a picture. top: where the signs begin */
class Front extends Scene {
  /** all the sentences this picture can show: the room under it is the same for each of them */
  get all() { return []; }
  plan() { const A = this.all.filter(Boolean); this.y = 262; this.zs = this.big ? .36 : .325; this.top = this.y + 62 + (A.some((r) => r.before) ? 32 : 0); this.H = this.top + 204 * this.zs + 14 + (A.some((r) => r.rest) ? 30 : 0) + 25 * Math.max(1, ...A.map((r) => r.en.length)) + 6; }
  back() { this.pic.back(this.W, this.y); if (this.pic.earth) { paint(rect(-4, this.y + 34, this.W + 8, this.H, 0), '#8a5a3c', { dir: 2, bw: 14 }); paint([[20, this.top - 6], [this.W / 2, this.top - 14], [this.W - 20, this.top], [this.W - 10, this.top + 60], [this.W - 40, this.top + 116], [this.W / 2, this.top + 122], [30, this.top + 114], [10, this.top + 50]], '#7a4c32', { dir: 2, bw: 10 }); } else this.grass(); }
  grass() { const { W, y } = this; paint(rect(-4, y + 34, W + 8, this.H, 0), GRASS(), { dir: 2, bw: 12 }); reseed(21); for (let x = 2; x < W; x += 7) stroke([[x + rr(-3, 3), y + 38], [x + rr(-4, 4), y + 34 - rr(3, 11)]], mix(T.green, T.yellow, .2), 3, { dry: 1 }); }
  hint(t) { small(t, this.W / 2, this.y + 50, { z: 1.12, col: CREAM }); }
  /** f: how far the movement has gone that belongs to this sentence */
  words(r, f = 1) { const { W, top } = this, C = W / 2, hop = this.hop('m') * 7;
    if (!r) { const a = .55; sign('', C - 80, top, this.zs, RED, CREAM, { w: 92, a }); sign('', C + 18, top, this.zs, YEL, INKY, { w: 58, a }); return; }
    if (!r.front) { const low = r.rest ? 0 : 1; r.en.forEach((t, i) => small(t, C, top + 46 + i * 25 + (low ? 0 : 50), { z: 1.3, col: NOTE, max: W - 20 })); if (r.rest) { let z = .25; while (width(r.rest, z) > W - 24) z -= .005; write(r.rest, C - width(r.rest, z) / 2, top + 48, z, CREAM, null); } return; }
    let z = this.zs; const sum = (q) => (r.pre ? width(r.pre, q * .72) + 12 : 0) + wide(r.front, q) + 7 + wide(r.ni, q) + (r.glued ? wide(r.glued, q) : 0); while (sum(z) > W - 14) z -= .005; const h = 204 * z, Y = top + (204 * this.zs - h) / 2;
    if (r.before) { let q = .19; while (width(r.before, q) > W - 20) q -= .004; write(r.before, C - width(r.before, q) / 2, top - 9, q, CREAM, null); }
    let x = C - sum(z) / 2; if (r.pre) { write(r.pre, x, Y + 148 * z, z * .72, CREAM, null); x += width(r.pre, z * .72) + 12; }
    const fw = wide(r.front, z), off = r.slide ? ease(f, .5, 1) : 0, come = r.slide ? 1 - ease(f, 0, .35) : 0;
    sign(r.front, x - come * 90 - off * 44, Y + off * 14, z, RED, CREAM, { hop, turn: -off * .42, a: 1 - come * .6 - off * .3 }); x += fw + 7;
    x += sign(r.ni, x, Y, z, YEL, INKY, { hop }); if (r.glued) sign(r.glued, x - 2, Y, z, '#ece4d0', INKY, { hop });
    const a = r.slide ? ease(f, .6, 1) : 1, R = top + 204 * this.zs + 14; if (r.rest) { let q = .2; while (width(r.rest, q) > W - 24) q -= .005; write(r.rest, C - width(r.rest, q) / 2, R + 21, q, '#e8e0c4', null); } r.en.forEach((t, i) => small(t, C, R + (r.rest ? 30 : r.slide ? 14 : 0) + 20 + i * 25, { z: 1.2, col: NOTE, a, max: W - 14 })); }
  say(r) { if (!r || this.quiet) return; this.live.textContent = r.yo ? `${r.yo}: ${r.en.join(' ')}` : r.en.join(' '); if (r.say) speak(r.say); }
  circle(...p) { if (!window.__film_quiet) mark(...p); }
}
// ---- a picture in which several things happen, one after another. A touch does the next one
class Tale extends Front {
  init() { this.key = this.box.dataset.key; this.t = DATA.tale[this.key]; this.pic = PIC[this.key]; this.fresh(); }
  fresh() { this.n = 0; this.anim.u = held(0); this.run = false; }
  get all() { return this.t.beats.map((b) => b.row); }
  get more() { return this.n < this.t.beats.length; }
  draw() { const { W, y, pic, t } = this, u = this.val('u'), moving = now() < this.anim.u.t0 + this.anim.u.ms, act = this.more ? t.beats[this.n].act : t.undo; pic.draw(W, y, this.hop('m'), u, this); if (this.more && !moving) this.circle(...pic.ring(W, y, this.n)); if (!moving) this.hint(act); const r = this.n ? t.beats[this.n - 1].row : null; if (this.key !== 'name') this.words(r, u - this.n + 1); else this.write_(clamp(u)); this.spot('pic', 'pic', 6, 6, W - 12, this.H - 12, (r ? (r.yo ? r.yo + ', ' : '') + r.en.join(' ') + ' ' : '') + act, () => this.press()); }
  /** her name in the earth, as far as she has written it. name: where the stick is */
  get nz() { return Math.min(.6, (this.W - 44) / width(NAME, 1)); } name(v) { return this.W / 2 - width(NAME, this.nz) / 2 + width(NAME, this.nz) * ease(v, .12, .95); }
  write_(v) { const z = this.nz, x = this.W / 2 - width(NAME, z) / 2; if (v <= .1) return; g.save(); g.beginPath(); g.rect(0, this.top - 40, this.name(v), 400); g.clip(); write(NAME, x + 1.5, this.top + 91, z, '#c99a72', null); write(NAME, x, this.top + 89, z, '#3a2115', null); g.restore(); }
  press() { if (now() < this.anim.u.t0 + this.anim.u.ms - 250) { this.anim.u = held(this.n); this.go(); return; } if (!this.more) { hush(); this.fresh(); this.go(); return; } this.next(); }
  async next() { hush(); const b = this.t.beats[this.n], ms = still ? 1 : b.ms; this.anim.u = { from: this.n, v: this.n + 1, t0: now(), ms }; this.n++; this.go(); this.say(b.row); const me = this.mine = {}; await new Promise((r) => setTimeout(r, ms + 20)); if (this.mine === me) this.bump('m', 460); }
  /** it shows itself once, without a sound, until a hand comes. What the reader has to decide, it leaves alone */
  async show() { const pause = (ms) => new Promise((r) => setTimeout(r, still ? 20 : ms)); while (this.quiet && this.more && !this.t.beats[this.n].hand) { const b = this.t.beats[this.n]; await this.next(); await pause(b.row ? 1900 : 700); } }
}
// ---- two things to touch. Each has its own sentence
class Choose extends Front {
  init() { this.key = this.box.dataset.key; this.t = DATA.choose[this.key]; this.pic = PIC[this.key]; this.i = -1; this.says = $(this.key + '-says'); }
  get all() { return this.t.picks.map((p) => p.row); }
  draw() { const { W, y } = this, v = this.t.picks.map((_, i) => this.val('p' + i)); this.pic.draw(W, y, this.hop('m'), v, this); this.t.picks.forEach((p, i) => { const R = this.pic.rings(W, y, v)[i]; if (this.i !== i && this.val('p' + i) < .05) this.circle(...R); this.spot('pic', 'p' + i, R[0] - R[2], R[1] - R[2], 2 * R[2], 2 * R[2], p.label, () => this.pick(i)); }); this.hint(this.i < 0 ? this.t.start : 'Touch the other one'); this.words(this.i < 0 ? null : this.t.picks[this.i].row); }
  pick(i) { hush(); this.i = i; this.t.picks.forEach((_, k) => { if (k !== i) this.to('p' + k, 0, 500); }); this.anim['p' + i] = { from: 0, v: 1, t0: now(), ms: still ? 1 : this.pic.ms ?? 1500 }; this.go(); this.say(this.t.picks[i].row); if (this.says && !this.quiet) this.says.textContent = this.t.picks[i].says; setTimeout(() => this.bump('m', 460), still ? 1 : 300); }
  async show() { for (let i = 0; i < this.t.picks.length; i++) { if (!this.quiet) return; this.pick(i); await new Promise((r) => setTimeout(r, still ? 20 : 3600)); } }
}
// ---- two names, and a yellow sign behind each of them that the reader changes
class Signs extends Front {
  init() { this.pic = PIC.signs; this.w = ['', '']; }
  get all() { return [{ en: ['x'] }]; }
  plan() { super.plan(); this.H += 8; }
  draw() { const { W, y, top } = this, C = W / 2, z = this.big ? .34 : .243, look = this.w.map((w, i) => (w === 'ni' ? 1 : 0)); this.pic.draw(W, y, this.hop('m'), look, this); this.hint('Touch a yellow sign'); const N = [DATA.names[0].front, DATA.names[2].front], slot = Math.max(wide('ni', z), wide('kọ́', z)), ws = N.map((t) => wide(t, z) + 5 + slot), gap = Math.min(40, W - 12 - ws[0] - ws[1]); let x = C - (ws[0] + ws[1] + gap) / 2;
    N.forEach((t, i) => { const a = wide(t, z), w = this.w[i]; sign(t, x, top, z, RED, CREAM, { hop: this.hop('s' + i) * 6 }); sign(w, x + a + 5, top, z, YEL, INKY, { w: slot, hop: this.hop('s' + i) * 6, a: w ? 1 : .8 }); if (!w) small('?', x + a + 5 + slot / 2, top + 148 * z - 4, { z: 1.5 }); const en = !w ? '' : w === 'ni' ? ['It was me.', 'It was Táíwò.'][i] : ['It wasn’t me.', 'It wasn’t Táíwò.'][i]; small(en, x + ws[i] / 2, top + 204 * z + 34, { z: 1.08, col: NOTE, max: ws[i] + gap }); this.spot('sign', 's' + i, x, top - 6, ws[i], 204 * z + 20, `${t} ${w || '…'}. ${en} Change the sign`, () => this.turn(i)); x += ws[i] + gap; }); }
  turn(i, to) { const K = DATA.names[1].ni; this.w[i] = to ?? (this.w[i] === 'ni' ? K : 'ni'); this.from = [...(this.look ?? [0, 0])]; this.bump('s' + i); this.bump('m', 420); this.to('look', (this.anim.look?.v ?? 0) + 1, 380); this.live.textContent = `${i ? DATA.names[2].front : DATA.names[0].front} ${this.w[i]}`; this.go(); }
  async show() { const pause = () => new Promise((r) => setTimeout(r, still ? 20 : 1500)); for (const [i, w] of [[0, DATA.names[1].ni], [1, 'ni']]) { if (!this.quiet) return; this.turn(i, w); await pause(); } }
}
// ---- the cloths: each goes from the basket into the sun, and from the sun into the shade
class Hang extends Front {
  init() { this.pic = PIC.hang; this.clear(); }
  clear() { this.at = [0, 0, 0]; this.was = [0, 0, 0]; this.faded = 0; this.seen = false; for (const i of [0, 1, 2]) { this.anim['g' + i] = held(1); this.anim['d' + i] = held(0); } }
  get all() { return [DATA.cloth]; }
  /** the indigo loses its colour in the sun, and it does not come back */
  fade() { if (this.at[2] === 1) this.faded = Math.max(this.faded, this.val('d2')); }
  draw() { const { W, y } = this; this.fade(); this.time = still ? 0 : now() / 1000 % 60; this.pic.draw(W, y, this.hop('m'), this); this.hint(this.faded > .9 ? 'The blue has gone pale' : this.at[2] === 2 && this.val('d2') > .9 ? 'It keeps its blue' : this.at.every((a) => !a) ? 'Touch a cloth to hang it up' : 'Touch it again to move it'); this.words(this.seen ? DATA.cloth : null); ['the shirt', 'the towel', 'the deep blue cloth'].forEach((n, i) => { const [x, Y] = this.pic.spot(W, y, i, this.at[i]); if (!this.at[i] && this.val('g' + i) > .98 && i === this.at.findIndex((a) => !a)) this.circle(x, Y + 2, 21); this.spot('pic', 'c' + i, x - 24, this.at[i] ? Y - 8 : Y - 24, 48, this.at[i] ? 92 : 48, `Hang ${n} in the ${this.at[i] === 1 ? 'shade' : 'sun'}`, () => this.move(i)); }); if (this.faded > .9) this.spot('pic', 'again', W / 2 - 70, y + 28, 140, 34, 'Begin again with a blue cloth', () => { this.clear(); this.go(); }); else this.gone('again'); }
  move(i, to) { hush(); this.fade(); this.was[i] = this.at[i]; this.at[i] = to ?? (this.at[i] === 1 ? 2 : 1); this.seen ||= this.at[2] > 0 || this.at.every(Boolean); this.anim['g' + i] = { from: 0, v: 1, t0: now(), ms: still ? 1 : 700 }; this.anim['d' + i] = { from: 0, v: 1, t0: now() + (still ? 0 : 700), ms: still ? 1 : 2200 }; if (this.seen) this.say(DATA.cloth); this.live.textContent = ['The shirt', 'The towel', 'The deep blue cloth'][i] + (this.at[i] === 1 ? ' is in the sun. ' + ['It dries.', 'It dries.', 'It grows pale.'][i] : ' is in the shade. ' + (i === 2 ? 'It keeps its blue. ' : '')) + (this.seen ? ` ${DATA.cloth.yo}: ${DATA.cloth.en[0]}` : ''); this.go(); }
  async show() { const pause = (ms) => new Promise((r) => setTimeout(r, still ? 20 : ms)); for (const [i, w] of [[0, 1], [1, 1], [2, 2]]) { if (!this.quiet) return; this.move(i, w); await pause(1700); } }
}
// ---- the lamp over the market: what it shines on comes to the front
class Lamp extends Front {
  init() { this.pic = PIC.lamp; this.i = 0; this.anim.x = held(0); let d = null; const c = this.cv; this.grab = (el) => { if (el.held) return; el.held = 1; el.style.touchAction = 'pan-y'; el.addEventListener('pointerdown', (e) => { d = { id: e.pointerId, x: e.clientX, from: this.val('x'), far: 0 }; try { el.setPointerCapture(e.pointerId); } catch { /* a made-up touch */ } }); el.addEventListener('pointermove', (e) => { if (e.pointerId !== d?.id) return; const dx = (e.clientX - d.x) / this.k; if (!d.far && Math.abs(dx) < 6) return; d.far = 1; this.drag = clamp01((this.xAt(d.from) + dx - this.X[0]) / (this.X[3] - this.X[0])); this.near(); this.go(); }); const off = (e) => { if (e.pointerId !== d?.id) return; const far = d.far; d = null; if (!far) return; this.pulled = now(); const i = this.near(); this.anim.x = held(this.back_(this.drag)); this.drag = undefined; this.set(i); }; el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); }; }
  get all() { return DATA.lamp; }
  get X() { return this.pic.X(this.W); }
  xAt(v) { const i = Math.min(2, Math.floor(v)); return mixn(this.X[i], this.X[i + 1], v - i); }
  /** where on the way (0 to 3) a place of the lamp is */
  back_(f) { const x = this.X[0] + f * (this.X[3] - this.X[0]); for (let i = 0; i < 3; i++) if (x <= this.X[i + 1]) return i + (x - this.X[i]) / (this.X[i + 1] - this.X[i]); return 3; }
  near() { const i = Math.round(this.back_(this.drag)); if (i !== this.i) { this.i = i; this.bump('m', 380); } return i; }
  draw() { const { W, y } = this, v = this.drag === undefined ? this.val('x') : this.back_(this.drag); this.pic.draw(W, y, this.hop('m'), { lamp: this.xAt(v), on: clamp(v * 3), i: this.i }); this.hint('Pull the lamp along'); this.words(DATA.lamp[this.i]); ['', 'Kẹ́hìndé', 'the cloth', 'the market'].forEach((n, i) => { if (!i) return; this.spot('thing', 't' + i, this.X[i] - 48, y - 130, 96, 160, `Put the lamp over ${n}`, () => this.set(i)); }); const b = this.spot('pull', 'lamp', this.xAt(v) - 34, 8, 68, 74, 'Move the lamp to the next one', () => { if (now() - (this.pulled ?? -1e9) > 350) this.set((this.i + 1) % 4); }); this.grab(b); }
  set(i) { hush(); this.i = i; this.to('x', i, 520); this.bump('m', 520); this.say(DATA.lamp[i]); this.go(); }
  async show() { for (const i of [1, 2, 3]) { if (!this.quiet) return; this.set(i); await new Promise((r) => setTimeout(r, still ? 20 : 2600)); } }
}
const clamp01 = clamp;
// ---- a question and two short answers, both of them true
class Gate extends Front {
  init() { this.pic = PIC.lamp; this.n = 0; this.says = $('gate-says'); this.more = $('gate-next'); this.picks = [...document.querySelectorAll('#gate-picks button')]; this.picks.forEach((b) => { b.onclick = () => this.answer(b); }); this.more.onclick = () => { this.n = (this.n + 1) % DATA.gate.length; hush(); this.ask(); this.go(); }; this.ask(); }
  get q() { return DATA.gate[this.n]; } get all() { return DATA.gate.flatMap((q) => [q.ask, q.full]); }
  ask() { this.right = false; this.says.textContent = ''; this.more.hidden = true; this.picks.forEach((b, i) => { const w = this.q.picks[this.n % 2 ? 1 - i : i]; b.textContent = w.yo; b.dataset.ok = w.ok ? '1' : ''; b.disabled = false; b.setAttribute('aria-pressed', 'false'); }); this.live.textContent = this.q.ask.yo; }
  plan() { super.plan(); this.H -= 22; }
  draw() { const { W, y } = this; this.pic.draw(W, y, this.hop('m'), { i: this.right ? this.n + 1 : 0, on: 0 }); this.words({ ...(this.right ? this.q.full : this.q.ask), en: [''] }); }
  answer(b) { if (this.right) return; hush(); if (!b.dataset.ok) { this.says.textContent = 'That is true, but nobody asked it. Look at the first word of the question.'; this.bump('m', 420); return; } this.right = true; this.picks.forEach((x) => { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); }); this.says.textContent = this.q.en; this.more.textContent = this.n === DATA.gate.length - 1 ? 'Begin again' : 'Next'; this.more.hidden = false; this.live.textContent = this.q.en; this.bump('m', 560); this.go(); }
}
links(); await start({ tale: Tale, choose: Choose, signs: Signs, hang: Hang, lamp: Lamp, gate: Gate, grow: Grow }, '[data-scene]'); nav(); document.documentElement.classList.add('painted');
const show = (s) => s.show(); window.FIRST = { ready: true, DATA, scenes, demo: demo(scenes, { tale: show, choose: show, signs: show, hang: show, lamp: show }) }; if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

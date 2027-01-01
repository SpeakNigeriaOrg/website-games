// The page about words that grow together: which vowel is lost and which tone is left. Grow (looks/grow.js) paints every joined word; the rules are in looks/merge.mjs.
import { clamp, ease, hush, links, load, read, scenes, small, start } from '../looks/looks.js';
import { Grow } from '../looks/grow.js';
import { Moments, PIC, SKIN, boy, girl, nav, person, room, stand, table, turned } from '../looks/acts.js';
import { demo } from '../looks/demo.js';
import '../looks/onescreen.js';
import { knife, lid, plate, shape, soup, yard } from '../looks/props.js';
const DATA = await read(); load({ ...DATA, words: DATA.history }); await document.fonts.load('20px Andika', 'ẹọṣàáèéìíòóùúń');
const yo = (t) => Object.assign(document.createElement('span'), { lang: 'yo', textContent: t }), $ = (id) => document.getElementById(id);
const phoneAt = (x, y, a) => turned(x, y, a, () => { shape(rect(-9, -19, 18, 38, 1), '#2c3436', 2.4); paint(rect(-6, -14, 12, 24, 0), '#a9cbd6', { coat: 0 }); });
const waves = (x, y, a) => { if (a < .05) return; g.save(); g.globalAlpha *= a; for (const r of [14, 24, 34]) line(Array.from({ length: 7 }, (_, i) => { const q = -.8 + i * 1.6 / 6; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; }), T.blue, 3.4, { even: 1 }); g.restore(); };
// Father's own arm hangs down. His forearm is left out of the picture of him and drawn here, so that it can bend and carry the phone to his ear
const elbowAt = (v) => { const q = ease(v, .35, 1); return [40 + 18 * q, -112 - 18 * q]; };
const handAt = (v) => { const q = ease(v, .35, 1), a = 1.65 - 3.84 * q, r = 42 + 16 * q, [x, y] = elbowAt(v); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
const phoneIs = (x, y, v) => { const q = ease(v, 0, .35), [hx, hy] = handAt(v); return [x + 96 + (hx - 96) * q, y - 62 + (hy - 4 + 62) * q]; };
const limb = (...pts) => { line(pts, T.black, 12.5, { even: 1 }); line(pts, SKIN, 9.5, { even: 1 }); };
const fist = (x, y) => shape(rect(x - 7, y + 1, 14, 9, 1), SKIN, 1.8);
const dot = (x, y, r, col) => { g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
const father = (x, y, v, h) => { const e = elbowAt(v), d = handAt(v), at = ([a, b]) => [x + a, y + b]; dot(x + e[0], y + e[1], 6.2, T.black); limb(at([37, -140]), at(e)); g.save(); g.beginPath(); g.rect(x - 200, y - 400, 400, 460); g.rect(x + 31.5, y - 135, 26, 44); g.rect(x + 27.5, y - 91, 26, 8); g.rect(x + 24, y - 83, 26, 20); g.clip('evenodd'); stand(person('k_father', .36), x, y + 24, 0, h * .4); g.restore(); limb(at(e), at(d)); dot(x + e[0], y + e[1], 4.9, SKIN); shape(rect(x + d[0] - 6, y + d[1] - 4, 12, 13, 1), SKIN, 1.8); };
Object.assign(PIC, {
  phone: { tall: 44, back: room, pull: [-62, -70], ms: 1400, grip: (W, y, v) => { const [x, q] = phoneIs(W / 2 - 22, y, v); return [x, q, 76, 80]; }, draw(W, y, h, v) { const x = W / 2 - 22; table(x + 62, y + 22, 90, 54); father(x, y, v, h); phoneAt(...phoneIs(x, y, v), .5 - .4 * v); if (v > .35) fist(...phoneIs(x, y, v)); waves(x + 42, y - 180, ease(v, .9, 1)); } },
  raise: { tall: 64, back: yard, pull: [0, -104], ms: 1000, grip: (W, y, v) => [W / 2 + 42 - 10 * v, y - 64 - 112 * v, 78, 78], draw(W, y, h, v) { girl(W / 2, y + 14, .46, { nx: 74 - 18 * v, ny: 100 - 204 * v - h * 8, hN: v > .4 ? 'up' : 'flat', bendN: v > .3 ? 1 : -1, gx: .6, gy: -.4 * v, mouth: v > .8 ? 'beam' : 'smile', brow: 4 * v }); } },
  laugh: { tall: 60, back: yard, pull: [0, -46], ms: 900, grip: (W, y, v) => [W / 2 + 44, y - 104, 110, 150], draw(W, y, h, v) { boy(W / 2 - 74, y + 18, .48, { gx: 1, mouth: 'smile', hr: Math.sin(v * 9) * 8 }); girl(W / 2 + 46, y + 20 - Math.abs(Math.sin(v * 12)) * 5, .54, { gx: -1, hr: h * 6 - v * 7, mouth: v > .5 ? 'beam' : 'smile' }); if (v > .8) for (const [a, b] of [[88, -176], [104, -150], [-2, -186]]) { line([[W / 2 + a, y + b], [W / 2 + a + 14 * Math.sign(a), y + b - 8]], T.red, 3.6, { even: 1 }); } } },
  ...Object.fromEntries([['soup', (x, y) => soup(x, y - 10, 1.9, '#c4532c')], ['knife', (x, y) => { plate(x, y - 4, 1.25); knife(x + 8, y - 8, 1.35); }]].map(([key, put]) => [key, { tall: 30, back: room, pull: [0, -78], ms: 1000, grip: (W, y, v) => [W / 2 + 56, y - 78 - 84 * v, 110, 70], draw(W, y, h, v) { const x = W / 2 + 56; girl(W / 2 - 74, y + 20, .5, { gx: 1, gy: .45, mouth: v > .9 ? 'beam' : 'smile', hr: h * 5 }); table(x - 62, y + 22, 124, 60); put(x, y - 52); lid(x, y - 44 - 84 * v, 1.5); } }]))
});
/** choose the tone of the verb and of the noun, and the word grows */
class Pick extends Grow {
  init() { this.v ??= 0; this.q ??= 0; this.box.dataset.word = DATA.pick[this.v][this.q]; super.init(); for (const [id, key] of [['pick-verb', 'v'], ['pick-noun', 'n']]) for (const b of $(id).querySelectorAll('button')) { const i = +b.dataset[key], mine = key === 'v' ? 'v' : 'q'; b.setAttribute('aria-pressed', i === this[mine]); b.onclick = () => { hush(); this[mine] = i; this.anim.t = 0; this.init(); this.size(); this.play(true); }; } }
}
/** which tone is left? Only the older words can be seen until the reader has answered */
class Guess extends Grow {
  init() { this.n ??= 0; this.q = DATA.guess[this.n]; this.right = false; this.box.dataset.word = this.q.word; this.anim.t = 0; super.init(); this.t = 0; this.says = $('guess-says'); this.next = $('guess-next'); this.says.textContent = `On which tone does the verb begin?`; this.next.hidden = true; this.next.textContent = this.n + 1 < DATA.guess.length ? 'Another pair' : 'Begin again'; this.next.onclick = () => { hush(); this.n = (this.n + 1) % DATA.guess.length; this.init(); this.size(); };
    $('guess-choices').replaceChildren(...['low', 'middle', 'high'].map((c, i) => Object.assign(document.createElement('button'), { type: 'button', textContent: c, onclick: (e) => this.choose(i, e.currentTarget) })).reverse()); }
  spot(kind, id, x, y, w, h, label, fn) { return super.spot(kind, id, x, y, w, h, this.right ? label : `${this.w.of.map((o) => `${o.yo}, ${o.en}`).join(' and ')}. On which tone does the joined word begin?`, fn); }
  play(sound) { if (this.right) super.play(sound); }
  choose(i, b) { if (this.right) return; if (i !== this.q.right) { b.disabled = true; this.says.textContent = this.q.right === 2 ? 'No. Look at the verb: is it high?' : 'No. The verb is not high, so look at the first tone of the noun.'; return; } this.right = true; for (const o of b.parentNode.children) o.disabled = true; b.classList.add('yes'); this.says.replaceChildren('Yes, ', yo(this.w.yo), `, “${this.w.en}”. ${this.q.why}`); this.next.hidden = false; this.play(true); }
}
links(); await start({ moments: Moments, grow: Grow, pick: Pick, guess: Guess }, '[data-scene]'); nav(); document.documentElement.classList.add('painted');
window.JOINING = { ready: true, DATA, scenes, demo: demo(scenes, { guess: () => { }, pick: (s) => s.play(false) }) }; if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

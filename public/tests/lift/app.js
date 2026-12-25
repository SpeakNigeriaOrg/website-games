// Lift!  Do the literal thing, and the meaning happens. gbé is "carry, lift", and a family of Yorùbá words are small acts of lifting that became ideas:
// lift the body and you set off, carry it high and you are proud, rest your heart on somebody and you trust them. Whatever is taken hold of and lifted here is
// lifted, the pieces of the word meet in front of the learner, and what the word means happens to the girl.
//   (nothing)      the family (family.js): a toy, then a few requests, then the heaviest thing in the yard
//   ?part=things   four people lift four things, each in a whole recorded sentence with gbé in it (things.js): where gbé is learnt
// Forms, pieces and literal readings: ../wordweb/words.json, each with its source. Nothing waits for a recording: a word without one is written and marked.
import { audio, createShell, el, reducedMotion, sfx } from '../engine/engine.js';
import { Track } from '../artkit/core.js';
import { paintFrame, thing } from '../artkit/puppet.js';
import { joinOf, loadWeb, playCut } from '../wordweb/words.js';
import * as art from './art.js';
import { family } from './family.js';
import { things } from './things.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), PART = Q.get('part') === 'things' ? 'things' : 'family', cv = $('c'), ctx = cv.getContext('2d'), CALM = reducedMotion();
const W = await loadWeb(), wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- the card: pieces, and what they become
let turn = 0; // whatever is being told or acted belongs to one turn; a new touch begins the next
const node = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
/** A line of English with {key} as the word itself. */
export function into(e, line = '') { e.replaceChildren(); for (const p of line.split(/(\{[^}]+\})/).filter(Boolean)) { if (p[0] !== '{') { e.append(p); continue; } const b = node('b', '', W[p.slice(1, -1)].text); b.lang = 'yo'; e.append(b); } }
const card = { shown: '',
  say(hint, small = '') { this.shown = ''; $('bricks').replaceChildren(); $('lit').textContent = ''; $('means').textContent = ''; $('more').textContent = ''; into($('tell'), hint); if (small) $('lit').textContent = small; },
  brick(key, k, join = null) { const w = W[key], b = node('button', 'brick'), f = node('b', `k${k}`); b.type = 'button'; b.dataset.w = f.dataset.w = key; if (join) for (const l of join) f.append(Object.assign(node('i', l.gone ? 'gone' : '', l.t))); else f.textContent = w.text; if (join && w.bound) f.append('-'); b.append(f, node('span', '', w.en)); b.onclick = () => speak(w); return b; },
  /** The pieces, as they come into the hand. Only what is new pops. */
  pieces(keys) { const id = keys.join('+'); if (this.shown === id) return; const had = this.shown.split('+'); this.shown = id; $('lit').textContent = ''; $('means').textContent = ''; $('tell').textContent = ''; $('more').textContent = ''; $('bricks').replaceChildren(...keys.map((k, i) => { const b = this.brick(k, i); if (!had.includes(k)) b.classList.add('new'); return b; })); },
  /** The pieces meet: what the join loses falls out of them, and the word is there. */
  async join(key, mine) {
    const w = W[key], j = joinOf(w.text, w.parts.map((p) => W[p].text), w.cut); this.shown = 'word:' + key; for (const id of ['lit', 'means', 'tell', 'more']) $(id).textContent = '';
    const l = w.parts.map((p, i) => this.brick(p, i, j.parts[i])); $('bricks').replaceChildren(...l); await wait(420); if (mine !== turn) return; if (j.parts.some((p) => p.some((x) => x.gone))) { l.forEach((b) => b.classList.add('going')); sfx.tick(); await wait(560); } if (mine !== turn) return;
    this.word(key); sfx.pop();
  },
  word(key) { const w = W[key], j = joinOf(w.text, w.parts.map((p) => W[p].text), w.cut), h = node('div', 'whole'); this.shown = 'word:' + key; for (const l of j.whole) { const i = node('i', `k${l.k}`, l.t); i.dataset.w = w.parts[l.k]; h.append(i); } h.append(Object.assign(node('span', 'silent', w.url ? '' : '🔇 not recorded yet'), { lang: 'en' })); $('bricks').replaceChildren(h); $('lit').textContent = `“${w.lit}”`; },
  means(key, line) { $('means').textContent = W[key].en; into($('tell'), line); if (key === 'agbara' && !W.agbara.url) this.heard(); },
  /** The one place where the word can be heard today: at the end of lágbára, cut from the sentence about the leopard. */
  heard() { const b = node('button', 'hear'); b.type = 'button'; b.append('🔊 at the end of ', Object.assign(node('b', '', W.lagbara.text), { lang: 'yo' }), ', cut from a sentence'); b.onclick = () => { audio.stop(); G.said.push('cut:lagbara'); playCut(audio); }; $('more').replaceChildren(b); },
};
async function speak(w) { if (!w?.url) return false; G.said.push(w.key); const done = audio.play(w.url).catch(() => {}); await Promise.race([done, wait(w.ms + 400)]); return true; }

// ---------------------------------------------------------------- the place. Units: a child is 440 high
const S = { W: 760, H: 860, y0: 670, k: 1, dpr: 1, bg: null, cam: new Track({ z: 1, shake: 0 }), clock: 0, actors: [], draw() {} };
function size() { const r = cv.getBoundingClientRect(); if (!r.width) return; S.dpr = Math.min(2, devicePixelRatio || 1); S.k = Math.min(r.width / 720, r.height / 860); S.W = r.width / S.k; S.H = r.height / S.k; S.y0 = S.H - 178; cv.width = Math.round(r.width * S.dpr); cv.height = Math.round(r.height * S.dpr); art.setScale(S.k * S.dpr); S.bg = art.backdrop(S.W, S.H, S.y0, S.k * S.dpr); S.placed?.(); }
const K = () => Math.max(.5, Math.min(3, Math.ceil(S.k * S.dpr * 4) / 4));
/** Draws somebody at their place. */
S.person = (a) => { ctx.save(); ctx.translate(a.x, a.y); ctx.scale(a.s, a.s); paintFrame(ctx, a.items(), K()); ctx.restore(); };
S.thing = (name, x, y, s = 1, r = 0, alpha = 1) => { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); if (r) ctx.rotate(r * Math.PI / 180); if (s !== 1) ctx.scale(s, s); typeof name === 'function' ? name(ctx) : art.put(ctx, name); ctx.restore(); };
const props = {}; /** Furniture of the art kit. */ S.prop = (name, x, y) => { ctx.save(); ctx.translate(x, y); paintFrame(ctx, (props[name] ??= thing(name)).items(), K()); ctx.restore(); };
S.words = (t, x, y) => { ctx.save(); ctx.font = '700 27px Andika'; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff8ec'; ctx.strokeText(t, x, y); ctx.fillStyle = '#2e7d3c'; ctx.fillText(t, x, y); ctx.restore(); };
S.at = (e) => { const r = cv.getBoundingClientRect(), z = S.cam.p.z; const x = (e.clientX - r.left) / S.k, y = (e.clientY - r.top) / S.k; return [S.W / 2 + (x - S.W / 2) / z, S.y0 + (y - S.y0) / z]; };
S.toPage = (x, y) => { const r = cv.getBoundingClientRect(), z = S.cam.p.z; return [r.left + (S.W / 2 + (x - S.W / 2) * z) * S.k, r.top + (S.y0 + (y - S.y0) * z) * S.k]; };
let last = 0;
function tick(now) {
  requestAnimationFrame(tick); const d = Math.min(50, now - last || 16); last = now; S.clock += d; const s = CALM ? d * 3 : d; S.cam.step(s); for (const a of S.actors) a.step(s, S.clock); game?.step?.(s);
  const q = S.k * S.dpr, z = S.cam.p.z, sh = S.cam.p.shake && !CALM ? Math.sin(S.clock / 18) * S.cam.p.shake : 0; ctx.setTransform(1, 0, 0, 1, 0, 0); if (S.bg) ctx.drawImage(S.bg, 0, 0, cv.width, cv.height); ctx.setTransform(q * z, 0, 0, q * z, (S.W / 2) * q * (1 - z), S.y0 * q * (1 - z) + sh * q); game?.draw?.();
}

// ---------------------------------------------------------------- the hand that shows, and the hand that lifts
let idle = 0, showing = null; const hand = $('hand');
function rest(ms = 7000) { clearTimeout(idle); showing?.cancel(); showing = null; hand.style.opacity = 0; idle = setTimeout(async () => { const h = game?.hint?.(); if (!h || G.finished) return rest(); if (h.line) card.say(h.line); if (!h.from) return rest(12000); const [x, y] = S.toPage(...h.from), [u, v] = S.toPage(...h.to); hand.style.transform = `translate(${x - 26}px,${y - 4}px)`; hand.style.opacity = 1; showing = hand.animate([{ transform: `translate(${x - 26}px,${y - 4}px) scale(1.15)` }, { transform: `translate(${x - 26}px,${y - 4}px) scale(.95)`, offset: .2 }, { transform: `translate(${u - 26}px,${v - 4}px) scale(.95)`, offset: .85 }, { transform: `translate(${u - 26}px,${v - 4}px) scale(1.15)` }], { duration: 1700, iterations: 2, easing: 'ease-in-out' }); showing.finished.then(() => { hand.style.opacity = 0; rest(9000); }).catch(() => {}); }, ms); }
let held = null;
cv.addEventListener('pointerdown', (e) => { if (!G.started || G.finished || held) return; if (G.ending) { sfx.tap(); return game.end(); } const k = game.hit(...S.at(e)); rest(); if (!k) return; turn++; audio.stop(); game.settle(); const [x, y] = S.at(e); /* where it is now that everything is in its place */ held = { k, x0: x, y0: y, x, y, far: 0, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch {} cv.classList.add('held'); sfx.tap(); game.take(held); e.preventDefault(); });
cv.addEventListener('pointermove', (e) => { if (!held || e.pointerId !== held.id) return; [held.x, held.y] = S.at(e); held.far = Math.max(held.far, Math.hypot(held.x - held.x0, held.y - held.y0)); game.drag(held); });
const let_go = (e) => { if (!held || e.pointerId !== held.id) return; const h = held; held = null; cv.classList.remove('held'); game.drop(h); rest(17000); }; // long enough to read what is said
cv.addEventListener('pointerup', let_go); cv.addEventListener('pointercancel', let_go);

const G = (window.__game = { part: PART, started: false, finished: false, said: [], W, S, turnNow: () => turn, get held() { return held?.k ?? null; }, hit: (x, y) => game.hit(x, y), page: (x, y) => S.toPage(x, y) });
const box = { $, G, S, W, art, audio, card, el, into, node, rest, sfx, speak, wait, begin: () => ++turn, live: (t) => t === turn };
const game = G.game = await (PART === 'things' ? things : family)(box);
size(); new ResizeObserver(size).observe($('stage')); requestAnimationFrame(tick);
if (!new URLSearchParams(location.search).has('bundle')) queueMicrotask(() => { const d = node('div', 'about'); d.append(node('b', '', 'Lift!'), node('p', '', PART === 'things' ? 'Pick something up, and see who carries it.' : 'A girl in her father’s yard. Lift whatever you like, and see what it means in Yorùbá.')); document.querySelector('.start-overlay')?.append(d); });
createShell({ kit: false, onIdle() {}, onStart() { G.started = true; game.start(); rest(2600); } });

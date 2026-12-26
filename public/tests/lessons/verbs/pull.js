// Pull a verb: the English one snaps into another shape, the Yorùbá one springs back. This page's own beat: nothing else on the site sets English beside Yorùbá (plan/lesson-pieces.md).
import { btn, calm, el, yo } from '../../engine/pieces/base.js';
import { boing, chime, pop, say } from '../../engine/pieces/sound.js';
import { PULL } from './data.js';
import { L, news } from './words.js';
export default function pull(host, G) {
  let v = 0, shape = 0, tugged = new Set(); const box = (name) => ({ line: el('div', { class: 'washing', 'aria-live': 'polite' }), b: btn('dough', {}), name }), E = box('English'), Y = box('Yorùbá'), told = el('div', { class: 'told' });
  Y.b.lang = 'yo'; const cloth = (t, lang) => el('span', { class: 'cloth', lang }, t), chips = el('div', { class: 'chips', role: 'group', 'aria-label': 'Choose a verb' }, ...PULL.map(([k, en], i) => btn('chip', { 'data-k': k, onclick: () => { pop(); show(i); } }, en[0])));
  host.append(el('div', { class: 'yards' }, ...[E, Y].map((x) => el('div', { class: 'yard' }, el('span', { class: 'tongue' }, x.name), x.line, x.b))), chips, told);
  const spell = (w) => { E.b.replaceChildren(...[...w].map((c) => el('span', {}, c))); E.b.setAttribute('aria-label', 'Pull: ' + w); };
  function show(i) { v = i; shape = 0; tugged = new Set(); const [k, en] = PULL[v]; host.dataset.new = L[k].yo; spell(en[0]); Y.b.textContent = L[k].yo; Y.b.setAttribute('aria-label', 'Pull: ' + L[k].yo); E.line.replaceChildren(cloth(en[0])); Y.line.replaceChildren(cloth(L[k].yo, 'yo')); told.replaceChildren(news([L[k].yo])); [...chips.children].forEach((b, j) => b.setAttribute('aria-pressed', j === v)); }
  const again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  function english() { const en = PULL[v][1]; shape = (shape + 1) % en.length; spell(en[shape]); again(E.b, 'snap'); boing(); if (![...E.line.children].some((c) => c.textContent === en[shape])) E.line.append(cloth(en[shape])); tugged.add('en'); check(); }
  function yoruba() { again(Y.b, 'spring'); again(Y.line.firstChild, 'swing'); tugged.add('yo'); say(L[PULL[v][0]]); check(); }
  function check() { const [k, en] = PULL[v]; if (tugged.size < 2 || E.line.childElementCount < en.length || G.done.has('pull:' + k)) return; G.done.add('pull').add('pull:' + k); chime(); told.append(el('p', {}, `English needed ${{ 3: 'three', 4: 'four' }[en.length]} different shapes for that. In Yorùbá it is `, yo(L[k].yo), ' every time, so you only have one word to learn.')); }
  for (const [b, f, give] of [[E.b, english, 1], [Y.b, yoruba, .12]]) { let y0 = null, at = 0; b.addEventListener('pointerdown', (e) => { if (e.button) return; y0 = e.clientY; try { b.setPointerCapture(e.pointerId); } catch { /* a made-up touch */ } }); b.addEventListener('pointermove', (e) => { if (y0 === null) return; const k = Math.max(0, Math.min(130, e.clientY - y0)) * give; if (!calm()) b.style.transform = `translateY(${k * .12}px) scale(${1 - k / 700},${1 + k / 120})`; }); b.addEventListener('pointerup', (e) => { if (y0 === null) return; const d = e.clientY - y0; y0 = null; b.style.transform = ''; if (d > 24) { at = performance.now(); f(); } }); b.addEventListener('pointercancel', () => { y0 = null; b.style.transform = ''; }); b.addEventListener('click', () => { if (performance.now() - at > 80) f(); }); }
  show(0); return { english, yoruba, show };
}

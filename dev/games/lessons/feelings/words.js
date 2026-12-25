// Every word of every sentence here can be touched, with the bubble shared by the lessons (../describing/gloss.js). Which word is meant where one spelling is several is in lines.js (sense).
// data-new names the words a box explains: the check reads the page in order and fails if a word comes before that.
import { gloss, meaning, setBefore } from '../describing/gloss.js';
import { btn, el, yo } from '../../engine/pieces/base.js';
import { L } from './lines.js';
import { hush, say } from './sound.js';
setBefore(hush);
export const bare = (t) => t.normalize('NFC').toLowerCase().replace(/[.,!?]/g, '').trim();
/** A form, one button for each word, coloured by what it does: yellow goes first, green is what it does, blue is who it happens to. */
export function words(k, cls = '') { const l = L[k], box = el('span', { class: ('gws ' + cls).trim(), lang: 'yo' }); gloss(box, { text: l.t, sense: l.sense }).forEach((b, i) => { const r = l.r[i]; if (r && r !== '.') b.classList.add(r); }); return box; }
/** How the pieces write Yorùbá: they hand over the text, and the form it belongs to is found again. */
export const byText = (t) => { const k = Object.keys(L).find((x) => L[x].r && L[x].t === t); if (!k) throw new Error('not a form of this lesson: ' + t); return words(k); };
/** "New words: ẹ́, you. …" keys: words, with the form they stand in. */
export function news(k, list) {
  const p = el('p', { class: 'new', 'data-new': list.join(' ') }, el('span', { class: 'new-t' }, list.length > 1 ? 'New words: ' : 'New word: ')), spots = list.map((w, i) => { const e = el('span', {}, '…'); p.append(i ? '; ' : '', yo(w), ', ', e); return e; }); p.append('.');
  list.forEach((w, i) => meaning(w, { sense: L[k].sense }).then((m) => { spots[i].textContent = m.short; })); return p;
}
export const literal = (k) => { const p = el('p', { class: 'lit' }); p.innerHTML = `<small>word by word</small> ${L[k].lit}`; return p; };
/** A sentence with its word-by-word English, its English, and what is new in it. */
export const sentence = (k, { en = L[k].en, fresh = null, hear = false } = {}) => el('div', { class: 'sent' }, el('div', { class: 'sent-r' }, words(k), hear ? btn('hear quiet', { 'aria-label': 'Hear the sentence', onclick: () => say(L[k]) }, 'Hear') : null), literal(k), el('p', { class: 'sent-e' }, `“${en}”`), fresh ? news(k, fresh) : null);

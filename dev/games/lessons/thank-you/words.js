// Every word of every sentence here can be touched, with the bubble shared by the lessons (../describing/gloss.js). What each word means on this page is in words.json (gloss), one meaning
// for one place, so nothing is left to be guessed from the spelling. data-new names the words a box explains: the check script reads the page in order and fails if a word comes before that.
import { bare, gloss, setBefore } from '../describing/gloss.js';
import { media } from '../../engine/media.js';
import { btn, el, yo } from './ui.js';
import { hush, say } from './sound.js';
const KIT = new URL('../../content/', import.meta.url).href; let GL = {};
export const bindWords = (W) => { GL = W.gloss; setBefore(hush); };
const means = (k) => { const m = GL[k]; if (!m) throw new Error('no meaning for ' + k); return m; }, form = (k) => k.split(':')[0];
/** A form or sentence, one button for each word. as: { 'fún': 'fún:give' } where a spelling has its second meaning. lead: a class for the first word. */
export function words(t, { as = {}, cls = '', lead = '' } = {}) {
  const box = el('span', { class: ('gws ' + cls).trim(), lang: 'yo' });
  for (const b of gloss(box, { text: t })) { const f = bare(b.textContent), m = means(as[f] ?? f); if (GL[f] && f === 'ọlọ́run') b.addEventListener('click', () => setTimeout(() => { const h = document.querySelector('.gw-bubble:not([hidden]) b'); if (h?.firstChild.textContent === f) h.firstChild.textContent = 'Ọlọ́run'; }, 0)); /* a name keeps its capital */ b.means = async () => ({ g: m.g, short: m.g, full: null, url: m.audio ? media(KIT + m.audio) : null, mine: true }); }
  if (lead) box.querySelector('.gw').classList.add(lead); return box;
}
/** The thanks, with its first word in the colour of its "you", each word to touch. */
export function thanksWords(w, cls = '') { const box = words(w.yo, { cls: 'thanks ' + cls }), b = box.querySelector('.gw'); b.classList.add(bare(b.textContent) === 'o' ? 't-o' : 't-e'); return box; }
/** "New: fún, for. …" */
export const news = (keys) => el('p', { class: 'new', 'data-new': keys.map(form).join(' ') }, el('span', { class: 'new-t' }, keys.length > 1 ? 'New words: ' : 'New word: '), ...keys.flatMap((k, i) => [i ? '; ' : '', yo(k === 'ọlọ́run' ? 'Ọlọ́run' : form(k)), ', ' + means(k).g]), '.');
/** A recorded sentence: hear it, touch its words, read it in English, and meet what is new in it. */
export const sentence = (w, { keys = [], as = {}, hear = true } = {}) => el('div', { class: 'sent', 'data-new': keys.map(form).join(' ') }, el('div', { class: 'sent-r' }, hear ? btn('hear quiet', { onclick: () => say(w.audio, { cut: w.cuts?.line }) }, 'Hear the sentence') : null, words(w.yo, { as })), el('p', { class: 'sent-e' }, `“${w.gloss.replace(/^./, (c) => c.toUpperCase())}”`), keys.length ? news(keys) : null);

// How this lesson writes Yorùbá. Every sentence is in lines.js; every word of it can be touched (gloss.js) and is coloured by its job: yellow goes first, green is what it does,
// purple only stands beside a thing. data-new names the words a box explains: the check script reads the page in order and fails if a word is used before that.
import { bare, gloss, meaning, setBefore } from './gloss.js';
import { btn, el, yo } from '../../engine/pieces/base.js';
import { hush, say } from './sound.js';
import { L } from './lines.js';
setBefore(hush);

/** The words the page explains, in the order it explains them: [the sentence they come from, the words]. */
export const NEW = { room: ['yàrá', 'mi', 'tóbi'], ebi: ['ebi', 'ń', 'pa', 'mí'], well: ['ara', 'yá', 'dáadáa'], dirty: ['aṣọ', 'náà', 'dọ̀tí'], pretty: ['lẹ́wà'], tidy: ['mọ́', 'gan-an'], hot: ['ó', 'gbóná'], water: ['omi', 'ti'], lying: ['ajá', 'dùbúlẹ̀', 'lábẹ́', 'tábìlì'], asleep: ['sùn'], puppy: ['mo', 'ní', 'kékeré', 'kan'], home: ['èyí', 'ni', 'ilé'], good: ['jẹ́', 'ọmọ'], dad: ['bàbá', 'wà', 'ní'] };
const M = {}, keep = (async () => { for (const [k, ws] of Object.entries(NEW)) { const t = L[k].t.split(' ').map(bare); for (const w of ws) M[k + ' ' + w] = (await meaning(w, { ex: L[k].ex, at: t.indexOf(w), sense: L[k].sense }))?.short; } })();
/** Resolves when every meaning has been read. */ export const known = keep;
/** "New: aṣọ, any cloth. …" */
export const news = (...ks) => el('p', { class: 'new', 'data-new': ks.flatMap((k) => NEW[k]).join(' ') }, el('span', { class: 'new-t' }, 'New: '), ...ks.flatMap((k) => NEW[k].map((w) => el('span', { class: 'new-w' }, yo(w), ' ' + M[k + ' ' + w]))));
/** A sentence, one button for each word. */
export function line(k) { const box = el('span', { class: 'gws', lang: 'yo' }); gloss(box, { ex: L[k].ex, text: L[k].t, sense: L[k].sense }).forEach((b, i) => { const r = L[k].r?.[i]; if (r && r !== '.') b.classList.add('r-' + r); }); return box; }
/** The English word by word: *the verb*, _a word beside a thing_. */
export const lit = (k) => el('p', { class: 'lit' }, el('small', {}, 'word by word'), ' ', ...L[k].lit.split(/(\*[^*]+\*|_[^_]+_)/).filter(Boolean).map((p) => (p[0] === '*' ? el('b', {}, p.slice(1, -1)) : p[0] === '_' ? el('i', {}, p.slice(1, -1)) : p)));
/** Says a sentence, a box moving along its words. */
let turn = 0;
export async function speak(k, words = [], b = null) { const mine = ++turn, off = () => words.forEach((w) => w.classList.remove('now')); b?.classList.add('on'); const ok = await say({ audio: L[k].audio }, { began: () => L[k].time.forEach(([a], i) => setTimeout(() => { if (mine === turn && words[i]) { off(); words[i].classList.add('now'); } }, a * 1000)) }); b?.classList.remove('on'); if (mine === turn) off(); return ok; }
/** A sentence with its sound, its words, the English word by word, the English, and what is new in it. */
export function sentence(k, { isNew = false, hear = true, note = null, play = false } = {}) {
  const s = line(k), ws = [...s.querySelectorAll('.gw')], b = hear ? btn('hear', { 'aria-label': 'Hear the sentence', onclick: () => speak(k, ws, b) }) : null;
  const e = el('div', { class: 'sent', 'data-key': k }, b, el('div', {}, s, lit(k), el('p', { class: 'en' }, L[k].en), note, isNew ? news(k) : null)); if (play) speak(k, ws, b); return e;
}

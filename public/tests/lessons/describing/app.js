// "Don't look for 'is'": the idea on the first screen with three cards to turn, then short text between the site's own pieces (which one stands where: beats.js). Each part is made
// when it is about to be seen. Nothing is timed and nothing locks.
import { el } from '../../engine/pieces/base.js';
import { portrait } from '../../engine/pieces/people.js';
import { L, W } from './lines.js';
import { NEW, known, line, lit, news, speak } from './words.js';
import { hunger, room } from './art.js';
import { said } from './sound.js';
import { meaning, missing, spoken } from './gloss.js';
const $ = (s) => document.querySelector(s), G = window.__lesson = { L, W, NEW, made: [], done: new Set(), said, meaning, missing, spoken };

// ---- the idea, three times
{ const F = [['room', () => room(true), ['My room ', 'is', ' big.']], ['ebi', hunger, ['I ', 'am', ' hungry.']], ['well', () => portrait('friend', 'joy'), ['I ', 'am', ' feeling well.']]], met = new Set();
  for (const [k, art, [a, b, c]] of F) { const card = el('div', { class: 'flip', 'data-k': k }), open = async () => { await known; if (card.matches('.open')) return; card.classList.add('open'); const s = line(k), ws = [...s.querySelectorAll('.gw')], hear = el('button', { type: 'button', class: 'pic', 'aria-label': 'Hear the sentence', onclick: () => speak(k, ws, hear) }, art()); card.replaceChildren(hear, el('div', { class: 'txt' }, s, lit(k), news(k))); met.add(k); speak(k, ws, hear); if (met.size === 3) { $('#after').textContent = 'None of the three has a separate word for “is” or “am”. A hyphen joins English words that stand for one Yorùbá word, and “is-killing” is the little ń together with pa. In the first one, being big is what the room does. In the second, the hunger is doing something to me, and I only come in at the end.'; G.done.add('idea'); } };
    card.append(el('button', { type: 'button', class: 'front', onclick: open }, el('span', { class: 'pic' }, art()), el('span', { class: 'top' }, a, el('i', {}, b), c))); $('#flips').append(card); } }

const see = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { see.unobserve(e.target); make(e.target); } }, { rootMargin: '700px 0px' });
const make = async (host) => { const k = host.dataset.beat; if (host.dataset.made) return; host.dataset.made = 1; await known; await document.fonts.ready; G[k] = (await import('./beats.js'))[k](host, G); G.made.push(k); };
G.make = (k) => make($(`[data-beat=${k}]`));
for (const e of document.querySelectorAll('[data-beat]')) see.observe(e);
addEventListener('scroll', () => { const h = document.documentElement; $('#done i').style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, h.scrollHeight - innerHeight))})`; }, { passive: true });

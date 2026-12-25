// "Hunger goes first." An answer, then short text between the site's own pieces (engine/pieces/; which one stands where: beats.js). Each part is made when it is about to be seen.
// Nothing is timed. The lamp was this page's own and is now a piece like the others.
import { hunger, kid } from './art.js';
import { L } from './lines.js';
import { ready, said, say } from './sound.js';
import { missing } from '../describing/gloss.js';
import { literal, news, words } from './words.js';
const $ = (s) => document.querySelector(s);
export const G = window.__lesson = { L, made: [], done: new Set(), said, missing };

$('#heroPic').innerHTML = kid({ mood: 'sad' }) + hunger(); $('#hero').replaceChildren(words('ebi_mi')); $('#heroLit').replaceWith(literal('ebi_mi')); $('#heroNew').replaceWith(news('ebi_mi', L.ebi_low.t.split(' ')));
const h = $('#hear'); h.onclick = async () => { h.classList.add('on'); await ready; await say(L.ebi_mi); h.classList.remove('on'); G.done.add('hear'); };

const make = async (host) => { const k = host.dataset.beat; if (host.dataset.made) return; host.dataset.made = 1; await ready; G[k] = (await import('./beats.js'))[k](host, G); G.made.push(k); };
G.make = (k) => make($(`[data-beat=${k}]`));
const see = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { see.unobserve(e.target); make(e.target); } }, { rootMargin: '700px 0px' });
await document.fonts.ready; for (const e of document.querySelectorAll('[data-beat]')) see.observe(e);

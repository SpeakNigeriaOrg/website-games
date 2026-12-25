// "Yorùbá verbs never change. So how do you say when?" A little to read, something to touch, something to try, seven times. Which piece stands where: beats.js.
// Nothing is timed and nothing is locked. Recordings only: a form with no usable recording is marked and stays silent.
import { L, hear, load, meaning, missing, words } from './words.js';
import { said } from '../../engine/pieces/sound.js';
const $ = (s) => document.querySelector(s); await load(); await document.fonts.ready;
const G = window.__lesson = { L, said, meaning, missing, made: [], done: new Set() };
$('#hero-word').replaceChildren(words(L.eat.yo)); $('#hero-hear').replaceWith(hear(L.eat));
const make = async (host) => { const k = host.dataset.beat; if (host.dataset.made) return; host.dataset.made = 1; G[k] = await (k === 'pull' ? (await import('./pull.js')).default : (await import('./beats.js'))[k])(host, G); G.made.push(k); };
G.make = (k) => make($(`[data-beat=${k}]`)); const see = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { see.unobserve(e.target); make(e.target); } }, { rootMargin: '700px 0px' });
await G.make('pull'); for (const e of document.querySelectorAll('[data-beat]')) see.observe(e);

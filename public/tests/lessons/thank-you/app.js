// The lesson: an answer, then short text between the site's own pieces (engine/pieces/; which one stands where: beats.js). Each part is made when it is about to be seen.
// Nothing here is timed. One beat, the marks, is this page's own: nothing else on the site does it (plan/lesson-pieces.md).
import { $, bump } from './ui.js';
import { say, wait } from './sound.js';
import * as E from './ese.js';
import { bindWords, words } from './words.js';
import { person, scene, carry, thing, plateFrame } from './stage.js';
const { words: W, tunes: T } = await (await fetch(new URL('words.json', import.meta.url))).json();
export const G = window.__lesson = { W, T, made: [], done: new Set(), said: (await import('./sound.js')).said };

let hero = null; bindWords(W); E.bind(W); G.ese = E; for (const [id, w] of [['#heroO', W.ose], ['#heroE', W.ese]]) $(id).replaceChildren(words(w.yo)); $('#heroEse').replaceWith(E.eseSound(() => hero?.nod(1)));

// ---- the answer. Its button works before anything else on the page is ready
const h = $('#hear'), s = $('#slow');
const light = async (b, f) => { b.classList.add('on'); await f(); b.classList.remove('on'); };
h.onclick = () => light(h, async () => { hero?.nod(1); await say(W.ose.audio, { began: (ms) => hero?.say(ms) }); G.done.add('hear'); });
s.onclick = () => light(s, async () => { for (const x of W.ose.syl) { hero?.say(x.ms); if (!await say(x.audio)) return; await wait(180); } G.done.add('slow'); });

const PARTS = { marks: './marks.js', end: './end.js' };
await document.fonts.ready;
requestAnimationFrame(() => { const pic = $('#heroPic'), k = pic.clientHeight / pic.clientWidth, w = Math.max(330, 520 / k), st = scene(pic, { view: [-w / 2, 40 - w * k, w, w * k], place: 'compound', title: 'Your friend, holding out a plate of oranges' }); hero = st.add(person('friend')); carry(st, hero, st.add(thing(plateFrame('osan_orange'), { s: 1.1 }))); bump(pic); });
const see = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { see.unobserve(e.target); make(e.target); } }, { rootMargin: '700px 0px' });
const make = async (host) => { const k = host.dataset.beat; if (host.dataset.made) return; host.dataset.made = 1; G[k] = await (PARTS[k] ? (await import(PARTS[k])).default : (await import('./beats.js'))[k])(host, G); G.made.push(k); };
G.make = (k) => make($(`[data-beat=${k}]`));
for (const e of document.querySelectorAll('[data-beat]')) see.observe(e);
(window.requestIdleCallback ?? ((f) => setTimeout(f, 3000)))(() => E.ask());

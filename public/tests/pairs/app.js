// Two verbs, a few things, and a film for every pair. For a slide in class: the teacher or a student chooses.   ?s=clothes|animals  &m=show|make|say
//   Show     choose a verb and a thing: the sentence appears and its film plays. Nothing to know and nothing to get wrong.
//   Make it  the sentence is there first (and is heard, when it is recorded). The class finds the verb and the thing, on pictures without words. A wrong pair plays its own film and sentence, and the question stays.
//   Say it   only the film. The class says the sentence, and then it is shown.
import { media } from '../engine/media.js';
import { SETS } from './sets.js';
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), at = (f) => media(new URL('../' + f, import.meta.url).href), el = (t, o = {}, ...kids) => { const e = Object.assign(document.createElement(t), o); e.append(...kids); return e; };
const MODES = { show: 'Show', make: 'Make it', say: 'Say it' };
const kit = fetch(new URL('../content/content.json', import.meta.url)).then((r) => r.json()).then((c) => new Map(c.words.map((w) => [w.id, w.audio])));
let S, set, mode, verb, noun, ask, films, said = false, last = '', voice = null, turn = 0;

const hush = () => { voice?.pause(); voice = null; }, play = (f) => { hush(); if (!f) return; voice = new Audio(at(f)); voice.play().catch(() => {}); };
const word = async (w) => { const mine = ++turn, a = (await kit).get(w.id); if (a && mine === turn) play('content/' + a); }, sentence = (p) => { const f = set.voice(...p); if (f) { turn++; play(f); } return !!f; };
const nameOf = ([v, n]) => v.key + '-' + n.key, pairs = () => set.verbs.flatMap((v) => set.nouns.map((n) => [v, n]));
const words = (box, p, open = () => true) => { box.replaceChildren(...(set.line(p[0] ?? set.verbs[0], p[1] ?? set.nouns[0]).flatMap(([a, b], i) => { const what = typeof a === 'string' ? null : set.verbs.includes(a) ? 'v' : 'n', there = !what || (p[what === 'v' ? 0 : 1] && open(what)); return [i ? ' ' : '', what ? el('span', { className: `${what}${there ? '' : ' gap'}`, textContent: there ? b : '' }) : a]; })), '.'); };
const show = (p) => { $('first').hidden = true; for (const [k, f] of films) { f.classList.toggle('on', k === nameOf(p)); if (k !== nameOf(p)) f.pause(); } const f = films.get(nameOf(p)); f.currentTime = 0; f.play().catch(() => {}); };
const press = () => { for (const b of $('tiles').querySelectorAll('button')) b.setAttribute('aria-pressed', b.w === verb || b.w === noun); };
const go = (t, f) => { $('go').hidden = !t; $('go').textContent = t || ''; $('go').onclick = f; };
const next = () => { let p; do p = pairs()[Math.floor(Math.random() * pairs().length)]; while (nameOf(p) === last); last = nameOf(p); return p; };

function choose(w) {
  if (mode === 'make' && said) return; const isVerb = set.verbs.includes(w); if (isVerb) verb = w; else noun = w; press(); $('note').textContent = '';
  if (mode === 'show') { words($('line'), [verb, noun]); if (!(verb && noun)) { word(w); return; } $('en').textContent = set.en(verb, noun); show([verb, noun]); if (!sentence([verb, noun])) word(w); return; }
  if (!(verb && noun)) return; const p = [verb, noun]; show(p);
  if (nameOf(p) === nameOf(ask)) { said = true; $('en').textContent = set.en(...p); $('note').textContent = 'Yes.'; sentence(p); go('Next', make); }
  else { const b = el('b', { lang: 'yo' }); words(b, p); $('note').replaceChildren('That is: ', b, ' Look at the sentence again.'); sentence(p); verb = noun = null; setTimeout(press, 900); }
}
function make() { said = false; verb = noun = null; ask = next(); press(); words($('line'), ask); $('en').textContent = ''; $('note').textContent = 'Find the two pictures that make this sentence.'; $('first').hidden = false; $('first').textContent = ''; for (const f of films.values()) { f.pause(); f.classList.remove('on'); } go(set.voice(...ask) && 'Hear it again', () => sentence(ask)); sentence(ask); }
function say() { said = false; hush(); ask = next(); show(ask); words($('line'), ask, () => false); $('en').textContent = ''; $('note').textContent = set.ask + ' Say it in Yorùbá.'; go('Show the sentence', () => { said = true; words($('line'), ask); $('en').textContent = set.en(...ask); $('note').textContent = ''; sentence(ask); go('Next', say); }); }

function start(s, m) {
  if (s !== S) { S = s; set = SETS[s]; last = ''; $('screen').querySelectorAll('video').forEach((f) => f.remove()); films = new Map(pairs().map((p) => { const f = el('video', { src: at(set.film(...p) + '.mp4'), poster: at(`${set.film(...p)}.${set.still}`), muted: true, playsInline: true, preload: 'auto' }); f.onclick = () => { f.currentTime = 0; f.play(); if (mode !== 'say' || said) sentence([verb, noun].every(Boolean) ? [verb, noun] : ask); }; $('screen').append(f); return [nameOf(p), f]; }));
    const row = (c, list) => el('div', { className: 'row ' + c }, ...list.map((w) => { const b = el('button', { type: 'button' }, el('img', { src: at(w.pic), alt: '' }), el('b', { lang: 'yo', textContent: w.yo })); b.w = w; b.setAttribute('aria-label', w.yo); b.onclick = () => choose(w); return b; })), rows = [row('verbs', set.verbs), row('nouns', set.nouns)]; $('tiles').replaceChildren(...(set.nounsFirst ? rows.reverse() : rows)); }
  mode = m; verb = noun = ask = null; said = false; hush(); turn++; press(); document.title = set.name; history.replaceState(null, '', `?s=${S}&m=${mode}`);
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.k === S || b.dataset.k === mode); $('tiles').hidden = mode === 'say'; $('tiles').classList.toggle('bare', mode === 'make'); $('tiles').querySelectorAll('button').forEach((b) => b.setAttribute('aria-label', mode === 'make' ? b.w.en : b.w.yo));
  if (mode === 'make') return make(); if (mode === 'say') return say(); go(''); for (const f of films.values()) { f.pause(); f.classList.remove('on'); } $('first').hidden = false; $('first').textContent = set.first; words($('line'), []); $('en').textContent = ''; $('note').textContent = '';
}
for (const [box, all, f] of [['sets', Object.entries(SETS).map(([k, s]) => [k, s.name]), (k) => start(k, mode)], ['modes', Object.entries(MODES), (k) => start(S, k)]]) $(box).append(...all.map(([k, t]) => { const b = el('button', { type: 'button', textContent: t }); b.dataset.k = k; b.onclick = () => f(k); return b; }));
start(SETS[Q.get('s')] ? Q.get('s') : 'clothes', MODES[Q.get('m')] ? Q.get('m') : 'show');
window.__pairs = { get state() { return { S, mode, verb: verb?.key, noun: noun?.key, ask: ask && nameOf(ask), said, on: [...films].find(([, f]) => f.classList.contains('on'))?.[0], line: $('line').textContent, en: $('en').textContent, note: $('note').textContent, voice: voice?.src ?? null }; } };

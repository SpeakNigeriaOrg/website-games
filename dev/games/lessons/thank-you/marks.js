// A message typed plainly, and the marks to put back. Each message hides two words; the chosen word is written out, and the learner marks the plain letters to match it.
import { btn, bump, el, text, yo } from './ui.js';
import { eseSound, sayEse } from './ese.js';
import { pop, say } from './sound.js';
import { media } from '../../engine/media.js';
import { portrait } from './stage.js';
const DOT = '\u0323', UP = '\u0301', DOWN = '\u0300', pic = (f) => media(new URL('../../content/' + f, import.meta.url).href), glyphs = (s) => s.replace(' ', '').normalize('NFC').match(/\P{M}\p{M}*/gu);
export default function marks(host, G) {
  const { W } = G, plain = (w) => w.yo.normalize('NFD').replace(/[\u0300-\u036f ]/g, '');
  const SETS = [[[W.ose, 'thank you, to a friend', () => portrait('friend')], [W.soap, 'soap', () => el('img', { src: pic(W.soap.img), alt: '' })]], [[W.ese, 'thank you, to an elder or a group', () => portrait('gran')], [W.foot, 'foot, leg', () => portrait('girl', 'feet')]]].map((g) => ({ typed: plain(g[0][0]), goals: g.map(([w, en, face]) => ({ w, en, face })) }));
  let k = 0, aim = 0, L = []; const found = new Set();
  const msgs = el('div', { class: 'msgs', role: 'group', 'aria-label': 'Messages' }, ...SETS.map((s, i) => btn('msg', { onclick: () => { pop(); open(i, 0); } }, s.typed))), goals = el('div', { class: 'goals' }), lets = el('div', { class: 'lets' }), ask = el('p', { class: 'ask-m' }), note = el('p', { class: 'why', 'aria-live': 'polite' }), out = el('div', { class: 'row' });
  const goal = () => SETS[k].goals[aim], form = (l) => (l.c + (l.dot ? DOT : '') + l.tone).normalize('NFC');
  function draw(why = '') {
    const want = glyphs(goal().w.yo), ok = L.map((l, i) => form(l) === want[i]), all = ok.every(Boolean);
    [...lets.children].forEach((e, i) => { const l = L[i], b = e.querySelector('b'); b.textContent = form(l); b.classList.toggle('ok', ok[i]); for (const m of e.querySelectorAll('.mk')) m.setAttribute('aria-pressed', m.dataset.m === 'dot' ? l.dot : l.tone === m.dataset.m); });
    [...goals.children].forEach((b, i) => { b.setAttribute('aria-pressed', i === aim); b.classList.toggle('done', found.has(SETS[k].goals[i].w.yo)); });
    if (!all) { text(note, why); out.replaceChildren(btn('plain', { onclick: () => { L.forEach((l, i) => { const d = want[i].normalize('NFD'); l.dot = d.includes(DOT); l.tone = d.includes(UP) ? UP : d.includes(DOWN) ? DOWN : ''; }); pop(); draw(); } }, 'Show me')); return; }
    const { w, en } = goal(), fresh = !found.has(w.yo); found.add(w.yo); goals.children[aim].classList.add('done'); text(note, `{${w.yo}}, ${en}.`); out.replaceChildren(w === W.ese || w.yo === W.ese.yo ? eseSound() : btn('hear', { onclick: () => say(w.audio) }, 'Hear it')); if (w.yo === W.ese.yo) sayEse(); else say(w.audio); if (fresh) bump(lets);
    if (found.size === 4) { G.done.add('marks'); note.append(' So those two plain messages were hiding four different words.'); return; }
    const other = SETS[k].goals[1 - aim]; out.append(found.has(other.w.yo) ? btn('go', { onclick: () => { pop(); open(1 - k, 0); } }, 'The other message') : btn('go', { onclick: () => { pop(); open(k, 1 - aim); } }, 'Now the other word'));
  }
  const DOTS = { s: ['Without the dot it is s, as in “sun”.', 'With the dot, {ṣ} is said “sh”.'], e: ['Without the dot it is {e}.', 'With the dot it is {ẹ}, which is another vowel. Your mouth is more open than for {e}.'], o: ['Without the dot it is {o}.', 'With the dot it is {ọ}, which is another vowel. Your mouth is more open than for {o}.'] }, TONES = { '': 'With no line on top, your voice stays in the middle.', [UP]: 'This line means that your voice is high.', [DOWN]: 'This line means that your voice is low.' };
  /** Said after every touch, so that nobody has to work it out from the colour. */
  const fits = (l) => (form(l) === glyphs(goal().w.yo)[L.indexOf(l)] ? ' That is right for this word.' : ` That isn’t quite it yet. Look again at that letter in {${goal().w.yo}}.`);
  function open(m, a) {
    k = m; aim = a; [...msgs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k)); L = [...SETS[k].typed].map((c) => ({ c, dot: false, tone: '' }));
    goals.replaceChildren(...SETS[k].goals.map((g, i) => btn('goal', { 'data-new': g.w.yo, onclick: () => { pop(); open(k, i); } }, g.face(), el('span', {}, yo(g.w.yo), g.en)))); text(ask, `Put the marks back to spell {${goal().w.yo}}. A letter turns green when it is right.`);
    lets.replaceChildren(...L.map((l) => { const tone = (m2, name) => btn('mk', { 'data-m': m2, 'aria-label': `${name} mark on ${l.c}`, onclick: () => { pop(); l.tone = l.tone === m2 ? '' : m2; draw(TONES[l.tone] + fits(l)); } }, el('i', { class: 'sl' + (m2 === UP ? '' : ' dn') }), el('small', {}, name)); return el('div', { class: 'let' }, el('div', { class: 'tones' }, ...(l.c === 's' ? [] : [tone(DOWN, 'low'), tone(UP, 'high')])), el('b', { lang: 'yo' }), btn('mk', { 'data-m': 'dot', 'aria-label': `Dot under ${l.c}`, onclick: () => { pop(); l.dot = !l.dot; draw(DOTS[l.c][+l.dot] + fits(l)); } }, el('i', { class: 'dt' }), el('small', {}, 'dot'))); })); draw();
  }
  host.append(el('div', { class: 'panel' }, msgs, el('p', { class: 'ask-m' }, 'This message could be either of two words. Choose the one you want to write.'), goals, ask, lets, note, out)); open(0, 0); return { SETS, found, open, get L() { return L; } };
}

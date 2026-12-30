// Is the parrot right? Something can be seen; the teacher says a sentence, and the parrot repeats it. Every child answers bẹ́ẹ̀ ni or rárá. If it was true the parrot dances, and if not it hangs its head and the right sentence is said.
import { el, button, pic, bounce, move, confetti, sentence, yo, moves } from '../ui.js';
import { people, art as painted } from '../people.js';
import { W } from '../words.js';
import { place } from '../places.js';
import { fresh, reveal, onward, enter, count, seen, said, saidEn } from './scene.js';
import { flies } from './say.js';
const line = (a) => [...(Array.isArray(a) ? said(a) : [{ w: a }, 'ni']), '.'], lineEn = (a, d) => Array.isArray(a) ? saidEn(a) : `It is ${d.en?.[a] ?? W[a].en.split(',')[0]}.`, same = (c) => String(c.see) === String(c.says);
const ANSWERS = [['y', ['Bẹ́ẹ̀', 'ni!'], 'yes'], ['n', ['Rárá!'], 'no']];
export const kinds = {
  // calls: [{ see, says }]: each is a word ('tv': Tẹlifíṣọ̀n ni) or somebody and what they do (['iya', 'jo']: Ìyá ń jó)
  parrot: { keeps: true, start: () => ({ q: 0, r: 0, ...fresh }), enter, build(box, d, x) { let mine = null, at = '', q = null, done = null, P = null; const head = el('h1'), scene = el('div', { className: 'scene' }), bird = el('img', { className: 'polly', src: painted('parrot'), alt: '', draggable: false }), talk = el('div', { className: 'squawk' }), foot = el('p', { className: 'foot2' });
      const B = ANSWERS.map(([w, y, en]) => { const b = button('', () => { if (x.lead || x.s.done) return; mine = w; x.sound.tap(); bounce(b); x.wish({ r: x.s.r, w }); x.draw(); }, 'yesno ' + (w === 'y' ? 'aye' : 'nay')); b.append(yo(y, 'b', 'yo'), el('small', { textContent: en })); return b; });
      box.append(head, el('div', { className: 'perched' }, scene, talk, bird), el('div', { className: 'yesnos' }, B), foot);
      const show = (a) => { P?.stop(); P = null; scene.replaceChildren(); if (!Array.isArray(a)) scene.append(pic(a)); else if (W[a[0]].cast) { P = people(scene, W[a[0]].cast); P.all(W[a[1]].act); } else { const g = pic(a[0]); scene.append(g); moves(g, W[a[1]].fly && flies.includes(a[0]) ? 'fly' : W[a[1]].act); } scene.insertAdjacentHTML('afterbegin', place(d.bg ?? 'yard')); };
      return { update(s) { const c = d.calls[s.q], right = same(c) ? 'y' : 'n'; if (at !== s.q + '/' + s.r) { at = s.q + '/' + s.r; mine = null; } if (q !== s.q) { q = s.q; show(c.see); }
        head.textContent = s.done ? (right === 'y' ? 'The parrot is right!' : 'Oh no, parrot!') : x.lead ? 'Is the parrot right?' : d.title ?? 'Listen! Is the parrot right?'; talk.replaceChildren(s.done ? sentence(line(c.says), 'b') : el('b', { textContent: '…' })); talk.classList.toggle('untrue', s.done && right === 'n'); bird.classList.toggle('ashamed', s.done && right === 'n');
        B.forEach((b, i) => { const w = ANSWERS[i][0]; b.disabled = x.lead || s.done; b.setAttribute('aria-pressed', !s.done && mine === w); b.classList.toggle('right', s.done && w === right); b.classList.toggle('wrong', s.done && w !== right); b.querySelector('.count')?.remove(); if (s.done && s.tally[w]) b.append(el('span', { className: 'count', textContent: s.tally[w] })); });
        if (s.done) foot.replaceChildren(sentence(line(c.see), 'b'), ' ', el('small', { textContent: lineEn(c.see, d) })); else foot.textContent = x.lead ? `${s.got} answered` : mine ? 'You can still change it.' : 'Yes or no?';
        if (s.done && done === false) { x.sound[mine && mine !== right ? 'oops' : 'right'](); if (right === 'y') move(bird, [{ transform: 'none' }, { transform: 'translateY(-22%) rotate(-12deg)' }, { transform: 'none' }, { transform: 'translateY(-22%) rotate(12deg)' }, { transform: 'none' }], { duration: 1000 }); if (s.q + 1 === d.calls.length) { confetti(box); x.sound.win(); } } done = s.done; }, stop() { P?.stop(); } }; },
    wish(s, from, a, d, x) { if (s.done || a.r !== s.r || !['y', 'n'].includes(a.w)) return false; x.answers.set(from, a.w); s.got = x.answers.size; },
    strip(s, d, x) { const c = d.calls[s.q], n = d.calls.length, ok = same(c), w = ok ? 'y' : 'n'; return s.done ? { say: line(c.see), en: lineEn(c.see, d), tell: 'Everybody says what is really there.', seen: seen(x, w), next: s.q + 1 < n ? [`Next one (${s.q + 2} of ${n})`, () => onward(x)] : null } : { say: line(c.says), en: `${lineEn(c.says, d)} ${ok ? '(true)' : '(not true)'}`, tell: `Say it in a parrot’s voice, two or three times. ${count(x)}`, seen: seen(x, w), next: ['Show the answer', () => reveal(x, w)] }; } },
};

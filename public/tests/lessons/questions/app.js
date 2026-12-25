import { load, node, yo, line, board, say, spoken, mute, G } from './kit.js';
import { actor } from './scenes.js';
import { stage } from '../../artkit/puppet.js';
import * as one from './beats1.js';
import * as two from './beats2.js';
const beads = document.getElementById('beads'); for (let i = 0; i < 9; i++) beads.append(node('i'));
document.documentElement.classList.add('js');
await Promise.all([load(), document.fonts.load('700 46px Andika', 'ẹọṣ').catch(() => {})]);
{ const s = stage(document.getElementById('asker'), { view: [-130, -470, 260, 490] }), g = s.add(actor('rows', { face: 'unsure' })); g.wave(2); s.el.parentNode.onclick = () => g.wave(2).hop(1); }
for (const host of document.querySelectorAll('[data-beat]')) ({ ...one, ...two })[host.dataset.beat](host);
// The first thing on the page that speaks is a real question with its answer; and in the closing table, whatever has a recording can be heard.
document.getElementById('first').append(board(line('6fa48926'), { mark: [0] }));
document.querySelector('[data-beat=se]').append(node('p.lead2', {}, 'It can follow a greeting too:'), board(line('5c310a40'), { mark: [1] }));
for (const t of document.querySelectorAll('[data-line]')) t.append(board(line(t.dataset.line)));
for (const t of document.querySelectorAll('[data-word]')) { const w = spoken(t.dataset.word); t.querySelector('.mute')?.remove(); if (w) { const b = node('button.small.hearword', { onclick: () => say(w), 'aria-label': 'Hear: ' + w.text }, yo(w.text, 'span')); t.replaceChildren(b, t.textContent.trim().slice(w.text.length)); /* èwo is the recording; the ni after it is only written */ } else t.append(' ', mute()); }
G.ready = true;

// The lesson: an answer, then short text between things to touch. beats1.js has what is this page's own, beats2.js what is made of the site's pieces.
import { load, node, line, board, say, spoken, mute, first, G } from './kit.js';
import { actor } from './scenes.js';
import { stage } from '../../artkit/puppet.js';
import * as one from './beats1.js';
import * as two from './beats2.js';
const beads = document.getElementById('beads'); for (let i = 0; i < 6; i++) beads.append(node('i'));
document.documentElement.classList.add('js');
await Promise.all([load(), document.fonts.load('700 46px Andika', 'ẹọṣ').catch(() => {})]);
{ const s = stage(document.getElementById('asker'), { view: [-130, -470, 260, 490] }), g = s.add(actor('rows', { face: 'unsure' })); g.wave(2); s.el.parentNode.onclick = () => g.wave(2).hop(1); document.getElementById('first').append(board(line('6fa48926'), { mark: [0], actor: g })); }
for (const host of document.querySelectorAll('[data-beat]')) ({ ...one, ...two })[host.dataset.beat](host);
// A small word in the closing list can be heard as soon as the kit has a recording of it.
for (const t of document.querySelectorAll('[data-word]')) { const w = spoken(t.dataset.word); if (w) { t.querySelector('.mute')?.remove(); t.replaceChildren(node('button.small.hearword', { onclick: () => say(w), 'aria-label': 'Hear: ' + w.text }, first(w.text, 'span')), t.textContent.trim().slice(w.text.length)); } }
G.ready = true;

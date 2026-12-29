// The Yard opened for one word, or for a few in order: ?make=abilak  or  ?make=pana,panapana   (keys of MADE in words.js)
// Only the pieces of those words are in the row, and what they are to be put on is already standing in the yard. Nothing else comes, nobody asks for anything,
// and nothing is kept: the yard somebody has filled for themselves is not touched. When the words are made there is a way on to the whole yard.
import { MADE, lex } from './words.js';
// the word: [the card to take, what to put it on, what that is called among the things of the yard]
const HOW = { pana: ['pa', 'ina', 'fire'], dana: ['da', 'ina', 'fire'], peja: ['pa', 'eja', 'fish'], ileiwe: ['iwe', 'ile', 'home'], ileidana: ['dana', 'ile', 'home'], omoehoro: ['omo', 'ehoro', 'rabbit'], omoaja: ['omo', 'aja', 'dog'], abilak: ['abila', 'ketekete', 'donkey'], panapana: ['pana', 'oko', 'truck'], korin: ['ko', 'orin', 'speaker'] };
export const goalsOf = (s) => (s ?? '').split(',').filter((k) => HOW[k]);
/** the cards to begin with: every piece that is not itself one of the words to make */
export const piecesOf = (goals) => [...new Set(goals.flatMap((g) => MADE[g].filter((k) => k !== 'ifix' && !goals.includes(k))))];
/** put(key): stands the thing in the yard. some(kind): the one that is there already. pt: where it is. owns(key): there is a card for it */
export function task(goals, { put, some, pt, owns }) {
  const made = new Set(), now = () => goals.find((g) => !made.has(g)), box = document.createElement('section'); box.id = 'task'; box.lang = 'en'; box.setAttribute('aria-label', 'What to make'); document.body.append(box);
  const yo = (k) => `<b lang="yo">${lex[k].text}</b>`, piece = (k) => `<span>${yo(k)}<small>${lex[k].en}</small></span>`;
  const draw = () => { const g = now(); box.innerHTML = `<ol>${goals.map((k) => `<li class="${made.has(k) ? 'made' : k === g ? 'next' : 'later'}">${MADE[k].map(piece).join('<i>+</i>')}<i>=</i>${made.has(k) ? piece(k) : '<span class="q">?</span>'}</li>`).join('')}</ol><p role="status">${g ? `Drag ${yo(HOW[g][0])} onto the ${lex[HOW[g][1]].en}.` : 'You made it.'}</p><a href="./">Open the whole yard</a>`; box.classList.toggle('done', !g); };
  const ready = () => { const g = now(); if (g && !some(HOW[g][2])) put(HOW[g][1]); }; draw(); ready();
  return { made, now, ready, done(k) { if (!goals.includes(k) || made.has(k)) return; made.add(k); setTimeout(() => { draw(); setTimeout(ready, 1600); }, 1500); },
    /** for the hand that shows what to do */ hint() { const g = now(); if (!g) return null; const [card, thing, kind] = HOW[g], t = some(kind); return t && owns(card) ? { id: 'task-' + g, key: card, to: pt(t) } : null; } };
}

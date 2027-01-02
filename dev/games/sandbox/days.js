// Who Is Calling? Six days in the yard: ?day=1 to ?day=6. People call over the wall for something, in one word. You bring it in or join it from two words, and it stays where you put it.
// A wrong word is a real word too: if they want the fire out (paná) and you make dáná, there is a pot on the fire, and they call again.
// The first time a word is called its picture is there. After that there is only the voice, until the picture comes to help. A star is for a word that was understood before that.
// What is made on a day is also there in the whole yard afterwards. Everything in the yard works as it always does: app.js tells this file what was made (made) and what was brought in (brought).
import { MADE, lex } from './words.js';
import { media } from '../engine/media.js';
// who: a face of slides/art. show: the picture is there from the start. fires: that many fires break out, and all of them have to go out
export const DAYS = [
  { name: 'Fire', pieces: ['ina', 'isu', 'pa', 'da'], calls: [['grandma', 'ina', 'show'], ['mum', 'pana', 'show'], ['friend', 'isu', 'show'], ['grandpa', 'dana', 'show'], ['miss', 'ina'], ['mum', 'pana'], ['dad', 'dana']] },
  { name: 'The fire engine', pieces: ['oko', 'ina', 'pa', 'omi'], calls: [['dad', 'oko', 'show'], ['grandma', 'ina'], ['miss', 'pana'], ['uncle', 'panapana', 'show'], ['friend', 'oko'], ['mum', 'panapana'], ['grandpa', 'pana', '', 4]] },
  { name: 'The pond', pieces: ['eja', 'pa', 'mu', 'ijapa', 'omi'], calls: [['uncle', 'eja', 'show'], ['dad', 'peja', 'show'], ['friend', 'muomi', 'show'], ['miss', 'ijapa', 'show'], ['grandma', 'ijapaomi', 'show'], ['uncle', 'peja'], ['friend', 'muomi'], ['grandpa', 'ijapaomi']] },
  { name: 'Music and the moon', pieces: ['orin', 'ko', 'osupa', 'ehoro', 'omo', 'boolu'], calls: [['mum', 'ehoro', 'show'], ['grandma', 'omoehoro', 'show'], ['uncle', 'orin', 'show'], ['miss', 'korin', 'show'], ['friend', 'boolu', 'show'], ['grandpa', 'omoehoro'], ['grandma', 'osupa', 'show'], ['dad', 'korin']] },
  { name: 'Houses', pieces: ['ile', 'iwe', 'ina', 'da', 'pa'], calls: [['dad', 'ile', 'show'], ['miss', 'ileiwe', 'show'], ['grandma', 'dana'], ['mum', 'ileidana', 'show'], ['uncle', 'pana'], ['miss', 'ileiwe'], ['grandpa', 'ileidana']] },
  { name: 'Everybody is calling', pieces: ['ina', 'pa', 'da', 'oko', 'omi', 'ketekete', 'abila', 'orin', 'ko', 'eja', 'osupa'], calls: [['uncle', 'ketekete', 'show'], ['friend', 'abilak', 'show'], ['mum', 'pana'], ['grandma', 'dana'], ['miss', 'korin'], ['dad', 'peja'], ['friend', 'abilak'], ['uncle', 'panapana'], ['grandpa', 'pana', '', 5], ['grandma', 'osupa']] },
];
// a word made of two: [the card, what it goes onto, that thing's name in the yard]
const ON = { pana: ['pa', 'ina', 'fire'], dana: ['da', 'ina', 'fire'], peja: ['pa', 'eja', 'fish'], ileiwe: ['iwe', 'ile', 'home'], ileidana: ['dana', 'ile', 'home'], omoehoro: ['omo', 'ehoro', 'rabbit'], abilak: ['abila', 'ketekete', 'donkey'], panapana: ['pana', 'oko', 'truck'], korin: ['ko', 'orin', 'speaker'], muomi: ['mu', 'omi', 'water'], ijapaomi: ['ijapa', 'omi', 'water'] };
const KEEP = 'yard-days-v1', HELP = 11000, NEXT = 2600;
/** Another day, or the whole yard (0): opened from a topic, it still knows the way back there */
const go = (n) => { const q = new URLSearchParams(location.search); q.delete('day'); if (n) q.set('day', n); return `./?${q}`.replaceAll('&', '&amp;'); };
export const dayOf = (q) => { const n = +q; return n >= 1 && n <= DAYS.length ? n : 0; };
/** some(kind): one that is there. count(kind). pt: where it is. spot(): a free place. owns, give(key): the cards. fire(n): fires break out. say(key): the voice. picture(canvas, art). touched(): the word somebody has just dragged */
export function day(n, { some, count, pt, spot, pool, owns, give, fire, say, picture, cheer, touched }) {
  const D = DAYS[n - 1], box = document.createElement('section'); box.id = 'call'; box.lang = 'en'; box.setAttribute('aria-label', 'Who is calling'); document.body.append(box);
  let i = -1, open = false, missed = false, stars = 0, over = false, resting = true, t1 = 0, t2 = 0, blaze = false; const kept = (() => { try { return JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch { return {}; } })();
  const yo = (k) => `<b lang="yo">${lex[k].text}</b>`, now = () => (over || resting ? null : D.calls[i]), strip = () => `<ol aria-label="${i} of ${D.calls.length}">${D.calls.map((_, j) => `<li class="${j < i ? 'past' : j === i ? 'now' : ''}"></li>`).join('')}</ol>`;
  const sum = (k) => (MADE[k] && ON[k] ? `${yo(ON[k][0])} + ${yo(ON[k][1])} = ${yo(k)}` : yo(k));
  function draw(note = '') {
    const c = D.calls[i]; if (over || !c) return; const [who, k] = c;
    box.innerHTML = `<img src="${media(new URL(`../slides/art/face-${who}.webp`, import.meta.url).href)}" alt=""><button type="button" class="again" aria-label="Hear it again"><i aria-hidden="true">🔊</i>${open ? `<canvas width="112" height="112"></canvas><span>${sum(k)}<small>${lex[k].en}</small></span>` : `<span class="lid">?<small>Listen</small></span>`}</button>${note ? `<p role="status">${note}</p>` : ''}${strip()}`;
    if (open) picture(box.querySelector('canvas'), lex[k].icon); box.querySelector('.again').addEventListener('click', () => { say(k); if (!open) soon(4200); });
  }
  const soon = (ms) => { clearTimeout(t1); t1 = setTimeout(() => { if (!now() || open) return; open = true; missed = true; draw(); say(now()[1]); }, ms); };
  function call() { i++; if (i >= D.calls.length) return finish(); resting = false; blaze = false; const [, k, show, fires] = D.calls[i]; open = show === 'show'; missed = false; if (fires) { fire(fires); setTimeout(() => { blaze = true; }, 1200); } draw(fires ? 'Fire everywhere!' : ''); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); say(k); if (!open) soon(HELP); }
  function right(k) { clearTimeout(t1); resting = true; if (!missed && D.calls[i][2] !== 'show') stars++; open = true; draw('Ẹ ṣé! Thank you!'.replace('Ẹ ṣé!', '<b lang="yo">Ẹ ṣé!</b>')); box.classList.add('yes'); cheer(); if (MADE[k] && !owns(k)) give(k); clearTimeout(t2); t2 = setTimeout(() => { box.classList.remove('yes'); call(); }, NEXT); }
  function wrong(k) { const c = now(); if (!c || k === c[1]) return; const on = ON[c[1]]; if (on && (k === on[0] || k === on[1])) return; /* it is on the way there */ if (on?.[0] && MADE[on[0]] && (ON[on[0]] ?? []).includes(k)) return; missed = true; draw(`You made ${yo(k)}, “${lex[k].en}”. Listen again.`); clearTimeout(t2); t2 = setTimeout(() => { if (now() === c) { say(c[1]); if (!open) soon(4500); } }, 2300); }
  function finish() {
    over = true; clearTimeout(t1); const could = D.calls.filter((c) => c[2] !== 'show').length, all = { ...kept, [n]: Math.max(kept[n] ?? 0, stars) }; try { localStorage.setItem(KEEP, JSON.stringify(all)); const Y = JSON.parse(localStorage.getItem('sandbox-words-v1') ?? 'null') ?? { own: ['ina', 'boolu', 'isu', 'aja'], flags: {} }; Y.own = [...new Set([...Y.own, ...D.pieces, ...D.calls.map((c) => c[1])])]; localStorage.setItem('sandbox-words-v1', JSON.stringify(Y)); } catch {}
    box.className = 'over'; box.innerHTML = `<h2>${n < DAYS.length ? `Day ${n} is over` : 'The yard is yours'}</h2><p>${stars ? `${'⭐'.repeat(stars)}<br>You understood ${stars} of ${could} by ear.` : 'The next time you may know some of them by ear.'}</p><p>${n < DAYS.length ? 'Nobody is calling now. Stay and play, or go on.' : 'Everything you made is in the whole yard, and nobody is calling any more.'}</p><div>${n < DAYS.length ? `<a class="go" href="${go(n + 1)}">Day ${n + 1}: ${DAYS[n].name}</a>` : '<a class="go" href="${go(0)}">Open the whole yard</a>'}<button type="button">Stay and play</button></div>`;
    box.querySelector('button').addEventListener('click', () => { box.className = 'small'; box.innerHTML = n < DAYS.length ? `<a class="go" href="${go(n + 1)}">Day ${n + 1}</a>` : '<a class="go" href="${go(0)}">The whole yard</a>'; }); cheer(1);
  }
  const met = (k) => { const c = now(); if (!c) return false; if (k !== c[1]) { return false; } if (c[3]) { return blaze && !count('fire'); } return true; };
  // it opens with a button, so that the first call is heard: a browser plays no sound before somebody has touched the page
  box.className = 'over'; box.innerHTML = `<h2>Day ${n}: ${D.name}</h2><p>People call over the wall. Bring them what they ask for: drag a word into the yard, or drag one word onto another thing.</p><div><button type="button" class="go">Open the gate</button></div>${Object.keys(kept).length ? `<nav aria-label="Days">${DAYS.map((d, j) => `<a href="${go(j + 1)}"${j + 1 === n ? ' aria-current="page"' : ''}>${j + 1}</a>`).join('')}</nav>` : ''}`;
  box.querySelector('button').addEventListener('click', () => { box.className = ''; call(); });
  return {
    get state() { return { n, i, over, open, resting, stars, want: now()?.[1] ?? null, calls: D.calls.length, missed }; }, now: () => now()?.[1],
    done(k) { if (met(k)) right(k); else if (!now()?.[3] && ON[k]?.includes(touched())) wrong(k); /* the fisherman also catches fish by himself, and a tortoise walks into the pond */ }, brought(k) { if (met(k)) right(k); else if (now() && !ON[now()[1]] && !MADE[k]) wrong(k); },
    /** every few frames: the last fire may go out without anybody making a word */
    tick() { const c = now(); if (c?.[3] && blaze && !count('fire')) right(c[1]); }, ready() {},
    /** for the hand that shows what to do: only when the picture is there */
    hint(ear) { const c = now(); if (!c || (!open && !ear)) return null; let k = c[1]; for (let d = 0; d < 3; d++) { const on = ON[k]; if (!on) return owns(k) ? { id: 'day-' + k, key: k, to: k === 'eja' ? pool() : spot() } : null; /* a fish on the ground near a pot is cooked at once */ const [card, thing, kind] = on; if (!owns(card)) { k = card; continue; } if (kind === 'water') return { id: 'day-' + k, key: card, to: pool() }; const t = some(kind); if (!t) return owns(thing) ? { id: 'day-' + thing, key: thing, to: thing === 'eja' ? pool() : spot() } : null; return { id: 'day-' + k, key: card, to: pt(t) }; } return null; } };
}

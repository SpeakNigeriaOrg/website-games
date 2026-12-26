// The beats of the lesson. "place" is this page's own (plan/lesson-pieces.md); the rest are the site's pieces (engine/pieces/) with this page's words in them.
import { mount as swap } from '../../engine/pieces/smallword.js';
import { mount as windows } from '../../engine/pieces/windows.js';
import { mount as bricks } from '../../engine/pieces/wordblocks.js';
import { mount as train } from '../../engine/pieces/wordtrain.js';
import { mount as lamp } from '../../engine/pieces/lamp.js';
import { mount as rally } from '../../engine/pieces/rally.js';
import { group } from '../../engine/pieces/people.js';
import { btn, bump, el, fly, shake, text, yo } from '../../engine/pieces/base.js';
import { gloss } from './gloss.js';
import { L, W } from './lines.js';
import { line, news, sentence } from './words.js';
import { cloth, dog, hunger, pot, room } from './art.js';
import * as sound from './sound.js';
const MINT = '#bdebd5', low = (t) => t[0].toLowerCase() + t.slice(1), base = (G, name) => ({ sound, onDone: () => G.done.add(name) }), note = (s) => text(el('p', { class: 'en' }), s);

/** "is" has no place of its own: every gap gives it back, and the verb takes it in. */
export function place(host, G) {
  const is = btn('is', { 'aria-label': 'is. Press to try the next place' }, 'is'), gap = (i) => el('i', { class: 'gap', 'data-g': i }), part = (t, c) => { const e = el('span', { class: 'blk ' + c }); gloss(e, { text: t, sense: { mi: 'my' } }); return e; }, first = part(W.my_room, 'one'), verb = part(W.tobi, 'two'), gaps = [gap(0), gap(1), gap(2)], tell = el('div', { class: 'told', 'aria-live': 'polite' }, el('p', {}, 'Drag the word “', el('b', {}, 'is'), '” to one of the gaps, or keep touching it and it will try them one by one.'));
  const pic = el('div', { class: 'roompic' }, room(true)); host.append(el('div', { class: 'meadow' }, pic, el('div', { class: 'enrow' }, 'My room', is, 'big.'), el('div', { class: 'yorow' }, gaps[0], first, gaps[1], verb, gaps[2])), tell);
  const SAY = [`It doesn’t belong at the front. The sentence starts with {${W.my_room}}, “my room”.`, `It doesn’t belong here. {${W.my_room}} goes straight on to {${W.tobi}}, with nothing in between.`, 'It doesn’t belong at the end.']; let done = false, tried = 0, step = 0, busy = false;
  const mid = (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, home = () => { const r = is.getBoundingClientRect(); is.style.transform = ''; fly(is, r, 320, 0); };
  const refuse = (g) => { tried++; sound.boing(); shake(pic); gaps[g].classList.remove('no'); void gaps[g].offsetWidth; gaps[g].classList.add('no'); home(); const p = text(el('p'), SAY[g] + (tried > 1 ? ` Try dropping it right on top of {${W.tobi}}.` : ' Try it somewhere else.')); tell.replaceChildren(p); bump(p); };
  const take = () => { done = true; sound.pop(); is.classList.add('gone'); for (const g of gaps) g.classList.add('gone'); first.classList.add('r-f'); verb.classList.add('r-d'); bump(verb, [{ transform: 'none' }, { transform: 'scale(1.3,.85)' }, { transform: 'scale(.94,1.1)' }, { transform: 'none' }], 500); tell.replaceChildren(text(el('p'), `{${W.tobi}} has swallowed it! It already means “is big”, all in one word, so it had no need of your “is”. {${W.tobi}} is the verb here. A verb is the word a sentence can’t do without, like “run” in “dogs run”.`), sentence('room', { play: true })); G.done.add('place'); };
  const land = (x, y) => { let best = [80, null]; for (const e of [...gaps, verb]) { const r = e.getBoundingClientRect(), d = Math.hypot(Math.max(r.x - x, 0, x - r.right), Math.max(r.y - y, 0, y - r.bottom)) - (e === verb ? 6 : 0); if (d < best[0]) best = [d, e]; } if (!best[1]) home(); else if (best[1] === verb) take(); else refuse(+best[1].dataset.g); };
  const next = () => { if (done || busy) return; busy = true; const g = [1, 0, 2, null][Math.min(step++, 3)], [x, y] = mid(is), [a, b] = mid(g === null ? verb : gaps[g]); is.style.transition = 'transform .3s'; is.style.transform = `translate(${a - x}px,${b - y}px)`; setTimeout(() => { is.style.transition = ''; busy = false; g === null ? take() : refuse(g); }, 320); };
  let s = null, at = 0; is.addEventListener('pointerdown', (e) => { if (done || busy || e.button) return; s = { x: e.clientX, y: e.clientY, far: false }; try { is.setPointerCapture(e.pointerId); } catch { /* a made-up touch */ } });
  is.addEventListener('pointermove', (e) => { if (!s) return; const x = e.clientX - s.x, y = e.clientY - s.y; if (Math.hypot(x, y) > 8) s.far = true; if (s.far) is.style.transform = `translate(${x}px,${y}px) scale(1.1)`; });
  const up = (e) => { if (!s) return; const far = s.far; s = null; if (far) { at = performance.now(); e.type === 'pointercancel' ? home() : land(e.clientX, e.clientY); } }; is.addEventListener('pointerup', up); is.addEventListener('pointercancel', up); is.addEventListener('click', () => { if (performance.now() - at > 90) next(); });
  return {};
}
const obey = (draw) => (state) => { const e = el('div', { class: 'obey' }, draw(state)); return { el: e, go(s) { e.replaceChildren(draw(s)); bump(e.firstChild); }, nod() { bump(e.firstChild); }, shake() { shake(e.firstChild); } }; };
const swapLine = (k, at, state, why = '') => ({ yo: L[k].t, at, en: L[k].en, audio: L[k].audio, times: L[k].time, state, why, show: () => line(k) });
/** Change the verb and the picture obeys; then two photographs, by ear. After it, the small word ti in front of a quality. */
export function change(host, G) {
  const a = el('div'), b = el('div', { class: 'second' }), c = el('div'); host.append(news('dirty', 'pretty', 'tidy'), a, b);
  b.append(el('h3', {}, '“Already” goes in front'), el('p', {}, 'In Yorùbá, “already” stands right in front of the verb. And “is hot” is a verb, so that is where “already” goes.'), news('hot', 'water'), c);
  const A = swap(a, { ...base(G, 'change'), sides: [{ id: 'dirty', small: W.doti, en: 'is dirty', colour: MINT }, { id: 'pretty', small: W.lewa, en: 'is beautiful', colour: MINT }, { id: 'room', small: W.tobi, en: 'is big', colour: MINT }, { id: 'tidy', small: W.mo_clean, en: 'is clean', colour: MINT }],
    scenes: [{ id: 'cloth', en: 'the cloth', picture: obey((s) => cloth(s === 'dirty')), lines: { dirty: swapLine('dirty', 2, 'dirty'), pretty: swapLine('pretty', 2, 'pretty', 'Now the cloth is beautiful, and only the last word of the sentence changed.') } }, { id: 'room', en: 'my room', picture: obey((s) => room(s === 'room')), lines: { room: swapLine('room', 2, 'room'), tidy: swapLine('tidy', 2, 'tidy', `{${W.gan}}, “very”, comes after the word for “is clean”.`) } }],
    start: { scene: 'cloth', side: 'dirty' }, lead: 'This cloth is dirty. Touch the other green word to change that. The two pale words go with the other picture, my room.', missing: 'Nobody has recorded that sentence for us yet. Try that word with the other picture below.', turn: 'Now try it by ear',
    tasks: [{ scene: 'cloth', side: 'pretty', ear: true, text: 'Press Listen. Which cloth is Femi talking about?', no: 'Listen once more to the last word. That is the one that tells you.' }, { scene: 'room', side: 'room', ear: true, text: 'Press Listen. Which room is Femi talking about?', no: 'Listen once more to the word that comes straight after “my room”.' }], done: 'You could tell them apart by the verb, both times.' });
  const B = swap(c, { ...base(G, 'ti'), sides: [{ id: 'bare', small: '', en: 'nothing in front' }, { id: 'ti', small: W.ti, en: 'already' }], scenes: [{ id: 'water', en: 'the water', picture: obey((s) => pot(s === 'ready')), lines: { bare: swapLine('hot', 1, 'fire'), ti: swapLine('water', 2, 'ready', `{${W.ti}} stands right in front of {${W.gbona}}. In English you still need an “is” there, but in Yorùbá you don’t.`) } }], start: { scene: 'water', side: 'bare' }, lead: `The pot is on the fire. Now put {${W.ti}} in front, and see what changes.` });
  return { swap: A, ti: B, destroy() { A.destroy(); B.destroy(); } };
}
/** Who goes first: the lamp, as in the feelings lesson. */
export function turn(host, G) {
  const face = (f) => group(['friend'], { w: 150, h: 170, face: f });
  return lamp(host, { ...base(G, 'turn'), scenes: [{ id: 'hungry', en: 'hungry', figures: [{ en: 'me', show: () => el('span', { class: 'me' }, face('smile')), lit: (e, on, side) => e.replaceChildren(face(side ? 'sad' : 'smile')) }, { en: 'hunger', show: hunger, lit: (e, on) => e.classList.toggle('busy', on) }],
    sides: [{ name: 'English', lit: 0, quiet: true, show: () => el('p', { class: 'eng' }, el('span', { class: 'r-f' }, 'I'), ' am hungry.'), tell: 'English starts with me. Now slide the lamp.' }, { name: 'Yorùbá', yo: true, lit: 1, audio: L.ebi.audio, show: () => sentence('ebi', { hear: false }), tell: `Hunger goes first, and it does something to me. It sounds dramatic, but it is simply how you say that you are hungry. {${W.mi}} is “me”. When you feel well, it is your body that goes first.` }] }] });
}
/** Lying needs no ń; sleeping has it. By ear, at the windows. */
export function under(host, G) {
  const box = el('div'); host.append(news('lying', 'asleep'), box); const own = (k) => ({ audio: L[k].audio }), LY = { id: 'lying', en: 'lying down', art: () => dog(false), own: own('lying') }, SL = { id: 'asleep', en: 'sleeping', art: () => dog(true), own: own('asleep') };
  return windows(box, { ...base(G, 'under'), lead: 'Press Listen, then touch the dog that Femi is talking about.', ask: 'Which dog is Femi talking about now?', asks: [
    { line: own('asleep'), right: 'asleep', panes: [LY, SL], yes: `Yes. {${W.n}} stands in front of {${W.sun}}, “sleep”, and together they are “is sleeping”. No other word for “is” is needed.`, no: `Listen once more. There is a little {${W.n}} before the last word.`, after: () => sentence('asleep', { hear: false }) },
    { line: own('lying'), right: 'lying', panes: [SL, LY], yes: `Yes. {${W.dubule}} is enough by itself, without {${W.n}} and without “is”.`, no: `Listen once more. There is no {${W.n}} in this one, so the dog is only lying down.`, after: () => sentence('lying', { hear: false }) }] });
}
/** Two words taken apart: "has beauty", and small said twice. */
export function apart(host, G) {
  const a = el('div'), b = el('div', { class: 'second' }), c = el('div'); host.append(a, b); b.append(el('h3', {}, '“A small dog”'), text(el('p', { 'data-new': W.kere }), `{${W.kere}} is “is small”, all in one word. But when you say “I have a small dog”, the verb is “have”, and “small” only stands beside the dog. The word usually changes then, so you can hear the difference.`), sentence('puppy', { isNew: true }), el('div', { style: 'height:10px' }), c);
  const A = bricks(a, { ...base(G, 'has'), lead: 'You used this word for the beautiful cloth. Touch a brick to see what it is made of.', whole: 'So when you say that the cloth is beautiful, you are saying that it has beauty.', word: { yo: W.lewa, hear: () => btn('pc-hear', { onclick: () => sound.say({ audio: L.pretty.audio }) }, 'Hear it in its sentence'), parts: [{ yo: W.ni_have, en: 'have', colour: '#27609c', tell: `{${W.ni_have}} is “have”. When the two words join, its n turns into l, and its vowel is lost.` }, { yo: L.ewa.t, en: 'beauty', audio: L.ewa.audio, colour: '#23523a', tell: `{${L.ewa.t}} is “beauty”. You now say its first letter high, because the high mark of {${W.ni_have}} has moved onto it.` }] } });
  const B = bricks(c, { sound, lead: 'This is “small” when it stands beside a dog. Touch a brick to see how it is made.', whole: 'You say its first sound twice, and that is how people hear that it isn’t the verb.', word: { yo: L.kekere.t, audio: L.kekere.audio, parts: [{ yo: W.ke, en: 'its first sound', colour: '#8a4c86', tell: 'This isn’t a word of its own. It is only the first sound, said once more.', hear: () => el('span') }, { yo: W.kere, en: 'is small', colour: '#23523a', tell: `{${W.kere}} is “is small”, the verb. With the extra sound in front, it loses its first high mark.` }] }, onDone: () => G.done.add('small') });
  return { has: A, small: B, destroy() { A.destroy(); B.destroy(); } };
}
/** The three words for "is": two to read, the third to put on the train. */
export function edge(host, G) {
  const box = el('div'), t = L.dad.time; host.append(el('div', { class: 'rows' }, sentence('home', { isNew: true, note: note(`{${W.ni}} has no mark. If you say it high, it becomes {${W.ni_have}}, the word for “have”.`) }), sentence('good', { isNew: true })), el('div', { class: 'second' }, el('h3', {}, 'And where somebody is'), news('dad'), box));
  return train(box, { ...base(G, 'edge'), colour: '#27609c', line: { audio: L.dad.audio, en: L.dad.en }, cars: [{ text: W.my_father, en: 'my father', at: t[0][0], colour: '#a8730f' }, { text: W.wa, en: 'is somewhere', at: t[2][0], colour: '#23523a' }, { text: W.at_home, en: 'at home', at: t[3][0] }], picture: () => group(['teacher'], { w: 96, h: 78 }), lead: '“My father is at home.” Listen, then put the carriages in the order you hear.', yes: `{${W.wa}} tells you that he is somewhere, and nothing about what he is like. {${W.ni_at}} is “at” here, although it sounds just like “have”.`, after: () => sentence('dad', { hear: false }) });
}
/** The last round: the two questions, and one about "is". */
export function drive(host, G) {
  const o = (id, t, label, small = '') => ({ id, label, show: () => el('span', { class: 'lane' }, yo(t), small ? el('small', {}, small) : null) }), none = { id: 'none', label: 'none', show: () => el('span', {}, 'none') }, pic = (f) => () => f(), who = (id) => () => group([id], { w: 150, h: 150 }), v = (k) => ({ audio: L[k].audio }), n = o('n', W.n, '-ing', '-ing'), I = o('mo', low(W.mo), 'I', 'I');
  return rally(host, { ...base(G, 'drive'), next: 'Drive on', again: 'Drive it again', end: 'You answered all five. To say what something is like, or how you feel, you didn’t need an “is”. To say where somebody is, you did.', asks: [
    { here: 'The cloth is beautiful. Which verb says so?', picture: pic(() => cloth(false)), options: [o('a', W.lewa, 'is beautiful'), o('b', W.doti, 'is dirty')], right: 'a', yes: `Yes, {${W.lewa}}. That is “is” and “beautiful” in one word.`, no: `{${W.doti}} is “is dirty”, and there is nothing wrong with this cloth. Here it is again.`, say: v('pretty') },
    { here: 'You are hungry. Who or what goes first?', picture: pic(hunger), options: [I, o('a', low(W.ebi), 'hunger', 'hunger')], right: 'a', yes: `Yes, {${low(W.ebi)}}, “hunger”, goes first, and it does something to you.`, no: `{${low(W.mo)}} is “I”, but hunger is something you feel, so “I” doesn’t go first. Here it is again.`, say: v('ebi') },
    { here: 'The dog is sleeping. Is there a small word in front of “sleep”?', picture: pic(() => dog(true)), options: [n, none], right: 'n', yes: `Yes, {${W.n} ${W.sun}} is “sleeping”.`, no: 'A dog that is only lying down doesn’t need a small word, but a sleeping one does, like the “-ing” in English. Here he is again.', say: v('asleep') },
    { here: 'My father is at home. Is there a word for “is”?', picture: who('teacher'), options: [none, o('wa', W.wa, 'is somewhere', 'is somewhere')], right: 'wa', yes: `Yes, {${W.wa}}. It says that he is somewhere, and no other word here is a verb.`, no: '“At home” is not a verb, so this time you do need a word for “is”. Here he is again.', say: v('dad') },
    { here: 'My room is very clean. Is there a word for “is”?', picture: pic(() => room(false)), options: [o('ni', W.ni, 'is', 'is'), none], right: 'none', yes: `Right, there isn’t one. {${W.mo_clean}} already means “is clean”.`, no: 'This says what the room is like, and “is clean” is all one word. Here it is again.', say: v('tidy') }] });
}

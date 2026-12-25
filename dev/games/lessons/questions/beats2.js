// The parts that are made of the site's own pieces (engine/pieces/): the staff, the small word, the rally, the train and the bricks; and, at the end, a friend who answers, which is this page's own.
import { mount as staff } from '../../engine/pieces/tonestaff.js';
import { mount as smallWord } from '../../engine/pieces/smallword.js';
import { mount as rally } from '../../engine/pieces/rally.js';
import { mount as train } from '../../engine/pieces/wordtrain.js';
import { mount as bricks } from '../../engine/pieces/wordblocks.js';
import { group } from '../../engine/pieces/people.js';
import { G, node, yo, first, touchable, fresh, written, answer, word, line, say, board, mute, sfx, picture, wait, confetti, nudge, ear, tell, pitchOf, finished, reducedMotion } from './kit.js';
import { SAID, scene, shutters, actor, animalActor, thing, prop, put, drawn, KID, ADULT } from './scenes.js';

/** How the pieces write Yorùbá here: words that can be touched. */
const words = (t) => { const n = node('span.yo', { lang: 'yo' }); touchable(n, t); return n; };
const big = (t) => { const n = node('span.yo', { lang: 'yo' }); touchable(n, t, 'staff'); n.classList.add('big'); return n; };
const img = (id) => () => node('img', { src: picture(id), alt: '' });
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Somebody comes or goes. */
const walk = (a, to) => { const from = a.x, t0 = performance.now(); a.goes = to; if (from === to) return; if (!reducedMotion()) a.go?.(0, 850); const f = () => { if (a.goes !== to) return; const t = reducedMotion() ? 1 : Math.min(1, (performance.now() - t0) / 1000); a.x = from + (to - from) * t; if (t < 1) requestAnimationFrame(f); }; f(); };

// ---------------------------------------------------------------- 1. the same three letters at three heights
export function tones(host) {
  const wa = word('wa_drive', 'tone'), wá = word('wa_come', 'tone'), file = (w) => (w.url ? w.raw.audio : null);
  G.pieces.staff = staff(host, { start: 'L', onDone: () => finished(1), lead: 'Slide the note up or down, then press Sing it and listen.', moved: 'The same letters at another height are another word. Sing it, and see which.', all: 'Three heights, three words. Raise your voice here and you do not ask: you say another word.', words: [
    { show: () => big(wa.text), tune: 'L', yo: wa.text, syl: [wa.text], en: 'to drive', audio: file(wa), pic: img('moto_automobile'), ...pitchOf('wa_drive') }, { show: () => big('wa'), tune: 'M', yo: 'wa', syl: ['wa'], en: 'our, us', pic: () => group(['friend', 'pal'], { w: 120, h: 120 }) }, { show: () => big(wá.text), tune: 'H', yo: wá.text, syl: [wá.text], en: 'come', audio: file(wá), pic: img('wa_come'), ...pitchOf('wa_come') }] });
}
// ---------------------------------------------------------------- 2. ṣé: the small word that closes the shutters, and then a road of yes and no
/** The picture that obeys: what the sentence says, or shutters over it, for whoever asks does not know yet. */
const window_ = (S) => (state) => { const s = S.make(), el = node('div.pane', {}, s.host), sh = shutters(el); sh.shut(state === 'shut'); return { el, get state() { return state; }, go(to) { state = to; sh.shut(to === 'shut'); }, nod() {}, shake() {}, destroy() { s.end?.(); s.stop(); } }; };
const small_ = (t) => t[0].toLowerCase() + t.slice(1), asks = (l) => 'Ṣé ' + small_(l.text.replace(/[.]$/, '')) + '?';
export function se(host) {
  const ROWS = [['play', 'the child', '{ọmọ} is child, {náà} is the, {ń} does the work of “is” and “-ing”, {ṣeré} is play. ', 'ọmọ náà ń ṣeré'], ['dog', 'the dog', '{ajá} is dog, and {sùn} is sleep. ', 'ajá sùn'], ['mum', 'Mummy', '{màmá} is mother, {ní} is in, and {ilé} + {ìdáná}, house + cooking, is the kitchen. {wà} is to be somewhere: it looks like {wà}, drive, but is another word. ', 'màmá wà ní ilé ìdáná']];
  G.pieces.small = smallWord(host, { words, onDone: () => two('se'), start: { scene: 'play', side: 'fact' }, lead: ROWS[0][2] + 'Now put {ṣé} in front.', sides: [{ id: 'fact', small: '', en: 'a plain sentence', colour: '#fffaf0' }, { id: 'ask', small: 'ṣé', en: 'yes or no?', colour: '#f0b0a0' }],
    scenes: ROWS.map(([k, en, why, isNew]) => { const S = SAID[k], l = line(S.id); return { id: k, en, picture: window_(S), lines: { fact: { yo: l.text, at: 0, en: S.en.join(' ') + '.', audio: l.audio, times: l.at, state: 'open', why, isNew }, ask: { yo: asks(l), at: 0, en: S.ask.join(' ') + '?', state: 'shut', why: 'Now it asks. You do not know yet, so the shutters are closed. Nothing else in the sentence moved.' } } }; }) });
}
const did = new Set(), two = (k) => { did.add(k); if (did.size > 1) finished(2); };
const still = (make) => () => { const s = make(); setTimeout(() => { s.end?.(); s.S.draw(); s.stop(); }, 1600); return node('div.snap', {}, s.host); };
const awake = () => { const s = scene('yard', { title: 'A dog standing in a yard, awake' }); s.add(animalActor('laneDog', { x: 0, y: 16, s: 1.35 })); return s; }, asleep = () => { const s = scene('yard', { title: 'A child asleep' }); s.add(actor('puffs', { x: 60, y: -20, s: KID, pose: 'sleep', face: 'sleeping' })); return s; };
export function yesno(host) {
  const yes = word('beeni_yes'), opt = [{ id: 'yes', label: 'yes', colour: '#23523a', on: '#fff', show: () => yo('bẹ́ẹ̀ni') }, { id: 'no', label: 'no', colour: '#2b5f9e', on: '#fff', show: () => yo('rárá') }], here = (k, en) => () => node('span', {}, words(asks(line(SAID[k].id))), ' ', en ? SAID[k].ask.join(' ') + '? ' : '', mute());
  const said = { audio: yes.url ? yes.raw.audio : null }, A = (k, make, right, tellYes, no, en) => ({ here: here(k, en), picture: still(make), right, yes: tellYes, no, options: opt, say: right === 'yes' ? said : null });
  G.pieces.rally = rally(host, { words, onDone: () => two('yesno'), next: 'Next question', again: 'Drive it again', end: 'Four questions, four answers.', asks: [
    A('dog', awake, 'no', '{Rárá}: the dog is wide awake. From here on, read the question by yourself, or touch its words.', 'Look again: is the dog sleeping? It is standing up. {Rárá} is no.', true), A('play', SAID.play.make, 'yes', '{Bẹ́ẹ̀ni}: the child is playing.', 'Look again: is the child playing? There is the ball. {Bẹ́ẹ̀ni} is yes.'),
    A('play', asleep, 'no', '{Rárá}: the child is asleep.', 'Look again: is the child playing? The child is lying down asleep. {Rárá} is no.'), A('mum', SAID.mum.make, 'yes', '{Bẹ́ẹ̀ni}: there she is, at the stove.', 'Look again: is Mummy in the kitchen? She is at the stove. {Bẹ́ẹ̀ni} is yes.')] });
}
// ---------------------------------------------------------------- 4. the question word rides in front
const cars = (l, texts, en, cut = 0.5) => { let k = 0; return texts.map((t, i) => { const n = t.split(' ').length, a = l.at[k], one = n === 1 && a[2] >= cut ? { cut: [a[0], a[1]] } : {}; k += n; return { text: t, en: en[i], at: a[0], ...one }; }); };
const ride = (host, id, texts, en, o) => { const l = line(id), box = node('div.unit', {}, fresh(id)); host.append(box); return train(box, { words, line: { audio: l.audio, en: l.en }, cars: cars(l, texts, en), colour: '#2b5f9e', after: () => board(l, { news: false }), ...o }); };
export function front(host) {
  G.pieces.train = ride(host, 'c22866b2', ['Èwo', 'ni', 'o', 'fẹ́?'], ['which', 'is', 'you', 'want'], { picture: () => group(['friend'], { w: 96, h: 78 }), lead: '“Which one do you want?” Listen. Which carriage comes first?', yes: 'Word for word: which is it you want?',
    onDone: () => { finished(4); if (G.pieces.train2) return; const h = node('div.second', {}, node('p', {}, 'A longer question, and its question word is still at the front. Couple the two that are missing.')); host.append(h); G.pieces.train2 = ride(h, '38166aa1', ['Báwo', 'ni', 'iṣẹ́', 'ṣe ń lọ?'], ['how', 'is', 'work', 'do + -ing + go'], { given: [2, 3], lead: '“How is work going?” Listen to how it begins.', yes: 'The question word, {ni}, and then the rest.' }); } });
}
// ---------------------------------------------------------------- 5. ni + o, in bricks
export function join(host) {
  const ni = word('ni_to_be'), box = node('div'), w = written('Kí lo rà?', 'What did you buy?', ['rà']); w.spans[1].classList.add('found'); host.append(w, box); w.style.marginBottom = '12px';
  G.pieces.bricks = bricks(box, { words, onDone: () => finished(5), lead: 'Here is that {lo}. Touch a brick, and see what is inside.', whole: 'Together again. Two letters have dropped out, and an {l} has come in.', word: { yo: 'lo', hear: () => mute(true), parts: [
    { yo: ni.text, en: 'is', colour: '#a5332a', audio: ni.url ? ni.raw.audio : null, tell: 'This was {ni}, is. The letters crossed out are no longer said: there is an {l} instead.' }, { yo: 'o', en: 'you, one friend', colour: '#2b5f9e', hear: () => mute(true), tell: 'And this is {o}, you. It has not changed.' }] } });
}
// ---------------------------------------------------------------- 6. somebody to ask
const ASKS = [ { q: 'Báwo ni?', en: 'How are you? Word for word: how is it?', a: '2f0e13b9', want: 'how your friend is', got: 'fine' }, { q: 'Níbo lo wà?', en: 'Where are you?', a: '21ad628e', want: 'where your friend is', got: 'at home' }, { q: 'Èwo ni o fẹ́?', en: 'Which one do you want?', say: 'c22866b2', w: ['eyi_this_thing_person', 'This one. (The book, not the shoes.)'], want: 'which one your friend wants', got: 'the book', pose: 'point' }, { q: 'Kí lo rà?', en: 'What did you buy?', a: '821658f5', want: 'what your friend bought', got: 'new shoes' }, { q: 'Kí ni èyí?', en: 'What is this?', news: ['èyí'], a: '6128c040', want: 'what is on the floor', got: 'their book', pose: 'point' }, { q: 'Ta ló wá?', en: 'Who came?', news: ['ló'], w: ['alejo_guest', 'A visitor.'], want: 'who came', got: 'a visitor' } ];
export function ask(host) {
  const s = scene('room', { title: 'A friend at home, with new shoes on a stool and a book on the floor', back: put(prop('door'), 150, -430, 150) + put(prop('window'), -420, -500, 170) + put(prop('stool'), 345, -130, 116) + put(prop('shoes'), 350, -182, 106), front: drawn('book', -220, 30, 1.3) }), visitor = s.add(actor('grandfather', { x: 760, y: 2, s: ADULT * .95, face: 'smile', facing: 'left' })), who = s.add(actor('tall', { x: 10, y: 14, s: KID * 1.02, face: 'smile', facing: 'left' }));
  const mouth = node('div.mouth'), notes = node('ul.notes', { 'aria-label': 'Notebook' }), boards = node('div.boards.qs'), out = node('p.tell'), goal = node('p.goal'), got = new Set(); let turn = 0; const rows = [], tiles = [];
  const hello = line('9f8f124b'), hi = board(hello, { actor: who }); mouth.append(hi);
  ASKS.forEach((A, k) => { const li = node('button.need', { onclick: () => { if (got.has(k)) return ask1(k); sfx.tap(); nudge(tiles[k]); tell(out, 'Try ', yo(A.q), ' ', A.en); } }, node('span', {}, 'Find out ' + A.want), node('b', {}, '')); rows.push(li); notes.append(node('li', {}, li)); });
  const ask1 = async (k) => { const A = ASKS[k], mine = ++turn; if (A.say) { const q = board(line(A.say)); mouth.replaceChildren(q); tiles.forEach((t, j) => t.setAttribute('aria-pressed', j === k)); if (!(await q.play()) || mine !== turn) return; } const x = board(A.w ? answer(...A.w) : line(A.a), { actor: who }); mouth.replaceChildren(node('small', {}, 'You'), A.say ? board(line(A.say), { news: false }) : written(A.q, A.en, A.news), node('small', {}, 'Your friend'), x); nudge(x, 'fresh'); sfx.pop(); const aim = ASKS.findIndex((_, j) => !got.has(j)); walk(visitor, k === 5 ? 245 : 760); tiles.forEach((t, j) => t.setAttribute('aria-pressed', j === k)); who.pose(A.pose || 'stand'); who.nod(1); x.play(); if (!got.has(k)) { got.add(k); rows[k].classList.add('ok'); rows[k].lastChild.textContent = A.got; sfx.step(got.size); } tiles[k].classList.add('ok'); if (got.size === ASKS.length && !G.done[6]) { finished(6); setTimeout(() => { who.joints({}); who.wave?.(3); sfx.win(); confetti(s.host, 50); tell(out, 'You asked six questions, and you got six answers.'); }, 1500); } else if (got.size < ASKS.length) tell(out, ...(k === aim || aim < 0 ? ['Yes, ', yo(A.q), ' found out ', A.want, '.'] : [yo(A.q), ' found out ', A.want, '. You still want to know ', ASKS[aim].want, '.'])); target(); };
  const target = () => { const n = ASKS.findIndex((_, j) => !got.has(j)); goal.replaceChildren(...(n < 0 ? ['Everything is in the notebook. Ask again if you like.'] : ['Find out ', node('b', {}, ASKS[n].want), '.'])); rows.forEach((r, j) => r.classList.toggle('now', j === n)); };
  tiles.push(...ASKS.map((A, k) => node('button.tile.ask', { onclick: () => ask1(k) }, first(A.q, 'span'), A.say ? ear(true) : mute()))); shuffle(tiles).forEach((t) => boards.append(t)); tell(out, 'Which question will do it? If you are not sure, touch the line in the notebook.'); host.append(s.host, mouth, goal, out, boards, notes); target(); G.beats.ask = { ask1, got };
}

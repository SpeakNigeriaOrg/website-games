// The beats of the lesson: each is a piece of the site's own (engine/pieces/) with this page's words in it. The English is here; every Yorùbá form is in lines.js.
import { mount as lamp } from '../../engine/pieces/lamp.js';
import { mount as bricks } from '../../engine/pieces/wordblocks.js';
import { mount as theatre } from '../../engine/pieces/theatre.js';
import { mount as windows } from '../../engine/pieces/windows.js';
import { mount as staff } from '../../engine/pieces/tonestaff.js';
import { mount as train } from '../../engine/pieces/wordtrain.js';
import { mount as rally } from '../../engine/pieces/rally.js';
import { btn, el, yo } from '../../engine/pieces/base.js';
import { group } from '../../engine/pieces/people.js';
import { media } from '../../engine/media.js';
import { fear, hunger, inside, kid } from './art.js';
import { L } from './lines.js';
import { byText, news, sentence, words } from './words.js';
const YELLOW = '#dba02c', GREEN = '#23523a', BLUE = '#27609c', PLUM = '#8a4c86', file = (f) => media(new URL('../../' + f, import.meta.url).href);
const base = (G, name) => ({ words: byText, onDone: () => G.done.add(name) }), draw = (svg, cls = 'art') => { const e = el('span', { class: cls }); e.innerHTML = svg; return e; };
/** Part of a picture in a round frame. */ const round = (f, size, at) => el('span', { class: 'round', style: `background-image:url(${file(f)});background-size:${size};background-position:${at}` });
const me = (moods) => ({ en: '“I”', show: () => draw(kid()), lit: (n, on, side) => { const k = n.matches('.kid') ? n : n.querySelector('.kid'); if (k) k.dataset.mood = moods[side]; } });
const english = (rest, tell) => ({ name: 'English', lit: 0, quiet: true, show: () => el('span', { class: 'eng' }, el('b', { class: 'd' }, 'I'), ' ' + rest), tell });
const yoruba = (k, o) => ({ name: 'Yorùbá', yo: true, lit: 1, get audio() { return L[k].audio; }, cut: L[k].cut, show: () => sentence(k, { en: o.en, fresh: o.fresh }), tell: o.tell });

/** Who goes first: the lamp, on one sentence. */
export const who = (host, G) => lamp(host, { ...base(G, 'who'), scenes: [{ id: 'hungry', en: 'hungry', figures: [me(['ok', 'sad']), { en: 'hunger', show: () => draw(hunger()), lit: (n, on) => n.closest('.art').classList.toggle('busy', on) }], sides: [english('am hungry.', 'English starts with “I”. Now tap the lamp.'), yoruba('ebi_mi', { en: 'I am hungry.', tell: 'Here the hunger goes first, because it is the one doing something. “Me” comes last, because I am the one it happens to.' })] }] });

/** The sentence in bricks. */
export const apart = (host, G) => bricks(host, { ...base(G, 'apart'), lead: 'Touch a brick to lift it out.', whole: 'Word for word, that is “hunger is-killing me”. It sounds desperate, but it is the ordinary way to say that you are hungry.', word: { yo: L.ebi_low.t, get audio() { return L.ebi_mi.audio; }, parts: [
  { yo: L.ebi.t, en: 'hunger', audio: L.ebi.audio, colour: YELLOW, tell: '{ebi} is “hunger”, and it goes first.' }, { yo: L.n.t, en: '-ing, going on now', audio: L.n.audio, colour: PLUM, tell: '{ń} is a whole word made of a hum. It says that this is going on now, like “-ing” in English.' },
  { yo: L.pa.t, en: 'kill', audio: L.pa.audio, colour: GREEN, tell: '{pa} is “kill”, and that is what the hunger is doing.' }, { yo: L.mi_high.t, en: 'me', colour: BLUE, tell: '{mí} is “me”, the one it is happening to.' }] } });

/** Change who is hungry: the theatre; then by ear, the windows. */
export function pass(host, G) {
  const a = el('div'), b = el('div', { class: 'second' }), WHO = { me: { k: 'ebi_mi', p: ['pal'], en: 'me' }, you: { k: 'ebi_e', p: ['friend'], en: 'you' }, child: { k: 'ebi_a', p: ['brother'], en: 'the child' } }, WHY = { me: 'It ends in {mí}, “me”.', you: 'It ends in {ẹ́}, “you”. This is the “you” for a friend, or for somebody younger.', child: 'It ends in {á}, “him” or “her”. This little word copies the last sound before it, the one in {pa}, only higher.' }, NEW = { you: L.e_high.t, child: 'á' };
  host.append(a, b); b.append(el('h3', {}, 'Who is hungry?'), el('p', {}, 'This time, listen without the writing. The last word will tell you.'));
  const sad = (folk) => folk.forEach((x) => x.face('sad').nod(2)), A = theatre(a, { ...base(G, 'pass'), start: ['me'], rows: [{ id: 'who', label: 'Who is hungry?', picks: Object.entries(WHO).map(([id, w]) => ({ id, en: w.en, people: w.p })) }],
    cell: (id) => { const k = WHO[id].k; return { yo: L[k].t, audio: L[k].audio, cut: L[k].cut, show: () => el('span', { class: 'big' }, words(k)), why: WHY[id], isNew: NEW[id], act: sad, face: 'sad' }; },
    tasks: [{ text: 'Your friend looks hungry. What would you say to your friend?', ok: (id) => id === 'you', no: (id) => (id === 'me' ? 'That one says that you are hungry yourself. This time it is your friend.' : 'That one is about the child, but you are talking to your friend.') }, { text: 'Now it is the child who looks hungry. How would you tell your friend?', ok: (id) => id === 'child', no: (id) => (id === 'you' ? 'That one still says that your friend is hungry. This time it is the child.' : 'That one says that you are hungry. This time it is the child.') }, { text: 'And you haven’t eaten since this morning yourself. How do you say so?', ok: (id) => id === 'me', no: () => 'You want the sentence that ends in “me”.' }], done: 'You have said it about three different people, and the only word that changed was the last one.' });
  const pane = (id) => ({ id, en: WHO[id].en, art: () => group(WHO[id].p, { w: 190, h: 189 }), own: { audio: L[WHO[id].k].audio, cut: L[WHO[id].k].cut } }), ask = (right, k = WHO[right].k) => ({ line: { audio: L[k].audio, cut: L[k].cut }, right, panes: ['me', 'you', 'child'].map(pane), yes: `Yes. ${WHY[right].split('. ')[0].split(':')[0].replace(/\.$/, '')}.`, no: 'Listen again, right to the end. “Me” is {mí}, “you” is {ẹ́}, and the child is {á}.', after: () => sentence(k) });
  const Z = windows(b, { ...base(G, 'ear'), lead: 'Press Listen, then touch the one who is hungry.', ask: 'Who is hungry this time?', asks: [ask('you'), ask('me', 'ebi_mi2'), ask('child'), ask('you')] });
  return { theatre: A, windows: Z, destroy() { A.destroy(); Z.destroy(); } };
}

/** Two ways to say "me": the staff. */
export function tune(host, G) {
  host.append(news('hit', ['lù', 'ó', 'fún']));
  const syl = (k) => L[k].t.split(' '), show = (k) => () => el('span', { class: 'big' }, words(k)), box = el('div'); host.append(box);
  return staff(box, { ...base(G, 'tune'), start: 'MH', moved: 'That is a new tune. Sing it to see if one of our phrases has it.', none: 'None of the three phrases here has that tune. Touch a “?” to hear one that does.', lead: 'Touch a “?” to hear a tune. Then move the notes into the rings and sing it.', all: 'You found all three. “Me” is high after {pa} and after {lù}. But {fún} is already high, and after it “me” stays in the middle.', words: [
    { tune: 'MH', yo: L.pa_mi.t, syl: syl('pa_mi'), en: 'kill me, as hunger does', get audio() { return L.ebi_mi.audio; }, pic: () => draw(hunger()), show: show('pa_mi'), note: 'You hear this at the end of the hunger sentence.' },
    { tune: 'LH', yo: L.lu_mi.t, syl: syl('lu_mi'), en: 'hit me', get audio() { return L.hit.audio; }, pic: () => el('img', { src: file('content/img/lu_beat.webp'), alt: '' }), show: show('lu_mi'), note: 'You hear this in {Ó lù mí.} It means “he or she hit me”.' },
    { tune: 'HM', yo: L.fun_mi.t, syl: syl('fun_mi'), en: 'give me', get audio() { return L.fun_mi.audio; }, pic: () => el('img', { src: file('content/img/fun_mi_give_me.webp'), alt: '' }), show: show('fun_mi'), note: 'Here “me” is in the middle: {mi}.' }] });
}

/** The lamp again, on five more. */
export const more = (host, G) => lamp(host, { ...base(G, 'more'), scenes: [
  { id: 'knee', en: 'sore knee', figures: [me(['ok', 'sad']), { en: 'my knee', show: () => round('art/say_trip_b.png', '430%', '64% 84%') }], sides: [english('have a sore knee.', 'In English you have a sore knee. Tap the lamp to see what goes first in Yorùbá.'), yoruba('knee', { en: 'My knee hurts.', fresh: ['orúnkún', 'mi', 'dùn'], tell: 'The knee is the one hurting me, so it goes first. “My” comes after the knee, and it is spelled like the “me” in “give me”.' })] },
  { id: 'angry', en: 'angry', figures: [me(['ok', 'angry']), { en: 'my inside', show: () => tummy('angry') }], sides: [english('am angry.', 'Tap the lamp to see what goes first in Yorùbá.'), yoruba('angry', { en: 'I’m angry.', fresh: ['inú', 'bí'], tell: 'It is my own inside that does this to me. {bí} is about anger only when it comes together with {inú}.' })] },
  { id: 'scared', en: 'scared', figures: [me(['ok', 'wow']), { en: 'fear', show: () => draw(fear()), lit: (n, on) => n.closest('.art').classList.toggle('busy', on) }], sides: [english('am scared.', 'Tap the lamp to see what goes first in Yorùbá.'), yoruba('scared', { en: 'I’m scared.', fresh: ['ẹ̀rù', 'bà'], tell: 'Word for word, that is “fear is-hitting me”. It is a different “hit” from {lù}, which is for hitting somebody.' })] },
  { id: 'well', en: 'feeling well', figures: [me(['ok', 'happy']), { en: 'my body', show: () => round('art/where_kid.png', 'auto 104%', '50% 50%') }], sides: [english('am feeling well.', 'Tap the lamp to see what goes first in Yorùbá.'), yoruba('well', { en: 'I am feeling well.', fresh: ['ara', 'yá', 'dáadáa'], tell: 'My body goes first, but this time it isn’t doing anything to me. It is simply healthy, so there is no “me” at the end, and no {ń}.' })] },
  { id: 'happy', en: 'happy', figures: [me(['ok', 'happy']), { en: 'my inside', show: () => tummy('happy') }], sides: [english('am happy.', 'Tap the lamp to see what goes first in Yorùbá.'), yoruba('happy', { en: 'I’m happy.', fresh: ['dùn'], tell: 'When I am happy, my inside is sweet. It isn’t doing anything to me, so there is no “me” at the end.' })] }] });
const tummy = (mood) => draw(inside().replace('viewBox="0 0 320 330"', 'viewBox="90 144 140 140"').replace('data-mood="happy"', `data-mood="${mood}"`), 'art tum');

/** What you do, you do: "I" goes first, on the train. Three sentences, one after the other. */
export function supper(host, G) {
  const cars = (k, en) => L[k].t.replace(/\.$/, '').split(' ').map((t, i) => ({ text: t, en: en[i], at: L[k].time[i][0], colour: { d: YELLOW, v: GREEN, m: BLUE }[L[k].r[i]] })), box = el('div'), at = el('div', { class: 'pc-row' }); host.append(box, at);
  const S = [
    { k: 'want', en: ['I', 'want', 'eat'], story: 'She is hungry, and the food is ready.', fresh: ['mo', 'fẹ́', 'jẹun'], yes: 'She is the one who wants something, so {mo}, “I”, goes first.' },
    { k: 'eaten', en: ['I', 'already', 'eat'], story: 'A little later, her plate is empty.', fresh: ['ti'], yes: 'The eating is something she did, so {mo} goes first again. “I already eat” is how you say “I have eaten”.' },
    { k: 'well', en: ['body', 'my', 'is healthy', 'well'], story: 'And now she tells us how she feels.', yes: 'This is how she feels, so now her body goes first.' }]; let T = null, n = -1;
  const next = () => { n = (n + 1) % S.length; const s = S[n]; T?.destroy(); at.replaceChildren(); box.replaceChildren(...[el('p', { class: 'story' }, `${s.story} “${L[s.k].en}”`), s.fresh ? news(s.k, s.fresh) : null, el('div')].filter(Boolean)); T = train(box.lastChild, { words: byText, line: { audio: L[s.k].audio }, cars: cars(s.k, s.en), picture: () => group(['girl'], { w: 96, h: 78, face: n ? 'joy' : 'sad' }), lead: 'Listen, then put the carriages in the order you hear.', yes: s.yes, after: () => sentence(s.k), onDone: () => { G.done.add('supper' + n); at.replaceChildren(btn('go', { onclick: next }, n < S.length - 1 ? 'What she says next' : 'Start again')); } }); };
  next(); return { get train() { return T; }, get n() { return n; }, destroy: () => T.destroy() };
}

/** The last round: a drive. Who goes first? */
export function drive(host, G) {
  const opt = (k, label, colour, on) => ({ id: k, label, colour, on, show: () => yo(L[k].t, L[k].t.length > 5 ? 'long' : '') }), I = opt('mo', 'I', '#a33a2a', '#fff'), first = (k, label) => opt(k, label, YELLOW, '#211c1b'), pic = (n) => () => { const x = n(); return x.matches('canvas') ? x : el('span', { class: 'pic' }, x); };
  const Q = [
    ['ebi_mi', 'I am hungry.', first('ebi', 'hunger'), 0, () => draw(hunger()), 'Yes, the hunger goes first, and it does something to you.', 'Being hungry is something you feel, so “I” doesn’t go first. The hunger does.'], ['want', 'I want to eat.', first('ebi', 'hunger'), 1, () => group(['girl'], { w: 150, h: 150 }), 'You are the one who wants to eat, so “I” goes first.', 'Hunger may be the reason, but you are the one who wants to eat, so “I” goes first.'],
    ['knee', 'My knee hurts.', first('orunkun', 'knee'), 0, () => round('art/say_trip_b.png', '430%', '64% 84%'), 'Yes, the knee goes first, because it is the one hurting you.', 'You feel the pain, but the knee is the one hurting you, so the knee goes first.'], ['well', 'I am feeling well.', first('ara', 'body'), 0, () => group(['pal'], { w: 150, h: 150, face: 'joy' }), 'Yes, your body goes first.', 'This is about how you feel, so “I” doesn’t go first. In Yorùbá you say how your body is.'],
    ['eaten', 'I have eaten.', first('ebi', 'hunger'), 1, () => group(['brother'], { w: 150, h: 150, face: 'joy' }), 'Eating is something you did, so “I” goes first.', 'The hunger is gone. This is about something you did yourself, so “I” goes first.']];
  return rally(host, { ...base(G, 'drive'), next: 'Drive on', again: 'Drive it again', end: 'You knew what goes first all five times. When you want to say how you feel, start with the feeling or the part of your body.', asks: Q.map(([k, en, o, mine, show, yes, no], i) => ({ picture: pic(show), here: `“${en}” Who or what goes first?`, options: i % 2 ? [I, o] : [o, I], right: mine ? 'mo' : o.id, yes, no: no + ' Here it is again.', say: { audio: L[k].audio } })) });
}
/** What to take away. */
export function end(host) { host.append(el('div', { class: 'keepers' }, ...[['ebi_mi', 'I am hungry.'], ['well', 'I am feeling well.'], ['want', 'I want to eat.']].map(([k, en]) => sentence(k, { en, hear: true })))); return { destroy() { host.replaceChildren(); } }; }

// The beats of the lesson: each is a piece of the site's own (engine/pieces/) with this page's words in it. What the pieces say in English is here; every Yorùbá form is in words.json.
import { mount as staff } from '../../engine/pieces/tonestaff.js';
import { mount as bricks } from '../../engine/pieces/wordblocks.js';
import { mount as train } from '../../engine/pieces/wordtrain.js';
import { mount as theatre } from '../../engine/pieces/theatre.js';
import { mount as windows } from '../../engine/pieces/windows.js';
import { mount as rally } from '../../engine/pieces/rally.js';
import { group, portrait } from '../../engine/pieces/people.js';
import { media } from '../../engine/media.js';
import { el, mute, muteOf, yo } from './ui.js';
import { ese, eseSound } from './ese.js';
import { news, sentence, thanksWords, words } from './words.js';
const kitPic = (f) => el('img', { src: media(new URL('../../content/' + f, import.meta.url).href), alt: '' }), O = '#dba02c', E = '#27609c';
const thanks = (w) => () => el('span', { class: 'big' }, thanksWords(w));
const base = (G, name) => ({ words: (t) => words(t), onDone: () => G.done.add(name) });

/** Who is thanked decides the first word. One row of the theatre: only who. */
export function who(host, G) {
  const { W } = G, elder = 'only one person, but your elder, so {ẹ}', WHY = { friend: 'One person your own age, so {o}.', brother: 'One person, and younger than you, so {o}.', gran: `Your grandmother is ${elder}.`, teacher: 'Your teacher is one person, and senior to you, so {ẹ}. It is not only about age.', two: 'They are not elders, but there are two of them, so {ẹ}.', aunts: 'Two people, and both of them your elders, so {ẹ}.' }, one = ['friend', 'brother'], elders = ['gran', 'teacher'];
  return theatre(host, { ...base(G, 'who'), start: ['friend'], rows: [{ id: 'who', label: 'Who are you thanking?', plain: true, picks: [{ id: 'friend', en: 'your friend', people: ['friend'] }, { id: 'gran', en: 'your grandmother', people: ['gran'] }, { id: 'two', en: 'two of your friends', people: ['friend', 'pal'] }, { id: 'brother', en: 'your little brother', people: ['brother'] }, { id: 'teacher', en: 'your teacher', people: ['teacher'] }, { id: 'aunts', en: 'your aunties', people: ['aunt', 'aunt2'] }] }],
    cell: (id) => { const mine = one.includes(id), w = mine ? W.ose : W.ese; return { yo: w.yo, ...(mine ? { audio: w.audio } : ese()), show: thanks(w), hear: mine ? undefined : () => eseSound(), why: WHY[id], act: 'joy', extra: mine ? undefined : () => el('div', { style: 'margin-top:8px' }, sentence(W.help, { keys: ['fún', 'ìrànlọ́wọ́', 'yín'] })) }; },
    tasks: [{ text: 'Can you find one person, alone, who gets {ẹ ṣé}?', ok: (id) => elders.includes(id), no: (id) => (one.includes(id) ? 'That one gets {o ṣé}.' : 'There are two of them. One person, alone.') }, { text: 'Now {ẹ ṣé} again, with no elder there.', ok: (id) => id === 'two', no: (id) => (one.includes(id) ? 'That one gets {o ṣé}.' : 'That is an elder. Who else gets {ẹ}?') }, { text: 'And {o ṣé}, to somebody who is not your own age.', ok: (id) => id === 'brother', no: (id) => (id === 'friend' ? 'Your friend is your own age. Who is younger?' : 'That is {ẹ ṣé}. Who is younger than you?') }], done: 'That is the whole rule. Thank anybody you like.' });
}
/** The tune: two notes on the staff, nine tunes, and Femi's voice drawn through them. */
export function tune(host, G) {
  const { W, T } = G, EN = { fila_hat: 'cap', aga_chair: 'chair', keke_bicycle: 'bicycle', keru_carry_load: 'to carry a load', fun_mi_give_me: 'give me', kele_quietly: 'quietly', ekun_leopard: 'leopard', erin_elephant: 'elephant', o_se_thank_you: 'thank you, to one friend' }, NOTE = { o_se_thank_you: `{${W.ese.yo}} has this tune too.`, fun_mi_give_me: '{fún} is “give” here, and {mi} is “me”. The word for “for” is spelled the same way.' };
  return staff(host, { ...base(G, 'tune'), start: 'MH', follow: W.ose.yo, speaker: 'Femi', onFollow: () => G.done.add('along'), lead: 'Press Sing it, and see Femi’s voice.', all: 'All nine. Two beats can make nine tunes and no more, and here is a word for each.',
    words: T.map((w) => ({ ...w, en: EN[w.id], note: NOTE[w.id], pic: () => (w.id === 'o_se_thank_you' ? portrait('friend', 'joy') : kitPic(w.img)), show: () => el('span', { class: 'big' }, words(w.yo, { as: w.id === 'fun_mi_give_me' ? { 'fún': 'fún:give' } : {} })) })) });
}
/** What it is made of, in bricks; and then the same small words at work, on the train. */
export function pull(host, G) {
  const { W } = G, a = el('div'), b = el('div', { class: 'second' }), Q = W.goodjob, c = Q.tokens.map((t) => t.replace(/\.$/, '')), EN = ['you', 'do', 'work', 'that is', 'good'];
  const seun = { yo: W.seun.yo, en: 'act kindly, do a good deed', audio: W.seun.audio, colour: '#a33a2a', tell: `{${W.seun.yo}} is to act kindly, to do a good deed. In the thanks it is cut short: the letters crossed out are not said. Said in full it is {${W.oseun.yo}}, a longer thank you, which nobody has recorded for us yet.`, apart: `{${W.seun.yo}} was itself two words: {${W.se.yo}}, do, and {${W.ohun.yo}}, thing. The letters crossed out were lost when the two joined. Together they mean more than “do a thing”.`, parts: [{ yo: W.se.yo, en: 'do', audio: W.se.audio, colour: '#23523a', tell: '' }, { yo: W.ohun.yo, en: 'thing', audio: W.ohun.audio, colour: '#8a4c86', hear: () => muteOf(W.ohun.yo) }] };
  host.append(a, b); b.append(el('h3', {}, `“${Q.gloss}”`), el('p', {}, 'It begins with the same “you” and “do”. Couple the two missing carriages.'), news(['ṣe', 'iṣẹ́', 'tó', 'dára']));
  const B = bricks(a, { ...base(G, 'pull'), lead: 'Touch a brick, and it comes away.', whole: `{${W.ose.yo}}: you, act kindly. So the thanks is about what the other person has done.`, word: { yo: W.ose.yo, audio: W.ose.audio, parts: [{ yo: W.o.yo, en: 'you, one person', audio: W.o.audio, colour: O, tell: `{${W.o.yo}} is you.`, hear: () => muteOf(W.o.yo) }, seun] } });
  const Tr = train(b, { ...base(G, 'goodjob'), line: Q, colour: '#27609c', given: [2, 3, 4], cars: c.map((t, i) => ({ text: t, en: EN[i], at: Q.times[i][0], colour: i === 0 ? O : i === 1 ? '#23523a' : undefined })), picture: () => group(['friend'], { w: 96, h: 78, face: 'joy' }), lead: 'Listen. Which one comes first?', yes: `Word for word: you did work that is good. {${W.se.yo}} itself does not change to say “did”.`, after: () => sentence(Q, { hear: false }) });
  return { bricks: B, train: Tr, destroy() { B.destroy(); Tr.destroy(); } };
}
/** The same ẹ with other things to say: the theatre again, with its second row. Then the windows, for the ear. */
export function pair(host, G) {
  const { W } = G, a = el('div'), b = el('div', { class: 'second' }); host.append(a, b); b.append(el('h3', {}, 'Who is Femi talking to?'), el('p', {}, 'Listen to how it begins.'));
  const SAY = { thanks: { en: 'Thank you', act: 'joy' }, sit: { en: 'Sit down', act: 'sit' }, hello: { en: 'Hello', act: 'wave' } }, friend = { thanks: [W.ose, '{o} is “you”, one person. A thank you always has a “you” in front.'], sit: [W.sit, 'To a friend you only say {jókòó}, sit down. As in English, there is no “you” in it.', 'jókòó'], hello: [W.nle, 'To a friend you only say {ǹlẹ́}, hello.', 'ǹlẹ́'] };
  const respect = { thanks: (n) => [W.ese, `{ẹ} takes the place of {o}, ${n}.`], sit: (n) => [W.sitdown, `{ẹ} goes in front of {jókòó}, sit down, ${n}. It is respectful, so in English we write “please sit down”.`, 'jókòó'], hello: (n) => [W.enle, `{ẹ} goes in front of {ǹlẹ́}, hello, ${n}.`, 'ǹlẹ́'] }, N = { gran: 'because she is your elder', three: 'because there are three of them' };
  const A = theatre(a, { ...base(G, 'pair'), start: ['friend', 'sit'], rows: [{ id: 'who', label: 'Who is there?', picks: [{ id: 'friend', en: 'your friend', people: ['friend'] }, { id: 'gran', en: 'your grandmother', people: ['gran'] }, { id: 'three', en: 'three children', people: ['pal', 'girl', 'brother'] }] }, { id: 'say', label: 'What do you say?', picks: Object.entries(SAY).map(([id, x]) => ({ id, en: x.en })) }],
    cell: (p, s) => { const [w, why, isNew] = p === 'friend' ? friend[s] : respect[s](N[p]), cut = w === W.ese; return { yo: w.yo, ...(cut ? ese() : { audio: w.audio }), hear: cut ? () => eseSound() : undefined, show: () => el('span', { class: 'big' }, w === W.ose || cut ? thanksWords(w) : p === 'friend' ? words(w.yo) : words(w.yo, { lead: 't-e' })), why, isNew, act: SAY[s].act }; },
    tasks: [{ text: 'Your grandmother has been standing a long time. Offer her a seat.', ok: (p, s) => p === 'gran' && s === 'sit' }, { text: 'Three children are at the door. Say hello to all of them.', ok: (p, s) => p === 'three' && s === 'hello' }, { text: 'They have brought you mangoes. Thank them.', ok: (p, s) => p === 'three' && s === 'thanks' }], done: 'All said, and all of them with {ẹ}. Try anything you like.' });
  const F = { id: 'friend', people: ['friend'], en: 'one friend' }, GR = { id: 'gran', people: ['gran'], en: 'an elder' }, TE = { id: 'teacher', people: ['teacher'], en: 'an elder' }, TH = { id: 'three', people: ['pal', 'girl', 'brother'], en: 'a group' }, own = (p, item) => ({ ...p, own: item }), said = (w, o = {}) => () => sentence({ ...w, gloss: o.en ?? w.gloss }, { hear: false, ...o });
  const none = 'Listen once more. There is an {ẹ} at the front, so it is not for one friend.', first = 'Listen once more. It begins with {o}, so it is for one friend.';
  const Z = windows(b, { ...base(G, 'ear'), lead: 'Press Listen, then touch a window.', asks: [
    { line: W.sitdown, right: 'gran', panes: [own(F, W.sit), GR], yes: 'Right. It began with {ẹ}.', no: none, after: said(W.sitdown) },
    { line: W.ose, right: 'friend', panes: [F, own(TH, ese())], yes: 'Right. It began with {o}.', no: first, after: said(W.ose, { en: 'Thank you.' }) },
    { line: W.nle, right: 'friend', panes: [own(TH, W.enle), F], yes: 'Right. There was no {ẹ} in front.', no: 'Listen once more. It goes straight to {ǹlẹ́}, with no {ẹ} in front, so it is for one friend.', after: said(W.nle, { en: 'Hello.' }) },
    { line: { audio: W.morning.audio, cut: W.morning.cuts.line }, right: 'teacher', panes: [F, TE], yes: 'Right. {ẹ} again. He is one man, but an elder.', no: none, after: said(W.morning, { keys: ['káàárọ̀', 'bàbá'] }) },
    { line: W.goodjob, right: 'friend', panes: [F, GR], yes: 'Right. It began with {o}, so it is for one friend.', no: first, after: said(W.goodjob) },
    { line: W.hello, right: 'three', panes: [TH, own(F, W.nle)], yes: 'Right. {ẹ} in front, for a whole group.', no: none, after: said(W.hello, { keys: ['gbogbo', 'yín:you'], as: { 'yín': 'yín:you' } }) },
    { line: W.help, right: 'gran', panes: [own(F, W.ose), GR], yes: 'Right. That is your {ẹ ṣé}, in a whole sentence. And that was the last one.', no: none, after: said(W.help) }] });
  return { theatre: A, windows: Z, destroy() { A.destroy(); Z.destroy(); } };
}
/** The new year sentence on the word train, and what they can say back. */
export function year(host, G) {
  const { W } = G, Q = W.newyear, t = Q.tokens, CARS = [[0, 0, 'we', Q.cuts.a], [1, 1, 'give thanks', Q.cuts.dupe], [2, 3, 'to God'], [4, 4, 'for'], [5, 6, 'the new year', Q.cuts.odun_tuntun]], box = el('div'); host.append(news(['lọ́wọ́', 'ọlọ́run', 'ọdún', 'tuntun']), box, el('div', { class: 'panel say-back second', 'data-new': W.kotope.yo }, el('h3', {}, 'What they can say back'), el('div', { class: 'row' }, words(W.kotope.yo, { cls: 'large' }), mute()), el('p', {}, '“You’re welcome, don’t mention it.”'), news(['kò', 'tọ́pẹ́']), el('p', { class: 'small' }, 'From Wiktionary. No speaker has confirmed it yet.')));
  return train(box, { ...base(G, 'year'), line: Q, colour: '#a33a2a', cars: CARS.map(([a, b, en, cut]) => ({ text: t.slice(a, b + 1).join(' ').replace(/\.$/, ''), en, cut, at: Q.times[a][0] })), picture: () => group(['aunt', 'gran'], { w: 96, h: 78 }), lead: `“${Q.gloss}” Listen. Which piece comes first?`, yes: 'That is the whole sentence.', after: () => sentence(Q, { hear: false }) });
}
/** The last round: a drive past everybody who has done something for you. */
export function party(host, G) {
  const { W } = G, COME = [
    { who: ['friend'], gift: 'osan_orange', here: 'Your friend has brought you oranges.', yes: 'One friend: {o ṣé}.', no: 'One person, and your own age. For her it is {o}. Here she is again.' },
    { who: ['gran'], gift: 'iresi_rice', here: 'Your grandmother has cooked rice for you.', yes: 'One person, and your elder: {ẹ ṣé}.', no: 'One person, but she is your elder. For her it is {ẹ}. Here she is again.' },
    { who: ['brother'], gift: 'ball', here: 'Your little brother wants you to have his ball.', yes: 'He is younger than you: {o ṣé}.', no: 'One person, and younger than you. For him it is {o}. Here he is again.' },
    { who: ['aunt', 'aunt2'], gift: 'folded', here: 'Your aunties have brought you cloth.', yes: 'Two people, and both your elders: {ẹ ṣé}.', no: 'There are two of them, and they are your elders. For them it is {ẹ}. Here they are again.' },
    { who: ['teacher'], gift: 'buredi_bread', here: 'Your teacher has come with bread.', yes: 'Your teacher is senior to you: {ẹ ṣé}.', no: 'He is your teacher, so he is senior to you. For him it is {ẹ}. Here he is again.' },
    { who: ['girl'], gift: 'ogede_banana', here: 'Your classmate has saved you bananas.', yes: 'One person your own age: {o ṣé}.', no: 'One person, and your own age. For her it is {o}. Here she is again.' },
    { who: ['friend', 'pal'], gift: 'ibepe_papaya', here: 'Two of your friends have cut up a papaya for you.', yes: 'They are your age, but there are two of them: {ẹ ṣé}.', no: 'They are your friends, but there are two of them, so it is {ẹ}. Here they are again.' }], RIGHT = 'oeoeeoe', SIDE = [0, 0, 1, 1, 0, 0, 1];
  const opt = { o: { id: 'o', label: 'thank you, to one friend', colour: O, on: '#211c1b', show: () => yo(W.ose.yo) }, e: { id: 'e', label: 'thank you, to an elder or a group', colour: E, on: '#fff', show: () => yo(W.ese.yo) } };
  return rally(host, { ...base(G, 'party'), next: 'Who is next?', again: 'Drive it again', end: 'You have thanked every one of them.', asks: COME.map((c, i) => ({ here: c.here, yes: c.yes, no: c.no, picture: () => group(c.who, { w: 150, h: 150, holds: c.gift }), right: RIGHT[i], options: SIDE[i] ? [opt.e, opt.o] : [opt.o, opt.e], get say() { return RIGHT[i] === 'o' ? { audio: W.ose.audio } : ese(); } })) });
}

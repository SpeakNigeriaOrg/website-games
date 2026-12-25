// The beats of the lesson: each but the first (pull.js) is a piece of the site's own, engine/pieces/, with this page's words in it.
import { mount as smallword } from '../../engine/pieces/smallword.js';
import { mount as staff } from '../../engine/pieces/tonestaff.js';
import { mount as train } from '../../engine/pieces/wordtrain.js';
import { mount as rally } from '../../engine/pieces/rally.js';
import { group } from '../../engine/pieces/people.js';
import { el } from '../../engine/pieces/base.js';
import { media } from '../../engine/media.js';
import { COLOUR } from './data.js';
import { L, hear, news, words } from './words.js';
const base = (G, name) => ({ words, onDone: () => G.done.add(name) }), of = (id, small, en) => ({ id, small, en, colour: COLOUR[small] });
const FE = of('fe', 'fẹ́', 'want to'), TI = of('ti', 'ti', 'already'), N = of('n', 'ń', '-ing, now'), MA = of('ma', 'má', 'don’t'), line = (k, at, state, why, isNew) => ({ ...L[k], at, state, why, isNew });

/** fẹ́ and ti: the plate obeys. Then by ear, with other children. */
export function plate(host, G) {
  const want = () => line('wantEat', 1, 'before', '{mo} is “I” and {fẹ́} is “want to”. The plate is still full.', 'mo fẹ́'), ate = (k) => line(k, 1, 'after', '{mo} is “I” and {ti} is “already”. The plate is empty.', 'mo ti');
  return smallword(host, { ...base(G, 'plate'), sides: [FE, TI], start: { side: 'fe' }, scenes: [[3, 'ateA'], [6, 'ateA'], [2, 'ateB'], [5, 'ateA']].map(([kid, k]) => ({ id: 'k' + kid, en: 'eat', hidden: kid !== 3, picture: { kid, action: 'eat' }, lines: { fe: want(), ti: ate(k) } })),
    tasks: [['k6', 'ti'], ['k5', 'fe'], ['k2', 'ti']].map(([scene, side]) => ({ scene, side, ear: true, text: 'Who is speaking?', no: side === 'ti' ? 'Listen for {ti}, just before {jẹun}.' : 'Listen for {fẹ́}, just before {jẹun}.' })), turn: 'Now by ear', done: 'That was all three, only by ear.' });
}
/** All four, wherever somebody has recorded a sentence; then four pictures with the small word missing. */
export function bench(host, G) {
  const child = '{ọmọ} is child, and {náà}, “the”, comes after it. {ṣeré} is play.', S = { play: { fe: line('wantPlay', 1, 'before', '{mo} is “I”, and {ṣeré} is play. Not yet!', 'mo ṣeré'), n: line('playing', 2, 'during', child, 'ọmọ náà ṣeré') }, cry: { n: line('baby', 3, 'during', '{ọmọ ọwọ́} is a baby, and {náà} is “the”. {sunkún} is cry.', 'ọmọ ọwọ́ náà sunkún'), ma: line('dontCry', 0, 'held', '{sunkún} is cry. You say this to one person.', 'sunkún') }, eat: { fe: line('wantEat', 1, 'before', '{mo} is “I” and {fẹ́} is “want to”. The plate is still full.', 'mo fẹ́'), ti: line('ateA', 1, 'after', '{mo} is “I” and {ti} is “already”. The plate is empty.', 'mo ti') } };
  const no = (look) => ({ fe: '{fẹ́} is for something you want to do. ' + look, ti: '{ti} is for something done already. ' + look, n: '{ń} is for something going on. ' + look, ma: '{má} tells somebody not to. ' + look });
  return smallword(host, { ...base(G, 'bench'), sides: [FE, TI, N, MA], start: { scene: 'play', side: 'fe' }, scenes: [{ id: 'play', en: 'play', picture: { kid: 6, action: 'play' }, lines: S.play }, { id: 'cry', en: 'cry', picture: { kid: 2, action: 'cry' }, lines: S.cry }, { id: 'eat', en: 'eat', picture: { kid: 3, action: 'eat' }, lines: S.eat }],
    turn: 'Fill the gap', done: 'Four small words, and not one verb has changed.', tasks: [{ scene: 'play', side: 'n', text: '“The child is playing.” {ọmọ náà} is the child, {ṣeré} is play.', no: no('The ball was bouncing.') }, { scene: 'eat', side: 'fe', no: no('But that plate was full.') }, { scene: 'cry', side: 'ma', text: '“Don’t cry.” {sunkún} is cry.', no: no('But somebody was being told to stop.') }, { scene: 'eat', side: 'ti', no: no('But that plate was empty.') }] });
}
/** mo before each of three small words, on the staff. */
export function dip(host, G) {
  const tile = (t) => () => el('b', { class: 'face', lang: 'yo', style: `background:${COLOUR[t]}` }, t), row = (tune, syl, k, en, small, note, list) => ({ tune, syl, yo: syl.join(' '), en, note, audio: L[k].audio, pic: tile(small), show: () => el('div', { 'data-new': list?.join(' ') }, words(L[k].yo, 'whole'), list ? news(list) : null) });
  return staff(host, { ...base(G, 'dip'), start: 'MH', lead: 'Press Sing it. Then slide the first note down.', moved: 'Sing it, and see which small word goes there.', none: 'None of our small words goes with {mo} like that.', all: 'Only {ń} pushes {mo} down.', words: [row('MH', ['Mo', 'fẹ́'], 'wantEat', L.wantEat.en, 'fẹ́', '{mo} stays in the middle.'), row('LH', ['Mò', 'ń'], 'ibadan', L.ibadan.en, 'ń', 'Before {ń} it drops low: {mò}.', ['lọ', 'sí', 'ibìkan', 'ní', 'ìbàdàn']), row('MM', ['Mo', 'ti'], 'ateA', L.ateA.en, 'ti', '{mo} stays in the middle.')] });
}
/** Tomorrow, on the train. */
export function go(host, G) {
  const Q = L.tomorrow, t = Q.yo.replace(/\.$/, '').split(' '), EN = ['I will', 'go', 'to', 'market', 'tomorrow'], own = (i) => (Q.times[i][2] >= .5 ? Q.times[i].slice(0, 2) : null); host.append(news(['màá', 'sí', 'ọjà', 'lọ́la'])); const box = host.appendChild(el('div'));
  return train(box, { ...base(G, 'go'), line: Q, colour: '#27609c', cars: t.map((text, i) => ({ text, en: EN[i], cut: own(i), at: Q.times[i][0], colour: i === 1 ? '#b3202c' : undefined })), picture: () => group(['aunt'], { w: 96, h: 78 }), lead: `“${Q.en}” Listen. Which piece comes first?`, yes: 'The whole of tomorrow, and {lọ} is as it always was.', after: () => el('div', { class: 'sent' }, words(Q.yo)) });
}
/** Nothing in front: it happened, or it is so. */
export function nothing(host, G) {
  const pic = (id) => () => el('img', { src: media(new URL('../../content/' + L.img[id], import.meta.url).href), alt: '' }), sign = (t) => () => el('span', { class: 'sign' }, t), OPT = [{ id: 'did', label: 'It happened', show: sign('It happened'), colour: '#fbf4e2' }, { id: 'is', label: 'It is so now', show: sign('It is so now'), colour: '#c5ecd8' }];
  const row = (k) => el('div', { class: 'row' }, words(L[k].yo, 'whole'), hear(L[k], 'Hear')), ask = (k, img, right, list, yes, no) => ({ picture: pic(img), here: () => el('div', { 'data-new': list.join(' ') }, row(k), news(list)), options: OPT, right, say: L[k], yes: () => el('div', { 'data-new': list.join(' ') }, row(k), el('p', {}, `“${L[k].en}” ${yes}`)), no: () => el('div', { 'data-new': list.join(' ') }, row(k), el('p', {}, no)) });
  const did = 'Buying is something you do. With nothing in front, it is done.', is = 'That is not something anybody does. It says what the cloth is like.';
  return rally(host, { ...base(G, 'nothing'), next: 'Next', end: 'Nothing in front, and still you knew.', asks: [ask('shoes', 'bata_shoe', 'did', ['mo', 'ra', 'bàtà', 'tuntun'], 'They are bought.', did), ask('cloth', 'aso_cloth', 'is', ['aṣọ', 'náà', 'lẹ́wà'], 'It is like that now.', is), ask('dirty', 'o_doti_dirty', 'is', ['aṣọ', 'náà', 'dọ̀tí'], 'It is like that now.', is), ask('clothes', 'aso_cloth', 'did', ['a', 'ra', 'aṣọ', 'tuntun'], 'They are bought.', did)] });
}
/** What to take away. */
export function end(host) {
  host.append(el('div', { class: 'keepers' }, ...['wantEat', 'ateA', 'playing', 'dontCry'].map((k) => el('div', { class: 'keep' }, words(L[k].yo), el('span', { class: 'en' }, L[k].en), hear(L[k], 'Hear', 'quiet'))))); return {};
}

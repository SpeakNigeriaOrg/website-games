// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/first-forms.md, which says where each
// form was copied from. All the prose of the page is in this file. What we understand about the subject, and why the page is told in this order: plan/prototypes/first-meaning.md.
//   node dev/games/yoruba/first/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/first/build.mjs --check    changes nothing; fails if anything is out of date
import assert from 'node:assert/strict';
import { kit, low, nfc, write } from '../looks/page_kit.mjs';
const { SAY, X, s, has, learn, prose, yo, joined, grows, plain, block, known } = kit('first-forms.md');
/** one sentence as the pictures show it: [what is said before it], small word, the word in front | ni or kọ́ | what both people know. All of it together stands in the sources */
const F = (en, front, ni, rest = '', o = {}) => { const all = [o.before, o.pre, front, ni && o.glued ? ni + o.glued : ni, rest].filter(Boolean).join(' '); assert(o.wrong || has(all), `${all} is not in first-forms.md`); if (!o.wrong) learn(all); return { en: [].concat(en), front: nfc(front), ni: nfc(ni ?? ''), rest: nfc(rest), yo: nfc(all), ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? nfc(v) : v])) }; };
const only = (en) => ({ en: [].concat(en), yo: '', front: '', ni: '', rest: '' }); // something that is told in English only
// ---- the pictures. act: what the reader does; row: what somebody says
const again = 'See it again';
const T = {
  pot: { undo: again, beats: [
    { act: 'Roll the ball', ms: 2600, row: null },
    { act: 'Touch Màmá', ms: 900, row: F('Was it you who broke it?', 'ìwọ', 'lo', 'fọ́ ọ', { pre: 'Ṣé', ask: 1 }) },
    { act: 'Touch Kẹ́hìndé', ms: 800, row: F('It wasn’t me.', 'Èmi', 'kọ́') },
    { act: 'Touch her again', ms: 900, row: F('It was Táíwò.', 'Táíwò', 'ni') }] },
  wash: { undo: again, beats: [
    { act: 'Splash the water', ms: 1100, row: F('What are you doing?', 'Kí', 'lò', 'ń ṣe', { ask: 1 }) },
    { act: 'Touch Táíwò', ms: 1300, row: F('I’m washing clothes, that’s all.', 'Mo ń fọṣọ', 'ni') },
    { act: 'Touch the ball behind him', ms: 1300, row: F('It was the goat.', 'Ewúrẹ́', 'ni') },
    { act: 'Look at the goat', ms: 1700, row: F('Do I look like a fool?', 'mo jọ òmùgọ̀', 'ni', '', { pre: 'Ṣé', ask: 1 }) }] },
  me: { undo: again, beats: [
    { act: 'Put “mo” in front of “ni”', ms: 2300, row: F('“Mo” cannot stand there.', 'mo', 'ni', '', { wrong: 1, slide: 1 }) },
    { act: 'Put “èmi” there', ms: 1100, row: F('It was me.', 'Èmi', 'ni') },
    { act: 'Let him finish', ms: 1500, row: F('I am the one who broke it.', 'Èmi', 'ni', 'mo fọ́ ọ') }] },
  garden: { undo: again, beats: [
    { act: 'Touch the man', ms: 1000, row: only('He points to the woman.') },
    { act: 'Touch the woman', ms: 1500, row: F('It was the snake that tricked me.', 'Ejò', 'ni', 'ó tàn mí jẹ') }] },
  hair: { undo: again, beats: [
    { act: 'Touch Ọmọlará', ms: 900, row: only('“When will my hair be finished?”') },
    { act: 'Touch Kẹ́hìndé', ms: 800, row: F('Hair?', 'Irun', 'kọ́', '', { part: 1 }) },
    { act: 'Touch her again', ms: 900, row: F('Heaven!', 'ọ̀run', 'ni') }] },
  firm: { undo: again, beats: [
    { act: 'Touch Táíwò', ms: 900, row: only('“It was only a pot.”') },
    { act: 'Touch Màmá', ms: 1800, row: F(['You must listen to what I tell you:', 'I am the one who gave birth to you.'], 'èmi', 'ni', 'mo bí ẹ', { before: 'O gbọdọ̀ gbọ́ ohun tí mo bá sọ fún ẹ' }) }] },
  egg: { undo: again, beats: [
    { act: 'Touch Grandmother', ms: 1400, row: F('Words are eggs:', 'Ẹyin', 'l', '', { glued: 'ọ̀rọ̀' }) },
    { act: 'Let go of the egg', ms: 1300, hand: 1, row: F('if one falls to the ground, it breaks.', 'fífọ́', 'ní', 'ń fọ́', { before: 'bó bá balẹ̀' }) },
    { act: 'Try to pick it up', ms: 1900, hand: 1, row: F('if one falls to the ground, it breaks.', 'fífọ́', 'ní', 'ń fọ́', { before: 'bó bá balẹ̀' }) }] },
  visitor: { undo: again, beats: [
    { act: 'Knock at the gate', ms: 1300, row: F('Who is that?', 'Ta', 'ni', 'yẹn', { ask: 1 }) },
    { act: 'Touch the gate', ms: 1900, row: F('It’s me.', 'Èmi', 'ni') },
    { act: 'Touch Màmá', ms: 1500, row: F('This is my child.', 'Ọmọ mi', 'nìyí') },
    { act: 'Touch the visitor', ms: 1300, row: F('You are a good child.', 'Ọmọ rere', 'ni', 'ẹ́') },
    { act: 'Touch Màmá', ms: 1000, row: F('It isn’t my doing.', 'Èmi náà', 'kọ́') },
    { act: 'Touch her again', ms: 1000, row: F('It is God the King.', 'Ọlọ́run Ọba', 'ni') }] },
  name: { undo: again, beats: [{ act: 'Ask her for her name', ms: 2600, row: null }] }
};
const CHOOSE = {
  bought: { start: 'What does Màmá think of? Touch it', picks: [
    { label: 'Yesterday', row: F('I bought it yesterday.', 'Àná', 'ni', 'mo rà á') },
    { label: 'The hills of Ìdànrè', row: F('I bought it in Ìdànrè.', 'Ìdànrè', 'ni', 'mo ti rà á') }] },
  turn: { start: 'Who gets the next plate? Touch one', picks: [
    { label: 'Táíwò, who has come from the side', row: F('It’s my turn!', 'Èmi', 'ló', 'kàn'), says: 'The girl was next, and she says so. Táíwò goes to the end of the line.' },
    { label: 'The girl at the front of the line', row: only('She was next.'), says: 'Everybody gets a plate in their turn, and nobody has to say anything.' }] }
};
const LAMP = [
  F('Kẹ́hìndé bought cloth at the market.', '', '', 'Kẹ́hìndé ra aṣọ ní ọjà'), F(['It was Kẹ́hìndé', 'who bought cloth at the market.'], 'Kẹ́hìndé', 'ló', 'ra aṣọ ní ọjà'),
  F(['It was cloth', 'that Kẹ́hìndé bought at the market.'], 'Aṣọ', 'ni', 'Kẹ́hìndé rà ní ọjà'), F(['It was at the market', 'that Kẹ́hìndé bought cloth.'], 'Ọjà', 'ni', 'Kẹ́hìndé ti ra aṣọ')];
const ANS = [F('It was Kẹ́hìndé.', 'Kẹ́hìndé', 'ni'), F('It was cloth.', 'Aṣọ', 'ni'), F('It was the market.', 'Ọjà', 'ni')];
const ASK = [F('', 'Ta', 'ló', 'ra aṣọ', { ask: 1 }), F('', 'Kí', 'ni', 'Kẹ́hìndé rà', { ask: 1 }), F('', 'Níbo', 'ni', 'Kẹ́hìndé ti ra aṣọ', { ask: 1 })];
const GATE = [[0, 1], [1, 2], [2, 0]].map(([ok, other]) => ({ ask: ASK[ok], full: LAMP[ok + 1], picks: [{ yo: ANS[ok].yo, ok: 1 }, { yo: ANS[other].yo }], en: ['Who bought cloth? It was Kẹ́hìndé.', 'What did Kẹ́hìndé buy? It was cloth.', 'Where did Kẹ́hìndé buy cloth? At the market.'][ok] }));
const CLOTH = F('Not every cloth is dried in the sun.', 'Gbogbo aṣọ', 'kọ́', 'là ń sá lóòrùn');
const NAMES = [F('It was me.', 'Èmi', 'ni'), F('It wasn’t me.', 'Èmi', 'kọ́'), F('It was Táíwò.', 'Táíwò', 'ni')]; learn('Táíwò kọ́');
// ---- words that grow out of older ones
const N = s('ni', 'it is'), G = {
  lo3: joined(s('ló', 'ni and ó'), [N, s('ó', 'he, she, it')], 'The “i” of {ni} drops out, and its “n” becomes “l”.'),
  lo2: joined(s('lo', 'ni and o'), [N, s('o', 'you')], 'This is the {lo} in Màmá’s question: {Ṣé ìwọ lo fọ́ ọ?}'),
  niyi: joined(s('nìyí', 'this is'), [N, s('èyí', 'this')], 'The “è” drops out. Its low voice stays, and you hear it on the “i” of {ni}.'),
  fifo: joined(s('fífọ́', 'breaking'), [s('fí', 'first sound'), s('fọ́', 'to break')], 'Say the first sound of the verb once more with a high “í”, and then the verb.'),
  omolara: joined(s('Ọmọlará', 'a name'), [s('ọmọ', 'child'), N, s('ará', 'family')], '{ọmọ ni ará}. A child is family.'),
  omolola: joined(s('Ọmọlọlá', 'a name'), [s('ọmọ', 'child'), N, s('ọlá', 'wealth')], '{ọmọ ni ọlá}. A child is wealth.'),
  toluwa: joined(s('Tolúwanimí', 'a name'), [s('ti', 'of'), s('Olúwa', 'the Lord'), N, s('mí', 'me')], '{ti Olúwa ni mí}. I belong to God.')
};
// ---- the page
const told = (r) => (r.yo ? `${yo(r.yo + (r.ask ? '?' : ''))} ${r.en.join(' ')}` : r.en.join(' ')), plainly = (l) => `<div class="nojs answer">${l.filter(Boolean).map((r) => `<p>${told(r)}</p>`).join('')}</div>`;
const look = (scene, key = '', label = '') => `<div class="look" data-scene="${scene}"${key ? ` data-key="${key}"` : ''}${label ? ` role="group" aria-label="${label}"` : ''}></div>`;
const tale = (key) => look('tale', key) + '\n' + plainly(T[key].beats.map((b) => b.row).filter((r, i, all) => !r?.wrong && JSON.stringify(r) !== JSON.stringify(all[i - 1]))), choose = (key) => look('choose', key, CHOOSE[key].start) + '\n' + plainly(CHOOSE[key].picks.map((p) => p.row));
const LONG = [
  ['I', '{mo}', '{èmi}', '{èmi ni mo}, {èmi ló}', '[[Èmi ni mo ra aṣọ tuntun náà.|ex:c2e96ee8]]', 'I am the one who bought that new dress.'],
  ['you', '{o}', '{ìwọ}', '{ìwọ lo}', '{Ṣé ìwọ lo fọ́ ọ?}', 'Was it you who broke it?'],
  ['he, she', '{ó}', '{òun}', '{òun ló}', '{Òun ló ṣe é.}', 'He is the one who made it.'],
  ['we', '{a}', '{àwa}', '{àwa la}', '{Àwa la ó máa wá.}', 'We are the ones who will come.'],
  ['you, to several people or to somebody older', '{ẹ}', '{ẹ̀yin}', '{ẹ̀yin lẹ}', '{Ẹ̀yin lẹ ń kọrin yẹn, àbí?}', 'You are the ones singing that, aren’t you?'],
  ['they, or somebody older', '{wọ́n}', '{àwọn}', '{àwọn ni wọ́n}', '{Àwọn ni wọ́n gbé e jáde fún wa.}', 'They are the ones who brought it out for us.']];
const table = `<div class="answer long"><p class="cols"><span>with a verb</span><span>alone, in front</span><span>with ni</span></p>
${LONG.map(([en, a, b, c, ex, tr]) => `<details open><summary><i>${en}</i><span>${prose(a)}</span><span>${prose(b)}</span><span>${prose(c)}</span></summary><p>${prose(ex)} ${tr}</p></details>`).join('\n')}</div>`;
const PAGE = [
  { part: 1, h: 'It was, it wasn’t: {ni} and {kọ́}' },
  { id: 'not', before: ['Kẹ́hìndé is speaking, so {èmi}, “me”, is Kẹ́hìndé. Put {ni} behind the one who did it and {kọ́} behind the one who didn’t, and see where everybody looks.'], at: [look('signs', '', 'Two names, and ni or kọ́ to put behind each of them'), plainly(NAMES)], after: [
    'When one word matters, English speakers push it up with their voice. In Yorùbá, up and down are part of the word, so a word that is pushed up can turn into something else.',
    'A researcher listened to Americans who were learning Yorùbá, some of them children who heard it at home. They said words high where English would lean on them. [[Owó|kit:owo_money]], money, came out as {ówó}. {Oko}, a farm, came out as {ókó}, which is not a word, or as {òkò}, a stone for throwing.',
    'So let every word keep its own tune, and if one of them matters, bring it to the front.',
    '<a href="../asking/">What {ṣé} does, and how else people ask who broke a pot: Questions in Yorùbá.</a>'], q: 'Màmá’s question and Kẹ́hìndé’s answer are from E. C. Rowlands, <i>Teach Yourself Yoruba</i> (1969). The learners are in Olanike Ola Orie’s study of 2006.' },

  { part: 2, h: 'Explaining yourself: {ni} at the end of a sentence', p: ['Màmá finds Táíwò beside the tub. He is washing a shirt that was dry already. Its pegs are still on it.'] },
  { id: 'end', at: [tale('wash')], after: [
    '{Mo ń fọṣọ} is “I am washing clothes”. Here {ni} stands behind the whole sentence, and it says: this is what it is, there is nothing more to know. People end a sentence in this way when they explain themselves, and so do people who have something to hide.',
    'Then Táíwò blames the goat. But the goat is tied up, and its rope does not reach half way to the tree where the pot stood.',
    'Màmá also puts {ni} behind a whole sentence, but hers is a question. Is that what you think I am? Listen for it at the end of a question from your own mother.',
    'It can be friendly too. [[Ǹlẹ́, ṣé àlàáfíà ni?|ex:5c310a40]] Hello, is all well? <a href="../greetings/#part-8">You answer with the same words.</a>'], q: 'The washing is from Rowlands. Màmá’s question was written for the OpenSLR collection of Yorùbá speech (SLR86, CC BY-SA 4.0). The English is ours.' },

  { part: 3, h: 'It was me: {èmi}, and why not {mo}', p: ['The goat could not have done it, and Táíwò knows that Màmá knows.'] },
  { id: 'me', at: [tale('me')], after: ['You know {mo} for “I”. {Mo} always needs a verb right after it, as in {mo fọ́}, “I broke”. In front of {ni} there is no verb, so “I” has to be a word that can stand alone: {èmi}. Each of these small words has a long partner.'] },
  { id: 'names', h: 'I, you, she, we, they', before: ['Touch a row to see a sentence with it. <a href="../family-words/#part-3">For one older person you say {wọ́n}, “they”.</a>'], at: [table] },
  { id: 'joins', h: '{ló} is {ni} and {ó}', before: ['Many people would say {Èmi ló fọ́ ọ}. It means the same as {Èmi ni mo fọ́ ọ}.'], at: [grows(G, 'lo3', 'lo2')], after: [
    'The same happens in {àwa la} and {ẹ̀yin lẹ}. Before {mo} and {wọ́n} nothing happens, because <a href="../joining/#idea">they do not begin with a vowel</a>.',
    'Elsewhere {ó} means “he” or “she”. Here it only keeps the place in front of the verb, and that is why it can follow “I”, or a whole crowd: {Gbogbo wọn ló pàtẹ́wọ́.} They all clapped.'] },
  { id: 'snake', h: 'It was the snake: {ni ó} in books', before: ['Táíwò was not the first to blame an animal. In the Bible God asks the man and the woman in the garden what they have done.'], at: [tale('garden')], after: ['{Ejò ni} is built like Táíwò’s {Ewúrẹ́ ni}. In books you will often see {ni ó} written out as it is here. When people speak you hear {ló}.'], q: 'The sentences about the pot are from Rowlands. The snake is in Genesis 3:13, in Biblica’s open Yorùbá Bible (CC BY-SA 4.0), and so is “He is the one who made it”. The sentences for “we”, “you” and “they” are from the OpenSLR collection and from people writing online. The English is ours.' },

  { part: 4, h: 'When and where can come first too', p: ['Màmá sits down with the biggest piece in her lap. The pot was almost new.'] },
  { id: 'when', at: [choose('bought')], after: [
    'Ìdànrè is a town among steep hills in Oǹdó State, and that is how far she has carried it.',
    '“I bought it” is the same both times. First she wants them to hear how new it was, and then how far it came. She is not correcting anybody, and nobody has asked. A day or a place can go to the front because it is what hurts.',
    'When a place stands in front, {ti} stays behind near the verb: from there.',
    'You can hear a day in front here: [[Òní ni mo dé.|ex:fd574be3]] I arrived today. <a href="../days/">The words for the days have a page of their own.</a>'] },

  { part: 5, h: '“Hair? Heaven!” Teasing with {kọ́} and {ni}', p: ['Kẹ́hìndé was in the middle of doing Ọmọlará’s hair when all this began. She has been blamed for a pot, her brother has blamed a goat, and now Ọmọlará asks when her hair will be finished.'] },
  { id: 'hair', at: [tale('hair')], after: [
    '{Irun} is hair and {ọ̀run} is heaven, or the sky. It makes no sense, and it is not meant to. You take the other person’s word, turn it down with {kọ́}, and offer one that only sounds like it. It tells Ọmọlará that this is not the time.',
    'Nigerians do it in English as well. If a friend goes on about travelling abroad, you may hear “Abroad kọ́, abroad ni.” Say it to a friend, and never to somebody older.'], q: 'The hair is an example in Wiktionary, which calls it sarcastic.' },

  { part: 6, h: 'Saying firmly what everybody already knows', p: ['Táíwò thinks that it is over now.'] },
  { id: 'firm', at: [tale('firm')], after: [
    'Until now, a word went to the front because somebody lacked it. Màmá did not know who broke the pot, and the children did not know how new it was. But Táíwò knows who his mother is.',
    'She says it first because she wants it to stand firm. {Ni} says “it is so”, and that is worth saying to somebody who knows it and is behaving as if he didn’t.',
    'Those are the two reasons to put a word in front of {ni}. The other person does not have it, or the other person has it and needs to feel its weight.'], q: 'Màmá’s sentence is from the OpenSLR collection. The English is ours.' },

  { part: 7, h: 'Saying the verb twice: {fífọ́} … {fọ́}', p: ['Màmá and Táíwò have both stopped talking. Grandmother has watched all of it from her stool, and now she takes an egg from under the chicken beside her.'] },
  { id: 'verb', at: [tale('egg')], after: ['It is a proverb about things that were said and cannot be unsaid. {Ẹyin} is eggs, {ọ̀rọ̀} is words, and between them is {ni} again, now only an “l”.'] },
  { id: 'copies', h: 'How {fífọ́} is made', before: ['You know {fọ́}: it is what happened to the pot. Grandmother says it twice. {Fífọ́} is “breaking”, and it goes to the front as a noun, like Táíwò or the goat.'], at: [grows(G, 'fifo')], after: [
    'Then {fọ́} comes again in its own place, because a sentence needs its verb: breaking is what it does. <a href="../describing/#forms">“Tall” and “hard” also have a form like {fífọ́}.</a>',
    'No egg ever does anything else. Everybody knows that, and she says it firmly, as Màmá did. You say the verb twice when there is no doubt at all.',
    'It works for something that is slow as well:'] },
  { id: 'papa', verse: ['Pípẹ́ ni yó pẹ̀ẹ́, akólòlò á pe baba.', 'It may take long, but the stammerer will say “Papa”.'], after: [
    '{Pẹ́} is to take long. You can say this to anybody who needs a little more time.',
    'Nigerian Pidgin doubles the verb too: <span lang="pcm">Nà wàka we̱ à wàka</span>, I really walked. So do many languages of West Africa, and several that grew up across the Atlantic, such as Haitian and Trinidadian Creole.'], q: 'The proverbs are numbers 1550 and 1879 in Oyekan Owomoyela’s <i>Yoruba Proverbs</i> (2005). The Pidgin sentence is from the <i>Atlas of Pidgin and Creole Language Structures</i>.' },

  { part: 8, h: 'Not every, not all: {gbogbo} … {kọ́}', p: ['Màmá would like to say one more thing to Táíwò, who is sitting with his back to everybody. Grandmother gives her a cloth to hang. It is deep blue, and she has had it for many years.'] },
  { id: 'cloth', at: [look('hang', '', 'A shirt, a towel and a deep blue cloth, to hang in the sun or in the shade'), plainly([CLOTH])], after: [
    '{Gbogbo aṣọ} is “every cloth”. With {kọ́} behind it you turn down “every” and keep the rest: some cloths are dried in the sun, but not all of them. The proverb says that some matters need gentler hands than others.',
    'So {kọ́} can say more than “not this one”. Put it behind {gbogbo}, and it says “not all”.'], q: 'From the OpenSLR collection. Number 4260 in Owomoyela is the same proverb with {kì í ṣe gbogbo aṣọ}, and the meaning is his.' },

  { part: 9, h: 'Who is it? It’s me. This is my child.', p: ['There is a knock at the gate, and Grandmother calls.'] },
  { id: 'met', at: [tale('visitor')], after: [
    'Grandmother knows the voice, and that is why {Èmi ni} is enough.',
    'The visitor can see that there is a boy in front of her. What she doesn’t know is whose he is, so “my child” comes first, where English begins with “this”. Show people your book in the same way, or your father: {Ìwé mi nìyí. Bàbá mi nìyí.}'] },
  { id: 'niyi', h: '{nìyí} is {ni} and {èyí}', at: [grows(G, 'niyi')] },
  { id: 'praise', h: 'How people answer praise', before: [
    'The visitor looks at the clean shirts and at Táíwò’s wet arms, and she tells him that he is a good child. Nobody mentions the pot. Then she turns to Màmá and says how well she has brought him up. Màmá answers {Èmi náà kọ́, Ọlọ́run Ọba ni.} It isn’t my doing, it is God the King.',
    'Kẹ́hìndé began the morning with {Èmi kọ́}, to get rid of blame. Màmá says it with one more word, {náà}, “either”, to hand on praise. <a href="../thank-you-2/#part-4">When somebody thanks you, you can also say that it was not much.</a>'], q: '{Ọmọ rere ni ẹ́} is the first half of a sentence in the OpenSLR collection. Màmá’s answer is how several people answer praise online. The question at the gate and the sentence about the book came from a Yorùbá speaker.' },

  { part: 10, h: 'Is there a {ni} in your name?', p: ['The visitor asks the girl on the step for her name. Her hair is finished, and she writes it in the wet earth where the pot stood.'] },
  { id: 'name', at: [look('tale', 'name')], after: ['Her name is a whole sentence. So are {Ọmọlọlá} and {Tolúwanimí}:'] },
  { id: 'open', at: [grows(G, 'omolara', 'omolola', 'toluwa')], after: [
    'In the first two, {ni} has lost its “i” and turned to “l” before a vowel, as in {ló}. In the third, {mí} does not begin with a vowel, so {ni} is still whole in the middle of the name.',
    'What the parents put first is what they wanted to speak about. In {Ọmọlará} that is the child, and the rest of the name says what a child is to them. <a href="../family-words/#part-6">Kẹ́hìndé and Táíwò are named for the order in which they were born.</a>',
    'Some names have an “l” in the same place and say something else. {Ògúnlẹ́yẹ} has {ní}, “to have”, with a high voice: Ògún has honour. So if you think that there is a {ni} in your own name, ask somebody at home what it says and why they chose it.'], q: 'The first two names, and Ògúnlẹ́yẹ, are taken apart in S. O. Hassan’s study of Yorùbá names (<i>Fountain University Journal of Arts and Humanities</i>, 2025), the third in one by G. Fakuade, J. Friday-Otun and H. Adeosun (<i>Sociolinguistic Studies</i>).' },

  { part: 11, h: 'Practice: answer what was asked' },
  { id: 'turn', h: 'It’s my turn', before: ['It is evening, and Grandmother is giving out the rice.'], at: [choose('turn'), '<div class="answer"><p class="nikan" id="turn-says" aria-live="polite"></p></div>'], after: ['{Kàn} is “to touch” or “to reach”: the turn has reached me.'] },
  { id: 'lamp', h: 'Bring each word to the front', before: ['Kẹ́hìndé has been to the market. Pull the lamp over her, over the cloth or over the market.'], at: [look('lamp', '', 'Kẹ́hìndé, a cloth and a market, with a lamp that you can pull along'), plainly(LAMP)], after: ['Listen to “bought”. It is {ra} when the thing she bought comes right behind it. When the cloth has gone to the front, you hear the verb’s own low voice again: {rà}. <a href="../cooking/#part-2">The verbs for cooking rise and fall in the same way.</a>'] },
  { id: 'gate', h: 'Three questions, without English', before: ['Both answers are true. Only one of them answers the question.'], at: [look('gate', '', 'A picture, and a question about it'), `<div class="answer"><div class="picks" id="gate-picks"><button type="button" lang="yo"></button><button type="button" lang="yo"></button></div><p class="nikan" id="gate-says" aria-live="polite"></p><button type="button" class="next" id="gate-next" hidden>Next</button></div>`], after: ['Then try it at home. When somebody calls through the door, or asks who finished the milk, answer with one word and {ni}.'], q: 'We made the market sentences, Màmá’s two sentences about buying the pot, and {Ọmọ mi nìyí} ourselves, after sentences in Rowlands and from a speaker. Most of the sentences on this page have no recording yet.' }
];
const TOC = [['It was, it wasn’t: {ni} and {kọ́}', 'The pot'], ['Explaining yourself: {ni} at the end of a sentence', 'Excuses'], ['It was me: {èmi}, and why not {mo}', 'It was me'], ['When and where can come first too', 'When'], ['“Hair? Heaven!” Teasing with {kọ́} and {ni}', 'Teasing'], ['Saying firmly what everybody already knows', 'Firmly'], ['Saying the verb twice: {fífọ́} … {fọ́}', 'Verbs'], ['Not every, not all: {gbogbo} … {kọ́}', 'Not all'], ['Who is it? It’s me. This is my child.', 'Visitor'], ['Is there a {ni} in your name?', 'Names'], ['Practice: answer what was asked', 'Practice']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'first/', title = 'In Yorùbá, the word that matters comes first';
const desc = 'How to say “it was me”, “it wasn’t me” and “it is” in Yorùbá: Èmi ni, Èmi kọ́. The word that matters comes first, with ni or kọ́ behind it. A broken pot, two twins and their mother show when people say it.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ni', 'kọ́', 'ló', 'èmi', 'nìyí'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'The important word first', item: url }] }];
const body = PAGE.map(block).join('\n'); // before the head, because it looks the words up
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>It was me, it wasn’t me, it is: ni and kọ́ in Yorùbá</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${['../brother-sister/', '../thank-you-2/'].map((d) => `<link rel="stylesheet" href="${d}page.css">`).join('\n')}
<link rel="stylesheet" href="../looks/looks.css">
<link rel="stylesheet" href="../body/page.css">
<link rel="stylesheet" href="../feelings/page.css">
<link rel="stylesheet" href="../greetings/page.css">
<link rel="stylesheet" href="../looks/opening.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>${prose('Kẹ́hìndé and her twin brother Táíwò were hanging up the washing. Now the water pot is broken, and Màmá looks at Kẹ́hìndé, because Kẹ́hìndé is the one who is still there.')}</p>
</section>
<div class="first-wall" id="pot">${tale('pot')}</div>
<section class="part" id="idea">
<div class="answer"><p>${prose('In English you would lean on two words: “It wasn’t <em>me</em>. It was <em>Táíwò</em>.” Kẹ́hìndé leans on nothing. She says the word that matters first, and puts a small word behind it:')}</p>
<p class="nikan"><b lang="yo">ni</b> it is this one.</p><p class="nikan"><b lang="yo">${nfc('kọ́')}</b> it is not this one.</p>
<p>Nobody has to say “broke the pot” again. It is lying there.</p></div>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What is on this page</h2>
<ol>
${TOC.map(([a], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${prose(a)}</a></li>`).join('\n')}
</ol></div>
${body}
</section>
<nav class="where" aria-label="Parts of this page">${['Top', ...TOC.map((t) => t[1])].map((t, i) => `<a href="#${i ? 'part-' + i : 'pot'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../asking/">Questions in Yorùbá</a> <a href="../joining/">How Yorùbá words grow together</a> <a href="../days/">Days and time in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', grown: plain(G), say: SAY, tale: T, choose: CHOOSE, lamp: LAMP, gate: GATE, cloth: CLOTH, names: NAMES }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/first/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

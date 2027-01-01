// Class 4, game day: people and doing-words. Who is doing what, again. The children ask each other where they come from.
import { SAYAGAIN } from './school.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say: “Ẹ dìde! Ẹ jókòó!” The children do it.' },
  { kind: 'ask', asks: [{ right: 'iya', from: ['baba', 'iya', 'oluko'] }, { right: 'soro', from: ['soro', 'jokoo', 'gbo'] }, { right: 'obi', from: ['akekoo', 'obi', 'iya'] }, { right: 'gbo', from: ['gbo', 'dide', 'soro', 'wa'] }] },
  { kind: 'friends', title: 'Ask a friend: where do you come from?', asks: [{ q: ['Kí', 'ni', { n: 'orúkọ' }, 'rẹ?'], qEn: 'What is your name?', answers: [{ yo: [{ n: 'Orúkọ' }, 'mi', 'ni', { name: 1 }, '.'], en: 'My name is {name}.', act: 'wave', cover: 1 }] }, { q: ['Níbo', 'lo', 'ti', { v: 'wá' }, '?'], qEn: 'Where do you come from?', answers: [{ yo: ['Mo', 'wá', 'láti', 'ìpínlẹ̀', '…'], en: 'I come from … State.', act: 'talk', cover: 1 }], start: ['Mo', 'wá', 'láti'] }], turns: 5 },
  { kind: 'act', lead: '“Who remembers the small word between the person and what they do?” Hum it: ń!', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['jokoo', 'lo', 'soro', 'wa'], n: true, turns: 6 },
  { kind: 'parrot', lead: '“Do you remember bẹ́ẹ̀ni and rárá? Now the parrot tells us what everybody is doing.”', title: 'Is the parrot right? Bẹ́ẹ̀ni or rárá?', calls: [{ see: ['baba', 'jokoo'], says: ['baba', 'jokoo'] }, { see: ['iya', 'soro'], says: ['baba', 'soro'] }, { see: ['iya', 'jokoo'], says: ['iya', 'lo'] }, { see: ['omo', 'lo'], says: ['omo', 'lo'] }] },
  SAYAGAIN,
  { kind: 'windows', title: 'Too soft? Say: Ẹ jọ̀ọ́, ẹ tún un sọ!', tell: 'Whisper the word. When they say “Ẹ jọ̀ọ́, ẹ tún un sọ!”, say it loudly.', items: ['baba', 'soro', 'obi', 'wa', 'iya', 'gbo'], calls: ['iya', 'gbo', 'baba', 'wa', 'obi', 'soro'] },
  { kind: 'mime', words: ['soro', 'gbo', 'dide', 'jokoo', 'wa', 'lo'], turns: 5 },
  { kind: 'caller', title: 'Who wants to be the teacher?', r: ['soro', 'gbo', 'dide', 'jokoo', 'wa', 'lo'], line: ['Ẹ', { r: 0 }, '!'], lineEn: '{r}, everybody!', en: { gbo: 'listen' }, turns: 4 },
  { kind: 'bye', title: 'We know all of these!', words: ['baba', 'iya', 'obi', 'oluko', 'akekoo', 'soro', 'gbo', 'wa', 'lo', 'dide', 'jokoo', 'tunso'] },
];

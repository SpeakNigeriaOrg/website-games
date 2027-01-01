// Class 20, game day: clean and tidy, with the curriculum's song about being clean. The children ask each other what somebody is washing.
import { A, SONG2 } from './home.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Everybody shows something they are wearing. Say its name if it is aṣọ or bàtà.' },
  { kind: 'scrub', title: 'Rub away the mud!', rounds: [{ w: 'bata', yo: ['Ẹ', { v: 'fọ' }, { w: 'bata' }, '!'], en: 'Wash the shoes!' }, { w: 'aso', yo: ['Ẹ', { v: 'fọ' }, { w: 'aso' }, '!'], en: 'Wash the clothes!' }, { w: 'owo', yo: ['Ẹ', { v: 'fọ' }, { w: 'owo' }, '!'], en: 'Wash the hand!' }] },
  { kind: 'friends', hidden: true, title: 'What is Mother washing?', q: ['Kí', 'ni', { w: 'iya' }, 'ń', { v: 'fọ̀' }, '?'], qEn: 'What is Mother washing?', p: ['aso', 'bata', 'garawa', 'akisa', 'abebe', 'owo'], line: [{ n: 'Ìyá' }, 'ń', { v: 'fọ' }, { p: 0 }, '.'], lineEn: 'Mother is washing {0}.', en: { ...A, owo: 'her hands' }, turns: 10 },
  { kind: 'stage', bg: 'room', who: ['baba', 'iya', 'omo'], verbs: ['gba', 'ko_', 'fo_', 'wo_'], plays: [['baba', 'gba'], ['omo', 'wo_'], ['iya', 'fo_'], ['omo', 'ko_'], ['baba', 'fo_'], ['iya', 'wo_']] },
  { kind: 'ask', road: true, car: '🚲', title: 'Listen, touch the picture, and the bicycle rolls on', asks: [{ right: 'ikole', from: ['igbale', 'ikole', 'akisa', 'garawa'] }, { right: 'wo_', from: ['wo_', 'fo_', 'gba', 'ko_'] }, { right: 'garawa', from: ['garawa', 'ikole', 'aso', 'bata'] }, { right: 'gba', from: ['fo_', 'gba', 'si', 'ko_'] }, { right: 'aso', from: ['bata', 'aso', 'akisa', 'igbale'] }, { right: 'akisa', from: ['akisa', 'aso', 'garawa', 'ikole'] }] },
  { kind: 'build', lead: '“Everything is clean now. There is a song about it, and it has one very strong word.”', title: 'One strong word in our song', parts: [['ṣẹ́', 'break', 'v'], ['ogun', 'war']], whole: 'ṣẹ́gun', draw: 'winner', en: 'win, defeat', why: 'In the song, being clean wins the war against illness.' },
  SONG2,
  { kind: 'bye', title: 'We know all of these!', words: ['igbale', 'ikole', 'garawa', 'akisa', 'bata', 'aso', 'gba', 'ko_', 'fo_', 'wo_'] },
];

// Class 34, game day: likes. The children ask each other and tell the class.
import { L } from './likes.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say one thing that you like and one that you don’t like. The children show with their faces what you said.' },
  { kind: 'friends', title: 'Ask a friend: do you like it?', q: ['Ṣé', 'o', { v: 'fẹ́ràn' }, { r: 0 }, '?'], qEn: 'Do you like {r}?', r: ['ologbo', 'keke', 'ejo', 'dodo', 'iwe', 'ewure'], en: L, answers: [{ yo: ['Bẹ́ẹ̀', 'ni', ',', 'mo', { v: 'fẹ́ràn' }, { r: 0 }, '.'], en: 'Yes, I like {r}.', act: 'glad' }, { yo: ['Rárá', ',', 'mi', 'ò', { v: 'fẹ́ràn' }, { r: 0 }, '.'], en: 'No, I don’t like {r}.', act: 'shake' }], start: ['Bẹ́ẹ̀', 'ni'], turns: 5 },
  { kind: 'heard', en: L, calls: [{ w: 'keke', f: 'y', or: 'bata' }, { w: 'dodo', f: 'n', or: 'eja' }, { w: 'iwe', f: 'n', or: 'keke' }, { w: 'ejo', f: 'y', or: 'aja' }, { w: 'asotuntun', f: 'n', or: 'bata' }] },
  { kind: 'windows', items: ['keke', 'asotuntun', 'aja', 'dodo', 'iwe', 'bata'] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'aja', en: 'I like dogs.', say: ['Mo', { v: 'fẹ́ràn' }, { w: 'aja' }, '.'], letters: ['Mo', 'fẹ́ràn', 'ajá'] }, { w: 'keke', en: 'I don’t like the bicycle.', say: ['Mi', 'ò', { v: 'fẹ́ràn' }, { w: 'keke' }, '.'], letters: ['Mi', 'ò', 'fẹ́ràn', 'kẹ̀kẹ́'] }, { w: 'asotuntun', en: 'I like new clothes.', say: ['Mo', { v: 'fẹ́ràn' }, { w: 'asotuntun' }, '.'], letters: ['Mo', 'fẹ́ràn', 'aṣọ', 'tuntun'] }] },
  { kind: 'ours', title: 'What do you like best? Choose one', q: ['Kí', 'ni', 'o', { v: 'fẹ́ràn' }, '?'], qEn: 'What do you like?', rows: [['aja', 'keke', 'dodo', 'asotuntun', 'iwe', 'esin']], line: ['Mo', { v: 'fẹ́ràn' }, { p: 0 }, '.'], lineEn: 'I like {0}.', hear: [{ name: 1 }, { v: 'fẹ́ràn' }, { p: 0 }, '.'], hearEn: '{name} likes {0}.', en: L },
  { kind: 'bye', title: 'We know all of these!', words: ['feran', 'aja', 'keke', 'asotuntun', 'ologbo', 'dodo', 'iwe', 'esin'] },
];

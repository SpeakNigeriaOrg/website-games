// Class 40, conversation day: what do you like? Greeting, then asking and answering; colours, animals and things. Nothing new.
import { L } from './likes.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we talk.', act: 'talk', tell: 'Greet every child by name with the greeting for the time it is now. They answer with Ẹ.' },
  { kind: 'friends', title: 'Two friends meet', asks: [
    { q: ['Káàárọ̀!'], qEn: 'Good morning!', answers: [{ yo: ['Káàárọ̀', ',', 'ọ̀rẹ́', 'mi', '!'], en: 'Good morning, my friend!', act: 'wave', cover: 1 }], start: ['Káàárọ̀'] },
    { q: ['Báwo', 'ni', '?'], qEn: 'How are things?', answers: [{ yo: ['Dáadáa', 'ni', '!'], en: 'I am fine!', act: 'glad' }, { yo: ['Inú', 'mi', { v: 'dùn' }, '!'], en: 'I am happy!', act: 'jump' }, { yo: ['Ha', ',', 'ebi', 'ń', { v: 'pa' }, 'mí', '!'], en: 'Oh, I am hungry!', act: 'hungry' }], start: ['Dáadáa'] },
    { q: ['Kí', 'lo', { v: 'fẹ́ràn' }, '?'], qEn: 'What do you like?', answers: [{ yo: ['Mo', { v: 'fẹ́ràn' }, '…'], en: 'I like ….', act: 'glad', cover: 1 }], start: ['Mo', { v: 'fẹ́ràn' }] }], turns: 5, tell: 'First do it with one child. If it is not morning, say the greeting for now. In the last question every answer is right; help with the word if it is missing.' },
  { kind: 'likes', lead: '“We heard what our friends like. And all of us?”', items: ['aja_dudu', 'aso_pupa', 'opolo', 'dodo'], en: L, tell: 'First everybody touches a face. Then ask: “Who likes it?” Those children say the sentence together; then the others.' },
  { kind: 'friends', hidden: true, lead: '“A present for your friend! But you must know which one they like.”', title: 'Which one do you like?', q: ['Èwo', 'lo', { v: 'fẹ́ràn' }, '?'], qEn: 'Which one do you like?', p: ['aso_pupa', 'bata_dudu', 'fila_pupa', 'aja_funfun', 'keke', 'iwe'], line: ['Mo', { v: 'fẹ́ràn' }, { p: 0 }, '.'], lineEn: 'I like {0}.', en: L, start: ['Mo', { v: 'fẹ́ràn' }], hear: [{ name: 1 }, { v: 'fẹ́ràn' }, { p: 0 }, '.'], hearEn: '{name} likes {0}.', turns: 5 },
  { kind: 'heard', en: L, calls: [{ w: 'aso_pupa', f: 'y', or: 'aso_dudu' }, { w: 'ejo', f: 'n', or: 'erin' }, { w: 'bata_pupa', f: 'n', or: 'aso_pupa' }] },
  { kind: 'ours', title: 'About me: I like this, but not that', q: ['Kí', 'lo', { v: 'fẹ́ràn' }, '?'], qEn: 'What do you like?', rows: [['aja', 'ologbo', 'keke', 'dodo', 'bata_pupa'], ['ejo', 'ewure', 'opolo', 'redio', 'fila_dudu']], line: ['Mo', { v: 'fẹ́ràn' }, { p: 0 }, ',', 'ṣùgbọ́n', 'mi', 'ò', { v: 'fẹ́ràn' }, { p: 1 }, '.'], lineEn: 'I like {0}, but I don’t like {1}.', hear: [{ name: 1 }, { v: 'fẹ́ràn' }, { p: 0 }, ',', 'ṣùgbọ́n', 'kò', { v: 'fẹ́ràn' }, { p: 1 }, '.'], hearEn: '{name} likes {0}, but not {1}.', en: L },
  { kind: 'mime', words: ['ki', 'kunle', 'dobale', 'foyin', 'sun', 'feran'], turns: 3 },
  { kind: 'bye', title: 'We talked in Yorùbá today!', words: ['feran', 'aja_dudu', 'aso_pupa', 'keke', 'dodo', 'iwe', 'kaaaro', 'kaasan', 'kaale', 'ki', 'ore', 'pupa'] },
];

// Class 72, conversation day: my day and my birthday. Nothing new.
import { HAB, WHEN } from './c65.js';
const day = ['Ẹ', 'kú', { n: 'ọdún' }, { n: 'ọjọ́' }, { n: 'ìbí!' }], many = [{ n: 'Ẹ̀mí' }, 'á', { v: 'ṣe' }, { n: 'ọ̀pọ̀' }, 'ẹ̀!'], sorry = ['Pẹ̀lẹ́!'];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we talk.', act: 'talk', tell: 'Tell your day and act it: “Ní àárọ̀, mo máa ń fọyín. Ní ọ̀sán, mo máa ń jẹun. Ní alẹ́, mo máa ń sùn.” Then: “And your day?”' },
  { kind: 'friends', title: 'Two friends talk about their day', asks: [
    { q: ['Kí', 'ni', 'o', 'máa', 'ń', { v: 'ṣe' }, 'ní', { w: 'aaro' }, '?'], qEn: 'What do you do in the morning?', answers: [{ yo: ['Mo', 'máa', 'ń', '…'], en: 'I ….', act: 'talk', cover: 1 }], start: ['Mo', 'máa', 'ń'] },
    { q: ['Ṣé', { n: 'òjò' }, 'ń', { v: 'rọ̀' }, '?'], qEn: 'Is it raining?', answers: [{ yo: ['Bẹ́ẹ̀ni', ',', { n: 'òjò' }, 'ń', { v: 'rọ̀' }, '.'], en: 'Yes, it is raining.', act: 'hand' }, { yo: ['Rárá', ',', { n: 'oòrùn' }, 'ń', { v: 'ràn' }, '.'], en: 'No, the sun is shining.', act: 'glad' }] },
    { q: ['Kí', 'ni', 'o', 'máa', { v: 'ṣe' }, 'lọ́la', '?'], qEn: 'What will you do tomorrow?', answers: [{ yo: ['Màá', '…', 'lọ́la', '.'], en: 'I will … tomorrow.', act: 'glad', cover: 1 }], start: ['Màá'] },
    { q: [{ n: 'Oṣù' }, 'wo', 'ni', 'wọ́n', { v: 'bí' }, 'ọ?'], qEn: 'In which month were you born?', answers: [{ yo: ['Wọ́n', { v: 'bí' }, 'mi', 'ní', { n: 'oṣù' }, '…'], en: 'I was born in ….', act: 'glad', cover: 1 }], start: ['Wọ́n', { v: 'bí' }, 'mi'] }], turns: 5, tell: 'Everybody answers for themselves: look out of the window for the second question.' },
  { kind: 'birthday', turns: 10, lead: '“Now let us hang up everybody’s birthday!”', title: 'When is your birthday?', ask: [{ n: 'Oṣù' }, 'wo', 'ni', 'wọ́n', { v: 'bí' }, 'ọ?'], askEn: 'In which month were you born?', line: ['Wọ́n', { v: 'bí' }, 'mi', 'ní', { n: 'oṣù' }], tell: 'The child touches their month and says it. Everybody greets: “Ẹ̀mí á ṣe ọ̀pọ̀ ẹ̀!”' },
  { kind: 'bubble', scenes: [
    { cast: ['child', 'friend'], acts: ['wave', 'jump'], by: 0, thing: 'ojoibi', en: 'It is my friend’s birthday.', right: many, mean: 'May you live to see many more!', from: [sorry, many, ['Káàbọ̀!']] },
    { cast: ['child', 'grandma'], acts: ['wave', 'dance'], by: 0, thing: 'ojoibi', en: 'It is Grandmother’s birthday.', right: day, mean: 'Happy birthday!', from: [['Ẹ', 'kú', 'ọyẹ́!'], ['Ó', 'dàbọ̀!'], day] }] },
  { kind: 'ours', lead: '“The birthday is only one day. And all the other days?”', title: 'My day: what do I do, and when?', q: ['Kí', 'ni', 'o', 'máa', 'ń', { v: 'ṣe' }, '?'], qEn: 'What do you do?', rows: [['foyin', 'we', 'kawe', 'sere', 'jeun', 'sun'], ['aaro', 'iyaleta', 'osan', 'irole', 'ale']], line: ['Mo', 'máa', 'ń', { p: 0 }, 'ní', { p: 1 }, '.'], lineEn: 'I {0} {1}.', en: { ...HAB, ...WHEN }, tell: 'True or silly, both are fine. Listen to them one by one; the class does it with them.' },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'foyin', en: 'I brush my teeth in the morning.', say: ['Mo', 'máa', 'ń', { w: 'foyin' }, 'ní', { w: 'aaro' }, '.'], letters: ['Mo', 'máa ń', 'fọyín', 'ní', 'àárọ̀'] }, { w: 'ojoibi', en: 'I am happy, because it is my birthday!', say: [{ n: 'Inú' }, 'mi', { v: 'dùn' }, ',', 'nítorí', 'pé', { w: 'ojoibi' }, 'mi', 'ni', '!'], letters: ['Inú mi', 'dùn', 'nítorí pé', 'ọjọ́ ìbí mi', 'ni'] }] },
  { kind: 'mime', words: ['foyin', 'we', 'kawe', 'sere', 'jeun', 'sun'], turns: 3 },
  { kind: 'bye', title: 'We talked in Yorùbá today!', words: ['aaro', 'osan', 'irole', 'ale', 'ojo', 'oorun', 'ojoibi', 'foyin', 'sere', 'sun'] },
];

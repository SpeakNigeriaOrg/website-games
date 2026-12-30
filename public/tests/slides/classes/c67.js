// Class 67, standard: harmattan, and the seasons of the whole year. Curriculum slides 178 to 180. The curriculum counts harmattan from November to March, inside the dry season.
import { DRY, WET, HAZE } from './seasons.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'kú', 'ọyẹ́!'], en: 'The greeting for harmattan, the cold dry wind', act: 'shiver', tell: 'Greet the children as if it were harmattan. Ask: “When is it cold where you live?”' },
  { kind: 'cards', words: [{ w: 'oye', s: [{ w: 'otutu' }, 'máa', 'ń', { v: 'mú' }, 'ní', { w: 'oye' }, '.'], se: 'It is cold in harmattan.' }, { w: 'kurukuru', s: [{ w: 'kurukuru' }, 'máa', 'ń', { v: 'bo' }, { n: 'ilẹ̀' }, '.'], se: 'Dusty fog covers the land.' }] },
  { kind: 'season', title: 'The seasons of the year', seasons: [HAZE, DRY, WET] },
  { kind: 'year', title: 'Twelve months, and what each one is like', tell: 'Go round the year. For each month ask: “Òjò ń rọ̀, àbí oòrùn ń ràn?” (Is it raining, or is the sun shining?)' },
  { kind: 'bubble', scenes: [
    { cast: ['child', 'grandpa'], acts: ['wave', 'shiver'], by: 0, en: 'It is harmattan. I greet Grandfather.', right: ['Ẹ', 'kú', 'ọyẹ́!'], mean: 'The greeting for harmattan' },
    { cast: ['child', 'grandpa'], acts: ['talk', 'wave'], by: 1, en: 'And Grandfather answers.', right: ['Yóò', 'bá', 'wa', 'lára', 'mu!'], mean: 'It will do us good!' },
    { cast: ['child', 'mum'], acts: ['wave', 'fan'], by: 0, en: 'It is very hot. I greet Mother.', right: ['Ẹ', 'kú', 'ooru!'], mean: 'The greeting when it is hot' }] },
  { kind: 'birthday', title: 'When were you born? What is the weather like then?', ask: [{ n: 'Oṣù' }, 'wo', 'ni', 'wọ́n', { v: 'bí' }, 'ọ?'], askEn: 'In which month were you born?', line: ['Wọ́n', { v: 'bí' }, 'mi', 'ní', { n: 'oṣù' }], tell: 'The child touches their month and says it. Then ask: “Ìgbà òjò ni, àbí ìgbà ẹ̀ẹ̀rùn?” (Rainy season, or dry season?)' },
  { kind: 'ask', asks: [{ right: 'oye', from: ['oye', 'eerun', 'igbaojo'] }, { right: 'igbaojo', from: ['oye', 'igbaojo', 'eerun'] }, { right: 'eerun', from: ['igbaojo', 'oye', 'eerun'] }] },
  { kind: 'bye', words: ['oye', 'kurukuru', 'otutu', 'ooru', 'eerun', 'igbaojo'] },
];

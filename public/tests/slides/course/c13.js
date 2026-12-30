// Class 13, standard, new: feelings that come to you. In Yorùbá you are not hungry: hunger comes and does something to you. Ebi ń pa mí.
import { COMES } from './feelings.js';
const come = (g, act, say, en, tell, more) => ({ items: [{ who: 'child', acts: [[0, 'play'], [1500, act]], size: 74, key: [[0, { x: 42, y: 58 }]] }, { p: g, size: 34, key: [[0, { x: 112, y: 78, r: 8 }], [700, { x: 84, y: 70, r: -8 }], [1500, { x: 56, y: 58, r: 0 }], [1700, { s: 1.12 }], [1900, { s: 1 }]] }, { say, size: 9, key: [[0, { x: 44, y: 12, o: 0, s: .5 }], [2000, { o: 0 }], [2300, { o: 1, s: 1 }]] }], sounds: [[1500, 'boing'], [2100, 'pop']], end: 2500, en, say, sayEn: en, tell, ...more });
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “Kí ló ń ṣe ẹ́?” Two or three children say what hurts. Then: “Is it always the body that hurts? Sometimes something else comes to us…”' },
  { kind: 'film', title: 'Who is coming?', shots: [
    come('g_ebi', 'hungry', [{ n: 'Ebi' }, 'ń', { v: 'pa' }, 'mí', '!'], 'I am hungry!', 'She is playing, and Hunger comes and grabs her. Say it with your hands on your tummy.'),
    come('g_otutu', 'shiver', [{ n: 'Òtútù' }, 'ń', { v: 'mú' }, 'mi', '!'], 'I am cold!', 'Now it is Cold, and it holds on to her. Shiver and say it.'),
    come('g_eru', 'scared', [{ n: 'Ẹ̀rù' }, 'ń', { v: 'bà' }, 'mí', '!'], 'I am scared!', 'And this is Fear. Tell them: “In Yorùbá these feelings come to you and do something to you. You do not go to them!”')] },
  { kind: 'visit', title: 'Who comes to her? Pull a picture', feels: COMES, turns: 5 },
  { kind: 'cards', words: ['f_ebi', 'f_ongbe', 'f_otutu', 'f_eru', 'f_oorun', 'f_re'] },
  { kind: 'simon', cmds: [{ w: 'f_otutu', yo: ['Òtútù', 'ń', { v: 'mú' }, 'mi', '!'], en: 'I am cold!' }, { w: 'f_oorun', yo: ['Oorun', 'ń', { v: 'kùn' }, 'mí', '!'], en: 'I am sleepy!' }, { w: 'f_ebi', yo: ['Ebi', 'ń', { v: 'pa' }, 'mí', '!'], en: 'I am hungry!' }, { w: 'f_eru', yo: ['Ẹ̀rù', 'ń', { v: 'bà' }, 'mí', '!'], en: 'I am scared!' }, { w: 'f_re', yo: ['Ó', { v: 'rẹ̀' }, 'mí', '!'], en: 'I am tired!' }, { w: 'f_ongbe', yo: ['Òǹgbẹ', 'ń', { v: 'gbẹ' }, 'mí', '!'], en: 'I am thirsty!' }] },
  { kind: 'cards', lead: '“What do you do when hunger comes? And thirst? And sleep?” Two of these words you know already.', words: ['jeun', 'mu', 'sun'] },
  { kind: 'sort', title: 'What helps? Touch a card, then its box', boxes: [{ w: 'f_ebi', yo: ['Ebi', 'ń', 'pa', 'mí'], en: 'I am hungry' }, { w: 'f_ongbe', yo: ['Òǹgbẹ', 'ń', 'gbẹ', 'mí'], en: 'I am thirsty' }, { w: 'f_re', yo: ['Ó', 'rẹ̀', 'mí'], en: 'I am tired' }], cards: [{ w: 'mu', b: 1 }, { w: 'sun', b: 2 }, { w: 'jeun', b: 0 }, { w: 'jokoo', b: 2 }] },
  { kind: 'friends', lead: '“Now find out how your friend is. Put ṣé in front, and it is a question!”', title: 'Ask a friend: are you hungry?', q: [{ r: 0 }, '?'], qEn: '{r}?', r: ['q_ebi', 'q_ongbe', 'q_otutu', 'q_eru', 'q_oorun'], answers: [{ yo: ['Bẹ́ẹ̀', 'ni', ',', { r: 0, as: 'me' }, '.'], en: 'Yes, I am.', act: 'tired' }, { yo: ['Rárá', '.'], en: 'No.', act: 'shake' }], start: ['Bẹ́ẹ̀', 'ni'], turns: 5 },
  { kind: 'ask', asks: [{ right: 'f_ebi', from: ['f_ebi', 'f_otutu', 'f_oorun'] }, { right: 'f_eru', from: ['f_ongbe', 'f_eru', 'f_ebi'] }, { right: 'f_ongbe', from: ['f_re', 'f_otutu', 'f_ongbe', 'f_eru'] }, { right: 'f_otutu', from: ['f_oorun', 'f_ebi', 'f_eru', 'f_otutu'] }] },
  { kind: 'bye', words: ['f_ebi', 'f_ongbe', 'f_otutu', 'f_eru', 'f_oorun', 'f_re', 'jeun', 'mu', 'sun'] },
];

// The feelings, for classes 13 to 16: what comes to you, and what is inside you (the sentences are from yoruba/feelings).
export const COMES = [
  { g: 'g_ebi', act: 'hungry', at: [50, 62], me: [[{ n: 'Ebi' }, 'ń', { v: 'pa' }, 'mí', '.'], 'I am hungry.'], they: [[{ n: 'Ebi' }, 'ń', { v: 'pa' }, 'á', '.'], 'He is hungry.'] },
  { g: 'g_ongbe', act: 'thirsty', at: [62, 38], me: [[{ n: 'Òǹgbẹ' }, 'ń', { v: 'gbẹ' }, 'mí', '.'], 'I am thirsty.'], they: [[{ n: 'Òǹgbẹ' }, 'ń', { v: 'gbẹ' }, 'ẹ́', '.'], 'He is thirsty.'] },
  { g: 'g_otutu', act: 'shiver', at: [66, 48], me: [[{ n: 'Òtútù' }, 'ń', { v: 'mú' }, 'mi', '.'], 'I am cold.'], they: [[{ n: 'Òtútù' }, 'ń', { v: 'mú' }, 'u', '.'], 'He is cold.'] },
  { g: 'g_eru', act: 'scared', at: [72, 24], me: [[{ n: 'Ẹ̀rù' }, 'ń', { v: 'bà' }, 'mí', '.'], 'I am scared.'], they: [[{ n: 'Ẹ̀rù' }, 'ń', { v: 'bà' }, 'á', '.'], 'He is scared.'] },
  { g: 'g_oorun', act: 'yawn', at: [66, 17], me: [[{ n: 'Oorun' }, 'ń', { v: 'kùn' }, 'mí', '.'], 'I am sleepy.'], they: [[{ n: 'Oorun' }, 'ń', { v: 'kùn' }, 'ún', '.'], 'He is sleepy.'] },
];
export const INSIDE = [
  { g: 'i_dun', act: 'glad', me: [[{ n: 'Inú' }, 'mi', { v: 'dùn' }, '.'], 'I am happy. (My inside is sweet.)'] },
  { g: 'i_baje', act: 'sad', me: [[{ n: 'Inú' }, 'mi', { v: 'bàjẹ́' }, '.'], 'I am sad. (My inside is spoilt.)'] },
  { g: 'i_bi', act: 'angry', me: [[{ n: 'Inú' }, 'ń', { v: 'bí' }, 'mi', '.'], 'I am angry.'] },
];
export const SONG = { kind: 'song', title: 'Orí mi: my head', lines: [[[{ n: 'Orí' }, 'mi'], 'My head', 'touch', 'head'], [[{ n: 'Èjìká' }, 'mi'], 'My shoulders', 'touch', 'shoulder'], [[{ n: 'Orúnkún' }, 'mi'], 'My knees', 'jump', 'knee'], [[{ n: 'Ẹsẹ̀' }, 'mi'], 'My legs', 'jump', 'leg'], [['Tìrẹ', 'ni', { n: 'Olúwa' }], 'They all belong to you, Lord', 'dance']] };
/** what to say to somebody who feels something: one scene each, for bubble */
const ALL = [['Pẹ̀lẹ́', '!'], ['Má', { v: 'bẹ̀rù' }, '!'], ['Má', { v: 'sunkún' }, '!'], ['Má', { v: 'bínú' }, '!']];
export const COMFORT = [
  { bg: 'yard', cast: ['child', 'friend'], acts: ['fall', 'talk'], by: 1, en: 'She has fallen down. What does he say?', right: ALL[0], mean: 'Sorry that happened to you!', from: [ALL[0], ALL[1], ALL[3]] },
  { bg: 'yard', cast: ['friend', 'child'], acts: ['scared', 'talk'], by: 1, sky: 'night', en: 'It is dark, and he is scared. What does she say?', right: ALL[1], mean: 'Don’t be afraid!', from: [ALL[1], ALL[2], ALL[0]] },
  { bg: 'yard', cast: ['child', 'mum'], acts: ['cry', 'talk'], by: 1, en: 'She is crying. What does Mother say?', right: ALL[2], mean: 'Don’t cry!', from: [ALL[2], ALL[1], ALL[3]] },
  { bg: 'yard', cast: ['child', 'friend'], acts: ['angry', 'kneel'], by: 1, thing: '=brokenbowl', en: 'He broke her bowl, and she is angry. What does he say?', right: ALL[3], mean: 'Don’t be angry! I am sorry!', from: [ALL[3], ALL[2], ALL[1]] },
];

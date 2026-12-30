// Class 14, game day, new: hungry, thirsty, cold, scared, sleepy, tired; about me and about somebody else.
import { COMES } from './feelings.js';
const F = ['f_ebi', 'f_ongbe', 'f_otutu', 'f_eru', 'f_oorun', 'f_re'], EN = { f_ebi: 'hungry', f_ongbe: 'thirsty', f_otutu: 'cold', f_eru: 'scared', f_oorun: 'sleepy', f_re: 'tired' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Shiver, yawn, or hold your tummy without speaking. The children say what has come to you.' },
  { kind: 'mime', words: F, turns: 5 },
  { kind: 'visit', two: true, lead: '“Last time everything came to the girl. Today her friend is here too.” Listen to the last little word: it copies the sound before it (pa á, gbẹ ẹ́, mú u).', title: 'To her, or to him? Pull a picture', feels: COMES, turns: 5, tell: 'On the girl: “mí”, me. On the boy: the last word repeats the sound before it. Say it and let them listen; nobody has to learn it as a rule.' },
  { kind: 'windows', title: 'Listen! In which window is it?', items: F },
  { kind: 'friends', hidden: true, title: 'What is the matter?', q: ['Kí', 'ló', 'ń', { v: 'ṣe' }, 'ẹ́', '?'], qEn: 'What is the matter?', p: F, line: [{ p: 0 }, '.'], lineEn: 'I am {0}.', en: EN, start: ['…'], hear: [{ p: 0, as: 'of' }, '.'], hearEn: '{name} is {0}.', turns: 5, tell: 'One child asks. The other one says what has come to them, and only the two of them and you see it. The class listens and finds the picture.' },
  { kind: 'pairs', title: 'Find a picture and its sentence', words: ['f_ebi', 'f_ongbe', 'f_otutu', 'f_eru', 'f_oorun', 'f_re'] },
  { kind: 'stage', bg: 'yard', who: ['baba', 'iya', 'omo'], verbs: ['jeun', 'mu', 'sun', 'sunkun'], plays: [['omo', 'sun'], ['baba', 'mu'], ['iya', 'jeun'], ['omo', 'sunkun'], ['baba', 'sun'], ['iya', 'mu']] },
  { kind: 'bye', title: 'We know all of these!', words: [...F, 'jeun', 'mu', 'sun'] },
];

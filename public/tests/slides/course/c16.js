// Class 16, conversation day: how are you today? Feelings, what hurts, and kind words. Nothing new.
import { COMFORT, COMES, SONG } from './feelings.js';
import { HELP } from './school.js';
const EN = { f_ebi: 'hungry', f_ongbe: 'thirsty', f_otutu: 'cold', f_eru: 'scared', f_oorun: 'sleepy', f_re: 'tired', f_dun: 'happy', f_baje: 'sad' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we talk.', act: 'talk', tell: 'Say how you are yourself: “Inú mi dùn!” Then ask one or two children: “Ṣé inú rẹ dùn?”' },
  { kind: 'friends', title: 'Two friends talk', asks: [
    { q: ['Kí', 'ni', { n: 'orúkọ' }, 'rẹ?'], qEn: 'What is your name?', answers: [{ yo: [{ n: 'Orúkọ' }, 'mi', 'ni', { name: 1 }, '.'], en: 'My name is {name}.', act: 'wave', cover: 1 }] },
    { q: ['Ṣé', { n: 'inú' }, 'rẹ', { v: 'dùn' }, '?'], qEn: 'Are you happy?', answers: [{ yo: ['Bẹ́ẹ̀ni', ',', 'inú', 'mi', { v: 'dùn' }, '.'], en: 'Yes, I am happy.', act: 'glad' }, { yo: ['Rárá', ',', 'inú', 'mi', { v: 'bàjẹ́' }, '.'], en: 'No, I am sad.', act: 'sad' }] },
    { q: ['Ṣé', 'ebi', 'ń', { v: 'pa' }, 'ẹ́', '?'], qEn: 'Are you hungry?', answers: [{ yo: ['Bẹ́ẹ̀ni', ',', 'ebi', 'ń', { v: 'pa' }, 'mí', '.'], en: 'Yes, I am hungry.', act: 'hungry' }, { yo: ['Rárá', '.'], en: 'No.', act: 'shake' }] }], turns: 5 },
  { kind: 'ours', lead: '“And all of us? How are we today? Tell the truth!”', title: 'How are you today? Choose one', q: ['Kí', 'ló', 'ń', { v: 'ṣe' }, 'ẹ́', '?'], qEn: 'What is the matter? How is it with you?', rows: [['f_dun', 'f_baje', 'f_ebi', 'f_ongbe', 'f_otutu', 'f_eru', 'f_oorun', 'f_re']], line: [{ p: 0 }, '.'], lineEn: 'I am {0}.', hear: [{ p: 0, as: 'of' }, '.'], hearEn: '{name} is {0}.', en: EN, tell: 'Every child chooses what is true today. Then listen to them one by one. If somebody is really sad, answer gently: “Pẹ̀lẹ́.”' },
  { kind: 'bubble', lead: '“We heard how everybody is. What do we say to somebody who is not well?”', scenes: [COMFORT[2], COMFORT[0], COMFORT[1]] },
  { kind: 'visit', lead: '“Fear, go away!” Let everybody shout it together.', title: 'Send them away!', feels: COMES.filter((f) => f.g === 'g_eru').map((f) => ({ ...f, go: [['Má', { v: 'bẹ̀rù' }, '!'], 'Don’t be afraid!'] })), turns: 3 },
  { kind: 'friends', hidden: true, title: 'At the doctor’s', q: ['Kí', 'ló', 'ń', { v: 'ṣe' }, 'ẹ́', '?'], qEn: 'What is the matter?', p: ['orunkun', 'eti', 'eyin', 'ejika', 'ese', 'orun'], line: [{ p: 0 }, 'mi', 'ń', { v: 'dùn' }, 'mí', '.'], lineEn: 'My {0} hurts.', en: { ese: 'leg' }, hear: ['Pẹ̀lẹ́', ',', { name: 1 }, '!'], hearEn: 'Sorry, {name}!', turns: 5 },
  { kind: 'bubble', lead: '“We know what to say to a friend. And to a teacher?”', scenes: [HELP.think, HELP.again, HELP.lost, HELP.dunno] },
  { ...SONG, lead: '“Is everybody better? Then we sing!”' },
  { kind: 'bye', title: 'We talked in Yorùbá today!', words: ['f_dun', 'f_baje', 'f_ebi', 'f_ongbe', 'f_eru', 'f_re', 's_pele', 's_beru', 's_sunkun', 'orunkun', 'eti', 'ejika'] },
];

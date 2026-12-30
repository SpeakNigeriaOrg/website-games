// Class 62, game day: more riddles (curriculum slides 146, 149, 150, 153, 162), and the parts of the body again (slides 155 to 161).
import { R } from './riddles.js';
const B = [['imu', 'nose', 'nose'], ['eti', 'ear', 'ear'], ['ori', 'head', 'head'], ['ejika', 'shoulder', 'shoulder'], ['igunpa', 'elbow', 'elbow'], ['ikun', 'belly', 'tummy'], ['orunkun', 'knee', 'knee']];
export default [
  { kind: 'hello', yo: ['Àlọ́', 'o!'], en: 'Here is a riddle!', cast: ['grandpa', 'child', 'friend'], tell: 'Call “Àlọ́ o!” and hear the answer: “Àlọ́!” Has anybody asked a riddle at home?' },
  { kind: 'riddle', quiz: true, items: [{ ...R.flood, from: ['ojo', 'agbara', 'ojiji'] }, { ...R.shadow, from: ['esinsin', 'ilu', 'ojiji'] }, { ...R.rain, from: ['ojo', 'agbara', 'ilu'] }] },
  { kind: 'build', title: 'What is a pineapple?', parts: [['ọ̀pẹ', 'a palm tree'], ['òyìnbó', 'from abroad']], whole: 'ọ̀pẹ òyìnbó', w: 'opeoyinbo', en: 'pineapple: the palm from abroad' },
  { kind: 'riddle', items: [{ ...R.pineapple, from: ['ibepe', 'opeoyinbo', 'abere'] }, { ...R.pawpaw, from: ['ibepe', 'opeoyinbo', 'ilu'] }, { ...R.needle, from: ['abe', 'esinsin', 'abere'] }, { ...R.sky, from: ['ileorun', 'agbara', 'ibepe'] }, { ...R.razor, from: ['abere', 'abe', 'esinsin'] }] },
  { kind: 'simon', cmds: B.map(([w, part, en]) => ({ w, part, yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w }, '!'], en: `Put your hand on your ${en}!` })) },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['ojo', 'esinsin', 'ojiji', 'ibepe', 'abere', 'ilu'] },
  { kind: 'windows', items: ['opeoyinbo', 'ojo', 'ilu', 'abere', 'esinsin', 'ibepe'] },
  { kind: 'bye', title: 'Answers we know', words: ['ojo', 'agbara', 'esinsin', 'ojiji', 'ilu', 'ibepe', 'opeoyinbo', 'abere', 'ileorun', 'abe'] },
];

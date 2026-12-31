// Class 90, game day: riddle day.
import { R } from '../classes/riddles.js';
export default [
  { kind: 'hello', yo: ['Àlọ́', 'o!'], en: 'Here is a riddle!', cast: ['grandpa', 'child', 'friend'], tell: 'Call “Àlọ́ o!” and hear the answer: “Àlọ́!” Has anybody asked a riddle at home?' },
  { kind: 'riddle', quiz: true, items: [{ ...R.flood, from: ['ojo', 'agbara', 'ojiji'] }, { ...R.shadow, from: ['esinsin', 'ilu', 'ojiji'] }, { ...R.rain, from: ['ojo', 'agbara', 'ilu'] }] },
  { kind: 'build', lead: '“The next riddles are new. One answer is a fruit with a funny name.”', title: 'A palm tree from abroad! What is it?', parts: [['ọ̀pẹ', 'a palm tree'], ['òyìnbó', 'from abroad']], whole: 'ọ̀pẹ òyìnbó', w: 'opeoyinbo', en: 'pineapple: the palm from abroad' },
  { kind: 'riddle', items: [{ ...R.pineapple, from: ['ibepe', 'opeoyinbo', 'abere'] }, { ...R.pawpaw, from: ['ibepe', 'opeoyinbo', 'ilu'] }, { ...R.needle, from: ['abe', 'esinsin', 'abere'] }, { ...R.sky, from: ['ileorun', 'agbara', 'ibepe'] }, { ...R.razor, from: ['abere', 'abe', 'esinsin'] }] },
  { kind: 'caller', lead: '“Grandfather is tired. Now you ask!”', title: 'You ask: what is it?', r: ['ojo', 'esinsin', 'ojiji', 'ibepe', 'ilu', 'abere'], line: ['Mo', { v: 'rí' }, { r: 0 }, '.', 'Níbo', 'ni', 'ó', { v: 'wà' }, '?'], lineEn: 'I see {r}. Where is it?', en: { ojo: 'rain', esinsin: 'a fly', ojiji: 'a shadow', ibepe: 'a pawpaw', ilu: 'a drum', abere: 'a needle' }, turns: 10, tell: 'The child says one of the answers for the others to find. Whoever knows a riddle about it says it, in English or in Yorùbá.' },
  { kind: 'shop', lead: '“Riddles make hungry. What does Grandfather want from the market?”', title: 'Listen! What does Grandfather want?', items: ['awusa', 'agbon_', 'ireke', 'osanwewe', 'bara', 'igba_', 'obi_', 'kasu'], lists: [['obi_'], ['awusa', 'agbon_'], ['bara', 'ireke', 'kasu']] },
  { kind: 'bye', title: 'Answers we know', words: ['ojo', 'agbara', 'esinsin', 'ojiji', 'ilu', 'ibepe', 'opeoyinbo', 'abere', 'ileorun', 'abe'] },
];

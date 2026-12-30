// Class 89, standard: riddles after dinner.
import { R } from '../classes/riddles.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we ask riddles.', cast: ['grandpa', 'child', 'friend'], tell: '“Dinner is over, and it is dark outside. What do we do now? Grandfather sits down, and everybody comes close…” Say that grandparents ask riddles in the evening, before the stories. Teach the call: you say “Àlọ́ o!” and the children answer “Àlọ́!”' },
  { kind: 'cards', lead: '“These five words are the answers of today. Look at them well!”', words: ['ojo', 'agbara', 'esinsin', 'ojiji', 'ilu'] },
  { kind: 'riddle', items: [{ ...R.rain, from: ['ilu', 'ojo', 'esinsin'] }, { ...R.flood, from: ['agbara', 'ojiji', 'esinsin'] }, { ...R.fly, from: ['ojo', 'ilu', 'esinsin'] }, { ...R.shadow, from: ['ojiji', 'agbara', 'ilu'] }, { ...R.drum, from: ['ojiji', 'ilu', 'ojo'] }] },
  { kind: 'change', lead: '“One of the answers does everything you do. Which one?”', title: 'Be the shadow! Pull a picture', line: ['Mo', 'ń', { r: 0 }, ',', { w: 'ojiji' }, 'mi', 'náà', 'ń', { r: 0 }, '.'], en: ['I am', { r: 0 }, ', and my shadow is', { r: 0 }, 'too.'], bg: 'yard', rails: [{ ids: ['jo', 'sare', 'fo', 'rin', 'jokoo'], en: { jo: 'dancing', sare: 'running', fo: 'jumping', rin: 'walking', jokoo: 'sitting down' } }], scene: { cast: ['child'], act: { r: 0 } }, tell: 'One child does it. Another child is the shadow and does the same.' },
  { kind: 'ask', asks: [{ right: 'esinsin', from: ['ojiji', 'esinsin', 'ilu'] }, { right: 'ojo', from: ['ojo', 'agbara', 'esinsin'] }, { right: 'ojiji', from: ['ilu', 'ojo', 'ojiji'] }, { right: 'ilu', from: ['agbara', 'ilu', 'ojiji'] }] },
  { kind: 'bye', title: 'Answers we know. Ask somebody at home a riddle!', words: ['ojo', 'agbara', 'esinsin', 'ojiji', 'ilu'] },
];

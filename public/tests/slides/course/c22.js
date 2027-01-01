// Class 22, game day: the kitchen. Hide and find with Níbo ni … wà?; and mú … wá, bring it here, with real things on camera.
import { A, KITCHEN } from './home.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Look for something behind you: “Níbo ni ṣíbí wà?” Look under your table: “Lábẹ́ tábìlì!”' },
  { kind: 'ask', asks: [{ right: 'sibi', from: ['sibi', 'ife', 'abo'] }, { right: 'idana', from: ['firiji', 'idana', 'ikoko'] }, { right: 'dana', from: ['dana', 'jeun', 'mu'] }, { right: 'abo', from: ['awo', 'abo', 'ife', 'sibi'] }] },
  { kind: 'seek', title: 'Hide the spoon! Where is it?', ...KITCHEN, things: ['sibi', 'ife', 'awo', 'abo', 'igo'], turns: 5 },
  { kind: 'river', items: ['ife', 'sibi', 'abo', 'awo', 'ikoko', 'igo'], ways: [['sibi', 'ife'], ['awo', 'ikoko'], ['igo', 'abo', 'sibi'], ['ikoko', 'ife', 'awo'], ['abo', 'sibi', 'igo', 'ife']] },
  { kind: 'sort', title: 'What is it for? Touch a card, then its box', boxes: [{ w: 'jeun', yo: [{ w: 'jeun' }], en: 'for eating' }, { w: 'mu', yo: [{ w: 'mu' }], en: 'for drinking' }, { w: 'dana', yo: [{ w: 'dana' }], en: 'for cooking' }], cards: [{ w: 'sibi', b: 0 }, { w: 'ife', b: 1 }, { w: 'idana', b: 2 }, { w: 'abo', b: 0 }, { w: 'igo', b: 1 }, { w: 'ikoko', b: 2 }, { w: 'awo', b: 0 }] },
  { kind: 'caller', lead: '“The cook is back in the kitchen and needs everything at once. Who can help?”', title: 'Bring it! What does the cook need?', r: ['ife', 'sibi', 'awo', 'abo', 'ikoko', 'igo'], line: [{ v: 'Mú' }, { r: 0 }, { v: 'wá' }, '!'], lineEn: 'Bring {r}!', en: A, turns: 10, tell: 'One child is the cook and says what is needed; everybody touches it. If a child has a real one near, they may run and bring it to the camera!' },
  { kind: 'stage', bg: 'kitchen', who: ['baba', 'iya', 'omo'], verbs: ['dana', 'jeun', 'mu', 'fo_'], plays: [['baba', 'dana'], ['omo', 'jeun'], ['iya', 'mu'], ['omo', 'fo_'], ['iya', 'dana'], ['baba', 'jeun']] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['ife', 'sibi', 'abo', 'idana', 'firiji', 'dana'] },
  { kind: 'bye', title: 'We know all of these!', words: ['ife', 'sibi', 'abo', 'awo', 'idana', 'firiji', 'ikoko', 'igo', 'dana', 'jeun', 'mu'] },
];

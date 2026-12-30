// Class 30, game day: small animals, hiding in the yard.
import { YARD, AN } from './home.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Everybody jumps like a frog, flies like a dove and sleeps like an owl.' },
  { kind: 'seek', title: 'Hide the owl! Where is it?', ...YARD, things: ['owiwi', 'opolo', 'adaba', 'alangba', 'ologbo'], turns: 5 },
  { kind: 'peek', words: ['ejo', 'owiwi', 'opolo', 'adan'], turns: 4 },
  { kind: 'sort', title: 'Where does it go? Touch a card, then its box', boxes: [{ w: 'eye', yo: ['lójú', { n: 'ọ̀run' }], en: 'in the air' }, { w: 'ejo', yo: ['lórí', { n: 'ilẹ̀' }], en: 'on the ground' }], cards: [{ w: 'adan', b: 0 }, { w: 'ekolo', b: 1 }, { w: 'adaba', b: 0 }, { w: 'alangba', b: 1 }, { w: 'owiwi', b: 0 }, { w: 'opolo', b: 1 }, { w: 'labalaba', b: 0 }, { w: 'ijapa', b: 1 }] },
  { kind: 'friends', hidden: true, title: 'What did you see in the forest?', bg: 'forest', q: ['Kí', 'ni', 'o', { v: 'rí' }, '?'], qEn: 'What did you see?', p: ['ejo', 'opolo', 'owiwi', 'adan', 'alangba', 'okere'], line: ['Mo', { v: 'rí' }, { p: 0 }, '!'], lineEn: 'I saw {0}!', en: AN, turns: 5, tell: 'You know mo rí from the frog and the brain: I see, I saw. One child asks, the other one tells; the class finds the animal.' },
  { kind: 'stage', bg: 'forest', who: ['ejo', 'alangba', 'adan'], verbs: ['fo', 'sun', 'rin', 'jeun'], plays: [['adan', 'fo'], ['ejo', 'sun'], ['alangba', 'rin'], ['adan', 'jeun'], ['ejo', 'jeun'], ['alangba', 'sun']] },
  { kind: 'ask', road: true, car: '🐢', title: 'Listen, touch the picture, and the tortoise walks on', asks: [{ right: 'adan', from: ['adan', 'adaba', 'owiwi', 'adie'] }, { right: 'alangba', from: ['alangba', 'ejo', 'ekolo', 'opolo'] }, { right: 'opolo', from: ['opolo', 'okere', 'aja', 'ejo'] }, { right: 'owiwi', from: ['adaba', 'owiwi', 'adie', 'adan'] }, { right: 'ekolo', from: ['ejo', 'ekolo', 'alangba', 'pepeye'] }, { right: 'adaba', from: ['adaba', 'akuko', 'owiwi', 'adan'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['opolo', 'alangba', 'ekolo', 'ejo', 'adan', 'adaba', 'owiwi', 'okere'] },
];

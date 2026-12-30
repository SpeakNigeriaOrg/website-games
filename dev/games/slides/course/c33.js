// Class 33, standard: I like it, I don't like it. It begins with the animals of last month. The question: Ṣé o fẹ́ràn …?
import { L } from './likes.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “Ṣé o ní ajá? Ṣé ó tóbi?” Then put your hand on your heart: “You told us about your animals, and I could see it on your faces: you like them!”' },
  { kind: 'cards', words: [{ w: 'feran', s: ['Mo', { v: 'fẹ́ràn' }, { w: 'aja' }, '.'], se: 'I like dogs.' }] },
  { kind: 'change', title: 'Which animals do you like? Pull a picture', line: ['Mo', { v: 'fẹ́ràn' }, { r: 0 }, '.'], en: ['I like', { r: 0 }, '.'], rails: [{ ids: ['aja', 'ologbo', 'esin', 'erin', 'opolo', 'owiwi'], en: L }], scene: { cast: ['child'], act: 'glad', thing: { r: 0 } }, tell: 'Everybody asks: “Ṣé o fẹ́ràn ajá?” Do you like dogs? The child pulls the animal they like best and says the sentence.' },
  { kind: 'cards', lead: '“Not only animals! What else can we like?”', words: [{ w: 'keke', s: ['Mo', { v: 'fẹ́ràn' }, { w: 'keke' }, '.'], se: 'I like the bicycle.' }, { w: 'asotuntun', s: ['Mo', { v: 'fẹ́ràn' }, { w: 'asotuntun' }, '.'], se: 'I like new clothes.' }, { w: 'dodo', s: [{ w: 'mama' }, { v: 'fẹ́ràn' }, { w: 'dodo' }, '.'], se: 'Mother likes fried plantain.' }] },
  { kind: 'build', title: 'How do we say new?', parts: [['tun', 'be new', 'v'], ['tun', 'be new', 'v']], whole: 'tuntun', w: 'asotuntun', en: 'new', why: 'Say it twice: tun, tun. Aṣọ tuntun are new clothes.' },
  { kind: 'build', lead: '“Ṣé o fẹ́ràn ejò? Do you like snakes?” Shake your head and pull a face: “How do I say no?”', title: 'And if I don’t like it?', parts: [['mi', 'I'], ['ò', 'not'], ['fẹ́ràn', 'like', 'v']], whole: 'mi ò fẹ́ràn', draw: 'one-shake-child', act: 'shake', en: 'I don’t like', why: 'You will also hear mo ò fẹ́ràn. Both are good.' },
  { kind: 'likes', items: ['aja', 'ejo', 'keke', 'asotuntun', 'dodo'], en: L },
  { kind: 'heard', lead: '“You have told me about yourselves. Now listen to somebody else.”', en: L, calls: [{ w: 'aja', f: 'y', or: 'keke' }, { w: 'asotuntun', f: 'n', or: 'aja' }, { w: 'keke', f: 'n', or: 'asotuntun' }, { w: 'ologbo', f: 'y', or: 'aja' }] },
  { kind: 'line', open: true, cast: ['friend', 'child'], line: ['Mi', 'ò', { v: 'fẹ́ràn' }, { blank: 1 }], en: 'I don’t like ….', title: 'What don’t you like?', tell: 'The child says one thing they don’t like, then presses the hand. If they need a word, help them.', turns: 10 },
  { kind: 'bye', words: ['feran', 'aja', 'keke', 'asotuntun', 'ologbo', 'dodo'] },
];

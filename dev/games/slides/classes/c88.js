// Class 88, game day: to eat or to drink?
export default [
  { kind: 'hello', yo: ['Mo', 'ń', { v: 'mu' }, { n: 'omi!' }], en: 'I am drinking water! Today we play.', act: 'drink', tell: 'Say a food or a drink. The children pretend to eat it with a spoon, or to drink it.' },
  { kind: 'sort', title: 'Do we eat it or drink it? Touch a card, then its box', boxes: [{ yo: { v: 'jẹ' }, en: 'eat' }, { yo: { v: 'mu' }, en: 'drink' }], cards: [{ yo: [{ w: 'wara' }], b: 1 }, { yo: [{ w: 'iresi' }], b: 0 }, { yo: [{ w: 'omiosan' }], b: 1 }, { yo: [{ w: 'akara' }], b: 0 }, { yo: [{ w: 'omi' }], b: 1 }, { yo: [{ w: 'ogede' }], b: 0 }, { yo: [{ w: 'iyan' }], b: 0 }, { yo: [{ w: 'omiagbon' }], b: 1 }] },
  { kind: 'parrot', bg: 'kitchen', en: { wara: 'milk', omi: 'water', omiosan: 'orange juice', omiagbon: 'coconut water', akara: 'fried bean balls', booli: 'roasted plantain' }, calls: [{ see: 'wara', says: 'wara' }, { see: 'omi', says: 'omiosan' }, { see: 'omiagbon', says: 'omiagbon' }, { see: 'akara', says: 'akara' }, { see: 'booli', says: 'akara' }, { see: 'omiosan', says: 'wara' }] },
  { kind: 'heard', calls: [{ w: 'wara', f: 'n', or: 'omi' }, { w: 'omiosan', f: 'y', or: 'omiagbon' }, { w: 'omi', f: 'y', or: 'omiosan' }] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'wara', en: 'I am drinking milk.', say: ['Mo', 'ń', { v: 'mu' }, { w: 'wara' }, '.'], letters: ['Mo', 'ń', 'mu', 'wàrà'] }, { w: 'omi', en: 'I want to drink water.', say: ['Mo', { v: 'fẹ́' }, { v: 'mu' }, { w: 'omi' }, '.'], letters: ['Mo', 'fẹ́', 'mu', 'omi'] }] },
  { kind: 'river', items: ['omi', 'wara', 'omiosan', 'omiagbon', 'akara', 'booli'], ways: [['wara', 'omi'], ['omiosan', 'akara'], ['omiagbon', 'wara', 'booli'], ['omi', 'omiosan', 'omiagbon'], ['akara', 'omi', 'wara', 'omiosan']] },
  { kind: 'bye', words: ['omi', 'wara', 'omiosan', 'omiagbon', 'akara', 'ogede', 'iresi', 'booli'] },
];

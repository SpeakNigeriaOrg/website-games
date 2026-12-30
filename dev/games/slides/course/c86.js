// Class 86, game day: eat and drink.
export default [
  { kind: 'hello', yo: ['Mò', 'ń', { v: 'mu' }, { n: 'omi!' }], en: 'I am drinking water! Today we play.', act: 'drink', tell: '“Ṣé ebi ń pa ẹ́? Ṣé òǹgbẹ ń gbẹ ẹ́?” Then say a food or a drink. The children pretend to eat it with a spoon, or to drink it.' },
  { kind: 'sort', title: 'Do we eat it or drink it? Touch a card, then its box', boxes: [{ yo: { v: 'jẹ' }, en: 'eat' }, { yo: { v: 'mu' }, en: 'drink' }], cards: [{ yo: [{ w: 'wara' }], b: 1 }, { yo: [{ w: 'iresi' }], b: 0 }, { yo: [{ w: 'omiosan' }], b: 1 }, { yo: [{ w: 'akara' }], b: 0 }, { yo: [{ w: 'omi' }], b: 1 }, { yo: [{ w: 'ogede' }], b: 0 }, { yo: [{ w: 'iyan' }], b: 0 }, { yo: [{ w: 'omiagbon' }], b: 1 }] },
  { kind: 'parrot', bg: 'kitchen', en: { wara: 'milk', omi: 'water', omiosan: 'orange juice', omiagbon: 'coconut water', akara: 'fried bean balls', booli: 'roasted plantain' }, calls: [{ see: 'wara', says: 'wara' }, { see: 'omi', says: 'omiosan' }, { see: 'omiagbon', says: 'omiagbon' }, { see: 'akara', says: 'akara' }, { see: 'booli', says: 'akara' }, { see: 'omiosan', says: 'wara' }] },
  { kind: 'heard', calls: [{ w: 'wara', f: 'n', or: 'omi' }, { w: 'omiosan', f: 'y', or: 'omiagbon' }, { w: 'omi', f: 'y', or: 'omiosan' }] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'wara', en: 'I am drinking milk.', say: ['Mò', 'ń', { v: 'mu' }, { w: 'wara' }, '.'], letters: ['Mò', 'ń', 'mu', 'wàrà'] }, { w: 'omi', en: 'I want to drink water.', say: ['Mo', { v: 'fẹ́' }, { v: 'mu' }, { w: 'omi' }, '.'], letters: ['Mo', 'fẹ́', 'mu', 'omi'] }] },
  { kind: 'river', items: ['f_ongbe', 'wara', 'omiosan', 'f_ebi', 'akara', 'moinmoin'], ways: [['f_ongbe', 'omiosan'], ['f_ebi', 'akara'], ['f_ongbe', 'wara', 'f_ebi'], ['f_ebi', 'moinmoin', 'f_ongbe'], ['akara', 'f_ongbe', 'wara', 'omiosan']] },
  { kind: 'bye', words: ['omi', 'wara', 'omiosan', 'omiagbon', 'akara', 'ogede', 'iresi', 'booli'] },
];

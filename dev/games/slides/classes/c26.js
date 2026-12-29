// Class 26, game day: small animals.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Everybody jumps like a frog, flies like a dove and sleeps like an owl.' },
  { kind: 'torch', bg: 'forest', items: ['opolo', 'alangba', 'ekolo', 'ejo', 'adan', 'adaba', 'owiwi', 'okere'], find: ['owiwi', 'ekolo', 'adan', 'alangba', 'opolo'], turns: 5 },
  { kind: 'sort', title: 'Where does it go? Touch a card, then its box', boxes: [{ w: 'eye', yo: ['lójú', { n: 'ọ̀run' }], en: 'in the air' }, { w: 'ejo', yo: ['lórí', { n: 'ilẹ̀' }], en: 'on the ground' }], cards: [{ w: 'adan', b: 0 }, { w: 'ekolo', b: 1 }, { w: 'adaba', b: 0 }, { w: 'alangba', b: 1 }, { w: 'owiwi', b: 0 }, { w: 'opolo', b: 1 }, { w: 'labalaba', b: 0 }, { w: 'ijapa', b: 1 }] },
  { kind: 'peek', words: ['ejo', 'owiwi', 'opolo', 'adan'], turns: 4 },
  { kind: 'board', words: ['opolo', 'alangba', 'ekolo', 'ejo', 'adan', 'adaba', 'owiwi', 'ologbo', 'aja', 'pepeye', 'akuko', 'ewure'] },
  { kind: 'stage', bg: 'forest', who: ['ejo', 'alangba', 'labalaba', 'adan'], verbs: ['fo', 'sun', 'rin', 'jeun'], plays: [['adan', 'fo'], ['ejo', 'sun'], ['alangba', 'rin'], ['labalaba', 'fo'], ['adan', 'sun'], ['alangba', 'jeun']] },
  { kind: 'ask', road: true, car: '🐢', title: 'Listen, touch the picture, and the tortoise walks on', asks: [{ right: 'adan', from: ['adan', 'adaba', 'owiwi', 'eye'] }, { right: 'alangba', from: ['alangba', 'ejo', 'ekolo', 'opolo'] }, { right: 'opolo', from: ['opolo', 'okere', 'aja', 'ejo'] }, { right: 'owiwi', from: ['adaba', 'owiwi', 'adie', 'adan'] }, { right: 'ekolo', from: ['ejo', 'ekolo', 'alangba', 'eja'] }, { right: 'adaba', from: ['adaba', 'akuko', 'owiwi', 'adan'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['opolo', 'alangba', 'ekolo', 'ejo', 'adan', 'adaba', 'owiwi'] },
];

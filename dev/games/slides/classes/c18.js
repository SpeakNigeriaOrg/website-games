// Class 18, game day: the kitchen.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Everybody brings a cup or a spoon, if there is one near.' },
  { kind: 'river', items: ['ife', 'sibi', 'abo', 'awo', 'ikoko', 'igo'], ways: [['sibi', 'ife'], ['awo', 'ikoko'], ['igo', 'abo', 'sibi'], ['ikoko', 'ife', 'awo'], ['abo', 'sibi', 'igo', 'ife']] },
  { kind: 'sort', title: 'Food or drink? Touch a card, then its box', boxes: [{ w: 'jeun', yo: [{ w: 'jeun' }], en: 'for eating' }, { w: 'mu', yo: [{ w: 'mu' }], en: 'for drinking' }, { w: 'dana', yo: [{ w: 'dana' }], en: 'for cooking' }], cards: [{ w: 'sibi', b: 0 }, { w: 'ife', b: 1 }, { w: 'idana', b: 2 }, { w: 'abo', b: 0 }, { w: 'igo', b: 1 }, { w: 'ikoko', b: 2 }, { w: 'awo', b: 0 }] },
  { kind: 'mime', words: ['dana', 'jeun', 'mu', 'fo_', 'gba', 'si'], turns: 5 },
  { kind: 'shop', items: ['ife', 'sibi', 'abo', 'awo', 'idana', 'firiji', 'ikoko', 'igo'], lists: [['sibi'], ['ikoko'], ['ife', 'awo'], ['abo', 'igo'], ['firiji', 'sibi']] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['ife', 'sibi', 'abo', 'idana', 'firiji', 'dana'] },
  { kind: 'stage', bg: 'kitchen', who: ['baba', 'iya', 'omo'], verbs: ['dana', 'jeun', 'mu', 'fo_'], plays: [['baba', 'dana'], ['omo', 'jeun'], ['iya', 'mu'], ['omo', 'fo_'], ['iya', 'dana'], ['baba', 'jeun']] },
  { kind: 'bye', title: 'We know all of these!', words: ['ife', 'sibi', 'abo', 'awo', 'idana', 'firiji', 'ikoko', 'igo', 'dana', 'jeun', 'mu'] },
];

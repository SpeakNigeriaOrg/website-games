// Class 18, game day: the kitchen.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Everybody brings a cup or a spoon, if there is one near.' },
  { kind: 'torch', bg: 'kitchen', items: ['ife', 'sibi', 'abo', 'awo', 'idana', 'firiji', 'ikoko', 'igo'], find: ['sibi', 'firiji', 'ife', 'ikoko', 'abo'], turns: 5 },
  { kind: 'sort', title: 'Food or drink? Touch a card, then its box', boxes: [{ w: 'jeun', yo: [{ w: 'jeun' }], en: 'for eating' }, { w: 'mu', yo: [{ w: 'mu' }], en: 'for drinking' }, { w: 'dana', yo: [{ w: 'dana' }], en: 'for cooking' }], cards: [{ w: 'sibi', b: 0 }, { w: 'ife', b: 1 }, { w: 'idana', b: 2 }, { w: 'abo', b: 0 }, { w: 'igo', b: 1 }, { w: 'ikoko', b: 2 }, { w: 'awo', b: 0 }] },
  { kind: 'mime', words: ['dana', 'jeun', 'mu', 'fo_', 'gba', 'si'], turns: 5 },
  { kind: 'missing', rounds: [{ show: ['ife', 'sibi', 'abo', 'awo'], gone: 'sibi' }, { show: ['idana', 'firiji', 'ikoko', 'igo'], gone: 'firiji' }, { show: ['ife', 'abo', 'ikoko', 'awo', 'idana'], gone: 'ikoko' }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['ife', 'sibi', 'abo', 'idana', 'firiji', 'dana'] },
  { kind: 'ask', road: true, car: '🐢', title: 'Listen, touch the picture, and the tortoise walks on', asks: [{ right: 'ife', from: ['ife', 'igo', 'abo', 'sibi'] }, { right: 'dana', from: ['jeun', 'dana', 'mu', 'fo_'] }, { right: 'awo', from: ['awo', 'abo', 'ikoko', 'ife'] }, { right: 'mu', from: ['mu', 'jeun', 'gba', 'dana'] }, { right: 'firiji', from: ['idana', 'firiji', 'igo', 'ikoko'] }, { right: 'sibi', from: ['ife', 'sibi', 'awo', 'igo'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['ife', 'sibi', 'abo', 'awo', 'idana', 'firiji', 'ikoko', 'igo', 'dana', 'jeun', 'mu'] },
];

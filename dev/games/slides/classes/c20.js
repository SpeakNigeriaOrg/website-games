// Class 20, game day: the bathroom.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Show brushing, bathing and washing hands. The children say the doing-word.' },
  { kind: 'sort', title: 'What is it for? Touch a card, then its box', boxes: [{ w: 'foyin', yo: [{ w: 'foyin' }], en: 'for teeth' }, { w: 'we', yo: [{ w: 'we' }], en: 'for the body' }], cards: [{ w: 'pako', b: 0 }, { w: 'osewe', b: 1 }, { w: 'pakooyinbo', b: 0 }, { w: 'kainkain', b: 1 }, { w: 'osefoyin', b: 0 }, { w: 'garawa', b: 1 }] },
  { kind: 'torch', bg: 'bath', items: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'garawa', 'ferese'], find: ['pako', 'kainkain', 'osefoyin', 'garawa', 'osewe'], turns: 5 },
  { kind: 'act', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['we', 'foyin', 'fo_', 'gba', 'wo_'], turns: 6 },
  { kind: 'board', words: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'garawa', 'ife', 'sibi', 'igbale', 'bata', 'aso'] },
  { kind: 'mime', words: ['foyin', 'we', 'fo_', 'wo_', 'gba', 'dana'], turns: 5 },
  { kind: 'ask', road: true, car: '🐢', title: 'Listen, touch the picture, and the tortoise walks on', asks: [{ right: 'pakooyinbo', from: ['pako', 'pakooyinbo', 'osefoyin', 'sibi'] }, { right: 'we', from: ['we', 'fo_', 'foyin', 'mu'] }, { right: 'kainkain', from: ['kainkain', 'akisa', 'ose', 'osewe'] }, { right: 'foyin', from: ['foyin', 'jeun', 'we', 'wo_'] }, { right: 'ose', from: ['ose', 'igo', 'ife', 'garawa'] }, { right: 'garawa', from: ['garawa', 'ikoko', 'ife', 'igo'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'garawa', 'we', 'foyin', 'fo_'] },
];

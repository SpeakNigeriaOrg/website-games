// Class 20, game day: the bathroom.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Show brushing, bathing and washing hands. The children say the doing-word.' },
  { kind: 'sort', title: 'What is it for? Touch a card, then its box', boxes: [{ w: 'foyin', yo: [{ w: 'foyin' }], en: 'for teeth' }, { w: 'we', yo: [{ w: 'we' }], en: 'for the body' }], cards: [{ w: 'pako', b: 0 }, { w: 'osewe', b: 1 }, { w: 'pakooyinbo', b: 0 }, { w: 'kainkain', b: 1 }, { w: 'osefoyin', b: 0 }, { w: 'garawa', b: 1 }] },
  { kind: 'torch', bg: 'bath', items: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'garawa', 'ferese'], find: ['pako', 'kainkain', 'osefoyin', 'garawa', 'osewe'], turns: 5 },
  { kind: 'act', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['we', 'foyin', 'fo_', 'gba', 'wo_'], turns: 6 },
  { kind: 'parrot', bg: 'bath', calls: [{ see: ['omo', 'foyin'], says: ['omo', 'foyin'] }, { see: ['baba', 'we'], says: ['baba', 'foyin'] }, { see: ['iya', 'fo_'], says: ['iya', 'fo_'] }, { see: ['omo', 'gba'], says: ['baba', 'gba'] }, { see: ['iya', 'we'], says: ['iya', 'wo_'] }, { see: ['baba', 'foyin'], says: ['baba', 'foyin'] }] },
  { kind: 'mime', words: ['foyin', 'we', 'fo_', 'wo_', 'gba', 'dana'], turns: 5 },
  { kind: 'shop', items: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'garawa', 'aso'], lists: [['ose'], ['pakooyinbo'], ['kainkain', 'osewe'], ['garawa', 'osefoyin']] },
  { kind: 'bye', title: 'We know all of these!', words: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'garawa', 'we', 'foyin', 'fo_'] },
];

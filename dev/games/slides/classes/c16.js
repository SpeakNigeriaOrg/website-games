// Class 16, game day: cleaning and clothes.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Everybody shows something they are wearing. Say its name if it is aṣọ or bàtà.' },
  { kind: 'sort', title: 'What do we need? Touch a card, then its box', boxes: [{ w: 'gba', yo: [{ w: 'gba' }], en: 'to sweep' }, { w: 'fo_', yo: [{ w: 'fo_' }], en: 'to wash' }, { w: 'wo_', yo: [{ w: 'wo_' }], en: 'to wear' }], cards: [{ w: 'igbale', b: 0 }, { w: 'garawa', b: 1 }, { w: 'aso', b: 2 }, { w: 'ikole', b: 0 }, { w: 'akisa', b: 1 }, { w: 'bata', b: 2 }, { w: 'ose', b: 1 }] },
  { kind: 'stage', bg: 'room', who: ['baba', 'iya', 'omo'], verbs: ['gba', 'ko_', 'fo_', 'wo_'], plays: [['baba', 'gba'], ['omo', 'wo_'], ['iya', 'fo_'], ['omo', 'ko_'], ['baba', 'fo_'], ['iya', 'wo_']] },
  { kind: 'parrot', bg: 'room', calls: [{ see: ['baba', 'gba'], says: ['iya', 'gba'] }, { see: ['omo', 'wo_'], says: ['omo', 'wo_'] }, { see: ['iya', 'fo_'], says: ['iya', 'ko_'] }, { see: ['omo', 'fo_'], says: ['omo', 'gba'] }, { see: ['baba', 'ko_'], says: ['baba', 'ko_'] }, { see: ['iya', 'wo_'], says: ['iya', 'wo_'] }] },
  { kind: 'mime', words: ['gba', 'ko_', 'fo_', 'wo_', 'si', 'ra'], turns: 5 },
  { kind: 'shop', items: ['igbale', 'ikole', 'garawa', 'akisa', 'bata', 'aso', 'ose', 'redio'], lists: [['bata'], ['igbale'], ['garawa', 'ose'], ['aso', 'akisa'], ['ikole', 'bata']] },
  { kind: 'ask', road: true, car: '🚲', title: 'Listen, touch the picture, and the bicycle rolls on', asks: [{ right: 'ikole', from: ['igbale', 'ikole', 'akisa', 'garawa'] }, { right: 'wo_', from: ['wo_', 'fo_', 'gba', 'ko_'] }, { right: 'garawa', from: ['garawa', 'ikole', 'aso', 'bata'] }, { right: 'gba', from: ['fo_', 'gba', 'si', 'ko_'] }, { right: 'aso', from: ['bata', 'aso', 'akisa', 'igbale'] }, { right: 'akisa', from: ['akisa', 'aso', 'garawa', 'ikole'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['igbale', 'ikole', 'garawa', 'akisa', 'bata', 'aso', 'gba', 'ko_', 'fo_', 'wo_'] },
];

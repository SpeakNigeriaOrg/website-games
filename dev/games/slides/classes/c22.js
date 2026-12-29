// Class 22, game day: the whole house. The curriculum’s pages of little words (slides 48, 49) come back in classes 73 to 76.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Name five things in your own room together.' },
  { kind: 'torch', bg: 'school', items: ['apoiwe', 'iwe', 'aago', 'aagoowo', 'apoti', 'akaba', 'aga', 'tabili'], find: ['aagoowo', 'iwe', 'akaba', 'apoti', 'aago'], turns: 5 },
  { kind: 'sort', title: 'Where does it live? Touch a card, then its box', boxes: [{ w: 'idana', yo: [{ w: 'idana' }], en: 'the kitchen' }, { w: 'we', yo: [{ w: 'we' }], en: 'the bathroom' }, { w: 'ka', yo: [{ w: 'ka' }], en: 'the classroom' }], cards: [{ w: 'ife', b: 0 }, { w: 'osewe', b: 1 }, { w: 'iwe', b: 2 }, { w: 'sibi', b: 0 }, { w: 'kainkain', b: 1 }, { w: 'apoiwe', b: 2 }, { w: 'firiji', b: 0 }, { w: 'pako', b: 1 }, { w: 'tabili', b: 2 }] },
  { kind: 'stage', bg: 'school', who: ['baba', 'iya', 'omo'], verbs: ['ka', 'ko', 'gun', 'gbe'], plays: [['omo', 'ka'], ['iya', 'ko'], ['baba', 'gun'], ['omo', 'gbe'], ['baba', 'ka'], ['iya', 'gbe']] },
  { kind: 'board', words: ['iwe', 'aago', 'apoti', 'akaba', 'aga', 'tabili', 'ife', 'sibi', 'abo', 'igbale', 'bata', 'aso', 'redio', 'foonu', 'ferese'] },
  { kind: 'mime', words: ['ka', 'ko', 'gun', 'gbe', 'dana', 'foyin'], turns: 5 },
  { kind: 'ask', road: true, car: '🚌', title: 'Listen, touch the picture, and the bus drives on', asks: [{ right: 'tabili', from: ['tabili', 'aga', 'apoti', 'akaba'] }, { right: 'ka', from: ['ka', 'ko', 'gbe', 'gun'] }, { right: 'foonu', from: ['foonu', 'redio', 'tv', 'aago'] }, { right: 'igbale', from: ['ikole', 'igbale', 'akisa', 'garawa'] }, { right: 'gun', from: ['gun', 'gbe', 'si', 'gba'] }, { right: 'apoiwe', from: ['apoiwe', 'iwe', 'aso', 'bata'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['iwe', 'aago', 'apoti', 'akaba', 'aga', 'tabili', 'ife', 'sibi', 'igbale', 'bata', 'aso', 'redio'] },
];

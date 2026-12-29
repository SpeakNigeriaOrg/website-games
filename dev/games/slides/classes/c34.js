// Class 34, game day: keeping clean.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Sing the song from last time. Everybody does the actions.' },
  { kind: 'scrub', title: 'Rub away the mud!', rounds: [{ w: 'bata', yo: ['Ẹ', { v: 'fọ' }, { w: 'bata' }, '!'], en: 'Wash the shoes!' }, { w: 'awo', yo: ['Ẹ', { v: 'fọ' }, { w: 'awo' }, '!'], en: 'Wash the plate!' }, { w: 'aso', yo: ['Ẹ', { v: 'fọ' }, { w: 'aso' }, '!'], en: 'Wash the clothes!' }, { w: 'maluu', yo: ['Ẹ', { v: 'wẹ' }, { w: 'maluu' }, '!'], en: 'Bathe the cow!' }] },
  { kind: 'sort', title: 'What do we use? Touch a card, then its box', boxes: [{ w: 'gba', yo: [{ w: 'gba' }], en: 'to sweep' }, { w: 'we', yo: [{ w: 'we' }], en: 'to bathe' }], cards: [{ w: 'igbale', b: 0 }, { w: 'osewe', b: 1 }, { w: 'ikole', b: 0 }, { w: 'kainkain', b: 1 }, { w: 'ile', b: 0 }, { w: 'garawa', b: 1 }] },
  { kind: 'mime', words: ['gba', 'fo_', 'we', 'foyin', 'jeun', 'ko_'], turns: 5 },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['gba', 'fo_', 'we', 'foyin', 'igbale', 'ose'] },
  { kind: 'simon', cmds: [{ w: 'gba', yo: ['Ẹ', { w: 'gba' }, '!'], en: 'Sweep, everybody!' }, { w: 'fo_', yo: ['Ẹ', { v: 'fọ' }, { w: 'owo' }, '!'], en: 'Wash your hands!' }, { w: 'foyin', yo: ['Ẹ', { w: 'foyin' }, '!'], en: 'Brush your teeth!' }, { w: 'we', yo: ['Ẹ', { w: 'we' }, '!'], en: 'Bathe, everybody!' }, { w: 'jo', yo: ['Ẹ', { w: 'jo' }, '!'], en: 'Now dance!' }] },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'ose', from: ['ose', 'pako', 'igbale'] }, { right: 'gba', from: ['gba', 'we', 'foyin'] }, { right: 'garawa', from: ['garawa', 'igo', 'abo'] }, { right: 'pako', from: ['pako', 'sibi', 'igbale', 'ose'] }, { right: 'we', from: ['fo_', 'we', 'gba', 'mu'] }, { right: 'igbale', from: ['ikole', 'akisa', 'igbale'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['gba', 'fo_', 'we', 'foyin', 'ose', 'pako', 'igbale', 'garawa', 'owo', 'enu'] },
];

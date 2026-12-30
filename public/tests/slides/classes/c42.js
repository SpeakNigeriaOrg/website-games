// Class 42, game day: two, three and four pieces.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Clap a word without saying it. Who can say a word with as many pieces?' },
  { kind: 'missing', rounds: [{ show: ['isu', 'omi', 'ile', 'iwe'], gone: 'isu' }, { show: ['sokoto', 'ogiri', 'tabili', 'ologbo'], gone: 'ogiri' }, { show: ['omode', 'iyawo', 'agbalagba', 'oluko', 'noosi'], gone: 'iyawo' }] },
  { kind: 'spell', title: 'Put the pieces in order', unit: 'piece', rounds: [{ w: 'sokoto', letters: ['ṣò', 'kò', 'tò'] }, { w: 'labalaba', letters: ['la', 'ba', 'lá', 'bá'] }, { w: 'alangba', letters: ['a', 'lá', 'ǹ', 'gbá'] }, { w: 'panapana', letters: ['pa', 'ná', 'pa', 'ná'] }] },
  { kind: 'stage', bg: 'kitchen', who: ['omode', 'iyawo', 'agbalagba'], verbs: ['jeun', 'mu', 'dana', 'jo'], plays: [['omode', 'mu'], ['iyawo', 'dana'], ['agbalagba', 'jeun'], ['omode', 'jo'], ['iyawo', 'mu']] },
  { kind: 'sort', look: true, title: 'How many claps? Touch a card, then its box', boxes: [{ yo: '👏👏', en: 'two' }, { yo: '👏👏👏', en: 'three' }, { yo: '👏👏👏👏', en: 'four' }], cards: [{ w: 'omi', b: 0 }, { w: 'labalaba', b: 2 }, { w: 'kiniun', b: 1 }, { w: 'isu', b: 0 }, { w: 'agbalagba', b: 2 }, { w: 'sokoto', b: 1 }, { w: 'tolotolo', b: 2 }, { w: 'igi', b: 0 }] },
  { kind: 'river', items: ['omi', 'isu', 'ogiri', 'ilekun', 'omode', 'agbalagba'], ways: [['isu', 'omi'], ['omode', 'ogiri'], ['ilekun', 'isu', 'agbalagba'], ['omi', 'agbalagba', 'omode'], ['ogiri', 'omi', 'ilekun', 'isu']] },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'omi', from: ['isu', 'omi', 'iwe', 'ife'] }, { right: 'ilekun', from: ['ogiri', 'ferese', 'ilekun', 'ile'] }, { right: 'isu', from: ['isu', 'gbaguuda', 'dodo', 'eja'] }, { right: 'omode', from: ['agbalagba', 'omode', 'oluko', 'baba'] }, { right: 'ogiri', from: ['tabili', 'ogiri', 'igi', 'aga'] }, { right: 'sokoto', from: ['aso', 'sokoto', 'bata', 'fila'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['isu', 'omi', 'ayo', 'iyawo', 'omode', 'ogiri', 'ilekun', 'sokoto', 'ologbo', 'tabili', 'agbalagba'] },
];

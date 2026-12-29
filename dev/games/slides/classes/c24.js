// Class 24, game day: animals at home.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'One child makes an animal’s sound. Who knows its Yorùbá name?' },
  { kind: 'torch', bg: 'farm', items: ['ologbo', 'aja', 'pepeye', 'okere', 'akuko', 'adie', 'ewure', 'maluu'], find: ['okere', 'maluu', 'ologbo', 'pepeye', 'ewure'], turns: 5 },
  { kind: 'sort', title: 'Two legs or four? Touch a card, then its box', boxes: [{ w: 'eye', yo: [{ w: 'eye' }], en: 'two legs, like a bird' }, { w: 'aja', yo: [{ w: 'aja' }], en: 'four legs, like a dog' }], cards: [{ w: 'akuko', b: 0 }, { w: 'ologbo', b: 1 }, { w: 'adie', b: 0 }, { w: 'ewure', b: 1 }, { w: 'pepeye', b: 0 }, { w: 'maluu', b: 1 }, { w: 'tolotolo', b: 0 }, { w: 'okere', b: 1 }] },
  { kind: 'act', bg: 'water', title: 'Who does what?', who: ['pepeye', 'ewure', 'maluu', 'akuko'], verbs: ['we', 'rin', 'mu', 'jeun', 'sare'], turns: 6 },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['ologbo', 'aja', 'pepeye', 'akuko', 'ewure', 'maluu'] },
  { kind: 'missing', rounds: [{ show: ['ologbo', 'aja', 'okere', 'ewure'], gone: 'okere' }, { show: ['akuko', 'adie', 'pepeye', 'maluu'], gone: 'adie' }, { show: ['aja', 'maluu', 'ewure', 'ologbo', 'pepeye'], gone: 'ewure' }] },
  { kind: 'ask', road: true, car: '🐢', title: 'Listen, touch the picture, and the tortoise walks on', asks: [{ right: 'ewure', from: ['ewure', 'aja', 'maluu', 'okere'] }, { right: 'akuko', from: ['adie', 'akuko', 'pepeye', 'ologbo'] }, { right: 'sun', from: ['sun', 'sare', 'fo', 'rin'] }, { right: 'ologbo', from: ['okere', 'ologbo', 'aja', 'ewure'] }, { right: 'adie', from: ['akuko', 'pepeye', 'adie', 'maluu'] }, { right: 'okere', from: ['okere', 'aja', 'ologbo', 'maluu'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['ologbo', 'aja', 'pepeye', 'okere', 'akuko', 'adie', 'ewure', 'maluu'] },
];

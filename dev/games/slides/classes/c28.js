// Class 28, game day: all the animals.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'One child walks like an animal. The others say its name.' },
  { kind: 'sort', title: 'Big or small? Touch a card, then its box', boxes: [{ w: 'erin', yo: ['Ó', { v: 'tóbi' }], en: 'big' }, { w: 'ekolo', yo: ['Ó', { v: 'kéré' }], en: 'small' }], cards: [{ w: 'kiniun', b: 0 }, { w: 'opolo', b: 1 }, { w: 'esin', b: 0 }, { w: 'alangba', b: 1 }, { w: 'maluu', b: 0 }, { w: 'okere', b: 1 }, { w: 'rakunmi', b: 0 }, { w: 'adaba', b: 1 }] },
  { kind: 'torch', bg: 'forest', items: ['erin', 'kiniun', 'ekun', 'esin', 'obo', 'ijapa', 'ehoro', 'ejo'], find: ['kiniun', 'ijapa', 'obo', 'ekun', 'ehoro'], turns: 5 },
  { kind: 'act', bg: 'forest', title: 'Who does what?', who: ['obo', 'ekun', 'ijapa', 'ejo'], verbs: ['fo', 'sare', 'rin', 'sun', 'jeun'], turns: 6 },
  { kind: 'board', words: ['erin', 'kiniun', 'ekun', 'esin', 'obo', 'ijapa', 'ehoro', 'aja', 'ologbo', 'maluu', 'ewure', 'adie', 'ejo', 'opolo', 'owiwi'] },
  { kind: 'missing', rounds: [{ show: ['erin', 'kiniun', 'ekun', 'esin'], gone: 'ekun' }, { show: ['obo', 'ijapa', 'ehoro', 'opolo'], gone: 'ehoro' }, { show: ['erin', 'obo', 'kiniun', 'ijapa', 'ejo'], gone: 'obo' }] },
  { kind: 'ask', road: true, car: '🐢', title: 'Listen, touch the picture, and the tortoise walks on', asks: [{ right: 'kiniun', from: ['kiniun', 'ekun', 'ologbo', 'aja'] }, { right: 'ehoro', from: ['ehoro', 'okere', 'obo', 'ijapa'] }, { right: 'esin', from: ['esin', 'maluu', 'ewure', 'rakunmi'] }, { right: 'ijapa', from: ['ijapa', 'ejo', 'opolo', 'alangba'] }, { right: 'erin', from: ['erin', 'maluu', 'esin', 'kiniun'] }, { right: 'ekun', from: ['ekun', 'kiniun', 'aja', 'obo'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['erin', 'kiniun', 'ekun', 'esin', 'obo', 'ijapa', 'ehoro', 'aja', 'ologbo', 'maluu', 'ewure', 'ejo'] },
];

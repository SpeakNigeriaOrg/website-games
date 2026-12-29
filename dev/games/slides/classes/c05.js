// Class 5, standard: my head. Curriculum slides 14, 16, 17. Added: what each part does (look, listen, eat, drink).
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “Kí ni orúkọ rẹ?” Then touch your own head and say: “Today, my head!”' },
  { kind: 'cards', words: ['ori', 'irun', 'oju', 'eti', 'imu', 'enu'] },
  { kind: 'body', fig: 'face', title: 'My head', parts: ['ori', 'irun', 'oju', 'eti', 'imu', 'enu'], turns: 5 },
  { kind: 'change', title: 'Pull a picture: where does the hand go?', line: ['Fi', { n: 'ọwọ́' }, 'sí', { r: 0 }, '!'], en: ['Put your hand on', { r: 0 }, '!'], rails: [{ ids: ['ori', 'irun', 'oju', 'eti', 'imu', 'enu'], en: { ori: 'your head', irun: 'your hair', oju: 'your eye', eti: 'your ear', imu: 'your nose', enu: 'your mouth' } }], scene: { cast: ['friend'], act: 'smile', part: { r: 0 } }, tell: 'The child pulls the pictures and gives the order. Everybody does it.' },
  { kind: 'simon', cmds: [{ w: 'ori', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'ori' }, '!'], en: 'Put your hand on your head!', act: 'touch', part: 'head' }, { w: 'imu', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'imu' }, '!'], en: 'Put your hand on your nose!', act: 'touch', part: 'nose' }, { w: 'eti', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'eti' }, '!'], en: 'Put your hand on your ear!', act: 'touch', part: 'ear' }, { w: 'irun', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'irun' }, '!'], en: 'Put your hand on your hair!', act: 'touch', part: 'hair' }, { w: 'enu', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'enu' }, '!'], en: 'Put your hand on your mouth!', act: 'touch', part: 'mouth' }] },
  { kind: 'cards', words: ['wo', 'gbo', 'jeun', 'mu'] },
  { kind: 'sort', title: 'What do they do? Touch a card, then its box', boxes: [{ w: 'oju', yo: [{ w: 'oju' }], en: 'eye' }, { w: 'eti', yo: [{ w: 'eti' }], en: 'ear' }, { w: 'enu', yo: [{ w: 'enu' }], en: 'mouth' }], cards: [{ w: 'wo', b: 0 }, { w: 'gbo', b: 1 }, { w: 'jeun', b: 2 }, { w: 'mu', b: 2 }, { w: 'soro', b: 2 }] },
  { kind: 'build', title: 'What is inside the word for eat?', parts: [['jẹ', 'eat', 'v'], ['ohun', 'a thing']], whole: 'jẹun', w: 'jeun', en: 'to eat: to eat something', why: 'Say jẹ and ohun fast, many times. You will hear jẹun!' },
  { kind: 'ask', asks: [{ right: 'oju', from: ['oju', 'eti', 'imu'] }, { right: 'jeun', from: ['jeun', 'mu', 'wo'] }, { right: 'irun', from: ['ori', 'irun', 'enu', 'eti'] }, { right: 'eti', from: ['eti', 'imu', 'oju', 'enu'] }] },
  { kind: 'bye', words: ['ori', 'irun', 'oju', 'eti', 'imu', 'enu', 'wo', 'gbo', 'jeun', 'mu'] },
];

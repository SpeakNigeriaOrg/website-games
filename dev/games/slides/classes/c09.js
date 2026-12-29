// Class 9, standard: my arms and hands. Curriculum slides 7, 13, 15, 19, 26. Added: clap, lift, write; the wrist is the neck of the hand.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Everybody waves with one hand, then the other. Say: “ọwọ́!”' },
  { kind: 'cards', words: ['ejika', 'apa', 'igunpa', 'abiya'] },
  { kind: 'body', fig: 'child', title: 'My arm', parts: ['ejika', 'apa', 'igunpa', 'owo'], turns: 4 },
  { kind: 'cards', words: ['owo', 'ika', 'eekanna', 'orunowo'] },
  { kind: 'body', fig: 'hand', title: 'My hand', parts: ['owo', 'ika', 'eekanna', 'orunowo'], turns: 4 },
  { kind: 'build', title: 'The hand has a neck!', parts: [['ọrùn', 'neck'], ['ọwọ́', 'hand']], whole: 'ọrùn ọwọ́', w: 'orunowo', en: 'wrist: the neck of the hand' },
  { kind: 'cards', words: ['patewo', 'gbe', 'ko'] },
  { kind: 'change', title: 'Pull a picture: where does the hand go?', line: ['Fi', { n: 'ọwọ́' }, 'sí', { r: 0 }, '!'], en: ['Put your hand on', { r: 0 }, '!'], rails: [{ ids: ['ejika', 'apa', 'igunpa', 'orunowo'], en: { ejika: 'your shoulder', apa: 'your arm', igunpa: 'your elbow', orunowo: 'your wrist' } }], scene: { cast: ['friend'], act: 'smile', part: { r: 0 } }, tell: 'The child pulls the pictures and gives the order. Everybody does it.' },
  { kind: 'build', title: 'What is inside the word for clap?', parts: [['pa', 'put together', 'v'], ['àtẹ́', 'something flat'], ['ọwọ́', 'hand']], whole: 'pàtẹ́wọ́', w: 'patewo', en: 'to clap: to put your flat hands together' },
  { kind: 'simon', cmds: [{ w: 'patewo', yo: ['Ẹ', { w: 'patewo' }, '!'], en: 'Clap, everybody!' }, { w: 'ejika', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'ejika' }, '!'], en: 'Put your hand on your shoulder!', act: 'touch', part: 'shoulder' }, { w: 'ko', yo: ['Ẹ', { w: 'ko' }, '!'], en: 'Write, everybody!' }, { w: 'igunpa', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'igunpa' }, '!'], en: 'Put your hand on your elbow!', act: 'touch', part: 'elbow' }] },
  { kind: 'ask', asks: [{ right: 'owo', from: ['owo', 'apa', 'ejika'] }, { right: 'patewo', from: ['patewo', 'gbe', 'ko'] }, { right: 'igunpa', from: ['igunpa', 'abiya', 'ejika', 'apa'] }, { right: 'eekanna', from: ['ika', 'eekanna', 'orunowo', 'owo'] }] },
  { kind: 'bye', words: ['ejika', 'apa', 'igunpa', 'abiya', 'owo', 'ika', 'eekanna', 'orunowo', 'patewo', 'gbe', 'ko'] },
];

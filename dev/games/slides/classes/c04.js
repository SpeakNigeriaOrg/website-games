// Class 4, game day: people and doing-words. The first sentences: who does what.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Each child says: “Mo wá láti ….”' },
  { kind: 'missing', rounds: [{ show: ['baba', 'iya', 'oluko', 'akekoo'], gone: 'iya' }, { show: ['soro', 'gbo', 'dide', 'jokoo'], gone: 'gbo' }, { show: ['obi', 'baba', 'wa', 'lo', 'soro'], gone: 'obi' }] },
  { kind: 'act', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['jokoo', 'lo', 'soro', 'wa'], n: true, turns: 6 },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'baba', from: ['iya', 'baba', 'akekoo', 'oluko'] }, { right: 'soro', from: ['soro', 'gbo', 'lo', 'dide'] }, { right: 'obi', from: ['iya', 'baba', 'obi', 'oluko'] }, { right: 'wa', from: ['wa', 'lo', 'gbo', 'jokoo'] }, { right: 'iya', from: ['iya', 'obi', 'akekoo', 'baba'] }, { right: 'gbo', from: ['dide', 'soro', 'gbo', 'wa'] }] },
  { kind: 'mime', words: ['soro', 'gbo', 'dide', 'jokoo', 'wa', 'lo'], turns: 5 },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['baba', 'iya', 'soro', 'gbo', 'oluko', 'jokoo'] },
  { kind: 'bye', title: 'We know all of these!', words: ['baba', 'iya', 'obi', 'soro', 'gbo', 'wa', 'lo', 'dide', 'jokoo'] },
];

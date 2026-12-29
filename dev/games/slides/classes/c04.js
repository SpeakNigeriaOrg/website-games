// Class 4, game day: people and doing-words. The first sentences: who does what.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Each child says: “Mo wá láti ….”' },
  { kind: 'missing', rounds: [{ show: ['baba', 'iya', 'oluko', 'akekoo'], gone: 'iya' }, { show: ['soro', 'gbo', 'dide', 'jokoo'], gone: 'gbo' }, { show: ['obi', 'baba', 'wa', 'lo', 'soro'], gone: 'obi' }] },
  { kind: 'act', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['jokoo', 'lo', 'soro', 'wa'], n: true, turns: 6 },
  { kind: 'windows', items: ['baba', 'soro', 'obi', 'wa', 'iya', 'gbo'], calls: ['iya', 'gbo', 'baba', 'wa', 'obi', 'soro'] },
  { kind: 'mime', words: ['soro', 'gbo', 'dide', 'jokoo', 'wa', 'lo'], turns: 5 },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['baba', 'iya', 'soro', 'gbo', 'oluko', 'jokoo'] },
  { kind: 'bye', title: 'We know all of these!', words: ['baba', 'iya', 'obi', 'soro', 'gbo', 'wa', 'lo', 'dide', 'jokoo'] },
];

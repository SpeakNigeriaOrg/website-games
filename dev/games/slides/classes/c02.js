// Class 2, game day: names, stand, sit, come, go.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say hello to each child by name.' },
  { kind: 'line', line: ['Orúkọ', 'mi', 'ni', { blank: 1 }], en: 'My name is ….', ask: ['Kí', 'ni', 'orúkọ', 'rẹ?'], askEn: 'What is your name?', tell: 'Be quick this time: each child says it, presses the hand, and the next one is ready.', turns: 10 },
  { kind: 'peek', words: ['oluko', 'akekoo', 'jokoo'], turns: 4 },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'jokoo', from: ['dide', 'jokoo', 'wa', 'lo'] }, { right: 'oluko', from: ['oluko', 'akekoo', 'dide', 'lo'] }, { right: 'lo', from: ['wa', 'lo', 'jokoo', 'dide'] }, { right: 'akekoo', from: ['wa', 'oluko', 'akekoo', 'jokoo'] }, { right: 'dide', from: ['jokoo', 'dide', 'lo', 'akekoo'] }, { right: 'wa', from: ['lo', 'dide', 'oluko', 'wa'] }] },
  { kind: 'mime', words: ['dide', 'jokoo', 'wa', 'lo', 'oluko', 'akekoo'], turns: 5 },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['oluko', 'akekoo', 'dide', 'jokoo', 'wa', 'lo'] },
  { kind: 'bye', title: 'We know all of these!', words: ['oluko', 'akekoo', 'dide', 'jokoo', 'wa', 'lo'] },
];

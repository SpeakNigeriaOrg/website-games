// Class 40, game day: words and their pieces.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'clap', tell: 'Each child says a word, and everybody claps it.' },
  { kind: 'windows', items: ['jo', 'ada', 'enu', 'ra', 'aja', 'agbalagba'] },
  { kind: 'spell', title: 'Put the pieces in order', unit: 'piece', rounds: [{ w: 'eja', letters: ['ẹ', 'ja'] }, { w: 'ada', letters: ['à', 'dá'] }, { w: 'okere', letters: ['ọ̀', 'kẹ́', 'rẹ́'] }, { w: 'agbalagba', letters: ['à', 'gbà', 'la', 'gbà'] }] },
  { kind: 'mime', words: ['wa', 'lo', 'jo', 'sun', 'ra', 'ko'], turns: 5 },
  { kind: 'sort', look: true, title: 'How many claps? Touch a card, then its box', boxes: [{ yo: '👏', en: 'one' }, { yo: '👏👏', en: 'two' }, { yo: '👏👏👏', en: 'three' }], cards: [{ w: 'opolo', b: 2 }, { w: 'jo', b: 0 }, { w: 'ile', b: 1 }, { w: 'tabili', b: 2 }, { w: 'ka', b: 0 }, { w: 'eti', b: 1 }, { w: 'garawa', b: 2 }, { w: 'fo', b: 0 }] },
  { kind: 'parrot', calls: [{ see: ['aja', 'sun'], says: ['aja', 'sun'] }, { see: ['oluko', 'jo'], says: ['oluko', 'korin'] }, { see: ['agbalagba', 'rin'], says: ['agbalagba', 'rin'] }, { see: ['aja', 'sare'], says: ['aja', 'sun'] }, { see: ['omo', 'jo'], says: ['oluko', 'jo'] }, { see: ['oluko', 'sun'], says: ['oluko', 'sun'] }] },
  { kind: 'ask', road: true, car: '🚲', title: 'Listen, touch the picture, and the bicycle rolls on', asks: [{ right: 'ada', from: ['ada', 'aja', 'aso', 'awo'] }, { right: 'eja', from: ['eti', 'eja', 'ejo', 'eye'] }, { right: 'lo', from: ['lo', 'wa', 'sun', 'jo'] }, { right: 'enu', from: ['eti', 'imu', 'enu', 'oju'] }, { right: 'ra', from: ['ko', 'ra', 'rin', 'fo'] }, { right: 'agbalagba', from: ['omo', 'agbalagba', 'iya', 'baba'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['wa', 'lo', 'jo', 'ra', 'sun', 'aja', 'eja', 'enu', 'ada', 'agbalagba'] },
];

// Class 54, game day: the months of the year.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'wave', tell: 'Say the twelve months together once, clapping.' },
  { kind: 'months', title: 'Listen! Touch the month', calls: ['m2', 'm6', 'm10', 'm4', 'm9', 'm1'] },
  { kind: 'pairs', title: 'Find a month and its name', words: ['m1', 'm3', 'm5', 'm7', 'm9', 'm11'] },
  { kind: 'months', title: 'Which month comes next?', after: true, calls: ['m8', 'm12', 'm5', 'm3', 'm11'] },
  { kind: 'spell', title: 'Put the pieces in order', unit: 'piece', rounds: [{ w: 'm3', letters: ['Ẹ', 'ré', 'nà'] }, { w: 'm6', letters: ['O', 'kú', 'dù'] }, { w: 'm7', letters: ['A', 'gẹ', 'mọ'] }, { w: 'm10', letters: ['Ọ̀', 'wà', 'wà'] }] },
  { kind: 'birthday', title: 'When is your birthday?', ask: [{ n: 'Oṣù' }, 'wo', 'ni', 'wọ́n', { v: 'bí' }, 'ọ?'], askEn: 'In which month were you born?', line: ['Wọ́n', { v: 'bí' }, 'mi', 'ní', { n: 'oṣù' }], tell: 'Ask the question. The child touches their month and answers with the whole sentence. Then everybody says it for that child: “Wọ́n bí … ní oṣù …”' },
  { kind: 'board', words: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12'] },
  { kind: 'bye', title: 'The months we know', words: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12'] },
];

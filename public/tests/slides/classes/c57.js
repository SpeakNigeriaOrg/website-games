// Class 57, standard: things I like to do, things I don’t like to do. Curriculum slides 136 and 137. Added: how ṣeré and kàwé are built; dance, sing, run, cook, sleep.
const en = { sere: 'play', jeun: 'eat', kawe: 'read', jo: 'dance', korin: 'sing', sare: 'run', sun: 'sleep', dana: 'cook' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', act: 'dance', tell: 'Ask: “What do you like to do after school?”' },
  { kind: 'cards', words: [{ w: 'sere', s: ['Mo', { v: 'fẹ́ràn' }, 'láti', 'máa', { w: 'sere' }, '.'], se: 'I like to play.' }, { w: 'jeun', s: ['Mo', { v: 'fẹ́ràn' }, 'láti', 'máa', { w: 'jeun' }, '.'], se: 'I like to eat.' }, { w: 'kawe', s: ['Mo', { v: 'fẹ́ràn' }, 'láti', 'máa', { w: 'kawe' }, '.'], se: 'I like to read.' }] },
  { kind: 'build', title: 'What is to play?', parts: [['ṣe', 'do', 'v'], ['eré', 'a game']], whole: 'ṣeré', w: 'sere', en: 'play: do a game', then: [{ title: 'What is to read?', parts: [['kà', 'read, count', 'v'], ['ìwé', 'a book']], whole: 'kàwé', w: 'kawe', en: 'read: read a book' }] },
  { kind: 'change', title: 'What do you like to do? Pull a picture', line: ['Mo', { v: 'fẹ́ràn' }, 'láti', 'máa', { r: 0 }, '.'], en: ['I like to', { r: 0 }, '.'], bg: 'yard', rails: [{ ids: ['sere', 'kawe', 'jo', 'korin', 'sare', 'dana'], en }], scene: { cast: ['child'], act: { r: 0 } }, tell: 'The child pulls a picture and says the sentence. Everybody does it.' },
  { kind: 'likes', doing: true, en, items: ['sere', 'kawe', 'jo', 'dana', 'sun'] },
  { kind: 'heard', doing: true, en, calls: [{ w: 'jeun', f: 'y', or: 'sun' }, { w: 'kawe', f: 'n', or: 'sere' }, { w: 'jo', f: 'y', or: 'korin' }, { w: 'sere', f: 'n', or: 'jeun' }] },
  { kind: 'line', open: true, cast: ['friend', 'child'], line: ['Mo', { v: 'fẹ́ràn' }, 'láti', 'máa', { blank: 1 }], en: 'I like to ….', title: 'What do you like to do?', tell: 'The child says one thing they like to do and shows it. Everybody does it too. Then the child presses the hand.', turns: 10 },
  { kind: 'bye', words: ['feran', 'sere', 'kawe', 'jeun', 'jo', 'korin', 'sare', 'dana'] },
];

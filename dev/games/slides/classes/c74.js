// Class 74, game day: the small words for people.
export default [
  { kind: 'hello', yo: ['Mo', 'ń', { v: 'jó!' }], en: 'I am dancing! Today we play.', act: 'dance', tell: 'Dance and say “Mo ń jó!” Then everybody dances and says “A ń jó!”' },
  { kind: 'meant', calls: [{ p: 'o', v: 'jo', or: ['mo', 'jeun'] }, { p: 'won', v: 'korin', or: ['a', 'sare'] }, { p: 'mo', v: 'jokoo', or: ['oo', 'rerin'] }, { p: 'a', v: 'jo', or: ['mo', 'korin'] }, { p: 'oo', v: 'sare', or: ['o', 'jo'] }] },
  { kind: 'mime', words: ['jo', 'korin', 'jeun', 'ka', 'sare', 'sun'], turns: 5 },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'jo', en: 'I am dancing.', say: ['Mo', 'ń', { w: 'jo' }, '.'], letters: ['Mo', 'ń', 'jó'] }, { w: 'ka', en: 'They are reading a book.', say: ['Wọ́n', 'ń', { v: 'ka' }, { n: 'ìwé' }, '.'], letters: ['Wọ́n', 'ń', 'ka', 'ìwé'] }, { w: 'korin', en: 'We are singing.', say: ['A', 'ń', { w: 'korin' }, '.'], letters: ['A', 'ń', 'kọrin'] }] },
  { kind: 'meant', title: 'With respect! Whom does she mean?', calls: [{ p: 'e1', v: 'jeun', or: ['o', 'jo'] }, { p: 'won1', v: 'ka', or: ['oo', 'korin'] }, { p: 'o', v: 'rerin', or: ['e1', 'sun'] }, { p: 'oo', v: 'jokoo', or: ['won1', 'jeun'] }] },
  { kind: 'stage', bg: 'yard', who: ['iya', 'baba', 'omokunrin', 'omobinrin'], verbs: ['jo', 'korin', 'jeun', 'sare'], plays: [['omobinrin', 'korin'], ['baba', 'jo'], ['iya', 'sare'], ['omokunrin', 'jeun']] },
  { kind: 'bye', words: ['jo', 'korin', 'jeun', 'ka', 'sare', 'rerin', 'jokoo', 'sun'] },
];

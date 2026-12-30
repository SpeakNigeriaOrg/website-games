// Class 73, standard: the small words for people. Curriculum slides 196 to 198, 48 and 49. Added: the verbs we know, so that each small word is met in a sentence; Ẹ and Wọ́n for one older person.
const notes = { oo: 'Yorùbá has one word for he, she and it: ó.', e: 'More than one person: ẹ.', e1: 'One older person is also ẹ. That is respect.', won1: 'We also say wọ́n for one older person. That is respect.' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today: I, you, he and she.', act: 'wave', tell: 'Point to yourself: “Èmi!” Point to the children: “Ẹ̀yin!” They copy you.' },
  { kind: 'persons', title: 'Whom does the girl mean?', set: ['mo', 'o', 'oo'], things: ['jo', 'korin', 'jeun'], notes, tell: 'Press the orange button: the light shows whom she means. Then give turns.' },
  { kind: 'persons', title: 'More than one person', set: ['a', 'e', 'won'], things: ['jo', 'sare', 'rerin'], notes, tell: 'Now there are two or more. Press the orange button, then give turns.' },
  { kind: 'persons', title: 'Respect: one older person', set: ['o', 'e1', 'oo', 'won1'], things: ['jeun', 'ka', 'jokoo'], notes, tell: 'To a friend we say o, to Grandmother ẹ. About a friend we say ó, about Grandfather wọ́n. A big word for a big person!' },
  { kind: 'meant', calls: [{ p: 'mo', v: 'jo', or: ['o', 'korin'] }, { p: 'oo', v: 'jeun', or: ['mo', 'jo'] }, { p: 'a', v: 'sare', or: ['won', 'rerin'] }, { p: 'e', v: 'korin', or: ['a', 'jo'] }] },
  { kind: 'act', title: 'Say it about the family', who: ['iya', 'baba', 'omokunrin', 'omobinrin'], verbs: ['jo', 'korin', 'jeun', 'ka', 'sare', 'sun'], tell: 'First the child says “Ìyá ń jó.” Then everybody says it with the small word: “Wọ́n ń jó.” About a child: “Ó ń jó.”' },
  { kind: 'bye', title: 'What can you do? Say: Mo ń …', words: ['jo', 'korin', 'jeun', 'ka', 'sare', 'rerin', 'jokoo'] },
];

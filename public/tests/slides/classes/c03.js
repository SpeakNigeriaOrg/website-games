// Class 3, standard: where I am from, my parents, what we call grown-ups. Curriculum slides 2 and 6. Added: talk, listen; how the words for teacher and student are built; the first drum.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask each child: “Kí ni orúkọ rẹ?” They remember the answer from last time.' },
  { kind: 'from', title: 'Where do you come from?', line: ['Mo', 'wá', 'láti', 'ìpínlẹ̀'], en: 'I come from … State.', tell: 'The child touches a place on the map and says the sentence. If a child’s family comes from somewhere else, say that name together instead.', turns: 10 },
  { kind: 'cards', words: ['baba', 'iya', { w: 'obi', s: ['Orúkọ', 'àwọn', { w: 'obi' }, 'mi', 'ni', '…'], se: 'My parents’ names are ….' }] },
  { kind: 'line', open: true, cast: ['mum', 'child', 'dad'], line: ['Orúkọ', 'àwọn', { w: 'obi' }, 'mi', 'ni', { blank: 1 }], en: 'My parents’ names are ….', title: 'Tell us your parents’ names', tell: 'The child says the sentence with their parents’ names, then presses the hand. One name is fine.', turns: 10 },
  { kind: 'change', title: 'Whose name is it? Pull a picture', line: [{ n: 'Orúkọ' }, { r: 0 }, 'mi', 'ni', '…'], en: ['The name of my', { r: 0 }, 'is …'], rails: [{ ids: ['baba', 'iya'], en: { baba: 'father', iya: 'mother' } }], scene: { who: { r: 0 }, act: 'smile' }, tell: 'The child pulls to Father or Mother, says the sentence and adds the name.' },
  { kind: 'film', title: 'Listen: the voice goes up and down', tone: { drum: true, a: { w: 'baba', syl: [['bà', 0], ['bá', 2]] }, b: { w: 'omo', syl: [['ọ', 1], ['mọ', 1]] } }, why: 'Bàbá starts low and jumps up. Ọmọ stays level.' },
  { kind: 'cards', words: ['ogbeni', 'aya', 'omidan'] },
  { kind: 'cards', words: ['soro', 'gbo'] },
  { kind: 'build', title: 'What is inside the word for teacher?', parts: [['olù', 'somebody who…'], ['kọ́', 'teach', 'v']], whole: 'olùkọ́', w: 'oluko', en: 'teacher: somebody who teaches' },
  { kind: 'build', title: 'And the word for student?', parts: [['a', 'somebody who…'], ['kọ́', 'learn', 'v'], ['ẹ̀kọ́', 'a lesson']], whole: 'akẹ́kọ̀ọ́', w: 'akekoo', en: 'student: somebody who learns a lesson', why: 'Teach and learn are the same little word: kọ́.' },
  { kind: 'simon', cmds: [{ w: 'dide', yo: ['Ẹ', { w: 'dide' }, '!'], en: 'Stand up, everybody!' }, { w: 'soro', yo: ['Ẹ', { w: 'soro' }, '!'], en: 'Talk, everybody!' }, { w: 'gbo', yo: ['Ẹ', { w: 'gbo' }, '!'], en: 'Listen, everybody!' }, { w: 'jokoo', yo: ['Ẹ', { w: 'jokoo' }, '!'], en: 'Sit down, everybody!' }] },
  { kind: 'ask', asks: [{ right: 'iya', from: ['baba', 'iya', 'oluko'] }, { right: 'soro', from: ['soro', 'jokoo', 'gbo'] }, { right: 'obi', from: ['akekoo', 'obi', 'iya'] }, { right: 'gbo', from: ['gbo', 'dide', 'soro', 'wa'] }] },
  { kind: 'bye', words: ['baba', 'iya', 'obi', 'soro', 'gbo', 'oluko'] },
];

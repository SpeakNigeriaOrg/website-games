// Class 4, game day: people and doing-words. The first whole sentences: who is doing what. The children ask each other where they come from.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say: “Ẹ dìde! Ẹ jókòó!” The children do it.' },
  { kind: 'friends', title: 'Ask a friend: where do you come from?', asks: [{ q: ['Kí', 'ni', { n: 'orúkọ' }, 'rẹ?'], qEn: 'What is your name?', answers: [{ yo: [{ n: 'Orúkọ' }, 'mi', 'ni', { name: 1 }, '.'], en: 'My name is {name}.', act: 'wave', cover: 1 }] }, { q: ['Níbo', 'ni', 'o', 'ti', { v: 'wá' }, '?'], qEn: 'Where do you come from?', answers: [{ yo: ['Mo', 'wá', 'láti', 'ìpínlẹ̀', '…'], en: 'I come from … State.', act: 'talk', cover: 1 }], start: ['Mo', 'wá', 'láti'] }], turns: 5 },
  { kind: 'act', lead: '“We know the people and we know what they do. Now put them together!” The small word ń means that it is happening now.', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['jokoo', 'lo', 'soro', 'wa'], n: true, turns: 6 },
  { kind: 'missing', rounds: [{ show: ['baba', 'iya', 'oluko', 'akekoo'], gone: 'iya' }, { show: ['soro', 'gbo', 'dide', 'jokoo'], gone: 'gbo' }, { show: ['obi', 'baba', 'wa', 'lo', 'soro'], gone: 'obi' }] },
  { kind: 'windows', items: ['baba', 'soro', 'obi', 'wa', 'iya', 'gbo'], calls: ['iya', 'gbo', 'baba', 'wa', 'obi', 'soro'] },
  { kind: 'mime', words: ['soro', 'gbo', 'dide', 'jokoo', 'wa', 'lo'], turns: 5 },
  { kind: 'caller', title: 'Who wants to be the teacher?', r: ['soro', 'gbo', 'dide', 'jokoo', 'wa', 'lo'], line: ['Ẹ', { r: 0 }, '!'], lineEn: '{r}, everybody!', en: { gbo: 'listen' }, turns: 4 },
  { kind: 'bye', title: 'We know all of these!', words: ['baba', 'iya', 'obi', 'oluko', 'akekoo', 'soro', 'gbo', 'wa', 'lo', 'dide', 'jokoo'] },
];

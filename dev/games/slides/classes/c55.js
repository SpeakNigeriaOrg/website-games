// Class 55, standard: things I like, things I don’t like. Curriculum slides 132 to 135. The curriculum gives mi ò and mo ò; mi ò is used, and the teacher is told about the other.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we say what we like.', tell: 'Ask: “What do you like very much?”' },
  { kind: 'cards', words: [{ w: 'feran', s: ['Mo', { v: 'fẹ́ràn' }, { w: 'aja' }, '.'], se: 'I like dogs.' }, { w: 'keke', s: ['Mo', { v: 'fẹ́ràn' }, { w: 'keke' }, '.'], se: 'I like the bicycle.' }, { w: 'asotuntun', s: ['Mo', { v: 'fẹ́ràn' }, { w: 'asotuntun' }, '.'], se: 'I like new clothes.' }] },
  { kind: 'build', title: 'How do we say new?', parts: [['tun', 'be new', 'v'], ['tun', 'be new', 'v']], whole: 'tuntun', w: 'asotuntun', en: 'new', why: 'Say it twice: tun, tun. Aṣọ tuntun are new clothes.' },
  { kind: 'change', title: 'What do you like? Pull a picture', line: ['Mo', { v: 'fẹ́ràn' }, { r: 0 }, '.'], en: ['I like', { r: 0 }, '.'], rails: [{ ids: ['aja', 'asotuntun', 'keke', 'ologbo', 'dodo', 'iwe'], en: { aja: 'dogs', asotuntun: 'new clothes', keke: 'the bicycle', ologbo: 'cats', dodo: 'fried plantain', iwe: 'books' } }], scene: { cast: ['child'], act: 'laugh', thing: { r: 0 } }, tell: 'The child pulls a picture and says the sentence.' },
  { kind: 'build', title: 'And if I don’t like it?', parts: [['mi', 'I'], ['ò', 'not'], ['fẹ́ràn', 'like', 'v']], whole: 'mi ò fẹ́ràn', draw: 'one-shake-child', act: 'shake', en: 'I don’t like', why: 'You will also hear mo ò fẹ́ràn. Both are good.' },
  { kind: 'likes', items: ['aja', 'keke', 'asotuntun', 'dodo', 'ejo'], en: { aja: 'dogs', keke: 'the bicycle', asotuntun: 'new clothes', dodo: 'fried plantain', ejo: 'snakes' } },
  { kind: 'heard', en: { aja: 'dogs', keke: 'the bicycle', asotuntun: 'new clothes', ologbo: 'cats' }, calls: [{ w: 'aja', f: 'y', or: 'keke' }, { w: 'asotuntun', f: 'n', or: 'aja' }, { w: 'keke', f: 'n', or: 'asotuntun' }, { w: 'ologbo', f: 'y', or: 'aja' }] },
  { kind: 'line', open: true, cast: ['friend', 'child'], line: ['Mi', 'ò', { v: 'fẹ́ràn' }, { blank: 1 }], en: 'I don’t like ….', title: 'What don’t you like?', tell: 'The child says one thing they don’t like, then presses the hand. If they need a word, help them.', turns: 10 },
  { kind: 'bye', words: ['feran', 'aja', 'keke', 'asotuntun', 'ologbo', 'dodo'] },
];

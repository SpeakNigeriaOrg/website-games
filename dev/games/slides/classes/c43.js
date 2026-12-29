// Class 43, standard: my family, parents and children. Curriculum slides 103, 104 and 107. Added: man, woman; how òbí, ọmọkùnrin and ọmọbìnrin are built.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we talk about the family.', cast: ['grandpa', 'dad', 'child', 'mum', 'friend'], tell: 'Ask: “Who lives in your house?”' },
  { kind: 'cards', words: [{ w: 'ebi', s: ['Èyí', 'ni', { w: 'ebi' }, 'mi', '.'], se: 'This is my family.' }, { w: 'obi', s: ['Èyí', 'ni', 'àwọn', { w: 'obi' }, 'mi', '.'], se: 'These are my parents.' }, { w: 'okunrin', s: [{ w: 'okunrin' }, 'ń', { w: 'rin' }, '.'], se: 'The man is walking.' }, { w: 'obinrin', s: [{ w: 'obinrin' }, 'ń', { w: 'korin' }, '.'], se: 'The woman is singing.' }] },
  { kind: 'tree', title: 'Parents and children', tree: 'small', meet: ['b', 'i', 'ok', 'ob'], calls: ['i', 'ok', 'b', 'ob'] },
  { kind: 'build', title: 'What is a parent?', parts: [['ò', 'somebody who…'], ['bí', 'give birth', 'v']], whole: 'òbí', w: 'obi', en: 'parent: somebody who has a child' },
  { kind: 'build', title: 'Two words run together', parts: [['ọmọ', 'child'], ['ọkùnrin', 'man, male']], whole: 'ọmọkùnrin', w: 'omokunrin', en: 'boy', why: 'Say ọmọ ọkùnrin fast, and it becomes ọmọkùnrin.', then: [{ title: 'And a girl?', parts: [['ọmọ', 'child'], ['obìnrin', 'woman, female']], whole: 'ọmọbìnrin', w: 'omobinrin', en: 'girl' }] },
  { kind: 'change', title: 'Show us your people! Pull a picture', line: ['Èyí', 'ni', { r: 0 }, 'mi', '.'], en: ['This is my', { r: 0 }, '.'], rails: [{ ids: ['baba', 'iya', 'ebi', 'ore', 'oluko'], en: { baba: 'father', iya: 'mother', ebi: 'family', ore: 'friend', oluko: 'teacher' } }], scene: { cast: ['child'], act: 'call', thing: { r: 0 } }, tell: 'The child pulls a picture and says who it is: “This is my mother.”' },
  { kind: 'act', title: 'What is the family doing?', who: ['baba', 'iya', 'omokunrin', 'omobinrin'], verbs: ['dana', 'ka', 'jo', 'jeun', 'sun', 'gba'], turns: 6 },
  { kind: 'ask', asks: [{ right: 'obi', from: ['obi', 'ebi', 'omo'] }, { right: 'okunrin', from: ['obinrin', 'okunrin', 'omokunrin'] }, { right: 'omobinrin', from: ['omobinrin', 'omokunrin', 'obinrin'] }, { right: 'ebi', from: ['ore', 'obi', 'ebi', 'baba'] }] },
  { kind: 'bye', words: ['ebi', 'obi', 'baba', 'iya', 'okunrin', 'obinrin', 'omokunrin', 'omobinrin'] },
];

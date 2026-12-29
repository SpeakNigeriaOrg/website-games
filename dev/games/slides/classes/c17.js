// Class 17, standard: the kitchen. Curriculum slides 37, 38, 47. Added: cook; how the word for cook is built (make fire).
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “Where do we cook?” Then: “Ilé ìdáná!”' },
  { kind: 'cards', words: [{ w: 'ife', s: ['Mo', 'bu', 'omi', 'sínú', { w: 'ife' }, '.'], se: 'I put water in the cup.' }, { w: 'sibi', s: [{ w: 'sibi' }, { v: 'wà' }, 'lọ́wọ́', 'mi.'], se: 'There is a spoon in my hand.' }, { w: 'abo', s: ['Oúnjẹ', 'mi', { v: 'wà' }, 'nínú', { w: 'abo' }, '.'], se: 'My food is in the bowl.' }, 'awo', { w: 'idana', s: [{ w: 'idana' }, { v: 'wà' }, 'ní', 'iyàrá', 'ìdáná.'], se: 'The stove is in the kitchen.' }, { w: 'firiji', s: ['Lọ', { v: 'mú' }, 'omi', 'wá', 'nínú', { w: 'firiji' }, '.'], se: 'Go and bring water from the fridge.' }] },
  { kind: 'scene', bg: 'kitchen', title: 'In the kitchen', items: ['ife', 'sibi', 'abo', 'awo', 'idana', 'firiji', 'ikoko'], turns: 5 },
  { kind: 'cards', words: ['dana', 'jeun', 'mu'] },
  { kind: 'build', title: 'What is inside the word for cook?', parts: [['dá', 'make', 'v'], ['iná', 'fire']], whole: 'dáná', w: 'dana', en: 'to cook: to make fire', why: 'Long ago, cooking always began with a fire.', then: [{ title: 'Now make it longer', parts: [['ì', 'the act of…'], ['dáná', 'cook', 'v']], whole: 'ìdáná', w: 'dana', en: 'cooking' }, { title: 'And longer!', parts: [['ilé', 'a house'], ['ìdáná', 'cooking']], whole: 'ilé ìdáná', draw: 'kitchen', en: 'kitchen: the house of cooking' }] },
  { kind: 'build', title: 'And the word for fridge?', parts: [['àpótí', 'a box'], ['ì', 'for…'], ['mú', 'making', 'v'], ['tútù', 'cold', 'v']], whole: 'àpótí ìmótútù', w: 'firiji', en: 'fridge: a box that makes things cold' },
  { kind: 'act', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['dana', 'jeun', 'mu', 'fo_'], turns: 6 },
  { kind: 'ask', asks: [{ right: 'sibi', from: ['sibi', 'ife', 'abo'] }, { right: 'idana', from: ['firiji', 'idana', 'ikoko'] }, { right: 'dana', from: ['dana', 'jeun', 'mu'] }, { right: 'abo', from: ['awo', 'abo', 'ife', 'sibi'] }] },
  { kind: 'bye', words: ['ife', 'sibi', 'abo', 'awo', 'idana', 'firiji', 'ikoko', 'dana', 'jeun', 'mu'] },
];

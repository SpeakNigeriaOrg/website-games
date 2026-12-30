// Class 77, standard: the numbers from 1 to 10. Curriculum slides 199 and 200. Added: we count with cowries, the old money, and see why eéjì is “two” when we count things.
export default [
  { kind: 'hello', yo: ['Ení,', 'èjì,', 'ẹ̀ta!'], en: 'One, two, three!', act: 'clap', tell: 'Everybody shows ten fingers. Say the chant from ení to ẹ̀wá, one finger for each number. Again, faster!' },
  { kind: 'cards', title: 'One verb: count, and read', words: [{ w: 'owo_', s: ['Mò', 'ń', { v: 'ka' }, { w: 'owo_' }, '.'], se: 'I am counting money.' }, { w: 'iwe', s: ['Mò', 'ń', { v: 'ka' }, { w: 'iwe' }, '.'], se: 'I am reading a book. Reading and counting are the same word!' }] },
  { kind: 'cowries', to: 5, title: 'These shells were money once: owó ẹyọ' },
  { kind: 'cowries', from: 5, to: 10 },
  { kind: 'lay', calls: [3, 5, 2, 7, 10] },
  { kind: 'ask', title: 'Listen, and touch the number', asks: [{ right: 'n4', from: ['n4', 'n1', 'n6'] }, { right: 'n8', from: ['n7', 'n9', 'n8'] }, { right: 'n1', from: ['n2', 'n1', 'n3'] }, { right: 'n6', from: ['n6', 'n8', 'n5'] }] },
  { kind: 'build', title: 'When we count money or things, two is eéjì. Why?', parts: [['owó', 'money'], ['èjì', 'two']], whole: 'eéjì', draw: 'shell', en: 'two, when we count', why: 'Say owó èjì quickly, again and again: eéjì!', then: [{ title: 'And three?', parts: [['owó', 'money'], ['ẹ̀ta', 'three']], whole: 'ẹẹ́ta', draw: 'shell', en: 'three, when we count' }] },
  { kind: 'bye', title: 'Count with me!', words: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10'] },
];

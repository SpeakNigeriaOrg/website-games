// Class 75, standard: one to ten; how many do you have? Mélòó.
export default [
  { kind: 'hello', yo: ['Ení,', 'èjì,', 'ẹ̀ta!'], en: 'One, two, three!', act: 'clap', tell: '“In the morning I greet everybody at home. How many are they?” Count people on your fingers: “Ení, èjì, ẹ̀ta!” Then everybody shows ten fingers. Say the chant from ení to ẹ̀wá, one finger for each number. Again, faster!' },
  { kind: 'cards', title: 'One verb: count, and read', words: [{ w: 'owo_', s: ['Mo', 'ń', { v: 'ka' }, { w: 'owo_' }, '.'], se: 'I am counting money.' }, { w: 'iwe', s: ['Mo', 'ń', { v: 'ka' }, { w: 'iwe' }, '.'], se: 'I am reading a book. Reading and counting are the same word!' }] },
  { kind: 'cowries', to: 5, title: 'These shells were money once: owó ẹyọ' },
  { kind: 'cowries', from: 5, to: 10 },
  { kind: 'lay', calls: [3, 5, 2, 7, 10] },
  { kind: 'friends', lead: '“We can count shells. Now let us count what we have!”', title: 'Ask a friend: how many do you have?', q: [{ r: 0 }, 'mélòó', 'ni', 'o', { v: 'ní' }, '?'], qEn: 'How many {r} do you have?', r: ['iwe', 'fila', 'aja', 'ologbo', 'keke'], en: { iwe: 'books', fila: 'caps', bata: 'shoes', keke: 'bicycles', aja: 'dogs', ologbo: 'cats', aburo: 'younger brothers or sisters', egbon: 'older brothers or sisters', ore: 'friends' }, p: ['k1', 'k2', 'k3', 'k4', 'k5'], line: ['Mo', { v: 'ní' }, { r: 0 }, { p: 0 }, '.'], lineEn: 'I have {0} {r}.', start: ['Mo', { v: 'ní' }], turns: 5, tell: 'When we count things, the number comes after the thing and begins with m: ìwé méjì. Only one is kan. Mélòó, how many, has the same m. A child who has none says: “Mi ò ní ajá.”' },
  { kind: 'ask', title: 'Listen, and touch the number', asks: [{ right: 'n4', from: ['n4', 'n1', 'n6'] }, { right: 'n8', from: ['n7', 'n9', 'n8'] }, { right: 'n1', from: ['n2', 'n1', 'n3'] }, { right: 'n6', from: ['n6', 'n8', 'n5'] }] },
  { kind: 'build', title: 'When we count money or things, two is eéjì. Why?', parts: [['owó', 'money'], ['èjì', 'two']], whole: 'eéjì', draw: 'shell', en: 'two, when we count', why: 'Say owó èjì quickly, again and again: eéjì!', then: [{ title: 'And three?', parts: [['owó', 'money'], ['ẹ̀ta', 'three']], whole: 'ẹẹ́ta', draw: 'shell', en: 'three, when we count' }] },
  { kind: 'bye', title: 'Count with me!', words: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10'] },
];

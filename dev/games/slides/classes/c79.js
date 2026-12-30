// Class 79, standard: the numbers from 11 to 20. Curriculum slide 201. Added: what each is made of; up to 14 we add to ten, from 15 we take away from twenty.
export default [
  { kind: 'hello', yo: ['A', 'ń', { v: 'ka' }, { w: 'owo_' }, '!'], en: 'We are counting money! Today we count past ten.', act: 'clap', tell: 'Count from ení to ẹ̀wá together on ten fingers. Then ask: “And now? No more fingers!”' },
  { kind: 'cowries', from: 10, to: 14, title: 'Ten, and one more …' },
  { kind: 'build', title: 'Ten and one more', parts: [['oókan', 'one'], ['lé', 'more than'], ['ẹ̀wá', 'ten']], whole: 'oókànlá', w: 'n11', en: 'eleven: one more than ten', why: 'The little lá at the end says “more than ten”.', then: [{ title: 'From fifteen we look at twenty', parts: [['aárùn-ún', 'five'], ['dín', 'less'], ['ní', 'in'], ['ogún', 'twenty']], whole: 'aárùn-úndínlógún', w: 'n15', en: 'fifteen: five less than twenty', why: 'It is like the clock: a quarter to four.' }] },
  { kind: 'sums', title: 'How many are missing from twenty? Touch a number', set: [15, 16, 17, 18, 19, 20], tell: 'Two mats hold twenty. Press the orange button: count the empty places together. Five are missing: aárùn-ún dín ní ogún. Then give turns.' },
  { kind: 'lay', title: 'Listen! Lay down that many shells', max: 20, calls: [11, 15, 13, 20] },
  { kind: 'ask', title: 'Listen, and touch the number', asks: [{ right: 'n12', from: ['n12', 'n2', 'n18'] }, { right: 'n19', from: ['n11', 'n19', 'n16'] }, { right: 'n14', from: ['n16', 'n4', 'n14'] }, { right: 'n20', from: ['n10', 'n20', 'n12'] }] },
  { kind: 'bye', title: 'Count with me!', words: ['n11', 'n12', 'n13', 'n14', 'n15', 'n16', 'n17', 'n18', 'n19', 'n20'] },
];

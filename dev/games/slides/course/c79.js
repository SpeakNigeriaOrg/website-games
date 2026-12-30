// Class 79, standard: big numbers, counted in twenties.
const how = { 40: 'Ogún méjì: two twenties.', 60: 'Three twenties.', 80: 'Four twenties.', 100: 'Five twenties.', 50: 'Ten less than sixty.', 70: 'Ten less than eighty.', 90: 'Ten less than a hundred.' };
export default [
  { kind: 'hello', yo: ['A', 'ń', { v: 'ka' }, { w: 'owo_' }, '!'], en: 'We are counting money! Today we count as far as a thousand.', act: 'clap', tell: 'Ten children have a hundred fingers. How do we count them all? In Yorùbá we count in twenties: fingers and toes!' },
  { kind: 'sums', lead: '“You know twenty: ogún. What comes after it?”', title: 'More than twenty, less than thirty', set: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30], tell: 'It goes as before: up to four we add to twenty, from five we take away from thirty. Do two or three together, then give turns.' },
  { kind: 'build', lead: '“Three tens are thirty. For forty we go back to the twenties: all fingers and toes of two people!”', title: 'What is forty?', parts: [['ogún', 'twenty'], ['èjì', 'two']], whole: 'ogójì', w: 'n40', en: 'forty: two twenties', then: [{ title: 'And sixty?', parts: [['ogún', 'twenty'], ['ẹ̀ta', 'three']], whole: 'ọgọ́ta', w: 'n60', en: 'sixty: three twenties' }] },
  { kind: 'sums', title: 'Sacks of twenty. Touch a number', set: [40, 60, 80, 100, 50, 70, 90], notes: how, tell: 'In every sack are twenty shells. Press the orange button to go through them. First the whole sacks, then the ones with ten taken away.' },
  { kind: 'sums', lead: '“And who has even more shells than that? A king!”', title: 'Sacks of two hundred. Touch a number', set: [200, 400, 600, 800, 1000, 300, 500, 700, 900], tell: 'Now every sack holds igba, two hundred. Only listen and say them once: nobody has to remember these today.' },
  { kind: 'ask', title: 'Listen, and touch the number', asks: [{ right: 'n40', from: ['n40', 'n60', 'n20'] }, { right: 'n100', from: ['n80', 'n100', 'n30'] }, { right: 'n21', from: ['n29', 'n25', 'n21'] }, { right: 'n60', from: ['n50', 'n60', 'n80'] }] },
  { kind: 'bye', title: 'Count in tens with me!', words: ['n10', 'n20', 'n30', 'n40', 'n50', 'n60', 'n70', 'n80', 'n90', 'n100'] },
];

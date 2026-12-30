// Class 82, game day: the numbers up to 100.
export default [
  { kind: 'hello', yo: [{ w: 'n100' }, '!'], en: 'One hundred! Today we play.', act: 'dance', tell: 'Count in tens to a hundred, first slowly, then as fast as you can.' },
  { kind: 'ask', road: true, title: 'Listen, touch the number, and the car drives on', asks: [{ right: 'n20', from: ['n20', 'n30', 'n40', 'n60'] }, { right: 'n40', from: ['n60', 'n40', 'n80', 'n100'] }, { right: 'n100', from: ['n20', 'n80', 'n100', 'n60'] }, { right: 'n30', from: ['n40', 'n20', 'n50', 'n30'] }, { right: 'n80', from: ['n80', 'n60', 'n100', 'n40'] }] },
  { kind: 'sort', title: 'Smaller or bigger than fifty? Touch a card, then its box', boxes: [{ yo: '< 50', en: 'smaller' }, { yo: '> 50', en: 'bigger' }], cards: [20, 60, 40, 100, 30, 80, 25, 90].map((n) => ({ yo: [{ w: 'n' + n }], b: n < 50 ? 0 : 1 })) },
  { kind: 'river', items: ['n20', 'n30', 'n40', 'n60', 'n80', 'n100'], ways: [['n20', 'n40'], ['n100', 'n80'], ['n30', 'n60', 'n20'], ['n40', 'n100', 'n30'], ['n80', 'n60', 'n40', 'n20']] },
  { kind: 'spell', title: 'Put the numbers in order, from small to big', unit: 'word', rounds: [{ w: 'n20', en: 'twenty, forty, sixty, eighty, a hundred', say: ['ogún,', 'ogójì,', 'ọgọ́ta,', 'ọgọ́rin,', 'ọgọ́rùn-ún'], letters: ['ogún', 'ogójì', 'ọgọ́ta', 'ọgọ́rin', 'ọgọ́rùn-ún'] }] },
  { kind: 'lay', thing: 'adie', one: 'hen', many: 'hens', calls: [5, 2, 9, 7] },
  { kind: 'board', words: ['n5', 'n10', 'n15', 'n20', 'n25', 'n30', 'n40', 'n50', 'n60', 'n80', 'n90', 'n100'] },
  { kind: 'bye', title: 'We can count to a hundred!', words: ['n20', 'n30', 'n40', 'n50', 'n60', 'n70', 'n80', 'n90', 'n100', 'n200', 'n1000'] },
];

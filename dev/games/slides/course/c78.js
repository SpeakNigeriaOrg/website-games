// Class 78, game day: count to twenty.
export default [
  { kind: 'hello', yo: [{ n: 'Ẹ̀wá' }, ',', { n: 'ogún' }, '!'], en: 'Ten, twenty! Today we play.', act: 'jump', tell: 'Say a number up to twenty. Whoever can, says the number that comes next.' },
  { kind: 'lay', max: 20, calls: [12, 17, 14, 19] },
  { kind: 'sort', title: 'Built up from ten, or down from twenty? Touch a card, then its box', boxes: [{ yo: '10 +', en: 'ten and more' }, { yo: '20 −', en: 'twenty less some' }], cards: [11, 16, 13, 19, 12, 15, 14, 18].map((n) => ({ yo: [{ w: 'n' + n }], b: n < 15 ? 0 : 1 })) },
  { kind: 'lay', thing: 'igo', one: 'bottle', many: 'bottles', calls: [4, 8, 3, 10] },
  { kind: 'friends', hidden: true, title: 'Think of a number! How many?', q: ['Mélòó', 'ni', '?'], qEn: 'How many is it?', p: ['n11', 'n12', 'n15', 'n17', 'n19', 'n20'], line: [{ p: 0 }, 'ni', '.'], lineEn: 'It is {0}.', turns: 10 },
  { kind: 'river', items: ['n12', 'n17', 'n14', 'n19', 'n11', 'n20'], ways: [['n11', 'n12'], ['n20', 'n19'], ['n12', 'n14', 'n17'], ['n19', 'n11', 'n14'], ['n20', 'n17', 'n12', 'n11']] },
  { kind: 'board', words: ['n3', 'n7', 'n10', 'n11', 'n12', 'n13', 'n14', 'n15', 'n16', 'n17', 'n19', 'n20'] },
  { kind: 'bye', title: 'We can count to twenty!', words: ['n10', 'n11', 'n12', 'n13', 'n14', 'n15', 'n16', 'n17', 'n18', 'n19', 'n20'] },
];

// Class 76, game day: count to ten.
export default [
  { kind: 'hello', yo: ['Ení,', 'èjì,', 'ẹ̀ta!'], en: 'One, two, three! Today we play.', act: 'jump', tell: 'Say a number: everybody jumps or claps that many times and counts aloud.' },
  { kind: 'lay', calls: [4, 6, 9, 1, 8] },
  { kind: 'spell', turns: 8, title: 'Put the numbers in order', unit: 'word', rounds: [{ w: 'n1', en: 'One, two, three, four, five.', say: ['ení,', 'èjì,', 'ẹ̀ta,', 'ẹ̀rin,', 'àrún'], letters: ['ení', 'èjì', 'ẹ̀ta', 'ẹ̀rin', 'àrún'] }, { w: 'n6', en: 'Six, seven, eight, nine, ten.', say: ['ẹ̀fà,', 'èje,', 'ẹ̀jọ,', 'ẹ̀sán,', 'ẹ̀wá'], letters: ['ẹ̀fà', 'èje', 'ẹ̀jọ', 'ẹ̀sán', 'ẹ̀wá'] }] },
  { kind: 'friends', title: 'And in your family?', q: [{ r: 0 }, 'mélòó', 'lo', { v: 'ní' }, '?'], qEn: 'How many {r} do you have?', r: ['aburo', 'egbon', 'ore', 'iwe'], en: { iwe: 'books', fila: 'caps', bata: 'shoes', keke: 'bicycles', aja: 'dogs', ologbo: 'cats', aburo: 'younger brothers or sisters', egbon: 'older brothers or sisters', ore: 'friends' }, p: ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'], line: ['Mo', { v: 'ní' }, { r: 0 }, { p: 0 }, '.'], lineEn: 'I have {0} {r}.', start: ['Mo', { v: 'ní' }], turns: 5, tell: 'Practise the numbers with the words for the family. A child who has none says: “Mi ò ní àbúrò.”' },
  { kind: 'lay', thing: 'eyin_', draw: 'egg', one: 'egg', many: 'eggs', calls: [2, 6, 4, 9] },
  { kind: 'board', words: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10'] },
  { kind: 'bye', title: 'Now count down from ten!', words: ['n10', 'n9', 'n8', 'n7', 'n6', 'n5', 'n4', 'n3', 'n2', 'n1'] },
];

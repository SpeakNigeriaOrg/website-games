// Class 76, game day: whose is it, and who got it?
export default [
  { kind: 'hello', yo: [{ n: 'Ajá' }, 'mi!'], en: 'My dog! Today we play.', act: 'jump', tell: 'Call: “Ìwé ta ni?” (Whose book is it?) The child who has a book answers: “Ìwé mi!”' },
  { kind: 'meant', mode: 'mine', title: 'Listen! Whose is it?', calls: [{ p: 'oo', v: 'aja', or: ['mo', 'ile'] }, { p: 'a', v: 'iwe', or: ['e', 'bata'] }, { p: 'mo', v: 'bata', or: ['o', 'aja'] }, { p: 'e', v: 'ile', or: ['won', 'aso'] }] },
  { kind: 'change', title: 'Pull two pictures: whose, and what?', line: [{ r: 0 }, { r: 1 }, '!'], en: [{ r: 1 }, { r: 0 }, '!'], rails: [{ ids: ['iwe', 'bata', 'aja', 'aso', 'ile'], en: { iwe: 'book', bata: 'shoes', aja: 'dog', aso: 'clothes', ile: 'house' } }, { ids: ['iya', 'baba', 'omokunrin', 'omobinrin'], en: { iya: 'Mother’s', baba: 'Father’s', omokunrin: 'the boy’s', omobinrin: 'the girl’s' } }], scene: { who: { r: 1 }, act: 'laugh', thing: { r: 0 } }, tell: 'First the thing, then the owner: “ìwé ìyá”. Then everybody says it with the small word: “ìwé wọn”, or for a child “ìwé rẹ̀”.' },
  { kind: 'meant', mode: 'obj', title: 'Listen! Who got it?', calls: [{ p: 'o', v: 'aso', or: ['mo', 'iwe'] }, { p: 'a', v: 'bata', or: ['won', 'aso'] }, { p: 'oo', v: 'iwe', or: ['a', 'bata'] }, { p: 'e', v: 'iwe', or: ['mo', 'aso'] }] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'iwe', en: 'The teacher gave me a book.', say: [{ n: 'Olùkọ́' }, { v: 'fún' }, 'mi', 'ní', { w: 'iwe' }, '.'], letters: ['Olùkọ́', 'fún', 'mi', 'ní', 'ìwé'] }, { w: 'aja', en: 'My dog is running.', say: [{ n: 'Ajá' }, 'mi', 'ń', { w: 'sare' }, '.'], letters: ['Ajá', 'mi', 'ń', 'sáré'] }] },
  { kind: 'windows', items: ['iwe', 'bata', 'aja', 'ile', 'aso', 'apoiwe'] },
  { kind: 'bye', words: ['iwe', 'bata', 'aja', 'ile', 'aso', 'apoiwe'] },
];

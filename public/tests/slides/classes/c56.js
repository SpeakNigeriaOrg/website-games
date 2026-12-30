// Class 56, game day: things we like and don’t like.
const en = { aja: 'dogs', ologbo: 'cats', keke: 'the bicycle', asotuntun: 'new clothes', dodo: 'fried plantain', iwe: 'books', ejo: 'snakes', eja: 'fish', isu: 'yam', bata: 'shoes', ewure: 'goats' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'wave', tell: 'Say one thing that you like and one that you don’t like.' },
  { kind: 'heard', en, calls: [{ w: 'keke', f: 'y', or: 'bata' }, { w: 'dodo', f: 'n', or: 'isu' }, { w: 'iwe', f: 'n', or: 'keke' }, { w: 'ejo', f: 'y', or: 'aja' }, { w: 'asotuntun', f: 'n', or: 'bata' }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['keke', 'asotuntun', 'aja', 'dodo', 'iwe', 'isu'] },
  { kind: 'windows', items: ['keke', 'asotuntun', 'aja', 'ologbo', 'iwe', 'bata'] },
  { kind: 'likes', items: ['ologbo', 'isu', 'iwe', 'ewure'], en, tell: 'First everybody touches a face. Then ask: “Who likes it?” Those children say the sentence together; then the others.' },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'aja', en: 'I like dogs.', say: ['Mo', { v: 'fẹ́ràn' }, { w: 'aja' }, '.'], letters: ['Mo', 'fẹ́ràn', 'ajá'] }, { w: 'keke', en: 'I don’t like the bicycle.', say: ['Mi', 'ò', { v: 'fẹ́ràn' }, { w: 'keke' }, '.'], letters: ['Mi', 'ò', 'fẹ́ràn', 'kẹ̀kẹ́'] }, { w: 'asotuntun', en: 'I like new clothes.', say: ['Mo', { v: 'fẹ́ràn' }, { w: 'asotuntun' }, '.'], letters: ['Mo', 'fẹ́ràn', 'aṣọ', 'tuntun'] }] },
  { kind: 'missing', rounds: [{ show: ['keke', 'aja', 'bata', 'iwe'], gone: 'keke' }, { show: ['asotuntun', 'ologbo', 'isu', 'dodo'], gone: 'isu' }, { show: ['aja', 'keke', 'asotuntun', 'iwe', 'ejo'], gone: 'asotuntun' }] },
  { kind: 'bye', words: ['feran', 'aja', 'keke', 'asotuntun', 'ologbo', 'iwe'] },
];

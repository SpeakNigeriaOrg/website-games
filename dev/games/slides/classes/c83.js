// Class 83, standard: food that we cook. Curriculum slides 205 to 209 and 212 to 215 (206 is a picture of beans and 207 of yam, without a word). Added: how oúnjẹ is built, and “I am eating …”.
const F = ['iresi', 'ewa', 'iyan', 'asaro', 'moinmoin', 'akara', 'ogi', 'booli'];
export default [
  { kind: 'hello', yo: ['Ẹ', { v: 'wá' }, { v: 'jẹun!' }], en: 'Come and eat!', act: 'eat', tell: 'Ask: “What did you eat today?” Say the Yorùbá word for it if you can.' },
  { kind: 'cards', words: ['iresi', 'ewa', 'isu', 'iyan'], title: 'What is in the pot?' },
  { kind: 'cards', words: ['asaro', 'moinmoin', 'akara', 'ogi', 'booli'], title: 'What is in the pot?' },
  { kind: 'build', title: 'What is food?', parts: [['ohun', 'thing'], ['jíjẹ', 'for eating', 'v']], whole: 'oúnjẹ', draw: 'one-eat-child', en: 'food: a thing for eating', why: 'Say ohun jíjẹ quickly, again and again: oúnjẹ!' },
  { kind: 'change', title: 'What are you eating? Pull a picture', line: ['Mò', 'ń', { v: 'jẹ' }, { r: 0 }, '.'], en: ['I am eating', { r: 0 }, '.'], bg: 'kitchen', rails: [{ ids: F, en: { iresi: 'rice', ewa: 'beans', iyan: 'pounded yam', asaro: 'yam porridge', moinmoin: 'steamed bean pudding', akara: 'fried bean balls', ogi: 'pap', booli: 'roasted plantain' } }], scene: { cast: ['child'], act: 'eat', thing: { r: 0 } }, tell: 'Ask: “Kí ni ò ń jẹ?” The child pulls a picture and answers with the whole sentence.' },
  { kind: 'shop', items: F, lists: [['iresi'], ['akara'], ['ewa', 'booli'], ['iyan', 'moinmoin']] },
  { kind: 'bye', words: ['iresi', 'ewa', 'isu', 'iyan', 'asaro', 'moinmoin', 'akara', 'ogi', 'booli'] },
];

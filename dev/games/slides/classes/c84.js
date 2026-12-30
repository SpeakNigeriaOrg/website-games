// Class 84, game day: food that we cook.
export default [
  { kind: 'hello', yo: ['Ẹ', { v: 'wá' }, { v: 'jẹun!' }], en: 'Come and eat! Today we play.', act: 'eat', tell: 'Say the name of a food: whoever is hungry for it rubs their tummy.' },
  { kind: 'shop', items: ['iresi', 'ewa', 'isu', 'iyan', 'asaro', 'moinmoin', 'akara', 'ogi'], lists: [['ogi'], ['iresi', 'ewa'], ['akara', 'ogi'], ['iyan', 'asaro'], ['isu', 'moinmoin', 'akara']] },
  { kind: 'likes', items: ['iresi', 'iyan', 'akara', 'moinmoin'] },
  { kind: 'heard', calls: [{ w: 'iresi', f: 'y', or: 'ewa' }, { w: 'asaro', f: 'n', or: 'iyan' }, { w: 'akara', f: 'y', or: 'booli' }, { w: 'ogi', f: 'n', or: 'iresi' }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['iresi', 'ewa', 'iyan', 'moinmoin', 'akara', 'booli'] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'iresi', en: 'I am eating rice.', say: ['Mo', 'ń', { v: 'jẹ' }, { w: 'iresi' }, '.'], letters: ['Mo', 'ń', 'jẹ', 'ìrẹsì'] }, { w: 'akara', en: 'I want to buy fried bean balls.', say: ['Mo', { v: 'fẹ́' }, { v: 'ra' }, { w: 'akara' }, '.'], letters: ['Mo', 'fẹ́', 'ra', 'àkàrà'] }] },
  { kind: 'bye', words: ['iresi', 'ewa', 'isu', 'iyan', 'asaro', 'moinmoin', 'akara', 'ogi', 'booli'] },
];

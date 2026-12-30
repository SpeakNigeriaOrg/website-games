// Class 82, game day: in the pot.
export default [
  { kind: 'hello', yo: ['Ẹ', { v: 'wá' }, { v: 'jẹun!' }], en: 'Come and eat! Today we play.', act: 'eat', tell: 'Ask a few children: “Ṣé o ti jẹun?” Then say the name of a food: whoever is hungry for it rubs their tummy.' },
  { kind: 'shop', items: ['iresi', 'ewa', 'isu', 'iyan', 'asaro', 'moinmoin', 'akara', 'ogi'], lists: [['ogi'], ['iresi', 'ewa'], ['akara', 'ogi'], ['iyan', 'asaro'], ['isu', 'moinmoin', 'akara']] },
  { kind: 'likes', items: ['iresi', 'iyan', 'akara', 'moinmoin'] },
  { kind: 'heard', calls: [{ w: 'iresi', f: 'y', or: 'ewa' }, { w: 'asaro', f: 'n', or: 'iyan' }, { w: 'akara', f: 'y', or: 'booli' }, { w: 'ogi', f: 'n', or: 'iresi' }] },
  { kind: 'caller', title: 'Come and eat! You call everybody', r: ['iresi', 'ewa', 'iyan', 'akara', 'moinmoin', 'booli'], line: [{ v: 'Wá' }, { v: 'jẹ' }, { r: 0 }, '!'], lineEn: 'Come and eat {r}!', en: { iresi: 'rice', ewa: 'beans', iyan: 'pounded yam', asaro: 'yam porridge', moinmoin: 'steamed bean pudding', akara: 'fried bean balls', ogi: 'pap', booli: 'roasted plantain' }, turns: 4, tell: 'The child is the cook and calls. Everybody touches the food and pretends to eat it.' },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'iresi', en: 'I am eating rice.', say: ['Mo', 'ń', { v: 'jẹ' }, { w: 'iresi' }, '.'], letters: ['Mo', 'ń', 'jẹ', 'ìrẹsì'] }, { w: 'akara', en: 'I want to buy fried bean balls.', say: ['Mo', { v: 'fẹ́' }, { v: 'ra' }, { w: 'akara' }, '.'], letters: ['Mo', 'fẹ́', 'ra', 'àkàrà'] }] },
  { kind: 'bye', words: ['iresi', 'ewa', 'isu', 'iyan', 'asaro', 'moinmoin', 'akara', 'ogi', 'booli'] },
];

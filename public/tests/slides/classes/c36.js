// Class 36, game day: the letters A to J.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say a letter. Everybody makes its shape with their arms.' },
  { kind: 'windows', title: 'Listen! Which letter is it?', items: ['l_e', 'l_gb', 'l_b', 'l_g', 'l_e_', 'l_d'] },
  { kind: 'pairs', title: 'Find a picture and its first letter', words: ['aja', 'bata', 'fila', 'gele', 'gbaguuda', 'igi'], faces: { aja: 'l_a', bata: 'l_b', fila: 'l_f', gele: 'l_g', gbaguuda: 'l_gb', igi: 'l_i' } },
  { kind: 'mime', words: ['gun', 'gbe', 'jo', 'fo', 'jokoo', 'dide'], turns: 5 },
  { kind: 'sort', look: true, title: 'B, G or GB? Touch a card, then its box', boxes: [{ w: 'bata', yo: 'B', en: 'as in bàtà' }, { w: 'gele', yo: 'G', en: 'as in gèlè' }, { w: 'gbaguuda', yo: 'GB', en: 'as in gbágùúdá' }], cards: [{ w: 'garawa', b: 1 }, { w: 'gbe', b: 2 }, { w: 'baba', b: 0 }, { w: 'gbo', b: 2 }, { w: 'gun', b: 1 }, { w: 'gba', b: 2 }] },
  { kind: 'parrot', en: { ejo: 'a snake', eja: 'a fish', aja: 'a dog', eye: 'a bird', gele: 'a head tie', fila: 'a cap', igi: 'a tree', bata: 'shoes' }, calls: [{ see: 'ejo', says: 'eja' }, { see: 'aja', says: 'aja' }, { see: 'eye', says: 'ejo' }, { see: 'gele', says: 'fila' }, { see: 'igi', says: 'igi' }, { see: 'bata', says: 'bata' }] },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'jagunjagun', from: ['jagunjagun', 'hausa', 'baba', 'oluko'] }, { right: 'dodo', from: ['gbaguuda', 'dodo', 'ewe', 'eja'] }, { right: 'eye', from: ['ejo', 'aja', 'eye', 'ewure'] }, { right: 'gele', from: ['fila', 'gele', 'aso', 'bata'] }, { right: 'ejo', from: ['ejo', 'eja', 'eye', 'erin'] }, { right: 'igi', from: ['ile', 'igi', 'iwe', 'ewe'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['aja', 'bata', 'dodo', 'ejo', 'eye', 'fila', 'gele', 'gbaguuda', 'hausa', 'igi', 'jagunjagun'] },
];

// Class 87, standard: drinks. Curriculum slides 221 to 226 (223 is a picture of orange juice without a word). Added: how ohun mímu and ẹmu are built. Alcohol and palm wine are in the curriculum; the class says that they are for grown-ups.
const F = ['omi', 'wara', 'omiosan', 'omiagbon'], en = { omi: 'water', wara: 'milk', omiosan: 'orange juice', omiagbon: 'coconut water' };
export default [
  { kind: 'hello', yo: ['Ẹ', { v: 'mu' }, { n: 'omi!' }], en: 'Drink some water!', act: 'drink', tell: 'Everybody takes a sip of water, if they have some. Ask: “What do you like to drink?”' },
  { kind: 'cards', words: ['omi', 'wara', 'omiosan', 'omiagbon', 'emu', 'oti'], title: 'Things to drink' },
  { kind: 'build', title: 'What are drinks?', parts: [['ohun', 'thing'], ['mímu', 'for drinking', 'v']], whole: 'ohun mímu', draw: 'waterglass', en: 'drinks: things for drinking', why: 'We know this one already: ohun jíjẹ is oúnjẹ.', then: [{ title: 'And palm wine?', parts: [['ẹ', 'the thing we…'], ['mu', 'drink', 'v']], whole: 'ẹmu', w: 'emu', en: 'palm wine: the thing we drink', why: 'It comes from the palm tree. It is for grown-ups.' }] },
  { kind: 'change', title: 'What are you drinking? Pull a picture', line: ['Mò', 'ń', { v: 'mu' }, { r: 0 }, '.'], en: ['I am drinking', { r: 0 }, '.'], bg: 'kitchen', rails: [{ ids: F, en }], scene: { cast: ['child'], act: 'drink', thing: { r: 0 } }, tell: 'Ask: “Kí ni ò ń mu?” The child pulls a picture and answers with the whole sentence.' },
  { kind: 'likes', items: ['wara', 'omiosan', 'omiagbon'] },
  { kind: 'sort', title: 'For everybody, or only for grown-ups? Touch a card, then its box', boxes: [{ yo: '👧🏾👵🏾', en: 'for everybody' }, { yo: '👵🏾', en: 'only for grown-ups' }], cards: [{ yo: [{ w: 'omi' }], b: 0 }, { yo: [{ w: 'emu' }], b: 1 }, { yo: [{ w: 'wara' }], b: 0 }, { yo: [{ w: 'oti' }], b: 1 }, { yo: [{ w: 'omiagbon' }], b: 0 }, { yo: [{ w: 'omiosan' }], b: 0 }] },
  { kind: 'bye', words: ['omi', 'wara', 'omiosan', 'omiagbon', 'emu', 'oti'] },
];

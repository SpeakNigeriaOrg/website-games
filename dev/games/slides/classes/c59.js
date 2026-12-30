// Class 59, standard: the small word ń, for something that is still happening. Curriculum slides 138 to 143, with tone marks added. The curriculum shows that ń serves for “am”, “is” and “are”, and also for “was” and “were”. Added: the same sentence without ń.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today one very small word makes people move.', act: 'dance', tell: 'Dance for a moment and ask: “What am I doing?”' },
  { kind: 'moving', title: 'Put in ń, and see what happens', steps: [
    { who: ['Mo'], cast: ['child'], v: 'jo', en: ['I danced.', 'I am dancing.'] },
    { who: ['A'], cast: ['child', 'friend'], v: 'soro', en: ['We talked.', 'We are talking.'] },
    { who: ['Ó'], cast: ['mum'], v: 'fo_', en: ['She washed clothes.', 'She is washing clothes.'] },
    { who: ['Wọ́n'], cast: ['dad', 'mum'], v: 'rerin', en: ['They laughed.', 'They are laughing.'] }] },
  { kind: 'change', title: 'What are you doing? Pull a picture', line: ['Mò', 'ń', { r: 0 }, '.'], en: ['I am', { r: 0 }, '.'], bg: 'yard', rails: [{ ids: ['jo', 'kawe', 'korin', 'sere', 'jeun', 'sare'], en: { jo: 'dancing', kawe: 'reading', korin: 'singing', sere: 'playing', jeun: 'eating', sare: 'running' } }], scene: { cast: ['child'], act: { r: 0 } }, tell: 'The child pulls a picture and says the sentence. Everybody does it.' },
  { kind: 'act', title: 'Who is doing what?', who: ['iya', 'baba', 'omokunrin', 'omobinrin'], verbs: ['fo_', 'soro', 'jo', 'rerin', 'dana', 'sun'], turns: 6 },
  { kind: 'cards', title: 'The same ń, yesterday', words: [{ w: 'fo_', s: ['Ní', 'àná,', 'ó', 'ń', { v: 'fọ' }, { n: 'aṣọ' }, '.'], se: 'Yesterday, she was washing clothes.' }, { w: 'rerin', s: ['Ní', 'àná,', 'wọ́n', 'ń', { w: 'rerin' }, '.'], se: 'Yesterday, they were laughing.' }] },
  { kind: 'moment', calls: [{ who: ['Ó'], cast: 'mum', v: 'jo', or: 'korin', now: true, en: 'She is dancing.' }, { who: ['Ó'], cast: 'dad', v: 'jeun', or: 'sun', now: false, en: 'He ate.' }, { who: ['Ó'], cast: 'friend', v: 'sare', or: 'kawe', now: true, en: 'He is running.' }, { who: ['Ó'], cast: 'child', v: 'korin', or: 'jo', now: false, en: 'She sang.' }] },
  { kind: 'line', open: true, cast: ['friend', 'child'], line: ['Mò', 'ń', { blank: 1 }], en: 'I am …ing.', title: 'What are you doing now?', tell: 'The child does something and says it: “Mò ń jó.” Then they press the hand.', turns: 10 },
  { kind: 'bye', words: ['jo', 'soro', 'fo_', 'rerin', 'kawe', 'korin'] },
];

// Class 15, standard: cleaning and clothes. Curriculum slides 35, 36, 42. Added: sweep, pick up, wash, put on; how broom and dustpan are built.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “What do we do when the floor is dirty?”' },
  { kind: 'cards', words: [{ w: 'igbale', s: ['Neemah', { v: 'gba' }, { w: 'igbale' }, 'lọ́wọ́', { w: 'mama' }, '.'], se: 'Neemah took the broom from Mother.' }, { w: 'ikole', s: ['A', 'fi', { w: 'ikole' }, { v: 'kó' }, 'ìdọ̀tí.'], se: 'We pick up dirt with a dustpan.' }, { w: 'garawa', s: ['Omi', { v: 'wà' }, 'nínú', { w: 'garawa' }, '.'], se: 'There is water in the bucket.' }, { w: 'akisa', s: ['Bísí', { v: 'fọ' }, { w: 'akisa' }, '.'], se: 'Bisi washed the rag.' }] },
  { kind: 'cards', words: [{ w: 'bata', s: [{ w: 'iya' }, 'ra', { w: 'bata' }, 'fún', 'mi.'], se: 'Mother bought shoes for me.' }, { w: 'aso', s: [{ w: 'aso' }, 'mi', { v: 'rẹwà' }, 'púpọ̀.'], se: 'My clothes are very beautiful.' }] },
  { kind: 'cards', words: ['gba', 'ko_', 'fo_', 'wo_'] },
  { kind: 'change', title: 'What are they washing? Pull a person. Pull a thing', line: [{ r: 0 }, 'ń', { v: 'fọ' }, { r: 1 }, '.'], en: [{ r: 0 }, 'is washing', { r: 1 }, '.'], rails: [{ ids: ['iya', 'baba', 'omo'] }, { ids: ['aso', 'bata', 'akisa', 'garawa'], en: { aso: 'clothes', bata: 'shoes', akisa: 'a rag', garawa: 'a bucket' } }], scene: { who: { r: 0 }, act: 'wash', thing: { r: 1 } } },
  { kind: 'build', title: 'What is inside the word for broom?', parts: [['ì', 'a thing that…'], ['gbá', 'sweeps', 'v'], ['ilẹ̀', 'the ground']], whole: 'ìgbálẹ̀', w: 'igbale', en: 'broom: it sweeps the ground' },
  { kind: 'build', title: 'And the word for dustpan?', parts: [['ì', 'a thing that…'], ['kó', 'picks up', 'v'], ['ilẹ̀', 'from the ground']], whole: 'ìkólẹ̀', w: 'ikole', en: 'dustpan: it picks up from the ground', why: 'Only one little word is different: gbá, kó.' },
  { kind: 'simon', cmds: [{ w: 'gba', yo: ['Ẹ', { w: 'gba' }, '!'], en: 'Sweep, everybody!' }, { w: 'ko_', yo: ['Ẹ', { w: 'ko_' }, '!'], en: 'Pick up, everybody!' }, { w: 'fo_', yo: ['Ẹ', { w: 'fo_' }, '!'], en: 'Wash, everybody!' }, { w: 'wo_', yo: ['Ẹ', { v: 'wọ' }, { w: 'aso' }, '!'], en: 'Put on your clothes, everybody!' }] },
  { kind: 'scene', bg: 'yard', title: 'Cleaning day', items: ['igbale', 'ikole', 'garawa', 'akisa', 'bata', 'aso'], turns: 5 },
  { kind: 'ask', asks: [{ right: 'igbale', from: ['igbale', 'ikole', 'akisa'] }, { right: 'fo_', from: ['gba', 'fo_', 'wo_'] }, { right: 'bata', from: ['aso', 'bata', 'akisa'] }, { right: 'ko_', from: ['ko_', 'gba', 'fo_', 'wo_'] }] },
  { kind: 'bye', words: ['igbale', 'ikole', 'garawa', 'akisa', 'bata', 'aso', 'gba', 'ko_', 'fo_', 'wo_'] },
];

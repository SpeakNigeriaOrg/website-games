// Class 19, standard: the bathroom. Curriculum slides 39, 40, 44. Added: bathe, brush.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “What did you do this morning after you got up?”' },
  { kind: 'cards', words: ['pako', { w: 'pakooyinbo', s: [{ w: 'pakooyinbo' }, 'mi', 'dà?'], se: 'Where is my toothbrush?' }, { w: 'osefoyin', s: [{ w: 'osefoyin' }, 'rẹ', 'rèé.'], se: 'Here is your toothpaste.' }] },
  { kind: 'cards', words: ['ose', { w: 'osewe', s: [{ w: 'osewe' }, 'mi', 'ti', 'tán.'], se: 'My bathing soap is finished.' }, { w: 'kainkain', s: ['Ó', { v: 'dára' }, 'láti', { w: 'we' }, 'pẹ̀lú', { w: 'kainkain' }, 'àti', { w: 'ose' }, '.'], se: 'It is good to bathe with a sponge and soap.' }, 'garawa'] },
  { kind: 'cards', words: ['we', 'foyin', 'fo_'] },
  { kind: 'change', title: 'You cannot find it! Pull a picture', line: [{ r: 0 }, 'mi', 'dà', '?'], en: ['Where is', { r: 0 }, '?'], rails: [{ ids: ['pakooyinbo', 'osefoyin', 'ose', 'kainkain', 'garawa'], en: { pakooyinbo: 'my toothbrush', osefoyin: 'my toothpaste', ose: 'my soap', kainkain: 'my sponge', garawa: 'my bucket' } }], scene: { cast: ['child'], act: 'look', thing: { r: 0 } }, tell: 'The child pulls a picture and asks. You answer with “rèé” (here it is): “Ọṣẹ rẹ rèé.”' },
  { kind: 'scene', bg: 'bath', title: 'In the bathroom', items: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'garawa'], turns: 5 },
  { kind: 'build', title: 'What is inside the word for brushing teeth?', parts: [['fọ̀', 'wash', 'v'], ['eyín', 'teeth']], whole: 'fọyín', w: 'foyin', en: 'to brush your teeth: to wash teeth', why: 'You know eyín already: it is in your mouth!' },
  { kind: 'build', title: 'And toothpaste?', parts: [['ọṣẹ', 'soap'], ['ì', 'for…'], ['fọ̀', 'washing', 'v'], ['eyín', 'teeth']], whole: 'ọṣẹ ìfọyín', w: 'osefoyin', en: 'toothpaste: soap for washing teeth' },
  { kind: 'simon', cmds: [{ w: 'foyin', yo: ['Ẹ', { w: 'foyin' }, '!'], en: 'Brush your teeth, everybody!' }, { w: 'we', yo: ['Ẹ', { w: 'we' }, '!'], en: 'Bathe, everybody!' }, { w: 'fo_', yo: ['Ẹ', { v: 'fọ' }, { w: 'owo' }, '!'], en: 'Wash your hands, everybody!' }, { w: 'wo_', yo: ['Ẹ', { v: 'wọ' }, { w: 'aso' }, '!'], en: 'Put on your clothes, everybody!' }] },
  { kind: 'ask', asks: [{ right: 'kainkain', from: ['kainkain', 'ose', 'akisa'] }, { right: 'foyin', from: ['we', 'foyin', 'fo_'] }, { right: 'pako', from: ['pako', 'pakooyinbo', 'osefoyin'] }, { right: 'osewe', from: ['osefoyin', 'osewe', 'garawa', 'kainkain'] }] },
  { kind: 'bye', words: ['pako', 'pakooyinbo', 'osefoyin', 'ose', 'osewe', 'kainkain', 'we', 'foyin', 'fo_'] },
];

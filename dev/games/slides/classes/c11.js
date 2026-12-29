// Class 11, standard: my middle, my legs and feet; two songs. Curriculum slides 8, 10, 11, 18 to 24, 27, 29. Added: walk, run, jump.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Say: “Fi ọwọ́ sí èjìká!” Then the elbow and the head.' },
  { kind: 'cards', words: ['aya_', 'ikun', 'idodo', 'ibadi'] },
  { kind: 'cards', words: ['itan', 'orunkun', 'ese', 'orunese', 'atelese', 'ikaese'] },
  { kind: 'body', fig: 'child', title: 'My body', parts: ['aya_', 'ikun', 'idodo', 'ibadi', 'itan', 'orunkun', 'ese'], turns: 5 },
  { kind: 'cards', words: ['rin', 'sare', 'fo'] },
  { kind: 'simon', cmds: [{ w: 'rin', yo: ['Ẹ', { w: 'rin' }, '!'], en: 'Walk, everybody!' }, { w: 'fo', yo: ['Ẹ', { w: 'fo' }, '!'], en: 'Jump, everybody!' }, { w: 'orunkun', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'orunkun' }, '!'], en: 'Put your hand on your knee!', act: 'smile', part: 'knee' }, { w: 'sare', yo: ['Ẹ', { w: 'sare' }, '!'], en: 'Run where you stand, everybody!' }] },
  { kind: 'change', title: 'Pull a picture: where does the hand go?', line: ['Fi', { n: 'ọwọ́' }, 'sí', { r: 0 }, '!'], en: ['Put your hand on', { r: 0 }, '!'], rails: [{ ids: ['ikun', 'ibadi', 'itan', 'orunkun', 'ese', 'orunese'], en: { ikun: 'your tummy', ibadi: 'your hip', itan: 'your thigh', orunkun: 'your knee', ese: 'your leg', orunese: 'your ankle' } }], scene: { cast: ['friend'], act: 'smile', part: { r: 0 } }, tell: 'The child pulls the pictures and gives the order. Everybody does it.' },
  { kind: 'body', fig: 'foot', title: 'My foot', parts: ['orunese', 'atelese', 'ikaese'], turns: 3 },
  { kind: 'build', title: 'The leg has a neck too!', parts: [['ọrùn', 'neck'], ['ẹsẹ̀', 'leg']], whole: 'ọrùn ẹsẹ̀', w: 'orunese', en: 'ankle: the neck of the leg' },
  { kind: 'song', title: 'Orí mi: my head', lines: [[[{ n: 'Orí' }, 'mi'], 'My head', 'touch', 'head'], [[{ n: 'Èjìká' }, 'mi'], 'My shoulders', 'touch', 'shoulder'], [[{ n: 'Orúnkún' }, 'mi'], 'My knees', 'jump', 'knee'], [[{ n: 'Ẹsẹ̀' }, 'mi'], 'My legs', 'jump', 'leg'], [['Tìrẹ', 'ni', { n: 'Olúwa' }], 'They all belong to you, Lord', 'dance']] },
  { kind: 'song', title: 'Keep clean!', lines: [[[{ v: 'Wẹ̀' }, ',', 'kí', 'o', { v: 'mọ́' }], 'Bathe, and be clean', 'bathe'], [[{ v: 'Gé' }, { n: 'èékánná' }, 'rẹ'], 'Cut your nails', 'look', 'hand'], [[{ v: 'Jẹun' }, 'tó', { v: 'dára' }, 'l’ásìkò'], 'Eat good food at the right time', 'eat'], [['Má', { v: 'jẹun' }, 'jù.', 'Ṣé', 'o', { v: 'gbọ́?' }], 'Do not eat too much. Do you hear?', 'listen']] },
  { kind: 'ask', asks: [{ right: 'ikun', from: ['ikun', 'aya_', 'ibadi'] }, { right: 'fo', from: ['rin', 'fo', 'sare'] }, { right: 'orunkun', from: ['orunkun', 'itan', 'ese', 'igunpa'] }, { right: 'ikaese', from: ['ikaese', 'atelese', 'orunese', 'ika'] }] },
  { kind: 'bye', words: ['aya_', 'ikun', 'idodo', 'ibadi', 'itan', 'orunkun', 'ese', 'orunese', 'atelese', 'ikaese', 'rin', 'sare', 'fo'] },
];

// Class 7, standard: my face and neck. Curriculum slides 9, 12, 17, 18, 25, 28. Added: laugh, cry, sing; a beard is hair of the chin.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Say: “Fi ọwọ́ sí imú!” The children do it. Do the ear, the hair and the mouth too.' },
  { kind: 'cards', words: ['eyin', 'ete', 'ereke', 'agbon', 'orun', 'ihoimu'] },
  { kind: 'body', fig: 'face', title: 'My face and my neck', parts: ['eyin', 'ete', 'ereke', 'agbon', 'orun', 'ihoimu'], turns: 5 },
  { kind: 'cards', words: ['rerin', 'sunkun', 'korin'] },
  { kind: 'change', title: 'Pull a person. Pull what they do', line: [{ r: 0 }, 'ń', { r: 1 }, '.'], en: [{ r: 0 }, 'is', { r: 1 }, '.'], rails: [{ ids: ['omo', 'iya', 'baba'] }, { ids: ['rerin', 'sunkun', 'korin'], en: { rerin: 'laughing', sunkun: 'crying', korin: 'singing' } }], scene: { who: { r: 0 }, act: { r: 1 } }, tell: 'The little word ń means it is happening now. The child pulls the pictures and says the sentence; everybody acts it.' },
  { kind: 'simon', cmds: [{ w: 'rerin', yo: ['Ẹ', { w: 'rerin' }, '!'], en: 'Laugh, everybody!' }, { w: 'korin', yo: ['Ẹ', { w: 'korin' }, '!'], en: 'Sing, everybody!' }, { w: 'agbon', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'agbon' }, '!'], en: 'Put your hand on your chin!', act: 'touch', part: 'chin' }, { w: 'sunkun', yo: ['Ẹ', { w: 'sunkun' }, '!'], en: 'Cry, everybody!' }] },
  { kind: 'build', title: 'Two words make one name', parts: [['ihò', 'a hole'], ['imú', 'the nose']], whole: 'ihò imú', w: 'ihoimu', en: 'nostril: the hole of the nose' },
  { kind: 'build', title: 'What grows on father’s chin?', parts: [['irun', 'hair'], ['àgbọ̀n', 'the chin']], whole: 'irùngbọ̀n', draw: 'beard', en: 'beard: hair of the chin', why: 'You know both words already!' },
  { kind: 'film', title: 'Two words that look almost the same', tone: { a: { yo: [{ n: 'ọ̀run' }], en: 'the sky', d: 'skynoon', syl: [['ọ̀', 0], ['run', 1]] }, b: { w: 'orun', syl: [['ọ', 1], ['rùn', 0]] }, story: [['Mo', { v: 'rí' }], 'I see', 'the sky', 'a neck'] }, why: 'The sky goes up! The neck goes down.' },
  { kind: 'ask', asks: [{ right: 'eyin', from: ['eyin', 'ete', 'imu'] }, { right: 'korin', from: ['rerin', 'sunkun', 'korin'] }, { right: 'ereke', from: ['ereke', 'agbon', 'orun', 'eti'] }, { right: 'orun', from: ['orun', 'agbon', 'ihoimu', 'ete'] }] },
  { kind: 'bye', words: ['eyin', 'ete', 'ereke', 'agbon', 'orun', 'ihoimu', 'rerin', 'sunkun', 'korin'] },
];

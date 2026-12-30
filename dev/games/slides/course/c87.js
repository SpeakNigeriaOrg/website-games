// Class 87, standard: fruits and other things at the market; is it sweet?
const F = ['osan_', 'mangoro', 'ogede', 'kasu', 'ibepe', 'opeoyinbo', 'apu', 'bara'], en = { osan_: 'an orange', mangoro: 'a mango', ogede: 'a banana', kasu: 'a cashew fruit', ibepe: 'pawpaw', opeoyinbo: 'pineapple', apu: 'an apple', bara: 'watermelon' };
export default [
  { kind: 'hello', yo: ['Mo', { v: 'fẹ́ràn' }, { n: 'èso!' }], en: 'I like fruit!', act: 'eat', tell: '“We have eaten, we have drunk. What is still missing? Something sweet!” Ask: “Which fruit do you like best?” If a child has a fruit at home, they fetch it and hold it up.' },
  { kind: 'cards', words: ['osan_', 'mangoro', 'ogede', 'kasu'], title: 'Sweet fruits' },
  { kind: 'cards', words: ['ibepe', 'opeoyinbo', 'apu', 'bara'], title: 'Sweet fruits' },
  { kind: 'cards', lead: '“Sweet, and not so sweet! Grandmother puts these in her basket.”', words: ['agbon_', 'osanwewe', 'ireke', 'agbalumo', 'awusa', 'igba_', 'obi_', 'orogbo'], title: 'At the market' },
  { kind: 'build', lead: '“So many names! Is there one word for all of them?”', title: 'The tree bears it. What is it?', parts: [['è', 'the thing that…'], ['so', 'bears fruit', 'v']], whole: 'èso', draw: 'mango', en: 'fruit: what the tree bears', then: [{ title: 'A palm tree from abroad? What is it?', parts: [['ọ̀pẹ', 'palm tree'], ['òyìnbó', 'from abroad']], whole: 'ọ̀pẹ òyìnbó', w: 'opeoyinbo', en: 'pineapple: the palm tree from abroad', why: 'Look at its leaves!' }] },
  { kind: 'likes', items: ['mangoro', 'ibepe', 'bara', 'osan_'], en: { ...en, mangoro: 'mangoes', osan_: 'oranges' } },
  { kind: 'friends', title: 'Is it sweet?', bg: 'market', q: ['Ṣé', { r: 0 }, 'náà', { v: 'dùn' }, '?'], qEn: 'Is the {r} sweet?', r: ['mangoro', 'ireke', 'osanwewe', 'obi_', 'ibepe'], en: { mangoro: 'mango', ireke: 'sugar cane', osanwewe: 'lime', obi_: 'kola nut', ibepe: 'pawpaw' }, answers: [{ yo: ['Bẹ́ẹ̀', 'ni', ',', 'ó', { v: 'dùn' }, '!'], en: 'Yes, it is sweet!', act: 'glad' }, { yo: ['Rárá', ',', 'kò', { v: 'dùn' }, '!'], en: 'No, it is not sweet!', act: 'shake' }], start: ['Bẹ́ẹ̀', 'ni'], turns: 4, tell: 'You know dùn from “Inú mi dùn”: my inside is sweet. That is what being happy is!' },
  { kind: 'shop', items: F, lists: [['ibepe'], ['osan_'], ['apu', 'mangoro'], ['bara', 'opeoyinbo']] },
  { kind: 'bye', words: F },
];

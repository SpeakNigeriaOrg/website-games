// Class 89, standard: sweet fruits. Curriculum slides 227 to 231, 234, 235 and 238. Added: how èso is built.
const F = ['osan_', 'mangoro', 'ogede', 'kasu', 'ibepe', 'opeoyinbo', 'apu', 'bara'], en = { osan_: 'an orange', mangoro: 'a mango', ogede: 'a banana', kasu: 'a cashew fruit', ibepe: 'pawpaw', opeoyinbo: 'pineapple', apu: 'an apple', bara: 'watermelon' };
export default [
  { kind: 'hello', yo: ['Mo', { v: 'fẹ́ràn' }, { n: 'èso!' }], en: 'I like fruit!', act: 'eat', tell: 'Ask: “Which fruit do you like best?” If a child has a fruit at home, they fetch it and hold it up.' },
  { kind: 'cards', words: ['osan_', 'mangoro', 'ogede', 'kasu'], title: 'Sweet fruits' },
  { kind: 'cards', words: ['ibepe', 'opeoyinbo', 'apu', 'bara'], title: 'Sweet fruits' },
  { kind: 'build', title: 'What is a fruit?', parts: [['è', 'the thing that…'], ['so', 'bears fruit', 'v']], whole: 'èso', draw: 'mango', en: 'fruit: what the tree bears', then: [{ title: 'And the pineapple?', parts: [['ọ̀pẹ', 'palm tree'], ['òyìnbó', 'from abroad']], whole: 'ọ̀pẹ òyìnbó', w: 'opeoyinbo', en: 'pineapple: the palm tree from abroad', why: 'Look at its leaves!' }] },
  { kind: 'likes', items: ['mangoro', 'ibepe', 'bara', 'osan_'], en },
  { kind: 'shop', items: F, lists: [['ibepe'], ['osan_'], ['apu', 'mangoro'], ['bara', 'opeoyinbo']] },
  { kind: 'bye', words: F },
];

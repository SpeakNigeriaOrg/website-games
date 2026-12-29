// Class 25, standard: small animals. Curriculum slides 57, 58, 64, 66 to 69, 71 (slide 71 repeats the dove of slide 67). Added: crawl; frog and brain, a pair to hear.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Say: “Kí ni èyí?” and bark, crow or meow. The children say the animal.' },
  { kind: 'cards', words: [{ w: 'opolo', s: [{ w: 'opolo' }, 'ń', { w: 'fo' }, '.'], se: 'The frog is jumping.', do: 'jump' }, { w: 'alangba', s: [{ w: 'alangba' }, { v: 'rìn' }, 'lára', { w: 'ogiri' }, '.'], se: 'The lizard walked on the wall.', do: 'walk' }, 'ekolo', 'ejo'] },
  { kind: 'cards', words: [{ w: 'adan', s: [{ w: 'adan' }, 'ń', { w: 'fo' }, '.'], se: 'The bat is flying.', do: 'fly' }, { w: 'adaba', s: [{ w: 'adaba' }, 'ń', { w: 'fo' }, '.'], se: 'The dove is flying.', do: 'fly' }, { w: 'owiwi', s: [{ w: 'owiwi' }, 'ń', { w: 'sun' }, '.'], se: 'The owl is sleeping.', do: 'sleep' }] },
  { kind: 'scene', bg: 'forest', title: 'Small animals', items: ['opolo', 'alangba', 'ekolo', 'ejo', 'adan', 'adaba', 'owiwi'], turns: 5 },
  { kind: 'tone', title: 'A frog and a brain', words: [{ w: 'opolo', syl: [['ọ̀', 0], ['pọ̀', 0], ['lọ́', 2]] }, { yo: [{ n: 'ọpọlọ' }], en: 'brain', syl: [['ọ', 1], ['pọ', 1], ['lọ', 1]] }], why: 'The frog waits low, and then it jumps! The brain stays level.' },
  { kind: 'act', bg: 'forest', title: 'Who does what?', who: ['opolo', 'adan', 'adaba', 'owiwi'], verbs: ['fo', 'sun', 'jeun', 'rin'], turns: 6 },
  { kind: 'simon', cmds: [{ w: 'fo', yo: ['Ẹ', { w: 'fo' }, 'bí', { w: 'opolo' }, '!'], en: 'Jump like a frog!' }, { w: 'fo', yo: ['Ẹ', { w: 'fo' }, 'bí', { w: 'adaba' }, '!'], en: 'Fly like a dove!', act: 'jump' }, { w: 'sun', yo: ['Ẹ', { w: 'sun' }, 'bí', { w: 'owiwi' }, '!'], en: 'Sleep like an owl!' }] },
  { kind: 'ask', asks: [{ right: 'opolo', from: ['opolo', 'alangba', 'ejo'] }, { right: 'ejo', from: ['ekolo', 'ejo', 'alangba'] }, { right: 'adaba', from: ['adaba', 'adan', 'owiwi'] }, { right: 'ekolo', from: ['ekolo', 'ejo', 'adan', 'opolo'] }] },
  { kind: 'bye', words: ['opolo', 'alangba', 'ekolo', 'ejo', 'adan', 'adaba', 'owiwi', 'fo', 'sun'] },
];

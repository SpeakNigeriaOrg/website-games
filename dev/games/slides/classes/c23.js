// Class 23, standard: animals at home. Curriculum slides 51 to 56, 59, 60. Added: chase; the rooster is named for its crow.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “Who has an animal at home?”' },
  { kind: 'cards', words: [{ w: 'ologbo', s: [{ w: 'ologbo' }, 'ń', { v: 'jẹ' }, { w: 'eja' }, '.'], se: 'The cat is eating fish.', do: 'eat' }, { w: 'aja', s: [{ w: 'aja' }, 'ń', { w: 'sare' }, '.'], se: 'The dog is running.', do: 'run' }, { w: 'pepeye', s: [{ w: 'pepeye' }, 'ń', { w: 'we' }, 'nínú', 'odò.'], se: 'The duck is swimming in the river.', do: 'bathe' }, { w: 'okere', s: [{ w: 'okere' }, 'ń', { w: 'fo' }, 'lórí', 'igi.'], se: 'The squirrel is jumping in the tree.', do: 'jump' }] },
  { kind: 'cards', words: [{ w: 'akuko', s: [{ w: 'akuko' }, 'ń', { w: 'le' }, { w: 'adie' }, '.'], se: 'The rooster is chasing the hen.', do: 'run' }, 'adie', { w: 'ewure', s: [{ w: 'ewure' }, 'ń', { w: 'rin' }, '.'], se: 'The goat is walking.', do: 'walk' }, { w: 'maluu', s: [{ w: 'maluu' }, 'ń', { w: 'mu' }, 'omi.'], se: 'The cow is drinking water.', do: 'drink' }] },
  { kind: 'scene', bg: 'farm', title: 'Animals at home', items: ['ologbo', 'aja', 'pepeye', 'okere', 'akuko', 'adie', 'ewure', 'maluu'], turns: 5 },
  { kind: 'act', bg: 'farm', title: 'Who does what?', who: ['aja', 'ologbo', 'adie', 'okere'], verbs: ['sare', 'rin', 'fo', 'sun', 'jeun'], turns: 6 },
  { kind: 'build', title: 'Listen to the rooster’s name!', parts: [['à', 'the one that…'], ['kùkọ', 'crows and crows', 'v']], whole: 'àkùkọ', w: 'akuko', en: 'rooster: the one that crows', why: 'Can you hear “cock-a-doodle-doo” in it?' },
  { kind: 'simon', cmds: [{ w: 'sare', yo: ['Ẹ', { w: 'sare' }, 'bí', { w: 'aja' }, '!'], en: 'Run like a dog!' }, { w: 'fo', yo: ['Ẹ', { w: 'fo' }, 'bí', { w: 'okere' }, '!'], en: 'Jump like a squirrel!' }, { w: 'sun', yo: ['Ẹ', { w: 'sun' }, '!'], en: 'Sleep, everybody!' }] },
  { kind: 'ask', asks: [{ right: 'aja', from: ['aja', 'ologbo', 'ewure'] }, { right: 'pepeye', from: ['adie', 'pepeye', 'akuko'] }, { right: 'maluu', from: ['maluu', 'ewure', 'aja'] }, { right: 'okere', from: ['okere', 'ologbo', 'aja', 'adie'] }] },
  { kind: 'bye', words: ['ologbo', 'aja', 'pepeye', 'okere', 'akuko', 'adie', 'ewure', 'maluu', 'sare', 'fo'] },
];

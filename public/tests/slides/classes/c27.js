// Class 27, standard: big animals, and the tortoise and the hare. Curriculum slides 61 to 63, 65, 70, 72, 73. The picture on slide 63 was a tiger; ẹkùn is the leopard.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “Which animal is the biggest of all?”' },
  { kind: 'cards', words: [{ w: 'erin', s: [{ w: 'erin' }, { v: 'tóbi' }, '.'], se: 'The elephant is big.' }, { w: 'kiniun', s: [{ w: 'kiniun' }, 'ń', { w: 'sun' }, '.'], se: 'The lion is sleeping.', do: 'sleep' }, { w: 'ekun', s: [{ w: 'ekun' }, 'ń', { w: 'sare' }, '.'], se: 'The leopard is running.', do: 'run' }, { w: 'esin', s: [{ w: 'esin' }, 'ń', { w: 'sare' }, '.'], se: 'The horse is running.', do: 'run' }] },
  { kind: 'cards', words: [{ w: 'obo', s: [{ w: 'obo' }, 'ń', { w: 'fo' }, '.'], se: 'The monkey is jumping.', do: 'jump' }, { w: 'ijapa', s: [{ w: 'ijapa' }, 'ń', { w: 'rin' }, '.'], se: 'The tortoise is walking.', do: 'walk' }, { w: 'ehoro', s: [{ w: 'ehoro' }, 'ń', { w: 'fo' }, '.'], se: 'The hare is jumping.', do: 'jump' }] },
  { kind: 'scene', bg: 'forest', title: 'Big animals, and two old friends', items: ['erin', 'kiniun', 'ekun', 'esin', 'obo', 'ijapa', 'ehoro'], turns: 5 },
  { kind: 'size', title: 'Big or small? Pull it', things: ['erin', 'kiniun', 'ijapa', 'ehoro'], bg: 'forest' },
  { kind: 'build', title: 'What is a wild animal?', parts: [['ẹran', 'animal'], ['oko', 'the bush']], whole: 'ẹranko', draw: 'wild', en: 'animal: an animal of the bush' },
  { kind: 'film', title: 'A leopard and tears', tone: { a: { w: 'ekun', syl: [['ẹ', 1], ['kùn', 0]] }, b: { yo: [{ n: 'ẹkún' }], en: 'tears, crying', d: 'tears', syl: [['ẹ', 1], ['kún', 2]] }, story: [['Mo', { v: 'rí' }], 'I see', 'a leopard', 'tears'] }, why: 'The leopard growls low. Crying goes up high.' },
  { kind: 'act', bg: 'farm', title: 'Who does what?', who: ['erin', 'kiniun', 'esin', 'ehoro'], verbs: ['sare', 'rin', 'fo', 'sun', 'mu'], turns: 6 },
  { kind: 'simon', cmds: [{ w: 'rin', yo: ['Ẹ', { w: 'rin' }, 'bí', { w: 'erin' }, '!'], en: 'Walk like an elephant!' }, { w: 'fo', yo: ['Ẹ', { w: 'fo' }, 'bí', { w: 'obo' }, '!'], en: 'Jump like a monkey!' }, { w: 'rin', yo: ['Ẹ', { w: 'rin' }, 'bí', { w: 'ijapa' }, '!'], en: 'Walk like a tortoise!' }, { w: 'sare', yo: ['Ẹ', { w: 'sare' }, 'bí', { w: 'esin' }, '!'], en: 'Run like a horse!' }] },
  { kind: 'ask', asks: [{ right: 'erin', from: ['erin', 'esin', 'maluu'] }, { right: 'ekun', from: ['kiniun', 'ekun', 'ologbo'] }, { right: 'ijapa', from: ['ijapa', 'ehoro', 'opolo'] }, { right: 'obo', from: ['obo', 'okere', 'ehoro', 'kiniun'] }] },
  { kind: 'bye', words: ['erin', 'kiniun', 'ekun', 'esin', 'obo', 'ijapa', 'ehoro', 'sare', 'rin'] },
];

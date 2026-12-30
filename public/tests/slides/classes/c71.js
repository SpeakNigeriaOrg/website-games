// Class 71, standard: greetings for hard days, and the poem “Bí mo bá jí”. Curriculum slides 185, 188, 189 and 193. The poem itself is in the schoolbook Aláwìíyé 4, page 7: the slide only names it, so the teacher reads it from the book.
const day = { foyin: 'brush my teeth', we: 'bathe', wo_: 'put on my clothes', jeun: 'eat', ki: 'greet people', kawe: 'read' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we learn to be kind on hard days.', act: 'wave', tell: 'Ask: “What do you do when a friend is sad?” Go gently: somebody in the class may have had a hard day.' },
  { kind: 'bubble', scenes: [
    { cast: ['child', 'mum'], acts: ['wave', 'touch'], by: 0, en: 'Auntie will have a baby soon.', right: ['A', 'óò', { v: 'gbọ́' }, { n: 'ohùn' }, { n: 'ìyá' }, 'àti', { n: 'ọmọ!' }], mean: 'We will hear the voices of mother and child!', tell: 'You can also say: “Ẹ kú ìrọ́jú!” (Well done for bearing it!)' },
    { cast: ['child', 'uncle'], acts: ['touch', 'cry'], by: 0, thing: '=bandage', en: 'Uncle had an accident.', right: ['Ẹ', 'kú', 'ìrọ́jú!'], mean: 'Well done for bearing it!', tell: 'Grown-ups also say: “Ẹ kú àtẹ̀mọ́ra!” and “Ọlọ́run á fi òfò ra ẹ̀mí.”' },
    { cast: ['child', 'grandma'], acts: ['touch', 'cry'], by: 0, thing: '=candle', en: 'Somebody whom Grandmother loved has died.', right: ['Ẹ', 'kú', 'àrafẹ́rakù!'], mean: 'We are sorry for your loss.', tell: 'Grown-ups also say: “A ò ní rí irú ẹ̀ mọ́.” (May we not see such a thing again.) Speak softly.' },
    { cast: ['child', 'friend'], acts: ['touch', 'cry'], by: 0, en: 'My friend fell down.', right: ['Pẹ̀lẹ́!'], mean: 'Sorry! (I feel for you.)', tell: 'We know this one already.' }] },
  { kind: 'build', title: 'What is life?', parts: [['ẹ̀', 'the thing that…'], ['mí', 'breathe', 'v']], whole: 'ẹ̀mí', draw: 'one-jump-child', en: 'life, spirit: what breathes', why: 'We heard it in “Ẹ̀mí yín á lò ó!”' },
  { kind: 'change', title: 'When I wake up … Pull a picture', line: ['Bí', 'mo', 'bá', { v: 'jí,' }, 'mo', 'máa', 'ń', { r: 0 }, '.'], en: ['When I wake up, I', { r: 0 }, '.'], bg: 'room', rails: [{ ids: ['foyin', 'we', 'wo_', 'jeun', 'ki', 'kawe'], en: day }], scene: { cast: ['child'], act: { r: 0 } }, tell: 'This is how the poem “Bí mo bá jí” begins (Aláwìíyé 4, page 7). If you have the book, read the poem first. Then each child pulls a picture and says what they do.' },
  { kind: 'act', title: 'Everybody wakes up. Who does what?', who: ['iya', 'baba', 'omokunrin', 'omobinrin'], verbs: ['foyin', 'we', 'wo_', 'dana', 'jeun', 'ki'], turns: 6 },
  { kind: 'ask', asks: [{ right: 'foyin', from: ['foyin', 'we', 'jeun'] }, { right: 'sunkun', from: ['rerin', 'sunkun', 'korin'] }, { right: 'subu', from: ['sare', 'fo', 'subu'] }, { right: 'ki', from: ['we', 'ki', 'wo_'] }] },
  { kind: 'bye', title: 'Kind words and mornings', words: ['pele', 'epele', 'foyin', 'we', 'wo_', 'jeun', 'ki'] },
];

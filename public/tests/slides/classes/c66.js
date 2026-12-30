// Class 66, game day: sun and rain.
const hot = [{ n: 'Ooru' }, 'ń', { v: 'mú' }, 'mi', '.'], cold = [{ n: 'Òtútù' }, 'ń', { v: 'mú' }, 'mi', '.'], rains = [{ n: 'Òjò' }, 'ń', { v: 'rọ̀' }, '.'], shines = [{ n: 'Oòrùn' }, 'ń', { v: 'ràn' }, '.'];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'jump', tell: 'Sing the rain song together once.' },
  { kind: 'bubble', scenes: [
    { sky: 'noon', cast: ['friend'], acts: ['fan'], en: 'The sun is high.', right: hot, mean: 'I am hot.', from: [cold, hot, rains] },
    { cast: ['child'], acts: ['shiver'], en: 'The wind is blowing.', right: cold, mean: 'I am cold.', from: [cold, hot, shines] },
    { cast: ['mum', 'child'], acts: ['look', 'call'], by: 1, thing: '=umbrella', en: 'I tell Mother to take an umbrella.', right: rains, mean: 'It is raining.', from: [shines, hot, rains] },
    { sky: 'morning', cast: ['child', 'friend'], acts: ['laugh', 'jump'], by: 0, en: 'Now we can go and play!', right: shines, mean: 'The sun is shining.', from: [rains, shines, cold] }] },
  { kind: 'sort', title: 'Which season is it? Touch a month, then its season', boxes: [{ w: 'eerun', yo: [{ w: 'eerun' }], en: 'dry season' }, { w: 'igbaojo', yo: [{ w: 'igbaojo' }], en: 'rainy season' }], cards: [['m5', 1], ['m1', 0], ['m9', 1], ['m12', 0], ['m6', 1], ['m2', 0], ['m4', 1]].map(([w, b]) => ({ yo: [{ w }], b })) },
  { kind: 'river', items: ['ojo', 'oorun', 'ooru', 'otutu', 'igbaojo', 'eerun'], ways: [['ojo', 'otutu'], ['oorun', 'ooru'], ['eerun', 'oorun', 'ojo'], ['otutu', 'igbaojo', 'ooru'], ['ooru', 'ojo', 'oorun', 'otutu']] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'ojo', en: 'It is raining.', say: rains, letters: ['Òjò', 'ń', 'rọ̀'] }, { w: 'ooru', en: 'I am hot.', say: hot, letters: ['Ooru', 'ń', 'mú', 'mi'] }, { w: 'otutu', en: 'I am cold.', say: cold, letters: ['Òtútù', 'ń', 'mú', 'mi'] }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['ojo', 'oorun', 'ooru', 'otutu', 'igbaojo', 'eerun'] },
  { kind: 'bye', words: ['oorun', 'ojo', 'ooru', 'otutu', 'eerun', 'igbaojo'] },
];

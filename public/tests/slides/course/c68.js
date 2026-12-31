// Class 68, game day: sun, rain and dust.
const hot = [{ n: 'Ooru' }, 'ń', { v: 'mú' }, 'mi', '.'], cold = [{ n: 'Òtútù' }, 'ń', { v: 'mú' }, 'mi', '.'], rains = [{ n: 'Òjò' }, 'ń', { v: 'rọ̀' }, '.'], shines = [{ n: 'Oòrùn' }, 'ń', { v: 'ràn' }, '.'];
const g = (w) => ['Ẹ', 'kú', w + '!'];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'wave', tell: 'Say “Òjò ń rọ̀!”: the children hold out their hands. “Òtútù ń mú mi!”: they shiver. “Ooru ń mú mi!”: they fan themselves.' },
  { kind: 'bubble', scenes: [
    { sky: 'noon', cast: ['friend'], acts: ['fan'], en: 'The sun is high.', right: hot, mean: 'I am hot.', from: [cold, hot, rains] },
    { cast: ['child'], acts: ['shiver'], en: 'The wind is blowing.', right: cold, mean: 'I am cold.', from: [cold, hot, shines] },
    { cast: ['mum', 'child'], acts: ['look', 'call'], by: 1, thing: '=umbrella', en: 'I tell Mother to take an umbrella.', right: rains, mean: 'It is raining.', from: [shines, hot, rains] },
    { sky: 'morning', cast: ['child', 'friend'], acts: ['laugh', 'jump'], by: 0, en: 'Now we can go and play!', right: shines, mean: 'The sun is shining.', from: [rains, shines, cold] }] },
  { kind: 'change', turns: 10, lead: '“And what do you put on in such weather?”', title: 'What do you want to put on? Pull a picture', line: [{ r: 0 }, 'ń', { v: 'mú' }, 'mi', '.', 'Mo', { v: 'fẹ́' }, { v: 'wọ' }, { r: 1 }, '.'], en: ['I am', { r: 0 }, '. I want to put on', { r: 1 }, '.'], rails: [{ ids: ['otutu', 'ooru'], en: { otutu: 'cold', ooru: 'hot' } }, { ids: ['sokoto', 'bata_dudu', 'fila_dudu', 'aso_funfun', 'salubata', 'aso_pupa'], en: { sokoto: 'trousers', bata_dudu: 'black shoes', fila_dudu: 'a black cap', aso_funfun: 'white clothes', salubata: 'sandals', aso_pupa: 'red clothes' } }], scene: { cast: ['child'], act: { r: 0 }, thing: { r: 1 } }, tell: 'Everybody asks: “Kí ni o fẹ́ wọ̀?” The child pulls the pictures and answers. The sillier, the better.' },
  { kind: 'river', items: ['ojo', 'oorun', 'ooru', 'otutu', 'igbaojo', 'eerun'], ways: [['ojo', 'otutu'], ['oorun', 'ooru'], ['eerun', 'oorun', 'ojo'], ['otutu', 'igbaojo', 'ooru'], ['ooru', 'ojo', 'oorun', 'otutu']] },
  { kind: 'bubble', scenes: [
    { sky: 'noon', cast: ['child', 'grandma'], acts: ['wave', 'fan'], by: 0, en: 'It is very hot. I greet Grandmother.', right: g('ooru'), mean: 'The greeting when it is hot', from: [g('ooru'), g('òjò'), g('ọyẹ́')] },
    { cast: ['child', 'uncle'], acts: ['wave', 'shiver'], by: 0, en: 'It is cold, and dusty fog covers the land.', right: g('ọyẹ́'), mean: 'The greeting for harmattan', from: [g('ooru'), g('òjò'), g('ọyẹ́')] },
    { cast: ['child', 'miss'], acts: ['wave', 'walk'], by: 0, thing: '=umbrella', en: 'My teacher comes in with a wet umbrella.', right: g('òjò'), mean: 'The greeting when it rains', from: [g('ọyẹ́'), g('òjò'), g('ooru')] }] },
  { kind: 'spell', turns: 8, title: 'Put the words in order', unit: 'word', rounds: [{ w: 'ojo', en: 'It is raining.', say: rains, letters: ['Òjò', 'ń', 'rọ̀'] }, { w: 'ooru', en: 'I am hot.', say: hot, letters: ['Ooru', 'ń', 'mú', 'mi'] }, { w: 'otutu', en: 'I am cold, because it is raining.', say: [...cold.slice(0, -1), ',', 'nítorí', 'pé', { n: 'òjò' }, 'ń', { v: 'rọ̀' }, '.'], letters: ['Òtútù', 'ń mú mi', 'nítorí pé', 'òjò', 'ń rọ̀'] }] },
  { kind: 'board', words: ['ojo', 'oorun', 'ooru', 'otutu', 'igbaojo', 'eerun', 'oye', 'aaro', 'osan', 'ale', 'irole', 'kurukuru'] },
  { kind: 'bye', words: ['ojo', 'oorun', 'ooru', 'otutu', 'igbaojo', 'eerun', 'oye'] },
];

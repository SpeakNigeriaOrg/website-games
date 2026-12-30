// Class 72, game day: happy days and hard days.
const G = { luck: ['Ẹ', 'kú', 'oríire!'], bear: ['Ẹ', 'kú', 'ìrọ́jú!'], loss: ['Ẹ', 'kú', 'àrafẹ́rakù!'], sorry: ['Pẹ̀lẹ́!'], baby: ['Ẹ', 'kú', 'ewu', { n: 'ọmọ!' }], house: [{ n: 'Ilé' }, 'á', { v: 'tura' }, 'o!'], use: [{ n: 'Ẹ̀mí' }, 'yín', 'á', { v: 'lò' }, 'ó!'] };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'wave', tell: 'Say “Ẹ kú oríire!” with a happy face and “Pẹ̀lẹ́!” with a kind one. The children copy your voice and your face.' },
  { kind: 'sort', title: 'A happy day, or a hard day? Touch a card, then its box', boxes: [{ yo: '🎉', en: 'a happy day' }, { yo: '🫂', en: 'a hard day' }], cards: [{ yo: G.luck, b: 0 }, { yo: G.bear, b: 1 }, { yo: G.baby, b: 0 }, { yo: G.loss, b: 1 }, { yo: G.house, b: 0 }, { yo: G.sorry, b: 1 }, { yo: G.use, b: 0 }] },
  { kind: 'bubble', scenes: [
    { cast: ['child', 'friend'], acts: ['touch', 'cry'], by: 0, en: 'My friend fell down.', right: G.sorry, mean: 'Sorry! (I feel for you.)', from: [G.luck, G.sorry, G.use] },
    { cast: ['friend', 'grandma'], acts: ['wave', 'dance'], by: 0, thing: 'igbeyawo', en: 'There is a wedding in Grandmother’s house.', right: G.luck, mean: 'Congratulations!', from: [G.luck, G.loss, G.bear] },
    { cast: ['child', 'uncle'], acts: ['touch', 'cry'], by: 0, thing: '=bandage', en: 'Uncle had an accident.', right: G.bear, mean: 'Well done for bearing it!', from: [G.baby, G.house, G.bear] },
    { cast: ['friend', 'miss'], acts: ['wave', 'laugh'], by: 0, thing: 'okotuntun', en: 'My teacher bought a new car.', right: G.use, mean: 'May you live long to use it!', from: [G.sorry, G.use, G.loss] }] },
  { kind: 'mime', words: ['foyin', 'we', 'wo_', 'ki', 'sunkun', 'jeun'], turns: 5 },
  { kind: 'stage', bg: 'room', who: ['iya', 'baba', 'omokunrin', 'omobinrin'], verbs: ['foyin', 'we', 'jeun', 'ki'], plays: [['omokunrin', 'foyin'], ['iya', 'ki'], ['omobinrin', 'we'], ['baba', 'jeun'], ['iya', 'foyin']] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'foyin', en: 'When I wake up, I brush my teeth.', say: ['Bí', 'mo', 'bá', { v: 'jí,' }, 'mo', 'máa', 'ń', { w: 'foyin' }, '.'], letters: ['Bí', 'mo', 'bá jí,', 'mo máa ń', 'fọyín'] }, { w: 'we', en: 'When I wake up, I bathe.', say: ['Bí', 'mo', 'bá', { v: 'jí,' }, 'mo', 'máa', 'ń', { w: 'we' }, '.'], letters: ['Bí mo', 'bá jí,', 'mo', 'máa ń', 'wẹ̀'] }] },
  { kind: 'bye', words: ['oriire', 'pele', 'epele', 'omobibi', 'igbeyawo', 'foyin', 'ki'] },
];

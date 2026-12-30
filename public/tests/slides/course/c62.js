// Class 62, game day: all the magic words.
const S = { pele: ['Pẹ̀lẹ́!'], epele: ['Ẹ', 'pẹ̀lẹ́!'], ma: ['Má', 'bínú!'], ema: ['Ẹ', 'má', 'bínú!'], ose: ['O', 'ṣe', 'é!'], ese: ['Ẹ', 'ṣe', 'é!'], joo: ['Jọ̀ọ́!'], ejoo: ['Ẹ', 'jọ̀ọ́!'], ekaabo: ['Ẹ', 'káàbọ̀!'], kaabo: ['Káàbọ̀!'], odabo: ['Ó', 'dàbọ̀!'] };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'wave', tell: 'Sing the aeroplane song together once.' },
  { kind: 'bubble', scenes: [
    { cast: ['child', 'grandma'], acts: ['wave', 'walk'], by: 0, en: 'Grandmother comes to visit.', right: S.ekaabo, mean: 'Welcome! (to an older person)', from: [S.kaabo, S.ekaabo, S.odabo] },
    { cast: ['friend', 'child'], acts: ['eat', 'call'], by: 1, en: 'I want some of my friend’s food.', right: S.joo, mean: 'Please!', from: [S.joo, S.pele, S.ejoo] },
    { cast: ['grandpa', 'friend'], acts: ['give', 'laugh'], by: 1, en: 'Grandfather gives me something.', right: S.ese, mean: 'Thank you! (to an older person)', from: [S.ose, S.ejoo, S.ese] },
    { cast: ['child', 'friend'], acts: ['cry', 'talk'], by: 1, thing: '=brokenbowl', en: 'I broke my friend’s bowl.', right: S.ma, mean: 'I am sorry! (Don’t be angry.)', from: [S.ma, S.ema, S.ose] },
    { cast: ['friend', 'child'], acts: ['wave', 'wave'], by: 1, en: 'My friend goes home.', right: S.odabo, mean: 'Goodbye!', from: [S.kaabo, S.odabo, S.pele] }] },
  { kind: 'mime', words: ['subu', 'fun', 'mu', 'ki', 'kunle', 'gbe'], turns: 5 },
  { kind: 'sort', title: 'To one friend, or to an older person?', boxes: [{ w: 'ore', yo: [{ w: 'ore' }], en: 'a friend' }, { w: 'babaagba', yo: [{ w: 'babaagba' }], en: 'grandfather' }], cards: [{ yo: S.ejoo, b: 1 }, { yo: S.joo, b: 0 }, { yo: S.kaabo, b: 0 }, { yo: S.ese, b: 1 }, { yo: S.pele, b: 0 }, { yo: S.ema, b: 1 }, { yo: S.ose, b: 0 }, { yo: S.ekaabo, b: 1 }] },
  { kind: 'parrot', bg: 'room', calls: [{ see: ['iyaagba', 'mu'], says: ['iyaagba', 'mu'] }, { see: ['omobinrin', 'gbe'], says: ['omobinrin', 'kunle'] }, { see: ['omokunrin', 'kunle'], says: ['omobinrin', 'kunle'] }, { see: ['iya', 'gbe'], says: ['iya', 'gbe'] }, { see: ['omokunrin', 'subu'], says: ['omokunrin', 'subu'] }, { see: ['iya', 'mu'], says: ['iya', 'gbe'] }] },
  { kind: 'caller', title: 'Ask for it kindly!', r: ['omi', 'iwe', 'aso', 'sibi', 'fila', 'ose'], line: ['Ẹ', 'jọ̀ọ́,', 'ẹ', { v: 'fún' }, 'mi', 'ní', { r: 0 }, '.'], lineEn: 'Please, all of you, give me {r}.', en: { omi: 'some water', iwe: 'a book', aso: 'some clothes', sibi: 'a spoon', fila: 'a cap', ose: 'some soap' }, turns: 4, tell: 'The child asks the whole class, so it is ẹ. Everybody touches the thing and holds out their hands: “Gbà!”' },
  { kind: 'bye', title: 'Magic words we know', words: ['joo', 'ejoo', 'kaabo', 'pele', 'epele', 'mabinu', 'emabinu', 'ose_e', 'ese_e'] },
];

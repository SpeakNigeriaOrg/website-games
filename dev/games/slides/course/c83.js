// Class 83, standard: food from the farm; how much is it? Eélòó.
const F = ['agbado', 'agbadosisun', 'ogede', 'eyin_', 'ila_', 'efo', 'ege', 'isu'], en = { agbado: 'maize', agbadosisun: 'roasted maize', ogede: 'plantain', eyin_: 'eggs', ila_: 'okra', efo: 'vegetables', ege: 'cassava', isu: 'yam' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we go to the farm and the market.', act: 'walk', tell: '“The pot is empty! Where does the food come from?” Ask: “What grows on a farm? Who has a garden?”' },
  { kind: 'cards', words: ['agbado', 'ogede', 'ege', 'isu'], title: 'From the farm' },
  { kind: 'cards', words: ['eyin_', 'ila_', 'efo', 'agbadosisun'], title: 'From the farm' },
  { kind: 'build', lead: '“Maize, àgbàdo, is hard and raw. What do we do with it before we eat it?”', title: 'What do we do with maize?', parts: [['àgbàdo', 'maize'], ['sísun', 'roasted', 'v']], whole: 'àgbàdo sísun', w: 'agbadosisun', en: 'roasted maize', why: 'Sun is roast; sísun is roasted. Jẹ is eat; jíjẹ is for eating. Do you hear how it is done?' },
  { kind: 'change', title: 'What do you want to buy? Pull a picture', line: ['Mo', { v: 'fẹ́' }, { v: 'ra' }, { r: 0 }, '.'], en: ['I want to buy', { r: 0 }, '.'], rails: [{ ids: F, en }], scene: { cast: ['child'], act: 'hand', thing: { r: 0 } }, tell: 'You are the seller. Ask: “Kí ni o fẹ́ ra?” The child pulls a picture and answers with the whole sentence.' },
  { kind: 'friends', lead: '“You have found what you want. But have you got enough money? Now we need the big numbers!”', title: 'How much is it?', bg: 'market', q: ['Eélòó', 'ni', { r: 0 }, '?'], qEn: 'How much is the {r}?', r: ['agbado', 'ogede', 'isu', 'ege', 'efo'], en: { ...en, efo: 'bunch of vegetables' }, answers: [{ yo: [{ n: 'Ogún' }, { n: 'náírà' }, '.'], en: 'Twenty naira.', act: 'talk' }, { yo: [{ n: 'Ogójì' }, { n: 'náírà' }, '.'], en: 'Forty naira.', act: 'talk' }, { yo: [{ n: 'Ọgọ́rùn-ún' }, { n: 'náírà' }, '!'], en: 'A hundred naira!', act: 'laugh' }], start: [{ n: 'Ogún' }, { n: 'náírà' }], turns: 5, tell: 'One child buys, the other one sells. If it is too much, the buyer may offer less! These are play prices.' },
  { kind: 'shop', items: F, lists: [['ogede'], ['eyin_'], ['ila_', 'efo'], ['agbado', 'ege']] },
  { kind: 'bye', words: ['agbado', 'agbadosisun', 'ogede', 'eyin_', 'ila_', 'efo', 'ege', 'isu'] },
];

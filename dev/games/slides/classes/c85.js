// Class 85, standard: food from the farm. Curriculum slides 210, 211 and 216 to 220. Added: sun “roast” and sísun “roasted”; Mo fẹ́ ra …
const F = ['agbado', 'agbadosisun', 'ogede', 'eyin_', 'ila_', 'efo', 'ege', 'isu'], en = { agbado: 'maize', agbadosisun: 'roasted maize', ogede: 'plantain', eyin_: 'eggs', ila_: 'okra', efo: 'vegetables', ege: 'cassava', isu: 'yam' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we go to the farm and the market.', act: 'walk', tell: 'Ask: “What grows on a farm? Who has a garden?”' },
  { kind: 'cards', words: ['agbado', 'ogede', 'ege', 'isu'], title: 'From the farm' },
  { kind: 'cards', words: ['eyin_', 'ila_', 'efo', 'agbadosisun'], title: 'From the farm' },
  { kind: 'build', title: 'What do we do with maize?', parts: [['àgbàdo', 'maize'], ['sísun', 'roasted', 'v']], whole: 'àgbàdo sísun', w: 'agbadosisun', en: 'roasted maize', why: 'Sun is roast; sísun is roasted. Jẹ is eat; jíjẹ is for eating. Do you hear how it is done?' },
  { kind: 'change', title: 'What do you want to buy? Pull a picture', line: ['Mo', { v: 'fẹ́' }, { v: 'ra' }, { r: 0 }, '.'], en: ['I want to buy', { r: 0 }, '.'], rails: [{ ids: F, en }], scene: { cast: ['child'], act: 'hand', thing: { r: 0 } }, tell: 'You are the seller. Ask: “Kí ni o fẹ́ ra?” The child pulls a picture and answers with the whole sentence.' },
  { kind: 'shop', items: F, lists: [['ogede'], ['eyin_'], ['ila_', 'efo'], ['agbado', 'ege']] },
  { kind: 'bye', words: ['agbado', 'agbadosisun', 'ogede', 'eyin_', 'ila_', 'efo', 'ege', 'isu'] },
];

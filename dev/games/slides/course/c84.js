// Class 84, game day: from the farm.
export default [
  { kind: 'hello', yo: ['Mo', { v: 'fẹ́' }, { v: 'ra' }, { w: 'agbado' }, '!'], en: 'I want to buy maize! Today we play.', act: 'hand', tell: 'You are the seller. Each child calls out what they want to buy.' },
  { kind: 'shop', items: ['agbado', 'agbadosisun', 'ogede', 'booli', 'eyin_', 'ila_', 'efo', 'ege'], lists: [['booli'], ['ogede', 'eyin_'], ['agbadosisun', 'efo'], ['ila_', 'agbado', 'ege']] },
  { kind: 'torch', bg: 'yard', items: ['agbado', 'ogede', 'eyin_', 'ila_', 'ege', 'isu'], find: ['ogede', 'ila_', 'ege', 'eyin_', 'agbado'], turns: 5 },
  { kind: 'sort', title: 'Raw from the farm, or ready to eat? Touch a card, then its box', boxes: [{ yo: '🌱', en: 'from the farm' }, { yo: '🍽️', en: 'ready to eat' }], cards: [{ yo: [{ w: 'ege' }], b: 0 }, { yo: [{ w: 'akara' }], b: 1 }, { yo: [{ w: 'agbadosisun' }], b: 1 }, { yo: [{ w: 'isu' }], b: 0 }, { yo: [{ w: 'moinmoin' }], b: 1 }, { yo: [{ w: 'ila_' }], b: 0 }, { yo: [{ w: 'asaro' }], b: 1 }, { yo: [{ w: 'agbado' }], b: 0 }] },
  { kind: 'friends', hidden: true, title: 'At the market: what do you want to buy?', bg: 'market', q: ['Kí', 'ni', 'o', { v: 'fẹ́' }, { v: 'ra' }, '?'], qEn: 'What do you want to buy?', p: ['agbado', 'ogede', 'eyin_', 'ila_', 'efo', 'ege'], line: ['Mo', { v: 'fẹ́' }, { v: 'ra' }, { p: 0 }, '.'], lineEn: 'I want to buy {0}.', en: { agbado: 'maize', ogede: 'plantain', eyin_: 'eggs', ila_: 'okra', efo: 'vegetables', ege: 'cassava' }, start: ['Mo', { v: 'fẹ́' }], turns: 4, tell: 'One child sells and asks, the other one buys. The class finds it. Then the seller names a price in náírà.' },
  { kind: 'heard', calls: [{ w: 'eyin_', f: 'y', or: 'efo' }, { w: 'ila_', f: 'n', or: 'agbado' }, { w: 'ogede', f: 'y', or: 'ege' }] },
  { kind: 'bye', words: ['agbado', 'agbadosisun', 'ogede', 'eyin_', 'ila_', 'efo', 'ege', 'isu', 'booli'] },
];

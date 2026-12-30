// Class 38, game day: the letters K to Y.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say the whole alphabet together, clapping.' },
  { kind: 'windows', title: 'Listen! Which letter is it?', items: ['l_o', 'l_s_', 'l_p', 'l_o_', 'l_s', 'l_k'] },
  { kind: 'pairs', title: 'Find a picture and its first letter', words: ['kiniun', 'labalaba', 'rakunmi', 'tolotolo', 'wura', 'yeti'], faces: { kiniun: 'l_k', labalaba: 'l_l', rakunmi: 'l_r', tolotolo: 'l_t', wura: 'l_w', yeti: 'l_y' } },
  { kind: 'stage', bg: 'yard', who: ['oluko', 'omo', 'baba', 'iya'], verbs: ['korin', 'sare', 'sun', 'rin'], plays: [['omo', 'sare'], ['baba', 'korin'], ['oluko', 'rin'], ['omo', 'sun'], ['baba', 'sare'], ['oluko', 'korin']] },
  { kind: 'sort', look: true, title: 'S or Ṣ? Touch a card, then its box', boxes: [{ w: 'salubata', yo: 'S', en: 'as in sálúbàtà' }, { w: 'sokoto', yo: 'Ṣ', en: 'as in ṣòkòtò' }], cards: [{ w: 'sare', b: 0 }, { w: 'sibi', b: 1 }, { w: 'sun', b: 0 }, { w: 'sere', b: 1 }, { w: 'soro', b: 0 }, { w: 'si', b: 1 }] },
  { kind: 'board', words: ['l_k', 'l_l', 'l_m', 'l_n', 'l_o', 'l_o_', 'l_p', 'l_r', 'l_s', 'l_s_', 'l_t', 'l_u', 'l_w', 'l_y'] },
  { kind: 'missing', rounds: [{ show: ['kiniun', 'labalaba', 'maluu', 'rakunmi'], gone: 'rakunmi' }, { show: ['sokoto', 'salubata', 'wura', 'yeti'], gone: 'yeti' }, { show: ['panapana', 'noosi', 'tolotolo', 'wura', 'kiniun'], gone: 'noosi' }] },
  { kind: 'ask', road: true, car: '🚒', title: 'Listen, touch the picture, and the fire engine drives on', asks: [{ right: 'panapana', from: ['panapana', 'jagunjagun', 'noosi', 'oluko'] }, { right: 'wura', from: ['yeti', 'wura', 'fila', 'gele'] }, { right: 'noosi', from: ['oluko', 'noosi', 'iya', 'panapana'] }, { right: 'sokoto', from: ['salubata', 'bata', 'sokoto', 'aso'] }, { right: 'rakunmi', from: ['esin', 'maluu', 'rakunmi', 'ewure'] }, { right: 'tolotolo', from: ['adie', 'tolotolo', 'pepeye', 'akuko'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['kiniun', 'labalaba', 'maluu', 'noosi', 'panapana', 'rakunmi', 'salubata', 'sokoto', 'tolotolo', 'wura', 'yeti'] },
];

// Class 30, game day: greetings.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Everybody greets you with the right greeting for the time it is now.' },
  { kind: 'sky', title: 'Move the sun and greet us!', stops: [{ w: 'aaro', sky: 'morning', yo: ['Ẹ', 'káàárọ̀!'], en: 'Good morning!' }, { w: 'osan', sky: 'noon', yo: ['Ẹ', 'káàsán!'], en: 'Good afternoon!' }, { w: 'ale', sky: 'night', yo: ['Ẹ', 'káalẹ́!'], en: 'Good evening! (at night)' }] },
  { kind: 'sort', title: 'When do we do this? Touch a card, then its box', boxes: [{ w: 'aaro', yo: [{ w: 'aaro' }], en: 'in the morning' }, { w: 'ale', yo: [{ w: 'ale' }], en: 'at night' }], cards: [{ w: 'foyin', b: 0 }, { w: 'sun', b: 1 }, { w: 'wo_', b: 0 }, { w: 'ibusun', b: 1 }, { w: 'gba', b: 0 }, { w: 'owiwi', b: 1 }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['aaro', 'osan', 'ale', 'kaabo', 'ki', 'ore'] },
  { kind: 'simon', cmds: [{ w: 'ki', yo: ['Ẹ', { w: 'ki' }, { w: 'oluko' }, '!'], en: 'Greet your teacher!' }, { w: 'dide', yo: ['Ẹ', { w: 'dide' }, '!'], en: 'Stand up!' }, { w: 'patewo', yo: ['Ẹ', { w: 'patewo' }, '!'], en: 'Clap your hands!' }, { w: 'sun', yo: ['Ẹ', { w: 'sun' }, '!'], en: 'Sleep, it is night!' }, { w: 'jokoo', yo: ['Ẹ', { w: 'jokoo' }, '!'], en: 'Sit down!' }] },
  { kind: 'missing', rounds: [{ show: ['kaaaro', 'kaasan', 'kaale'], gone: 'kaasan' }, { show: ['aaro', 'osan', 'ale', 'ore'], gone: 'ale' }, { show: ['iya', 'baba', 'iyaagba', 'babaagba'], gone: 'iyaagba' }] },
  { kind: 'ask', road: true, car: '🚌', title: 'Listen, touch the picture, and the bus drives on', asks: [{ right: 'kaaaro', from: ['kaaaro', 'kaasan', 'kaale'] }, { right: 'kaale', from: ['kaaaro', 'kaale', 'kaasan'] }, { right: 'ore', from: ['ore', 'iyaagba', 'baba'] }, { right: 'osan', from: ['ale', 'osan', 'aaro'] }, { right: 'kaasan', from: ['kaale', 'kaasan', 'kaaaro'] }, { right: 'ki', from: ['ki', 'sun', 'jeun'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['aaro', 'osan', 'ale', 'kaaaro', 'kaasan', 'kaale', 'ore', 'ki'] },
];

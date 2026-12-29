// Class 32, game day: greeting everybody.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Greet the class with “Ẹ káàbọ̀!” The children answer.' },
  { kind: 'simon', cmds: [{ w: 'kunle', yo: [{ w: 'omobinrin' }, ',', 'ẹ', { w: 'kunle' }, '!'], en: 'Kneel, girls!' }, { w: 'dobale', yo: [{ w: 'omokunrin' }, ',', 'ẹ', { w: 'dobale' }, '!'], en: 'Lie flat to greet, boys!' }, { w: 'ki', yo: ['Ẹ', { w: 'ki' }, { w: 'ore' }, 'yín!'], en: 'Greet your friend!' }, { w: 'dide', yo: ['Ẹ', { w: 'dide' }, '!'], en: 'Stand up!' }, { w: 'jokoo', yo: ['Ẹ', { w: 'jokoo' }, '!'], en: 'Sit down!' }] },
  { kind: 'sky', title: 'Move the sun and greet us!', stops: [{ w: 'aaro', sky: 'morning', yo: ['Ẹ', 'káàárọ̀!'], en: 'Good morning!' }, { w: 'osan', sky: 'noon', yo: ['Ẹ', 'káàsán!'], en: 'Good afternoon!' }, { w: 'irole', sky: 'evening', yo: ['Ẹ', 'kúrọ̀lẹ́!'], en: 'Good evening!' }, { w: 'ale', sky: 'night', yo: ['Ẹ', 'káalẹ́!'], en: 'Good evening! (at night)' }] },
  { kind: 'sort', title: 'Which greeting? Touch a card, then its box', boxes: [{ yo: ['Káàbọ̀!'], en: 'one friend' }, { yo: ['Ẹ', 'káàbọ̀!'], en: 'somebody older' }], cards: [{ w: 'ore', b: 0 }, { w: 'iyaagba', b: 1 }, { w: 'omokunrin', b: 0 }, { w: 'babaagba', b: 1 }, { w: 'omobinrin', b: 0 }, { w: 'oluko', b: 1 }, { w: 'ogbeni', b: 1 }] },
  { kind: 'mime', words: ['kunle', 'dobale', 'ki', 'sun', 'jeun', 'we'], turns: 5 },
  { kind: 'board', words: ['kaaaro', 'kaasan', 'kurole', 'kaale', 'kaabo', 'ore', 'iya', 'baba', 'iyaagba', 'babaagba', 'oluko', 'ki'] },
  { kind: 'ask', road: true, car: '🚌', title: 'Listen, touch the picture, and the bus drives on', asks: [{ right: 'kurole', from: ['kaaaro', 'kurole', 'kaasan'] }, { right: 'kunle', from: ['kunle', 'dobale', 'jokoo'] }, { right: 'kaabo', from: ['kaale', 'kaabo', 'kaasan'] }, { right: 'babaagba', from: ['iyaagba', 'baba', 'babaagba'] }, { right: 'dobale', from: ['dobale', 'dide', 'kunle'] }, { right: 'kaaaro', from: ['kaaaro', 'kaale', 'kurole'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['ki', 'kunle', 'dobale', 'kaaaro', 'kaasan', 'kurole', 'kaale', 'kaabo', 'ore'] },
];

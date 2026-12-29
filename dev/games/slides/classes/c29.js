// Class 29, standard: greetings for morning, afternoon and night. Curriculum slides 74 to 79. Added: greet; the sun that changes the greeting.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “How do you greet your grandmother in the morning?” Hear every answer.' },
  { kind: 'cards', words: ['aaro', 'osan', 'ale'] },
  { kind: 'sky', title: 'Move the sun. How do we greet a friend?', stops: [{ w: 'aaro', sky: 'morning', yo: ['Káàárọ̀!'], en: 'Good morning!' }, { w: 'osan', sky: 'noon', yo: ['Káàsán!'], en: 'Good afternoon!' }, { w: 'ale', sky: 'night', yo: ['Káalẹ́!'], en: 'Good evening! (at night)' }], tell: 'Press the orange button to move the sun, and say each greeting. Then give turns. This is how we greet a friend or a younger child.' },
  { kind: 'sky', title: 'Now greet somebody older', stops: [{ w: 'aaro', sky: 'morning', yo: ['Ẹ', 'káàárọ̀!'], en: 'Good morning!' }, { w: 'osan', sky: 'noon', yo: ['Ẹ', 'káàsán!'], en: 'Good afternoon!' }, { w: 'ale', sky: 'night', yo: ['Ẹ', 'káalẹ́!'], en: 'Good evening! (at night)' }], tell: 'The same greetings with Ẹ in front. We say Ẹ to somebody older, or to many people.' },
  { kind: 'sort', title: 'Who are we greeting? Touch a card, then its box', boxes: [{ yo: ['Káàárọ̀!'], en: 'a friend, or somebody younger' }, { yo: ['Ẹ', 'káàárọ̀!'], en: 'somebody older' }], cards: [{ w: 'ore', b: 0 }, { w: 'omo', b: 0 }, { w: 'iya', b: 1 }, { w: 'baba', b: 1 }, { w: 'iyaagba', b: 1 }, { w: 'babaagba', b: 1 }, { w: 'oluko', b: 1 }] },
  { kind: 'act', title: 'Who does what?', who: ['omokunrin', 'omobinrin', 'iya', 'baba'], verbs: ['ki', 'sun', 'jeun', 'we'], turns: 6 },
  { kind: 'ask', asks: [{ right: 'kaaaro', from: ['kaaaro', 'kaasan', 'kaale'] }, { right: 'kaale', from: ['kaasan', 'kaale', 'kaaaro'] }, { right: 'kaasan', from: ['kaale', 'kaaaro', 'kaasan'] }] },
  { kind: 'line', open: true, line: ['Ẹ', 'káàárọ̀,', { blank: 1 }, '!'], en: 'Good morning, …!', title: 'Greet your teacher and a friend', tell: 'The child greets you: “Ẹ káàárọ̀!” Then the child greets one friend by name: “Káàárọ̀!” The friend answers. Use the greeting for the time it is now.', ask: ['Ẹ', 'káàárọ̀!'], askEn: 'Good morning!', turns: 10 },
  { kind: 'bye', words: ['aaro', 'osan', 'ale', 'kaaaro', 'kaasan', 'kaale', 'ki'] },
];

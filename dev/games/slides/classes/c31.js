// Class 31, standard: how we greet our elders, and how the greetings are built. Curriculum slides 80 to 82. Added: kneel, lie flat to greet, greet.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “What do you do when you greet your grandparents?”' },
  { kind: 'cards', words: [{ w: 'kunle', s: [{ w: 'omobinrin' }, 'ń', { w: 'kunle' }, '.'], se: 'The girl is kneeling to greet.' }, { w: 'dobale', s: [{ w: 'omokunrin' }, 'ń', { w: 'dobale' }, '.'], se: 'The boy is lying flat to greet.' }] },
  { kind: 'build', title: 'A girl greets her elders. What is inside the word?', parts: [['kún', 'fill', 'v'], ['ilẹ̀', 'the ground']], whole: 'kúnlẹ̀', w: 'kunle', en: 'kneel' },
  { kind: 'build', title: 'A boy greets his elders. What is inside the word?', parts: [['dọ̀', 'lie down', 'v'], ['bá', 'towards', 'v'], ['ilẹ̀', 'the ground']], whole: 'dọ̀bálẹ̀', w: 'dobale', en: 'lie flat to greet' },
  { kind: 'act', title: 'Who does what?', who: ['omokunrin', 'omobinrin'], verbs: ['kunle', 'dobale', 'ki', 'dide'], turns: 6 },
  { kind: 'change', title: 'Who is he greeting? Pull a picture', line: [{ w: 'omokunrin' }, 'ń', { v: 'kí' }, { r: 0 }, '.'], en: ['The boy is greeting', { r: 0 }, '.'], rails: [{ ids: ['iya', 'baba', 'iyaagba', 'babaagba', 'oluko', 'ore'], en: { iya: 'Mother', baba: 'Father', iyaagba: 'Grandmother', babaagba: 'Grandfather', oluko: 'the teacher', ore: 'a friend' } }], scene: { cast: ['friend'], act: 'wave', thing: { r: 0 } } },
  { kind: 'build', title: 'How is a greeting made?', parts: [['ẹ kú', 'a greeting for…'], ['àárọ̀', 'the morning']], whole: 'Ẹ káàárọ̀', w: 'kaaaro', en: 'Good morning', why: 'Say it fast and the two words run together.' },
  { kind: 'build', title: 'One more!', parts: [['ẹ kú', 'a greeting for…'], ['ìrọ̀lẹ́', 'the evening']], whole: 'Ẹ kúrọ̀lẹ́', w: 'kurole', en: 'Good evening' },
  { kind: 'build', title: 'Somebody comes to your house', parts: [['ẹ kú', 'a greeting for…'], ['àbọ̀', 'coming, arriving']], whole: 'Ẹ káàbọ̀', w: 'kaabo', en: 'Welcome!', why: 'This is what I say to you when our class begins.' },
  { kind: 'build', title: 'You come into a house', parts: [['ẹ kú', 'a greeting for…'], ['ilé', 'the house']], whole: 'Ẹ kúulé', w: 'kuule', en: 'Hello to everybody at home!' },
  { kind: 'sky', title: 'The whole day long', stops: [{ w: 'aaro', sky: 'morning', yo: ['Ẹ', 'káàárọ̀!'], en: 'Good morning!' }, { w: 'osan', sky: 'noon', yo: ['Ẹ', 'káàsán!'], en: 'Good afternoon!' }, { w: 'irole', sky: 'evening', yo: ['Ẹ', 'kúrọ̀lẹ́!'], en: 'Good evening!' }, { w: 'ale', sky: 'night', yo: ['Ẹ', 'káalẹ́!'], en: 'Good evening! (at night)' }] },
  { kind: 'ask', asks: [{ right: 'kunle', from: ['kunle', 'dobale', 'dide'] }, { right: 'kurole', from: ['kaaaro', 'kurole', 'kaale'] }, { right: 'dobale', from: ['kunle', 'jokoo', 'dobale'] }, { right: 'kaabo', from: ['kaabo', 'kaale', 'kaasan'] }] },
  { kind: 'bye', words: ['ki', 'kunle', 'dobale', 'kaaaro', 'kaasan', 'kurole', 'kaale', 'kaabo', 'kuule'] },
];

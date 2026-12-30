// Class 91, standard, the last class: nuts, canes and limes. Curriculum slides 232, 233, 236, 237 and 239 to 243. Then we look back at the whole course.
const F = ['agbon_', 'osanwewe', 'awusa', 'ireke', 'agbalumo', 'igba_', 'obi_', 'orogbo'];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome to our last class!', act: 'dance', tell: 'Tell them: “We have come a long way together!” Each child says one Yorùbá word they love.' },
  { kind: 'cards', words: ['agbon_', 'osanwewe', 'ireke', 'agbalumo'], title: 'At the market' },
  { kind: 'cards', words: ['awusa', 'igba_', 'obi_', 'orogbo'], title: 'At the market' },
  { kind: 'shop', items: F, lists: [['ireke'], ['agbon_'], ['agbalumo', 'osanwewe'], ['igba_', 'awusa']] },
  { kind: 'ask', road: true, title: 'All the way home! Listen, touch the picture, and the car drives on', asks: [{ right: 'aja', from: ['aja', 'ologbo', 'eye', 'eja'] }, { right: 'imu', from: ['eti', 'imu', 'enu', 'oju'] }, { right: 'jo', from: ['sun', 'jeun', 'jo', 'sare'] }, { right: 'n7', from: ['n7', 'n3', 'n10', 'n20'] }, { right: 'ojoibi', from: ['igbeyawo', 'ojoibi', 'isile', 'oyejije'] }, { right: 'agbalumo', from: ['osan_', 'apu', 'agbalumo', 'mangoro'] }] },
  { kind: 'bubble', scenes: [{ cast: ['child', 'miss'], acts: ['wave', 'wave'], by: 0, en: 'The class is over. What do we say to our teacher?', right: ['Ẹ', 'ṣe', 'é!'], mean: 'Thank you!' }, { cast: ['miss', 'child'], acts: ['clap', 'jump'], by: 0, en: 'And what does the teacher say to you?', right: ['Ẹ', 'kú', 'oríire!'], mean: 'Congratulations!', tell: 'Say it to each child by name: “O kú oríire!”' }] },
  { kind: 'bye', title: 'We learned so much! Say one with me', words: F },
];

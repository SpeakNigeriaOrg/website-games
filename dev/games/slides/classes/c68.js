// Class 68, game day: the whole year and its weather.
const g = (w) => ['Ẹ', 'kú', w + '!'];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'wave', tell: 'Say “Òjò ń rọ̀!”: the children hold out their hands. “Òtútù ń mú mi!”: they shiver. “Ooru ń mú mi!”: they fan themselves.' },
  { kind: 'mime', words: ['ooru', 'otutu', 'jo', 'fo_', 'sun', 'ka'], turns: 5 },
  { kind: 'bubble', scenes: [
    { sky: 'noon', cast: ['child', 'grandma'], acts: ['wave', 'fan'], by: 0, en: 'It is very hot. I greet Grandmother.', right: g('ooru'), mean: 'The greeting when it is hot', from: [g('ooru'), g('òjò'), g('ọyẹ́')] },
    { cast: ['child', 'uncle'], acts: ['wave', 'shiver'], by: 0, en: 'It is cold, and dusty fog covers the land.', right: g('ọyẹ́'), mean: 'The greeting for harmattan', from: [g('ooru'), g('òjò'), g('ọyẹ́')] },
    { cast: ['child', 'miss'], acts: ['wave', 'walk'], by: 0, thing: '=umbrella', en: 'My teacher comes in with a wet umbrella.', right: g('òjò'), mean: 'The greeting when it rains', from: [g('ọyẹ́'), g('òjò'), g('ooru')] }] },
  { kind: 'months', title: 'Listen! Touch the month', calls: ['m12', 'm5', 'm8', 'm1', 'm10'] },
  { kind: 'missing', rounds: [{ show: ['ojo', 'oorun', 'ooru', 'otutu'], gone: 'ojo' }, { show: ['oye', 'igbaojo', 'eerun', 'oorun'], gone: 'igbaojo' }, { show: ['otutu', 'ojo', 'oye', 'ooru', 'oorun'], gone: 'otutu' }] },
  { kind: 'board', words: ['ojo', 'oorun', 'ooru', 'otutu', 'igbaojo', 'eerun', 'oye', 'aaro', 'osan', 'ale', 'odun', 'agbara'] },
  { kind: 'bye', words: ['ojo', 'oorun', 'ooru', 'otutu', 'igbaojo', 'eerun', 'oye'] },
];

// Class 64, game day: the times of the day.
const G = { aaro: ['Ẹ', 'káàárọ̀!'], late: ['Ẹ', 'kú', 'ìyálẹ̀ta!'], osan: ['Ẹ', 'káàsán!'], irole: ['Ẹ', 'kúrọ̀lẹ́!'], ale: ['Ẹ', 'káalẹ́!'], deep: ['Ẹ', 'kú', 'ààjìn!'], dawn: ['Ẹ', 'kú', 'ìdájí!'] };
const visit = (sky, who, right, mean, ...from) => ({ sky, cast: ['child', who], acts: ['wave', 'walk'], by: 0, en: 'Somebody comes to visit. Look at the sky!', right, mean, from });
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'wave', tell: 'Everybody greets you with the right greeting for the time where they are now.' },
  { kind: 'bubble', scenes: [visit('morning', 'uncle', G.aaro, 'Good morning!', G.ale, G.aaro, G.osan), visit('evening', 'grandma', G.irole, 'Good evening!', G.irole, G.late, G.dawn), visit('noon', 'miss', G.osan, 'Good afternoon!', G.irole, G.deep, G.osan), visit('night', 'grandpa', G.ale, 'Good evening! (at night)', G.aaro, G.ale, G.osan), visit('late', 'dad', G.late, 'Good late morning!', G.ale, G.deep, G.late)] },
  { kind: 'windows', items: ['idaji', 'osan', 'irole', 'ale', 'iyaleta', 'oru'] },
  { kind: 'sort', title: 'By day, or by night? Touch a card, then its box', boxes: [{ yo: '☀️', en: 'the sun is up' }, { yo: '🌙', en: 'it is dark' }], cards: [{ yo: [{ w: 'osan' }], b: 0 }, { yo: [{ w: 'oru' }], b: 1 }, { yo: [{ w: 'aaro' }], b: 0 }, { yo: [{ w: 'ale' }], b: 1 }, { yo: [{ w: 'iyaleta' }], b: 0 }, { yo: G.ale, b: 1 }, { yo: G.osan, b: 0 }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['idaji', 'aaro', 'osan', 'irole', 'ale', 'oru'] },
  { kind: 'spell', title: 'Put the pieces in order', unit: 'piece', rounds: [{ w: 'irole', letters: ['ì', 'rọ̀', 'lẹ́'] }, { w: 'idaji', letters: ['ì', 'dá', 'jí'] }, { w: 'iyaleta', letters: ['ì', 'yá', 'lẹ̀', 'ta'] }] },
  { kind: 'missing', rounds: [{ show: ['idaji', 'osan', 'ale', 'irole'], gone: 'osan' }, { show: ['aaro', 'iyaleta', 'irole', 'oru'], gone: 'iyaleta' }, { show: ['idaji', 'aaro', 'osan', 'irole', 'oru'], gone: 'idaji' }] },
  { kind: 'bye', words: ['idaji', 'aaro', 'iyaleta', 'osan', 'irole', 'ale', 'oru'] },
];

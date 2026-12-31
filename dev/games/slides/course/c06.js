// Class 6, game day: my head. The children ask each other: Kí ni èyí?
const PARTS = { ori: 'a head', irun: 'hair', oju: 'an eye', eti: 'an ear', imu: 'a nose', enu: 'a mouth' };
import { DONTKNOW } from './school.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Touch your eye, ear or nose without speaking. The children say its name.' },
  DONTKNOW,
  { kind: 'friends', title: 'Ask a friend: what is this?', q: ['Kí', 'ni', 'èyí', '?'], qEn: 'What is this?', r: ['imu', 'eti', 'irun', 'enu', 'oju', 'ori'], answers: [{ yo: [{ r: 0 }, 'ni', '.'], en: 'It is {r}.', cover: 1 }, { yo: ['Mi', 'ò', { v: 'mọ̀' }, '.'], en: 'I don’t know.', act: 'shrug' }], en: PARTS, turns: 5, tell: 'One child pulls a picture and asks. The other one answers, then presses the button. “Mi ò mọ̀” is a good answer too: then everybody helps.' },
  { kind: 'board', words: ['ori', 'irun', 'oju', 'eti', 'imu', 'enu', 'wo', 'gbo', 'jeun', 'mu', 'soro'] },
  { kind: 'change', lead: '“Now you give the orders, like your teacher did last time.”', title: 'Pull a picture: where does the hand go?', line: ['Fi', { n: 'ọwọ́' }, 'sí', { r: 0 }, '!'], en: ['Put your hand on', { r: 0 }, '!'], rails: [{ ids: ['ori', 'irun', 'oju', 'eti', 'imu', 'enu'], en: { ori: 'your head', irun: 'your hair', oju: 'your eye', eti: 'your ear', imu: 'your nose', enu: 'your mouth' } }], scene: { part: { r: 0 } }, tell: 'The child pulls the pictures and gives the order. Everybody does it.', turns: 10 },
  { kind: 'stage', bg: 'yard', who: ['baba', 'iya', 'omo'], verbs: ['wo', 'gbo', 'jeun', 'mu', 'soro'], plays: [['iya', 'jeun'], ['omo', 'wo'], ['baba', 'soro'], ['omo', 'mu'], ['iya', 'gbo'], ['baba', 'jeun']] },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'imu', from: ['imu', 'oju', 'eti', 'enu'] }, { right: 'wo', from: ['wo', 'gbo', 'jeun', 'mu'] }, { right: 'ori', from: ['irun', 'ori', 'enu', 'oju'] }, { right: 'mu', from: ['jeun', 'mu', 'gbo', 'soro'] }, { right: 'enu', from: ['enu', 'imu', 'eti', 'irun'] }, { right: 'eti', from: ['oju', 'eti', 'ori', 'imu'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['ori', 'irun', 'oju', 'eti', 'imu', 'enu', 'wo', 'gbo', 'jeun', 'mu', 'miomo'] },
];

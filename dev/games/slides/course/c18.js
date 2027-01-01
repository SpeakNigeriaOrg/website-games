// Class 18, game day: the living room. The children ask each other: Kí ni bàbá rà?
import { A } from './home.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Point at real things in your room: “Kí ni èyí?”' },
  { kind: 'torch', bg: 'room', items: ['redio', 'tv', 'faanu', 'abebe', 'ferese', 'foonu', 'ilekun', 'ogiri'], find: ['foonu', 'abebe', 'redio', 'ferese', 'faanu'], turns: 5 },
  { kind: 'sort', lead: '“We found everything in the dark. What can we do with it?”', title: 'What do we do with it? Touch a card, then its box', boxes: [{ w: 'wo', yo: [{ w: 'wo' }], en: 'look at it' }, { w: 'gbo', yo: [{ w: 'gbo' }], en: 'listen to it' }, { w: 'si', yo: [{ w: 'si' }], en: 'open it' }], cards: [{ w: 'tv', b: 0 }, { w: 'redio', b: 1 }, { w: 'ferese', b: 2 }, { w: 'ilekun', b: 2 }] },
  { kind: 'friends', hidden: true, title: 'What did Father buy?', q: ['Kí', 'ni', { w: 'baba' }, { v: 'rà' }, '?'], qEn: 'What did Father buy?', p: ['redio', 'tv', 'faanu', 'abebe', 'foonu', 'ile'], line: [{ n: 'Bàbá' }, { v: 'ra' }, { p: 0 }, '.'], lineEn: 'Father bought {0}.', en: A, turns: 10, tell: 'One child asks. The other one chooses what Father bought and says it; only the two of them and you see it. The class listens and finds it.' },
  { kind: 'parrot', bg: 'room', en: A, calls: [{ see: 'redio', says: 'redio' }, { see: 'ferese', says: 'ilekun' }, { see: 'faanu', says: 'abebe' }, { see: 'foonu', says: 'foonu' }, { see: 'ogiri', says: 'ferese' }, { see: 'tv', says: 'tv' }] },
  { kind: 'stage', bg: 'room', who: ['baba', 'iya', 'omo'], verbs: ['ra', 'si', 'sun', 'jeun'], plays: [['iya', 'si'], ['omo', 'sun'], ['baba', 'ra'], ['iya', 'jeun'], ['omo', 'si'], ['baba', 'sun']] },
  { kind: 'think', lead: '“Do you remember what to say when you need time?” (Mò ń ronú.)', title: 'What is under the cloth?', words: ['foonu', 'abebe', 'ilekun', 'redio'] },
  { kind: 'bye', title: 'We know all of these!', words: ['redio', 'tv', 'faanu', 'abebe', 'ogiri', 'ferese', 'foonu', 'ilekun', 'ra', 'si', 'fe'] },
];

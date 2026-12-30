// Class 14, game day: the living room.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Point at real things in the room: “Kí ni èyí?”' },
  { kind: 'torch', bg: 'room', items: ['redio', 'tv', 'faanu', 'abebe', 'ferese', 'foonu', 'ilekun', 'ogiri'], find: ['foonu', 'abebe', 'redio', 'ferese', 'faanu'], turns: 5 },
  { kind: 'parrot', bg: 'room', en: { redio: 'a radio', ferese: 'a window', ilekun: 'a door', faanu: 'a fan', abebe: 'a hand fan', foonu: 'a phone', ogiri: 'a wall', tv: 'a television' }, calls: [{ see: 'redio', says: 'redio' }, { see: 'ferese', says: 'ilekun' }, { see: 'faanu', says: 'abebe' }, { see: 'foonu', says: 'foonu' }, { see: 'ogiri', says: 'ferese' }, { see: 'tv', says: 'tv' }] },
  { kind: 'sort', title: 'What do we do with it? Touch a card, then its box', boxes: [{ w: 'wo', yo: [{ w: 'wo' }], en: 'look at it' }, { w: 'gbo', yo: [{ w: 'gbo' }], en: 'listen to it' }, { w: 'si', yo: [{ w: 'si' }], en: 'open it' }], cards: [{ w: 'tv', b: 0 }, { w: 'redio', b: 1 }, { w: 'ferese', b: 2 }, { w: 'ilekun', b: 2 }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['redio', 'tv', 'abebe', 'ferese', 'foonu', 'ogiri'] },
  { kind: 'shop', items: ['redio', 'tv', 'faanu', 'abebe', 'foonu', 'aago'], lists: [['redio'], ['foonu'], ['abebe', 'tv'], ['faanu', 'aago']] },
  { kind: 'bye', title: 'We know all of these!', words: ['redio', 'tv', 'faanu', 'abebe', 'ogiri', 'ferese', 'foonu', 'ilekun', 'ra', 'si', 'fe'] },
];

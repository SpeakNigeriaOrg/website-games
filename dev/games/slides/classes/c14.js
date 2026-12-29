// Class 14, game day: the living room.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Point at real things in the room: “Kí ni èyí?”' },
  { kind: 'torch', bg: 'room', items: ['redio', 'tv', 'faanu', 'abebe', 'ferese', 'foonu', 'ilekun', 'ogiri'], find: ['foonu', 'abebe', 'redio', 'ferese', 'faanu'], turns: 5 },
  { kind: 'missing', rounds: [{ show: ['redio', 'tv', 'foonu', 'faanu'], gone: 'tv' }, { show: ['ferese', 'ogiri', 'ilekun', 'abebe'], gone: 'ogiri' }, { show: ['redio', 'foonu', 'abebe', 'ferese', 'tv'], gone: 'abebe' }] },
  { kind: 'sort', title: 'What do we do with it? Touch a card, then its box', boxes: [{ w: 'wo', yo: [{ w: 'wo' }], en: 'look at it' }, { w: 'gbo', yo: [{ w: 'gbo' }], en: 'listen to it' }, { w: 'si', yo: [{ w: 'si' }], en: 'open it' }], cards: [{ w: 'tv', b: 0 }, { w: 'redio', b: 1 }, { w: 'ferese', b: 2 }, { w: 'ilekun', b: 2 }] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['redio', 'tv', 'abebe', 'ferese', 'foonu', 'ogiri'] },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'tv', from: ['tv', 'redio', 'foonu', 'ferese'] }, { right: 'si', from: ['si', 'ra', 'wo', 'gbo'] }, { right: 'ogiri', from: ['ilekun', 'ogiri', 'ferese', 'faanu'] }, { right: 'ra', from: ['ra', 'si', 'lo', 'wa'] }, { right: 'faanu', from: ['abebe', 'faanu', 'redio', 'tv'] }, { right: 'redio', from: ['redio', 'foonu', 'ogiri', 'tv'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['redio', 'tv', 'faanu', 'abebe', 'ogiri', 'ferese', 'foonu', 'ilekun', 'ra', 'si', 'fe'] },
];

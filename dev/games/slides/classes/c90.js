// Class 90, game day: sweet fruits.
const F = ['osan_', 'mangoro', 'ogede', 'kasu', 'ibepe', 'opeoyinbo', 'apu', 'bara'], en = { osan_: 'oranges', mangoro: 'mangoes', ogede: 'bananas', kasu: 'cashew fruit', ibepe: 'pawpaw', opeoyinbo: 'pineapple', apu: 'apples', bara: 'watermelon' };
export default [
  { kind: 'hello', yo: ['Mo', { v: 'fẹ́ràn' }, { w: 'mangoro' }, '!'], en: 'I like mangoes! Today we play.', act: 'jump', tell: 'Say a fruit: whoever likes it jumps up and calls its name.' },
  { kind: 'shop', items: F, lists: [['mangoro', 'ogede'], ['kasu', 'apu'], ['ibepe', 'osan_', 'bara'], ['opeoyinbo', 'mangoro', 'kasu']] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['osan_', 'mangoro', 'kasu', 'ibepe', 'opeoyinbo', 'bara'] },
  { kind: 'heard', en, calls: [{ w: 'mangoro', f: 'y', or: 'ibepe' }, { w: 'bara', f: 'n', or: 'apu' }, { w: 'opeoyinbo', f: 'y', or: 'kasu' }] },
  { kind: 'windows', items: ['osan_', 'ibepe', 'apu', 'ogede', 'bara', 'kasu'] },
  { kind: 'lay', title: 'How many mangoes? Lay down that many shells', calls: [4, 7, 10] },
  { kind: 'bye', words: F },
];

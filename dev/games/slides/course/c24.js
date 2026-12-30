// Class 24, conversation day: the lost things shop. Everything in the house, with where, want and bring. Nothing new.
import { A, ROOM } from './home.js';
const MY = { pakooyinbo: 'my toothbrush', bata: 'my shoes', iwe: 'my book', ife: 'my cup', foonu: 'my phone', aso: 'my clothes' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we talk.', act: 'talk', tell: 'Look everywhere: “Bàtà mi dà? My shoes are gone! Inú mi bàjẹ́!” The children say: “Pẹ̀lẹ́!” Then: “I know a shop where all lost things are.”' },
  { kind: 'seek', title: 'Where is it? Hide it, and we find it', ...ROOM, things: ['bata', 'foonu', 'ife', 'aso', 'pakooyinbo'], turns: 5 },
  { kind: 'friends', lead: '“Some things we cannot find at home. So we go to the lost things shop!” Play the shopkeeper once yourself: “Kí ni o fẹ́?”', title: 'At the lost things shop', hidden: true, q: ['Kí', 'ni', 'o', { v: 'fẹ́' }, '?'], qEn: 'What do you want?', p: ['bata', 'foonu', 'ife', 'aso', 'pakooyinbo', 'garawa'], line: ['Mo', { v: 'fẹ́' }, { p: 0 }, 'mi', '.'], lineEn: 'I want {0}.', en: { ...MY, garawa: 'my bucket' }, start: ['Mo', { v: 'fẹ́' }], turns: 5, tell: 'One child is the shopkeeper and asks. The other one says what they have lost. The class listens and finds it on the shelf.' },
  { kind: 'caller', title: 'Bring it! You give the order', r: ['ife', 'sibi', 'iwe', 'bata', 'ose', 'igbale'], line: [{ v: 'Mú' }, { r: 0 }, { v: 'wá' }, '!'], lineEn: 'Bring {r}!', en: { ...A, bata: 'the shoes' }, turns: 4, tell: 'The child gives an order and everybody touches the thing. If a real one is near, they bring it to the camera.' },
  { kind: 'ours', lead: '“You have your things back. Now a present for everybody!”', title: 'What do you want? Choose one thing', q: ['Kí', 'ni', 'o', { v: 'fẹ́' }, '?'], qEn: 'What do you want?', rows: [['redio', 'tv', 'foonu', 'bata', 'aso', 'abebe']], line: ['Mo', { v: 'fẹ́' }, { p: 0 }, '.'], lineEn: 'I want {0}.', hear: [{ name: 1 }, { v: 'fẹ́' }, { p: 0 }, '.'], hearEn: '{name} wants {0}.', en: A },
  { kind: 'shop', lead: '“Now I am the one who wants something.” Àti means and.', title: 'Listen! What does the teacher want to buy?', items: ['ose', 'igbale', 'ife', 'bata', 'redio', 'garawa', 'aso', 'awo'], lists: [['ose'], ['bata', 'aso'], ['ife', 'awo'], ['garawa', 'igbale', 'redio']] },
  { kind: 'mime', words: ['dana', 'foyin', 'we', 'gba', 'fo_', 'wo_'], turns: 3 },
  { kind: 'bye', title: 'We talked in Yorùbá today!', words: ['bata', 'foonu', 'ife', 'aso', 'pakooyinbo', 'garawa', 'ose', 'igbale', 'sibi', 'fe_', 'ra', 'fo_'] },
];

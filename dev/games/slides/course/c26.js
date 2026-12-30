// Class 26, game day: school things, with the rooms of the house again.
import { A, SCHOOL } from './home.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Ask a few children: “Ṣé o ní ìwé? Ṣé o ní aago?” They show it.' },
  { kind: 'seek', title: 'Hide the book! Where is it?', ...SCHOOL, things: ['iwe', 'aagoowo', 'foonu', 'aago', 'ife'], turns: 5 },
  { kind: 'sort', lead: '“Some of these things do not belong at school!”', title: 'Where does it live? Touch a card, then its box', boxes: [{ w: 'idana', yo: [{ n: 'ilé' }, { n: 'ìdáná' }], en: 'the kitchen' }, { w: 'we', yo: [{ n: 'ilé' }, { n: 'ìwẹ̀' }], en: 'the bathroom' }, { w: 'ka', yo: [{ n: 'ilé' }, { n: 'ìwé' }], en: 'the school' }], cards: [{ w: 'ife', b: 0 }, { w: 'osewe', b: 1 }, { w: 'iwe', b: 2 }, { w: 'sibi', b: 0 }, { w: 'kainkain', b: 1 }, { w: 'apoiwe', b: 2 }, { w: 'firiji', b: 0 }, { w: 'pako', b: 1 }] },
  { kind: 'stage', bg: 'school', who: ['baba', 'iya', 'omo'], verbs: ['ka', 'ko', 'gun', 'gbe'], plays: [['omo', 'ka'], ['iya', 'ko'], ['baba', 'gun'], ['omo', 'gbe'], ['baba', 'ka'], ['iya', 'gbe']] },
  { kind: 'friends', hidden: true, title: 'What is in the school bag?', q: ['Kí', 'ló', { v: 'wà' }, { w: 'ninu' }, { w: 'apoiwe' }, '?'], qEn: 'What is in the school bag?', p: ['iwe', 'aago', 'foonu', 'bata', 'ife', 'ologbo'], line: [{ p: 0 }, { v: 'wà' }, { w: 'ninu' }, { w: 'apoiwe' }, '.'], lineEn: 'There is {0} in the school bag.', en: { ...A, ologbo: 'a cat (ológbò)', bata: 'a pair of shoes' }, turns: 4, tell: 'One child asks. The other one chooses what is in the bag and says it. One thing in it is new, and it can say meow! You will meet it next time.' },
  { kind: 'river', items: ['ka', 'ko', 'gun', 'gbe', 'dana', 'foyin'], ways: [['ka', 'ko'], ['gun', 'gbe'], ['foyin', 'ka', 'dana'], ['gbe', 'ko', 'gun'], ['dana', 'foyin', 'ko', 'ka']] },
  { kind: 'board', words: ['iwe', 'aago', 'apoti', 'akaba', 'aga', 'tabili', 'ife', 'sibi', 'abo', 'igbale', 'bata', 'aso', 'redio', 'foonu', 'ferese'] },
  { kind: 'bye', title: 'We know all of these!', words: ['iwe', 'aago', 'apoti', 'akaba', 'aga', 'tabili', 'ka', 'ko', 'gun', 'gbe', 'bata', 'redio'] },
];

// Class 28, game day: animals at home. The children ask each other whom the dog is chasing.
import { THE } from './home.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'One child makes an animal’s sound. Who knows its Yorùbá name?' },
  { kind: 'torch', bg: 'farm', items: ['ologbo', 'aja', 'pepeye', 'okere', 'akuko', 'adie', 'ewure', 'maluu'], find: ['okere', 'maluu', 'ologbo', 'pepeye', 'ewure'], turns: 5 },
  { kind: 'friends', hidden: true, title: 'What is the dog chasing?', bg: 'yard', q: ['Kí', 'ni', { w: 'aja' }, 'ń', { v: 'lé' }, '?'], qEn: 'What is the dog chasing?', p: ['ologbo', 'adie', 'pepeye', 'okere', 'ewure', 'akuko'], line: ['Ó', 'ń', { v: 'lé' }, { p: 0 }, '.'], lineEn: 'It is chasing {0}.', en: THE, turns: 5 },
  { kind: 'stage', bg: 'farm', who: ['aja', 'ologbo', 'adie'], verbs: ['sare', 'sun', 'jeun', 'fo'], plays: [['ologbo', 'sun'], ['aja', 'jeun'], ['adie', 'sare'], ['ologbo', 'fo'], ['aja', 'sun'], ['adie', 'jeun']] },
  { kind: 'sort', title: 'Two legs or four? Touch a card, then its box', boxes: [{ w: 'eye', yo: [{ n: 'ẹsẹ̀' }, 'méjì'], en: 'two legs' }, { w: 'aja', yo: [{ n: 'ẹsẹ̀' }, 'mẹ́rin'], en: 'four legs' }], cards: [{ w: 'akuko', b: 0 }, { w: 'ologbo', b: 1 }, { w: 'adie', b: 0 }, { w: 'ewure', b: 1 }, { w: 'pepeye', b: 0 }, { w: 'maluu', b: 1 }, { w: 'okere', b: 1 }], tell: 'The children know ẹsẹ̀, the leg. Count the legs aloud with the children: méjì is two, mẹ́rin is four.' },
  { kind: 'friends', title: 'How many legs does it have?', bg: 'farm', q: [{ n: 'Ẹsẹ̀' }, 'mélòó', 'ni', { r: 0 }, { v: 'ní' }, '?'], qEn: 'How many legs does {r} have?', r: ['adie', 'ologbo', 'pepeye', 'maluu', 'akuko', 'ewure'], en: THE, answers: [{ yo: ['Ó', { v: 'ní' }, { n: 'ẹsẹ̀' }, 'méjì', '.'], en: 'It has two legs.', act: 'talk' }, { yo: ['Ó', { v: 'ní' }, { n: 'ẹsẹ̀' }, 'mẹ́rin', '.'], en: 'It has four legs.', act: 'talk' }], start: ['Ó', { v: 'ní' }], turns: 5 },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['ologbo', 'aja', 'pepeye', 'akuko', 'ewure', 'maluu'] },
  { kind: 'river', items: ['ewure', 'akuko', 'ologbo', 'adie', 'okere', 'aja'], ways: [['aja', 'ologbo'], ['adie', 'akuko'], ['okere', 'ewure', 'aja'], ['ologbo', 'adie', 'okere'], ['akuko', 'aja', 'ewure', 'adie']] },
  { kind: 'bye', title: 'We know all of these!', words: ['ologbo', 'aja', 'pepeye', 'okere', 'akuko', 'adie', 'ewure', 'maluu'] },
];

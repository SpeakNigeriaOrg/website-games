// Class 52, game day: brothers, sisters and grandparents.
import { FAMILY } from './c49.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'clap', cast: ['grandpa', 'grandma', 'child', 'friend'], tell: 'Hold your hand high, then low: “Ó ga! Ó kúrú!” Each child says: “Ẹ̀gbọ́n mi ga”, or whoever is tall at home.' },
  { kind: 'tree', tree: 'grand', calls: ['ii', 'eg', 'bb', 'ab', 'bi', 'ib', 'b'] },
  { kind: 'spell', title: 'Put the pieces in order', unit: 'piece', rounds: [{ w: 'aburo', letters: ['à', 'bú', 'rò'] }, { w: 'obinrin', letters: ['o', 'bìn', 'rin'] }, { w: 'iyaagba', letters: ['ì', 'yá', 'ì', 'yá'] }] },
  { kind: 'parrot', calls: [{ see: ['iyaagba', 'jo'], says: ['iyaagba', 'jo'] }, { see: ['babaagba', 'ka'], says: ['iyaagba', 'ka'] }, { see: ['omokunrin', 'sun'], says: ['omokunrin', 'rerin'] }, { see: ['omobinrin', 'rerin'], says: ['omobinrin', 'rerin'] }, { see: ['iyaagba', 'ka'], says: ['iyaagba', 'ka'] }, { see: ['babaagba', 'sun'], says: ['babaagba', 'jo'] }] },
  { kind: 'stage', bg: 'yard', who: ['babaagba', 'iyaagba', 'omokunrin', 'omobinrin'], verbs: ['jo', 'sun', 'ka', 'rerin'], plays: [['babaagba', 'jo'], ['omobinrin', 'ka'], ['iyaagba', 'rerin'], ['omokunrin', 'sun'], ['iyaagba', 'jo']] },
  { kind: 'friends', hidden: true, title: 'Whom do you love?', q: ['Ta', 'ni', 'o', { v: 'fẹ́ràn' }, '?'], qEn: 'Whom do you love?', p: ['iyaagba', 'babaagba', 'egbonk', 'egbonb', 'aburok', 'aburob'], line: ['Mo', { v: 'fẹ́ràn' }, { p: 0 }, 'mi', '.'], lineEn: 'I love my {0}.', en: FAMILY, start: ['Mo', { v: 'fẹ́ràn' }], turns: 4 },
  { kind: 'missing', rounds: [{ show: ['egbonk', 'egbonb', 'aburok', 'aburob'], gone: 'egbonb' }, { show: ['babaagba', 'iyaagba', 'baba', 'iya'], gone: 'babaagba' }, { show: ['egbonk', 'aburob', 'iyaagba', 'ore', 'oluko'], gone: 'aburob' }] },
  { kind: 'bye', title: 'We know all of these!', words: ['babaagba', 'iyaagba', 'baba', 'iya', 'egbonk', 'egbonb', 'aburok', 'aburob'] },
];

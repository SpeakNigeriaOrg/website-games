// Class 60, game day: what is happening now?
const F = (v) => ['Mo', 'ń', { w: v }, '.'];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'run', tell: 'Do something and say it: “Mo ń jó.” The children do it and say it too.' },
  { kind: 'mime', words: ['soro', 'rerin', 'kawe', 'sare', 'fo_', 'jeun'], turns: 5 },
  { kind: 'moment', calls: [{ who: ['Ó'], cast: 'grandma', v: 'soro', or: 'rerin', now: false, en: 'She talked.' }, { who: ['Ó'], cast: 'dad', v: 'fo_', or: 'dana', now: true, en: 'He is washing clothes.' }, { who: ['Ó'], cast: 'child', v: 'sun', or: 'jeun', now: false, en: 'She slept.' }, { who: ['Ó'], cast: 'mum', v: 'kawe', or: 'soro', now: true, en: 'She is reading.' }, { who: ['Ó'], cast: 'friend', v: 'jo', or: 'sare', now: false, en: 'He danced.' }] },
  { kind: 'parrot', calls: [{ see: ['baba', 'fo_'], says: ['baba', 'soro'] }, { see: ['omobinrin', 'rerin'], says: ['omobinrin', 'rerin'] }, { see: ['iya', 'jo'], says: ['iya', 'jo'] }, { see: ['omokunrin', 'soro'], says: ['omokunrin', 'rerin'] }, { see: ['baba', 'kawe'], says: ['iya', 'kawe'] }, { see: ['omobinrin', 'sare'], says: ['omobinrin', 'sare'] }] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'korin', en: 'I am singing.', say: F('korin'), letters: ['Mo', 'ń', 'kọrin'] }, { w: 'fo_', en: 'She is washing clothes.', say: ['Ó', 'ń', { v: 'fọ' }, { n: 'aṣọ' }, '.'], letters: ['Ó', 'ń', 'fọ', 'aṣọ'] }, { w: 'rerin', en: 'They are laughing.', say: ['Wọ́n', 'ń', { w: 'rerin' }, '.'], letters: ['Wọ́n', 'ń', 'rẹ́rìn-ín'] }] },
  { kind: 'river', items: ['soro', 'fo_', 'rerin', 'jo', 'kawe', 'sare'], ways: [['jo', 'rerin'], ['kawe', 'soro'], ['sare', 'fo_', 'jo'], ['rerin', 'soro', 'sare'], ['fo_', 'kawe', 'rerin', 'jo']] },
  { kind: 'board', words: ['jo', 'soro', 'fo_', 'rerin', 'kawe', 'korin', 'sare', 'sere', 'jeun', 'sun', 'dana', 'rin'] },
  { kind: 'bye', words: ['jo', 'soro', 'fo_', 'rerin', 'kawe', 'korin'] },
];

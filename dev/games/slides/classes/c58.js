// Class 58, game day: things we like and don’t like to do.
const en = { sere: 'play', jeun: 'eat', kawe: 'read', jo: 'dance', korin: 'sing', sare: 'run', sun: 'sleep', dana: 'cook', we: 'bathe' };
const L = (v) => ['Mo', { v: 'fẹ́ràn' }, 'láti', 'máa', { w: v }, '.'];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'jump', tell: 'Say what you like to do and show it. The children do it too.' },
  { kind: 'mime', words: ['sere', 'kawe', 'jo', 'korin', 'dana', 'sun'], turns: 5 },
  { kind: 'heard', doing: true, en, calls: [{ w: 'sare', f: 'n', or: 'jo' }, { w: 'dana', f: 'y', or: 'jeun' }, { w: 'we', f: 'n', or: 'sun' }, { w: 'korin', f: 'n', or: 'kawe' }, { w: 'sun', f: 'y', or: 'sere' }] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'jo', en: 'I like to dance.', say: L('jo'), letters: ['Mo', 'fẹ́ràn', 'láti', 'máa', 'jó'] }, { w: 'kawe', en: 'I don’t like to read.', say: ['Mi', 'ò', ...L('kawe').slice(1)], letters: ['Mi', 'ò', 'fẹ́ràn', 'láti', 'máa', 'kàwé'] }] },
  { kind: 'stage', bg: 'yard', who: ['iya', 'omokunrin', 'baba', 'omobinrin'], verbs: ['sere', 'kawe', 'dana', 'korin'], plays: [['omobinrin', 'kawe'], ['baba', 'dana'], ['iya', 'korin'], ['omokunrin', 'sere'], ['iya', 'kawe']] },
  { kind: 'likes', doing: true, en, items: ['korin', 'sare', 'we'], tell: 'First everybody touches a face. Then ask: “Who likes it?” Those children say the sentence and do it.' },
  { kind: 'board', words: ['sere', 'jeun', 'kawe', 'jo', 'korin', 'sare', 'sun', 'dana', 'we', 'rin', 'fo', 'rerin'] },
  { kind: 'bye', words: ['feran', 'sere', 'kawe', 'jo', 'korin', 'sare', 'dana', 'sun'] },
];

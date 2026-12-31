// Class 64, conversation day: come and play! Inviting, liking, asking kindly. Nothing new.
const en = { sere: 'play', jeun: 'eat', kawe: 'read', jo: 'dance', korin: 'sing', sare: 'run', sun: 'sleep', dana: 'cook', we: 'bathe' };
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we talk.', act: 'talk', tell: 'Phone a friend and let the children hear one side: “Káàbọ̀! Ṣé o fẹ́ ṣeré? … Mo fẹ́ràn láti máa jó. … Ó yá, wá jó!” Then: “Today you invite each other.”' },
  { kind: 'friends', title: 'Invite a friend', bg: 'yard', asks: [
    { q: ['Ṣé', 'o', { v: 'fẹ́' }, { w: 'sere' }, '?'], qEn: 'Do you want to play?', answers: [{ yo: ['Bẹ́ẹ̀ni', '!'], en: 'Yes!', act: 'glad' }, { yo: ['Rárá', ',', 'ó', { v: 'rẹ̀' }, 'mí', '.'], en: 'No, I am tired.', act: 'tired' }] },
    { q: ['Kí', 'ni', 'o', { v: 'fẹ́ràn' }, 'láti', 'máa', { v: 'ṣe' }, '?'], qEn: 'What do you like to do?', answers: [{ yo: ['Mo', { v: 'fẹ́ràn' }, 'láti', 'máa', '…'], en: 'I like to ….', act: 'glad', cover: 1 }], start: ['Mo', { v: 'fẹ́ràn' }] },
    { q: ['Ṣé', 'o', 'lè', { w: 'jo' }, '?'], qEn: 'Can you dance?', answers: [{ yo: ['Bẹ́ẹ̀ni', ',', 'mo', 'lè', { w: 'jo' }, '!'], en: 'Yes, I can dance!', act: 'dance' }, { yo: ['Rárá', ',', 'mi', 'ò', 'lè', { w: 'jo' }, '.'], en: 'No, I can’t dance.', act: 'shake' }], start: ['Bẹ́ẹ̀ni'] },
    { q: ['Jọ̀ọ́,', { v: 'wá' }, { w: 'jo' }, 'pẹ̀lú', 'mi', '!'], qEn: 'Please, come and dance with me!', answers: [{ yo: ['Ó', 'yá', '!'], en: 'Let’s go!', act: 'dance' }, { yo: ['Rárá', ',', 'mi', 'ò', { v: 'fẹ́ràn' }, 'láti', 'máa', { w: 'jo' }, '.'], en: 'No, I don’t like to dance.', act: 'shake' }], start: ['Ó', 'yá'] }], turns: 5, tell: 'First do it with one child. If somebody says no, they may say what they like better.' },
  { kind: 'likes', doing: true, lead: '“We heard two friends. And all of us?”', en, items: ['korin', 'sare', 'dana', 'we'], tell: 'First everybody touches a face. Then ask: “Who likes it?” Those children say the sentence and do it.' },
  { kind: 'heard', doing: true, en, calls: [{ w: 'sare', f: 'n', or: 'jo' }, { w: 'dana', f: 'y', or: 'jeun' }, { w: 'korin', f: 'n', or: 'kawe' }] },
  { kind: 'ours', title: 'A game for everybody: bring something, and do something', q: ['Kí', 'ni', 'o', { v: 'ní' }, '?'], qEn: 'What do you have?', rows: [['iwe', 'omi', 'dodo', 'redio'], ['jo', 'korin', 'sere', 'kawe']], line: ['Mo', { v: 'ní' }, { p: 0 }, '.', 'Ẹ', { v: 'jẹ́' }, 'ká', { p: 1 }, '!'], lineEn: 'I have {0}. Let us {1}!', en: { ...en, iwe: 'a book', omi: 'some water', dodo: 'some fried plantain', redio: 'a radio' }, tell: 'Every child chooses what they have and what everybody should do together. After each one the whole class answers “Ó yá!” and does it.' },
  { kind: 'bubble', lead: '“When friends play, things go wrong sometimes. What do we say then?”', scenes: [
    { bg: 'yard', cast: ['friend', 'child'], acts: ['fall', 'call'], by: 1, en: 'He fell while playing.', right: ['Pẹ̀lẹ́!'], mean: 'Sorry!', from: [['Pẹ̀lẹ́!'], ['Káàbọ̀!'], ['O', { v: 'ṣe' }, 'é!']] },
    { bg: 'yard', cast: ['friend', 'child'], acts: ['give', 'laugh'], by: 1, en: 'He gives her some water.', right: ['O', { v: 'ṣe' }, 'é!'], mean: 'Thank you!', from: [['Má', { v: 'bínú!' }], ['O', { v: 'ṣe' }, 'é!'], ['Jọ̀ọ́!']] },
    { bg: 'yard', cast: ['friend', 'child'], acts: ['wave', 'wave'], by: 1, en: 'It is late. He goes home.', right: ['Ó', 'dàbọ̀!'], mean: 'Goodbye!', from: [['Káàbọ̀!'], ['Pẹ̀lẹ́!'], ['Ó', 'dàbọ̀!']] }] },
  { kind: 'mime', words: ['sere', 'kawe', 'jo', 'korin', 'dana', 'sun'], turns: 3 },
  { kind: 'bye', title: 'We talked in Yorùbá today!', words: ['sere', 'kawe', 'jo', 'korin', 'sare', 'dana', 'feran', 'joo', 'pele', 'ose_e', 'kaabo'] },
];

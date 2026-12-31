// Class 11, standard: my middle, my legs and feet; where it hurts. Curriculum slides 8, 10, 11, 18 to 24, 27, 29. Added: walk, run, jump; … mi ń dùn mí and the friend's answer, Pẹ̀lẹ́!
import { SONG } from './feelings.js';
const at = (x, y = 59) => ({ x, y });
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Say: “Fi ọwọ́ sí èjìká!” Then the elbow and the head. “We have been from the head to the hand. Now we go down to the feet!”' },
  { kind: 'cards', words: ['aya_', 'ikun', 'idodo', 'ibadi'] },
  { kind: 'cards', words: ['itan', 'orunkun', 'ese', 'orunese', 'atelese', 'ikaese'] },
  { kind: 'body', fig: 'child', title: 'My body', parts: ['aya_', 'ikun', 'idodo', 'ibadi', 'itan', 'orunkun', 'ese'], turns: 10 },
  { kind: 'cards', lead: '“Now we have legs. What can we do with them?”', words: ['rin', 'sare', 'fo'] },
  { kind: 'simon', cmds: [{ w: 'rin', yo: ['Ẹ', { w: 'rin' }, '!'], en: 'Walk, everybody!' }, { w: 'fo', yo: ['Ẹ', { w: 'fo' }, '!'], en: 'Jump, everybody!' }, { w: 'orunkun', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'orunkun' }, '!'], en: 'Put your hand on your knee!', part: 'knee' }, { w: 'sare', yo: ['Ẹ', { w: 'sare' }, '!'], en: 'Run where you stand, everybody!' }] },
  { kind: 'film', title: 'She runs too fast', shots: [
    { items: [{ who: 'child', acts: [[0, 'run'], [2000, 'fall']], size: 74, key: [[0, at(92)], [2000, at(56)]] }], sounds: [[2050, 'boing']], end: 2700, en: 'She is running … and then?', say: ['Ó', 'ń', { v: 'sáré' }, '!'], sayEn: 'She is running!', tell: 'Ask: “What happened to her?”' },
    { items: [{ who: 'child', acts: [[0, 'sore']], size: 62, key: [[0, at(44, 57)]] }, { say: [{ n: 'Orúnkún' }, 'mi', 'ń', { v: 'dùn' }, 'mí', '!'], size: 8.5, key: [[0, { x: 50, y: 12, o: 0, s: .5 }], [300, { o: 0 }], [600, { o: 1, s: 1 }]] }], sounds: [[450, 'pop']], end: 900, en: 'My knee hurts!', say: [{ n: 'Orúnkún' }, 'mi', 'ń', { v: 'dùn' }, 'mí', '!'], sayEn: 'My knee hurts!', tell: 'Hold your knee and say it. Everybody holds their knee and says it.' },
    { items: [{ who: 'child', acts: [[0, 'sore'], [2600, 'smile']], size: 62, key: [[0, at(70, 57)]] }, { who: 'friend', acts: [[0, 'walk'], [1500, 'touch']], size: 62, flip: 1, key: [[0, at(8, 57)], [1500, at(34, 57)]] }, { say: ['Pẹ̀lẹ́', '!'], size: 11, key: [[0, { x: 34, y: 14, o: 0, s: .5 }], [1500, { o: 0 }], [1800, { o: 1, s: 1 }]] }], sounds: [[1650, 'pop'], [2600, 'right']], end: 2000, en: 'Sorry that happened to you!', say: ['Pẹ̀lẹ́', '!'], sayEn: 'Sorry that happened to you!', tell: 'He did nothing wrong. We say Pẹ̀lẹ́ because we feel it with her. Everybody says it kindly.' }] },
  { kind: 'body', fig: 'child', title: 'Where does it hurt? Touch it', parts: ['orunkun', 'ejika', 'apa', 'igunpa', 'ese', 'orun'], line: [{ r: 0 }, 'mi', 'ń', { v: 'dùn' }, 'mí', '.'], lineEn: 'My {r} hurts.', en: { ese: 'leg' }, tell: 'The child holds the same place and says the sentence. Everybody answers: “Pẹ̀lẹ́!”', turns: 10 },
  { ...SONG, lead: '“Is everybody well again? Then we sing with the whole body!”' },
  { kind: 'ask', asks: [{ right: 'ikun', from: ['ikun', 'aya_', 'ibadi'] }, { right: 'fo', from: ['rin', 'fo', 'sare'] }, { right: 'orunkun', from: ['orunkun', 'itan', 'ese', 'igunpa'] }, { right: 'ikaese', from: ['ikaese', 'atelese', 'orunese', 'ika'] }] },
  { kind: 'bye', words: ['aya_', 'ikun', 'idodo', 'ibadi', 'itan', 'orunkun', 'ese', 'orunese', 'atelese', 'ikaese', 'rin', 'sare'] },
];

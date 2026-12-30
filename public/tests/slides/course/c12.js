// Class 12, game day: the whole body. The children ask each other what the matter is: Kí ló ń ṣe ẹ́?
import { SONG } from './feelings.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Hold your arm and cry: “Apá mi ń dùn mí!” The children say: “Pẹ̀lẹ́!”' },
  { kind: 'simon', cmds: [{ w: 'ori', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'ori' }, '!'], en: 'Put your hand on your head!', part: 'head' }, { w: 'orunkun', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'orunkun' }, '!'], en: 'Put your hand on your knee!', part: 'knee' }, { w: 'fo', yo: ['Ẹ', { w: 'fo' }, '!'], en: 'Jump, everybody!' }, { w: 'ikun', yo: ['Fi', { n: 'ọwọ́' }, 'sí', { w: 'ikun' }, '!'], en: 'Put your hand on your tummy!', part: 'belly' }, { w: 'patewo', yo: ['Ẹ', { w: 'patewo' }, '!'], en: 'Clap, everybody!' }, { w: 'jokoo', yo: ['Ẹ', { w: 'jokoo' }, '!'], en: 'Sit down, everybody!' }] },
  { kind: 'friends', hidden: true, lead: '“You are the doctor now. What do you ask?” Say it slowly: “Kí ló ń ṣe ẹ́?” and let them say it after you.', title: 'What is the matter?', q: ['Kí', 'ló', 'ń', { v: 'ṣe' }, 'ẹ́', '?'], qEn: 'What is the matter?', p: ['orunkun', 'apa', 'ejika', 'orun', 'ese', 'igunpa'], line: [{ p: 0 }, 'mi', 'ń', { v: 'dùn' }, 'mí', '.'], lineEn: 'My {0} hurts.', en: { ese: 'leg' }, hear: ['Pẹ̀lẹ́', ',', { name: 1 }, '!'], hearEn: 'Sorry, {name}!', turns: 5, tell: 'One child is the doctor and asks. The other one says what hurts, and only the two of them and you see it. The class listens and touches the place.' },
  { kind: 'board', words: ['ori', 'oju', 'eti', 'imu', 'enu', 'owo', 'apa', 'ejika', 'ikun', 'orunkun', 'ese', 'ikaese', 'idodo', 'irun'] },
  { kind: 'build', title: 'The leg has a neck too! Where is it?', parts: [['ọrùn', 'neck'], ['ẹsẹ̀', 'leg']], whole: 'ọrùn ẹsẹ̀', w: 'orunese', en: 'ankle: the neck of the leg', why: 'You know the neck of the hand already: ọrùn ọwọ́!' },
  { kind: 'sort', title: 'Where is it? Touch a card, then its box', boxes: [{ w: 'ori', yo: [{ w: 'ori' }], en: 'on the head' }, { w: 'owo', yo: [{ w: 'owo' }], en: 'on the arm and the hand' }, { w: 'ese', yo: [{ w: 'ese' }], en: 'on the leg and the foot' }], cards: [{ w: 'oju', b: 0 }, { w: 'ika', b: 1 }, { w: 'orunkun', b: 2 }, { w: 'imu', b: 0 }, { w: 'igunpa', b: 1 }, { w: 'ikaese', b: 2 }, { w: 'eyin', b: 0 }, { w: 'itan', b: 2 }, { w: 'eekanna', b: 1 }] },
  { kind: 'act', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['rin', 'sare', 'fo', 'patewo', 'korin'], turns: 5 },
  { kind: 'windows', items: ['orunkun', 'sare', 'ikun', 'atelese', 'rin', 'idodo'] },
  SONG,
  { kind: 'bye', title: 'We know all of these!', words: ['ori', 'oju', 'eti', 'imu', 'enu', 'owo', 'apa', 'ikun', 'orunkun', 'ese', 'rin', 'fo'] },
];

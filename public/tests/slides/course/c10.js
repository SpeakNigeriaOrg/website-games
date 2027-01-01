// Class 10, game day: the face, the arms and the hands (also what the old game day for the face held).
import { UNDERSTAND, HELP } from './school.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Clap a rhythm. The children clap it back: “pàtẹ́wọ́!”' },
  { kind: 'body', fig: 'child', title: 'Quick! Touch it and say it', parts: ['ejika', 'apa', 'igunpa', 'owo', 'orun', 'ori'], turns: 5 },
  { kind: 'ask', asks: [{ right: 'owo', from: ['owo', 'apa', 'ejika'] }, { right: 'patewo', from: ['patewo', 'gbe', 'ko'] }, { right: 'igunpa', from: ['igunpa', 'abiya', 'ejika', 'apa'] }, { right: 'eekanna', from: ['ika', 'eekanna', 'orunowo', 'owo'] }] },
  { kind: 'caller', title: 'You are the teacher: where does the hand go?', r: ['ejika', 'igunpa', 'apa', 'ereke', 'orun', 'agbon'], line: [{ v: 'Fọwọ́' }, 'sórí', { r: 0 }, '!'], lineEn: 'Put your hand on your {r}!', turns: 5 },
  { kind: 'sort', title: 'Where is it? Touch a card, then its box', boxes: [{ w: 'ori', yo: [{ w: 'ori' }], en: 'on the head' }, { w: 'owo', yo: [{ w: 'owo' }], en: 'on the arm and the hand' }], cards: [{ w: 'oju', b: 0 }, { w: 'ika', b: 1 }, { w: 'eti', b: 0 }, { w: 'igunpa', b: 1 }, { w: 'imu', b: 0 }, { w: 'eekanna', b: 1 }, { w: 'ete', b: 0 }, { w: 'orunowo', b: 1 }] },
  { kind: 'stage', bg: 'yard', who: ['baba', 'iya', 'omo'], verbs: ['patewo', 'gbe', 'ko', 'korin'], plays: [['omo', 'ko'], ['baba', 'gbe'], ['iya', 'korin'], ['omo', 'patewo'], ['baba', 'korin'], ['iya', 'ko']] },
  { kind: 'friends', title: 'Ask a friend: what is this?', q: ['Kí', 'ni', 'èyí', '?'], qEn: 'What is this?', r: ['igunpa', 'ika', 'ejika', 'eekanna', 'ete', 'owo'], answers: [{ yo: [{ r: 0 }, 'ni', '.'], en: 'It is {r}.', cover: 1 }], en: { igunpa: 'an elbow', ika: 'a finger', ejika: 'a shoulder', eekanna: 'a nail', ete: 'a lip', owo: 'a hand' }, turns: 5 },
  { kind: 'friends', hidden: true, lead: 'Knock on the table. “Somebody is at the door again! What do we ask?”', title: 'Somebody is at the door. Who is it?', q: ['Ta', 'ni', 'èyí', '?'], qEn: 'Who is this?', p: ['baba', 'iya', 'omo', 'oluko', 'akekoo'], line: [{ p: 0 }, 'ni', '.'], lineEn: 'It is {0}.', en: { baba: 'Father', iya: 'Mother', omo: 'the child', oluko: 'the teacher', akekoo: 'the student' }, turns: 5 },
  UNDERSTAND,
  { kind: 'bubble', lead: '“Now you can help somebody else in class.”', scenes: [HELP.lost, HELP.dunno, HELP.clear, HELP.again] },
  { kind: 'bye', title: 'We know all of these!', words: ['ejika', 'apa', 'igunpa', 'abiya', 'owo', 'ika', 'eekanna', 'orunowo', 'patewo', 'gbe', 'koye', 'yemi_'] },
];

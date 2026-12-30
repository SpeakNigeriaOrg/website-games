// Class 2, game day: the children ask each other for their names; stand, sit, come, go. New: yes and no, with a parrot that is sometimes wrong; one child asks another; one child is the teacher.
import { YESNO } from './school.js';
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say hello to each child by name.' },
  { kind: 'friends', title: 'Ask a friend: what is your name?', q: ['Kí', 'ni', { n: 'orúkọ' }, 'rẹ?'], qEn: 'What is your name?', answers: [{ yo: [{ n: 'Orúkọ' }, 'mi', 'ni', { name: 1 }, '.'], en: 'My name is {name}.', act: 'wave' }], start: ['Orúkọ', 'mi'], turns: 10, tell: 'First ask one child: “Kí ni orúkọ rẹ?” Then the children ask each other: whoever has answered asks the next one.' },
  { ...YESNO, lead: '“Ṣé Adé ni orúkọ rẹ?” Ask a child, with a wrong name. “What do you say when it is wrong? And when it is right?”' },
  { kind: 'cards', words: ['beeni', 'rara'] },
  { kind: 'parrot', bg: 'school', title: 'Is the parrot right? Bẹ́ẹ̀ni or rárá?', en: { oluko: 'a teacher', akekoo: 'a student' }, calls: [{ see: 'oluko', says: 'oluko' }, { see: 'akekoo', says: 'oluko' }, { see: 'akekoo', says: 'akekoo' }, { see: 'oluko', says: 'akekoo' }] },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'jokoo', from: ['dide', 'jokoo', 'wa', 'lo'] }, { right: 'oluko', from: ['oluko', 'akekoo', 'dide', 'lo'] }, { right: 'lo', from: ['wa', 'lo', 'jokoo', 'dide'] }, { right: 'akekoo', from: ['wa', 'oluko', 'akekoo', 'jokoo'] }, { right: 'dide', from: ['jokoo', 'dide', 'lo', 'akekoo'] }, { right: 'wa', from: ['lo', 'dide', 'oluko', 'wa'] }] },
  { kind: 'mime', words: ['dide', 'jokoo', 'wa', 'lo', 'oluko', 'akekoo'], turns: 5 },
  { kind: 'caller', title: 'Who wants to be the teacher?', r: ['dide', 'jokoo', 'wa', 'lo'], line: ['Ẹ', { r: 0 }, '!'], lineEn: '{r}, everybody!', turns: 5 },
  { kind: 'bye', title: 'We know all of these!', words: ['beeni', 'rara', 'oluko', 'akekoo', 'dide', 'jokoo', 'wa', 'lo'] },
];

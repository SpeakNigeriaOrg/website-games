// The lesson: five slides, each of another kind. deck.js knows the kinds; this file only says what is on them.
//   page   a standard slide                       film   a video the teacher plays on every screen
//   turn   one student chooses, everybody sees it   ask    everybody answers, the teacher sees who chose what
//   board  everybody moves things on one board
// Words, films and sentences are those of ../pairs/ (its set "animals") and ../lectures/; no form is made up here.
import { SETS } from '../pairs/sets.js';
const { verbs, nouns, film, still, line, en, voice } = SETS.animals;
/** Every animal with every verb: { id, noun, verb, line: [[word, text], …], text, en, film, pic, voice } */
export const PAIRS = Object.fromEntries(nouns.flatMap((n) => verbs.map((v) => { const l = line(v, n); return [`${n.key}-${v.key}`, { id: `${n.key}-${v.key}`, noun: n.key, verb: v.key, line: l.map(([a, b]) => (typeof a === 'string' ? ['', a] : [verbs.includes(a) ? 'v' : 'n', b])), text: l.map(([a, b]) => b ?? a).join(' ') + '.', en: en(v, n), film: film(v, n) + '.mp4', pic: `${film(v, n)}.${still}`, voice: voice(v, n) }]; })));
export const NOUNS = nouns, VERBS = verbs;
export const SLIDES = [
  { kind: 'page', name: 'Standard slide', pair: 'dog-sleep', title: 'What is the animal doing?', points: [['n', 'Ajá', 'the animal'], ['', 'ń', 'it is happening now'], ['v', 'sùn', 'what it is doing']] },
  { kind: 'film', name: 'Animation', title: 'A donkey with stripes', film: 'lectures/video/build-zebra.mp4', pic: 'lectures/video/build-zebra.jpg' },
  { kind: 'turn', name: 'One student chooses', title: 'Choose an animal, and what it does' },
  { kind: 'ask', name: 'Everybody answers', title: 'Listen, then tap the picture', asks: [
    { right: 'cow-eat', from: ['dog-eat', 'cow-sleep', 'cow-eat', 'chicken-eat'] },
    { right: 'dog-sleep', from: ['dog-sleep', 'cow-sleep', 'dog-eat', 'chicken-sleep'] },
    { right: 'chicken-eat', from: ['chicken-sleep', 'dog-eat', 'cow-eat', 'chicken-eat'] } ] },
  { kind: 'board', name: 'All on one board', title: 'Put every sentence with its picture', cards: ['cow-sleep', 'dog-eat', 'chicken-sleep', 'cow-eat', 'dog-sleep', 'chicken-eat'], boxes: ['sleep', 'eat'] },
];

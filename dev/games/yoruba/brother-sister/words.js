// Every line of English on the wall. {name} is a form from the kit, put in when the line is painted: no Yorùbá is typed here.
// Two lines at a time. The first says what happened, the second what to do or notice.
'use strict';
const KIT = { // name on this page: id in content.json, or in examples.json for the sentence
  egbon: 'egbon_older_sibling', aburo: 'aburo_younger_sibling', bro: 'aburo_lokunrin_younger_brother'
};
const TALL = '8efa3cc3-b4b9-458c-8ca2-1195b5048613'; // "my older sibling is tall"
const REVIEW = { status: 'waiting', since: '2026-12-23' }; // no fluent reader has passed this page
const HE = { a: ['she', 'her', 'girl'], b: ['he', 'him', 'boy'], d: ['he', 'him', 'boy'] };
const LINES = {
  start: ['You are the one in yellow.', 'Touch the other three.'],
  a: { egbon: ['She came first, so: {egbon}.', 'Never mind that she is short.'], aburo: ['She came after you: {aburo}.', 'Her arms are still folded.'] },
  b: { egbon: ['A boy, and still {egbon}.', 'He was also here before you.'], aburo: ['Behind you now, so: {aburo}.', 'He is not saying anything.'] },
  d: { egbon: ['Ahead of you now, so: {egbon}.', 'At last he looks it.'], aburo: ['He came after you: {aburo}.', 'He can be as tall as he likes.'] },
  tallA: ['You have called her tall.', 'She is on her toes.'],
  tall: ['You have called him tall.', 'He stands up straighter.'],
  move: ['Move yourself along the line.', 'Watch what they become.'],
  front: ['Nobody here is your {egbon}.', 'Enjoy it.'],
  back: ["You are everybody's {aburo}.", 'All can send you for bread.'],
  ends: ['Try the front of the line.', 'Then try the back.'],
  door: ['Grandma is at the door.', 'She will want somebody soon.'],
  call: ['Grandma wants one of them.', 'Listen, then send the right one.'],
  sent: ['She did not say what it was for.', 'It will be the remote.', 'The remote has fallen again.', 'Now they can all come out.'],
  which: ['Which of them is a brother?', 'The word has not told you.'],
  bro: ['{bro}: younger brother.', 'Say it only if somebody asks.'],
  mother: ['Your mother has her own line.', 'Touch her.'],
  paper: ['At dinner: who is your {egbon}?', 'The first-born has no answer.']
};
const passed = (n, rel) => rel === 'aburo' ? [`Now you were born before ${HE[n][1]}.`, `Same ${HE[n][2]}, and ${HE[n][0]} is {aburo} now.`] : [`Now ${HE[n][0]} was born before you.`, `Same ${HE[n][2]}, and ${HE[n][0]} is {egbon} now.`];
const off = (n, i) => [`Off ${HE[n][0]} goes.`, LINES.sent[i]];
const wrong = (rel, want) => [`That is your {${rel}}.`, `She said {${want}}.`];
const ABOUT = { a: 'A short girl with her arms folded', b: 'A boy with a hand on his hip', d: 'A tall boy in a school blazer' };
const PLACE = ['first', 'second', 'third', 'last'];

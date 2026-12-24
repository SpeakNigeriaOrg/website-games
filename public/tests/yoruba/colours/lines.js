// Every line of English on the wall. {dark} and {white} are the kit's forms, put in when the line is painted: no Yorùbá is typed here.
'use strict';
const TINS = [
  { name: 'black', word: 'dark', col: T.black }, { name: 'deep green', word: 'dark', col: T.green },
  { name: 'deep blue', word: 'dark', col: mix(T.blue, T.black, .56) }, { name: 'white', word: 'white', col: T.white }
];
const LINES = {
  start: ['The stripes are only chalk.', 'Touch a tin to paint them.'],
  first: [['Black stripes: {dark}.', 'Now try another tin.'], ['Deep green stripes: {dark}.', 'Now try another tin.'], ['Deep blue stripes: {dark}.', 'Now try another tin.']],
  again: [['Black, and it is {dark}.', 'You changed the tin, not the word.'], ['Deep green, and still {dark}.', 'You changed the tin, not the word.'], ['Deep blue, and still {dark}.', 'You changed the tin, not the word.']],
  all: ['Three tins, one word: {dark}.', 'Touch the zebra. It has a sentence.'],
  white: ['White on white: {white}.', 'That was a good zebra.'],
  zebra: ['A zebra has black and white colours.', 'Listen for {dark} and {white}.'],
  zebraIn: (name) => ['A zebra has black and white colours.', `Yours is ${name}. Still {dark}.`],
  hearDark: ['{dark}: black, deep green, deep blue.', 'One word for the three tins.'], hearWhite: ['{white}: white.', 'The rest of the zebra.']
};

// The films of the series: one player (film.js), one stage, and for each film its words (made by build.mjs), its shots and its painted things.
//   films/tones/?f=come      without ?f= the first one plays
// cast: who has to be painted (paint/people.js has the child and the old man). paint: more files of paint/ this film needs. poster: the second of
// the film that is seen before it starts.
export const FILMS = {
  drink: { data: 'film.json', poster: 1.7, cast: ['kid', 'elder'], paint: [], shots: () => import('./shots.js').then((m) => m.SHOTS) }, // its title is in index.html
  come: { title: 'Come Back, Car!', about: 'A short film. A mother calls a car to her, and one small change of voice sends it away.',
    data: 'film-come.json', poster: 2.3, cast: ['mum', 'dad'], paint: ['mum', 'dad', 'car'], shots: () => import('./shots-come.js').then((m) => m.SHOTS) },
  smile: { title: 'Smile, Please!', about: 'A short film. A child wants her father to smile for a photograph, and one small change of voice makes him walk out of it.',
    data: 'film-smile.json', poster: 2, cast: ['kid', 'dad'], paint: ['dad', 'photo'], shots: () => import('./shots-smile.js').then((m) => m.SHOTS) },
  room: { title: 'Where Does the Bed Go?', about: 'A short film. A mother tells a boy where to put a mattress, and one small change of voice makes him run in circles with it.',
    data: 'film-room.json', poster: 1.4, cast: ['mum', 'boy'], paint: ['mum', 'boy', 'room'], shots: () => import('./shots-room.js').then((m) => m.SHOTS) },
};
const asked = new URLSearchParams(location.search).get('f'); export const chosen = Object.hasOwn(FILMS, asked ?? '') ? asked : 'drink';

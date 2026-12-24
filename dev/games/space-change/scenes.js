// What this place can do, as data. Pure module: the checks and Node import it too.
// A scene is one sentence with one place in it that changes. Every position of its control is one whole recording: ex = an id in content/examples.json,
// kit = a word id in content/content.json. The Yorùbá is never written here: text and sound both come from the kit. A position without a recording does not exist.
//   way    'track': one thing slides between two places;  'shelf': several things, one place to put one of them
//   en     the kit's English (its small slips mended: "new trouser")
//   nodes  what the changing word is in the learner's record, by position; reported as 'shown' only, because nothing is asked
//   says   which lesson of patterns/lessons.js already puts this change into words, and which of its sides each position is; scenes without it only show the meanings
//   tells  what stands under the sentence once everything has been heard, where no lesson says it: [{ words: [position, place, ...], en }], each pair a word of a sentence here
//   wish   it starts with nothing given; what is touched is asked for first, and comes when the sentence has been said
//   hidden shown only when ?scenes= names it: it repeats what a scene of the open page already does, with other words
//   next   a scene where something else changes in a sentence like this one
export const SCENES = [
  { id: 'eat', icon: '☀️', name: 'Not yet, or done?', short: 'Done yet?', do: 'Move the sun', way: 'track', next: 'want', says: { lesson: 'want-done', sides: [0, 1] },
    at: [{ ex: '0235b1d2-f098-484c-847d-6d5c32d4f0f2', en: 'I want to eat.', nodes: ['frame:mo_fe'] }, { ex: '7c099fec-3a22-4232-9054-7c6a996c6c69', en: 'I have eaten.', nodes: ['frame:mo_ti'] }] },
  { id: 'want', icon: '⚽', name: 'I want to…', do: 'Give her something', way: 'shelf', next: 'eat',
    at: [{ ex: '0235b1d2-f098-484c-847d-6d5c32d4f0f2', en: 'I want to eat.', nodes: ['jeun_eat'] }, { ex: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', en: 'I want to drink water.', nodes: ['mu_omi_drink_water'] }, { ex: 'f5d36db8-6d7f-4cbb-bdf0-bd59ab205940', en: 'I want to play.', nodes: ['sere_play'] }] },
  { id: 'ask', hidden: true, wish: true, icon: '🍠', name: 'What does she want?', short: 'She wants…', do: 'Give her something', way: 'shelf', next: 'eat',
    at: [{ ex: 'b92ba7e7-1f0d-45cb-823c-164f0a264d29', en: 'I want to eat yam.', nodes: ['isu_yam'] }, { ex: '100dd84d-f51a-4949-8174-788f330d2741', en: 'I want to eat food.', nodes: ['ounje_food'] }, { ex: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', en: 'I want to drink water.', nodes: ['mu_omi_drink_water'] }],
    tells: [{ words: [0, 0, 0, 1], en: 'I want' }, { words: [0, 2], en: 'eat. The yam or the food comes straight after it' }, { words: [2, 2], en: 'drink, and' , and: [{ words: [2, 3], en: 'water' }] }] },
  { id: 'bought', icon: '👟', name: 'I bought new…', do: 'Give him something', way: 'shelf', next: 'want',
    at: [{ ex: '821658f5', en: 'I bought new shoes.', nodes: ['bata_shoe'] }, { ex: '9f64e2e2', en: 'I bought a new ball.', nodes: ['boolu_ball'] }, { ex: '1df24928', en: 'I bought new trousers.', nodes: ['sokoto_pants'] }] },
  { id: 'hungry', icon: '🍛', name: 'Me, or you?', do: 'Move the full plate', way: 'track', next: 'tell', says: { lesson: 'me-you', sides: [0, 1] },
    at: [{ ex: 'b52f48dd-a8ea-49de-8e6d-312629993bbd', en: 'I am hungry.', nodes: [] }, { kit: 'ebi_n_pa_e_you_hungry', en: 'You are hungry.', nodes: ['e_you_underdot_high'] }] },
  { id: 'tell', icon: '🛋️', name: 'Who are you telling?', short: 'Telling who?', do: 'Bring someone to sit', way: 'shelf', next: 'hungry', says: { lesson: 'who-told', sides: [0, 1, 1] },
    at: [{ kit: 'jokoo_sit', en: 'Sit down!', nodes: ['jokoo_sit'] }, { ex: 'd19650a3-84b9-4b29-91c9-478f50df3bb8', en: 'Please sit down.', nodes: ['e_you'] }, { ex: 'd19650a3-84b9-4b29-91c9-478f50df3bb8', en: 'Please sit down.', nodes: ['e_you'] }] },
  { id: 'sit', icon: '🪑', name: 'Where I sat', do: 'Move the boy', way: 'track', next: 'table',
    at: [{ ex: '48d0c825-5a2c-436a-8abc-f863586d0a6c', en: 'I sat on the chair.', nodes: ['aga_chair'] }, { ex: '02c6d235', en: 'I sat on the floor.', nodes: ['ile_land'] }] },
  { id: 'table', icon: '📘', name: 'On the table', do: 'Put something on the table', way: 'shelf', next: 'home',
    at: [{ ex: '8eeb00ae-ec8b-47c0-870e-45105c728b82', en: 'My book is on the table.', nodes: [] }, { ex: '09b8d3c4', en: 'My house key is on the table.', nodes: ['kokoro_key'] }, { ex: 'c068018d-c403-4fe6-b10c-30d40943433e', en: 'The radio is on the table.', nodes: [] }] },
  { id: 'home', icon: '🏠', name: 'Who is at home?', short: 'Who’s home?', do: 'Bring someone home', way: 'shelf', next: 'table',
    at: [{ ex: '21ad628e', en: 'I am at home.', nodes: ['mo_i'] }, { ex: 'c23b8dfb', en: 'My father is at home.', nodes: ['baba_father'] }] },
  { id: 'cloth', icon: '👕', name: 'Dirty, or beautiful?', do: 'Move the cloth', way: 'track', next: 'home',
    at: [{ ex: 'dc7d1ecc-7755-4b55-b26b-c9457a0c6aee', en: 'The cloth is dirty.', nodes: ['doti_dirty'] }, { ex: '294fcdac', en: 'The clothes are beautiful.', nodes: [] }] },
];
/** An example by its id or the first part of it, when only one has it. */
export const example = (list, id) => { const f = list.filter((e) => e.id.startsWith(id)); return f.length === 1 ? f[0] : null; };
export const low = (s) => s.normalize('NFC').toLowerCase().replace(/[.,;!?]/g, '');
/** Which words of each sentence change: what is left when the words all of them open with, and all of them end with, are taken away. rows: lists of words. -> [[from, to), ...] */
export function changing(rows) {
  const k = rows.map((r) => r.map(low)), least = Math.min(...k.map((r) => r.length)); let a = 0, b = 0;
  while (a < least && k.every((r) => r[a] === k[0][a])) a++; while (b < least - a && k.every((r) => r.at(-1 - b) === k[0].at(-1 - b))) b++;
  return k.map((r) => [a, r.length - b]);
}

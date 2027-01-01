// What people ask for in the eating place, what satisfies it, and the shifts. Pure module: Node imports it too.
// No Yorùbá is written here: sentences come from content/examples.json and words from content/content.json, by id.
export const EDIBLE = ['isu', 'iyan', 'iresi', 'buredi', 'osan', 'ogede', 'ewa'];
/** What stands on the worktop. word: its kit id. plated: it needs a clean plate, and the plate comes back dirty. max: portions ready at once;
 * every: seconds until the next one; hot: seconds a new portion steams. Without max there is always more. */
export const THINGS = {
  isu: { en: 'yam', word: 'isu_yam', plated: true }, iyan: { en: 'pounded yam', word: 'iyan_pounded_yam', plated: true }, iresi: { en: 'rice', word: 'iresi_rice', plated: true, max: 2, every: 1.6, hot: 4.5 },
  buredi: { en: 'bread', word: 'buredi_bread', max: 2, every: 5 }, osan: { en: 'oranges', word: 'osan_orange', max: 2, every: 5 }, omi: { en: 'water', word: 'omi_water', max: 2, every: 1.5 },
  wara: { en: 'milk', word: 'wara_milk' }, ogede: { en: 'plantain', word: 'ogede_agbagba_plantain', max: 2, every: 5 }, ewa: { en: 'beans', word: 'ewa_beans', max: 2, every: 5 },
  sink: { en: 'the sink' }, pot: { en: 'the pot' }, cloth: { en: 'the cloth' },
};
/** ex: a recorded sentence; name: only the word is said. take: what they accept. do: not something to eat: 'plate' (clear theirs), 'pot', 'cloth'. */
export const ORDERS = {
  isu: { word: 'isu_yam', ex: 'b92ba7e7-1f0d-45cb-823c-164f0a264d29', take: ['isu'] },
  omi: { word: 'omi_water', ex: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', take: ['omi'] },
  buredi: { name: 'buredi', take: ['buredi'] }, osan: { name: 'osan', take: ['osan'] },
  iyan: { word: 'iyan_pounded_yam', ex: '6186640a-1066-46a0-b07d-f802a1ca1edc', take: ['iyan'] },
  ebi: { word: 'ebi_hunger', ex: 'b52f48dd-a8ea-49de-8e6d-312629993bbd', take: EDIBLE },
  iresi: { name: 'iresi', take: ['iresi'] }, // the recorded sentence, "I like eating rice", is not how anybody orders
  wara: { name: 'wara', take: ['wara'] },
  eaten: { word: 'jeun_eat', ex: '7c099fec-3a22-4232-9054-7c6a996c6c69', do: 'plate' },
  jeun: { word: 'jeun_eat', ex: '0235b1d2-f098-484c-847d-6d5c32d4f0f2', take: EDIBLE },
  cover: { word: 'ikoko_pot', ex: 'af7b623a-9952-4f04-817b-038c24f0101b', do: 'pot' },
  bring: { word: 'omi_water', ex: 'c5bd4df9-a1cc-4c74-b301-ae2e94e57137', take: ['omi'] },
  ogede: { name: 'ogede', take: ['ogede'] }, ewa: { name: 'ewa', take: ['ewa'] },
  cloth: { word: 'aso_cloth', ex: 'dc7d1ecc-7755-4b55-b26b-c9457a0c6aee', do: 'cloth' },
  ounje: { word: 'ounje_food', ex: '100dd84d-f51a-4949-8174-788f330d2741', take: EDIBLE },
  now: { word: 'jeun_eat', ex: 'b8b44dcc-6b08-4add-9d47-b00b642fb088', take: EDIBLE, rush: .75 },
};
/** Said when a plate is put down steaming: the food is hot, wait a little for it to cool. Nobody has to answer it. */
export const HOT = 'a4bcd53e-247e-48e2-88c5-8824ca105f24';
export const CHORES = ['cover', 'cloth'];

/** Six short shifts bring in the words and the ways of the place, one thing at a time: two foods, two more, then a second person at the counter, then patience that runs out, then
 * plates to wash, then three at once. It used to be three, and a beginner met four foods and two customers in the first minute and a quarter. Then the long lunch, which presses harder until three people have walked out.
 * A short shift is so many people, not so many seconds: slow hands get the same lunch as quick ones, and its stars are for listening.
 * places: at the counter, at the start and at the most (rules.js opens another when the player is on top of it, and shuts one after a walk-out).
 * calm: nobody runs out of patience. sit: they eat here, and the plate comes back. more: how often somebody asks to eat again instead of being done.
 * chore: how often somebody first wants a thing done. shaky: how many orders not yet caught by ear may be about before another new one comes. apart: and at least so many people between two new ones. easy: how much longer than they need people wait.
 * on: what may be asked. Whatever has never been heard is brought in one at a time, in this order, with its picture. stars: coins for one, two, three. */
const FIRST = ['isu', 'omi', 'buredi', 'osan'], MORE = ['ebi', 'iyan', 'iresi'], ALL = [...FIRST, ...MORE, 'jeun', 'wara', 'cover', 'ogede', 'bring', 'ewa', 'cloth', 'ounje', 'now'];
export const SHIFTS = [
  { people: 8, places: [1, 1], calm: true, shaky: 1, apart: 3, on: ['isu', 'omi'], stars: [60, 100, 140] },
  { people: 10, places: [1, 1], calm: true, shaky: 1, apart: 3, on: FIRST, stars: [80, 130, 190] },
  { people: 12, places: [1, 2], calm: true, shaky: 1, apart: 3, on: [...FIRST, 'ebi', 'iyan'], stars: [90, 160, 230] },
  { people: 12, places: [1, 2], easy: 2, shaky: 1, apart: 3, on: [...FIRST, ...MORE], stars: [100, 180, 260] },
  { people: 14, places: [1, 2], easy: 1.7, shaky: 1, sit: 2.4, on: [...FIRST, ...MORE], stars: [130, 220, 340] },
  { people: 18, places: [1, 3], easy: 1.7, shaky: 2, sit: 2.4, on: [...FIRST, ...MORE], stars: [200, 340, 520] },
  { lives: 3, places: [1, 3], shaky: 1, apart: 5, sit: 2, more: .4, chore: .14, on: ALL, stars: [] },
  { lives: 3, places: [2, 3], shaky: 9, night: true, sit: 1.8, more: .4, chore: .16, on: ALL, stars: [] },
];
/** The long lunch; then the night shift, where no lid ever lifts. It opens once so many orders have been learned by ear. */
export const LONG = 7, NIGHT = 8, GOLDS = 10;
export const shiftOf = (n) => { const i = Math.min(n, NIGHT), s = SHIFTS[i - 1]; return { ...s, n: i, chores: s.lives ? CHORES : [] }; };
/** What comes to the place as the coins of every shift together add up. Nothing is spent. animal: who starts coming to lunch. */
export const COMES = [{ id: 'plants', at: 300, what: 'plants on the counter' }, { id: 'lights', at: 1200, what: 'a string of lights' }, { id: 'goat', at: 2500, animal: 1, what: 'a goat who wants lunch' }, { id: 'cloth', at: 5000, what: 'a new tablecloth' }, { id: 'hen', at: 8000, animal: 1, what: 'a hungry hen' }, { id: 'dog', at: 12000, animal: 1, what: 'a hungry dog' }, { id: 'cow', at: 18000, animal: 1, what: 'a very hungry cow' }];
/** What stands on the worktop in a shift. */
export function worktop(s) { const eats = new Set(s.on.flatMap((o) => (ORDERS[o].take?.length === 1 ? ORDERS[o].take : []))); return Object.keys(THINGS).filter((k) => eats.has(k) || (k === 'sink' && s.sit) || (k === 'pot' && s.chores.includes('cover')) || (k === 'cloth' && s.chores.includes('cloth'))); }

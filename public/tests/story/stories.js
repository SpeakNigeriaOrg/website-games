// The stories that can be told here: story/ is the first, story/?s=dog the second. A new one is an entry here, its lines in build.mjs, and a file of
// scenes; what those scenes paint that is not in paint/ yet goes in a file named under `paint` (its cels in globalThis.storyCels).
//   notes: what a grown-up reading the English should know, by line (first 8 of the id), English only
//   least: the least a picture needs in the film, ms, by line: some acts are longer than their line
//   names: what a screen reader calls the things of a turn          cast: whose drawings to paint
export const STORIES = {
  getup: { title: 'Get Up, the Ground Is Dirty', about: 'A picture story: a child falls in the road, and goes home', data: 'story.json', key: 'yo-story-v1', cast: ['kid', 'elder', 'mum'], paint: [], scenes: () => import('./scenes.js'),
    notes: { '16aa1e2b': 'The Yorùbá does not say he or she.' }, least: [2500, 2900, 3300, 3300, 3100, 3900, 3000, 4500, 3000, 4200, 3100, 6000, 2300, 2400, 3900],
    names: { cloth: 'the folded clothes', shoes: 'the shoes', ball: 'the ball', food: 'the bowl', water: 'the cup', pillow: 'the pillow' } },
  dog: { title: 'The Little Dog', about: 'A picture story: a little dog barks every night, but not when Father comes home', data: 'dog.json', key: 'yo-story-dog-v1', cast: ['kid', 'dad'], paint: ['paint/dad.js', 'paint/dogplaces.js'], scenes: () => import('./scenes_dog.js'),
    notes: {}, least: [2600, 3400, 3300, 3700, 4300, 3000, 3300, 5000, 3500, 3500, 3600, 3000, 4000],
    names: { door: 'the door', window: 'the window', cupboard: 'the cupboard', under: 'under the bed', on: 'on the bed', table: 'under the table' } },
};

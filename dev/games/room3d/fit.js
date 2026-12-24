// What the room can carry: the things standing in it that the kit has a word for. Pure module: Node imports it too.
// The last three stand here because their names share a recorded part with something already in the room (content/parts.json).
export const THINGS = ['aga_chair', 'tabili_table', 'ero_amohunmaworan_television', 'aworan_picture', 'ferese_window', 'ilekun_door', 'bata_shoe', 'boolu_ball', 'ikoko_pot', 'aso_cloth', 'omi_water', 'ounje_food',
  'ero_asoromagbesi_radio', 'ijapa_inu_omi_aquatic_turtle', 'ero_machine'];
/** Never asked for: the television and the radio are machines too, so "machine" has three right answers. */
export const UNASKED = ['ero_machine'];
/** Whole recorded sentences (ids in content/examples.json) about one thing in the room. does: what happens to it when the sentence is said.
 * ask: 'request' (something Father would ask for; these come first), 'statement' (the fallback), or none: only heard when the thing is touched
 * twice, because it names a second thing in the room or could be about more than one. The words are never written here: text and sound both come from examples.json. */
export const SENTENCES = [
  { ex: '29a6a649-d9a9-4add-832b-d7ba49845e4c', thing: 'ferese_window', does: 'open', ask: 'request' }, // please, open the window
  { ex: '514156b0-fbbc-456e-b2f0-d841c32665c3', thing: 'ilekun_door', does: 'open', ask: 'request' }, // please, open the door
  { ex: 'af7b623a-9952-4f04-817b-038c24f0101b', thing: 'ikoko_pot', does: 'cover', ask: 'request' }, // please, cover the pot
  { ex: '52170e02-cc16-49cb-84d4-042bab76b331', thing: 'bata_shoe', does: 'bring', ask: 'request' }, // bring your shoes
  { ex: 'c5bd4df9-a1cc-4c74-b301-ae2e94e57137', thing: 'omi_water', does: 'bring', ask: 'request' }, // bring water for me
  { ex: 'a4bcd53e-247e-48e2-88c5-8824ca105f24', thing: 'ounje_food', does: 'cool', ask: 'request' }, // the food is hot; please wait for it to cool
  { ex: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', thing: 'omi_water', does: 'bring', ask: 'statement' }, // I want to drink water
  { ex: '100dd84d-f51a-4949-8174-788f330d2741', thing: 'ounje_food', does: 'bring', ask: 'statement' }, // I want to eat food
  { ex: 'dc7d1ecc-7755-4b55-b26b-c9457a0c6aee', thing: 'aso_cloth', does: 'clean', ask: 'statement' }, // the cloth is dirty
  { ex: '50ac55e8-8219-4ed8-a650-9ca96a887053', thing: 'boolu_ball', does: 'roll', ask: 'statement' }, // they kicked the ball
  { ex: 'bcfe573d-20cc-4949-9f38-b0686a6c04f5', thing: 'ero_amohunmaworan_television', does: 'on', ask: 'statement' }, // the television is in the sitting room
  { ex: '937e98c9-4884-4807-a520-e0908cc86245', thing: 'ero_amohunmaworan_television', does: 'on', ask: 'statement' }, // we bought a new television
  { ex: 'cb94dd0b-f219-443c-b250-2ea28652c642', thing: 'aworan_picture', does: 'show', ask: 'statement' }, // this picture reminds me of my childhood
  { ex: '48d0c825-5a2c-436a-8abc-f863586d0a6c', thing: 'aga_chair', does: 'sit', ask: 'statement' }, // I sat on the chair
  { ex: '8eeb00ae-ec8b-47c0-870e-45105c728b82', thing: 'tabili_table', does: 'book', ask: 'statement' }, // my book is on the table
  { ex: '8bf8b9b1-5a7b-4748-8753-d8401d60a761', thing: 'ijapa_inu_omi_aquatic_turtle', does: 'swim', ask: 'statement' }, // a water turtle can swim well
  { ex: 'c068018d-c403-4fe6-b10c-30d40943433e', thing: 'ero_asoromagbesi_radio' }, // the radio is on the table
  { ex: 'f4ff4e00-51e2-48b7-b331-9f67d4c3542c', thing: 'ero_machine', does: 'work' }, // this machine works well
];
const ASKED = THINGS.filter((id) => !UNASKED.includes(id));
export const fit = {
  game: 'room3d', job: 'practice', voices: 'any', minFocus: 1, maxFocus: 6, roundSize: 6,
  curated: ASKED, canUse: (w) => !!w?.audio && ASKED.includes(w.id),
};
export const why = () => 'this thing does not stand in the room';
export const ladder = [
  { rung: 1, en: 'What is in the room?', words: THINGS, teaches: [] },
  { rung: 2, en: 'Do what you hear', words: ASKED, teaches: [] },
];

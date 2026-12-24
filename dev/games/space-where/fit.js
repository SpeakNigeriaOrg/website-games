// What this bedroom can carry. Pure module: Node imports it too. No Yorùbá is written here: every name comes from content.json (or, for a word the kit has no
// row for, from a word of a recorded sentence), every sentence from examples.json.
/** Things a finger can touch. from: [sentence, token] where the written name is taken when the kit has no row for the word; those have no recording of their own. */
export const NAMED = ['ibusun_bed', 'tabili_table', 'aga_chair', 'ferese_window', 'ilekun_door', 'aworan_picture', 'irori_pillow', 'bata_shoe', 'awo_plate', 'ife_cup', 'aso_cloth', 'ero_asoromagbesi_radio', 'kokoro_key', 'ikole_dustpan', 'ketekete_donkey', 'okere_squirrel', 'agba_adult'];
export const UNNAMED = { broom: ['ef58a011-b71f-4988-9c4a-4eebc5b61b03', 4], tree: ['69a3d85e-0122-4033-9ec7-3ebd1921b863', 4] };
export const THINGS = [...NAMED, ...Object.keys(UNNAMED)];
/** Recorded sentences whose English gloss says where a thing is. of: what the place is reckoned from. at: which of its places (room.js SLOTS). mark: the tokens to light, those the
 * gloss's place word answers to. rel: the gloss's own place word. Only these are ever asked. "The plate is on the table" is left out: the kit suspects that take holds more than one attempt. */
export const PLACED = [
  { ex: 'b07dd0d0-6855-42b7-b6ae-0dd1d9db4a2d', thing: 'irori_pillow', of: 'ibusun_bed', at: 'bed_on', rel: 'on', mark: [3, 4] }, // Father placed the pillow on the bed
  { ex: '95c7c037-fa38-4925-b9fb-16bdb71efc70', thing: 'bata_shoe', of: 'ibusun_bed', at: 'bed_under', rel: 'under', mark: [3, 4] }, // My shoes are under the bed
  { ex: '3b19f118-1886-43c9-a714-96c752b2f43c', thing: 'aso_cloth', of: 'tabili_table', at: 'table_on', rel: 'on', mark: [3] }, // look, the cloth is on the table
  { ex: 'c068018d-c403-4fe6-b10c-30d40943433e', thing: 'ero_asoromagbesi_radio', of: 'tabili_table', at: 'table_on', rel: 'on', mark: [2] }, // The radio is on the table
  { ex: '09b8d3c4-d518-444e-ac10-acb8cce5bec3', thing: 'kokoro_key', of: 'tabili_table', at: 'table_on', rel: 'on', mark: [4] }, // My house key is on the table
  { ex: '51f55bc5-2e04-4bb2-b34b-c442f77c68b3', thing: 'ife_cup', of: 'awo_plate', at: 'plate_beside', rel: 'beside', mark: [3] }, // The cup is beside the plate
  { ex: '69a3d85e-0122-4033-9ec7-3ebd1921b863', thing: 'ketekete_donkey', of: 'tree', at: 'tree_beside', rel: 'beside', mark: [3] }, // The donkey is standing beside a tree
  { ex: '1537d26e-80ed-4348-b26c-97293ffc417b', thing: 'okere_squirrel', of: 'tree', at: 'tree_on', rel: 'on', mark: [4] }, // I saw a squirrel on a tree
  { ex: '4474a7c2-6588-4000-841e-3446f90bc398', thing: 'agba_adult', of: 'tree', at: 'tree_under', rel: 'under', mark: [3, 4] }, // The elderly person sat under the tree
  { ex: '0697afee-d470-41a7-9a39-4f8c0294d57a', thing: 'broom', of: 'ilekun_door', at: 'door_behind', rel: 'behind', mark: [3] }, // The broom is behind the door
];
/** Heard when a thing is touched twice, never asked. */
export const TOLD = [
  { ex: 'ef58a011-b71f-4988-9c4a-4eebc5b61b03', thing: 'ikole_dustpan', mark: [3] }, // The packer is beside the broom
  { ex: '0199dff5-272d-4bad-a63f-ac5d01b06d59', thing: 'aga_chair', mark: [4] }, // The child sat still on the chair
  { ex: '29a6a649-d9a9-4add-832b-d7ba49845e4c', thing: 'ferese_window', mark: [] }, // Please, open the window
  { ex: 'cb94dd0b-f219-443c-b250-2ea28652c642', thing: 'aworan_picture', mark: [] }, // This picture reminds me of my childhood
];
/** The places that can be mixed up with each asked one: same furniture, another place. */
export const GROUPS = { ibusun_bed: ['bed_on', 'bed_under', 'bed_beside'], tabili_table: ['table_on', 'table_under', 'table_beside'], awo_plate: ['plate_on', 'plate_beside', 'table_under'], tree: ['tree_on', 'tree_under', 'tree_beside'], ilekun_door: ['door_behind', 'door_front', 'door_beside'] };
const ASKED = PLACED.map((p) => p.thing).filter((id) => NAMED.includes(id));
export const fit = { game: 'space-where', job: 'practice', voices: 'any', minFocus: 1, maxFocus: 6, roundSize: 6, curated: ASKED, canUse: (w) => !!w?.audio && ASKED.includes(w.id) };
export const why = () => 'no recorded sentence says where this thing is in the bedroom';
export const ladder = [{ rung: 1, en: 'What is in the bedroom?', words: NAMED, teaches: [] }, { rung: 2, en: 'Put it where you hear', words: ASKED, teaches: [] }];

// What the kitchen can carry. Pure module: Node imports it too. No Yorùbá is written here: names come from content.json, sentences from examples.json, by id.
/** key -> kit word, or null: the lid and the fridge have no word in the kit yet. */
export const THINGS = {
  ife: 'ife_cup', awo: 'awo_plate', abo: 'abo_plate', iresi: 'iresi_rice', iyan: 'iyan_pounded_yam', isu: 'isu_yam', ikoko: 'ikoko_pot', lid: null, aso: 'aso_cloth', tap: 'omi_water', puddle: 'omi_water',
  wara: 'wara_milk', osan: 'osan_orange', buredi: 'buredi_bread', ogede: 'ogede_agbagba_plantain', ose: 'ose_soap', ilekun: 'ilekun_door', tabili: 'tabili_table', fridge: null,
};
export const DISHES = ['iresi', 'iyan', 'isu'];
/** Anything he can eat when he only says he is hungry or wants to eat: the cooked dishes first, then the bread, the plantain and the orange. Milk is a drink. */
export const EDIBLE = [...DISHES, 'buredi', 'ogede', 'osan'];
/** What can be done here, in two steps: pick this up, then touch that place. The value is what then happens (kitchen.js, DO). Nothing in the picture says which one Father means. */
const food = { dad: 'eat', tabili: 'serve', abo: 'share' };
export const CAN = { ife: { tap: 'water', awo: 'beside', dad: 'offer' }, awo: { tap: 'washPlate', dad: 'offer' }, lid: { ikoko: 'cover' }, aso: { puddle: 'wipe', tap: 'washCloth' },
  iresi: food, iyan: food, isu: food, wara: { dad: 'give' }, osan: { dad: 'give' }, buredi: { dad: 'give' }, ogede: { dad: 'give' } };
export const PAIRS = Object.entries(CAN).flatMap(([a, o]) => Object.keys(o).map((b) => [a, b]));
/** What Father says and what makes it right. take: any of these; to: any of these; cool: only once the steam has gone. kind groups sentences with the same answer (one of a kind in a round). */
export const TASKS = [
  { ex: 'c5bd4df9-a1cc-4c74-b301-ae2e94e57137', kind: 'water', take: ['ife'], to: ['tap'], words: ['omi_water'] }, // bring water for me
  { ex: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', kind: 'water', take: ['ife'], to: ['tap'], words: ['omi_water'] }, // I want to drink water
  { ex: '51f55bc5-2e04-4bb2-b34b-c442f77c68b3', kind: 'beside', take: ['ife'], to: ['awo'], words: ['ife_cup', 'awo_plate'] }, // the cup is beside the plate
  { ex: 'c83b662e-6ae3-4b9c-b3cf-3b55a2b5fe1f', kind: 'wipe', take: ['aso'], to: ['puddle'], words: ['omi_water'] }, // wipe up the water
  { ex: 'dc7d1ecc-7755-4b55-b26b-c9457a0c6aee', kind: 'wash', take: ['aso'], to: ['tap'], words: ['aso_cloth'] }, // the cloth is dirty
  { ex: 'a4bcd53e-247e-48e2-88c5-8824ca105f24', kind: 'hot', take: DISHES, to: ['dad', 'tabili'], cool: true, words: ['ounje_food'] }, // the food is hot; please wait a little for it to cool
  { ex: 'b52f48dd-a8ea-49de-8e6d-312629993bbd', kind: 'eat', take: EDIBLE, to: ['dad'], words: ['ebi_hunger'] }, // I am hungry
  { ex: '0235b1d2-f098-484c-847d-6d5c32d4f0f2', kind: 'eat', take: EDIBLE, to: ['dad'], words: ['jeun_eat'] }, // I want to eat
  { ex: '100dd84d-f51a-4949-8174-788f330d2741', kind: 'eat', take: EDIBLE, to: ['dad'], words: ['ounje_food'] }, // I want to eat food
  { ex: '7c099fec-3a22-4232-9054-7c6a996c6c69', kind: 'eaten', take: ['awo'], to: ['tap'], words: ['jeun_eat'] }, // I have eaten: so the plate goes to the sink
  { ex: 'af7b623a-9952-4f04-817b-038c24f0101b', kind: 'cover', take: ['lid'], to: ['ikoko'], words: ['ikoko_pot'] }, // please, cover the pot
  { ex: 'ef745362-4c0c-4acb-ab8a-411b648d76e1', kind: 'share', take: DISHES, to: ['abo'], words: ['ounje_food', 'abo_plate'] }, // the children shared the food into two bowls
  { ex: '6186640a-1066-46a0-b07d-f802a1ca1edc', kind: 'iyan', take: ['iyan'], to: ['dad'], words: ['iyan_pounded_yam'] }, // I want to eat pounded yam and egusi soup
  { ex: 'b92ba7e7-1f0d-45cb-823c-164f0a264d29', kind: 'isu', take: ['isu'], to: ['dad'], words: ['isu_yam'] }, // I want to eat yam
  { ex: 'daf15c01-d233-4414-bd36-27eed7664c6b', kind: 'iresi', take: ['iresi'], to: ['dad'], words: ['iresi_rice'] }, // I like eating rice
  // only a name: "bring me that". The first two are inside the fridge
  { name: 'wara', kind: 'wara', take: ['wara'], to: ['dad'], words: ['wara_milk'] }, { name: 'osan', kind: 'osan', take: ['osan'], to: ['dad'], words: ['osan_orange'] },
  { name: 'buredi', kind: 'buredi', take: ['buredi'], to: ['dad'], words: ['buredi_bread'] }, { name: 'ogede', kind: 'ogede', take: ['ogede'], to: ['dad'], words: ['ogede_agbagba_plantain'] },
];
/** The same thing or the same food, two different things to do: a round has two of these pairs, so knowing the noun is not enough. */
export const CONTRASTS = [['water', 'beside'], ['wipe', 'wash'], ['hot', 'eat'], ['eat', 'eaten'], ['share', 'hot']];
export const HIDDEN = ['wara', 'osan'], EXTRA = ['cover', 'iyan', 'isu', 'iresi', 'buredi', 'ogede', 'share'];
/** Second touch when nobody is asking: a sentence about the thing, and what then happens ([what is taken, where to], or a name in kitchen.js SHOW). */
export const ABOUT = {
  ife: [['51f55bc5-2e04-4bb2-b34b-c442f77c68b3', ['ife', 'awo']], ['c5bd4df9-a1cc-4c74-b301-ae2e94e57137', ['ife', 'tap']]],
  awo: [['7c099fec-3a22-4232-9054-7c6a996c6c69', ['awo', 'tap']], ['51f55bc5-2e04-4bb2-b34b-c442f77c68b3', ['ife', 'awo']]],
  abo: [['ef745362-4c0c-4acb-ab8a-411b648d76e1', ['iresi', 'abo']]],
  iresi: [['daf15c01-d233-4414-bd36-27eed7664c6b', ['iresi', 'dad']], ['d81ce32f-a1e3-46e4-88d2-bb92a68f1279', 'boil'], ['a4bcd53e-247e-48e2-88c5-8824ca105f24', 'cool'], ['ea00e935-0506-4dd7-b5ce-f84ae042c934', 'hop']],
  iyan: [['6186640a-1066-46a0-b07d-f802a1ca1edc', ['iyan', 'dad']]], isu: [['b92ba7e7-1f0d-45cb-823c-164f0a264d29', ['isu', 'dad']]],
  ikoko: [['af7b623a-9952-4f04-817b-038c24f0101b', ['lid', 'ikoko']]], lid: [['af7b623a-9952-4f04-817b-038c24f0101b', ['lid', 'ikoko']]],
  aso: [['dc7d1ecc-7755-4b55-b26b-c9457a0c6aee', ['aso', 'tap']]],
  tap: [['a2921261-9a83-4eee-9e8e-8de75b6b558d', ['ife', 'tap']], ['c5bd4df9-a1cc-4c74-b301-ae2e94e57137', ['ife', 'tap']]],
  puddle: [['c83b662e-6ae3-4b9c-b3cf-3b55a2b5fe1f', ['aso', 'puddle']], ['85967268-fb18-49ee-bb04-5de1f26e005b', 'splash']],
  ogede: [['1da626ce-5152-46ee-ad59-b9e4fc62539d', 'hop']],
  ilekun: [['514156b0-fbbc-456e-b2f0-d841c32665c3', 'door'], ['0697afee-d470-41a7-9a39-4f8c0294d57a', 'door'], ['560582cc-dc5d-4d43-a263-6d32b300c1ce', 'shut']],
};
const WORDS = [...new Set(TASKS.flatMap((t) => t.words))];
export const fit = { game: 'space-kitchen', job: 'practice', voices: 'any', minFocus: 1, maxFocus: 5, roundSize: 6, curated: WORDS, canUse: (w) => WORDS.includes(w?.id) };
export const why = () => 'nothing Father says in the kitchen is about this word';

// What is on the street: everything whose word the kit has a usable recording of. Pure module: Node imports it too.
// Things and animals are touched for their name; people are touched for what they are doing (the kit's recording of "child" is ruled out, and it is the
// doing that tells one from another). Two dogs share one word: only a sentence can tell them apart.
// bare: may be asked for by its word alone. Not where that word would fit something else on the street too: a pick-up is a car, a hen walks, there are two dogs.
export const THINGS = [
  { key: 'bike', word: 'keke_bicycle', bare: true },
  { key: 'okada', word: 'alupupu_motorcycle', bare: true },
  { key: 'car', word: 'moto_automobile', bare: false },
  { key: 'fire', word: 'oko_panapana_firetruck', bare: true },
  { key: 'pickup', word: 'keru_carry_load', bare: false },
  { key: 'bird', word: 'eye_bird', bare: true },
  { key: 'hen', word: 'adiye_chicken', bare: true },
  { key: 'runner', word: 'sare_run', bare: true },
  { key: 'player', word: 'sere_play', bare: true },
  { key: 'farmer', word: 'rin_to_walk', bare: false },
  { key: 'caller', word: 'soro_talk', bare: true },
  { key: 'sitter', word: 'jokoo_sit', bare: true },
  { key: 'dozer', word: 'aja_dog', bare: false },
  { key: 'barker', word: 'aja_dog', bare: false },
  { key: 'food', word: 'ounje_food', bare: false },
  { key: 'cloth', word: 'aso_cloth', bare: false },
  { key: 'shoes', word: 'bata_shoe', bare: false },
  { key: 'house', word: 'ile_home', bare: false },
];
/** Whole recorded sentences (ids in content/examples.json), one or more to a thing; text and sound both come from there. proves: the word whose exact
 * spelling stands in the sentence and picks the thing out; without it, a right answer is not counted as knowing any word. */
export const SENTENCES = [
  { ex: '87b32524-0cc1-4b10-9155-bcb29c5e9112', thing: 'bike', proves: 'keke_bicycle' }, // I have a new bicycle.
  { ex: '9a166022-b78e-47c6-a7fe-0b00a9ecd923', thing: 'okada', proves: 'alupupu_motorcycle' }, // My father bought a new motorcycle last week.
  { ex: '7c8ffafe-44b9-4f17-aaf1-f7021907ddc7', thing: 'car' }, // My father has a new car.
  { ex: 'fd3c0c84-652c-4661-b040-f513aa6b50f6', thing: 'car' }, // That car is mine.
  { ex: '89b73c05-0d99-4578-be07-dd143a952f51', thing: 'fire', proves: 'oko_panapana_firetruck' }, // The firetruck  arrived quickly to put out the fire.
  { ex: '87762c96-907e-46fa-9536-3b59e75a4419', thing: 'pickup', proves: 'keru_carry_load' }, // The driver is transporting goods to the market.
  { ex: '63697bc8-d3fb-4b69-90df-407f52ebbf31', thing: 'bird', proves: 'eye_bird' }, // The bird flew to the top of the tree.
  { ex: '54b5586c-a213-4d77-a21a-d0de40e1d73d', thing: 'runner' }, // The child is fast at running.
  { ex: '32259ff9-ba6e-428f-9aec-9149f0214dd5', thing: 'player', proves: 'sere_play' }, // The child is playing.
  { ex: '253c485a-a63e-4a7e-b702-3138c04b4be3', thing: 'player', proves: 'sere_play' }, // The child is playing
  { ex: '3ae3aaca-ef07-484d-883c-3296f6ac5d63', thing: 'dozer', proves: 'sun_to_sleep' }, // The dog is sleeping
  { ex: 'a8d2c7a3-b09f-4962-915f-090c0186e49e', thing: 'barker', proves: 'gbo_to_bark' }, // The dog is always barking at night.
  { ex: '7cc1c3b4-9f1f-42b2-b861-957145182ea8', thing: 'farmer' }, // The farmer went to his farm in the morning.
  { ex: 'cc0a18a6-a200-48bb-b264-6efe70dc165a', thing: 'caller', proves: 'soro_talk' }, // Father is talking on the phone.
  { ex: '4474a7c2-6588-4000-841e-3446f90bc398', thing: 'sitter', proves: 'jokoo_sit' }, // The elderly person sat under the tree.
  { ex: '100dd84d-f51a-4949-8174-788f330d2741', thing: 'food', proves: 'ounje_food' }, // I want to eat food.
  { ex: '01834fb5-1457-48b4-900b-086864c25a60', thing: 'cloth', proves: 'aso_cloth' }, // We bought new clothes.
  { ex: '821658f5-0313-4811-b2c7-20dd5dae2fcb', thing: 'shoes', proves: 'bata_shoe' }, // I bought new shoes.
  { ex: 'f7b3af1c-70c8-43b9-9929-d5b714c7c0f3', thing: 'house', proves: 'ile_home' }, // That house is very big.
];
const WORDS = [...new Set(THINGS.map((t) => t.word))], ASKED = [...new Set([...THINGS.filter((t) => t.bare).map((t) => t.word), ...SENTENCES.map((s) => s.proves).filter(Boolean)])];
export const fit = { game: 'space-street', job: 'practice', voices: 'any', minFocus: 1, maxFocus: 5, roundSize: 5, curated: ASKED, canUse: (w) => !!w?.audio && ASKED.includes(w.id) };
export const why = () => 'this is not on the street';
export const ladder = [{ rung: 1, en: 'What goes by?', words: WORDS, teaches: [] }, { rung: 2, en: 'Look!', words: ASKED, teaches: [] }];

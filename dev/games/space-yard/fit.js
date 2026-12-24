// What stands in The Yard, by kit id. Pure module: Node imports it too. No Yorùbá is written here: names and parts come from the kit, sentences from examples.json.
// It is played by the classroom's page (../space-class/app.js), which says what THINGS, SENTENCES, TEACHER, EN, ROWS and SHOW are for.
// Why these: they are three families at work in one place. pa "kill" is in the hungry boy, the girl with the broom, the man fishing and the man with his catch;
// jẹ "eat" is in the eating, and the eating is in the food; iná "fire" is in the fire, the cooking and the kitchen; ẹja "fish" goes from the river to the food.
export const THINGS = ['ebi_n_pa_e_you_hungry', 'pa_kill', 'peja_to_fish', 'apeja_fisherman', 'eja_fish', 'ina_fire', 'dana_cook', 'ile_idana_kitchen', 'ile_home', 'mu_omi_drink_water', 'omi_water', 'ounje_food', 'jije_eating'];
/** The one who speaks. */
export const TEACHER = 'okunrin_man';
export const SENTENCES = [
  { ex: 'b52f48dd-a8ea-49de-8e6d-312629993bbd', thing: 'ebi_n_pa_e_you_hungry', en: 'I am hungry.' },
  { ex: 'a72f1951-e984-4cc4-acf2-f1ffdd3796f2', thing: 'pa_kill', en: 'I have killed the rat.' },
  { ex: 'b30695a5-53c2-4933-8895-98d6ffc2deec', thing: 'apeja_fisherman', en: 'The children are watching the fishermen.' },
  { ex: 'd81ce32f-a1e3-46e4-88d2-bb92a68f1279', thing: 'dana_cook', en: 'My mother is cooking rice for us.' },
  { ex: 'a57f0451-1bc7-40bf-b2fc-0427a266a7ff', thing: 'ile_idana_kitchen', en: 'Mummy is in the kitchen.' },
  { ex: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', thing: 'mu_omi_drink_water', en: 'I want to drink water.' },
  { ex: '100dd84d-f51a-4949-8174-788f330d2741', thing: 'ounje_food', en: 'I want to eat food.' },
  { ex: 'b92ba7e7-1f0d-45cb-823c-164f0a264d29', thing: 'jije_eating', en: 'I want to eat yam.' },
];
export const EN = {
  ebi_n_pa_e_you_hungry: 'you are hungry: hunger is killing you', pa_kill: 'kill', peja_to_fish: 'go fishing', apeja_fisherman: 'fisherman', eja_fish: 'fish', ina_fire: 'fire', dana_cook: 'cook', ile_idana_kitchen: 'kitchen',
  ile_home: 'house', mu_omi_drink_water: 'drink water', omi_water: 'water', ounje_food: 'food', okunrin_man: 'man', idana_cooking: 'the cooking', ebi_hunger: 'hunger', n_is: 'is, now', e_you_underdot_high: 'you', da_create: 'make',
  mu_to_drink: 'drink', ohun_thing: 'thing', jije_eating: 'eating', je_eat: 'eat', 'a-_agent_prefix': 'the one who',
};
/** The fisherman is not in the dictionary yet. His name is read from the sentence that has it, and his parts are the owner's: a- before "go fishing". */
export const ROWS = (parts, examples, words) => {
  const said = examples.find((e) => e.id === 'b30695a5-53c2-4933-8895-98d6ffc2deec').tokens.at(-1).text.replace(/[.,!?]/g, ''), a = 'a-_agent_prefix', of = (id) => words.find((w) => w.id === id)?.display ?? parts.parts[id]?.display;
  return [{ id: 'apeja_fisherman', display: said, role: 'word', breakdown: 'teach', components: [{ id: a, display: of(a) }, { id: 'peja_to_fish', display: of('peja_to_fish') }], parts: [{ id: a }, { id: 'peja_to_fish' }] }];
};
/** He waits with his question until these have been followed from one thing to another. */
export const SHOW = ['pa_kill', 'ina_fire'];
export const fit = { game: 'space-yard', job: 'practice', voices: 'any', minFocus: 1, maxFocus: 4, roundSize: 3, curated: THINGS, canUse: (w) => !!w?.audio && THINGS.includes(w.id) };
export const why = () => 'this thing does not stand in the yard';

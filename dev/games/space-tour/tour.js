// What she shows, in order, as data. No Yorùbá is written here: {thing.display} and every sentence come from the kit by id. Pure module (Node imports it).
//   thing  what she goes to, and what the visitor may touch when invited. word: the kit word named there (its own recording, if usable)
//   ex     the whole recorded sentence (content/examples.json). act: what happens as it is said (room.js)
//   say    the one line of English. {m} the kit's English of the sentence; {t:n} word n of the sentence as written; {w:id} a kit word; {f:id} a form of the dictionary
//          that is not a kit word (content/parts.json). kind: which sort of line it is, and because: what in the kit says so (the check reads it)
//   parts  kit words whose letters light in the name. to: another thing in the room with the same part; she points across and it lights there too
//   then   what is heard after the line: kit words ({ w }) or whole sentences ({ ex, act })
//   nodes  curriculum nodes met here, recorded as shown
export const THINGS = {
  aga: 'aga_chair', tabili: 'tabili_table', key: 'kokoro_key', picture: 'aworan_picture', tv: 'ero_amohunmaworan_television', radio: 'ero_asoromagbesi_radio', window: 'ferese_window', door: 'ilekun_door',
  shoes: 'bata_shoe', cup: 'ife_cup', plate: 'awo_plate', pan: 'ikole_dustpan', water: 'omi_water', pot: 'ikoko_pot', rice: 'iresi_rice', food: 'ounje_food', rug: 'yara_igbalejo_living_room',
};
const EX = {
  satOn: '48d0c825-5a2c-436a-8abc-f863586d0a6c', book: '8eeb00ae-ec8b-47c0-870e-45105c728b82', key: '09b8d3c4-d518-444e-ac10-acb8cce5bec3', picture: 'cb94dd0b-f219-443c-b250-2ea28652c642', tv: 'bcfe573d-20cc-4949-9f38-b0686a6c04f5', radio: 'c068018d-c403-4fe6-b10c-30d40943433e',
  window: '29a6a649-d9a9-4add-832b-d7ba49845e4c', cup: '51f55bc5-2e04-4bb2-b34b-c442f77c68b3', pan: 'ef58a011-b71f-4988-9c4a-4eebc5b61b03', drink: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', pot: 'af7b623a-9952-4f04-817b-038c24f0101b', rice: 'ea00e935-0506-4dd7-b5ce-f84ae042c934',
  food: '100dd84d-f51a-4949-8174-788f330d2741', visitor: '89d0495e-57b7-4627-a676-df56ccf4d8aa', sitPlease: 'd19650a3-84b9-4b29-91c9-478f50df3bb8', satAgain: '7671e05a-531b-4e95-b73e-109f2d6eddb6', door: '514156b0-fbbc-456e-b2f0-d841c32665c3', shut: '560582cc-dc5d-4d43-a263-6d32b300c1ce',
  shoes: '52170e02-cc16-49cb-84d4-042bab76b331', put: '76006ca9-fffc-42d6-8806-204a1d1fb08c', watch: '9f7ec8f2-73b3-437a-9730-234c50231c7a', wantEat: '0235b1d2-f098-484c-847d-6d5c32d4f0f2', haveEaten: '7c099fec-3a22-4232-9054-7c6a996c6c69', phone: 'cc0a18a6-a200-48bb-b264-6efe70dc165a', sleep: 'beb2832a-3cc6-4bae-a084-fa58bf9710bd',
};
/** The kit's English for this one is about "the packer"; the word's own entry says dustpan, and so does the picture. */
export const REWORD = { [EX.pan]: ['packer', 'dustpan'] };
const things = [
  { thing: 'aga', ex: EX.satOn, act: 'sit', say: '{m} {t:2} is “on top of”.', kind: 'word', because: 'dictionary lori_atop' },
  { thing: 'tabili', ex: EX.book, act: 'book', say: '{m} {t:3} again.', kind: 'again', because: 'the same word stands in the sentence before' },
  { thing: 'key', ex: EX.key, act: 'key', say: '{m} {t:2} is “my”.', kind: 'word', because: 'mi_my' },
  { thing: 'picture', ex: EX.picture, act: 'picture', say: '{m}', kind: 'meaning' },
  { thing: 'tv', ex: EX.tv, act: 'tv', say: '{m} {w:aworan_picture} is “picture”.', kind: 'built', because: 'aworan_picture', parts: ['aworan_picture'], to: 'picture' },
  { thing: 'radio', ex: EX.radio, act: 'radio', say: '{m} {w:ero_machine} is “machine”: it starts both names.', kind: 'built', because: 'ero_machine', parts: ['ero_machine'], to: 'tv' },
  { thing: 'window', ex: EX.window, act: 'window', say: '{m} {t:1} is “open”.', kind: 'word', because: 'si_open' },
  { thing: 'cup', ex: EX.cup, act: 'cup', say: '{m} {t:3} is “beside”.', kind: 'word', because: 'two sentences, both “beside”' },
  { thing: 'pan', ex: EX.pan, act: 'pan', say: '{m} {t:3} again.', kind: 'again', because: 'the same word stands in the sentence before' },
  { thing: 'water', word: 'mu_omi_drink_water', ex: EX.drink, act: 'drink', say: '{m} {w:mu_to_drink} is “drink”, {w:omi_water} is “water”.', kind: 'built', because: 'mu_to_drink omi_water', parts: ['mu_to_drink', 'omi_water'] },
  { thing: 'pot', ex: EX.pot, act: 'pot', say: '{m} {t:0} is “please”, as at the window.', kind: 'word', because: 'dictionary jowo_please' },
  { thing: 'rice', ex: EX.rice, act: 'rice', say: '{m} {w:ro_soft} is “soft”. {w:ro_think} is “think”.', kind: 'letter', because: 'soundslesson o: ro_think ro_soft', then: [{ w: 'ro_soft' }, { w: 'ro_think' }] },
  { thing: 'food', ex: EX.food, act: 'food', say: '{m} {t:0} {t:1} is “I want” again.', kind: 'again', because: 'the water sentence begins the same way' },
  { thing: 'rug', ex: EX.visitor, act: 'visitor', say: '{m} {w:yara_room} is “room”, {w:igbalejo_hospitality} is “hospitality”.', kind: 'built', because: 'yara_room igbalejo_hospitality', parts: ['yara_room', 'igbalejo_hospitality'] },
];
const doing = [
  { thing: 'aga', word: 'jokoo_sit', ex: EX.sitPlease, act: 'askSit', nameAct: 'kidSit', say: '{m} {t:0} is for someone older, or for several people.', kind: 'contrast', because: 'patterns who-told', then: [{ w: 'jokoo_sit', at: 'kid' }, { ex: EX.sitPlease, at: 'pa' }] },
  { thing: 'aga', word: 'jokoo_sit', ex: EX.satAgain, act: 'sit', say: '{m} {t:1} is both “sit” and “sat”.', kind: 'word', because: 'two sentences: “sit down”, “I sat”' },
  { thing: 'window', word: 'si_open', ex: EX.window, act: 'window', say: '{m} {t:1} is “open”.', kind: 'word', because: 'si_open' },
  { thing: 'door', word: 'si_open', ex: EX.door, act: 'door', say: '{m} {t:1} again.', kind: 'again', because: 'the same word stands in the sentence before' },
  { thing: 'door', word: 'pa_tight', ex: EX.shut, act: 'shut', say: '{m} {t:3} is “firmly”.', kind: 'word', because: 'pa_tight' },
  { thing: 'shoes', word: 'mu_take', ex: EX.shoes, act: 'shoes', say: '{m} {t:0} is “take”, {t:3} is “come”.', kind: 'word', because: 'mu_take wa_come' },
  { thing: 'water', word: 'mu_to_drink', ex: EX.drink, act: 'drink', say: '{m} {w:mu_to_drink} is “drink”. {w:mu_take} is “take”.', kind: 'tone', because: 'tonelesson sound:mu-pair', then: [{ w: 'mu_to_drink' }, { w: 'mu_take' }], nodes: ['sound:mu-pair'] },
  { thing: 'tabili', word: 'gbe_put', ex: EX.put, act: 'book', say: '{m} {t:1} is “carry” or “put”.', kind: 'word', because: 'gbe_put' },
  { thing: 'tv', word: 'woran_watch', ex: EX.watch, act: 'watch', say: '{m} {t:1} again.', kind: 'again', because: 'the same word stands at the first two stops' },
  { thing: 'food', word: 'jeun_eat', ex: EX.wantEat, act: 'food', also: { ex: EX.haveEaten, act: 'eaten' }, say: '{m} {m2} Only {t:1} and {t2:1} differ.', kind: 'contrast', because: 'patterns want-done', nodes: ['frame:mo_fe', 'frame:mo_ti'] },
  { thing: 'dad', word: 'soro_talk', ex: EX.phone, act: 'phone', say: '{m} {w:so_say} is “say”, {w:oro_word} is “word”.', kind: 'built', because: 'so_say oro_word', parts: ['so_say', 'oro_word'] },
  { thing: 'rug', word: 'sun_to_sleep', ex: EX.sleep, act: 'sleep', say: '{m} {t:1} is “well”.', kind: 'word', because: 'daadaa_good' },
];
export const TOURS = { things: { name: 'Things', stops: things }, doing: { name: 'Doing', stops: doing } };
/** What a second touch of a thing says when the visitor is looking round alone: the first sentence of either tour that has the thing in it. */
export const SENTENCE_OF = { ...Object.fromEntries(things.map((s) => [s.thing, s.ex])), door: EX.door, shoes: EX.shoes, plate: EX.cup };

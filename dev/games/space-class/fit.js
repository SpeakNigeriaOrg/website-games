// What the classroom can carry. Pure module: Node imports it too. choose.mjs prints how these were picked.
// Every one shares a recorded part of its name with at least one other here (families.js); app.js drops any that the kit no longer links.
export const THINGS = ['ile_home', 'ile-iwe_school', 'ile_idana_kitchen', 'iwe_book', 'ero_machine', 'ero_amohunmaworan_television', 'ero_asoromagbesi_radio', 'aworan_picture',
  'ketekete_donkey', 'ketekete_abila_zebra', 'abila_striped', 'ehoro_rabbit', 'omo_ehoro_baby_bunny', 'omo_child', 'omo_ologbo_kitten'];
/** The one who speaks. He has a name too, but the kit holds back its split, so he belongs to no family. */
export const TEACHER = 'okunrin_man';
/** Whole recorded sentences (ids in content/examples.json). The words are never written here: text and sound both come from examples.json. */
export const SENTENCES = [
  { ex: 'f7b3af1c-70c8-43b9-9929-d5b714c7c0f3', thing: 'ile_home' }, // that house is very big
  { ex: '09e6a1a9-3d98-4d22-81d7-27f001dac627', thing: 'ile-iwe_school' }, // the students are in school
  { ex: 'a57f0451-1bc7-40bf-b2fc-0427a266a7ff', thing: 'ile_idana_kitchen' }, // Mummy is in the kitchen
  { ex: '48de8406-a063-4458-a953-f26338f3f798', thing: 'iwe_book' }, // this book is good
  { ex: '8eeb00ae-ec8b-47c0-870e-45105c728b82', thing: 'iwe_book' }, // my book is on the table
  { ex: 'f4ff4e00-51e2-48b7-b331-9f67d4c3542c', thing: 'ero_machine', does: 'work' }, // this machine works well
  { ex: '937e98c9-4884-4807-a520-e0908cc86245', thing: 'ero_amohunmaworan_television', does: 'on' }, // we bought a new television
  { ex: 'c068018d-c403-4fe6-b10c-30d40943433e', thing: 'ero_asoromagbesi_radio' }, // the radio is on the table
  { ex: 'cb94dd0b-f219-443c-b250-2ea28652c642', thing: 'aworan_picture' }, // this picture reminds me of my childhood
  { ex: '69a3d85e-0122-4033-9ec7-3ebd1921b863', thing: 'ketekete_donkey' }, // the donkey is standing beside a tree
  { ex: '55280e75-09ec-4aea-b979-73e4a166c678', thing: 'ketekete_abila_zebra' }, // a zebra has black and white colours
  { ex: '831653a3-40ba-4a17-af21-c242e3ba227e', thing: 'abila_striped' }, // I bought a striped cloth at the market
  { ex: '733a49a1-e30b-4ee1-89a4-c9f4bd7209ea', thing: 'ehoro_rabbit' }, // I saw a rabbit in the forest
  { ex: 'cbb0c800-b670-49c5-9774-9b280560c7bd', thing: 'omo_ehoro_baby_bunny' }, // the baby rabbit is very small
  { ex: '828325d1-e6f8-458a-8776-7d0175568c82', thing: 'omo_child' }, // he or she is a good child
  { ex: 'b3a566bf-c259-4e49-a485-9d96770cdb21', thing: 'omo_ologbo_kitten' }, // the kitten is playing outside
  { ex: 'd85468a0-df1c-42d1-adb4-393b341a0967', thing: TEACHER }, // the man is teaching the children in Yorùbá
];
export const fit = {
  game: 'space-class', job: 'practice', voices: 'any', minFocus: 1, maxFocus: 4, roundSize: 4,
  curated: THINGS, canUse: (w) => !!w?.audio && THINGS.includes(w.id),
};
export const why = () => 'this thing does not stand in the classroom';
export const ladder = [
  { rung: 1, en: 'What is in the classroom?', words: THINGS, teaches: [] },
  { rung: 2, en: 'Find the family', words: THINGS, teaches: [] },
];

// Class 70, game day: greetings for happy days.
const G = { baby: ['Ẹ', 'kú', 'ewu', { n: 'ọmọ!' }], wed: ['Ẹ', 'kú', { n: 'ayẹyẹ' }, { n: 'ìgbéyàwó!' }], house: [{ n: 'Ilé' }, 'á', { v: 'tura' }, 'o!'], use: [{ n: 'Ẹ̀mí' }, 'yín', 'á', { v: 'lò' }, 'ó!'], chief: [{ n: 'Oyè' }, 'á', 'mọ́rí!'], day: ['Ẹ', 'kú', { n: 'ọdún' }, { n: 'ọjọ́' }, { n: 'ìbí!' }] };
export default [
  { kind: 'hello', yo: ['Ẹ', 'kú', 'oríire!'], en: 'Congratulations! Today we play.', act: 'dance', tell: 'Has anything good happened to anybody this week? Everybody greets that child: “O kú oríire!”' },
  { kind: 'bubble', scenes: [
    { cast: ['child', 'miss'], acts: ['wave', 'laugh'], by: 0, thing: 'omobibi', en: 'My teacher has a new baby.', right: G.baby, mean: 'Well done, you came safely through the birth!', from: [G.use, G.baby, G.house] },
    { cast: ['friend', 'uncle'], acts: ['wave', 'laugh'], by: 0, thing: 'okotuntun', en: 'Uncle bought a new car.', right: G.use, mean: 'May you live long to use it!', from: [G.use, G.chief, G.wed] },
    { cast: ['child', 'grandpa'], acts: ['wave', 'laugh'], by: 0, thing: 'oyejije', en: 'Grandfather becomes a chief.', right: G.chief, mean: 'May the title sit well on your head!', from: [G.house, G.baby, G.chief] },
    { cast: ['friend', 'dad'], acts: ['wave', 'lift'], by: 0, thing: 'isile', en: 'We move into a new house.', right: G.house, mean: 'May the house be a place of ease!', from: [G.wed, G.house, G.use] },
    { cast: ['child', 'grandma'], acts: ['wave', 'dance'], by: 0, thing: 'ojoibi', en: 'It is Grandmother’s birthday.', right: G.day, mean: 'Happy birthday!', from: [G.chief, G.day, G.baby] }] },
  { kind: 'windows', items: ['omobibi', 'igbeyawo', 'isile', 'okotuntun', 'oyejije', 'ojoibi'] },
  { kind: 'pairs', title: 'Find a picture and its word', words: ['omobibi', 'igbeyawo', 'isile', 'okotuntun', 'ayeye', 'ojoibi'] },
  { kind: 'spell', title: 'Put the words in order', unit: 'word', rounds: [{ w: 'isile', en: 'May the house be a place of ease!', say: G.house, letters: ['Ilé', 'á', 'tura', 'o!'] }, { w: 'okotuntun', en: 'May you live long to use it!', say: G.use, letters: ['Ẹ̀mí', 'yín', 'á', 'lò', 'ó!'] }, { w: 'ojoibi', en: 'Happy birthday!', say: G.day, letters: ['Ẹ', 'kú', 'ọdún', 'ọjọ́', 'ìbí!'] }] },
  { kind: 'birthday', title: 'When is your birthday?', ask: [{ n: 'Oṣù' }, 'wo', 'ni', 'wọ́n', { v: 'bí' }, 'ọ?'], askEn: 'In which month were you born?', line: ['Wọ́n', { v: 'bí' }, 'mi', 'ní', { n: 'oṣù' }], tell: 'The child touches their month. Everybody greets: “Ẹ̀mí á ṣe ọ̀pọ̀ ẹ̀!”' },
  { kind: 'missing', rounds: [{ show: ['omobibi', 'isile', 'ojoibi', 'oyejije'], gone: 'isile' }, { show: ['igbeyawo', 'okotuntun', 'ayeye', 'omobibi'], gone: 'igbeyawo' }, { show: ['oyejije', 'ojoibi', 'okotuntun', 'isile', 'ayeye'], gone: 'oyejije' }] },
  { kind: 'bye', words: ['oriire', 'omobibi', 'igbeyawo', 'isile', 'okotuntun', 'oyejije', 'ojoibi'] },
];

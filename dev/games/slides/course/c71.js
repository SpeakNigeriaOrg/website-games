// Class 71, standard: greetings for happy days.
const big = (thing, en, right, mean, tell, cast = ['child', 'mum'], acts = ['wave', 'laugh']) => ({ cast, acts, by: 0, thing, en, right, mean, tell });
export default [
  { kind: 'hello', yo: ['Ẹ', 'kú', 'oríire!'], en: 'Congratulations!', act: 'dance', tell: '“In your month there is one day… Ẹ kú oríire!” Dance. “A birthday is a happy day. Which other happy days do you know?”' },
  { kind: 'cards', words: ['omobibi', 'igbeyawo', 'isile', 'okotuntun', 'oyejije', 'ojoibi'] },
  { kind: 'bubble', lead: '“Seven happy days. And for each one Yorùbá has its own greeting!”', scenes: [
    big('omobibi', 'A baby is born! We greet the mother.', ['Ẹ', 'kú', 'ewu', { n: 'ọmọ!' }], 'Well done, you came safely through the birth!', 'You can also say: “Ẹ kú ọwọ́ lómi!” and “Ọlọ́run á wò ó, Ọlọ́run á dá a sí.” (God will watch over the child.)'),
    big('igbeyawo', 'It is a wedding!', ['Ẹ', 'kú', { n: 'ayẹyẹ' }, { n: 'ìgbéyàwó!' }], 'Congratulations on the wedding!', 'You can also say: “Ẹ kú oríire!”', ['child', 'grandma'], ['wave', 'dance']),
    big('isile', 'Our neighbours move into a new house.', [{ n: 'Ilé' }, 'á', { v: 'tura' }, 'o!'], 'May the house be a place of ease!', 'You can also say: “Ẹ kú àtilé bọ́ sí ilé!”', ['child', 'dad'], ['wave', 'lift']),
    big('okotuntun', 'Somebody bought a new car.', [{ n: 'Ẹ̀mí' }, 'yín', 'á', { v: 'lò' }, 'ó!'], 'May you live long to use it!', 'We say this for new clothes too.', ['child', 'uncle'], ['wave', 'laugh']),
    big('oyejije', 'Somebody becomes a chief.', [{ n: 'Oyè' }, 'á', 'mọ́rí!'], 'May the title sit well on your head!', 'You can also say: “Ẹ kú oríire!”', ['child', 'grandpa'], ['wave', 'laugh']),
    big('ayeye', 'There is a big party.', ['Ẹ', 'kú', { n: 'ìnáwó!' }], 'Well done, you spent a lot for all of us!', 'You can also say: “Ẹ kú oríire!”', ['child', 'miss'], ['wave', 'dance']),
    big('ojoibi', 'It is my friend’s birthday.', [{ n: 'Ẹ̀mí' }, 'á', { v: 'ṣe' }, { n: 'ọ̀pọ̀' }, 'ẹ̀!'], 'May you live to see many more!', 'To an older person: “Ẹ kú ọdún ọjọ́ ìbí!”', ['child', 'friend'], ['wave', 'jump'])] },
  { kind: 'build', lead: '“You have said oríire again and again. What is inside it?”', title: 'What is good fortune?', parts: [['orí', 'head'], ['ire', 'goodness']], whole: 'oríire', w: 'oriire', en: 'good fortune: a good head', why: 'In Yorùbá, your orí carries your luck.', then: [{ title: 'And a wedding?', parts: [['ì', 'the thing that…'], ['gbé', 'carry', 'v'], ['ìyàwó', 'a bride']], whole: 'ìgbéyàwó', w: 'igbeyawo', en: 'wedding: carrying the bride home' }] },
  { kind: 'change', lead: '“Too many greetings? If you forget them all, remember only Ẹ kú …!”', title: 'One greeting for everything: Ẹ kú …! Pull a picture', line: ['Ẹ', 'kú', { r: 0 }, '!'], en: ['A greeting for', { r: 0 }, '!'], rails: [{ ids: ['ayeye', 'igbeyawo', 'ojo', 'ooru', 'idaji', 'iyaleta'], en: { ayeye: 'a party', igbeyawo: 'a wedding', ojo: 'rain', ooru: 'heat', idaji: 'dawn', iyaleta: 'the late morning' } }], scene: { cast: ['child'], act: 'wave', thing: { r: 0 } }, tell: 'Whatever is happening, Ẹ kú … greets people for it. The child pulls a picture and greets.' },
  { kind: 'ask', asks: [{ right: 'igbeyawo', from: ['igbeyawo', 'ojoibi', 'isile'] }, { right: 'omobibi', from: ['oyejije', 'okotuntun', 'omobibi'] }, { right: 'ojoibi', from: ['ayeye', 'ojoibi', 'igbeyawo'] }, { right: 'isile', from: ['isile', 'omobibi', 'oyejije'] }] },
  { kind: 'bye', words: ['oriire', 'omobibi', 'igbeyawo', 'isile', 'okotuntun', 'oyejije', 'ojoibi'] },
];

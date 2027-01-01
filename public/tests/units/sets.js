// Practice sets: small groups of words and sentences that somebody can practise. Lessons, classes, topics and games refer to a set by its name here. Pure module.
// node tools/units/build.mjs checks every sentence and writes sets.json, which the games read.
//   name      what a grown-up sees            lesson  [page, part]: the lesson that explains it           from  the first class by which it can be homework
//   patterns  ids of teachers/course/plan.json
//   lines     [Yorùbá, English, more]. A sentence must stand in the classes, in a lesson or in our recordings, exactly. If we put it together ourselves, more.made names the pattern
//             it follows, and it goes on the page for a speaker to check. more.ask: the line it answers. more.like: it is not word for word in the classes, but children can read
//             it once they know this pattern and its words. Without it, such a sentence is never homework
//   frames    sentences that games put together: who × does, each part as the classes spell it. Only what stands here may be joined, so no game ever makes a sentence of its own
//   kit       ids of recorded words (content/content.json)
//   words     ids of words of the classes (slides/words.js) that have a painted picture, heard or not
//   more.pic  a painted picture that shows the sentence (slides/art): then a game can ask for it
const A = (yo, en, draw, o = {}) => ({ yo, en, draw, ...o });
/** Who can be doing something. act: the painted person (slides/art/<action>-<act>.webp); draw: a painted animal */
export const WHO = {
  ajaD: A('ajá', 'the dog', 'dog'), ologbo: A('ológbò', 'the cat', 'cat'), ewure: A('ewúrẹ́', 'the goat', 'goat'), pepeye: A('pẹ́pẹ́yẹ', 'the duck', 'duck'), okere: A('ọ̀kẹ́rẹ́', 'the squirrel', 'squirrel'), obo: A('ọ̀bọ', 'the monkey', 'monkey'), ehoro: A('ehoro', 'the rabbit', 'rabbit'), erin: A('erin', 'the elephant', 'elephant'), kiniun: A('kìnìún', 'the lion', 'lion'), ijapa: A('ìjàpá', 'the tortoise', 'tortoise'),
  omo: A('ọmọ', 'the child', null, { act: 'child' }), iya: A('ìyá', 'Mother', null, { act: 'mum' }), baba: A('bàbá', 'Father', null, { act: 'dad' }), iyaiya: A('ìyá ìyá', 'Grandmother', null, { act: 'grandma' }), bababa: A('bàbá bàbá', 'Grandfather', null, { act: 'grandpa' }),
};
/** What somebody can be doing after ń. act: the painted action */
export const DOES = {
  jokoo: A('jókòó', 'sitting down', null, { act: 'sit' }), soro: A('sọ̀rọ̀', 'talking', null, { act: 'talk' }), jeun: A('jẹun', 'eating', null, { act: 'eat' }), rerin: A('rẹ́rìn-ín', 'laughing', null, { act: 'laugh' }), sunkun: A('sunkún', 'crying', null, { act: 'cry' }), korin: A('kọrin', 'singing', null, { act: 'sing' }), patewo: A('pàtẹ́wọ́', 'clapping', null, { act: 'clap' }), ko: A('kọ', 'writing', null, { act: 'write' }),
  rin: A('rìn', 'walking', null, { act: 'walk' }), sare: A('sáré', 'running', null, { act: 'run' }), fo: A('fò', 'jumping', null, { act: 'jump' }), sun: A('sùn', 'sleeping', null, { act: 'sleep' }), muomi: A('mu omi', 'drinking water', null, { act: 'drink' }), gbaile: A('gbá ilé', 'sweeping the house', null, { act: 'sweep' }), foaso: A('fọ aṣọ', 'washing clothes', null, { act: 'wash' }), dana: A('dáná', 'cooking', null, { act: 'cook' }), kaiwe: A('ka ìwé', 'reading a book', null, { act: 'read' }), jo: A('jó', 'dancing', null, { act: 'dance' }), sere: A('ṣeré', 'playing', null, { act: 'play' }),
};
const SMALL = ['aja_dog', 'adiye_chicken', 'maluu_cow', 'ehoro_rabbit', 'elede_pig', 'erin_elephant', 'kiniun_lion', 'ijapa_tortoise'];
export const SETS = {
  'animals-first': { name: 'Eight animals', lesson: ['creatures'], from: 27, patterns: [], lines: [], kit: SMALL },
  'animals-more': { name: 'Twelve animals', lesson: ['creatures'], from: 27, patterns: [], lines: [], kit: ['okere_squirrel', 'ekun_leopard', 'esin_horse', 'pepeye_duck', 'eye_bird', 'ejo_snake', 'alangba_lizard', 'ketekete_donkey', ...SMALL.slice(0, 1), ...SMALL.slice(5)] },
  'it-comes-to-me': {
    name: 'Hungry, thirsty, cold', lesson: ['feelings', 1], from: 13, patterns: ['feel', 'matter'], lines: [
      ['Ebi ń pa mí.', 'I am hungry.', { id: 'hungry', pic: 'one-hungry-child' }], ['Òǹgbẹ ń gbẹ mí.', 'I am thirsty.', { id: 'thirsty', pic: 'one-thirsty-child' }], ['Òtútù ń mú mi.', 'I am cold.', { id: 'cold', pic: 'one-shiver-child' }], ['Ẹ̀rù ń bà mí.', 'I am scared.', { id: 'scared', pic: 'one-scared-child' }], ['Oorun ń kùn mí.', 'I am sleepy.', { id: 'sleepy', pic: 'one-yawn-child' }], ['Ó rẹ̀ mí.', 'I am tired.', { id: 'tired', pic: 'one-tired-child' }],
      ['Kí ló ń ṣe ẹ́?', 'What is the matter?', { id: 'matter' }], ['Ṣé ebi ń pa ẹ́?', 'Are you hungry?', { id: 'q-hungry' }], ['Ṣé òǹgbẹ ń gbẹ ẹ́?', 'Are you thirsty?', { id: 'q-thirsty' }], ['Ṣé òtútù ń mú ẹ?', 'Are you cold?', { id: 'q-cold' }], ['Ṣé ẹ̀rù ń bà ẹ́?', 'Are you scared?', { id: 'q-scared' }], ['Ṣé oorun ń kùn ẹ́?', 'Are you sleepy?', { id: 'q-sleepy' }],
      ['Bẹ́ẹ̀ni, ebi ń pa mí.', 'Yes, I am hungry.', { ask: 'q-hungry' }] ],
  },
  'inside-me': {
    name: 'Happy, sad, angry', lesson: ['feelings', 2], from: 15, patterns: ['inside', 'dont'], lines: [
      ['Inú mi dùn.', 'I am happy.', { id: 'happy', pic: 'one-glad-child' }], ['Inú mi bàjẹ́.', 'I am sad.', { id: 'sad', pic: 'one-sad-child' }], ['Inú ń bí mi.', 'I am angry.', { id: 'angry', pic: 'one-angry-child' }], ['Ṣé inú rẹ dùn?', 'Are you happy?', { id: 'q-happy' }], ['Bẹ́ẹ̀ni, inú mi dùn.', 'Yes, I am happy.', { ask: 'q-happy' }], ['Rárá, inú mi bàjẹ́.', 'No, I am sad.', { ask: 'q-happy' }], ['Rárá, inú ń bí mi.', 'No, I am angry.', { ask: 'q-happy' }],
      ['Má bẹ̀rù!', 'Don’t be afraid!', { id: 'dont-fear' }], ['Má sunkún!', 'Don’t cry!', { id: 'dont-cry' }], ['Má bínú!', 'Don’t be angry! I am sorry!', { id: 'dont-anger' }], ['Pẹ̀lẹ́!', 'Sorry that happened to you!', { id: 'pele' }] ],
  },
  'where-is-it': {
    name: 'On, under, in', lesson: ['at-home', 1], from: 22, patterns: ['where'], lines: [
      ['Níbo ni ṣíbí wà?', 'Where is the spoon?', { id: 'q-spoon' }], ['Ṣíbí wà lórí tábìlì.', 'The spoon is on the table.', { ask: 'q-spoon' }], ['Ṣíbí wà lábẹ́ tábìlì.', 'The spoon is under the table.', { ask: 'q-spoon' }], ['Omi wà nínú garawa.', 'There is water in the bucket.'],
      ['Níbo ni ìwé wà?', 'Where is the book?', { id: 'q-book' }], ['Ìwé wà lórí tábìlì.', 'The book is on the table.', { ask: 'q-book' }], ['Ìwé wà nínú àpò ìwé.', 'The book is in the school bag.', { ask: 'q-book' }], ['Níbo ni òwìwí wà?', 'Where is the owl?', { id: 'q-owl' }], ['Òwìwí wà lórí igi.', 'The owl is in the tree.', { ask: 'q-owl' }], ['Òwìwí wà lábẹ́ igi.', 'The owl is under the tree.', { ask: 'q-owl' }],
      ['Ọmọ wà níwájú bàbá.', 'The child is in front of Father.'], ['Ọmọ wà lẹ́yìn bàbá.', 'The child is behind Father.'], ['Bọ́ọ̀lù náà wà lábẹ́ àga.', 'The ball is under the chair.'], ['Ìwé náà wà lórí tábìlì.', 'The book is on the table.', { like: 'where' }] ],
    frames: [{ pattern: 'where', who: ['ajaD', 'ologbo', 'ewure', 'obo'], does: [['wà lórí igi', 'in the tree'], ['wà lábẹ́ igi', 'under the tree'], ['wà lórí tábìlì', 'on the table'], ['wà lábẹ́ tábìlì', 'under the table']] }],
  },
  'hungry-or-not': {
    name: 'Eat and drink', lesson: ['eating', 1], from: 27, patterns: ['want', 'wantdo', 'already'], lines: [
      ['Mo fẹ́ jẹun.', 'I want to eat.', { like: 'wantdo' }], ['Mo fẹ́ jẹ iṣu.', 'I want to eat yam.', { like: 'wantdo' }], ['Mo fẹ́ mu omi.', 'I want to drink water.', { like: 'wantdo' }], ['Mo ti jẹun.', 'I have eaten.', { like: 'already' }], ['Ṣé o ti jẹun?', 'Have you eaten?', { id: 'q-eaten' }], ['Bẹ́ẹ̀ni, mo ti jẹun.', 'Yes, I have eaten.', { ask: 'q-eaten' }], ['Rárá, ebi ń pa mí!', 'No, I am hungry!', { ask: 'q-eaten' }], ['Mo fẹ́ jẹ oúnjẹ.', 'I want to eat food.', { like: 'wantdo' }], ['Jọ̀ọ́, mo fẹ́ omi.', 'I want some water, please.'], ['Jọ̀ọ́, mo fẹ́ dòdò.', 'I want some fried plantain, please.'] ],
  },
  'what-is-he-doing': {
    name: 'Who is doing what?', lesson: ['doing', 6], from: 7, patterns: ['ing', 'iam', 'doingwhat'], lines: [
      ['Ìyá ń sọ̀rọ̀.', 'Mother is talking.'], ['Ìyá ń jẹun.', 'Mother is eating.'], ['Ọmọ ń rẹ́rìn-ín.', 'The child is laughing.'], ['Bàbá ń pàtẹ́wọ́.', 'Father is clapping.'], ['Ọmọ ń kọ.', 'The child is writing.'], ['Ọmọ ń sùn.', 'The child is sleeping.'], ['Bàbá ń mu omi.', 'Father is drinking water.'], ['Ìyá ń gbá ilé.', 'Mother is sweeping the house.'], ['Ìyá ń fọ aṣọ.', 'Mother is washing clothes.'], ['Bàbá ń dáná.', 'Father is cooking.'], ['Ọmọ ń ka ìwé.', 'The child is reading a book.'],
      ['Ajá ń sáré.', 'The dog is running.'], ['Ewúrẹ́ ń rìn.', 'The goat is walking.'], ['Ológbò ń sùn.', 'The cat is sleeping.'], ['Ajá ń jẹun.', 'The dog is eating.'], ['Ọ̀bọ ń fò.', 'The monkey is jumping.'], ['Bàbá bàbá ń jó.', 'Grandfather is dancing.'], ['Ìyá ìyá ń kọrin.', 'Grandmother is singing.'], ['Kí lò ń ṣe?', 'What are you doing?'], ['Ajá náà ń sùn', 'The dog is sleeping.', { like: 'ing' }] ],
    frames: [{ pattern: 'ing', join: 'ń', who: ['ajaD', 'ologbo', 'ewure', 'pepeye', 'okere', 'obo', 'ehoro', 'erin', 'kiniun', 'ijapa'], does: ['sun', 'sare', 'rin', 'jeun', 'fo', 'muomi'] }, { pattern: 'ing', join: 'ń', who: ['omo', 'iya', 'baba', 'iyaiya', 'bababa'], does: Object.keys(DOES) }],
  },
  'living-room': { name: 'The living room', lesson: ['at-home'], from: 17, patterns: ['itis'], lines: [], words: ['ilekun', 'ferese', 'redio', 'tv', 'faanu', 'abebe', 'foonu'] },
  'cleaning-up': { name: 'Cleaning and washing', lesson: ['at-home'], from: 23, patterns: ['itis', 'want'], lines: [], words: ['igbale', 'ikole', 'garawa', 'akisa', 'ose', 'pako', 'bata', 'aso'] },
  'in-the-kitchen': { name: 'In the kitchen', lesson: ['eating', 3], from: 22, patterns: ['bring', 'want'], lines: [], words: ['idana', 'ikoko', 'firiji', 'abo', 'awo', 'sibi', 'ife', 'tabili', 'igo'] },
  'school-things': { name: 'School things and furniture', lesson: ['at-home'], from: 25, patterns: ['have', 'bring'], lines: [], words: ['iwe', 'apoiwe', 'aago', 'aagoowo', 'aga', 'apoti', 'akaba'] },
  'what-to-wear': { name: 'What to wear', lesson: ['describing', 1], from: 43, patterns: ['wear'], lines: [], words: ['aso', 'bata', 'fila', 'gele', 'sokoto', 'salubata', 'yeti'] },
  'on-the-plate': { name: 'Food we cook', lesson: ['eating'], from: 81, patterns: ['want', 'like'], lines: [], words: ['iresi', 'ewa', 'iyan', 'asaro', 'moinmoin', 'akara', 'ogi', 'booli', 'dodo'] },
  'from-the-farm': { name: 'From the farm', lesson: ['eating'], from: 83, patterns: ['wantdo', 'price'], lines: [], words: ['agbado', 'ogede', 'ege', 'ila_', 'efo', 'isu', 'eyin_'] },
  'fruit': { name: 'Fruit', lesson: ['eating', 2], from: 87, patterns: ['like'], lines: [], words: ['mangoro', 'kasu', 'ibepe', 'opeoyinbo', 'apu', 'bara', 'agbon_', 'ireke', 'osanwewe'] },
};

// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/home-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/at-home/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/at-home/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, cut, k, s, line, row, sent, prose, ps, moments, grown, grows, plain, block, known, tells } = kit('home-forms.md');
// ---- the house: while the book is on its way the place word begins with s, and when it lies still the first letter turns round
const book = s('ìwé', 'the book', { say: cut('8028d52a', 2) }), the = s('náà', '', { say: cut('8028d52a', 3) }), put = s('Fi', 'put', { say: cut('5bf920a9', 0) }), is = s('wà', 'is', { say: cut('48164e64', 2) });
const table = k('tabili_table', 'the table', 'tábìlì'), bed = k('ibusun_bed', 'the bed', 'ibùsùn'), chair = k('aga_chair', 'the chair', 'àga'), box = s('àpótí', 'the box');
const go = (en, ...w) => row(en, put, book, the, ...w), at = (en, ...w) => row(en, book, the, is, ...w);
const PLACES = {
  bed: { en: 'on the bed', to: go('Put the book on the bed.', s('sórí', 'onto'), bed), at: at('The book is on the bed.', k('lori_atop', 'on', 'lórí'), bed) },
  under: { en: 'under the bed', to: go('Put the book under the bed.', k('sabe_beneath', 'to under', 'sábẹ́'), bed), at: at('The book is under the bed.', k('labe_under', 'under', 'lábẹ́'), bed) },
  box: { en: 'in the box', to: go('Put the book in the box.', k('sinu_into', 'into', 'sínú'), box), at: at('The book is in the box.', k('ninu_inside', 'in', 'nínú'), box) },
  table: { en: 'on the table', to: go('Put the book on the table.', s('sórí', 'onto'), table) },
  chair: { en: 'under the chair', to: go('Put the book under the chair.', k('sabe_beneath', 'to under', 'sábẹ́'), chair), at: at('The book is under the chair.', k('labe_under', 'under', 'lábẹ́'), chair) },
  out: { en: 'outside', to: go('Put the book outside.', s('síta', 'to outside')), at: at('The book is outside.', k('nita_outside', 'outside', 'níta')) }
};
PLACES.table.at = sent('ee6f2df5', 'The book is on the table.', ['the book', '', 'is', 'on', 'the table']);
const HOUSE_P = [
  { key: 'on', rows: [PLACES.table.to, PLACES.table.at], p: ['While you are putting the book there, “on” is {sórí}, with the {s} of {sí}. When the book is lying there, “on” is {lórí}.'] },
  { key: 'under', rows: [PLACES.under.to, PLACES.under.at], p: ['English says “under” both times. In Yorùbá it is {sábẹ́} while you put the book there, and {lábẹ́} once it is there.'] },
  { key: 'box', rows: [PLACES.box.to, PLACES.box.at], p: ['It is {sínú} while the book is going in, and {nínú} when it is in. Here the second word keeps the {n} of {ní}.'] },
  { key: 'out', rows: [PLACES.out.to, PLACES.out.at], p: ['It is {síta} while the book is going out, and {níta} when it is outside.'] }
];
// ---- looking for the book. at: it is dark, and the book is somewhere; to: it is day, and somebody tells you where to put it
const SEEK = [['at', 'chair'], ['to', 'box'], ['at', 'bed'], ['to', 'under'], ['at', 'out'], ['to', 'table'], ['at', 'under'], ['to', 'out']];
// ---- the way home: what is said about Father depends on how far he has come
const father = k('baba_father', 'Father', 'Bàbá'), house = k('ile_home', 'home', 'ilé'), to = k('si_toward', 'to', 'sí'), in_ = k('ni_at', 'at', 'ní');
const ROAD = { go: row('Father is going home.', father, k('n_is', '-ing', 'ń'), k('lo_go', 'goes', 'lọ'), to, house), come: { ...line('Bàbá dé ilé', 'Father has arrived home.', 'Father', 'arrived', 'home'), say: cut('e5e8300a', 0, 2) }, at: row('Father is at home.', father, is, in_, house) };
const ROAD_P = [
  { key: 'go', rows: [ROAD.go], p: ['He is still on the way, so the word in front of the house is {sí}, “to”. Take him further, and it will change.'] },
  { key: 'come', rows: [ROAD.come], p: ['{dé} is “to arrive”. This verb already says that he has got there, so you need no small word in front of the house.'] },
  { key: 'at', rows: [ROAD.at], p: ['He is not moving any more, so the word in front of the house is now {ní}, “at”.'] }
];
// ---- who lives there? The word for the house comes first
const whose = (en, id, yo, gloss, of, kitId) => ({ en, row: { ...row(en, { ...s('ilé', 'house'), say: SAY['kit:ile_home'] ? 'kit:ile_home' : undefined }, kitId ? k(kitId, gloss, of) : s(of, gloss)), ...(id ? { say: k(id, en, yo).say } : {}) } });
const WHO = {
  bird: whose('a bird’s nest', null, null, 'bird', 'ẹyẹ', 'eye_bird'), bees: whose('a beehive', null, null, 'bees', 'oyin'), books: whose('a school', 'ile-iwe_school', 'ilé-ìwé', 'book', 'ìwé'),
  king: whose('a palace', null, null, 'king or queen', 'ọba', 'oba_king'), cook: whose('a kitchen', 'ile_idana_kitchen', 'ilé ìdáná', 'making a fire', 'ìdáná', 'idana_cooking'), food: whose('a restaurant', null, null, 'food', 'oúnjẹ', 'ounje_food')
};
const WHO_P = [
  { key: 'bird', rows: [WHO.bird.row], p: ['{ẹyẹ} is a bird, so a nest is the house of a bird. Now see who is in the others.'] },
  { key: 'bees', rows: [WHO.bees.row], p: ['{oyin} is the word for bees and also for their honey, so a beehive is the house of both. Shut it again quickly.'] },
  { key: 'books', rows: [WHO.books.row], p: ['{ìwé} is a book, so a school is the house of books.'] },
  { key: 'king', rows: [WHO.king.row], p: ['{ọba} is a king or a queen, so this is the palace.'] },
  { key: 'cook', rows: [WHO.cook.row], p: ['{ìdáná} is the making of a fire, so a kitchen is the house where the fire is made. It is called a house even when it is only a room. <a href="../eating/#dana">In the lesson about food you can see how the word for cooking is made from the fire.</a>'] },
  { key: 'food', rows: [WHO.food.row], p: ['{oúnjẹ} is food, so a restaurant is the house of food.'] }
];
// ---- pictures
const again = 'Touch it to do it again';
const M = {
  sit: [
    { t: 'The chair', pic: 'sit', act: 'Push him down', undo: again, row: sent('7671e05a', 'I sat on the chair.', ['I', 'sat down', 'onto', 'the chair']), then: sent('48d0c825', 'I sat on the chair.', ['I', 'sat', 'on', 'the chair']), p: ['With {sórí} he is just sitting down. With {lórí} he is already on the chair.'] },
    { t: 'The shoes', pic: 'rain', act: 'Bring the shoes in', undo: again, row: sent('2a73cd08', 'Do not leave your shoes outside.', ['do not', '', 'put', 'shoes', 'your', 'to outside']), p: ['This is about putting the shoes there, so it is {síta}, not {níta}.'] }
  ],
  pillow: [{ pic: 'pillow', act: 'Put the pillow on the bed', undo: again, row: sent('b07dd0d0', 'Father placed the pillow on the bed.', ['Father', 'carried', 'pillow', 'to', 'head', 'bed']), p: ['Said quickly, {sí orí} becomes {sórí}.'] }],
  door: [
    { t: 'Outside', pic: 'call', act: 'Bring her up to the door', undo: 'Touch her to do it again', row: line('àgò onílé yìí o', 'Hello to the owner of this house!', 'hello', 'owner of the house', 'this', 'oh'), p: ['She calls {àgò} to let the people inside know that somebody is there.'] },
    { t: 'The door', pic: 'open', act: 'Open the door', undo: again, row: sent('514156b0', 'Please open the door.', ['please', 'open', 'door', 'the']), p: ['Somebody inside has heard her. {ṣí} is “to open”.'] },
    { t: 'Inside', pic: 'seat', act: 'Show her to the chair', undo: 'Touch her to do it again', row: sent('89d0495e', 'The visitor sat in the sitting room.', ['visitor', 'the', 'sat', 'in', 'room', 'for receiving visitors']), p: ['{yàrá ìgbàlejò} is the room where visitors are received.'] }
  ],
  goat: [{ pic: 'goat', act: 'Let the goat in', undo: again, row: line('Ewúrẹ́ wọlé kò kàgò', 'The goat came in and did not say hello.', 'goat', 'came in', 'did not', 'call hello'), then: line('ni wọ́n bá mú un so', 'So they caught it and tied it up.', 'and so', 'they', 'then', 'caught', 'it', 'tied'), p: ['{kàgò} is to call {àgò}. {kò} before it says that the goat did not do it.'] }],
  sweep: [
    { t: 'The broom', pic: 'sweep', act: 'Sweep the floor', undo: again, row: sent('b48a75a4', 'My mother is using a broom to sweep the house.', ['mother', 'my', '-ing', 'uses', 'broom', 'sweeps', 'house']), p: ['{fi} is “to use”, and {gbá} is “to sweep”.'] },
    { t: 'The lamp', pic: 'lamp', act: 'Turn the lamp down', undo: again, row: sent('8e219a63', 'Father put out the lamp.', ['Father', 'put out', 'lamp', 'the']), p: ['{pa} is “to kill”, and {iná} is “fire”. {paná} is to kill the fire.'] }
  ],
  water: [
    { t: 'The first pot', pic: 'full', act: 'Lift the lid', undo: again, row: line('Omi wà', 'There is water.', k('omi_water', 'water', 'omi'), 'is there'), p: ['No place comes after {wà} here, so it only says that there is some.'] },
    { t: 'The second pot', pic: 'dry', act: 'Lift the lid', undo: again, row: line('Omi kò sí', 'There is no water.', k('omi_water', 'water', 'omi'), 'not', 'there'), p: ['{kò} is “not”, and after it {wà} is replaced by {sí}.'] }
  ],
  hat: [{ pic: 'hat', act: 'Look up to the top', undo: again, row: row('a skyscraper', s('ilé', 'building'), s('àwòṣífìlà', 'look up and lose your hat')), p: ['You look up so far that your hat falls off.'] }],
  gecko: [{ pic: 'gecko', act: 'Move the picture', undo: again, row: { ...row('', k('omo_child', 'child', 'ọmọ'), in_, house), made: s('ọmọnílé', '').yo, is: 'wall gecko' }, p: ['The gecko lives in people’s houses, often behind a picture. So it is called “child in the house”, as if it belonged to the family.'] }],
  build: [
    { t: 'The builder', pic: 'brick', act: 'Lift the block onto the wall', undo: again, row: { ...row('', s('kọ́', 'build'), k('ile_home', 'house', 'ilé')), made: s('kọ́lékọ́lé', '').yo, is: 'builder' }, p: ['{kọ́} is “to build”. He builds houses.'] },
    { t: 'The other one', pic: 'thief', act: 'Go with him', undo: again, row: { ...row('', s('kó', 'pack up'), k('ile_home', 'house', 'ilé')), made: s('kólékólé', '').yo, is: 'burglar' }, p: ['{kó} is “to gather things up and take them”. He empties houses.'] }
  ]
};
// ---- words that are made of older ones
s('Mò ń lọ sílé', 'I am going home');
const HISTORY = {
  lori: grown(k('lori_atop', 'on', 'lórí'), [s('ní', 'at'), k('ori_head', 'head', 'orí')], [0, 2, 3, 4], '{orí} is “head”, so “on” is really “at the head”. The “í” of {ní} drops out, but its high tone moves to the next vowel. The “n” turns into “l”.', { 1: 1 }),
  sori: grown(s('sórí', 'onto'), [s('sí', 'to'), k('ori_head', 'head', 'orí')], [0, 2, 3, 4], 'The same happens with {sí}: its “í” drops out, and the high tone moves. But the “s” stays as it is.', { 1: 1 }),
  ninu: grown(k('ninu_inside', 'in', 'nínú'), [s('ní', 'at'), s('inú', 'inside, belly')], [0, 1, 3, 4], '{inú} is “inside”, and it also begins with an “i”. So the two vowels become one, and the “n” stays.'),
  nita: grown(k('nita_outside', 'outside', 'níta'), [s('ní', 'at'), s('ìta', 'outside')], [0, 1, 3, 4], '{ìta} is “outside”. The two vowels become one, which has the high tone of {ní}.'),
  sile: grown(s('sílé', 'home, to the house'), [s('sí', 'to'), s('ilé', 'house')], [0, 1, 3, 4], '{ilé} begins with an “i” too. One “i” is enough, and it has the high tone of {sí}.'),
  soke: grown(s('sókè', 'up'), [s('sí', 'to'), s('òkè', 'top, hill')], [0, 2, 3, 4], 'The “í” of {sí} drops out, and its high tone moves to the “o”.', { 1: 1 }),
  wole: grown(s('wọlé', 'come in'), [s('wọ̀', 'enter'), s('ilé', 'house')], [0, 1, 3, 4], '{wọ̀} is “to enter”, so to come in is to enter the house. The “i” of {ilé} drops out, and {wọ̀} loses its low tone.'),
  onile: grown(s('onílé', 'owner of the house'), [s('oní', 'one who has'), s('ilé', 'house')], [0, 1, 2, 4, 5], '{oní} is “one who has”, so this is one who has a house. The two vowels in the middle become one.'),
  igbale: grown(s('ìgbálẹ̀', 'broom'), [s('ì', ''), k('gba_sweep', 'sweep', 'gbá'), k('ile_land', 'ground', 'ilẹ̀')], [0, 1, 2, 3, 5, 6], '{gbá} is “to sweep”, so a broom is a thing for sweeping the ground.'),
  dubule: grown(s('dùbúlẹ̀', 'lie down'), [s('dùbú', 'lie across'), k('ile_land', 'ground', 'ilẹ̀')], [0, 1, 2, 3, 5, 6], '{dùbú} is “to lie across”, so when you lie down, you lie across the ground.'),
  ibusun: grown(k('ibusun_bed', 'bed', 'ibùsùn'), [k('ibi_place', 'place', 'ibi'), s('ì', ''), k('sun_to_sleep', 'sleep', 'sùn')], [0, 1, 3, 4, 5, 6], '{ibi} is “place” and {sùn} is “to sleep”, so a bed is a place for sleeping. The vowel in the middle turns into “ù”, like the one after it.'),
  iyewu: grown(s('ìyẹ̀wù', 'bedroom'), [s('ì', ''), s('yọ', 'take off'), s('ẹ̀wù', 'clothes')], [0, 1, 3, 4, 5], '{yọ} is “to take off” and {ẹ̀wù} is “clothes”, so the bedroom is named after undressing.'),
  eyele: grown(s('ẹyẹlé', 'pigeon'), [k('eye_bird', 'bird', 'ẹyẹ'), s('ilé', 'house')], [0, 1, 2, 4, 5], 'The “i” of {ilé} drops out.'),
  hatfall: grown(s('àwòṣífìlà', 'look up and lose your hat'), [s('à', ''), k('wo_to_look', 'look', 'wò'), s('ṣí', 'fall off'), k('fila_hat', 'hat', 'fìlà')], [0, 1, 2, 3, 4, 5, 6, 7, 8], '{wò} is “to look”, {ṣí} is “to fall off”, and {fìlà} is a hat. Every letter stays, so you can still see all the pieces.')
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'Somebody is at the door', p: ['Father can walk straight into his own house. A visitor has to ask first, so here are the things that people say from the door to the chair.'] },
  { id: 'door', at: [moments('door', M.door)], after: ['You can hear the visitor, {àlejò}, in the name of the room where she is sitting, {yàrá ìgbàlejò}. She is not on her way any more, so the word before the room is {ní}.', 'When she has left, somebody shuts the door again. “To shut” is [[padé|kit:pade_shut]], and of a door that is shut already you can say: [[Ilẹ̀kùn náà tì pa|ex:560582cc]] “The door is firmly shut.”', 'The people of the house welcome her with {káàbọ̀}. She can answer with {kúulé}, which greets them for their house. <a href="../greetings/#part-4">You can learn more about “welcome”, and about what else people are greeted for, in the lesson about greetings.</a>'] },
  { id: 'goat', h: 'The goat', before: ['The visitor called at the door, and so she was given a chair. Somebody who walks in without calling is treated differently. In a poem about greeting, this happens to a goat.'], at: [moments('goat', M.goat)], after: ['The goat was tied up because it had not called. But the poet is not really thinking of goats. He says that grown-up people walk in without a word as well, and that nobody can tie them up.'], q: 'The poem is Ìkíni by D. A. Ọbasa. We have it from an article by Akintunde Akinyẹmi, 2017.' },
  { id: 'comein', h: 'The house in the words', before: ['You can find the house itself in two of the words that you have just heard. The goat “came in”, and the visitor greeted “the owner of the house”. Both words have {ilé} at the end.'], at: [grows(HISTORY, 'wole', 'onile')] },

  { part: 2, h: 'Put the book away', p: ['When you carry something around the house, you need the same two words as for Father: {sí} while the thing is on its way, and {ní} when it is there. But now you also say where exactly, for example on the table or under the bed. So the small word is joined to the word for the place, and only its first letter tells you which of the two it is.'] },
  { id: 'house', before: ['The first letter is the yellow one. Carry the book from place to place, and watch how it changes when the book arrives.'], at: [look('house', 'role="group" aria-label="A house with its front wall taken off, and a book to put somewhere"'), tells('house-tells', HOUSE_P)] },
  { id: 'made', h: 'Where the letter comes from', before: ['The book was {lórí} the table, but {nínú} the box, although both words begin with {ní}. You can see why if you look at how they are made.'], at: [grows(HISTORY, 'lori', 'sori', 'sile', 'ninu')], after: ['So the rule is this: {ní} keeps its {n} in front of an {i}, and turns into {l} in front of any other vowel. {sí} always keeps its {s}.', 'Now you can also shorten the sentence about Father. He can simply say {Mò ń lọ sílé}, “I am going home”.', 'Other words for places have a part of the body in them, as {lórí} has the head. <a href="../body/#shoes">In the lesson about the body a boy looks for his shoes at the head, the back and the side of things.</a>'], q: 'The old words are from Wiktionary, and the rule about {n} and {l} is in the textbook Yorùbá Yé Mi.' },
  { id: 'pillow', before: ['You do not have to join the two words. If you speak slowly and carefully, you can say them one after the other:'], at: [moments('pillow', M.pillow)], after: ['Father is still putting the pillow there, so the first of the two words is {sí}.'] },
  { id: 'sit', h: 'People and shoes', before: ['The letter does not depend on the book. You need it for people who move as well, and when you tell somebody where to put something.'], at: [moments('sit', M.sit)], after: ['English says “I sat on the chair” for both, so an English speaker has to get used to choosing. Ask yourself whether the person is still moving. If so, the word begins with {s}.'] },
  { id: 'outside', before: ['Two more places follow the rule about {n} and {l}. One begins with an “i”, so {ní} keeps its {n}. The other is {òkè}, “up”, which is also the word for a hill.'], at: [grows(HISTORY, 'nita', 'soke')] },

  { part: 3, h: 'A day’s work in the house', p: ['Everything is in its place now, but there is still work to do. The floor is dusty, and in the evening somebody has to put out the lamp.'] },
  { id: 'sweep', at: [moments('sweep', M.sweep)], after: ['The sentence about the broom has two verbs, because Mother needs a tool. {fi} comes first with the broom, since she takes it before she sweeps. <a href="../doing/#part-2">You can use {fi} in the same way for a cloth or a comb.</a>', '{iná} means light as well as fire, so you can also say {paná} when you turn off a light.'] },
  { id: 'ground', h: 'House and ground', before: ['She sweeps {ilé}, the house, but what the broom touches is {ilẹ̀}, the ground. Be careful with these two words. The second one has a dot under it, and it ends in a low tone instead of a high one.', 'You sweep the ground, and you lie down on it, so {ilẹ̀} is in both of these words:'], at: [grows(HISTORY, 'igbale', 'dubule')] },
  { id: 'water', h: 'Is there any water?', before: ['Cooking and washing need water, so somebody has to look whether there is any. Lift both lids, because “there is” and “there is not” have different verbs.'], at: [moments('water', M.water)], after: ['You know {wà} from Father at home and from the book on the table, where it was followed by a place. <a href="../describing/#part-3">To say what something is, you need another word for “is”.</a>', 'The {sí} in the second sentence looks like {sí}, “to”, but it is a word of its own.'], q: 'Both sentences are in an article by Mary Amaechi and Bolanle Arokoyo, 2022.' },
  { id: 'sleep', h: 'Going to bed', before: ['When the work is done, people go to bed. The words for the bed and the bedroom say what you do there: you sleep in one, and you take your clothes off in the other.'], at: [grows(HISTORY, 'ibusun', 'iyewu')], q: 'All of these are from Wiktionary.' },

  { part: 4, h: 'Who lives there?', p: ['A house belongs to somebody or is used for something. To say which, you put a word after {ilé}. So one word that you know gives you the names of many buildings. Open each house to see who is in it.'] },
  { id: 'whose', at: [look('whose', 'role="group" aria-label="Six houses with their doors shut"'), tells('whose-tells', WHO_P)] },
  { id: 'family', h: 'The people are the house', before: ['{ilé} can also mean the people who live in the house. In the old towns many relatives lived around one big yard, with the animals in the middle. The word for such a home is {agbo ilé}, “a flock of houses”.', 'That is the meaning that you need for this proverb about choosing a name:'], verse: ['Ilé là ńwò ká tó sọmọ lórúkọ', 'We look at the home before we give a child a name.'], after: ['Nobody looks at the walls and the roof before they choose a name. They look at the family, because the name should fit the family that the child is born into.', '<a href="../joining/#part-7">Many names are whole sentences, and you can take some of them apart in the lesson on how words grow together.</a> <a href="../family-words/">Who belongs to a family is in the lesson about family.</a>'], q: 'The yard was described by Samuel Johnson in the 1890s. The proverb is from the collection of Oyekan Owomoyela, and Michael Ajadi explains that the house in it is the family.' },
  { id: 'gecko', h: 'And who else lives in yours?', before: ['Not everybody who lives in a house is a person. Two animals have their names from it.'], at: [moments('gecko', M.gecko)], after: ['The other one is the pigeon. Many people keep pigeons at home, so this is the bird of the house. <a href="../creatures/#names-that">In the lesson about animals you can find more names that say something, such as those of the spider and the moth.</a>'], more: [grows(HISTORY, 'eyele')] },
  { id: 'build', h: 'Builder and burglar', before: ['Two people are also named after the house, or rather after what they do to it. Listen carefully, because their names differ only in one vowel. In writing, the difference is a dot.'], at: [moments('build', M.build)], after: ['Both names are made in the same way: “build a house” or “empty a house” is said twice, and then it means somebody who does this again and again. <a href="../after-the-verb/#part-5">Singers, fishermen and writers get their names in another way.</a>'], q: 'The names are from Wiktionary.' },
  { id: 'hat', h: 'The tallest house', before: ['The last house is the tallest. Its name does not say who lives there, but what happens to you when you look at it.'], at: [moments('hat', M.hat), grows(HISTORY, 'hatfall')] },

  { part: 5, h: 'Where is the book?', p: ['You can now tell from one letter whether a thing is on its way or already there, and here you need that. Somebody has moved the book again. If the place begins with {s}, take the book there. If it begins with {l} or {n}, the book is there already, but you have to find it in the dark.'] },
  { id: 'seek', at: [look('house', 'data-mode="seek" role="group" aria-label="A house at night, and six places to look"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'], after: ['To practise this, play <a href="../../topics/?t=where&amp;l=2">four games about where things are</a>. For a small child there are <a href="../../topics/?t=where">easier ones</a>.'] }
];
const HEAR = (id, yo, en) => { const w = k(id, en, yo); return `<li>${prose(w.say ? `[[${yo}|kit:${id}]]` : `{${yo}}`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => HEAR(...x)).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Words for the house</h2><p>People often type these words without the marks: ile, nile, ninu, lori, labe.</p></div>
<div class="names">
${list('Rooms and walls', [['ile_home', 'ilé', 'house, home'], ['yara_room', 'yàrá', 'room'], ['yara_igbalejo_living_room', 'yàrá ìgbàlejò', 'living room'], ['ile_idana_kitchen', 'ilé ìdáná', 'kitchen'], ['ilekun_door', 'ilẹ̀kùn', 'door'], ['ferese_window', 'fèrèsé', 'window'], ['ile_land', 'ilẹ̀', 'ground, floor']])}
${list('Things in it', [['tabili_table', 'tábìlì', 'table'], ['aga_chair', 'àga', 'chair'], ['ibusun_bed', 'ibùsùn', 'bed'], ['irori_pillow', 'ìrọ̀rí', 'pillow'], ['kokoro_key', 'kọ́kọ́rọ́', 'key'], ['aago_clock', 'aago', 'clock'], ['digi_mirror', 'dígí', 'mirror'], ['ero_amohunmaworan_television', 'ẹ̀rọ amóhùnmáwòrán', 'television']])}
${list('Where, and what you do', [['lori_atop', 'lórí', 'on'], ['ninu_inside', 'nínú', 'in'], ['labe_under', 'lábẹ́', 'under'], ['nita_outside', 'níta', 'outside'], ['nibe_there', 'níbẹ̀', 'there'], ['si_open', 'ṣí', 'to open'], ['pade_shut', 'padé', 'to shut'], ['gba_sweep', 'gbá', 'to sweep'], ['jokoo_sit', 'jókòó', 'to sit']])}
</div>
</section>`;
const TOC = [['Somebody is at the door.', 'What a visitor says at the door, and what happens without it.', 'Door'], ['Put the book away.', 'On, under, in and outside, and the letter that changes.', 'Place'], ['A day’s work in the house.', 'Sweeping, putting out the lamp, and “there is” and “there is not”.', 'Work'], ['Who lives there?', 'Names made with {ilé}: nest, school, palace, family and more.', 'Whose'], ['Where is the book?', 'Practice: read the place, and find the book.', 'Find']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'at-home/', title = 'House and home in Yorùbá';
const desc = 'House and home in Yorùbá are both ilé. At home is nílé. Take Father home, answer the door, put things on, under and in others, and hear the rooms and furniture.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ilé', 'nílé', 'lórí', 'nínú', 'lábẹ́', 'níta'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'House and home', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: ilé, in, on, under</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${['../brother-sister/', '../thank-you-2/'].map((d) => `<link rel="stylesheet" href="${d}page.css">`).join('\n')}
<link rel="stylesheet" href="../looks/looks.css">
<link rel="stylesheet" href="../body/page.css">
<link rel="stylesheet" href="../feelings/page.css">
<link rel="stylesheet" href="../greetings/page.css">
<link rel="stylesheet" href="../looks/opening.css">
<link rel="stylesheet" href="page.css">
<link rel="stylesheet" href="../looks/wide.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>${prose('House and home are the same word, [[ilé|kit:ile_home]].')}</p>
<p class="aloud">${prose('{Bàbá ń lọ sí ilé.}')}</p>
<p>Father is going home.</p>
<p>Take him there, and watch the small word in front of the house.</p>
</section>
<div class="first-wall" id="road">${look('road', 'role="group" aria-label="Father on the road, and his house"')}
${tells('road-tells', ROAD_P)}</div>
<section class="part" id="idea">
<div class="answer opening"><h2>Home is where you come back to</h2>
<p>You used two small words for the house, one for Father on his way and one for Father at home. The difference between being away and being home matters to people, and there is a saying about it:</p></div>
<p class="verse"><span lang="yo">${s('Àjò kì í dùn kónílé má relé', '').yo}</span> No journey is so nice that the owner of the house does not go home.</p>
<div class="answer"><p>In a sentence Yorùbá shows each time on which side of the journey you are: ${prose('{sí}')} is for going somewhere, and ${prose('{ní}')} is for being there.</p>
<p>${prose('So “at home” is {ní ilé}, or in one word {nílé}: [[Mo wà ní ilé.|ex:21ad628e]] “I am at home.” This sentence can even clear you of blame. A proverb says that {Ilé-ni-mo-wà}, “I-was-at-home”, is never the guilty one, because somebody who stayed at home cannot have done it.')}</p>
<p>You will need the two small words all through this lesson: when a visitor comes to the door, when you put things away, and when you look for something in the dark.</p>
<p class="quiet">The first saying is from Wiktionary, and the second is from the collection of Oyekan Owomoyela.</p></div>
</section>
NAMES
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${prose(b)}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../joining/">How Yorùbá words grow together</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../in-colour/">Colours in Yorùbá</a> <a href="../creatures/">Animals in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../body/">Body parts in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, places: PLACES, seek: SEEK, road: ROAD, whose: WHO, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/at-home/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

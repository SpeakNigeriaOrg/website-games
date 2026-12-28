// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/verb-noun-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/after-the-verb/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/after-the-verb/build.mjs --check    changes nothing; fails if anything is out of date
import assert from 'node:assert/strict';
import { parse } from '../thank-you-2/tune.js';
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, K, X, cut, k, s, sent, line, row, made, J, yo, prose, ps, quiet, tells, tabs, moments, cloths, plain, block, known } = kit('verb-noun-forms.md');

// ---- the pieces. A verb is written here as it is by itself; `ka`, `kọ` and `fọ` in front of a noun stand in the middle of the voice
const V = { read: k('ka_read', 'to read', 'kà'), write: k('ko_write', 'to write', 'kọ'), sing: k('ko_recite', 'to sing', 'kọ'), wash: k('fo_wash', 'to wash', 'fọ̀'), do: k('se_to_do', 'to do', 'ṣe'), eat: s('jẹ', 'to eat'), learn: s('kọ́', 'to learn'), tell: { ...s('pa', 'to tell') }, kill: k('pa_kill', 'to kill', 'pa') };
const N = { book: s('ìwé', 'book', { say: cut('73327ae0', 6) }), thing: k('ohun_thing', 'thing', 'ohun'), work: s('iṣẹ́', 'work'), song: k('orin_song', 'song', 'orin'), clothes: k('aso_cloth', 'clothes', 'aṣọ'), proverb: s('òwe', 'proverb') };
const as = (w, en) => ({ ...w, en }), ka = s('ka', 'read', { say: cut('73327ae0', 5) }), ko = as(V.write, 'write'), je = as(V.eat, 'eat'), fo = s('fọ', 'wash', { say: cut('465d0445', 3) }), letter_ = s('lẹ́tà', 'letter', { say: cut('f751b38f', 3) }), whole = (r, say) => ({ ...r, say });

// ---- the top of the page: what is in her hands
const T = (id, name, r, p) => ({ id, name, row: r, p });
const HANDS = {
  eat: { t: 'Eating', usual: T('thing', 'food', made(row('', je, N.thing), 'jẹun', 'to eat'), ['[[jẹun|kit:jeun_eat]] turns out to be two words said together: {jẹ}, “eat”, and {ohun}, “thing”. It means “eat something”. You say it when you do not say what the food is.']), things: [
    T('yam', 'yam', row('To eat yam.', je, k('isu_yam', 'yam')), ['Now you know what she is eating, so you say {iṣu}, “yam”, where you said {ohun}, “thing”, before. That is why only {jẹ} is left in [[Mo fẹ́ jẹ iṣu.|ex:b92ba7e7]]']), T('rice', 'rice', row('To eat rice.', je, k('iresi_rice', 'rice')), ['[[Mo fẹ́ràn láti jẹ ìrẹsì.|ex:daf15c01]] “I like eating rice.”']), T('pounded', 'pounded yam', row('To eat pounded yam.', je, k('iyan_pounded_yam', 'pounded yam')), ['{iyán} is yam that has been boiled and pounded until it is smooth.'])] },
  wash: { t: 'Washing', usual: T('clothes', 'clothes', made(row('', fo, N.clothes), 'fọṣọ', 'to wash clothes'), ['{aṣọ} is “clothes”. {fọ aṣọ}, “wash clothes”, is said as one word, {fọṣọ}: to do the laundry.']), things: [
    T('teeth', 'teeth', row('To brush your teeth.', fo, k('eyin_tooth', 'teeth')), ['When she washes something else, that word stands where {aṣọ} was. Brushing your teeth uses the same verb, {fọ̀}, to wash. [[A gbọ́dọ̀ máa fọ eyín wa lẹ́ẹ̀mejì lójúmọ́.|ex:465d0445]] “We need to brush our teeth twice daily.”']), T('sole', 'the sole of a foot', row('To wash the soles of your feet.', fo, s('àtẹ́lẹsẹ̀', 'sole')), ['[[Mo fọ àtẹ́lẹsẹ̀ mi lẹ́yìn eré.|ex:83408788]] “I washed the soles of my feet after playing.”'])] },
  write: { t: 'Writing', usual: T('pad', 'paper', made(row('', ko, as(N.book, 'paper')), 'kọ̀wé', 'to write'), ['{ìwé} is “paper” as well as “book”. {kọ̀wé} is “write paper”. You say it when you do not say what she is writing.']), things: [
    T('letter', 'a letter', whole(row('To write a letter.', ko, letter_), cut('f751b38f', 2, 3)), ['[[Mo fẹ́ kọ lẹ́tà sí ọ̀rẹ́ mi.|ex:f751b38f]] “I want to write a letter to my friend.”']), T('name', 'a name', row('To write a name.', ko, s('orúkọ', 'name')), ['[[Mo kọ orúkọ mi sí àtẹ́lẹwọ́ mi.|ex:143f5b4c]] “I wrote my name on my palm.”'])] },
  read: { t: 'Reading', usual: T('book', 'a book', made(whole(row('', ka, N.book), cut('73327ae0', 5, 6)), 'kàwé', 'to read'), ['{ka} is “read” and {ìwé} is “book”, and together they are {kàwé}. Although there is a book in it, {kàwé} only says that she is reading. It can also mean “to study”.']), things: [
    T('letter', 'a letter', row('To read a letter.', ka, letter_), ['Now you say what she is reading: {lẹ́tà}, “letter”. It stands where {ìwé} was, so {ìwé} is no longer said.']),
    T('bible', 'the Bible', row('To read the Bible.', ka, s('Bíbélì', 'Bible')), ['The Bible is a book too, but here you are naming it, so {Bíbélì} replaces {ìwé}.']),
    T('news', 'a newspaper', row('To read a newspaper.', ka, N.book, s('ìròyìn', 'news')), ['A newspaper is {ìwé ìròyìn}, “paper of news”. Here {ìwé} is part of a longer name, so it is not joined to the verb.'])] }
};
const HANDS_T = Object.entries(HANDS).flatMap(([key, h]) => [h.usual, ...h.things].map((t) => ({ key: `${key}-${t.id}`, t: t.name, rows: [t.row], p: t.p })));

// ---- two questions
const I = s('mò', 'I'), going = k('n_is', 'now'), reads = as(ka, 'read');
for (const t of ['Kí ni ìwọ ń ṣe', 'Kí ní ò ń kà', 'mò ń kàwé', 'mò ń ka ìwé', 'mò ń ka Bíbélì', 'mò ń ka ìwé ìròyìn']) s(t, '');
const Q = { doing: { key: 'doing', t: yo('Kí ni ìwọ ń ṣe?') + ' What are you doing?' }, what: { key: 'what', t: yo('Kí ní ò ń kà?') + ' What are you reading?' } };
const ASK = { doing: row('I am reading.', I, going, s('kàwé', 'read')), what: [row('I am reading a book.', I, going, reads, N.book), row('I am reading the Bible.', I, going, reads, s('Bíbélì', 'Bible')), row('I am reading a newspaper.', I, going, reads, as(N.book, 'paper'), s('ìròyìn', 'news'))], things: [{ id: 'book', name: 'a book' }, { id: 'bible', name: 'the Bible' }, { id: 'news', name: 'a newspaper' }],
  says: { what: { yes: 'Yes. He asked what she was reading, and she told him.', no: 'No. If he had asked that, she would only have said that she is reading. But she has said what she is reading.' }, doing: { yes: 'Yes. He asked what she was doing, so she did not say what she was reading.', no: 'No. If he had asked that, she would have to say what she is reading. But she has only said that she is reading.' } } };

// ---- pictures in which the reader does what the words say
const M = {
  loose: [
    { t: 'Good work', pic: 'star', act: 'Give him the star', undo: 'Touch it to do it again', blank: 4, row: sent('84057377', 'You did a good job.', ['you', 'do', 'work', 'that is', 'good']), p: ['To work is {ṣiṣẹ́}, made from {ṣe}, “do”, and {iṣẹ́}, “work”. Here she describes the work: it is good, {tó dára}. The description belongs to {iṣẹ́}, so {iṣẹ́} has to be a separate word, and you say {ṣe iṣẹ́}.'] },
    { t: 'Breakfast', pic: 'morning', act: 'Lift the sun', undo: 'Touch it to do it again', blank: 4, row: sent('898088a5', 'I have eaten my breakfast.', ['I', 'already', 'eat', 'food', 'of morning', 'my']), p: ['Breakfast is “food of the morning”, and here it is “my breakfast”. Because she says which food she ate, she uses {jẹ} with {oúnjẹ} and not {jẹun}.'] },
    { t: 'To the front', pic: 'front', act: 'Carry the song to the front', undo: 'Touch it to do it again', blank: 0, row: line('orin ni Adé kọ', 'It was a song that Ade sang.', as(N.song, 'song'), 'it is', 'Ade', { ...V.sing, en: 'sing' }), p: ['To stress a word, you move it to the front of the sentence and put {ni} behind it. The song is then no longer next to the verb, so the two cannot be joined, and {kọ} is a word of its own. <a href="../first/">More about moving a word to the front.</a>', 'The question {Kí ní ò ń kà?} is built in the same way: {kí}, “what”, is at the front, and {kà} is by itself at the end.'] }
  ],
  middle: [
    { t: 'It robs them', pic: 'rob', act: 'Bring in the people whose bag it is', undo: 'Touch it to do it again', shut_: { yo: s('jalè', '').yo, en: 'to steal', noun: s('olè', '').yo, nounEn: 'thief' }, row: line('jà wọ́n lólè', 'to rob them', 'fight', 'them', 'thief'), p: ['{jalè} only says that somebody steals, here the dog. When you add the people, {wọ́n}, “them”, takes the place directly after the verb. {olè} moves behind it and gets {ní}: {jà wọ́n lólè}, to rob them.', 'To say what was stolen, you use the verb {jí}: {jí owó}, to steal money.'] },
    { t: 'It reminds me', pic: 'photo', act: 'Give her the picture', undo: 'Touch it to do it again', shut_: { yo: s('rántí', '').yo, en: 'to remember', noun: s('etí', '').yo, nounEn: 'ear' }, row: line('rán mi létí', 'to remind me', 'send', 'me', 'at the ear'), p: ['{rántí}, to remember, is made of {rán}, “to send”, and {etí}, “ear”. To remind somebody is {rán} … {létí}, with the person in the middle: {rán mi létí}, to remind me.', '[[Àwòrán yìí rán mi létí ìgbà èwe mi.|ex:cb94dd0b]] “This picture reminds me of my childhood.”'] }
  ],
  who: [
    { t: 'They call me', pic: 'call', act: 'Let the name reach him', undo: 'Touch it to do it again', row: line('wọ́n dárúkọ mi', 'They mentioned me.', 'they', 'call the name', { yo: 'mi', en: 'of me' }), p: ['{dárúkọ}, to mention, has {orúkọ}, “name”, in it. Here the person is the owner of the name, and an owner always comes after the thing that is owned: {orúkọ mi} is “my name”. So {mi} stands at the end, and nothing has to move.'] }
  ],
  far: [
    { t: 'Ruling', pic: 'crown', act: 'Put the crown on him', undo: 'Touch it to do it again', row: made(row('To eat king.', V.eat, k('oba_king', 'king', 'ọba')), 'jọba', 'to become king, to reign'), p: ['Nobody eats a king here. {jẹ} is “to eat”, but in some words it means to have or to experience something. With {ayé}, “life”, it makes {jayé}, to enjoy life. With {ìyà}, “suffering”, it makes {jìyà}, to suffer.'] },
    { t: 'Blinking', pic: 'blink', act: 'Close his eyes', undo: 'Open his eyes again', row: made(row('To break the eye.', s('ṣẹ́', 'to break'), k('oju_eye', 'eye', 'ojú')), 'ṣẹ́jú', 'to blink'), p: ['{ṣẹ́} is to break. When you blink, your sight is broken off for a moment. The word for a minute, {ìṣẹ́jú}, is made from this verb.'] },
    { t: 'Deciding', pic: 'decide', act: 'Pull the talk to its end', undo: 'Touch it to do it again', row: made(row('To end the mouth.', s('pin', 'to end'), k('enu_mouth', 'mouth', 'ẹnu')), 'pinnu', 'to decide'), p: ['{ẹnu}, “mouth”, stands for the talking here. When people decide something, the talking has come to an end.'] }
  ],
  people: [
    { t: 'A singer', pic: 'singer', act: 'Give her the song', undo: 'Touch it to do it again', row: made(row('Someone who sings songs.', s('a', 'one who'), V.sing, N.song), 'akọrin', 'a singer'), p: ['{kọrin} is to sing. With {a} in front it becomes a noun for the person who does it.'] },
    { t: 'A fisherman', pic: 'fisher', act: 'Help him pull in the fish', undo: 'Touch it to do it again', row: made(row('Someone who kills fish.', s('a', 'one who'), V.kill, s('ẹja', 'fish')), 'apẹja', 'a fisherman'), p: ['{pẹja} is to fish. {pa} is “to kill” here. There is another verb {pa}, “to tell”, as in {pòwe}, to tell a proverb.'] },
    { t: 'A writer', pic: 'writer', act: 'Write to the end of the line', undo: 'Touch it to do it again', row: made(row('Someone who writes.', s('a', 'one who'), V.write, as(N.book, 'paper')), 'akọ̀wé', 'a clerk, a writer'), p: ['The clerk in an office is an {akọ̀wé}, and so is a writer.'] }
  ]
};

// ---- slowly and fast; and words under a cloth
const u = (yo_, en) => s(yo_, en), a_ = u('a', 'one who'), i_ = u('ì', '');
const HISTORY = {
  kawe: J(u('kàwé', 'to read'), [as(ka, 'to read'), N.book], [2]), sise: J({ ...u('ṣiṣẹ́', 'to work'), say: cut('f4ff4e00', 2) }, [V.do, N.work], [2]), korin: J({ ...u('kọrin', 'to sing'), say: K('korin_sing') }, [V.sing, N.song], [2]), powe: J(u('pòwe', 'to tell a proverb'), [V.tell, N.proverb], [2]),
  kowe: J(u('kọ̀wé', 'to write'), [V.write, N.book], [2]), kowe2: J(u('kọ́wé', 'to study'), [V.learn, N.book], [2], { lost: true }),
  iwe: J(u('ìwé', 'book, paper'), [i_, u('wé', 'to bind, to wrap')], [1], { loses: true }),
  ise: J(u('òṣìṣẹ́', 'a worker'), [u('ò', 'one who'), as(V.do, 'to do'), N.work], [1, 2.5], { loses: true }), akeko: J(u('akẹ́kọ̀ọ́', 'a student'), [a_, V.learn, u('ẹ̀kọ́', 'lesson')], [1, 2.5], { loses: true }), atawe: J(u('atàwé', 'a bookseller'), [a_, u('tà', 'to sell'), N.book], [1, 2.5], { loses: true }), omuti: J(u('ọ̀mùtí', 'a drinker'), [u('ọ̀', 'one who'), k('mu_to_drink', 'to drink', 'mu'), u('ọtí', 'alcohol')], [1, 2.5], { loses: true })
};

// ---- the words that the reader sorts. [word, English, verb, its English, thing, its English, group of the thing, how far (0 1 2), opens (1 yes, 0 no, none: we do not know), sounds, a note]
const G = { iwe: { yo: 'ìwé', t: 'book, paper' }, ile: { yo: 'ilẹ̀', t: 'the ground' }, body: { t: 'A part of the body' }, place: { t: 'A place' }, said: { t: 'Something you say or sing' }, food: { t: 'Food, water and fire' }, hand: { t: 'Something you can hold or catch' }, done: { t: 'Something you do' }, life: { t: 'What life brings you' } };
const F = (w, en, v, ven, n, nen, g, far, open, snd = {}, note) => ({ id: w, yo: s(w, en).yo, en, of: [{ ...s(v, ven), ...(snd.v ? { say: K(snd.v) } : {}) }, { ...(snd.n ? k(snd.n, nen, n) : s(n, nen)) }], g, far, open, ...(snd.w ? { say: K(snd.w) } : {}), ...(note ? { note } : {}) });
const pa = ['pa', 'to tell'], se = ['ṣe', 'to do'], je_ = ['jẹ', 'to eat'], dv = { v: 'se_to_do' };
const WORDS = [
  F('kàwé', 'to read, to study', 'kà', 'to read', 'ìwé', 'book', 'iwe', 0, 1, { v: 'ka_read' }), F('kọ̀wé', 'to write', 'kọ', 'to write', 'ìwé', 'book', 'iwe', 0, undefined, { v: 'ko_write' }), F('kọ́wé', 'to study', 'kọ́', 'to learn', 'ìwé', 'book', 'iwe', 0, undefined), F('tàwé', 'to sell books', 'tà', 'to sell', 'ìwé', 'book', 'iwe', 0, undefined), F('tẹ̀wé', 'to print', 'tẹ̀', 'to press', 'ìwé', 'book', 'iwe', 1, undefined, { v: 'te_press' }), F('mọ̀wé', 'to be clever, educated', 'mọ̀', 'to know', 'ìwé', 'book', 'iwe', 1, undefined, { v: 'mo_know' }),
  F('kọrin', 'to sing', 'kọ', 'to sing', 'orin', 'song', 'said', 0, 1, { v: 'ko_recite', n: 'orin_song', w: 'korin_sing' }), F('pòwe', 'to tell a proverb', ...pa, 'òwe', 'proverb', 'said', 0, undefined), F('pàlọ́', 'to tell a folktale', ...pa, 'àlọ́', 'folktale', 'said', 0, undefined), F('pìtàn', 'to tell a story', ...pa, 'ìtàn', 'story', 'said', 0, undefined), F('parọ́', 'to tell a lie', ...pa, 'irọ́', 'lie', 'said', 0, undefined), F('pariwo', 'to make a noise', ...pa, 'ariwo', 'noise', 'said', 0, undefined), F('pidán', 'to do magic', ...pa, 'idán', 'magic', 'done', 1, undefined), F('pàṣẹ', 'to command', ...pa, 'àṣẹ', 'authority', 'said', 1, undefined),
  F('sọ̀rọ̀', 'to talk', 'sọ', 'to say', 'ọ̀rọ̀', 'word', 'said', 0, 1, { v: 'so_say', n: 'oro_word', w: 'soro_talk' }), F('gbàdúrà', 'to pray', 'gbà', 'to take', 'àdúrà', 'prayer', 'said', 1, undefined, { v: 'gba_to_take' }), F('gbààwẹ̀', 'to fast', 'gbà', 'to take', 'ààwẹ̀', 'a fast', 'done', 1, undefined, { v: 'gba_to_take' }),
  F('ṣiṣẹ́', 'to work', ...se, 'iṣẹ́', 'work', 'done', 0, 1, dv), F('ṣeré', 'to play', ...se, 'eré', 'play', 'done', 0, undefined, { ...dv, n: 'ere_game', w: 'sere_play' }), F('ṣèlérí', 'to promise', ...se, 'ìlérí', 'promise', 'said', 0, undefined, dv), F('ṣàlàyé', 'to explain', ...se, 'àlàyé', 'explanation', 'said', 0, undefined, dv), F('ṣàwàdà', 'to joke', ...se, 'àwàdà', 'joke', 'said', 0, undefined, dv), F('ṣètò', 'to organise', ...se, 'ètò', 'arrangement', 'done', 0, undefined, dv), F('ṣọdẹ', 'to hunt', ...se, 'ọdẹ', 'a hunt', 'done', 0, undefined, dv), F('ṣèlú', 'to govern', ...se, 'ìlú', 'town', 'place', 1, undefined, dv, 'Literally: to do the town.'),
  F('jẹun', 'to eat', ...je_, 'ohun', 'thing', 'food', 0, 1, { n: 'ohun_thing', w: 'jeun_eat' }), F('jayé', 'to enjoy life', ...je_, 'ayé', 'life, world', 'life', 1, undefined, { n: 'aye_world' }), F('jìyà', 'to suffer', ...je_, 'ìyà', 'suffering', 'life', 1, undefined), F('jèrè', 'to earn', ...je_, 'èrè', 'reward', 'life', 1, undefined), F('jọba', 'to reign', ...je_, 'ọba', 'king', 'life', 2, undefined, { n: 'oba_king' }), F('gbádùn', 'to enjoy', 'gbé', 'to carry', 'adùn', 'sweetness', 'life', 1, undefined, { v: 'gbe_put' }, 'Literally: to carry sweetness.'),
  F('mutí', 'to drink alcohol', 'mu', 'to drink', 'ọtí', 'alcohol', 'food', 0, undefined, { v: 'mu_to_drink' }), F('pọnmi', 'to fetch water', 'pọn', 'to fetch', 'omi', 'water', 'food', 0, 1, { n: 'omi_water' }), F('dáná', 'to cook', 'dá', 'to make', 'iná', 'fire', 'food', 1, undefined, { n: 'ina_fire', w: 'dana_cook' }, 'Literally: to make a fire. It is the ordinary word for cooking.'), F('paná', 'to put out a fire', 'pa', 'to kill', 'iná', 'fire', 'food', 1, 1, { v: 'pa_kill', n: 'ina_fire', w: 'pana_extinguish_fire' }, 'Literally: to kill the fire. You can say it of a lamp too.'), F('pẹja', 'to fish', 'pa', 'to kill', 'ẹja', 'fish', 'hand', 0, undefined, { v: 'pa_kill' }),
  F('gégi', 'to cut wood', 'gé', 'to cut', 'igi', 'tree', 'hand', 0, 1, { v: 'ge_cut' }), F('fọṣọ', 'to wash clothes', 'fọ', 'to wash', 'aṣọ', 'clothes', 'hand', 0, 1, { n: 'aso_cloth' }), F('náwó', 'to spend money', 'ná', 'to spend', 'owó', 'money', 'hand', 0, 1, { v: 'na_spend', n: 'owo_money' }),
  F('sáré', 'to run', 'sá', 'to run', 'eré', 'a race', 'done', 0, 1, { w: 'sare_run' }), F('jagun', 'to wage war', 'jà', 'to fight', 'ogun', 'war', 'done', 0, 1), F('ránṣẹ́', 'to send a message', 'rán', 'to send', 'iṣẹ́', 'work, errand', 'done', 1, undefined, { v: 'ran_send' }), F('sunkún', 'to cry', 'sun', 'to cry', 'ẹkún', 'tears', 'done', 0, 1, { v: 'sun_to_cry', w: 'sunkun_weep' }), F('rẹ́rìn-ín', 'to laugh', 'rín', 'to laugh', 'ẹ̀rín', 'a laugh', 'done', 0, 1, { v: 'rin_laugh', n: 'erin_smile', w: 'rerin-in_laugh' }),
  F('gbálẹ̀', 'to sweep', 'gbá', 'to sweep', 'ilẹ̀', 'the ground', 'ile', 0, 1, { v: 'gba_sweep', n: 'ile_land' }), F('kúnlẹ̀', 'to kneel', 'kún', 'to kneel', 'ilẹ̀', 'the ground', 'ile', 0, undefined, { n: 'ile_land' }), F('balẹ̀', 'to land', 'bà', 'to land', 'ilẹ̀', 'the ground', 'ile', 0, undefined, { n: 'ile_land' }), F('ṣẹlẹ̀', 'to happen', 'ṣẹ', 'to happen', 'ilẹ̀', 'the ground', 'ile', 2, undefined, { n: 'ile_land' }),
  F('kọ́lé', 'to build a house', 'kọ́', 'to build', 'ilé', 'house', 'place', 0, 1, { n: 'ile_home' }), F('wọlé', 'to go in', 'wọ̀', 'to enter', 'ilé', 'house', 'place', 0, undefined, { n: 'ile_home' }), F('jáde', 'to go out', 'já', '', 'òde', 'outside', 'place', 0, 0, {}, 'We have not found out what já means here.'),
  F('tọ́jú', 'to look after', 'tọ́', 'to raise', 'ojú', 'eye, face', 'body', 2, 0, { n: 'oju_eye' }), F('ṣẹ́jú', 'to blink', 'ṣẹ́', 'to break', 'ojú', 'eye, face', 'body', 2, undefined, { n: 'oju_eye' }), F('pinnu', 'to decide', 'pin', 'to come to an end', 'ẹnu', 'mouth', 'body', 2, undefined, { n: 'enu_mouth' }), F('rántí', 'to remember', 'rán', 'to send', 'etí', 'ear', 'body', 2, 1, { v: 'ran_send', n: 'eti_ear', w: 'ranti_remember' }, 'When you remind somebody, the two parts are said separately. That is in part 5.'), F('rọra', 'to be careful', 'rọ̀', 'to be soft', 'ara', 'body', 'body', 2, undefined, { v: 'ro_soft', n: 'ara_body' }, 'Literally: to make your body soft.'), F('gbéra', 'to set off', 'gbé', 'to lift', 'ara', 'body', 'body', 1, undefined, { v: 'gbe_put', n: 'ara_body' }, 'Literally: to lift your body. You can also say it of an aeroplane taking off.')
];
// what the page says about the voice has to be true of every word on it: a high verb stays high, and otherwise the thing gives its first height to the verb
const tones = (t) => parse(t).flatMap((w) => w.letters).filter((l) => l.tone !== undefined && /[aeioun]/i.test(l.c)).map((l) => l.tone);
for (const w of WORDS) { const [v] = tones(w.of[0].yo), [n] = tones(w.of[1].yo), [f] = tones(w.yo); assert.equal(f, v === 2 ? 2 : n, `${w.yo}: the voice does not do what the page says`); assert(G[w.g], w.yo); }
const group = (key, name) => { const m = new Map(); for (const w of WORDS) { const id = key(w); m.set(id, [...(m.get(id) ?? []), w]); } return [...m].map(([id, l]) => ({ ...name(id, l), ids: l.map((w) => w.id) })); }, big = (l) => l.sort((a, b) => b.ids.length - a.ids.length), verbs = big(group((w) => w.of[0].yo + '|' + w.of[0].en, (_, l) => ({ yo: l[0].of[0].yo, t: l[0].of[0].en }))), many = verbs.filter((q) => q.ids.length > 1), lone = verbs.filter((q) => q.ids.length === 1);
const ORDERS = { verb: [...many, { t: 'Verbs that you see only once here', ids: lone.flatMap((q) => q.ids) }], thing: Object.entries(G).map(([g, h]) => ({ ...h, ids: WORDS.filter((w) => w.g === g).map((w) => w.id) })), far: ['Easy to guess from the two words', 'Harder to guess', 'Very hard to guess'].map((t, i) => ({ t, ids: WORDS.filter((w) => w.far === i).map((w) => w.id) })), opens: [['People also say the two words separately', 1], ['It is always one word', 0], ['We have not found out yet', undefined]].map(([t, o]) => ({ t, ids: WORDS.filter((w) => w.open === o).map((w) => w.id) })) };
for (const [o, l] of Object.entries(ORDERS)) assert.deepEqual(l.flatMap((q) => q.ids).sort(), WORDS.map((w) => w.id).sort(), o);

// ---- words that the reader has not seen, and pictures
const by = (w) => { const f = WORDS.find((x) => x.id === s(w, '').yo); assert(f, w); return { yo: f.yo, en: f.en, of: f.of, ...(f.say ? { say: f.say } : {}) }; };
const COLD = { water: by('pọnmi'), wood: by('gégi'), house: by('kọ́lé'), sweep: by('gbálẹ̀'), wash: by('fọṣọ'), fish: by('pẹja'), fire: by('paná'), sell: by('tàwé') }, COLD_ORDER = ['fish', 'house', 'sell', 'water', 'fire', 'sweep', 'wood', 'wash'];

const look = (n, w) => `<div class="look"${w ? ` id="w-${w}"` : ''} data-scene="${n}"${w ? ` data-word="${w}"` : ''}></div>`, pair = (n, ...w) => `<div class="pairs">${w.map((x) => look(n, x)).join('')}</div>`, qs = (l) => `<div class="answer"><div class="tabs">${l.map((q) => `<button type="button" aria-pressed="false" data-k="${q.key}">${q.t}</button>`).join('')}</div></div>`;
const field = `<div class="answer">${tabs([{ key: 'verb', t: 'By the verb' }, { key: 'thing', t: 'By the noun' }, { key: 'far', t: 'By how easy it is to guess' }, { key: 'opens', t: 'By whether it separates' }], 'field-tabs').replace(/^<div class="answer">|<\/div>$/g, '')}</div>
<div id="field"><ul class="nofield">${WORDS.map((w) => `<li>${yo(w.yo)} ${w.en}</li>`).join('')}</ul></div>`;
const PAGE = [

  { part: 1, h: 'When you do not say what', p: ['In English you can say “I am eating” and stop there. Nobody knows yet what you are eating, and the sentence is still finished. Yorùbá does not leave that empty. There you say “I am eating something”, and “eat something” has become one word, {jẹun}.', 'With other verbs you do not say “something”. You say the thing that usually goes with the verb. For reading that is a book, as you saw: {ka} and {ìwé} make {kàwé}. For washing it is clothes. For singing it is a song, {orin}: {kọ} is “sing”, and “sing a song” is {kọrin}.', 'So {kọrin} is what you say for “she is singing”, even if you do not mean any song in particular. We will call {ohun}, {ìwé}, {aṣọ} and {orin} the usual words of their verbs. When you learn a new verb, it helps to learn its usual word with it.'] },
  { id: 'general', at: [], q: 'Some textbooks of Yorùbá explain this for {jẹun}. We have not found one that explains it for all these verbs together, so that explanation is ours.' },

  { part: 2, h: 'When you do say what', p: ['When she got the yam, {iṣu} took the place of {ohun}. The place directly after the verb has room for the usual word or for the one you name, but not for both. So before you answer a question, listen to whether somebody wants to know what you are eating or reading, or only what you are doing.'] },
  { id: 'ask', h: 'What does he want to know?', before: ['The girl is reading, and her little brother is standing at the door. Let him ask, and listen to what she says. Then give her something else to read and let him ask again.'], at: [`<div class="asking">${qs([Q.doing, Q.what])}${look('ask')}</div>`], after: ['When he asks what she is doing, her answer is always {Mò ń kàwé}, whatever she is reading. When he asks what she is reading, she has to name it.', '{kà} has a low tone at the end of his second question. In front of a noun its tone rises to the middle: {ka ìwé}. Many Yorùbá verbs with a low tone do this.'] },
  { id: 'guess', h: 'Now you hear only the answer', before: ['She has answered him. What did he ask?'], at: [`<div class="asking">${look('ask').replace('data-scene', 'data-guess data-scene')}${qs([Q.doing, Q.what])}<div class="answer"><p class="says" aria-live="polite"></p><button type="button" class="next" hidden>Another answer</button></div></div>`], q: 'Both questions are from the textbook Yorùbá Yé Mi. She answers with sentences like the ones there, and we put the Bible and the newspaper into them. None of them is recorded whole yet.' },

  { part: 3, h: 'How the two words are joined', p: ['A verb and its usual word are said together so often that they have become one word, and something is lost on the way. {ka} ends in a vowel and {ìwé} begins with one. In {kàwé} only one of those two vowels is left.'] },
  { id: 'join', h: 'Slowly and fast', before: ['Move the slider, or touch the planks, and watch the letters and their marks.'], at: [pair('hinge', 'kawe', 'sise', 'korin', 'powe')], after: ['In {ṣiṣẹ́} the vowel of {ṣe} is dropped. In {kàwé} it is the first vowel of {ìwé}. You cannot always tell beforehand which one it will be. The tones are easier, because they follow a rule in every word on this page. If the verb has a high tone, it stays high. If not, the verb takes the first tone of the noun. So in {kàwé} the {ì} is gone, but you can still hear its low tone on {kà}.'], q: 'We checked this rule against all the words further down. It is our own way of putting it.' },
  { id: 'kowe', h: 'Write or study?', before: ['{kọ} is “to write”, and {kọ́} is “to learn”. Both are often joined to {ìwé}.'], at: [pair('hinge', 'kowe', 'kowe2')], after: ['The letters are the same, and only the tone tells you which word it is. {kọ} has a mid tone, so it takes the low tone at the beginning of {ìwé}: {kọ̀wé}, to write. {kọ́} has a high tone and keeps it: {kọ́wé}, to study.'] },
  { id: 'iwe', h: 'Why “to study” has a book in it', at: [cloths('iwe')], after: ['{ìwé} comes from {wé}, to bind or wrap: it is something that has been bound. It means a book, a sheet of paper or a letter, and also education. That is why {kàwé} can mean “to study”.'], q: 'The history of the word is from Wiktionary. ' },

  { part: 4, h: 'When the two words separate again', p: ['You say {ṣiṣẹ́} or {jẹun} when you do not say any more about the work or the food. As soon as you say more about the noun, or move it to the front of the sentence, the verb and the noun are two words again.'] },
  { id: 'loose', h: 'Say something about it', at: [moments('loose', M.loose)], after: ['This is not a strict rule. “To sing” is usually [[kọrin|kit:korin_sing]], but this speaker keeps the two words separate, although nothing more is said about the songs: [[Mo fẹ́ràn láti kọ orin.|ex:0c8e3d10]]'], q: 'The first two sentences are recorded whole. The third is from an article about words like these in the Journal of West African Languages.' },

  { part: 5, h: 'When a person needs the same place', p: ['So far only one word wanted the place directly after the verb. Now think of “to steal”. In Yorùbá that is {jalè}, and like {kàwé} it is two words said together: {jà}, “to fight”, and {olè}, “thief”. But somebody who steals usually steals from a person. Where do you put that person?', 'It is the same with {fọ́jú}, “to be blind”, which is {fọ́}, “to break”, and {ojú}, “eye”. How do you say who was blinded?', 'There is room for only one noun or pronoun directly after the verb. In {jalè} and {fọ́jú} that place is already taken. When you add a person, the person gets the place, and {olè} or {ojú} moves behind the person. A second noun cannot stand there by itself. It needs {ní} in front of it.'] },
  { id: 'middle', before: ['Pull the person into the picture, and watch what happens to the words.'], at: [moments('middle', M.middle)], after: ['You do not see {ní} as a separate word here, because it is joined to the noun. Before any vowel except “i”, {ní} is shortened to “l”. Its own vowel is gone, but its high tone stays and moves to the next vowel: {ní olè} becomes {lólè}, and {ní ojú} becomes {lójú}.', 'With {fọ́jú} it is the same: {fọ́ ọ lójú}, to blind him. Word for word that is “break him at the eye”.', 'Helping also puts the person in the middle, before {lọ́wọ́}, “at the hand”. <a href="../body/#help">Try it on the page about the body.</a> So do <a href="../feelings/#done">the ways of making somebody happy or sad</a>.'] },
  { id: 'second', h: 'The same rule with giving and stealing', before: ['This is not only true of words like {jalè}. Whenever two nouns or pronouns follow a verb in this way, the second one gets {ní}.'], at: [], after: ['[[Bàbá fún mi ní owó.|ex:dcf046f9]] “Father gave me money.” {mi}, “me”, is directly after {fún}, and {owó}, “money”, has {ní}.', '[[Ó tẹ̀ mí ní ìwé mọ́lẹ̀.|ex:a89ae14a]] “He stepped on my book.” Word for word: he stepped on me, at the book.', 'Sometimes you can choose. “They stole my bicycle” can be {Wọ́n jí kẹ̀kẹ́ mi}, with one noun and its owner after the verb. It can also be {Wọ́n jí mi ní kẹ̀kẹ́}, where “me” is directly after the verb and the bicycle has {ní}.'] },
  { id: 'who', h: 'When the person stays at the end', at: [moments('who', M.who)], q: '{jalè} and {fọ́jú} are explained on Wiktionary, and the bicycle is from D. Olatunbosun Oke’s study of the Yorùbá verb. {Wọ́n dárúkọ mi} we made from a sentence in Rowlands. Grammars describe this for single verbs. That it is one rule for all of these sentences is our own explanation.' },

  { part: 6, h: 'Words for people and for activities', p: ['English adds -er to “sing” to get “singer”. Yorùbá puts a vowel at the front, and it keeps the song: the word for a singer is made from “sing a song”. The word for the activity, “singing”, is made in the same way.'] },
  { id: 'people', h: 'Somebody who does it', at: [moments('people', M.people)] },
  { id: 'more-people', h: 'More people', how: 'Cloth with a seam is one word that was sewn together from older words. Touch it to lift the cloth, then touch an old word.', at: [cloths('ise', 'akeko', 'atawe', 'omuti')], after: ['The first vowel is not always {a}, as you can see in the words for a worker and a drinker.'] },
  { id: 'activity', h: 'Reading, singing and fishing as activities', before: ['To make the noun “reading”, you repeat the first consonant of the verb with a high {í}: {kà} becomes {kíkà}. What is being read goes in front of it: {ìwé kíkà}. Singing is {orin kíkọ}, and fishing is {ẹja pípa}. The verb and its noun are separate words again here.', '{jáde}, “to go out”, is not separated. Its noun is {jíjáde}.', 'A library is {ilé-ìkàwé}, a house for reading. {àkàwé} looks similar, but it means “a comparison”.'] },

  { part: 7, h: `${WORDS.length} words, and four ways to put them in order`, p: ['Many Yorùbá verbs are made in this way. Here are some that you will meet often.'] },
  { id: 'words', h: 'Move them yourself', before: ['Put them in order by the verb, then by the noun. Touch a word to open it, and touch one of its pieces to find everything else that has the same piece.'], at: [field], after: ['{pa}, “to tell”, is used with a story, a proverb or a lie. {ìwé} is used with verbs for reading, writing, selling, printing and knowing.', 'Some words look just the same but are made of two verbs. {gbàgbọ́}, “to believe”, is {gbà}, “to accept”, and {gbọ́}, “to hear”. There is no noun in it that you could replace with another one.'], q: 'The pieces are from Wiktionary and from the grammars of Ayọ̀ Bámgbóṣé and E. C. Rowlands. How easy a word is to guess is our own judgement. A word is in the group that separates if a textbook says so or if we have found the two words used separately.' },

  { id: 'harder', h: 'Words that are harder to guess', before: ['If you know {kọ}, “sing”, and {orin}, “song”, you can guess what {kọrin} means. In other words the meaning has changed more, and the two parts only help you to remember it.'], at: [] },
  { id: 'far', at: [moments('far', M.far)], q: 'The pieces are from Wiktionary, and {jọba} is also in a study of Yorùbá compounds. The explanations of blinking and deciding are our own understanding.' },

  { part: 8, h: 'Words you have never been taught', p: ['Here are eight words that have not been explained, although you may have seen them in the list. Read each one, look for the noun at its end, and choose the picture.'] },
  { id: 'cold', at: [look('cold'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another word</button></div>'] }
];

const TOC = [['When you do not say what:', 'eating, washing, singing and reading.', 'Eat'], ['When you do say what:', 'two questions and two answers.', 'Ask'], ['How the two words are joined:', 'which vowel is dropped, and what happens to the tones.', 'Join'], ['When they separate again:', 'good work, breakfast and a song.', 'Apart'], ['When a person needs the same place:', 'to rob them, to blind him, to remind me.', 'Whom'], ['Words for people and for activities:', 'a singer, a fisherman, a writer.', 'Nouns'], [`${WORDS.length} words:`, 'put them in order in four ways, and see which are harder to guess.', 'Words'], ['Words you have never been taught:', 'read them and find the picture.', 'Read']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'after-the-verb/', title = 'The word after the verb in Yorùbá', w = (t) => { s(t, ''); return t; };
const desc = `Why “to eat” is ${w('jẹun')} but “to eat yam” is ${w('jẹ iṣu')}: many Yorùbá verbs need a word directly after them. See what goes there, how the two words are joined, and what happens when a person needs the same place.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: WORDS.map((x) => x.yo), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'The word after the verb', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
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
${['brother-sister', 'thank-you-2'].map((d) => `<link rel="stylesheet" href="../${d}/page.css">`).join('\n')}
<link rel="stylesheet" href="../looks/looks.css">
<link rel="stylesheet" href="../body/page.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>The word after the verb</h1>
<section class="answer top">
<p>${prose('Here are two sentences to listen to.')}</p>
<p>${prose('[[Mo fẹ́ jẹun.|ex:0235b1d2]]')}<br>I want to eat.</p>
<p>${prose('[[Mo fẹ́ jẹ iṣu.|ex:b92ba7e7]]')}<br>I want to eat yam.</p>
<p>${prose('{mo} is “I”, {fẹ́} is “want” and {iṣu} is “yam”. So “eat” is {jẹun} in the first sentence, but only {jẹ} in the second. Where did the rest of the word go when the yam came in?')}</p>
</section>
<div class="look" data-scene="hands" role="group" aria-label="A girl with some food. Give her something else to eat."></div>
<section class="part" id="hands">
<div class="answer opening"><p>${prose('Give her the yam and look at the board. Then take it away again. After that, try the buttons: something similar happens when she washes, writes and reads.')}</p></div>
${tabs(Object.entries(HANDS).map(([key, h]) => ({ key, t: h.t })), 'hands-tabs')}
${tells('hands-tells', HANDS_T)}
<div class="answer">${quiet('Most of the joined words are not recorded yet, so you hear their parts. Touch a red sentence to hear it whole.')}</div>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>The first two parts are the main idea. The others show what follows from it.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Start', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'hands'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../counting/">Numbers in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../body/">Parts of the body in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x))].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, hands: Object.fromEntries(Object.entries(HANDS).map(([key, h]) => [key, { usual: bare(h.usual), things: h.things.map(bare) }])), ask: ASK, field: { words: WORDS.map(({ g, far, open, ...o }) => o), orders: ORDERS }, cold: COLD, coldOrder: COLD_ORDER, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/after-the-verb/build.mjs');
console.log(`${WORDS.length} words to sort, ${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

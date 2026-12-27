// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/verb-noun-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/to-read/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/to-read/build.mjs --check    changes nothing; fails if anything is out of date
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
  read: { t: 'Reading', usual: T('book', 'a book', made(whole(row('', ka, N.book), cut('73327ae0', 5, 6)), 'kàwé', 'to read'), ['Nobody has asked what she is reading. So the usual thing is in her hands, a book, and {kà} and {ìwé} have grown together: {kàwé}.', 'You do not say the book twice, and you do not mean one particular book. {kàwé} is what somebody is busy with, and it is also “to study”.']), things: [
    T('letter', 'a letter', row('To read a letter.', ka, letter_), ['Now it matters what she is reading. The letter has taken the place of the book. There is only one place, so the book had to go.']),
    T('bible', 'the Bible', row('To read the Bible.', ka, s('Bíbélì', 'Bible')), ['The Bible is a book as well, but it is not just any book. You name it, so it goes where the usual book was.']),
    T('news', 'a newspaper', row('To read a newspaper.', ka, N.book, s('ìròyìn', 'news')), ['A newspaper is {ìwé ìròyìn}, a paper of news. Here {ìwé} comes back, and it stays a whole word, because {ìròyìn} is holding on to it.'])] },
  eat: { t: 'Eating', usual: T('thing', 'food', made(row('', je, N.thing), 'jẹun', 'to eat'), ['{ohun} is only “thing”. [[jẹun|kit:jeun_eat]] is to eat, and it does not say what. You hear it whole in [[Mo fẹ́ jẹun.|ex:0235b1d2]] “I want to eat.”']), things: [
    T('yam', 'yam', row('To eat yam.', je, k('isu_yam', 'yam')), ['The yam takes the place of the “thing”: [[Mo fẹ́ jẹ iṣu.|ex:b92ba7e7]] “I want to eat yam.”']), T('rice', 'rice', row('To eat rice.', je, k('iresi_rice', 'rice')), ['[[Mo fẹ́ràn láti jẹ ìrẹsì.|ex:daf15c01]] “I like eating rice.”']), T('pounded', 'pounded yam', row('To eat pounded yam.', je, k('iyan_pounded_yam', 'pounded yam')), ['{iyán} is yam that has been boiled and pounded until it is smooth.'])] },
  write: { t: 'Writing', usual: T('pad', 'paper', made(row('', ko, as(N.book, 'paper')), 'kọ̀wé', 'to write'), ['{ìwé} is a book, and it is also paper. When you write, you write on something, and nobody has asked what.']), things: [
    T('letter', 'a letter', whole(row('To write a letter.', ko, letter_), cut('f751b38f', 2, 3)), ['[[Mo fẹ́ kọ lẹ́tà sí ọ̀rẹ́ mi.|ex:f751b38f]] “I want to write a letter to my friend.”']), T('name', 'a name', row('To write a name.', ko, s('orúkọ', 'name')), ['[[Mo kọ orúkọ mi sí àtẹ́lẹwọ́ mi.|ex:143f5b4c]] “I wrote my name on my palm.”'])] },
  wash: { t: 'Washing', usual: T('clothes', 'clothes', made(row('', fo, N.clothes), 'fọṣọ', 'to wash clothes'), ['In English “I am washing” leaves you guessing. {fọṣọ} is the washing that fills a line: clothes.']), things: [
    T('teeth', 'teeth', row('To brush your teeth.', fo, k('eyin_tooth', 'teeth')), ['You wash your teeth in Yorùbá. [[A gbọ́dọ̀ máa fọ eyín wa lẹ́ẹ̀mejì lójúmọ́.|ex:465d0445]] “We need to brush our teeth twice daily.”']), T('sole', 'the sole of a foot', row('To wash the soles of your feet.', fo, s('àtẹ́lẹsẹ̀', 'sole')), ['[[Mo fọ àtẹ́lẹsẹ̀ mi lẹ́yìn eré.|ex:83408788]] “I washed the soles of my feet after playing.”'])] }
};
const HANDS_T = Object.entries(HANDS).flatMap(([key, h]) => [h.usual, ...h.things].map((t) => ({ key: `${key}-${t.id}`, t: t.name, rows: [t.row], p: t.p })));

// ---- two questions
const I = s('mò', 'I'), going = k('n_is', 'now'), reads = as(ka, 'read');
for (const t of ['Kí ni ìwọ ń ṣe', 'Kí ní ò ń kà', 'mò ń kàwé', 'mò ń ka ìwé', 'mò ń ka Bíbélì', 'mò ń ka ìwé ìròyìn']) s(t, '');
const Q = { doing: { key: 'doing', t: yo('Kí ni ìwọ ń ṣe?') + ' What are you doing?' }, what: { key: 'what', t: yo('Kí ní ò ń kà?') + ' What are you reading?' } };
const ASK = { doing: row('I am reading.', I, going, s('kàwé', 'read')), what: [row('I am reading a book.', I, going, reads, N.book), row('I am reading the Bible.', I, going, reads, s('Bíbélì', 'Bible')), row('I am reading a newspaper.', I, going, reads, as(N.book, 'paper'), s('ìròyìn', 'news'))], things: [{ id: 'book', name: 'a book' }, { id: 'bible', name: 'the Bible' }, { id: 'news', name: 'a newspaper' }],
  says: { what: { yes: 'Yes. He asked what she was reading, and she told him.', no: 'If he had asked that, she would only say that she is busy reading. But she has named the thing in her hands.' }, doing: { yes: 'Yes. He asked what she was doing. She did not say what was in her hands, because he did not ask.', no: 'If he had asked that, she would have to name the thing. But she has only said what she is busy with.' } } };

// ---- pictures in which the reader does what the words say
const M = {
  loose: [
    { t: 'Good work', pic: 'star', act: 'Give him the star', undo: 'Touch it to do it again', blank: 4, row: sent('84057377', 'You did a good job.', ['you', 'do', 'work', 'that is', 'good']), p: ['To work is {ṣiṣẹ́}. But she has something to say about the work itself: it is good, {tó dára}. She cannot hang that on half a word. So {ṣe} and {iṣẹ́} come apart, and {iṣẹ́} stands there whole, with its praise behind it.'] },
    { t: 'Breakfast', pic: 'morning', act: 'Lift the sun', undo: 'Touch it to do it again', blank: 4, row: sent('898088a5', 'I have eaten my breakfast.', ['I', 'already', 'eat', 'food', 'of morning', 'my']), p: ['This was not simply eating. It was the food of the morning, and it was hers. {àárọ̀} and {mi} are both holding on to {oúnjẹ}, and so {jẹ} stands alone.'] },
    { t: 'To the front', pic: 'front', act: 'Carry the song to the front', undo: 'Touch it to do it again', blank: 0, row: line('orin ni Adé kọ', 'It was a song that Ade sang.', as(N.song, 'song'), 'it is', 'Ade', { ...V.sing, en: 'sing' }), p: ['Yorùbá puts what matters most at the front. When the song goes there, it leaves the verb behind, and {kọ} is alone at the end.', 'You have heard this before. In {Kí ní ò ń kà?} the “what” went to the front, and {kà} was left alone.'] }
  ],
  who: [
    { t: 'They call me', pic: 'call', act: 'Let the name reach him', undo: 'Touch it to do it again', row: line('wọ́n dárúkọ mi', 'They mentioned me.', 'they', 'call the name', { yo: 'mi', en: 'of me' }), p: ['{dárúkọ} already has a name in it, {orúkọ}. So the person comes after it as the owner of the name: they called the name of me.'] },
    { t: 'It reminds me', pic: 'photo', act: 'Give her the picture', undo: 'Touch it to do it again', row: sent('cb94dd0b', 'This picture reminds me of my childhood.', ['picture', 'this', 'send', 'me', 'at the ear', 'time', 'childhood', 'my']), p: ['{rántí} is to remember, and there is an ear in it, {etí}. When something reminds you, the word opens and you step inside: {rán}, then {mi}, then {létí}, “at the ear”.'] }
  ],
  far: [
    { t: 'Ruling', pic: 'crown', act: 'Put the crown on him', undo: 'Touch it to do it again', row: made(row('To eat king.', V.eat, k('oba_king', 'king', 'ọba')), 'jọba', 'to become king, to reign'), p: ['Nobody eats a king. {jẹ} is “to eat”, and in words like this it is also to have something wholly as your own. You eat life, {ayé}, and you are enjoying it: {jayé}. You eat suffering, {ìyà}, and you are suffering: {jìyà}.'] },
    { t: 'Blinking', pic: 'blink', act: 'Close his eyes', undo: 'Open his eyes again', row: made(row('To break the eye.', s('ṣẹ́', 'to break'), k('oju_eye', 'eye', 'ojú')), 'ṣẹ́jú', 'to blink'), p: ['For a moment the eye is broken off from what it sees. How long does it take? The word for a minute is {ìṣẹ́jú}, and there is a blink inside it.'] },
    { t: 'Deciding', pic: 'decide', act: 'Pull the talk to its end', undo: 'Touch it to do it again', row: made(row('To end the mouth.', s('pin', 'to end'), k('enu_mouth', 'mouth', 'ẹnu')), 'pinnu', 'to decide'), p: ['The talk goes this way and that way, and at some moment the mouth comes to its end. Then it is decided.'] }
  ],
  people: [
    { t: 'A singer', pic: 'singer', act: 'Give her the song', undo: 'Touch it to do it again', row: made(row('Someone who sings songs.', s('a', 'one who'), V.sing, N.song), 'akọrin', 'a singer'), p: ['{kọrin} is to sing. Put {a} in front of it, and it is somebody who does it.'] },
    { t: 'A fisherman', pic: 'fisher', act: 'Help him pull in the fish', undo: 'Touch it to do it again', row: made(row('Someone who kills fish.', s('a', 'one who'), V.kill, s('ẹja', 'fish')), 'apẹja', 'a fisherman'), p: ['{pẹja} is to fish. This {pa} is “to kill”. There is another one, for telling, and you will meet it below.'] },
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
  F('ṣiṣẹ́', 'to work', ...se, 'iṣẹ́', 'work', 'done', 0, 1, dv), F('ṣeré', 'to play', ...se, 'eré', 'play', 'done', 0, undefined, { ...dv, n: 'ere_game', w: 'sere_play' }), F('ṣèlérí', 'to promise', ...se, 'ìlérí', 'promise', 'said', 0, undefined, dv), F('ṣàlàyé', 'to explain', ...se, 'àlàyé', 'explanation', 'said', 0, undefined, dv), F('ṣàwàdà', 'to joke', ...se, 'àwàdà', 'joke', 'said', 0, undefined, dv), F('ṣètò', 'to organise', ...se, 'ètò', 'arrangement', 'done', 0, undefined, dv), F('ṣọdẹ', 'to hunt', ...se, 'ọdẹ', 'a hunt', 'done', 0, undefined, dv), F('ṣèlú', 'to govern', ...se, 'ìlú', 'town', 'place', 1, undefined, dv, 'To govern is to do the town.'),
  F('jẹun', 'to eat', ...je_, 'ohun', 'thing', 'food', 0, 1, { n: 'ohun_thing', w: 'jeun_eat' }), F('jayé', 'to enjoy life', ...je_, 'ayé', 'life, world', 'life', 1, undefined, { n: 'aye_world' }), F('jìyà', 'to suffer', ...je_, 'ìyà', 'suffering', 'life', 1, undefined), F('jèrè', 'to earn', ...je_, 'èrè', 'reward', 'life', 1, undefined), F('jọba', 'to reign', ...je_, 'ọba', 'king', 'life', 2, undefined, { n: 'oba_king' }), F('gbádùn', 'to enjoy', 'gbé', 'to carry', 'adùn', 'sweetness', 'life', 1, undefined, { v: 'gbe_put' }, 'To enjoy something is to carry its sweetness.'),
  F('mutí', 'to drink alcohol', 'mu', 'to drink', 'ọtí', 'alcohol', 'food', 0, undefined, { v: 'mu_to_drink' }), F('pọnmi', 'to fetch water', 'pọn', 'to fetch', 'omi', 'water', 'food', 0, 1, { n: 'omi_water' }), F('dáná', 'to cook', 'dá', 'to make', 'iná', 'fire', 'food', 1, undefined, { n: 'ina_fire', w: 'dana_cook' }, 'First you make a fire, and then there is something to eat.'), F('paná', 'to put out a fire', 'pa', 'to kill', 'iná', 'fire', 'food', 1, 1, { v: 'pa_kill', n: 'ina_fire', w: 'pana_extinguish_fire' }, 'You kill the fire. A lamp can be killed as well.'), F('pẹja', 'to fish', 'pa', 'to kill', 'ẹja', 'fish', 'hand', 0, undefined, { v: 'pa_kill' }),
  F('gégi', 'to cut wood', 'gé', 'to cut', 'igi', 'tree', 'hand', 0, 1, { v: 'ge_cut' }), F('fọṣọ', 'to wash clothes', 'fọ', 'to wash', 'aṣọ', 'clothes', 'hand', 0, 1, { n: 'aso_cloth' }), F('náwó', 'to spend money', 'ná', 'to spend', 'owó', 'money', 'hand', 0, 1, { v: 'na_spend', n: 'owo_money' }),
  F('sáré', 'to run', 'sá', 'to run', 'eré', 'a race', 'done', 0, 1, { w: 'sare_run' }), F('jagun', 'to wage war', 'jà', 'to fight', 'ogun', 'war', 'done', 0, 1), F('ránṣẹ́', 'to send a message', 'rán', 'to send', 'iṣẹ́', 'work, errand', 'done', 1, undefined, { v: 'ran_send' }), F('sunkún', 'to cry', 'sun', 'to cry', 'ẹkún', 'tears', 'done', 0, 1, { v: 'sun_to_cry', w: 'sunkun_weep' }), F('rẹ́rìn-ín', 'to laugh', 'rín', 'to laugh', 'ẹ̀rín', 'a laugh', 'done', 0, 1, { v: 'rin_laugh', n: 'erin_smile', w: 'rerin-in_laugh' }),
  F('gbálẹ̀', 'to sweep', 'gbá', 'to sweep', 'ilẹ̀', 'the ground', 'ile', 0, 1, { v: 'gba_sweep', n: 'ile_land' }), F('kúnlẹ̀', 'to kneel', 'kún', 'to kneel', 'ilẹ̀', 'the ground', 'ile', 0, undefined, { n: 'ile_land' }), F('balẹ̀', 'to land', 'bà', 'to land', 'ilẹ̀', 'the ground', 'ile', 0, undefined, { n: 'ile_land' }), F('ṣẹlẹ̀', 'to happen', 'ṣẹ', 'to happen', 'ilẹ̀', 'the ground', 'ile', 2, undefined, { n: 'ile_land' }),
  F('kọ́lé', 'to build a house', 'kọ́', 'to build', 'ilé', 'house', 'place', 0, 1, { n: 'ile_home' }), F('wọlé', 'to go in', 'wọ̀', 'to enter', 'ilé', 'house', 'place', 0, undefined, { n: 'ile_home' }), F('jáde', 'to go out', 'já', '', 'òde', 'outside', 'place', 0, 0, {}, 'We have not found out what já is doing here.'),
  F('tọ́jú', 'to look after', 'tọ́', 'to raise', 'ojú', 'eye, face', 'body', 2, 0, { n: 'oju_eye' }), F('ṣẹ́jú', 'to blink', 'ṣẹ́', 'to break', 'ojú', 'eye, face', 'body', 2, undefined, { n: 'oju_eye' }), F('pinnu', 'to decide', 'pin', 'to come to an end', 'ẹnu', 'mouth', 'body', 2, undefined, { n: 'enu_mouth' }), F('rántí', 'to remember', 'rán', 'to send', 'etí', 'ear', 'body', 2, 1, { v: 'ran_send', n: 'eti_ear', w: 'ranti_remember' }, 'You saw it open when somebody was reminded.'), F('rọra', 'to be careful', 'rọ̀', 'to be soft', 'ara', 'body', 'body', 2, undefined, { v: 'ro_soft', n: 'ara_body' }, 'Make your body soft, and nothing breaks.'), F('gbéra', 'to set off', 'gbé', 'to lift', 'ara', 'body', 'body', 1, undefined, { v: 'gbe_put', n: 'ara_body' }, 'You lift your body, and you are on your way. An aeroplane does it too.')
];
// what the page says about the voice has to be true of every word on it: a high verb stays high, and otherwise the thing gives its first height to the verb
const tones = (t) => parse(t).flatMap((w) => w.letters).filter((l) => l.tone !== undefined && /[aeioun]/i.test(l.c)).map((l) => l.tone);
for (const w of WORDS) { const [v] = tones(w.of[0].yo), [n] = tones(w.of[1].yo), [f] = tones(w.yo); assert.equal(f, v === 2 ? 2 : n, `${w.yo}: the voice does not do what the page says`); assert(G[w.g], w.yo); }
const group = (key, name) => { const m = new Map(); for (const w of WORDS) { const id = key(w); m.set(id, [...(m.get(id) ?? []), w]); } return [...m].map(([id, l]) => ({ ...name(id, l), ids: l.map((w) => w.id) })); }, big = (l) => l.sort((a, b) => b.ids.length - a.ids.length), verbs = big(group((w) => w.of[0].yo + '|' + w.of[0].en, (_, l) => ({ yo: l[0].of[0].yo, t: l[0].of[0].en }))), many = verbs.filter((q) => q.ids.length > 1), lone = verbs.filter((q) => q.ids.length === 1);
const ORDERS = { verb: [...many, { t: 'Verbs that you see only once here', ids: lone.flatMap((q) => q.ids) }], thing: Object.entries(G).map(([g, h]) => ({ ...h, ids: WORDS.filter((w) => w.g === g).map((w) => w.id) })), far: ['You could have guessed it', 'One step further', 'You would never have guessed it'].map((t, i) => ({ t, ids: WORDS.filter((w) => w.far === i).map((w) => w.id) })), opens: [['It opens: somebody says the two words apart as well', 1], ['It stays shut', 0], ['We have not found out yet', undefined]].map(([t, o]) => ({ t, ids: WORDS.filter((w) => w.open === o).map((w) => w.id) })) };
for (const [o, l] of Object.entries(ORDERS)) assert.deepEqual(l.flatMap((q) => q.ids).sort(), WORDS.map((w) => w.id).sort(), o);

// ---- words that the reader has not seen, and pictures
const by = (w) => { const f = WORDS.find((x) => x.id === s(w, '').yo); assert(f, w); return { yo: f.yo, en: f.en, of: f.of, ...(f.say ? { say: f.say } : {}) }; };
const COLD = { water: by('pọnmi'), wood: by('gégi'), house: by('kọ́lé'), sweep: by('gbálẹ̀'), wash: by('fọṣọ'), fish: by('pẹja'), fire: by('paná'), sell: by('tàwé') }, COLD_ORDER = ['fish', 'house', 'sell', 'water', 'fire', 'sweep', 'wood', 'wash'];

const look = (n, w) => `<div class="look"${w ? ` id="w-${w}"` : ''} data-scene="${n}"${w ? ` data-word="${w}"` : ''}></div>`, pair = (n, ...w) => `<div class="pairs">${w.map((x) => look(n, x)).join('')}</div>`, qs = (l) => `<div class="answer"><div class="tabs">${l.map((q) => `<button type="button" aria-pressed="false" data-k="${q.key}">${q.t}</button>`).join('')}</div></div>`;
const field = `<div class="answer">${tabs([{ key: 'verb', t: 'By the verb' }, { key: 'thing', t: 'By the thing' }, { key: 'far', t: 'By how far it has moved' }, { key: 'opens', t: 'By whether it opens' }], 'field-tabs').replace(/^<div class="answer">|<\/div>$/g, '')}</div>
<div id="field"><ul class="nofield">${WORDS.map((w) => `<li>${yo(w.yo)} ${w.en}</li>`).join('')}</ul></div>`;
const PAGE = [
  { part: 1, h: 'Why there are two', p: ['English has one word here, “read”. If you look it up in a Yorùbá dictionary, you find {kà}, “to read”. You also find {kàwé}, “to read”, which is made of {kà} and {ìwé}, “book”. So does “read a book” mean “to read”? And which one do you say?', 'The girl at the top of the page has shown you. In English you can read and not say what. In Yorùbá the verb likes to have something in its hands. When nobody cares what it is, the usual thing is there: a book for reading, a thing for eating, clothes for washing. When you do care, you name it, and it takes the place of the usual one.'] },
  { id: 'iwe', h: 'The book itself', at: [cloths('iwe')], after: ['{ìwé} is what has been bound. It is a book, a sheet of paper, a letter, and also learning. That is why {kàwé} can be “to study”.'], q: 'The history of the word is from Wiktionary. Speakers of Chinese will know all this already: in Chinese, too, you eat rice when you eat, and read a book when you read. Some textbooks of Yorùbá explain it for {jẹun}. We have not found one that explains it for all these words together, so the picture of the hands is ours.' },

  { part: 2, h: 'Two questions', p: ['Her little brother is standing at the door. He can ask her two things.'] },
  { id: 'ask', h: 'What does he want to know?', before: ['Let him ask, and listen to what she says. Then give her something else to read and let him ask again.'], at: [`<div class="asking">${qs([Q.doing, Q.what])}${look('ask')}</div>`], after: ['When he asks what she is doing, she says the same thing every time, whatever is in her hands: {Mò ń kàwé}. When he asks what she is reading, she has to name it.', 'Look at {kà} at the end of his second question. There it is low. In front of a noun it rises to the middle: {ka ìwé}. Only that much changes.'] },
  { id: 'guess', h: 'Now you hear only the answer', before: ['She has answered him. What did he ask?'], at: [`<div class="asking">${look('ask').replace('data-scene', 'data-guess data-scene')}${qs([Q.doing, Q.what])}<div class="answer"><p class="says" aria-live="polite"></p><button type="button" class="next" hidden>Another answer</button></div></div>`], q: 'Both questions are from the textbook Yorùbá Yé Mi. She answers with sentences like the ones there, and we put the Bible and the newspaper into them. None of them is recorded whole yet.' },

  { part: 3, h: 'The thing comes loose', p: ['A word like {kàwé} is easy to say, but its book is hidden. As soon as you want to do something with the thing, you need it whole.'] },
  { id: 'loose', h: 'Say something about it', at: [moments('loose', M.loose)], after: ['The line is not always sharp. To sing is [[kọrin|kit:korin_sing]], and here is somebody who likes singing and leaves the two words apart, although nothing is said about the songs: [[Mo fẹ́ràn láti kọ orin.|ex:0c8e3d10]]'], q: 'The first two sentences are recorded whole. The third is from an article about words like these in the Journal of West African Languages.' },

  { part: 4, h: 'How two words become one', p: ['Say them slowly, and there are two words. Say them fast, and two vowels meet. One of them has to go.'] },
  { id: 'join', h: 'Slowly and fast', before: ['Move the slider, or touch the planks, and watch the letters and their marks.'], at: [pair('hinge', 'kawe', 'sise', 'korin', 'powe')], after: ['Watch what the voice does. In {ṣiṣẹ́} the vowel of {ṣe} goes. In {kàwé} it is the vowel of {ìwé} that goes. You cannot always know beforehand which one it will be. But the voice does the same thing in every word on this page. If the verb is high, it stays high. If it is not, the first height of the thing is heard on the verb.'], q: 'We checked this rule against all the words further down. It is our own way of putting it.' },
  { id: 'kowe', h: 'Write or study?', before: ['{kọ} is “to write”, and {kọ́} is “to learn”. Both of them like a book.'], at: [pair('hinge', 'kowe', 'kowe2')], after: ['The voice is all that is left to tell them apart. {kọ} gives way, and the low start of {ìwé} comes through: {kọ̀wé}, to write. {kọ́} is high and stays high: {kọ́wé}, to study.'] },

  { part: 5, h: `${WORDS.length} words, and four ways to put them in order`, p: ['Now that you know how they are made, you can read a great many of them.'] },
  { id: 'words', h: 'Move them yourself', before: ['Put them in order by the verb, then by the thing. Touch a word to open it, and touch one of its pieces to find everything else that has the same piece.'], at: [field], after: ['With {pa} you can tell a story, a proverb or a lie. Take one thing instead, {ìwé}, and you can read it, write it, sell it, print it or know it.', 'Some words look just the same but are made of two verbs. {gbàgbọ́}, “to believe”, is {gbà}, “to accept”, and {gbọ́}, “to hear”. There is no thing in it, so nothing can take its place.'], q: 'The pieces are from Wiktionary and from the grammars of Ayọ̀ Bámgbóṣé and E. C. Rowlands. How far a word has moved is our own judgement. A word is under “it opens” if a textbook says so or if we have found the two words said apart.' },

  { part: 6, h: 'How far can a word go?', p: ['If you know {kọ} and {orin}, you know what {kọrin} is. With some words the two pieces are only the beginning of the story.'] },
  { id: 'far', at: [moments('far', M.far)], q: 'The pieces are from Wiktionary, and {jọba} is also in a study of Yorùbá compounds. The little stories about the blink and the mouth are how we understand them.' },

  { part: 7, h: 'And where is the person?', p: ['The verb already has something in its hands. So where do you put me?'] },
  { id: 'who', at: [moments('who', M.who)], after: ['Helping works like this too, with a hand instead of an ear. <a href="../body/#help">See who steps into the middle when somebody helps.</a> And so do <a href="../feelings/#done">the ways of making somebody happy or sad</a>.'], q: 'The sentence about the picture is recorded whole. {Wọ́n dárúkọ mi} we made from a sentence in Rowlands.' },

  { part: 8, h: 'People and what they do', p: ['Once the two words are one, the new word can go on growing.'] },
  { id: 'people', h: 'Somebody who does it', at: [moments('people', M.people)] },
  { id: 'more-people', h: 'More people', how: 'Cloth with a seam is one word that was sewn together from older words. Touch it to lift the cloth, then touch an old word.', at: [cloths('ise', 'akeko', 'atawe', 'omuti')], after: ['The first vowel is not always {a}. Workers and drinkers have their own.'] },
  { id: 'activity', h: 'The thing goes in front', before: ['To talk about reading as an activity, Yorùbá says the first sound of the verb twice, and the thing goes in front of it: {ìwé kíkà}, reading. Singing is {orin kíkọ}, and fishing is {ẹja pípa}. You can see the two words again, each in its own place.', 'But {jáde}, “to go out”, does not open. Its activity is {jíjáde}, all in one piece.', 'A library is {ilé-ìkàwé}, a house for reading. {àkàwé} looks as if it belonged to the family, but it is “a comparison”.'] },

  { part: 9, h: 'Words you have never been taught', p: ['Here are eight words. Most of them were only names in a list so far. Read each one, look for the thing at its end, and find the picture.'] },
  { id: 'cold', at: [look('cold'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another word</button></div>'] },
  { id: 'grammar', h: 'How a grammar would say it', before: ['This is how a linguist might write down what you have just done:'], after: ['“A transitive verb with a generic object contracts with it. One of the two adjoining vowels is elided. A high tone on the verb is retained; otherwise the initial tone of the noun surfaces on the verb. The object is separated from the verb when it is modified or focused, and a specific object replaces the generic one. The contracted verb phrase is the base for agent nouns.”', 'You have seen every sentence of that. The generic object is the usual thing in her hands. Focused means carried to the front. An agent noun is {akọrin}.'], q: 'We wrote this paragraph ourselves, from what the grammars say about the separate points.' }
];

const TOC = [['Why there are two:', 'to read, and to read a book.', 'Why'], ['Two questions:', 'what are you doing, and what are you reading?', 'Ask'], ['The thing comes loose:', 'good work, and a song at the front.', 'Loose'], ['How two words become one:', 'which vowel goes, and what the voice does.', 'Join'], [`${WORDS.length} words:`, 'put them in order in four ways.', 'Words'], ['How far can a word go?', 'Ruling, blinking and deciding.', 'Far'], ['And where is the person?', 'They call me, and it reminds me.', 'Me'], ['People and what they do:', 'a singer, a fisherman, a writer.', 'People'], ['Words you have never been taught:', 'read them and find the picture.', 'Read']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'to-read/', title = 'To read in Yorùbá: kà or kàwé?', w = (t) => { s(t, ''); return t; };
const desc = `To read is ${w('kàwé')} in Yorùbá, and to read a letter is ${w('ka lẹ́tà')}. See when the book is in the word and when it is not, with ${WORDS.length} words that are made in the same way.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: WORDS.map((x) => x.yo), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'To read', item: url }] }];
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
<h1>To read in Yorùbá: ${yo('kà')} or ${yo('kàwé')}?</h1>
<section class="answer top">
<p>“To read” is ${yo('kàwé')}, when you do not say what you read. When you name it, it takes the place of the book: “to read a letter” is ${yo('ka lẹ́tà')}.</p>
</section>
<div class="look" data-scene="hands" role="group" aria-label="A girl who is holding a book. Give her something else to read."></div>
<section class="part" id="hands">
<div class="answer opening"><p>${prose('Pull a letter off the shelf and give it to her. Then take it away from her again, and see what comes back by itself.')}</p></div>
${tabs(Object.entries(HANDS).map(([key, h]) => ({ key, t: h.t })), 'hands-tabs')}
${tells('hands-tells', HANDS_T)}
<div class="answer">${quiet('Most of the words that have grown together are not recorded yet. You hear the pieces that we have. Touch a red sentence to hear it whole.')}</div>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Hands', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'hands'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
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
}, 'dev/games/yoruba/to-read/build.mjs');
console.log(`${WORDS.length} words to sort, ${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

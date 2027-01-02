// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/verb-noun-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/after-the-verb/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/after-the-verb/build.mjs --check    changes nothing; fails if anything is out of date
import assert from 'node:assert/strict';
import { parse } from '../thank-you-2/tune.js';
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, K, cut, k, s, sent, line, row, made, yo, prose, moments, grown, grows, block, known, said } = kit('verb-noun-forms.md');

// ---- the pieces. A verb is written here as it is by itself; `ka`, `kọ` and `fọ` in front of a noun stand in the middle of the voice
const put = (w, yo, en) => ({ ...w, yo: yo ?? w.yo, en: en ?? w.en }), again = 'Touch the picture to see it again', hear = 'Touch the picture to hear it';
const KA = s('ka', 'read', { say: cut('73327ae0', 5) }), KO = k('ko_write', 'to write', 'kọ'), SING = k('ko_recite', 'to sing', 'kọ'), SE = k('se_to_do', 'to do', 'ṣe'), KILL = k('pa_kill', 'to kill', 'pa'), JE = s('jẹ', 'to eat'), LEARN = s('kọ́', 'to learn'), ONE = s('a', 'one who');
const BOOK = s('ìwé', 'book', { say: cut('73327ae0', 6) }), THING = k('ohun_thing', 'thing', 'ohun'), WORK = s('iṣẹ́', 'work'), SONG = k('orin_song', 'song', 'orin'), LETTER = s('lẹ́tà', 'letter', { say: cut('f751b38f', 3) }), NI = s('ní', 'at, of'), THIEF = s('olè', 'thief');

// ---- the first picture: she is hungry, and the reader gives her something
const I = s('Mo', 'I'), WANT = s('fẹ́', 'want'), eats = (en, w) => row(en, I, WANT, put(JE, null, 'eat'), w);
const FOOD = { none: sent('0235b1d2', 'I want to eat.', ['I', 'want', 'eat']), things: [
  { id: 'yam', name: 'yam', row: sent('b92ba7e7', 'I want to eat yam.', ['I', 'want', 'eat', 'yam']) },
  { id: 'rice', name: 'rice', row: eats('I want to eat rice.', k('iresi_rice', 'rice')) },
  { id: 'pounded', name: 'pounded yam', row: eats('I want to eat pounded yam.', k('iyan_pounded_yam', 'pounded yam')) }] };

// ---- twelve things that people do. English says each of them in one word; the Yorùbá word has a noun inside. [word, English, what its two parts say, the sound]
const DO = [['kàwé', 'to read', 'read book'], ['kọ̀wé', 'to write', 'write paper'], ['kọrin', 'to sing', 'sing song', 'korin_sing'], ['ṣiṣẹ́', 'to work', 'do work'], ['ṣeré', 'to play', 'do play', 'sere_play'], ['sáré', 'to run', 'run a race', 'sare_run'], ['sọ̀rọ̀', 'to talk', 'say words', 'soro_talk'], ['rẹ́rìn-ín', 'to laugh', 'laugh a laugh', 'rerin-in_laugh'], ['sunkún', 'to cry', 'cry tears', 'sunkun_weep'], ['dáná', 'to cook', 'make fire', 'dana_cook'], ['gbálẹ̀', 'to sweep', 'sweep the floor'], ['pẹja', 'to fish', 'kill fish', 'peja_to_fish']]
  .map(([yo_, en, parts, id]) => ({ ...s(yo_, en), parts, ...(id ? { say: K(id) } : yo_ === 'ṣiṣẹ́' ? { say: cut('f4ff4e00', 2) } : {}) }));

// ---- pictures. Each one stands by itself with its words under it: nothing waits behind a tab
const AM = k('n_is', 'am'), READING = s('mò', 'I');
const M = {
  ask: [
    { t: 'What are you doing?', pic: 'doing', act: 'Bring her brother in', undo: again, row: row('I am reading.', put(READING, 'Mò'), AM, s('kàwé', 'reading')), p: ['He asks what she is doing, and not what the book is. So {kàwé} is enough.'] },
    { t: 'What are you reading?', pic: 'reading', act: 'Bring her brother in', undo: again, row: row('I am reading a letter.', put(READING, 'Mò'), AM, put(KA, null, 'reading'), LETTER), p: ['He asks what it is, so {ìwé} makes room for {lẹ́tà}.'] }
  ],
  job: [
    { t: 'Good work', pic: 'star', act: 'Give him the star', undo: hear, row: sent('84057377', 'You did a good job.', ['you', 'did', 'work', 'that is', 'good']), p: ['{tó dára} is “that is good”. It describes the work, so {iṣẹ́} has to be a word of its own in front of it.'] },
    { t: 'Breakfast', pic: 'morning', act: 'Lift the sun', undo: hear, row: sent('898088a5', 'I have eaten my breakfast.', ['I', 'have', 'eaten', 'food', 'morning', 'my']), p: ['In the same way {àárọ̀}, “morning”, says which food she ate. Breakfast is “food of the morning”. So {oúnjẹ} has to be a word of its own after {jẹ}, and {jẹun} would be wrong.'] }
  ],
  middle: [
    { t: 'To rob them', pic: 'rob', act: 'Bring in the people whose bag it is', undo: again, shut_: { yo: s('jalè', '').yo, en: 'to steal', noun: THIEF.yo, nounEn: 'thief' }, row: line('jà wọ́n lólè', 'to rob them', 'fight', 'them', 'of thief'), p: ['{jalè} only says that somebody steals. {jà wọ́n lólè} also says from whom, because {wọ́n}, “them”, now stands right after the verb.'] },
    { t: 'To remind me', pic: 'photo', act: 'Give her the picture', undo: again, shut_: { yo: s('rántí', '').yo, en: 'to remember', noun: s('etí', '').yo, nounEn: 'ear' }, row: line('rán mi létí', 'to remind me', 'send', 'me', 'at the ear'), p: ['{rántí} is {rán}, “to send”, and {etí}, “ear”. Now {mi} comes first and the ear second: you send something to my ear.'] }
  ],
  people: [
    { t: 'A singer', pic: 'singer', act: 'Give her the song', undo: again, row: made(row('one who sings songs', ONE, put(SING, null, 'sing'), SONG), 'akọrin', 'a singer'), p: ['{kọrin} is “to sing”. With {a} in front it is the one who does it, so {akọrin} is a singer.'] },
    { t: 'A fisherman', pic: 'fisher', act: 'Help him pull in the fish', undo: again, row: made(row('one who kills fish', ONE, put(KILL, null, 'kill'), s('ẹja', 'fish')), 'apẹja', 'a fisherman'), p: ['{pẹja} is “to fish”, so somebody who does it is {apẹja}, a fisherman.'] },
    { t: 'A writer', pic: 'writer', act: 'Write to the end of the line', undo: again, row: made(row('one who writes on paper', ONE, put(KO, null, 'write'), put(BOOK, null, 'paper')), 'akọ̀wé', 'a writer, a clerk'), p: ['{kọ̀wé} is “to write”, so {akọ̀wé} is a writer. A clerk in an office writes all day too, and has the same name.'] }
  ],
  far: [
    { t: 'To decide', pic: 'decide', act: 'Pull the talk to its end', undo: again, row: made(row('end the mouth', s('pin', 'to end'), k('enu_mouth', 'mouth', 'ẹnu')), 'pinnu', 'to decide'), p: ['The mouth stands for talking. People talk until they have decided, so to decide is to bring the talking to an end.'] },
    { t: 'To blink', pic: 'blink', act: 'Close his eyes', undo: 'Open his eyes again', row: made(row('break the eye', s('ṣẹ́', 'to break'), k('oju_eye', 'eye', 'ojú')), 'ṣẹ́jú', 'to blink'), p: ['When he blinks, his sight is broken off for a moment. <a href="../telling-time/#part-1">A minute</a>, {ìṣẹ́jú}, gets its name from this verb.'] },
    { t: 'To reign', pic: 'crown', act: 'Put the crown on him', undo: again, row: made(row('eat king', JE, k('oba_king', 'king', 'ọba')), 'jọba', 'to reign'), p: ['Nobody eats a king. Here {jẹ} is “to experience”, as in <a href="../eating/#part-6">{jayé}</a>.'] }
  ]
};

// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const HISTORY = {
  jeun: grown(k('jeun_eat', 'to eat', 'jẹun'), [JE, THING], [0, 1, 4, 5], 'The first two letters of {ohun} drop out, and only “un” is left of it.'),
  sise: grown({ ...s('ṣiṣẹ́', 'to work'), say: cut('f4ff4e00', 2) }, [SE, WORK], [0, 2, 3, 4], 'Here the verb loses its vowel: the “e” of {ṣe} drops out, and the “i” of {iṣẹ́} stays.'),
  kawe: grown(s('kàwé', 'to read'), [s('kà', 'to read'), BOOK], [0, 1, 3, 4], 'Here the noun loses its vowel. Both vowels had a low tone, so the one that is left is low.'),
  kowe: grown(s('kọ̀wé', 'to write'), [KO, put(BOOK, null, 'paper')], [0, 1, 3, 4], '{kọ}, “to write”, has a middle tone, so it takes over the low tone of {ìwé}.', { 1: 2 }),
  kowe2: grown(s('kọ́wèé', 'to study'), [LEARN, BOOK], [0, 1, 3, 4, 4], '{kọ́}, “to learn”, has a high tone and keeps it. So the low tone of {ìwé} moves on to the next vowel. That vowel becomes longer, because the voice has to go down and up again. So to study is to “learn book”.', { 3: 2 }),
  lole: grown(s('lólè', 'of the thief'), [NI, THIEF], [0, 2, 3, 4], 'The vowel of {ní} drops out, but its high tone moves to the next vowel. The “n” turns into “l”.', { 1: 1 })
};

// ---- the list at the end. [word, English, verb, its English, noun, its English, group of the noun, sounds, a note]
const G = { iwe: { yo: 'ìwé', t: 'book, paper' }, ile: { yo: 'ilẹ̀', t: 'the ground' }, body: { t: 'A part of the body' }, place: { t: 'A place' }, said: { t: 'Something you say or sing' }, food: { t: 'Food, water and fire' }, hand: { t: 'Something you can hold or catch' }, done: { t: 'Something you do' }, life: { t: 'What life brings you' } };
const F = (w, en, v, ven, n, nen, g, snd = {}, note) => ({ id: w, yo: s(w, en).yo, en, of: [{ ...s(v, ven), ...(snd.v ? { say: K(snd.v) } : {}) }, { ...(snd.n ? k(snd.n, nen, n) : s(n, nen)) }], g, ...(snd.w ? { say: K(snd.w) } : {}), ...(note ? { note } : {}) });
const pa = ['pa', 'to tell'], se = ['ṣe', 'to do'], je_ = ['jẹ', 'to eat'], dv = { v: 'se_to_do' };
const WORDS = [
  F('kàwé', 'to read, to study', 'kà', 'to read', 'ìwé', 'book', 'iwe', { v: 'ka_read' }), F('kọ̀wé', 'to write', 'kọ', 'to write', 'ìwé', 'book', 'iwe', { v: 'ko_write' }), F('kọ́wèé', 'to study', 'kọ́', 'to learn', 'ìwé', 'book', 'iwe'), F('tàwé', 'to sell books', 'tà', 'to sell', 'ìwé', 'book', 'iwe'), F('tẹ̀wé', 'to print', 'tẹ̀', 'to press', 'ìwé', 'book', 'iwe', { v: 'te_press' }), F('mọ̀wé', 'to be clever, educated', 'mọ̀', 'to know', 'ìwé', 'book', 'iwe', { v: 'mo_know' }),
  F('kọrin', 'to sing', 'kọ', 'to sing', 'orin', 'song', 'said', { v: 'ko_recite', n: 'orin_song', w: 'korin_sing' }), F('pòwe', 'to tell a proverb', ...pa, 'òwe', 'proverb', 'said'), F('pàlọ́', 'to tell a folktale', ...pa, 'àlọ́', 'folktale', 'said'), F('pìtàn', 'to tell a story', ...pa, 'ìtàn', 'story', 'said'), F('parọ́', 'to tell a lie', ...pa, 'irọ́', 'lie', 'said'), F('pariwo', 'to make a noise', ...pa, 'ariwo', 'noise', 'said'), F('pidán', 'to do magic', ...pa, 'idán', 'magic', 'done'), F('pàṣẹ', 'to command', ...pa, 'àṣẹ', 'authority', 'said'),
  F('sọ̀rọ̀', 'to talk', 'sọ', 'to say', 'ọ̀rọ̀', 'word', 'said', { v: 'so_say', n: 'oro_word', w: 'soro_talk' }), F('gbàdúrà', 'to pray', 'gbà', 'to take', 'àdúrà', 'prayer', 'said', { v: 'gba_to_take' }), F('gbààwẹ̀', 'to fast', 'gbà', 'to take', 'ààwẹ̀', 'a fast', 'done', { v: 'gba_to_take' }),
  F('ṣiṣẹ́', 'to work', ...se, 'iṣẹ́', 'work', 'done', dv), F('ṣeré', 'to play', ...se, 'eré', 'play', 'done', { ...dv, n: 'ere_game', w: 'sere_play' }), F('ṣèlérí', 'to promise', ...se, 'ìlérí', 'promise', 'said', dv), F('ṣàlàyé', 'to explain', ...se, 'àlàyé', 'explanation', 'said', dv), F('ṣàwàdà', 'to joke', ...se, 'àwàdà', 'joke', 'said', dv), F('ṣètò', 'to organise', ...se, 'ètò', 'arrangement', 'done', dv), F('ṣọdẹ', 'to hunt', ...se, 'ọdẹ', 'a hunt', 'done', dv), F('ṣèlú', 'to govern', ...se, 'ìlú', 'town', 'place', dv, 'Literally: to do the town.'),
  F('jẹun', 'to eat', ...je_, 'ohun', 'thing', 'food', { n: 'ohun_thing', w: 'jeun_eat' }), F('jayé', 'to enjoy life', ...je_, 'ayé', 'life, world', 'life', { n: 'aye_world' }), F('jìyà', 'to suffer', ...je_, 'ìyà', 'suffering', 'life'), F('jèrè', 'to earn', ...je_, 'èrè', 'reward', 'life'), F('jọba', 'to reign', ...je_, 'ọba', 'king', 'life', { n: 'oba_king' }), F('gbádùn', 'to enjoy', 'gbé', 'to carry', 'adùn', 'sweetness', 'life', { v: 'gbe_put' }, 'Literally: to carry sweetness.'),
  F('mutí', 'to drink alcohol', 'mu', 'to drink', 'ọtí', 'alcohol', 'food', { v: 'mu_to_drink' }), F('pọnmi', 'to fetch water', 'pọn', 'to fetch', 'omi', 'water', 'food', { n: 'omi_water' }), F('dáná', 'to cook', 'dá', 'to make', 'iná', 'fire', 'food', { n: 'ina_fire', w: 'dana_cook' }, 'Literally: to make a fire. It is the ordinary word for cooking.'), F('paná', 'to put out a fire', 'pa', 'to kill', 'iná', 'fire', 'food', { v: 'pa_kill', n: 'ina_fire', w: 'pana_extinguish_fire' }, 'Literally: to kill the fire. You can say it of a lamp too.'), F('pẹja', 'to fish', 'pa', 'to kill', 'ẹja', 'fish', 'hand', { v: 'pa_kill' }),
  F('gégi', 'to cut wood', 'gé', 'to cut', 'igi', 'tree', 'hand', { v: 'ge_cut' }), F('fọṣọ', 'to wash clothes', 'fọ', 'to wash', 'aṣọ', 'clothes', 'hand', { n: 'aso_cloth' }), F('náwó', 'to spend money', 'ná', 'to spend', 'owó', 'money', 'hand', { v: 'na_spend', n: 'owo_money' }),
  F('sáré', 'to run', 'sá', 'to run', 'eré', 'a race', 'done', { w: 'sare_run' }), F('jagun', 'to wage war', 'jà', 'to fight', 'ogun', 'war', 'done'), F('ránṣẹ́', 'to send a message', 'rán', 'to send', 'iṣẹ́', 'work, errand', 'done', { v: 'ran_send' }), F('sunkún', 'to cry', 'sun', 'to cry', 'ẹkún', 'tears', 'done', { v: 'sun_to_cry', w: 'sunkun_weep' }), F('rẹ́rìn-ín', 'to laugh', 'rín', 'to laugh', 'ẹ̀rín', 'a laugh', 'done', { v: 'rin_laugh', n: 'erin_smile', w: 'rerin-in_laugh' }),
  F('gbálẹ̀', 'to sweep', 'gbá', 'to sweep', 'ilẹ̀', 'the ground', 'ile', { v: 'gba_sweep', n: 'ile_land' }), F('kúnlẹ̀', 'to kneel', 'kún', 'to kneel', 'ilẹ̀', 'the ground', 'ile', { n: 'ile_land' }), F('balẹ̀', 'to land', 'bà', 'to land', 'ilẹ̀', 'the ground', 'ile', { n: 'ile_land' }), F('ṣẹlẹ̀', 'to happen', 'ṣẹ', 'to happen', 'ilẹ̀', 'the ground', 'ile', { n: 'ile_land' }),
  F('kọ́lé', 'to build a house', 'kọ́', 'to build', 'ilé', 'house', 'place', { n: 'ile_home' }), F('wọlé', 'to go in', 'wọ̀', 'to enter', 'ilé', 'house', 'place', { n: 'ile_home' }), F('jáde', 'to go out', 'já', '', 'òde', 'outside', 'place', {}, 'We have not found out what já means here.'),
  F('tọ́jú', 'to look after', 'tọ́', 'to raise', 'ojú', 'eye, face', 'body', { n: 'oju_eye' }), F('ṣẹ́jú', 'to blink', 'ṣẹ́', 'to break', 'ojú', 'eye, face', 'body', { n: 'oju_eye' }), F('pinnu', 'to decide', 'pin', 'to come to an end', 'ẹnu', 'mouth', 'body', { n: 'enu_mouth' }), F('rántí', 'to remember', 'rán', 'to send', 'etí', 'ear', 'body', { v: 'ran_send', n: 'eti_ear', w: 'ranti_remember' }, 'When you remind somebody, the two parts are said separately. That is in part 4.'), F('rọra', 'to be careful', 'rọ̀', 'to be soft', 'ara', 'body', 'body', { v: 'ro_soft', n: 'ara_body' }, 'Literally: to make your body soft.'), F('gbéra', 'to set off', 'gbé', 'to lift', 'ara', 'body', 'body', { v: 'gbe_put', n: 'ara_body' }, 'Literally: to lift your body. You can also say it of an aeroplane taking off.')
];
// what the page says about the voice has to be true of every word on it: a high verb stays high, and otherwise the thing gives its first height to the verb
const tones = (t) => parse(t).flatMap((w) => w.letters).filter((l) => l.tone !== undefined && /[aeioun]/i.test(l.c)).map((l) => l.tone);
for (const w of WORDS) { const [v] = tones(w.of[0].yo), [n] = tones(w.of[1].yo), [f] = tones(w.yo); assert.equal(f, v === 2 ? 2 : n, `${w.yo}: the voice does not do what the page says`); assert(G[w.g], w.yo); }
const group = (key, name) => { const m = new Map(); for (const w of WORDS) { const id = key(w); m.set(id, [...(m.get(id) ?? []), w]); } return [...m].map(([id, l]) => ({ ...name(id, l), ids: l.map((w) => w.id) })); }, big = (l) => l.sort((a, b) => b.ids.length - a.ids.length), verbs = big(group((w) => w.of[0].yo + '|' + w.of[0].en, (_, l) => ({ yo: l[0].of[0].yo, t: l[0].of[0].en }))), many = verbs.filter((q) => q.ids.length > 1), lone = verbs.filter((q) => q.ids.length === 1);
const ORDERS = { verb: [...many, { t: 'Verbs that you see only once here', ids: lone.flatMap((q) => q.ids) }], thing: Object.entries(G).map(([g, h]) => ({ ...h, ids: WORDS.filter((w) => w.g === g).map((w) => w.id) })) };
for (const [o, l] of Object.entries(ORDERS)) assert.deepEqual(l.flatMap((q) => q.ids).sort(), WORDS.map((w) => w.id).sort(), o);

// ---- words that the reader has not seen, and pictures
const by = (w) => { const f = WORDS.find((x) => x.id === s(w, '').yo); assert(f, w); return { yo: f.yo, en: f.en, of: f.of, ...(f.say ? { say: f.say } : {}) }; };
const COLD = { water: by('pọnmi'), wood: by('gégi'), house: by('kọ́lé'), sweep: by('gbálẹ̀'), wash: by('fọṣọ'), fish: by('pẹja'), fire: by('paná'), sell: by('tàwé') }, COLD_ORDER = ['fish', 'house', 'sell', 'water', 'fire', 'sweep', 'wood', 'wash'];

const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`, cards = (key) => `<div class="cards${M[key].length === 3 ? ' three' : ''}">${M[key].map((m, i) => `<div class="one">${m.q ?? ''}${moments(`${key}-${i}`, [m])}</div>`).join('\n')}</div>`;
const asks = (yo_, en) => `<p class="asks"><span lang="yo">${prose(`{${yo_}}`).replace(/<[^>]+>/g, '')}</span> ${en}</p>`; M.ask[0].q = asks('Kí lò ń ṣe?', 'What are you doing?'); M.ask[1].q = asks('Kí lò ń kà?', 'What are you reading?');
const table = (head, rows) => `<div class="names pairs"><table>${head ? `<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${prose(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const field = Object.entries({ verb: ['In order by the verb', 'Words that begin with the same verb stand together. Touch a word to take it apart.'], thing: ['In order by the noun', 'These are the same words again. Now the ones with the same noun, or the same kind of noun, stand together.'] }).map(([how, [h, p]]) => `<div class="answer"><h4>${h}</h4><p>${p}</p></div>
<div class="field" data-by="${how}">${ORDERS[how].map((q) => `<section><h4>${q.yo ? yo(q.yo) + ' ' : ''}${q.t}</h4><ul class="nofield">${q.ids.map((id) => WORDS.find((w) => w.id === id)).map((w) => `<li>${yo(w.yo)} ${w.en}</li>`).join('')}</ul></section>`).join('')}</div>`).join('\n');
const PAGE = [
  { part: 1, h: 'Reading a book, singing a song', p: ['Eating is not the only verb that needs something after it. In English you can often leave out what everybody can guess: “She is reading” means that she is reading a book, or something like it. If somebody asks “Does he drink?”, they mean alcohol, but they do not say so.', 'Yorùbá says it. To drink, in this sense, is {mutí}, which is made of {mu}, “to drink”, and {ọtí}, “alcohol”. To read is {kàwé}, “read book”, and to sing is {kọrin}, “sing song”, even when you have no particular book or song in mind.', 'Here are twelve everyday verbs that are made in this way. Under each one you can see what its two parts say.'] },
  { id: 'doing', at: [look('doing', `role="group" aria-label="Twelve things that people do"`), `<div class="answer"><p class="nojs">${DO.map((w) => `${yo(w.yo)}, ${w.en}: ${w.parts}`).join('; ')}.</p></div>`], after: ['So when you learn a verb like “read” or “sing”, learn the whole word with its noun. {kà} by itself usually sounds unfinished, as if you were still about to say what you are reading.', 'In messages people often type these words without their marks: jeun, kawe, korin, sise.'] },

  { part: 2, h: 'Reading a letter', p: ['{kàwé} already has a book in it. So what do you say when she is reading a letter? The same thing happens as with the yam: the letter takes the place of the book.', 'You can hear the difference when her brother asks her two questions. <a href="../asking/#mat">Both are made with {kí}, “what”</a>, but only one of them needs the letter in its answer.'] },
  { id: 'ask', at: [cards('ask')], after: ['Every verb of this kind gives you the same choice. On the left you do not say what, and on the right you do.'], more: [table(['without saying what', 'saying what'], [['{jẹun}<br>to eat', '{jẹ iṣu}<br>to eat yam'], ['{kàwé}<br>to read', '{ka lẹ́tà}<br>to read a letter'], ['{kọ̀wé}<br>to write', '{kọ orúkọ}<br>to write a name'], ['{mutí}<br>to drink alcohol', '[[mu omi|kit:mu_omi_drink_water]]<br>to drink water'], ['{fọṣọ}<br>to wash clothes', '{fọ eyín}<br>to brush your teeth']]), `<div class="answer">${['The last line may surprise you, because in English washing clothes and brushing teeth have nothing to do with each other. In Yorùbá both begin with [[fọ̀|kit:fo_wash]], “to wash”, so only the thing that you wash is different.', 'The verb can also change its tone. His question ends in {kà}, but she answers with {ka}. When “read” stands right before a noun, its low tone rises to a middle tone. <a href="../cooking/#part-2">Many of the words for cooking do this.</a> {fọ̀} does the same in {fọ eyín}.', 'The word for “I” changes as well: it is {mo}, but before {ń} it is {mò}. That is why she says {Mò ń kàwé}.'].map((x) => `<p>${prose(x)}</p>`).join('\n')}</div>`] },
  { id: 'job', h: 'A good job', before: ['You also need the two words apart when you want to describe the noun. In English you can say “You worked”. But to praise the work itself, you say “You did a good job”, because now there is a noun that “good” can describe.', 'Yorùbá does this too. “To work” is {ṣiṣẹ́}, and inside it are {ṣe}, “to do”, and {iṣẹ́}, “work”. As soon as you say more about the work, you use them as two words again.'], at: [cards('job')], after: ['You will sometimes hear the two words apart even when nothing more is said about the noun: [[Mo fẹ́ràn láti kọ orin.|ex:0c8e3d10]] “I like singing songs.” So if you are not sure of the joined word, you can say the two words one after the other, and people will understand you.'] },

  { part: 3, h: 'How two words become one', p: ['You have seen that {ṣe iṣẹ́} becomes {ṣiṣẹ́}. This happens because most Yorùbá verbs end in a vowel and most nouns begin with one. When people speak quickly, the two vowels meet, and only one of them is left. Sometimes the verb loses its vowel, and sometimes the noun does.'] },
  { id: 'join', at: [grows(HISTORY, 'sise', 'kawe')], after: ['You cannot always tell beforehand which vowel will be lost, so learn each word as you meet it. <a href="../joining/#six">The tones are easier to predict</a>: a high tone on the verb stays, but any other verb takes over the first tone of its noun.'] },
  { id: 'kowe', h: 'To write or to study?', before: ['You need this rule about tones, because sometimes only the tones tell two words apart. “To write” and “to study” are both made with {ìwé}. Their verbs, {kọ} and {kọ́}, have the same letters but not the same tone, so the joined words differ too.'], at: [grows(HISTORY, 'kowe', 'kowe2')] },

  { part: 4, h: 'They robbed me of my bicycle', p: ['So far one thing stood after the verb. Sometimes there are two, a person and a thing. In English you can tell the same story in two ways: “They stole my bicycle”, or “They robbed me of my bicycle”. In the second one, “me” comes right after the verb. The bicycle has to come later, so it needs the little word “of”.', 'Yorùbá has the same two ways, and its little word is {ní}:'] },
  { id: 'second', at: [table(null, [['They stole my bicycle.', '{Wọ́n jí kẹ̀kẹ́ mi.}'], ['They robbed me of my bicycle.', '{Wọ́n jí mi ní kẹ̀kẹ́.}']])], after: ['The rule behind this is simple: there is room for only one person or thing right after a verb, so whatever comes second gets {ní}.', 'English is less strict. In “Father gave me money” it needs no “of”. But in Yorùbá the money still gets its {ní}: [[Bàbá fún mi ní owó.|ex:dcf046f9]]'] },
  { id: 'middle', h: 'When the verb already has a noun', before: ['The rule also applies to the verbs from part 1, which already have a noun. Take {jalè}, “to steal”. It is made of {jà}, “to fight”, and {olè}, “thief”, so the room right after the verb is already taken by {olè}. Where do you put the people who were robbed?', 'They get the first place, and {olè} moves behind them. Now it comes second, so it gets {ní}.'], at: [cards('middle')], after: ['You may not have noticed the {ní} in {lólè} and {létí}. It is there, but it has joined the noun:'], more: [grows(HISTORY, 'lole'), `<div class="answer"><p>${prose('Many other verbs open up in this way when a person is added. {fọ́jú}, “to be blind”, is made of {fọ́}, “to break”, and {ojú}, “eye”, so to blind him is {fọ́ ọ lójú}. <a href="../body/#help">Helping somebody</a> works in the same way, and so does <a href="../feelings/#done">making somebody happy or sad</a>.')}</p></div>`] },

  { part: 5, h: 'Singers, fishermen and writers', p: ['You can also make a noun for the person out of these verbs. English adds “-er” at the end: somebody who sings is a singer. Yorùbá adds a vowel too, but at the front, and the noun stays inside. So the word for a singer also tells you what a singer sings. <a href="../at-home/#build">A builder gets a name in another way.</a>'] },
  { id: 'people', at: [cards('people')], after: ['The vowel at the front is not always {a}. A worker is {òṣìṣẹ́}, from {ṣiṣẹ́}, and a drinker is {ọ̀mùtí}, from {mutí}.', 'The verbs are also in the names of places. A library is {ilé-ìkàwé}: {ilé} is “house”, and {kàwé} is at the end, so it is a house for reading. <a href="../at-home/#part-4">Nests, palaces and restaurants are named as houses too.</a>'] },

  { part: 6, h: 'When the parts do not tell you the meaning', p: ['Up to now the two parts told you the meaning: if you know “sing” and “song”, you can guess what {kọrin} means. That does not always work. In English you may know every word in “make up your mind” and still not guess that it means “decide”. Yorùbá has verbs like that too, and “decide” is one of them. But once you know the reason for them, they are easy to remember.'] },
  { id: 'far', at: [cards('far')] },

  { part: 7, h: 'Which picture is it?', p: ['Here you can test whether you recognise the noun inside a verb. Look at the end of the word, because that is where the noun is, and choose the picture.'] },
  { id: 'cold', at: [look('cold'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another word</button></div>'] },

  { part: 8, h: `${WORDS.length} verbs made of two words`, p: ['Use this list when you want to learn more of these verbs. The words stand here twice, first in order by the verb and then by the noun. The second order helps you to remember them: all the verbs with {ìwé}, for example, have something to do with reading, writing or knowing.'] },
  { id: 'words', at: [field], after: ['Be careful with a few words that only look like these. {gbàgbọ́}, “to believe”, is made of two verbs: {gbà}, “to accept”, and {gbọ́}, “to hear”. There is no noun in it, so you cannot put another noun in its place.'], q: 'Where this comes from: some of the sentences are our own recordings. The parts of the words are from Wiktionary, Rowlands’ Teach Yourself Yoruba and Ayọ̀ Bámgbóṣé’s grammar. The two questions are from Yorùbá Yé Mi, and the bicycle is from D. Olatunbosun Oke’s study of the Yorùbá verb. We made {Mò ń ka lẹ́tà} ourselves. The explanations of deciding and blinking are ours too.' }
];
const TOC = [['Reading a book, singing a song', 'Twelve everyday verbs.', 'Do'], ['Reading a letter', 'What to say when it is not a book.', 'What'], ['How two words become one', 'And one tone that tells writing from studying.', 'Join'], ['They robbed me of my bicycle', 'Where to put the person.', 'Whom'], ['Singers, fishermen and writers', 'Words for people, made from these verbs.', 'Who'], ['When the parts do not tell you the meaning', 'To decide, to blink, to reign.', 'Hidden'], ['Which picture is it?', 'Try it yourself.', 'Try'], [`${WORDS.length} verbs made of two words`, 'A list to come back to.', 'List']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'after-the-verb/', title = 'Yorùbá verbs made of two words', w = (t) => { s(t, ''); return t; };
const desc = `Why “to eat” is ${w('jẹun')}, but “to eat yam” is ${w('jẹ iṣu')}: many everyday Yorùbá verbs, such as reading, singing and working, have a noun inside them. Give a hungry girl a yam and watch the sentence change.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: WORDS.map((x) => x.yo), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: title, item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: jẹun, kàwé, kọrin</title>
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
<p>She is hungry. Give her the yam, and watch the word for “eat”.</p>
</section>
<div class="look first-wall" data-scene="want" role="group" aria-label="A hungry girl behind a table with food, and what she says"></div>
<section class="answer">
<p class="nojs">${[FOOD.none, ...FOOD.things.map((x) => x.row)].map(said).join(' ')}</p>
<p>${prose('As long as she does not say what she wants to eat, “eat” is {jẹun}. When she asks for yam, only {jẹ} is left. That is because {jẹun} is really two words: {jẹ}, “to eat”, and {ohun}, “thing”.')}</p>
</section>
${grows(HISTORY, 'jeun')}
<section class="answer">
<p>${prose('In English you can say “I want to eat” or “I want to eat something”. Yorùbá uses only the second way, because {jẹ} needs something after it. So people say “eat something” very often, and it has become one word.')}</p>
<p>${prose('But nobody would say “I want to eat something yam”. When you name the food, the “something” has to go: [[Mo fẹ́ jẹ iṣu.|ex:b92ba7e7]]')}</p>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>Begin with the first two parts, because they have what you will use most often.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../joining/">How Yorùbá words grow together</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../body/">Parts of the body in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x))].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const open = ({ p, q, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, food: FOOD, doing: DO, field: { words: WORDS.map(({ g, ...o }) => o), orders: ORDERS }, cold: COLD, coldOrder: COLD_ORDER, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map((m, i) => [`${key}-${i}`, [open(m)]]))) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/after-the-verb/build.mjs');
console.log(`${WORDS.length} words in the list, ${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

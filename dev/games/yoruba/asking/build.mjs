// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/questions-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/asking/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/asking/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, X, cut, k, s, sent, line, row, made, J, prose, moments, cloths, plain, block, known, tells } = kit('questions-forms.md');
// ---- the first picture: a sentence in three windows. A blind over a window makes a question of it
const LO = s('ló', 'it is that', { say: cut('e29574c8', 2) }), NI = k('ni_to_be', 'is it that', 'ni'), YES = k('beeni_yes', 'yes', 'bẹ́ẹ̀ni'), MAMA = k('mama_mother', 'mother', 'màmá');
const WALL = {
  who: [{ ...MAMA, yo: 'Màmá', name: 'Mother' }, { ...k('baba_father', 'father', 'bàbá'), yo: 'Bàbá', name: 'Father' }, { ...s('Adé', 'a boy’s name'), name: 'Ade' }],
  what: [{ ...k('aso_cloth', 'cloth', 'aṣọ'), name: 'cloth' }, { ...k('bata_shoe', 'shoes', 'bàtà'), name: 'shoes' }, { ...k('isu_yam', 'yam', 'iṣu'), name: 'yam' }],
  where: [{ ...k('oja_market', 'market', 'ọjà'), name: 'at the market' }, { ...s('Ìbàdàn', 'a city'), name: 'in Ibadan' }, { ...s('Èkó', 'Lagos'), name: 'in Lagos' }],
  small: { bought: s('ra', 'bought', { say: cut('2c4d6718', 1) }), gone: k('ra_buy', 'bought', 'rà'), at: k('ni_at', 'at, in', 'ní'), lo: LO, ni: NI, from: s('ti', 'there'), ta: s('Ta', 'who'), ki: s('Kí', 'what'), nibo: s('Níbo', 'where') }
};
const has = (yo) => s(yo, '').yo; ['Ta ló ra aṣọ ní ọjà', 'Kí ni Màmá rà ní ọjà', 'Níbo ni Màmá ti ra aṣọ', 'Màmá ra aṣọ ní ọjà'].forEach(has);
const some = (...w) => row('', ...w), W0 = WALL, W1 = WALL.small;
const WALL_P = [
  { key: 'all', rows: [some(W0.who[0], W1.bought, W0.what[0], W1.at, W0.where[0])], p: ['Nothing is hidden yet, and this is the whole sentence. Pull down a blind to ask about one part of it.'] },
  { key: 'who', rows: [some(W1.ta, W1.lo)], p: ['You cannot see who it was. {ta} is “who”, and it stands where the person stood. Behind it is {ló}, which is two words run together: {ni}, “is it”, and {ó}, “he” or “she”. Who is it that bought cloth?'] },
  { key: 'what', rows: [some(W1.ki, W1.ni)], p: ['{kí} is “what”. The cloth stood behind the verb, but {kí} goes to the front of the sentence, with {ni} behind it.', '“Bought” also sounds lower now. It is {rà}, and it becomes {ra} only when the thing you buy comes straight after it.'] },
  { key: 'where', rows: [some(W1.nibo, W1.ni)], p: ['{níbo} is “where”, and it goes to the front with {ni} behind it, like “what”. With a place, you also leave out {ní}, “at”, and put {ti} before the verb.'] }
];
// ---- one window: did he come?
const OLU = s('Olú', 'a man’s name'), WA = k('wa_come', 'came', 'wá'), SE = s('Ṣé', 'is it so?'), BI = s('bí', 'is it so?');
const CAME = { yes: row('He came.', OLU, WA), sure: row('Yes, he came.', { ...YES, yo: 'Bẹ́ẹ̀ni' }), no: row('No.', s('Rárá', 'no')), ask: [row('Did he come?', SE, OLU, WA), row('Did he come?', OLU, WA, BI), row('Did he come?', SE, OLU, WA, BI)] };
const CAME_P = [
  { key: 'see', rows: [CAME.yes], p: ['Olú is here, and everybody can see it. {wá} is “came”. Pull down the blind.'] },
  { key: 'ask-0', rows: [CAME.ask[0]], p: ['Now nobody can see whether he came. {ṣé} goes to the very front, and no other word moves.'] },
  { key: 'ask-1', rows: [CAME.ask[1]], p: ['{bí} asks the same thing, but it stands at the very end.'] },
  { key: 'ask-2', rows: [CAME.ask[2]], p: ['They can also both be there. {ṣé} never goes to the end, and {bí} never goes to the front.'] },
  { key: 'yes', rows: [CAME.sure], p: ['{bẹ́ẹ̀ni} is yes. You can say the whole sentence after it.'] },
  { key: 'no', rows: [CAME.no], p: ['{rárá} is no. There is nobody in the window.'] }
];
// ---- pictures
const again = 'Touch it to ask again';
const M = {
  who: [
    { t: 'The door', pic: 'door', act: 'Open the door', undo: again, row: line('Ìwọ ta ni', 'Who are you?', 'you', 'who', 'is'), then: sent('6bd1161f', 'A visitor came to our house.', ['visitor', 'one', 'came', 'to', 'house', 'our']), p: ['{ìwọ} is “you”. It comes before {ta ni}, “who is it?”. An older visitor would be {ẹ}, not {ìwọ}, and you would not ask for their name in this way.'] },
    { t: 'The cup', pic: 'cup', act: 'Hold out the cup', undo: again, row: line('Kí lo fẹ́', 'What do you want?', 'what', 'is it that you', 'want'), then: sent('a2921261', 'I want to drink water.', ['I', 'want', 'drink', 'water']), p: ['{fẹ́} is “want”. {kí} is at the front with {ni} behind it, just as when you asked what Mother bought. But {ni} and {o}, “you”, run together, and people say {lo}: not {Kí ni o fẹ́?}, but {Kí lo fẹ́?} In the answer the thing that he wants is back in its place after the verb.'] },
    { t: 'The book', pic: 'book', act: 'Ask him to step aside', undo: again, row: line('Ìwé mi dà', 'Where is my book?', 'book', 'my', 'where is it?'), then: sent('6128c040', 'This is my book.', ['this', 'is', 'book', 'my']), p: ['{dà} never goes to the front. It stands at the end, behind the thing that you miss. It asks what has become of something that ought to be here, so it can sound a little cross. If you only want to know the place, there is {níbo ni} … {wà}.'] }
  ],
  count: [
    { t: 'The books', pic: 'books', act: 'Take the cloth away', undo: again, row: line('Ìwé mélòó ló wà lóríi tábìlì', 'How many books are on the table?', 'book', 'how many', 'is it that it', 'is', 'on top', 'table'), then: line('Ìwé mẹ́ta ló wà lóríi tábìlì', 'There are three books on the table.', 'book', 'three', 'it is that it', 'is', 'on top', 'table'), p: ['{mélòó} is “how many”. It stands behind the books, exactly where the number stands in the answer. “How many books” goes to the front as one piece. Behind it is {ló}, which is {ni} and {ó} run together.'] },
    { t: 'The pepper', pic: 'price', act: 'Pay for the pepper', undo: again, row: line('Eélòó ni ata yìí', 'How much is this pepper?', 'how much', 'is', 'pepper', 'this'), then: line('Ogúnun náírà ni', 'It is twenty naira.', 'twenty', 'naira', 'it is'), p: ['{eélòó} is how much, when you ask for a price.'] },
    { t: 'The cloth', pic: 'cloth', act: 'Pull out the black one', undo: again, row: line('Aṣọ wo lẹ fẹ́ rà', 'Which cloth do you want to buy?', 'cloth', 'which', 'is it that you', 'want', 'buy'), then: line('Dúdú ni mo fẹ́', 'I want the black one.', 'black', 'it is that', 'I', 'want'), p: ['{wo} is which. {lẹ} is {ni} and {ẹ}, the polite “you”, run together, just as {ló} was {ni} and {ó}. <a href="../in-colour/">More about black, red and white.</a>'] }
  ],
  how: [
    { t: 'The day', pic: 'day', act: 'Pull the sky along to her birthday', undo: again, row: line('Ọjọ́ wo ni ọjọ́-ìbí rẹ', 'When is your birthday?', 'day', 'which', 'is', 'day of birth', 'your'), then: line('Ọ̀la ni', 'It is tomorrow.', 'tomorrow', 'it is'), p: ['To ask when, you ask which day it is, as here, or which time: {nígbà wo}.'] },
    { t: 'The bicycle', pic: 'bike', act: 'Pull the bicycle to the market', undo: again, row: line('Báwo lo ṣe máa dé ọjà', 'How will you get to the market?', 'how', 'is it that you', 'do it', 'will', 'reach', 'market'), then: line('Mà á gun kẹ̀kẹ́ẹ̀ mi ni', 'I will ride my bicycle.', 'I will', '', 'ride', 'bicycle', 'my', 'it is'), p: ['After {báwo}, how, the verb gets a helper: {ṣe}, to do. The question really says: how will you do it, to reach the market?'] },
    { t: 'The knee', pic: 'knee', act: 'Take the cloth off the knee', undo: again, row: line('Kí ló dé tí ò ń sunkún', 'Why are you crying?', 'what', 'is it that', 'came', 'that', 'you', '-ing', 'cry'), then: sent('b4b933f9', 'My knee hurts.', ['knee', 'my', '-ing', 'hurt', 'me']), p: ['To ask why, you ask what has come: {kí ló dé}. By itself it means “What is the matter?” <a href="../body/">More about everything that can hurt.</a>'] }
  ],
  yes: [
    { t: 'The house', pic: 'home', act: 'Open the door', undo: again, row: line('Ṣé Ṣadé wà nílé', 'Is she at home?', SE, 'a name', 'is', 'at home'), then: line('Rárá o ó ti jáde', 'No. She has gone out.', 'no', '', 'she', 'already', 'went out'), p: ['This is what you ask at the door of a friend.'] },
    { t: 'The night', pic: 'night', act: 'Take the night away', undo: again, row: line('Ṣé ẹ sùn dáadáa', 'Did you sleep well?', SE, 'you', 'slept', 'well'), then: line('Bẹ́ẹ̀ ni mà', 'Yes, ma’am.', 'yes', '', 'ma’am'), p: ['Many greetings are questions. The usual answer to this one is yes. <a href="../greetings/">The greetings have a page of their own.</a>'] },
    { t: 'The brother', pic: 'cross', act: 'Take the tray away from his face', undo: again, row: line('Ṣé kò bínú', 'Isn’t he annoyed?', SE, 'he is not', 'annoyed'), then: line('kò bínú', 'He is not annoyed.', 'he is not', 'annoyed'), p: ['If there is a “not” in the question, a bare yes or no can be misunderstood. Answer with the whole sentence, as here.'] }
  ],
  radio: [{ t: 'The radio', pic: 'radio', act: 'Turn it on', undo: again, row: made(row('', s('a', 'one that'), s('sọ̀rọ̀', 'talks'), s('má', 'does not'), k('gba_to_take', 'take', 'gbà'), k('esi_answer', 'answer', 'èsì')), 'asọ̀rọ̀mágbèsì', 'a radio'), then: sent('c068018d', 'The radio is on the table.', ['radio', 'is', 'on top of', 'table']), p: ['Literally it is “one who speaks and does not take an answer”.'] }],
  sayings: [
    { t: 'The way', pic: 'way', act: 'Bring her along the road', undo: again, row: line('Abèèrè kì í ṣìnà', 'One who asks does not get lost.', 'one who asks', 'never', '', 'misses the way'), p: ['{béèrè} is to ask, and {abèèrè} is a person who asks.'] },
    { t: 'The water pot', pic: 'stream', act: 'Walk on past the neighbour', undo: again, row: line('Oko lò ń lọ tàbí odò', 'To the farm, or to the stream?', 'farm', 'is it that you', '-ing', 'go', 'or', 'stream'), p: ['This proverb is about a question that has an obvious answer. The people of Ọ̀yọ́ see you with a water pot on your head, and still they ask. {tàbí} is or.'] },
    { t: 'The hairdresser', pic: 'vulture', act: 'Bring in the next customer', undo: again, row: line('Kí ni ìbá mú igún dé ọ̀dọ̀ onídìrí', 'What brings a vulture to the hairdresser?', 'what', 'is it that', 'would', 'take', 'vulture', 'arrive', 'place of', 'hairdresser'), p: ['A vulture has no feathers on its head. This is said of somebody who has no business being where they are.'] }
  ],
  riddles: [
    { t: 'The cup of the king', pic: 'fly', act: 'Lift the cup', undo: again, row: line('Kín ni ń bá ọba mutí', 'What drinks with the king?', 'what', 'is it that', '-ing', 'joins', 'king', 'drinks'), then: row('It is a fly.', s('eṣinṣin', 'fly')), p: ['A fly drinks from anybody’s cup, even from the king’s.'] },
    { t: 'The palace', pic: 'rain', act: 'Pull the cloud over the palace', undo: again, row: line('Kín ló ń kọjá lójúde ọba tí kò kí ọba o', 'What passes the king and does not greet him?', 'what', 'is it that', '-ing', 'passes', 'outside the home of', 'king', 'that', 'does not', 'greet', 'king', ''), then: row('It is rainwater.', s('Àgbàrá', 'torrent'), s('òjò', 'rain')), p: ['{kí} is here twice as two different words. In {kín ló} it is what, and in {kò kí ọba} it is to greet.'] }
  ]
};
// ---- words with a question in them
const ANY = s('kí', 'any'), HISTORY = {
  bawo: J(s('báwo', 'how'), [s('bá', 'to happen to do'), s('èwo', 'which')], [2], { loses: 1 }),
  nibo: J(s('níbo', 'where'), [k('ni_at', 'at', 'ní'), s('ibo', 'where')], [2], { loses: 1 }),
  ibeere: J(s('ìbéèrè', 'a question'), [s('ì', ''), s('bí', 'to ask'), s('èèrè', 'explanation')], [1, 2], { loses: 1 }),
  idahun: J(s('ìdáhùn', 'an answer'), [s('ì', ''), s('dá', 'to give'), k('ohun_voice', 'voice', 'ohùn')], [1, 3], { loses: 1 }),
  enikeni: J(s('ẹnikẹ́ni', 'anyone'), [k('eni_person', 'person', 'ẹni'), ANY, k('eni_person', 'person', 'ẹni')], [3, 4], { loses: 1 }),
  ohunkohun: J(s('ohunkóhun', 'anything'), [k('ohun_thing', 'thing', 'ohun'), ANY, k('ohun_thing', 'thing', 'ohun')], [4, 5], { loses: 1 }),
  ibikibi: J(s('ibikíbi', 'anywhere'), [k('ibi_place', 'place', 'ibi'), ANY, k('ibi_place', 'place', 'ibi')], [3, 4], { loses: 1 })
};
// ---- yes or no, without English
const Q = (id, pic, yes, no, ...gloss) => { const r = sent(id, yes, gloss); return { pic, plain: r, ask: { en: '', words: [{ yo: 'Ṣé', en: '' }, ...r.words.map((w, i) => ({ yo: i ? w.yo : w.yo[0].toLowerCase() + w.yo.slice(1), en: '' }))] }, yes, no }; };
const GATE = [Q('3ae3aaca', 'dog', 'The dog is sleeping.', 'The dog is awake.', 'dog', 'the', '-ing', 'sleep'), Q('8eeb00ae', 'book', 'My book is on the table.', 'The book is not on the table.', 'book', 'my', 'is', 'on top of', 'table'), Q('560582cc', 'door', 'The door is shut.', 'The door is open.', 'door', 'the', 'shut', 'tight'), Q('32259ff9', 'child', 'The child is playing.', 'The child is not playing.', 'child', 'the', '-ing', 'play'), Q('a57f0451', 'kitchen', 'Mother is in the kitchen.', 'Nobody is in the kitchen.', 'mother', 'is', 'in', 'house', 'cooking')];
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'Who, what and where' },
  { id: 'who', before: ['Here are three real questions, each with its answer. In two of them the question word is not at the very front.'], at: [moments('who', M.who)], q: 'The questions are from Oyekan Owomoyela’s collection of proverbs, the textbook Yorùbá Yé Mi and the Journal of West African Languages.' },

  { part: 2, h: 'How many, how much and which' },
  { id: 'count', at: [moments('count', M.count)], q: 'The first two are from Yorùbá Yé Mi. It writes {ni ó} as two words, and it writes some vowels double, the way they are spoken: {lóríi}, {ogúnun}. The cloth is from Wiktionary.' },

  { part: 3, h: 'When, how and why' },
  { id: 'how', at: [moments('how', M.how)], q: 'The birthday is from Wiktionary, the other two are from Yorùbá Yé Mi, which writes {ni o} as two words.' },

  { part: 4, h: 'Yes or no?', p: ['So far something was missing from the sentence, and you asked for it. But sometimes you know the whole sentence and only want to know whether it is true.'] },
  { id: 'came', at: [look('hide', 'data-mode="came" role="group" aria-label="A window with a blind, and a sentence"'), tells('came-tells', CAME_P)] },
  { id: 'yes', at: [moments('yes', M.yes)], q: 'From Yorùbá Yé Mi, and from Stevick and Aremu’s Yoruba Basic Course.' },

  { part: 5, h: 'Words made of questions and answers' },
  { id: 'inside', before: ['Some of the words that you have used on this page have older words inside them. {báwo}, “how”, has {èwo}, “which”, in it, and {níbo}, “where”, has {ní}, “at”. {ìdáhùn}, an answer, has {ohùn}, a voice.'], how: 'Lift a cloth, then touch an old word.', at: [cloths('bawo', 'nibo', 'ibeere', 'idahun')] },
  { id: 'any', before: ['{ẹni} is “person”. Say it twice with {kí} in the middle, and it means anyone at all. The same works for a thing and a place. We do not know whether this {kí} is the same word as {kí}, what.'], at: [cloths('enikeni', 'ohunkohun', 'ibikibi')] },
  { id: 'radio', at: [moments('radio', M.radio)], after: ['A Yorùbá king is called {Kábíyèsí}. Wiktionary gives two explanations of the name, and both are about asking: “Who can dare question?” and “There is no one who shall question you.”'], q: 'The parts of these words are from Wiktionary.' },

  { part: 6, h: 'What people say about asking, and two riddles' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], q: 'Numbers 73, 764 and 412 in Oyekan Owomoyela’s collection of proverbs.' },

  { id: 'riddles', h: 'Two riddles', before: ['A riddle is a question that somebody asks for fun.'], at: [moments('riddles', M.riddles)], q: 'Both riddles were written down by Adegbodu.' },

  { part: 7, h: 'Look and answer', p: ['Now without any English. Read the question, look at the picture, and answer.'] },
  { id: 'gate', at: [look('gate', 'role="group" aria-label="A picture and a question"'), `<div class="answer"><div class="picks" id="gate-picks"><button type="button" lang="yo" data-a="yes">${YES.yo}</button><button type="button" lang="yo" data-a="no">rárá</button></div><p class="says" id="gate-says" aria-live="polite"></p><button type="button" class="next" id="gate-next" hidden>Next</button></div>`], q: 'We made these questions by putting {ṣé} in front of sentences that we have recorded.' }
];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>All the question words</h2><p>You have just used the first three. The others come up in the pictures below. People often type them without the marks: ta ni, ki ni, nibo, se.</p></div>
<div class="names">
${[['Something is missing', [['ta', 'who'], ['kí', 'what'], ['níbo', 'where'], ['dà', 'where is it? Behind the thing you miss'], ['èwo', 'which one'], ['mélòó', 'how many'], ['eélòó', 'how much'], ['báwo', 'how'], ['nígbà wo', 'when'], ['kí ló dé', 'why; what is the matter']]], ['Yes or no', [['ṣé', 'is it so? At the front'], ['bí', 'is it so? At the very end'], ['bẹ́ẹ̀ni', 'yes'], ['rárá', 'no']]]].map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(([yo, en]) => `<li>${prose(yo === 'bẹ́ẹ̀ni' ? `[[bẹ́ẹ̀ni|${YES.say}]]` : `{${yo}}`)} <span>${en}</span></li>`).join('')}</ul></div>`).join('\n')}
</div>
</section>`;
const TOC = [['Who, what and where:', 'a door, a cup and a lost book.', 'Who'], ['How many, how much and which:', 'on the table and at the market.', 'Count'], ['When, how and why:', 'a birthday, a bicycle and a knee.', 'Why'], ['Yes or no?', 'A word at the front, or a word at the end.', 'Yes'], ['Words made of questions and answers:', 'anyone, anywhere, and a radio.', 'Inside'], ['What people say about asking, and two riddles:', 'a road, a water pot, a vulture and a king.', 'Sayings'], ['Look and answer:', 'five pictures without English.', 'Answer']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'asking/', title = 'Questions in Yorùbá';
const desc = 'Who is ta, what is kí, where is níbo, and the question word goes to the front. For yes or no you put ṣé before the sentence. Pull a blind over part of a picture and see the question appear.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ta', 'kí', 'níbo', 'mélòó', 'báwo', 'ṣé'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Questions', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: ta, kí, níbo, ṣé</title>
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
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p class="aloud">${prose('{Màmá ra aṣọ ní ọjà.}')}</p>
<p>Mother bought cloth at the market.</p>
<p>Somebody tells you this, but there is one part that you did not catch. In English you ask “Who bought cloth?”, “What did Mother buy?” or “Where did Mother buy cloth?”. What do you ask in Yorùbá? Pull a blind down over the part that you want to ask about.</p>
</section>
<div class="look first-wall" data-scene="hide" data-mode="wall" role="group" aria-label="Three windows with blinds, and a sentence"></div>
${tells('wall-tells', WALL_P)}
<div class="answer"><p>${prose('Whichever blind you pull down, the question word is at the front with {ni} behind it, and there is no word like “did”. The answer can go to the front in the same way. <a href="../first/">There is a page about putting a word first.</a>')}</p></div>
NAMES
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>To ask your first questions you need parts 1 and 4: who, what and where, and then yes or no.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../days/">Days and time in Yorùbá</a> <a href="../first/">The important word first in Yorùbá</a> <a href="../describing/">Describing things in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../in-colour/">Colours in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, wall: WALL, came: CAME, gate: GATE, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/asking/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

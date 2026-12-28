// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/colours-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/in-colour/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/in-colour/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, cut, k, s, sent, line, row, made, J, prose, moments, cloths, plain, block, known, tells } = kit('colours-forms.md');
// ---- the first picture: one cloth, nine pots of dye, three words
const CLOTH = k('aso_cloth', 'cloth', 'aṣọ'), DARK = s('dúdú', 'dark', { say: cut('55280e75', 4) }), RED = s('pupa', 'red'), WHITE = s('funfun', 'white'), WORD = { funfun: WHITE, pupa: RED, dudu: DARK };
const POTS = [['white', 'funfun'], ['cream', 'funfun'], ['yellow', 'pupa'], ['orange', 'pupa'], ['red', 'pupa'], ['purple', 'dudu'], ['deep blue', 'dudu'], ['black', 'dudu'], ['deep green', 'dudu']];
const ROWS = Object.fromEntries(Object.entries(WORD).map(([key, w]) => [key, row('', CLOTH, w)])), ORDERS = ['pupa', 'dudu', 'funfun'];
const DYE_P = [
  { key: 'funfun', rows: [ROWS.funfun], p: ['{funfun} is white. Cream and other very pale colours belong to it too.'] },
  { key: 'pupa', rows: [ROWS.pupa], p: ['{pupa} is red, but it goes further than our red. Yellow, orange and red all have this one word. Said of a person, it means that their skin is light.'] },
  { key: 'dudu', rows: [ROWS.dudu], p: ['{dúdú} is black, and it is also every other dark colour: purple, deep blue and deep green. It is an everyday word for dark skin as well.'] }
];
// ---- pictures
const again = 'Touch it to do it again', DONKEY = k('ketekete_donkey', 'donkey', 'kẹ́tẹ́kẹ́tẹ́'), LEAF = k('ewe_leaf', 'leaf', 'ewé'), BIRD = k('eye_bird', 'bird', 'ẹyẹ');
const ZEBRA = { ...row('A zebra', DONKEY, s('abìlà', 'striped')), say: k('ketekete_abila_zebra', 'zebra', 'kẹ́tẹ́kẹ́tẹ́ abìlà').say };
const ONI = s('oní', 'one who has'), CHALK = s('ẹfun', 'chalk');
const M = {
  turn: [
    { t: 'The bird', pic: 'dip', act: 'Take the bird through the dye', undo: again, row: line('Ẹyẹ yẹn dúdú', 'That bird is black.', BIRD, 'that', { ...DARK, en: 'is black' }), p: ['There is no word for “is” here. {dúdú} is used as a verb here and means “is black”.'] },
    { t: 'The plantain', pic: 'ripen', act: 'Take the sun across the sky', undo: again, row: sent('1da626ce', 'This plantain is ripe.', ['plantain', '', 'this', 'already', 'ripened']), p: ['A green one is called {ọ̀gẹ̀dẹ̀ dúdú}, a dark one. As the sun ripens it, it turns yellow, and {pọ́n} says both things at once: to ripen and to turn red. A yellow plantain has turned red, because yellow belongs to {pupa}.'] },
    { t: 'The ram', pic: 'ram', act: 'Take the ram across the river', undo: again, row: line('Àgbò dúdú kọjá odò ó di funfun', 'The black ram crossed the river and became white.', 'ram', { ...DARK, en: 'black' }, 'crossed', 'river', 'it', 'became', 'white'), p: ['The small word {di} means to become. It stands in front of what the ram is now. This is a Yorùbá proverb.'] }
  ],
  birds: [
    { t: 'The white bird', pic: 'egret', act: 'Bring the bird down to the house', undo: again, row: line('lékèélékèé a yalé ẹlẹ́fun', 'The cattle egret goes to the house of the chalk seller.', 'cattle egret', '', 'goes to the house', 'chalk seller'), p: ['The cattle egret is a white bird, and chalk is white. Chalk is {ẹfun}, and {funfun} has the same {fun} in it, “to be white”.'] },
    { t: 'The blue bird', pic: 'turaco', act: 'Bring the bird down to the house', undo: again, row: line('agbe a yalé aláró', 'The blue turaco goes to the house of the indigo seller.', 'blue turaco', '', 'goes to the house', 'indigo seller'), p: ['{aró} is indigo, the plant dye that makes cloth dark blue. Deep blue belongs to {dúdú}.'] },
    { t: 'The red bird', pic: 'aluko', act: 'Bring the bird down to the house', undo: again, row: line('àlùkò a yalé olósùn', 'The red turaco goes to the house of the camwood seller.', 'red turaco', '', 'goes to the house', 'camwood seller'), p: ['{osùn} is a red powder made from the wood of the camwood tree. It belongs to {pupa}.'] },
    { t: 'Who owns the colour?', pic: 'two', act: 'Take them down to the pots', undo: again, row: line('Agbe ló laró àlùkò ló losùn', 'One bird owns the blue dye, the other the red.', 'blue turaco', 'it is who', 'owns indigo', 'red turaco', 'it is who', 'owns camwood'), p: ['This is a second proverb about the same birds. In {laró} and {losùn} you hear {ní}, “to have”, joined to the name of the dye.'] }
  ],
  sellers: [
    { t: 'Chalk', pic: 'chalk', act: 'Put the chalk on her table', undo: again, blank: 1, row: made(row('', ONI, CHALK), 'ẹlẹ́fun', 'a chalk seller'), p: ['{oní} means “one who has”. In front of {ẹfun} three things happen to it. Its first vowel becomes {ẹ}, the vowel that {ẹfun} begins with. Its {n} becomes {l}. Its {í} is dropped, but the high tone stays and moves to the next vowel.'] },
    { t: 'Indigo', pic: 'indigo', act: 'Put the indigo on his table', undo: again, blank: 1, row: made(row('', ONI, s('aró', 'indigo')), 'aláró', 'an indigo seller'), p: ['{aró} begins with {a}, so the word for its seller begins with {a} as well.'] },
    { t: 'Camwood', pic: 'camwood', act: 'Put the camwood on her table', undo: again, blank: 1, row: made(row('', ONI, s('osùn', 'camwood')), 'olósùn', 'a camwood seller'), p: ['{osùn} begins with {o}, and so does {oní}. This time the first vowel can stay as it is.'] },
    { t: 'Palm oil', pic: 'oilseller', act: 'Put the oil on his table', undo: again, blank: 1, row: made(row('', ONI, s('epo', 'oil')), 'elépo', 'a palm oil seller'), p: ['{epo} begins with {e}, so its seller is {elépo}. There is a proverb about what happens to white clothes at that table. It is <a href="#sayings">further down the page</a>.'] }
  ],
  like: [
    { t: 'The leaf', pic: 'leaf', act: 'Lay the leaf on the cloth', undo: again, row: line('Ó dúdú bí ewé', 'It is dark like a leaf.', 'it', { ...DARK, en: 'is dark' }, 'like', LEAF), p: ['If you want to say which dark colour you mean, name something that has it. {bí} is like.'] },
    { t: 'The charcoal', pic: 'coal', act: 'Lay the charcoal on the cloth', undo: again, row: line('Ó dúdú bí èédú', 'It is dark like charcoal.', 'it', { ...DARK, en: 'is dark' }, 'like', 'charcoal'), p: ['The leaf was green and the charcoal is black, and the sentence starts in the same way for both of them.'] },
    { t: 'The ash', pic: 'ash', act: 'Lay some ash on the cloth', undo: again, row: line('Ó funfun bí eérú', 'It is white like ash.', 'it', 'is white', 'like', 'ash'), p: ['This is how you can say that something is pale grey.'] }
  ],
  stripe: [
    { t: 'The donkey', pic: 'zebra', act: 'Paint the donkey', undo: again, blank: 1, row: ZEBRA, then: sent('55280e75', 'A zebra has black and white colours.', ['donkey', 'striped', 'has', 'colour', 'black', 'and', 'white']), p: ['The Yorùbá name of the zebra says exactly what you have done: a striped donkey. The describing word comes after the animal.'] },
    { t: 'The cloth', pic: 'unfold', act: 'Unfold the cloth', undo: again, row: sent('831653a3', 'I bought a striped cloth at the market.', ['I', 'bought', 'cloth', 'striped', 'at', 'market']), p: ['Cloth can be {abìlà} too.'] }
  ],
  cook: [
    { t: 'The egg', pic: 'egg', act: 'Lift off the shell', undo: again, row: line('pupa ẹyin', 'The yolk', 'red', 'egg'), p: ['The yolk is the red of the egg, although nobody would call it red in English. The white is {funfun ẹyin}, just as in English.'] },
    { t: 'The oil', pic: 'oil', act: 'Pour the oil', undo: again, row: line('epo pupa', 'Palm oil', 'oil', 'red'), p: ['Palm oil is orange. In Yorùbá it is red oil.'] },
    { t: 'The leaves', pic: 'soup', act: 'Put the leaves into the pot', undo: again, row: made(row('', LEAF, s('dú', 'be dark')), 'ewédú', 'a green soup'), p: ['{dú}, “to be dark”, is the short word inside {dúdú}. The leaf that cooks into a dark green soup is the dark leaf.'] }
  ],
  sayings: [
    { t: 'White clothes', pic: 'stall', act: 'Bring the girl to the oil seller', undo: again, row: line('Aláṣọ àlà kì í jókòó sísọ̀ elépo', 'Nobody in white sits down at the oil seller’s stall.', 'one who wears', 'white cloth', 'never', '', 'sits', 'at the stall', 'oil seller'), p: ['You have met {elépo}, the oil seller. {aláṣọ} is made in the same way, from {oní} and {aṣọ}, “cloth”. Palm oil leaves a red stain that does not come out of a white dress.'] },
    { t: 'The camwood bowl', pic: 'bowl', act: 'Turn the bowl over', undo: again, row: line('Kì í tán nígbá osùn kó má ba àlà jẹ́', 'The camwood bowl is never so empty that it cannot spoil white cloth.', 'never', '', 'is finished', 'in the bowl', 'camwood', 'so that', 'not', 'spoil', 'white cloth', 'spoil'), p: ['The bowl looks empty, but there is always a little red dust left in it. {bàjẹ́}, “to spoil”, has two parts, and what is spoilt goes between them: {ba àlà jẹ́}. <a href="../feelings/#done">It is the same when somebody makes you sad.</a>'] }
  ],
  riddles: [
    { t: 'There and back', pic: 'akara', act: 'Take it into the oil and out again', undo: again, row: line('Mò ń lọ ó funfun mò ń bọ̀ ó pupa', 'I go and it is white. I come back and it is red.', 'I', '-ing', 'go', 'it', 'is white', 'I', '-ing', 'come back', 'it', 'is red'), then: row('It is a bean cake.', s('àkàrà', 'bean cake')), p: ['It is white when it goes into the hot oil, and reddish brown when it comes out.'] },
    { t: 'The black pot', pic: 'pot', act: 'Pull it out of the bush', undo: again, row: line('Ìkòkò dúdú fẹ̀yìn ti igbó', 'A black pot is leaning on the bush.', 'pot', { ...DARK, en: 'black' }, 'leans its back', 'against', 'bush'), then: row('It is a snail.', s('ìgbín', 'snail')), p: ['It is round and dark, and it carries its house wherever it goes.'] }
  ]
};
// ---- words with a colour in them
const FUN = s('fun', 'to be white'), DU = s('dú', 'to be dark');
const HISTORY = {
  funfun: J(s('funfun', 'white'), [FUN, FUN], [1]),
  dudu: J(s('dúdú', 'dark', { say: DARK.say }), [DU, DU], [1]),
  ewedu: J(s('ewédú', 'a green soup'), [LEAF, DU], [2]),
  eedu: J(s('èédú', 'charcoal'), [s('è', 'the thing that'), s('dídú', 'is black')], [1], { loses: 1 }),
  efun: J(s('ẹfun', 'chalk'), [s('ẹ', 'the thing that'), FUN], [1]),
  iponju: J(s('ìpọ́njú', 'trouble'), [s('ì', ''), s('pọ́n', 'to turn red'), k('oju_eye', 'eyes', 'ojú')], [1, 4], { loses: 1 })
};
const sells = (yo, is, thing) => ({ yo: s(yo, is).yo, en: is, of: [ONI, thing] });
const COLD = { eleja: sells('ẹlẹ́ja', 'a fish seller', s('ẹja', 'fish')), onile: sells('onílé', 'a landlord', s('ilé', 'house')), elemu: sells('ẹlẹ́mu', 'a palm wine seller', s('ẹmu', 'palm wine')), oloja: sells('ọlọ́jà', 'a market trader', s('ọjà', 'market')) };
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'It is dark, it turns red, it becomes white', p: ['The three words can also be verbs. You use them to say that something is dark, or that it turns red or white.'] },
  { id: 'turn', at: [moments('turn', M.turn)], q: 'The plantain is one of our recordings. The bird is from Wiktionary. The ram is number 4676 in Oyekan Owomoyela’s collection of proverbs.' },

  { part: 2, h: 'Three birds and their dyes', p: ['An old proverb gives each of the three colour words a bird and a material of its own. At daybreak each bird flies to the person who sells its colour.'] },
  { id: 'birds', at: [moments('birds', M.birds)], after: ['You can also <a href="../body/#birds">send all three birds out at dawn</a>, on the page about the body.'], q: 'Numbers 2023 and 4121 in Oyekan Owomoyela’s collection of proverbs. We have not found a grammar that explains the small {a} in the first one, so it has no English under it.' },
  { id: 'sellers', h: 'Somebody who has it', before: ['The names of the three sellers are made in the same way, and so is the name of somebody who sells palm oil. The table is still empty. Put something on it, and the person behind it gets a name.'], at: [moments('sellers', M.sellers)], after: ['Only in front of {i}, or in front of a consonant, does {oní} stay as it is: {onílé}, “one who has a house”. It does not always mean a seller. It can be somebody who owns the thing, and it can be what a person is like. <a href="../feelings/#like">Somebody who has patience is {onísùúrù}.</a>'] },
  { id: 'read', h: 'What does this person have?', before: ['You have not met these four words on this page. Take {oní} away from the beginning, and look for what is left.'], at: [look('cold'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another word</button></div>'], q: 'The four words and their parts are from Wiktionary.' },

  { part: 3, h: 'A short word, said twice' },
  { id: 'twice', before: ['{funfun} and {dúdú} are each made from a shorter word, said twice.'], how: 'Lift a cloth, then touch an old word to see where else it is hiding.', at: [cloths('funfun', 'dudu')], after: ['{pupa} was probably made in this way too, from an old word {pa}, “to be red”. Many other describing words double their beginning. <a href="../describing/#forms">“Tall”, “hard” and “short” do it on the page about describing things.</a>'] },
  { id: 'inside', before: ['The short words are in the names of things as well. Chalk is what is white, and charcoal is what is black. When somebody is in trouble, their eyes turn red.'], at: [cloths('efun', 'eedu', 'ewedu', 'iponju')], q: 'The parts of these words are from Wiktionary.' },

  { part: 4, h: 'Dark like what?' },
  { id: 'like', at: [moments('like', M.like)], after: ['There are also names made with {àwọ̀}, colour. They work in the same way, with something that everybody has seen. Green is {àwọ̀ ewé}, leaf colour. Grey is {àwọ̀ eérú}, ash colour. Blue is {àwọ̀ ọ̀run}, sky colour, and brown is {àwọ̀ ilẹ̀}, earth colour.'], q: 'The three sentences are from the textbook Yorùbá Yé Mi. The names with àwọ̀ are from Wiktionary.' },

  { part: 5, h: 'Stripes' },
  { id: 'stripe', at: [moments('stripe', M.stripe)] },

  { part: 6, h: 'In the kitchen' },
  { id: 'cook', at: [moments('cook', M.cook)] },

  { part: 7, h: 'Sayings and riddles' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], q: 'Numbers 181 and 1659 in Oyekan Owomoyela’s collection of proverbs.' },

  { id: 'riddles', h: 'Two riddles', at: [moments('riddles', M.riddles)], q: 'Both riddles were written down by Babátúndé Pópóọlá, 2025.' },

  { part: 8, h: 'Find every pot', p: ['Now without any English. Find all the pots that belong to the word on the board.'] },
  { id: 'seek', at: [look('dye', 'data-mode="seek" role="group" aria-label="A word, and nine pots of dye"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'] }
];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Colours to say</h2><p>${prose('The three words come first. The names under them are for when you want to be more exact, and they begin with {àwọ̀}, “colour”. People often type all of these without the marks: pupa, dudu, funfun, awo.')}</p></div>
<div class="names">
${[['Three words for all of them', [['funfun', 'white, and very pale colours'], ['pupa', 'red, orange and yellow'], ['dúdú', 'black, and all dark colours']]], ['The colour of something', [['àwọ̀', 'colour'], ['àwọ̀ ewé', 'green: leaf colour'], ['àwọ̀ ọ̀run', 'blue: sky colour'], ['àwọ̀ aró', 'indigo: dye colour'], ['àwọ̀ ilẹ̀', 'brown: earth colour'], ['àwọ̀ eérú', 'grey: ash colour']]]].map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(([yo, en]) => `<li>${prose(yo === 'dúdú' ? `[[dúdú|${DARK.say}]]` : `{${yo}}`)} <span>${en}</span></li>`).join('')}</ul></div>`).join('\n')}
</div>
</section>`;
const TOC = [['It is dark, it turns red, it becomes white:', 'a bird, a plantain and a ram.', 'Turn'], ['Three birds and their dyes:', 'chalk, indigo, camwood, and the people who sell them.', 'Birds'], ['A short word, said twice:', 'what white, chalk and charcoal are made of.', 'Twice'], ['Dark like what?', 'A leaf, charcoal and ash.', 'Like'], ['Stripes:', 'how a donkey becomes a zebra.', 'Stripes'], ['In the kitchen:', 'an egg, palm oil and a green soup.', 'Cook'], ['Sayings and riddles:', 'white clothes, a bowl of red dust and something hot.', 'Sayings'], ['Find every pot:', 'three words and nine colours.', 'Find']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'in-colour/', title = 'Colours in Yorùbá';
const desc = 'Red in Yorùbá is pupa, black is dúdú, white is funfun, and these three words cover every other colour too. Pull a cloth along nine pots of dye and see where the word changes.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['pupa', 'dúdú', 'funfun', 'àwọ̀'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Colours', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: pupa, dúdú, funfun</title>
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
<p>${prose(`Red is {pupa}, black is [[dúdú|${DARK.say}]] and white is {funfun}. A red cloth is {aṣọ pupa}, with the colour after the cloth.`)}</p>
<p>But what do you call a yellow cloth, or a green one? Pull the cloth along the nine pots of dye and see which word it gets in each.</p>
</section>
<div class="look first-wall" data-scene="dye" role="group" aria-label="A cloth on a line, and nine pots of dye"></div>
${tells('dye-tells', DYE_P)}
NAMES
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../describing/">Describing things in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../creatures/">Animals in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../body/">The body in Yorùbá</a> <a href="../colours/">Paint a zebra</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, pots: POTS, rows: ROWS, orders: ORDERS, cold: COLD, coldOrder: Object.keys(COLD), coldAsk: 'What does this person have?', moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/in-colour/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

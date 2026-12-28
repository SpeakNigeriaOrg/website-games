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
const M = {
  turn: [
    { t: 'The bird', pic: 'dip', act: 'Take the bird through the dye', undo: again, row: line('Ẹyẹ yẹn dúdú', 'That bird is black.', BIRD, 'that', { ...DARK, en: 'is black' }), p: ['There is no word for “is” here. {dúdú} does that work itself, the way a verb does.'] },
    { t: 'The plantain', pic: 'ripen', act: 'Take the sun across the sky', undo: again, row: sent('1da626ce', 'This plantain is ripe.', ['plantain', '', 'this', 'already', 'ripened']), p: ['A green one is called {ọ̀gẹ̀dẹ̀ dúdú}, a dark one. As the sun ripens it, it turns yellow, and {pọ́n} says both things at once: to ripen and to turn red. A yellow plantain has turned red, because yellow belongs to {pupa}.'] },
    { t: 'The ram', pic: 'ram', act: 'Take the ram across the river', undo: again, row: line('Àgbò dúdú kọjá odò ó di funfun', 'The black ram crossed the river and became white.', 'ram', { ...DARK, en: 'black' }, 'crossed', 'river', 'it', 'became', 'white'), p: ['The small word {di} means to become. It stands in front of what the ram is now. This is a Yorùbá proverb.'] }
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
    { t: 'The leaves', pic: 'soup', act: 'Put the leaves into the pot', undo: again, row: made(row('', LEAF, s('dú', 'be dark')), 'ewédú', 'a green soup'), p: ['{dú} is the short word from which {dúdú} is made. The leaf that cooks into a dark green soup is the dark leaf.'] }
  ],
  sayings: [
    { t: 'Two birds', pic: 'two', act: 'Take them down to the pots', undo: again, row: line('Agbe ló laró àlùkò ló losùn', 'One bird owns the blue dye, the other the red.', 'blue turaco', 'it is who', 'owns indigo', 'red turaco', 'it is who', 'owns camwood'), p: ['Two real birds, one blue and one with red wings. {aró} is indigo, the blue dye, and {osùn} is a red powder made from camwood. Each word is joined to the word before it here.'] },
    { t: 'White clothes', pic: 'stall', act: 'Bring the girl to the oil seller', undo: again, row: line('Aláṣọ àlà kì í jókòó sísọ̀ elépo', 'Nobody in white sits down at the oil seller’s stall.', 'one who wears', 'white cloth', 'never', '', 'sits', 'at the stall', 'oil seller'), p: ['Now you know why. The same red oil that is so good in the soup never comes out of a white dress.'] }
  ],
  riddles: [
    { t: 'There and back', pic: 'akara', act: 'Take it into the oil and out again', undo: again, row: line('Mò ń lọ ó funfun mò ń bọ̀ ó pupa', 'I go and it is white. I come back and it is red.', 'I', '-ing', 'go', 'it', 'is white', 'I', '-ing', 'come back', 'it', 'is red'), then: row('It is a bean cake.', s('àkàrà', 'bean cake')), p: ['Somebody goes into hot oil white and comes out reddish brown. Who is it?'] },
    { t: 'The black pot', pic: 'pot', act: 'Pull it out of the bush', undo: again, row: line('Ìkòkò dúdú fẹ̀yìn ti igbó', 'A black pot is leaning on the bush.', 'pot', { ...DARK, en: 'black' }, 'leans its back', 'against', 'bush'), then: row('It is a snail.', s('ìgbín', 'snail')), p: ['It is round and dark, and it carries its house wherever it goes.'] }
  ]
};
// ---- words with a colour in them
const HISTORY = {
  eedu: J(s('èédú', 'charcoal'), [s('è', 'the thing that'), s('dídú', 'is black')], [1], { loses: 1 }),
  efun: J(s('ẹfun', 'chalk'), [s('ẹ', 'the thing that'), s('fun', 'is white')], [1]),
  iponju: J(s('ìpọ́njú', 'trouble'), [s('ì', ''), s('pọ́n', 'to turn red'), k('oju_eye', 'eyes', 'ojú')], [1, 4], { loses: 1 })
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'It is dark, it turns red, it becomes white', p: ['A colour does not have to stay as it is. These three words can also be verbs.'] },
  { id: 'turn', at: [moments('turn', M.turn)], q: 'The plantain is one of our recordings. The bird is from Wiktionary. The ram is number 4676 in Oyekan Owomoyela’s collection of proverbs.' },

  { part: 2, h: 'Dark like what?' },
  { id: 'like', at: [moments('like', M.like)], after: ['There are also names made with {àwọ̀}, colour. They work in the same way, with something that everybody has seen. Green is {àwọ̀ ewé}, leaf colour. Grey is {àwọ̀ eérú}, ash colour. Blue is {àwọ̀ ọ̀run}, sky colour, and brown is {àwọ̀ ilẹ̀}, earth colour.'], q: 'The three sentences are from the textbook Yorùbá Yé Mi. The names with àwọ̀ are from Wiktionary.' },

  { part: 3, h: 'Stripes' },
  { id: 'stripe', at: [moments('stripe', M.stripe)] },

  { part: 4, h: 'In the kitchen' },
  { id: 'cook', at: [moments('cook', M.cook)] },
  { id: 'inside', before: ['Some other words have a colour inside them. When somebody is in trouble, their eyes turn red.'], how: 'Lift a cloth, then touch an old word.', at: [cloths('eedu', 'efun', 'iponju')], q: 'The parts of these words are from Wiktionary.' },

  { part: 5, h: 'What people say' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], q: 'Numbers 4121 and 181 in Oyekan Owomoyela’s collection of proverbs.' },

  { part: 6, h: 'Two riddles' },
  { id: 'riddles', at: [moments('riddles', M.riddles)], q: 'Both riddles were written down by Babátúndé Pópóọlá, 2025.' },

  { part: 7, h: 'Find every pot', p: ['Now without any English. Find all the pots that belong to the word on the board.'] },
  { id: 'seek', at: [look('dye', 'data-mode="seek" role="group" aria-label="A word, and nine pots of dye"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'] }
];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Colours to say</h2></div>
<div class="names">
${[['Three words for all of them', [['funfun', 'white, and very pale colours'], ['pupa', 'red, orange and yellow'], ['dúdú', 'black, and all dark colours']]], ['The colour of something', [['àwọ̀', 'colour'], ['àwọ̀ ewé', 'green: leaf colour'], ['àwọ̀ ọ̀run', 'blue: sky colour'], ['àwọ̀ aró', 'indigo: dye colour'], ['àwọ̀ ilẹ̀', 'brown: earth colour'], ['àwọ̀ eérú', 'grey: ash colour']]]].map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(([yo, en]) => `<li>${prose(yo === 'dúdú' ? `[[dúdú|${DARK.say}]]` : `{${yo}}`)} <span>${en}</span></li>`).join('')}</ul></div>`).join('\n')}
</div>
</section>`;
const TOC = [['It is dark, it turns red, it becomes white:', 'a bird, a plantain and a ram.', 'Turn'], ['Dark like what?', 'A leaf, charcoal and ash.', 'Like'], ['Stripes:', 'how a donkey becomes a zebra.', 'Stripes'], ['In the kitchen:', 'an egg, palm oil and a green soup.', 'Cook'], ['What people say:', 'two birds, and a girl in white.', 'Sayings'], ['Two riddles:', 'one of them is hot.', 'Riddles'], ['Find every pot:', 'three words and nine colours.', 'Find']];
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
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>${prose(`Red is {pupa}, black is [[dúdú|${DARK.say}]] and white is {funfun}. The word for colour is {àwọ̀}. The colour comes after the thing: {aṣọ pupa}, a red cloth.`)}</p>
<p>People type them without the marks: pupa, dudu, funfun, awo.</p>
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
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, pots: POTS, rows: ROWS, orders: ORDERS, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/in-colour/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

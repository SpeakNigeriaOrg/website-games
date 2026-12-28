// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/describing-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/describing/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/describing/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, X, cut, k, s, sent, line, row, made, J, prose, moments, cloths, plain, block, known, tells } = kit('describing-forms.md');
const put = (w, yo, en) => ({ ...w, yo: yo ?? w.yo, en: en ?? w.en }), NAA = s('náà', 'the', { say: cut('fe915f5d', 1) });
const KERE = s('kéré', 'is small'), TOBI = s('tóbi', 'is big'), GA = s('ga', 'is tall', { say: cut('8efa3cc3', 2) }), JU = s('jù', 'too much'), KEKERE = k('kekere_small', 'small', 'kékeré'), NLA = s('ńlá', 'big', { say: cut('1b3efc73', 3) });
// ---- the first picture: a cap that is pulled from too small to too big
const CAP = put(k('fila_hat', 'cap', 'fìlà'), 'Fìlà');
const SIZE = [row('The cap is too small.', CAP, NAA, KERE, JU), row('The cap is small.', CAP, NAA, KERE), row('The cap fits me.', CAP, NAA, s('wọ̀', 'fits'), s('mí', 'me')), row('The cap is big.', CAP, NAA, TOBI), row('The cap is too big.', CAP, NAA, TOBI, JU)];
const SIZE_P = [
  ['This is the sentence from above with one more word. {jù} behind {kéré} means “too”: the cap is too small.'],
  ['{kéré} by itself already says “is small”. No word has been left out.'],
  ['{wọ̀} is “to fit”, and {mí} is “me”. “Fits” is a verb, and it stands straight after “the cap”, where {kéré} stood before. {kéré} is a verb as well. It does not mean “small” but “to be small”, so the “is” that you were looking for is part of it.'],
  ['{tóbi} is a verb of the same kind: “to be big”.'],
  ['Here is {jù} again. It can also be a verb of its own, “to pass” or “to go beyond”. The cap is big and goes beyond the size that fits.']
].map((p, i) => ({ key: i, rows: [SIZE[i]], p }));
// ---- a tree beside a house
const TREE = s('Igi', 'tree'), HOUSE = k('ile_home', 'house', 'ilé'), REACH = s('tó', 'reaches');
const PASS = [row('The tree is not as tall as the house.', TREE, NAA, s('kò', 'not', { say: cut('aab1b437', 6) }), GA, REACH, HOUSE), row('The tree is as tall as the house.', TREE, NAA, GA, REACH, HOUSE), row('The tree is taller than the house.', TREE, NAA, GA, s('ju', 'passes'), HOUSE, k('lo_go', 'goes', 'lọ'))];
const PASS_P = [
  ['{ga} is “to be tall”, and {tó} is “to reach”. The tree is tall, but its height does not reach the house. Pull it up.'],
  ['Now it reaches.'],
  ['The tree is tall, passes the house, and goes on. {ju} is the {jù} that you know from “too big”. In front of a noun its low tone rises to the middle. {ju} … {lọ} does the work of “-er than” in English, and it can stand behind any describing verb.']
].map((p, i) => ({ key: i, rows: [PASS[i]], p }));
// ---- six dogs
const DOG = k('aja_dog', 'dog', 'ajá'), WHICH = { dog: put(DOG, 'Ajá'), kekere: { ...KEKERE, name: 'small' }, nla: { ...NLA, name: 'big' }, dudu: { ...s('dúdú', 'black', { say: cut('55280e75', 4) }), name: 'black' }, funfun: { ...s('funfun', 'white'), name: 'white' } };
// ---- pictures
const again = 'Touch it to do it again';
const M = {
  like: [
    { t: 'The plantain', pic: 'ripe', act: 'Pull the sun across the sky', undo: again, row: sent('1da626ce', 'This plantain is ripe.', ['plantain', '', 'this', 'has already', 'got ripe']), p: ['{ti} stands in front of a verb and says that it has already happened, as in “he has already come”. It can stand in front of “ripe” too, because in Yorùbá that is a verb.'] },
    { t: 'The room', pic: 'clean', act: 'Sweep the room', undo: again, row: sent('0625c53f', 'My room is very clean.', ['room', 'my', 'is clean', 'very']), p: ['{gan-an}, very, comes after the describing word.'] },
    { t: 'The cloth', pic: 'dirty', act: 'Pull the cloth down', undo: again, row: sent('dc7d1ecc', 'The cloth is dirty.', ['cloth', 'the', 'is dirty']), p: ['{ìdọ̀tí} is dirt, and {dọ̀tí} is to be dirty.'] },
    { t: 'The water', pic: 'hot', act: 'Put the pot on the fire', undo: again, row: sent('fd59f124', 'The water is already hot.', ['water', 'the', 'already', 'is hot']), p: ['Here is the {ti} that you saw with the plantain. Without it you would only say that the water is hot. With it you say that the water has become hot.'] },
    { t: 'The rabbit', pic: 'tiny', act: 'Lift the leaf', undo: again, row: sent('cbb0c800', 'The baby rabbit is very small.', ['child', 'rabbit', 'the', 'is small', 'very']), p: ['{ọmọ ehoro} is the child of a rabbit.'] }
  ],
  same: [
    { t: 'The palm tree', pic: 'palm', act: 'Pull him up', undo: again, row: line('Ó ga bí ọ̀pẹ', 'He is as tall as a palm tree.', 'he', 'is tall', 'like', 'palm tree'), p: ['{bí} is like. You use it for a comparison that nobody takes literally. To say that two things really have the same height, you use {tó}, as with the tree and the house.'] },
    { t: 'The honey', pic: 'honey', act: 'Give him a spoon of it', undo: again, row: line('Ó dùn bí oyin', 'It is as sweet as honey.', 'it', 'is sweet', 'like', 'honey'), p: ['{dùn} is for everything that is pleasant: food, a voice, and even your inside, when you are happy. <a href="../feelings/">More on the page about feelings.</a>'] },
    { t: 'The bitter leaf', pic: 'bitter', act: 'Give him a leaf', undo: again, row: line('Ó korò bí ewúro', 'It is as bitter as bitter leaf.', 'it', 'is bitter', 'like', 'bitter leaf'), then: line('Adùn ní ń gbẹ̀hìn ewúro', 'The aftertaste of bitter leaf is sweet.', 'sweetness', 'it is that', '-ing', 'comes after', 'bitter leaf'), p: ['{ewúro} is a leaf that people eat, and the proverb says what happens when you go on chewing. {adùn}, sweetness, is made from {dùn}.'] }
  ],
  sayings: [
    { t: 'The pepper', pic: 'pepper', act: 'Let him bite into it', undo: again, row: line('Ata-á kéré ìjá jù ú', 'Pepper is small, but its fight is bigger.', 'pepper', 'is small', 'fight', 'passes', 'it'), p: ['The {á} after {ata}, pepper, is not a separate word. The voice goes up at the end of the subject, just before the verb, and Owomoyela writes that as an extra vowel. {jù} is “to pass” here: the fight goes beyond the size of the pepper.'] },
    { t: 'The toad', pic: 'toad', act: 'Pull the toad up as far as it goes', undo: again, row: line('Kékeré lọ̀pọ̀lọ́ fi ga ju ilẹ̀ lọ', 'The toad is only a little taller than the ground.', 'a little', 'it is that the toad', 'by', 'is tall', 'passes', 'ground', 'goes'), p: ['This is the sentence about the tree and the house once more, with {kékeré} at the front to say by how much.'] },
    { t: 'The dancer', pic: 'dance', act: 'Bring him to the drum', undo: again, row: line('Kúkúrú yẹ ijó', 'Short is good for dancing.', 'short', 'suits', 'dance'), p: ['Here {kúkúrú} stands alone and means the short one, or being short.'] },
    { t: 'The present', pic: 'gift', act: 'Give her the yams', undo: again, row: line('Ó ti pọ̀jù', 'It is too much!', 'it', 'already', 'is too much'), p: ['This is a polite thing to say when somebody gives you a present. {Ó ti dára jù} is another: it is too nice. Without {ti}, {ó pọ̀jù} is what you say to a trader about the price.'] }
  ],
  edge: [
    { t: 'What is it?', pic: 'basket', act: 'Lift the lid', undo: again, row: line('Ajá ni', 'It is a dog.', DOG, 'it is'), p: ['To say what a thing is, there is {ni}, which stands behind it. {jẹ́} stands between two names and says that this one is one of those: [[Ẹkùn jẹ́ ẹranko tó lágbára.|ex:f36094d5]] A leopard is a strong animal.'] },
    { t: 'Where is it?', pic: 'under', act: 'Bring the dog to the table', undo: again, row: line('Ajá náà wà lábẹ́ tábìlì', 'The dog is under the table.', DOG, NAA, 'is', 'under', 'table'), then: sent('100e892b', 'The dog is lying under the table.', ['dog', 'the', 'lies', 'under', 'table']), p: ['To say where a thing is, there is {wà}. But if you say how it is there, lying or standing, that verb is enough.'] },
    { t: 'What is it like?', pic: 'grow', act: 'Pull the dog bigger', undo: again, row: line('Ajá náà tóbi', 'The dog is big.', DOG, NAA, TOBI), p: ['To say what a thing is like, you need no word for “is”, because the describing word is a verb.'] }
  ]
};
const NI = s('ní', 'to have'), I = s('ì', ''), HISTORY = {
  lagbara: J(s('lágbára', 'is strong'), [NI, s('agbára', 'strength')], [1], { loses: 1 }),
  lewa: J(s('lẹ́wà', 'is beautiful'), [NI, k('ewa_beauty', 'beauty', 'ẹwà')], [1], { loses: 1 }),
  lowo: J(s('lówó', 'is rich'), [NI, s('owó', 'money')], [1], { loses: 1 }),
  irori: J(s('ìrọ̀rí', 'a pillow'), [I, s('rọ̀', 'to be soft'), k('ori_head', 'head', 'orí')], [1, 3], { loses: 1 }),
  ewedu: J(s('ewédú', 'a soup leaf'), [k('ewe_leaf', 'leaf', 'ewé'), s('dú', 'to be dark')], [3]),
  ilera: J(s('ìlera', 'health'), [I, s('le', 'to be firm'), k('ara_body', 'body', 'ara')], [1, 3], { loses: 1 }),
  kukuru: J(s('kúkúrú', 'short'), [s('kú', 'its beginning, once more'), s('kúrú', 'is short')], [2]),
  giga: J(s('gíga', 'tall'), [s('gí', 'its beginning, once more'), GA], [2]),
  lile: J(s('líle', 'hard'), [s('lí', 'its beginning, once more'), s('le', 'is hard')], [2])
};
// ---- one board is missing
const ok = (w) => ({ yo: w.yo, ok: 1 }), no = (w) => ({ yo: w.yo }), two = (a, b) => [[ok(a), no(b)], [ok(b), no(a)]], bare = (id, f, n) => sent(id, '', f).words.slice(0, n).map((w) => ({ ...w, en: '' })), blankly = (w) => ({ ...w, en: '' });
const CLEAN = k('mo_clean', '', 'mọ́'), DIRTY = k('doti_dirty', '', 'dọ̀tí'), HOT = k('gbona_hot', '', 'gbóná'), COLD = s('tutù', '', { say: cut('a4bcd53e', 9) }), SHORT = s('kúrú', '');
const G = (pic, before, a, b, after, en, hint = 'Look at the picture again.') => ({ pic, at: before.length, rows: [a, b].map((w) => ({ en: '', words: [...before, w, ...after].map(blankly) })), picks: two(a, b), en, hint });
const HAVE = sent('3db20d05', '', ['', '', '', '', '']).words, GATE = [
  G('house', [put(HOUSE, 'Ilé'), NAA], KERE, TOBI, [], ['The house is small.', 'The house is big.']),
  G('cloth', [put(k('aso_cloth', '', 'aṣọ'), 'Aṣọ'), NAA], CLEAN, DIRTY, [], ['The cloth is clean.', 'The cloth is dirty.']),
  G('water', [put(k('omi_water', '', 'omi'), 'Omi'), NAA], COLD, HOT, [], ['The water is cold.', 'The water is hot.']),
  G('sibling', [put(k('egbon_older_sibling', '', 'ẹ̀gbọ́n'), 'Ẹ̀gbọ́n'), k('mi_my', '', 'mi')], SHORT, GA, [], ['My older brother is short.', 'My older brother is tall.']),
  { ...G('dog', [put(DOG, 'Ajá'), NAA], KERE, TOBI, [], ['The dog is small.', 'The dog is big.'], 'That one can only stand beside the dog. Here you need the verb.'), picks: [[ok(KERE), no(KEKERE)], [ok(TOBI), no(NLA)]] },
  { ...G('mine', [HAVE[0], HAVE[1], HAVE[2]], KEKERE, NLA, [HAVE[4]], ['I have a small dog.', 'I have a big dog.'], 'That one is a verb. Here you need the word that stands beside the dog.'), picks: [[ok(KEKERE), no(KERE)], [ok(NLA), no(TOBI)]] }
];
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'What is it like?' },
  { id: 'like', before: ['Change what you see until the sentence is true. In each sentence, look for the describing word: it stands where a verb stands, and there is no other word for “is”.'], at: [moments('like', M.like)], q: 'All of these are sentences that we have recorded.' },

  { part: 2, h: 'Taller than the house' },
  { id: 'pass', before: ['“Too big” was “big” with a verb behind it that means “to pass”. You compare two things in the same way: one of them reaches the other, or passes it.'], at: [look('pass', 'role="group" aria-label="A house and a tree that you can pull up, and a sentence"'), tells('pass-tells', PASS_P)], q: 'We made these sentences on the pattern of others in Stevick and Aremu’s Yoruba Basic Course and in Rowlands’ Teach Yourself Yoruba.' },

  { part: 3, h: 'Which one? Name it first', p: ['{ajá} is “dog”. If that is all you say, you could mean any of these six. Add a word behind it, and the dogs that it does not describe go away.'] },
  { id: 'which', at: [look('which', 'role="group" aria-label="Six dogs, and the words for them"'), `<div class="answer"><div class="picks four" id="which-picks">${['kekere', 'nla', 'dudu', 'funfun'].map((a) => `<button type="button" data-a="${a}" aria-pressed="false"><span lang="yo">${WHICH[a].yo}</span> <small>${WHICH[a].name}</small></button>`).join('')}</div></div>`], after: ['The dog is always named first, and everything about it follows: size and colour in either order, then a number, then “this” or “the”. {àwọn ọmọ kékeré méjì yìí} is “these two little children”. Word for word it says children, little, two, these.', 'There is no ending for many. {ajá kékeré} can be one small dog or three.'], q: 'The two children are from Rowlands’ Teach Yourself Yoruba.' },

  { part: 4, h: 'Two forms: “is small” and “small”', p: ['The cap was {kéré}, but the small dog was {kékeré}. The two forms do different work. {ajá náà kéré} is a whole sentence: the dog is small. {ajá kékeré} only says which dog you mean, a small dog, and the sentence still has to come. For that second use the word usually gets longer.'] },
  { id: 'forms', how: 'Lift a cloth, then touch an old word.', at: [cloths('giga', 'lile', 'kukuru')], after: ['Each time, the beginning of the verb is said twice, often with a high {í}. In {kékeré} the tones change as well: {kéré} has two high tones, but in {kékeré} the syllable in the middle has a mid tone. “Big” has a word of its own beside a noun, {ńlá}, and black, white and red stay as they are. <a href="../in-colour/">The colours have a page of their own.</a>'], q: 'From Yorùbá Yé Mi and from Rowlands’ Teach Yourself Yoruba.' },

  { part: 5, h: 'Where there is a word for “is”' },
  { id: 'edge', before: ['{kéré} has its “is” inside it. But English also uses “is” to say what something is and where it is, and for those two Yorùbá does have a word: a different one for each.'], at: [moments('edge', M.edge)] },

  { part: 6, h: 'Having strength, having beauty', p: ['Not every quality has a verb like {kéré}. Some are things that you have. To be strong is to have strength, and to be beautiful is to have beauty. {ní}, “to have”, runs together with the word behind it, and its {n} turns into {l}.'] },
  { id: 'having', at: [cloths('lagbara', 'lewa', 'lowo')], after: ['These words do not get longer beside a noun. A strong person is {alágbára}, one who has strength, and a beautiful one is {arẹwà}.'], q: 'From Rowlands’ Teach Yourself Yoruba.' },

  { part: 7, h: 'Describing words inside other words' },
  { id: 'inside', before: ['You can also find describing words inside longer words. {le}, which was “is hard” in the list above, also means “to be firm”, and it is in the word for health.'], at: [cloths('irori', 'ewedu', 'ilera')], after: ['To be proud is {gbéra ga}: {gbé}, to carry, {ara}, the body, and {ga}, to be tall. A proud person carries their body high.'], q: 'The parts of these words are from Wiktionary.' },

  { part: 8, h: 'As sweet as honey' },
  { id: 'same', at: [moments('same', M.same)], q: 'The three comparisons are in Wiktionary, and the proverb is in the collection of the University of Nebraska.' },

  { part: 9, h: 'What people say' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], after: ['And one without a picture: {Ìwà lẹwà}. Character is beauty.'], q: 'Numbers 1363, 405, 3841 and 2750 in Oyekan Owomoyela’s collection of proverbs. The present is from Rowlands’ Teach Yourself Yoruba.' },

  { part: 10, h: 'Look and choose', p: ['Now without any English. Look at the picture and hang up the missing word. In the last rounds you also choose between the short form and the long one.'] },
  { id: 'gate', at: [look('gate', 'role="group" aria-label="A picture, and a sentence with one word missing"'), `<div class="answer"><div class="picks" id="gate-picks"><button type="button" lang="yo"></button><button type="button" lang="yo"></button></div><p class="says" id="gate-says" aria-live="polite"></p><button type="button" class="next" id="gate-next" hidden>Next</button></div>`] }
];
const PAIRS = [['small', '{kéré}', `[[kékeré|${KEKERE.say}]]`], ['big', '{tóbi}', `[[ńlá|${NLA.say}]]`], ['tall', `[[ga|${GA.say}]]`, '{gíga}'], ['short', '{kúrú}', '{kúkúrú}'], ['hot', '{gbóná}', '{gbígbóná}'], ['cold', `[[tutù|${COLD.say}]]`, '{tútù}'], ['hard', '{le}', '{líle}'], ['bad', '{burú}', '{búburú}']];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Is small, and a small one</h2><p>The first column has the verbs, like the ones that you have just used for the cap. The second is for “a small cap” or “a big cap”, and there most of the words are longer. People often type them without the marks: kere, tobi, kekere, nla.</p></div>
<div class="names pairs">
<table><thead><tr><th></th><th>It is …</th><th>Beside a noun</th></tr></thead><tbody>
${PAIRS.map(([en, v, n]) => `<tr><td>${en}</td><td>${prose(v)}</td><td>${prose(n)}</td></tr>`).join('\n')}
</tbody></table>
</div>
</section>`;
const TOC = [['What is it like?', 'Ripe, clean, dirty, hot and very small.', 'Like'], ['Taller than the house:', 'reaching and passing.', 'Taller'], ['Which one?', 'Six dogs, and the words that send them away.', 'Which'], ['Two forms:', 'why the word gets longer.', 'Two forms'], ['Where there is a word for “is”:', 'what it is and where it is.', 'Is'], ['Having strength, having beauty:', 'strong, beautiful and rich.', 'Having'], ['Describing words inside other words:', 'a pillow, a soup and health.', 'Inside'], ['As sweet as honey:', 'a palm tree, honey and a bitter leaf.', 'As … as'], ['What people say:', 'a pepper, a toad, a dancer and a present.', 'Sayings'], ['Look and choose:', 'pictures without English.', 'Look']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'describing/', title = 'Describing things in Yorùbá';
const desc = 'Kéré is not “small” but “is small”. In Yorùbá a describing word is a verb, so nothing stands for “is”. Pull a cap from too small to too big and watch the words change.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['kéré', 'tóbi', 'kékeré', 'ńlá', 'ga', 'jù'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Describing things', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: kéré, tóbi, ńlá</title>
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
<p class="aloud">${prose('{Fìlà náà kéré.}')}</p>
<p>The cap is small.</p>
<p>${prose('{fìlà} is “cap”, and {náà} is “the”, which comes after the cap. That leaves only {kéré} for “is small”. So where is the word for “is”? Pull the cap until it fits him, and compare the sentences.')}</p>
</section>
<div class="look first-wall" data-scene="size" role="group" aria-label="A boy with a cap that you can pull bigger, and a sentence"></div>
${tells('size-tells', SIZE_P)}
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
<footer><a href="../first/">The important word first in Yorùbá</a> <a href="../in-colour/">Colours in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../doing/">Actions in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, size: SIZE, pass: PASS, which: WHICH, gate: GATE, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(open)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/describing/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

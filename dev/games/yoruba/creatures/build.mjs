// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/animals-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/creatures/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/creatures/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, made, sent, J, prose, ps, moments, cloths, plain, block, known, tells } = kit('animals-forms.md');
// words that only the prose uses, looked up here
for (const id of ['ejo_snake', 'kiniun_lion', 'olongbo_cat', 'ehoro_rabbit']) k(id, '');
// ---- the first picture: carry an animal to a place, and the place becomes the second half of its name
const WHO = { eye: k('eye_bird', 'bird', 'ẹyẹ'), aja: k('aja_dog', 'dog', 'ajá'), eran: s('ẹran', 'animal'), erin: k('erin_elephant', 'elephant', 'erin') };
const WHERE = { ile: k('ile_home', 'house', 'ilé'), oko: s('oko', 'the wild'), omi: s('omi', 'water') };
const NEW = { eran: { oko: ['ẹranko', 'wild animal'], omi: ['ẹranmi', 'sea animal'] }, aja: { oko: ['ajáko', 'jackal'] }, erin: { omi: ['erinmi', 'hippopotamus'] }, eye: { ile: ['ẹyẹlé', 'pigeon'] } };
const PLACES = { who: Object.fromEntries(Object.entries(WHO).map(([a, w]) => [a, { en: w.en, row: row('', w) }])), where: Object.fromEntries(Object.entries(WHERE).map(([p, w]) => [p, w.en])), made: Object.fromEntries(Object.entries(NEW).map(([a, l]) => [a, Object.fromEntries(Object.entries(l).map(([p, [form, is]]) => [p, made(row('', WHO[a], WHERE[p]), form, is)]))])) };
const PLACES_P = [
  { key: 'none', rows: [PLACES.who.aja.row], p: ['In some places an animal keeps its name. In others its name is joined to the name of the place, and together they name another animal.'] },
  { key: 'aja-oko', rows: [PLACES.made.aja.oko], p: ['The jackal is the dog that lives out in the wild. {oko} is the farm, and also the wild land beyond it.'] },
  { key: 'eran-oko', rows: [PLACES.made.eran.oko], p: ['{ẹran} is an animal, and it is also meat. With {oko} it can only be a wild animal, and this is the word you will see at the zoo: [[Mo rí erin kan ní ọgbà ẹranko.|ex:fdc35eba]] I saw an elephant at the zoo.'] },
  { key: 'eran-omi', rows: [PLACES.made.eran.omi], p: ['A dolphin swims like a fish, but it is an animal that breathes air and feeds its young with milk. So it is an animal of the water.'] },
  { key: 'erin-omi', rows: [PLACES.made.erin.omi], p: ['A hippopotamus is an elephant of the water. The Greeks looked at the same animal and called it a river horse.'] },
  { key: 'eye-ile', rows: [PLACES.made.eye.ile], p: ['The pigeon is the bird of the house. The wall gecko is named after the house too: it is “the child in the house”. <a href="../at-home/#gecko">You can find it on the page about the house.</a>'] }
];
// ---- pictures
const again = 'Touch it to do it again';
const M = {
  job: [
    { t: 'The spider', pic: 'web', act: 'Take the spider across', undo: again, row: made(row('', s('ta', 'weave'), s('okùn', 'string')), 'aláǹtakùn', 'spider'), p: ['The beginning of the name is {oní}, one who has. In front of a vowel its {n} becomes an {l}. So the spider is somebody whose work is weaving string.'] },
    { t: 'The moth', pic: 'moth', act: 'Let it fly to the lamp', undo: again, row: made(row('', k('fo_jump', 'fly', 'fò'), s('pa', 'put out'), k('ina_fire', 'light', 'iná')), 'àfòpiná', 'moth'), p: ['A moth flies into the flame and puts the light out. All of that is in the name, in the order in which it happens.'] },
    { t: 'The snake', pic: 'crawl', act: 'Take it along', undo: again, row: made(row('', k('fi_to_use_something_to_do_something_else', 'use', 'fi'), k('aya_chest', 'chest', 'àyà'), s('fà', 'crawl')), 'afàyàfà', 'reptile'), p: ['A snake is {ejò}, but there is also a name for everything that uses its chest to crawl. {fi} is “to use”, and {fà} is “to crawl”: it uses its chest and crawls. <a href="../doing/#use">There is more about {fi} on the page about bringing and taking.</a>'] }
  ],
  say: [
    { t: 'The dog', pic: 'night', act: 'Bring up the moon', undo: again, row: sent('a8d2c7a3', 'The dog barks at night.', ['dog', 'the', 'usually', '-ing', 'bark', 'at', 'night']), p: ['{gbó} is to bark, and it is a word for dogs. The two small words before it, {máa} and {ń}, say that he does this every night.'] },
    { t: 'The lion', pic: 'roar', act: 'Open its mouth', undo: again, row: line('Kìnnìún bú ramúramù', 'The lion roared.', 'lion', 'burst out', 'roaring'), p: ['Say {ramúramù} in a deep voice, and you will see why it is the word for a roar. Lion is written {kìnìún} as well.'] },
    { t: 'The hen', pic: 'eggs', act: 'Lift the hen', undo: again, row: line('adìyẹ yé ẹyin mẹ́wàá', 'The hen laid ten eggs.', k('adiye_chicken', 'hen', 'adìyẹ'), 'laid', 'eggs', 'ten'), p: ['The verb {yé} is only for eggs. You can count them: {mẹ́wàá} is ten. <a href="../counting/">Counting on from there is on the numbers page.</a>'] }
  ],
  young: [
    { t: 'The kitten', pic: 'kitten', act: 'Roll the ball', undo: again, row: sent('b3a566bf', 'The kitten is playing outside.', ['child', 'cat', '-ing', 'play', 'outside']), p: ['English has a new word for almost every young animal. In Yorùbá it is simply the child of the cat, {ọmọ ológbò}. A baby rabbit is {ọmọ ehoro}: [[Ọmọ ehoro náà kéré gan-an.|ex:cbb0c800]] The baby rabbit is very small.'] },
    { t: 'The cow', pic: 'calf', act: 'Let the calf come', undo: again, row: sent('86431366', 'We saw a cow on the farm.', ['we', 'saw', 'cattle', 'female', 'a', 'on', 'farm']), p: ['{màlúù} is a bull or a cow. To say that it is a cow and not a bull, you add {abo}, “female”.'] }
  ],
  sayings: [
    { t: 'The cat', pic: 'drop', act: 'Let the cat fall', undo: again, row: line('ẹ̀yìn ológbò kì í kanlẹ̀', 'A cat’s back never touches the ground.', 'back', 'cat', 'never', '', 'touch the ground'), p: ['A falling cat always turns round and lands on its feet.'] },
    { t: 'The snail', pic: 'climb', act: 'Take the snail up', undo: again, row: line('Ẹ̀sọ̀ ẹ̀sọ̀ ni ìgbín fi ńgbà gun igi', 'Slowly, slowly is how a snail climbs a tree.', 'gently', 'gently', 'it is', 'snail', 'uses', '', 'climb', 'tree'), p: ['You say this to somebody who wants everything at once. The snail is slow, but it gets to the top.'] },
    { t: 'The cock', pic: 'cock', act: 'Bring up the sun', undo: again, row: line('Àkùkọ-ọ́ kọ ọ̀lẹ pòṣé', 'The cock crows, and the lazy one hisses.', 'cock', 'crowed', 'lazy person', 'hissed'), p: ['The verb {kọ} is inside the name of the cock, {àkùkọ}. The hiss is the sound you make between your teeth when something annoys you. The lazy one is annoyed that it is morning.'] }
  ],
  alo: [
    { t: 'The riddle', pic: 'riddle', act: 'Pull the bush away', undo: again, row: line('Mo tún ní ebi ń pa mí', 'And I am still hungry!', 'I', 'again', 'said', 'hunger', '-ing', 'kill', 'me'), then: row('It is the elephant.', WHO.erin), p: ['Somebody is behind the bush. It says: I ate two hundred yams, I ate four hundred bananas, and I am still hungry. Who is it?'] },
    { t: 'The tortoise', pic: 'marks', act: 'Let them all run', undo: again, row: row('This is the tortoise.', k('ijapa_tortoise', 'tortoise', 'ìjàpá')), p: ['Once there was no rain, and nobody had any water. The tortoise found some, and he showed the others how to get to it. They were so happy that they all ran to thank him, and they ran right over him. You can still see the marks on his back.'] }
  ]
};
// ---- names that the reader has not met
const cold = (t, en, ...of) => ({ yo: s(t, '').yo, en, of }), sea = s('òkun', 'sea'), fish = s('ẹja', 'fish');
const COLD = { sword: cold('ẹja onídà', 'swordfish', fish, s('onídà', 'one with a sword')), beard: cold('ẹja onírùngbọ̀n', 'threadfin', fish, s('onírùngbọ̀n', 'one with a beard')), turtle: cold('ìjàpá òkun', 'sea turtle', k('ijapa_tortoise', 'tortoise', 'ìjàpá'), sea), puff: cold('ọ̀pọ̀lọ́ òkun', 'pufferfish', s('ọ̀pọ̀lọ́', 'toad'), sea), heron: cold('wádòwádò', 'heron', s('wá', 'search'), s('odò', 'river')), venus: cold('ajá òṣùpá', 'the evening star', WHO.aja, k('osupa_moon', 'moon', 'òṣùpá')) }, ORDER = ['turtle', 'sword', 'heron', 'beard', 'puff', 'venus'];
const HISTORY = {
  ijapa: J(k('ijapa_tortoise', 'tortoise', 'ìjàpá'), [s('ì', ''), s('jàpá', 'walking in an awkward way')], [1], { loses: 1 }),
  ayekooto: J(s('ayékòótọ́', 'parrot'), [s('ayé', 'the world'), s('kọ', 'rejects'), s('òótọ́', 'the truth')], [3, 4], { loses: 1 })
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'What it does is in its name', p: ['The names above tell you where an animal lives. Other names tell you what the animal does.'] },
  { id: 'job', at: [moments('job', M.job)] },
  { id: 'nick', before: ['And some names are more like nicknames.'], how: 'Lift a cloth, then touch an old word.', at: [cloths('ijapa', 'ayekooto')], after: ['The parrot repeats whatever it has heard, even when nobody wanted it repeated. That is how we read its name.'], q: 'The parts of the names on this page are from Wiktionary.' },

  { part: 2, h: 'What they say' },
  { id: 'say', at: [moments('say', M.say)], q: 'The dog is one of our recordings. The lion and the hen are from Wiktionary.' },

  { part: 3, h: 'Mother and child' },
  { id: 'young', at: [moments('young', M.young)], after: ['A few males have a word of their own. A ram is {àgbò}, a he-goat is {òbúkọ}, and a cock is {àkùkọ}.'] },

  { part: 4, h: 'What people say about them' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], q: 'The cat is from Wiktionary. The snail and the cock are numbers 2099 and 1973 in Oyekan Owomoyela’s collection of proverbs.' },

  { part: 5, h: 'A riddle and a story', p: ['Before a riddle somebody calls out {Ààlọ́ o}, and everybody answers {Ààlọ́}.'] },
  { id: 'alo', at: [moments('alo', M.alo)], q: 'The riddle is in an article by Olumide Adegbodu, 2023. The story was written down in English by John Parkinson in 1909, and here it is told again in our words.' },

  { part: 6, h: 'Animals you have never met', p: ['You have not seen these names before, but you can take them apart. One of them is not an animal at all.'] },
  { id: 'cold', at: [look('cold', 'role="group" aria-label="A name, and six pictures"'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another word</button></div>'] }
];
const HEAR = (id, yo, en) => { const w = k(id, en, yo); return `<li>${prose(w.say ? `[[${yo}|kit:${id}]]` : `{${yo}}`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => HEAR(...x)).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Animals to hear</h2><p>People often type them without the marks: aja, eye, erin, ijapa, eranko.</p></div>
<div class="names">
${list('At home and on the farm', [['aja_dog', 'ajá', 'dog'], ['olongbo_cat', 'ológbò', 'cat'], ['adiye_chicken', 'adìyẹ', 'chicken'], ['pepeye_duck', 'pẹ́pẹ́yẹ', 'duck'], ['tolotolo_turkey', 'tòlótòló', 'turkey'], ['maluu_cow', 'màlúù', 'cow'], ['elede_pig', 'ẹlẹ́dẹ̀', 'pig'], ['esin_horse', 'ẹṣin', 'horse'], ['ketekete_donkey', 'kẹ́tẹ́kẹ́tẹ́', 'donkey']])}
${list('In the wild', [['erin_elephant', 'erin', 'elephant'], ['kiniun_lion', 'kìnìún', 'lion'], ['ekun_leopard', 'ẹkùn', 'leopard'], ['ehoro_rabbit', 'ehoro', 'rabbit'], ['ketekete_abila_zebra', 'kẹ́tẹ́kẹ́tẹ́ abìlà', 'zebra'], ['agunfon_giraffe', 'àgùnfon', 'giraffe']])}
${list('Small ones, and the ones that creep and fly', [['eye_bird', 'ẹyẹ', 'bird'], ['ejo_snake', 'ejò', 'snake'], ['ijapa_tortoise', 'ìjàpá', 'tortoise'], ['alangba_lizard', 'aláǹgbá', 'lizard'], ['esinsin_fly', 'eṣinṣin', 'fly']])}
</div>
</section>`;
const TOC = [['What it does is in its name:', 'a spider, a moth and a snake.', 'Name'], ['What they say:', 'a dog, a lion and a hen.', 'Say'], ['Mother and child:', 'a kitten and a calf.', 'Young'], ['What people say about them:', 'a cat, a snail and a cock.', 'Sayings'], ['A riddle and a story:', 'who is still hungry, and the tortoise.', 'Story'], ['Animals you have never met:', 'six names to take apart.', 'Guess']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'creatures/', title = 'Animals in Yorùbá';
const desc = 'Dog in Yorùbá is ajá, bird is ẹyẹ, elephant is erin. Carry an animal to the house, the wild or the water and see its name change. With 20 animals to hear.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ajá', 'ẹyẹ', 'erin', 'ìjàpá', 'ẹranko', 'ẹyẹlé'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Animals', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: ajá, ẹyẹ, erin, ìjàpá</title>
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
<p>${prose('Dog is [[ajá|kit:aja_dog]], bird is [[ẹyẹ|kit:eye_bird]] and elephant is [[erin|kit:erin_elephant]]. Water is {omi}.')}</p>
<p>Which animal would you call an elephant of the water? Carry the elephant into the river and see. Then try the other animals and the other places.</p>
</section>
<div class="look first-wall" data-scene="places" role="group" aria-label="A house, a forest and a river, and four animals to carry there"></div>
${tells('place-tells', PLACES_P)}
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
<footer><a href="../in-colour/">Colours in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, places: PLACES, cold: COLD, coldOrder: ORDER, coldAsk: 'What does it look like?', moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/creatures/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

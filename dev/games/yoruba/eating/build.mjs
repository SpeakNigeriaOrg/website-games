// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/food-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/eating/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/eating/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, sent, J, prose, ps, moments, cloths, plain, block, known, tells } = kit('food-forms.md');
// ---- the table: what he takes decides the verb
const I = s('Mo', 'I'), want = s('fẹ́', 'want'), jẹ = s('jẹ', 'eat'), mu = k('mu_to_drink', 'drink', 'mu');
const HAVE = {
  iyan: { en: 'pounded yam', kind: 'eat', row: row('I want to eat pounded yam.', I, want, jẹ, k('iyan_pounded_yam', 'pounded yam', 'iyán')) },
  rice: { en: 'rice', kind: 'eat', row: row('I want to eat rice.', I, want, jẹ, k('iresi_rice', 'rice', 'ìrẹsì')) },
  yam: { en: 'yam', kind: 'eat', row: sent('b92ba7e7', 'I want to eat yam.', ['I', 'want', 'eat', 'yam']) },
  beans: { en: 'beans', kind: 'eat', row: row('I want to eat beans.', I, want, jẹ, k('ewa_beans', 'beans', 'èwà')) },
  amala: { en: 'àmàlà', kind: 'eat', row: row('I want to eat àmàlà.', I, want, jẹ, k('amala_amala', 'àmàlà', 'àmàlà')) },
  orange: { en: 'an orange', kind: 'orange', row: row('I want to eat an orange.', I, want, mu, k('osan_orange', 'orange', 'ọsàn')) },
  water: { en: 'water', kind: 'drink', row: sent('a2921261', 'I want to drink water.', ['I', 'want', 'drink', 'water']) },
  empty: { en: 'an empty plate', kind: 'empty', row: sent('0235b1d2', 'I want to eat.', ['I', 'want', 'eat']) }
};
const HAVE_P = [
  { key: 'eat', t: 'Something to eat', rows: [HAVE.yam.row], p: ['{mo} is “I” and {fẹ́} is “want”. After {jẹ} comes the name of the food. Now give him the orange.'] },
  { key: 'drink', t: 'Water', rows: [HAVE.water.row], p: ['The sentence is built like the one about the yam. Only the verb is different: water is something you {mu}, drink.'] },
  { key: 'orange', t: 'An orange', rows: [HAVE.orange.row], p: ['You drink an orange! You suck the juice out of it, so Yorùbá says {mu}, the same word as for water.'] },
  { key: 'empty', t: 'An empty plate', rows: [HAVE.empty.row], p: ['There is no food to name, so the verb is longer: {jẹun}. It is {jẹ} joined to {ohun}, “thing”: to eat something. <a href="#w-jeun">Look inside the word.</a>'] }
];
const FIND = ['water', 'yam', 'beans', 'orange', 'rice', 'amala', 'iyan'];
// ---- pictures
const food = k('ounje_food', 'food', 'oúnjẹ');
const M = {
  eaten: [{ pic: 'lid', act: 'Lift the lid', undo: 'Touch it to do it again', row: sent('6fa48926', 'Have you eaten? Yes, I have eaten.', ['?', 'you', 'have', 'eaten', 'yes', 'I', 'have', 'eaten']), p: ['{ti} says that it is already done: {mo ti jẹun}. With {fẹ́} in the same place it means that he wants to eat.'] }],
  suck: [
    { t: 'The orange', pic: 'suck', act: 'Give her the orange', undo: 'Touch it to do it again', row: line('Ọmọdé ń mu ọsàn', 'The child is eating an orange.', 'child', '-ing', 'drinks', k('osan_orange', 'orange', 'ọsàn')), p: ['Orange sellers peel the skin off and cut a hole in the top. You press the orange and drink from it. What is left over is thrown away.'] },
    { t: 'The cup', pic: 'pour', act: 'Pour the water', undo: 'Touch it to do it again', row: sent('710fcc2a', 'He poured water into the cup.', ['he', 'poured', 'water', 'into', 'cup']), p: ['Water is the other thing here that you {mu}. Pour it first.'] }
  ],
  cook: [
    { t: 'The fire', pic: 'fire', act: 'Push the wood under the pot', undo: 'Touch it to do it again', row: sent('d81ce32f', 'My mother is cooking rice for us.', ['mother', 'my', '-ing', 'cooks', 'rice', 'for', 'us']), p: ['{dáná}, “to cook”, has {iná}, “fire”, in it.'] },
    { t: 'The pepper', pic: 'pepper', act: 'Take the pepper away', undo: 'Touch it to do it again', row: sent('62b8ba8b', 'Do not put too much pepper in the food.', ['do not', '', 'put', 'pepper', 'much', 'into', 'food', 'the']), p: ['{Má} at the beginning says that you should not do it.'] },
    { t: 'The lid', pic: 'cover', act: 'Put the lid on', undo: 'Touch it to do it again', row: sent('af7b623a', 'Please cover the pot.', ['please', 'cover', 'pot', 'the', '']), p: ['Look at the first and the last word after “please”: {pa} and {dé} belong together. They are one verb, “to cover”, and the thing that is covered goes between its two parts.'] },
    { t: 'Too hot', pic: 'hot', act: 'Hold his hand back', undo: 'Touch it to do it again', row: sent('a4bcd53e', 'The food is hot. Please wait a little for it to cool down.', ['food', 'the', 'is hot', 'please', 'wait', 'a little', 'so that', 'it', '', 'cools']), p: ['Hold on until it has stopped steaming. {gbóná} is hot, and it has {iná}, fire, in it as well.'] }
  ],
  cut: [{ pic: 'cut', act: 'Cut the meat', undo: 'Touch it to do it again', row: sent('37ee880a', 'The child cut the meat and ate it.', ['child', 'the', 'cut', 'meat', 'ate']), p: ['English needs “and” and “it”. Yorùbá does it in the order in which it happened: first {gé}, to cut, then the meat, and then {jẹ}. The meat is only named once, but it is the object of both verbs.'] }],
  share: [{ pic: 'share', act: 'Put half in the other bowl', undo: 'Touch it to do it again', row: sent('ef745362', 'The children shared the food into two bowls.', ['', 'child', 'the', 'shared', 'food', 'into', 'bowl', 'two']), p: ['{Àwọn} at the front tells you that there is more than one child. After {abọ́}, bowl, comes {méjì}, two.'] }],
  invite: [{ pic: 'invite', act: 'Bring the visitor in', undo: 'Touch him to do it again', row: line('Ẹ wá jẹun', 'Come and eat.', 'you', 'come', 'eat'), then: line('Ẹ ṣé a ti yó', 'Thank you, we are full.', 'you', 'did it', 'we', 'have', 'are full'), p: ['Somebody arrives while you are eating, and so you call him to the food. He thanks you and says that he is full.', 'Both of them are being polite. It would be rude not to invite him, and a guest who does not know the family well says no at first, even if he is hungry.'] }],
  whistle: [{ pic: 'whistle', act: 'Whistle it to her', undo: 'Touch it to do it again', row: line('Ebi ń pa mí ò ṣéé fìfé wí', 'You cannot whistle “I am hungry”.', k('ebi_hunger', 'hunger', 'ebi'), '-ing', 'kills', 'me', 'not', 'can be', 'with a whistle', 'said'), p: ['She hears the tune, but she cannot tell from it that he is hungry. The proverb says that whoever needs something has to say so.'] }],
  lick: [{ pic: 'lick', act: 'Let her taste the stew', undo: 'Touch it to do it again', row: row('forefinger', s('ìka', 'finger'), s('ìfábẹ̀lá', 'for scooping and licking stew')), p: ['This finger is named after what people do with it in the kitchen: they scoop up a little stew and lick it off.'] }],
  cake: [{ pic: 'cake', act: 'Give her a piece', undo: 'Touch it to do it again', row: sent('c798d25d', 'This cake is very delicious.', ['bean cake', 'foreign', 'this', 'is sweet', 'very']), p: ['{Àkàrà} is a small fried cake made of beans. When the other kind of cake arrived it was called {àkàrà òyìnbó}, foreign àkàrà. And there is no word for “is”, because {dùn} already means to be sweet, or to taste good.'] }]
};
// ---- words that are made of older ones
const HISTORY = {
  jeun: J(k('jeun_eat', 'eat', 'jẹun'), [jẹ, s('ohun', 'thing')], [2], { loses: 1 }),
  ounje: J(food, [s('ohun', 'thing'), s('jíjẹ', 'to be eaten')], [3], { loses: 1 }),
  mumi: J(s('mumi', 'drink water'), [mu, s('omi', 'water')], [2], { loses: 1 }),
  dana: J(k('dana_cook', 'cook', 'dáná'), [s('dá', 'make'), k('ina_fire', 'fire', 'iná')], [2], { loses: 1 }),
  jiya: J(s('jìyà', 'suffer'), [jẹ, s('ìyà', 'suffering')], [1], { loses: 1 }),
  jaye: J(s('jayé', 'enjoy life'), [jẹ, s('ayé', 'life')], [1], { loses: 1 }),
  majata: J(s('májata', 'a sore mouth'), [s('má', 'do not'), jẹ, k('ata_pepper', 'pepper', 'ata')], [2, 3], { loses: 1 }),
  ifabela: J(s('ìfábẹ̀lá', 'for scooping and licking stew'), [s('ì', ''), s('fá', 'scoop'), s('ọbẹ̀', 'stew'), s('lá', 'lick')], [1, 3, 5], { loses: 1 }),
  jere: J(s('jèrè', 'earn'), [jẹ, s('èrè', 'reward')], [1], { loses: 1 })
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'You always eat something', p: ['In English you can say “I am eating” and stop there. {jẹ} cannot stand alone like that. If you do not say what you eat, you say that you eat a thing.'] },
  { id: 'thing', how: 'Lift a cloth, then touch an old word.', at: [cloths('jeun', 'ounje', 'mumi')], after: ['So you have either the thing or the food after {jẹ}. {Mo fẹ́ jẹun}: I want to eat. {Mo fẹ́ jẹ iṣu}: I want to eat yam. The yam replaces the “thing”, because {jẹ} takes only one of them.', 'Food itself is made of the same two pieces, but the other way round.', '<a href="../after-the-verb/">Reading, singing and fishing work like this too, and they have a page of their own.</a>'], q: 'Linguists call a verb like this an inherent complement verb. This is from an article by Olufunmilayọ Ogunkẹyẹ, 2004, and from Wiktionary.' },
  { id: 'eaten', h: 'Have you eaten?', at: [moments('eaten', M.eaten)] },

  { part: 2, h: 'Eat it or drink it?', p: ['It does not depend on what the food is called. What matters is how you eat it. If you bite and chew it, it is {jẹ}. If you suck it or swallow it like water, it is {mu}.'] },
  { id: 'suck', at: [moments('suck', M.suck)], after: ['A baby at the breast does {mu}, and so does somebody who smokes.'], q: 'The orange is from Wiktionary. The rule about biting and sucking is our own way of putting it.' },

  { part: 3, h: 'In the kitchen' },
  { id: 'cook', at: [moments('cook', M.cook)], verse: ['Kò sí ohun tí sùúrù-ú sè tí kò jinná', 'There is nothing that patience cooks that is not well cooked.'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },
  { id: 'dana', at: [cloths('dana')] },
  { id: 'cut', h: 'Cut meat eat', at: [moments('cut', M.cut)], after: ['It works with other verbs as well. {Adé ń ra ẹran jẹ}: Adé is buying meat and eating it.'], q: 'Adé and his meat are from a grammar by Oluseye Adesola.' },

  { part: 4, h: 'Come and eat' },
  { id: 'invite', at: [moments('invite', M.invite)], after: ['The {Ẹ} is for somebody older than you, or for several people. <a href="../greetings/">There is more about it on the greetings page.</a>', 'And if you are the one who walks in on somebody eating, you greet them for it: {Ẹ kú ìjẹun}.'], q: 'The invitation and the answer are from a study by Reuben Ikọtun, 2011, the greeting from the textbook Yorùbá Yé Mi.' },
  { id: 'share', at: [moments('share', M.share)] },
  { id: 'whistle', h: 'Say it if you are hungry', at: [moments('whistle', M.whistle)], after: ['“I am hungry” is [[Ebi ń pa mí.|ex:b52f48dd]] Word for word it says that hunger is killing me. <a href="../feelings/#visit">Thirst, cold and fear work in the same way, and they are on the page about feelings.</a>', 'A farmer is called {olóògùn ebi}, the one who has the medicine for hunger.'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },
  { id: 'lick', h: 'The finger for the stew', at: [moments('lick', M.lick), cloths('ifabela')], after: ['<a href="../body/">The other names for parts of you are on the body page.</a>'], q: 'The name and its history are from Wiktionary.' },
  { id: 'cake', at: [moments('cake', M.cake)] },

  { part: 5, h: 'What else can you eat?', p: ['{jẹ} is used for more than food. “To suffer” is “to eat suffering”, and “to enjoy life” is “to eat life”. In these words only the first letter of {jẹ} is left.'] },
  { id: 'else', how: 'Lift a cloth, then touch an old word.', at: [cloths('jaye', 'jiya', 'jere')], after: ['The next word is the name for a sore mouth. It means “do not eat pepper”.'], more: [cloths('majata')], q: 'This is how Wiktionary explains them.' },

  { part: 6, h: 'What does he want?', p: ['Now nobody tells you in English. Read the boards and give it to him.'] },
  { id: 'serve', at: [look('table', 'data-mode="find" role="group" aria-label="A boy at a table, and seven things to give him"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'], after: ['<a href="../../rush/">In Lunch Rush you do this against the clock.</a> There are <a href="../../topics/?t=food&amp;l=2">more games about food and being hungry</a>, and <a href="../../topics/?t=food">easier ones for a small child</a>.'] }
];
const HEAR = (id, yo, en) => { k(id, en, yo); return `<li>${prose(`[[${yo}|kit:${id}]]`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => HEAR(...x)).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Words for food and drink</h2><p>People often type them without the marks: ounje, jeun, mu.</p></div>
<div class="names">
${list('On the plate', [['iyan_pounded_yam', 'iyán', 'pounded yam'], ['amala_amala', 'àmàlà', 'a soft brown mound of yam flour'], ['iresi_rice', 'ìrẹsì', 'rice'], ['ewa_beans', 'èwà', 'beans'], ['isu_yam', 'iṣu', 'yam'], ['ogede_agbagba_plantain', 'ọ̀gẹ̀dẹ̀ àgbagbà', 'plantain'], ['buredi_bread', 'búrẹ́dì', 'bread'], ['osan_orange', 'ọsàn', 'orange'], ['alubosa_onion', 'àlùbọ́sà', 'onion'], ['wara_milk', 'wàrà', 'milk, cheese']])}
${list('In the kitchen', [['ile_idana_kitchen', 'ilé ìdáná', 'kitchen'], ['ikoko_pot', 'ìkòkò', 'pot'], ['awo_plate', 'àwo', 'plate'], ['abo_plate', 'abọ́', 'bowl'], ['sibi_spoon', 'ṣíbí', 'spoon'], ['obe_knife', 'ọ̀bẹ', 'knife'], ['ina_fire', 'iná', 'fire']])}
${list('What you do', [['jeun_eat', 'jẹun', 'to eat'], ['mu_to_drink', 'mu', 'to drink'], ['mu_omi_drink_water', 'mu omi', 'to drink water'], ['dana_cook', 'dáná', 'to cook'], ['ra_buy', 'rà', 'to buy']])}
</div>
</section>`;
const TOC = [['You always eat something:', 'even when you do not say what.', 'Eat'], ['Eat it or drink it?', 'An orange, and a cup of water.', 'Drink'], ['In the kitchen:', 'fire, pepper, a lid and a knife.', 'Cook'], ['Come and eat:', 'a visitor, two bowls and a finger in the stew.', 'Share'], ['What else can you eat?', 'Life, for example.', 'More'], ['What does he want?', 'Seven orders.', 'Serve']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'eating/', title = 'Food in Yorùbá';
const desc = 'Food in Yorùbá is oúnjẹ, to eat is jẹun and to drink is mu. Give the boy yam, water or an orange and see how the verb changes. With the names of foods to hear.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['oúnjẹ', 'jẹun', 'jẹ', 'mu'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Food', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: eat and drink</title>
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
<p>${prose('Food is [[oúnjẹ|kit:ounje_food]], and to drink is [[mu|kit:mu_to_drink]]. To eat is {jẹ} when you say what you are eating:')}</p>
<p class="aloud">${prose('[[Mo fẹ́ jẹ iṣu.|ex:b92ba7e7]]')}</p>
<p>I want to eat yam.</p>
<p>Would you eat an orange or drink it? Put different things in front of the boy and watch which verb he uses.</p>
</section>
<div class="look first-wall" data-scene="table" role="group" aria-label="A boy at a table, and eight things to put in front of him"></div>
${tells('have-tells', HAVE_P)}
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
<footer><a href="../in-colour/">Colours in Yorùbá</a> <a href="../creatures/">Animals in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../../rush/">Lunch Rush, a game</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, have: HAVE, find: FIND, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/eating/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

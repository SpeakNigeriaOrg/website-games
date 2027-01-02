// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/cooking-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/cooking/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/cooking/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, sent, prose, moments, grown, grows, plain, block, known } = kit('cooking-forms.md');
const again = 'Touch it to do it again', I = ['I', '-ing'], yam = k('isu_yam', 'yam', 'iṣu'), iyan = k('iyan_pounded_yam', 'pounded yam', 'iyán'), amala = k('amala_amala', 'àmàlà', 'àmàlà'), ogi = k('ogi_pap_raw', 'pap', 'ògì'), meat = k('eran_meat', 'meat', 'ẹran');
const M = {
  pound: [{ pic: 'pound', act: 'Pound the yam', undo: again, row: line('Mò ń gún iyán', 'I am pounding yam.', ...I, 'pound', iyan), p: ['{gún} is to pound, and {iyán} is pounded yam. The yam is boiled first. Then you pound it in the mortar until there are no lumps left.'] }],
  make: [
    { t: 'Ẹ̀bà', pic: 'press', act: 'Pour it into the hot water', undo: again, row: line('Mò ń tẹ ẹ̀bà', 'I am making ẹ̀bà.', ...I, 'press', 'ẹ̀bà'), p: ['{Gàrí} is cassava that has been ground and toasted. Pour it into hot water, wait a moment, and press it together. Nothing has to be pounded, so {ẹ̀bà} is ready in a few minutes.'] },
    { t: 'Àmàlà', pic: 'stir', act: 'Stir the pot', undo: again, row: line('Mò ń ro àmàlà', 'I am making àmàlà.', ...I, 'stir', amala), p: ['Àmàlà is made of yam flour. You stir it with a stick while it gets thicker and thicker over the fire, so this is the word for stirring hard. The flour is nearly white, but it turns brown in the pot.'] }
  ],
  rise: [
    { t: 'Pap', pic: 'mix', act: 'Mix the pap', undo: again, row: row('the word by itself', s('pò', 'mix')), then: sent('f826d3a6', 'My mother made pap for me.', ['mother', 'my', 'mixed', 'pap', 'for', 'me']), p: ['First the word stands alone: {pò}. When the food comes after it, the mark is gone: {po ògì}. When the sentence is spoken, you can hear that the word has risen.'] },
    { t: 'Àmàlà', pic: 'serve', act: 'Put the plate on the table', undo: again, row: row('the word by itself', s('sè', 'cook')), then: sent('2a0e25c5', 'My mother cooked àmàlà for us.', ['mother', 'my', 'cooked', 'àmàlà', 'for', 'us']), p: ['{sè} becomes {se} in front of {àmàlà}. The speaker uses the general word, “cook”. You can do that with almost any dish.'] }
  ],
  fire: [
    { t: 'In water', pic: 'boil', act: 'Put the yam in the pot', undo: again, row: line('Mò ń se iṣu', 'I am boiling yam.', ...I, 'cook', yam), p: ['{sè} is “cook” and also “boil”. Soup, rice, eggs and yam are all cooked with {sè}.'] },
    { t: 'In oil', pic: 'fry', act: 'Drop it in the oil', undo: again, row: line('Mò ń dín àkàrà', 'I am frying bean balls.', ...I, 'fry', 'bean balls'), p: ['{dín} is to fry in oil. {Àkàrà} are balls of ground beans, fried until they are brown all round.'] },
    { t: 'In a dry pan', pic: 'toast', act: 'Shake the pan', undo: again, row: line('Mò ń yan ẹ̀pà', 'I am roasting groundnuts.', ...I, 'toast', 'groundnuts'), p: ['There is no oil in this pan, so the word is {yan}. Gàrí is dried in a wide pan in the same way. English can say “fry” for that too, but {dín} would be wrong.'] },
    { t: 'In the fire', pic: 'roast', act: 'Put the maize in the fire', undo: again, row: line('Mò ń sun àgbàdo', 'I am roasting maize.', ...I, 'roast', 'maize'), p: ['{sun} is for food that lies in the fire itself. Roasted maize is sold beside the road when the maize is ripe.'] }
  ],
  why: [
    { t: 'What with', pic: 'greens', act: 'Put the leaves in the pot', undo: again, row: sent('39a404fd', 'We made soup with waterleaf.', ['we', 'used', 'waterleaf', 'cook', 'soup']), p: ['{fi} is “use” or “take”. The leaves come first in the sentence because you pick them up first. Then you cook the soup.'] },
    { t: 'To sell', pic: 'sell', act: 'Hand over the meat', undo: again, row: line('Olú ń se ẹran tà', 'Olú is cooking meat to sell.', 'Olú', '-ing', 'cook', meat, 'sell'), p: ['Olú cooks the meat and then sells it, so {tà}, “sell”, comes last.'] },
    { t: 'To eat', pic: 'buy', act: 'Give him the meat', undo: again, row: line('Adé ń ra ẹran jẹ', 'Adé is buying meat to eat.', 'Adé', '-ing', 'buy', meat, 'eat'), p: ['Adé buys meat too, but this meat is for himself. The last word is {jẹ}, “eat”.'] }
  ],
  taste: [{ pic: 'taste', act: 'Let her taste it', undo: again, row: sent('bf27383b', 'She tasted the food with her tongue.', ['she', 'used', 'tongue', 'touch', 'food', 'look']), p: ['“Taste” is made of two words with the food between them: {tọ́}, “touch”, and {wò}, “look”. English does something similar when you try a dish to see if it is good.'] }],
  fix: [
    { t: 'Too hard', pic: 'hard', act: 'Add some water', undo: again, row: line('Tí ó bá le jù', 'If it is too hard,', 'if', 'it', '', 'is hard', 'too much'), then: line('fi omi díẹ̀ sí i', 'add a little water.', 'put', 'water', 'a little', 'to', 'it'), p: ['{le} is to be hard, and {jù} makes it too hard. <a href="../describing/">There is no word for “is”</a>.'] },
    { t: 'Too soft', pic: 'soft', act: 'Add some flour', undo: again, row: line('Tí ó bá rọ̀ jù', 'If it is too soft,', 'if', 'it', '', 'is soft', 'too much'), then: line('fi iyán díẹ̀ sí i', 'add a little yam flour.', 'put', 'yam flour', 'a little', 'to', 'it'), p: ['Here {iyán} is the flour for making quick pounded yam. This is from a recipe for people who have no mortar.'] }
  ],
  life: [
    { t: 'A secret', pic: 'secret', act: 'Take the yam to the mortar', undo: again, row: line('Ìkòkò ń seṣu ẹnìkan ò gbọ́', 'The pot cooks yam, but nobody hears it.', k('ikoko_pot', 'pot', 'ìkòkò'), '-ing', 'cook yam', 'anybody', 'not', 'hear'), then: line('iṣú dénú odó ariwó ta', 'When the yam gets into the mortar, there is noise.', 'yam', 'gets into', 'mortar', 'noise', 'breaks out'), p: ['You can boil yam without your neighbours knowing. But when the pounding begins, the whole street can hear what you are having. People say this about secrets. One friend keeps a secret, like the pot, and another tells everybody, like the mortar.'] },
    { t: 'A wish', pic: 'heat', act: 'Put the pot on the fire', undo: again, row: line('Ìkòkò tí yó jẹ ata', 'The pot that is going to eat pepper', 'pot', 'that', 'will', 'eat', 'pepper'), then: line('ìdí ẹ̀ á gbóná', 'will have a hot bottom first.', 'bottom', 'its', 'will', 'be hot'), p: ['The pot tastes the pepper before anybody else does. But to get it, the pot has to stand on the fire. Somebody who wants something good may have to go through something hard for it.'] },
    { t: 'The right tool', pic: 'needle', act: 'Pound with the needle', undo: again, row: line('Abẹ́rẹ́ ò ṣéé gúnyán', 'You cannot pound yam with a needle.', 'needle', 'not', 'can be used', 'to pound yam'), p: ['A needle is good for sewing, but for yam you need a pestle. You can say this when somebody tries to do a big job with something that is much too small for it.'] }
  ]
};
const HISTORY = {
  omodo: grown(s('ọmọdó', 'pestle'), [k('omo_child', 'child', 'ọmọ'), s('odó', 'mortar')], [0, 1, 2, 4, 5], 'The “o” at the front of {odó} drops out.'),
  omolo: grown(s('ọmọlọ', 'hand stone'), [k('omo_child', 'child', 'ọmọ'), s('ọlọ', 'grindstone')], [0, 1, 2, 4, 5], 'Here it is the first “ọ” of {ọlọ} that drops out.'),
  gunyan: grown(s('gúnyán', 'pound yam'), [s('gún', 'pound'), iyan], [0, 1, 2, 4, 5, 6], 'The “i” of {iyán} drops out. Both high tones stay.'),
  sesu: grown(s('seṣu', 'boil yam'), [s('sè', 'cook'), yam], [0, 1, 3, 4], 'The “i” of {iṣu} drops out. {sè} loses its low tone, as it does in front of every food.'),
  dindin: grown(s('díndín', 'fried'), [s('dín', 'fry'), s('dín', 'fry')], [0, 1, 2, 3, 4, 5], '{dín} has the sound “í” in it already, so the whole word stands here twice.'),
  sise: grown(s('sísè', 'boiled'), [s('sè', 'boil'), s('í', ''), s('sè', 'boil')], [0, 2, 3, 4], 'The verb stands here twice. Only its first letter is left in front, and {í} joins it.'),
  sisun: grown(s('sísun', 'roasted'), [s('sun', 'roast'), s('í', ''), s('sun', 'roast')], [0, 3, 4, 5, 6], 'The verb stands here twice. Only its first letter is left in front, and {í} joins it.'),
};
const dish = (yo, en, a, b) => ({ ...s(yo, en), of: [a, b] }), COLD = {
  egg: dish('ẹyin díndín', 'fried eggs', s('ẹyin', 'egg'), s('dín', 'fry')),
  maize: dish('àgbàdo sísun', 'roasted maize', s('àgbàdo', 'maize'), s('sun', 'roast')),
  boiled: dish('ẹyin sísè', 'boiled eggs', s('ẹyin', 'egg'), s('sè', 'boil')),
  greens: dish('ẹ̀fọ́ rírò', 'stirred greens', s('ẹ̀fọ́', 'greens'), s('rò', 'stir')),
  pepper: dish('ata lílọ̀', 'ground pepper', k('ata_pepper', 'pepper', 'ata'), s('lọ̀', 'grind')),
  fish: dish('ẹja gbígbẹ', 'dried fish', s('ẹja', 'fish'), s('gbẹ', 'be dry'))
};
const PAGE = [
  { part: 1, h: 'Three dishes, three words', p: ['Pounded yam, {ẹ̀bà} and {àmàlà} look a little alike on the plate. Each of them is a smooth mound. You eat it by breaking off pieces with your fingers and dipping them in soup. In the kitchen they are made in three different ways. You have pounded the yam already, so now make the other two.'] },
  { id: 'make', at: [moments('make', M.make)], after: ['Families do not all use the same words. Some people say {ro ẹ̀bà}, because they stir it as well.'], q: 'The words for the three dishes are from a study of cooking verbs by Oha and Ajuwon, 2019, from the Yorùbá course of the University of Georgia and from Yorùbá Wikipedia.' },
  { id: 'child', h: 'The child of the mortar', before: ['The stick that you pounded with has a name too. It is {ọmọdó}, the child of the mortar. Pepper is ground between two stones: a big one that lies still, and a small one in your hand. The small stone is called a child as well. <a href="../family-words/#other">The gecko is called a child too, and so is the eardrum.</a>'], at: [grows(HISTORY, 'omodo', 'omolo')], q: 'From Wiktionary.' },
  { id: 'general', h: 'If you don’t know the word', before: ['Use {sè}, “cook”. It is right for almost every dish. If you don’t want to name a dish at all, say [[dáná|kit:dana_cook]], “make a fire”.'], after: ['But you will also hear {dáná} with a dish behind it: [[Ìyá mi ń dáná ìrẹsì fún wa.|ex:d81ce32f]] “My mother is cooking rice for us.” “Eat” has one form for when you say the food and another for when you don’t. <a href="../eating/#part-3">The page about food shows both.</a>'] },

  { part: 2, h: 'The word rises before the food', p: ['The word for pressing is {tẹ̀}, with a low voice. But in {tẹ ẹ̀bà} the mark is gone, because there the word is said with a middle voice. The same thing happened to {rò}, “stir”, in {ro àmàlà}. “Mix” and “cook” are low words too.'] },
  { id: 'rise', at: [moments('rise', M.rise)], after: ['Only low words do this. {gún} is high, so it stays high in front of {iyán}. Outside the kitchen it is the same: {rà} is “buy”, and {ra ẹran} is “buy meat”.'] },
  { id: 'front', h: 'When the food goes somewhere else', before: ['The word rises only when the food comes right after it. Somebody says this about Jùmọ̀kẹ́, who cannot pound yam very well:'], verse: ['ẹ̀bà nìkan ló lè tẹ̀', 'The only thing Jùmọ̀kẹ́ can make is ẹ̀bà.'], after: ['Now {ẹ̀bà} stands at the beginning. <a href="../first/#part-1">In Yorùbá you put a word there when it is the one that matters.</a> Nothing comes after {tẹ̀}, so {tẹ̀} is low again.'], q: 'The sentence about Jùmọ̀kẹ́ is from Wiktionary.' },

  { part: 3, h: 'Where does the food lie?', p: ['Now the food goes to the fire. Which word you need depends on where it lies: in water, in oil, in a dry pan, or in the fire itself.'] },
  { id: 'fire', at: [moments('fire', M.fire)], after: ['You may hear both {yan} and {sun} for the same food, for example for yam, because towns and families differ. Listen to what people say near you.', 'Water has a word of its own. In a recipe you read {Jẹ́ kí omi hó}, “Let the water boil”. {hó} is what the water does, and {sè} is what the cook does.'], q: 'From the study by Oha and Ajuwon and the textbook Yorùbá Yé Mi.' },

  { part: 4, h: 'What with, and what for', p: ['A Yorùbá sentence can follow the work from beginning to end. First comes what you take, then what you do with it, and at the end what it is for.'] },
  { id: 'why', at: [moments('why', M.why)], after: ['English needs “it” or “to” here: he cooks meat and sells it. In Yorùbá the meat is named once. It stands between the two verbs and belongs to both.', '<a href="../doing/">Bringing, taking and giving work like this too. They have a page of their own.</a>'], q: 'Olú and Adé are from a grammar by Oluseye Adesola.' },

  { part: 5, h: 'Is it good?', p: ['Cooks in many Yorùbá families do not measure. They look, they taste, and then they put it right. <a href="../in-colour/#part-2">The colour of a plantain tells them whether it is ready to fry.</a>'] },
  { id: 'taste', at: [moments('taste', M.taste)], after: ['{Ó} can be he or she. If it was your mother who tasted the food, <a href="../family-words/#part-3">you would say {wọ́n}</a>.'] },
  { id: 'salt', h: 'Oil and salt', before: ['Some things about a soup can be seen from the door, and others cannot. There is a proverb about that:'], verse: ['Ojú la fi ń mọ àìsí epo; ẹnu la fi ń mọ àìsíyọ̀', 'With our eyes we know that there is no palm oil. With our mouth we know that there is no salt.'], after: ['Palm oil is red, so one look is enough. But nobody can see salt.', 'The two halves are built in the same way. The part of the body that does the work <a href="../first/#part-1">comes first, because it is the one that matters</a>: {ojú}, the eye, and then {ẹnu}, the mouth. {fi} is “with”, as in <a href="../doing/#part-2">wiping the floor with a cloth</a>, and {mọ} is “to know”. At the end stands what is missing: {epo}, palm oil, and {iyọ̀}, salt, which has joined the word in front of it.', 'People say the proverb about things that are so clear that you only have to look.', '<a href="../../topics/?t=food&amp;p=prayer">Salt, oil and honey also have a place on the day when a baby gets its name. The page about food tells you why.</a>'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },
  { id: 'fix', h: 'Putting it right', before: ['While you are stirring, you notice that something is not right yet. What you need now begins with {tí}, “if”.'], at: [moments('fix', M.fix)], after: ['And when everything is right, you take the pot off the fire and say {Ó ti jinná}, “It is done”. <a href="../when/#done">Whoever hears {ti} knows that the waiting is over.</a>'], q: 'The recipe is in the textbook Yorùbá Yé Mi.' },

  { part: 6, h: 'What people learned in the kitchen', p: ['Many Yorùbá proverbs come from the kitchen, because everybody knew what happens there. You have now pounded, stirred and boiled, so you will understand these three.'] },
  { id: 'life', at: [moments('life', M.life)], q: 'The proverbs are from Oyekan Owomoyela’s collection. He also explains how the first two are used. What we say about the needle is our own explanation.' },
  { id: 'fast', h: 'Two words that grow together', before: ['In the proverbs, {gún iyán} has become {gúnyán}. In the same way, {se iṣu} has become {seṣu}. When the two vowels in the middle meet, <a href="../joining/#part-4">only one of them stays</a>. You will hear this whenever people speak at their normal speed.'], at: [grows(HISTORY, 'gunyan', 'sesu')], after: ['There is one more proverb for the cook: {Ẹní gúnyán kalẹ̀ yóò júbà ọbẹ̀}. Whoever has pounded yam must honour the soup. Pounded yam is eaten with soup, so the one needs the other. People say this about being good to those you need.'], q: 'This proverb and its use are from Owomoyela too.' },

  { part: 7, h: 'Read the menu', p: ['The names of many dishes tell you what was done to them. A boiled egg is {ẹyin sísè}, and {sísè} is made from {sè}, “boil”. You take the first sound of the verb, say it with {í}, and put it in front.'] },
  { id: 'names-of', at: [grows(HISTORY, 'sise', 'sisun', 'dindin')], after: ['A maize cob from the fire is {àgbàdo sísun}, and fried eggs are {ẹyin díndín}. <a href="../describing/#forms">“Tall” and “hard” are made in this way too when they stand next to a noun.</a>'] },
  { id: 'menu', h: 'Now find the dish', before: ['Look for the verb inside the second word.'], at: ['<div class="look" data-scene="cold" role="group" aria-label="The name of a dish, and six pictures to choose from"></div>', '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another dish</button></div>'], after: ['The food is ready. <a href="../eating/">On the page about food you can call somebody to eat it with you.</a>', '<a href="../../topics/?t=food">The page with everything about food</a> has the soups, the market, the farm and many more words. It also has games to practise them. <a href="../../space-kitchen/">In one of the games you help in a kitchen.</a>'], q: 'The names of the dishes are from Wiktionary, the textbook Yorùbá Yé Mi and our own classes.' }
];
const HEAR = ([yo, en, id]) => { if (id) k(id, en, yo); else s(yo, en); return `<li>${prose(id ? `[[${yo}|kit:${id}]]` : `{${yo}}`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map(HEAR).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Words for cooking</h2><p>You can hear the underlined words. The others are still to be recorded.</p></div>
<div class="names">
${list('Before the fire', [['bẹ', 'to peel'], ['gé', 'to cut', 'ge_cut'], ['fọ̀', 'to wash', 'fo_wash'], ['rẹ', 'to soak'], ['lọ̀', 'to grind'], ['jọ̀', 'to sieve'], ['pò', 'to mix'], ['gún', 'to pound']])}
${list('On the fire', [['dáná', 'to cook, to make a fire', 'dana_cook'], ['sè', 'to cook, to boil'], ['bọ̀', 'to boil meat or leaves'], ['dín', 'to fry in oil'], ['yan', 'to toast, to roast dry'], ['sun', 'to roast in the fire'], ['rò', 'to stir hard'], ['tẹ̀', 'to press']])}
${list('Is it ready?', [['jinná', 'to be cooked through'], ['rọ̀', 'to be soft'], ['le', 'to be hard'], ['dùn', 'to taste good, to be sweet'], ['korò', 'to be bitter'], ['kan', 'to be sour']])}
</div>
</section>`;
const TOC = [['Three dishes, three words.', 'Pounding, pressing and stirring. Also, which tool is called the child of the mortar.', 'Make'], ['The word rises before the food.', 'Why one word has a mark when it is alone and none when a food follows.', 'Rise'], ['Where does the food lie?', 'Boiling, frying, toasting and roasting.', 'Fire'], ['What with, and what for.', 'Cooking to eat, and cooking to sell.', 'Why'], ['Is it good?', 'Tasting, and what to do when it is too hard or too soft.', 'Taste'], ['What people learned in the kitchen.', 'Three proverbs: about a secret, a wish and a needle.', 'Life'], ['Read the menu.', 'Six dishes, without any English.', 'Menu']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'cooking/', title = 'Cooking in Yorùbá';
const desc = 'To cook is dáná or sè in Yorùbá, and many dishes have a word of their own: gún for pounded yam, dín for what is fried in oil. Pound, stir, fry and taste.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['dáná', 'sè', 'gún', 'dín', 'yan', 'sun'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Cooking', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: pound, stir, fry, roast</title>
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
<p>${prose('To cook is [[dáná|kit:dana_cook]], or {sè}. If you say what you are cooking, there is often a word for just that dish:')}</p>
<p class="aloud">${prose('{Mò ń gún iyán.}')}</p>
<p>I am pounding yam.</p>
</section>
<div class="first-wall" id="pound">${moments('pound', M.pound)}</div>
<section class="part" id="idea">
<div class="answer opening"><h2>Say what your hands do</h2>
<p>In English you can “make” almost any food: you make pounded yam, you make soup, you make popcorn. In Yorùbá you usually say what you do to the food. You pound it, press it, stir it, or fry it.</p>
<p>So when somebody tells you what they are cooking, you also hear how it is done. Everybody knows that pounding yam is hard work. So if your aunt says that she has pounded yam for you, she has done something for you.</p>
<p>You will be able to look at the name of a dish and know how it was cooked.</p></div>
</section>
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
<footer><a href="../joining/">How Yorùbá words grow together</a> <a href="../eating/">Food in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../../topics/?t=food">Everything about food</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, cold: COLD, coldOrder: ['egg', 'maize', 'boiled', 'greens', 'pepper', 'fish'], coldAsk: 'Which dish is it?', moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/cooking/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

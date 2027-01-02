// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/cooking-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/cooking/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/cooking/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, sent, slr, prose, moments, grown, grows, plain, block, known } = kit('cooking-forms.md');
const again = 'Touch it to do it again', I = ['I', '-ing'], yam = k('isu_yam', 'yam', 'iṣu'), iyan = k('iyan_pounded_yam', 'pounded yam', 'iyán'), amala = k('amala_amala', 'àmàlà', 'àmàlà'), ogi = k('ogi_pap_raw', 'pap', 'ògì'), meat = k('eran_meat', 'meat', 'ẹran');
const M = {
  pound: [{ pic: 'pound', act: 'Pound the yam', undo: again, row: line('Mò ń gún iyán', 'I am pounding yam.', ...I, 'pound', iyan), p: ['{gún} is to pound, and {iyán} is pounded yam. So the sentence tells people how you make it: you boil the yam, and then you pound it in the mortar until there are no lumps left.'] }],
  make: [
    { t: 'Ẹ̀bà', pic: 'press', act: 'Pour it into the hot water', undo: again, row: line('Mò ń tẹ ẹ̀bà', 'I am making ẹ̀bà.', ...I, 'press', 'ẹ̀bà'), p: ['{Ẹ̀bà} is made of {gàrí}, which is cassava that has been ground and toasted.'] },
    { t: 'Àmàlà', pic: 'stir', act: 'Stir the pot', undo: again, row: line('Mò ń ro àmàlà', 'I am making àmàlà.', ...I, 'stir', amala), p: ['{Àmàlà} is made of yam flour. {ro} is for stirring hard.'] }
  ],
  rise: [
    { t: 'Pap', pic: 'mix', act: 'Mix the pap', undo: again, row: row('the word by itself', s('pò', 'mix')), then: sent('f826d3a6', 'My mother made pap for me.', ['mother', 'my', 'mixed', 'pap', 'for', 'me']), p: ['By itself the word is low, {pò}. In the sentence {ògì}, pap, comes after it, so it rises to {po}. Listen to the recording and compare the two.'] },
    { t: 'Àmàlà', pic: 'serve', act: 'Put the plate on the table', undo: again, row: row('the word by itself', s('sè', 'cook')), then: sent('2a0e25c5', 'My mother cooked àmàlà for us.', ['mother', 'my', 'cooked', 'àmàlà', 'for', 'us']), p: ['{sè} becomes {se} in front of {àmàlà}. The speaker could have said {ro} for this dish, but here it is the general word, “cook”.'] }
  ],
  fire: [
    { t: 'In water', pic: 'boil', act: 'Put the yam in the pot', undo: again, row: line('Mò ń se iṣu', 'I am boiling yam.', ...I, 'cook', yam), p: ['{sè} is “cook” and also “boil”, so you use it for food that lies in water: soup, rice, eggs and yam.'] },
    { t: 'In oil', pic: 'fry', act: 'Drop it in the oil', undo: again, row: line('Mò ń dín àkàrà', 'I am frying bean balls.', ...I, 'fry', 'bean balls'), p: ['{dín} is to fry in oil. {Àkàrà} are balls of ground beans, and they stay in the oil until they are brown all round.'] },
    { t: 'In a dry pan', pic: 'toast', act: 'Shake the pan', undo: again, row: line('Mò ń yan ẹ̀pà', 'I am roasting groundnuts.', ...I, 'toast', 'groundnuts'), p: ['There is no oil in this pan, so {dín} would be wrong, and the word is {yan}.'] },
    { t: 'In the fire', pic: 'roast', act: 'Put the maize in the fire', undo: again, row: line('Mò ń sun àgbàdo', 'I am roasting maize.', ...I, 'roast', 'maize'), p: ['{sun} is for food that lies in the fire itself.'] }
  ],
  why: [
    { t: 'What with', pic: 'greens', act: 'Put the leaves in the pot', undo: again, row: sent('39a404fd', 'We made soup with waterleaf.', ['we', 'used', 'waterleaf', 'cook', 'soup']), p: ['{fi} is “use” or “take”. You pick up the leaves before you cook the soup, so they also come first in the sentence.'] },
    { t: 'To sell', pic: 'sell', act: 'Hand over the meat', undo: again, row: line('Olú ń se ẹran tà', 'Olú is cooking meat to sell.', 'Olú', '-ing', 'cook', meat, 'sell'), p: ['Olú first cooks the meat and then sells it, so {tà}, “sell”, comes last. That is how you know what the cooking is for.'] },
    { t: 'To eat', pic: 'buy', act: 'Give him the meat', undo: again, row: line('Adé ń ra ẹran jẹ', 'Adé is buying meat to eat.', 'Adé', '-ing', 'buy', meat, 'eat'), p: ['This sentence is built in the same way, but Adé wants the meat for himself. So the last word is {jẹ}, “eat”.'] }
  ],
  taste: [{ pic: 'taste', act: 'Let her taste it', undo: again, row: sent('bf27383b', 'She tasted the food with her tongue.', ['she', 'used', 'tongue', 'touch', 'food', 'look']), p: ['“Taste” is made of two words with the food between them: {tọ́}, “touch”, and {wò}, “look”. So you touch the food with your tongue to see what it is like.'] }],
  fix: [
    { t: 'Too hard', pic: 'hard', act: 'Add some water', undo: again, row: line('Tí ó bá le jù', 'If it is too hard,', 'if', 'it', '', 'is hard', 'too much'), then: line('fi omi díẹ̀ sí i', 'add a little water.', 'put', 'water', 'a little', 'to', 'it'), p: ['{le} is “to be hard”, so <a href="../describing/">you need no separate word for “is”</a>. {jù} adds that it is too much. Water makes it softer.'] },
    { t: 'Too soft', pic: 'soft', act: 'Add some flour', undo: again, row: line('Tí ó bá rọ̀ jù', 'If it is too soft,', 'if', 'it', '', 'is soft', 'too much'), then: line('fi iyán díẹ̀ sí i', 'add a little yam flour.', 'put', 'yam flour', 'a little', 'to', 'it'), p: ['{rọ̀} is “to be soft”, the opposite of {le}. So now you need more flour.'] }
  ],
  careful: [
    { t: 'Hot oil', pic: 'splash', act: 'Put the meat in the oil', undo: again, row: slr('01208_00990579992', ['oil', 'hot', 'splash', 'on', 'me', 'time', 'that', 'we', '-ing', 'fry', 'meat']), p: ['{òróró} is “oil” and {gbígbóná} is “hot”. {nígbà tí} is “when”.'] },
    { t: 'An empty stove', pic: 'fuel', act: 'Bring the match to the stove', undo: again, row: slr('08784_01248746700', ['not', 'there is', 'fuel', 'in', 'machine', 'for cooking']), p: ['{Kò sí} is “There is no …”. {epo} is “oil”, and here it is the oil that the stove burns.'] },
    { t: 'A pot on the fire', pic: 'check', act: 'Send him to the pot', undo: again, row: slr('08784_01226295413', ['go', 'look', 'beans', 'that', 'I', '-ing', 'cook', 'in', 'kitchen']), p: ['{Lọ wo} is “go and look at”. You say it to a child or to a friend of your own age.'] }
  ],
  spoil: [
    { t: 'Yam', pic: 'rotten', act: 'Turn the yam over', undo: again, row: slr('00295_00024634140', ['yam', 'the', 'has', 'gone bad']), p: ['{bàjẹ́} is “to be spoiled”. {ti} says that it has already happened.'] },
    { t: 'Soup', pic: 'sour', act: 'Lift the lid', undo: again, row: line('Ọbẹ̀ náà ti kan', 'The soup has gone sour.', 'soup', 'the', 'has', 'gone sour'), p: ['{kan} is “to be sour”. When the lid comes off, you can smell that the soup is no longer good.'] },
    { t: 'In the fridge', pic: 'fridge', act: 'Open the fridge', undo: again, row: line('Ọjọ́ mélòó ni ọbẹ̀ ata lè lò nínú fírìjì?', 'How many days can pepper stew last in the fridge?', 'day', 'how many', 'is it', 'stew', 'pepper', 'can', 'last', 'in', 'fridge'), p: ['{Ọjọ́ mélòó} is “how many days”. You can put another food in the place of {ọbẹ̀ ata}.'] },
    { t: 'In the bin', pic: 'throw', act: 'Drop it in the bin', undo: again, row: sent('db3ef95e', 'Throw it away.', ['throw', 'it', 'away']), p: ['{sọ} is “to throw” and {nù} is “away”. What you throw stands between them.'] }
  ],
  life: [
    { pic: 'secret', act: 'Take the yam to the mortar', undo: again, row: line('Ìkòkò ń seṣu ẹnìkan ò gbọ́', 'The pot cooks yam, but nobody hears it.', k('ikoko_pot', 'pot', 'ìkòkò'), '-ing', 'cook yam', 'anybody', 'not', 'hear'), then: line('iṣú dénú odó ariwó ta', 'When the yam gets into the mortar, there is noise.', 'yam', 'gets into', 'mortar', 'noise', 'breaks out'), p: ['One friend keeps a secret, like the pot. Another tells everybody, like the mortar.'] }
  ]
};
const HISTORY = {
  omodo: grown(s('ọmọdó', 'pestle'), [k('omo_child', 'child', 'ọmọ'), s('odó', 'mortar')], [0, 1, 2, 4, 5], '{ọmọ} is “child”. The “o” at the front of {odó} drops out.'),
  omolo: grown(s('ọmọlọ', 'hand stone'), [k('omo_child', 'child', 'ọmọ'), s('ọlọ', 'grindstone')], [0, 1, 2, 4, 5], '{ọlọ} is the big stone. Here it is the first “ọ” of {ọlọ} that drops out.'),
  gunyan: grown(s('gúnyán', 'pound yam'), [s('gún', 'pound'), iyan], [0, 1, 2, 4, 5, 6], 'The “i” of {iyán} drops out. Both high tones stay.'),
  sesu: grown(s('seṣu', 'boil yam'), [s('sè', 'cook'), yam], [0, 1, 3, 4], 'The “i” of {iṣu} drops out. {sè} loses its low tone, as it does in front of every food.'),
  dindin: grown(s('díndín', 'fried'), [s('dín', 'fry'), s('dín', 'fry')], [0, 1, 2, 3, 4, 5], '{dín}, “to fry”, has the sound “í” in it already. So it looks as if the whole word stood here twice.'),
  sise: grown(s('sísè', 'boiled'), [s('sè', 'boil'), s('í', ''), s('sè', 'boil')], [0, 2, 3, 4], 'The verb stands here twice. Only its first letter, “s”, is left in front, and {í} joins it.'),
  sisun: grown(s('sísun', 'roasted'), [s('sun', 'roast'), s('í', ''), s('sun', 'roast')], [0, 3, 4, 5, 6], 'This is made in the same way from {sun}, “to roast in the fire”.'),
};
const dish = (yo, en, a, b) => ({ ...s(yo, en), of: [a, b] }), COLD = {
  egg: dish('ẹyin díndín', 'fried eggs', s('ẹyin', 'egg'), s('dín', 'fry')),
  maize: dish('àgbàdo sísun', 'roasted maize', s('àgbàdo', 'maize'), s('sun', 'roast')),
  boiled: dish('ẹyin sísè', 'boiled eggs', s('ẹyin', 'egg'), s('sè', 'boil')),
  greens: dish('ẹ̀fọ́ rírò', 'stirred greens', s('ẹ̀fọ́', 'greens'), s('rò', 'stir')),
  pepper: dish('ata lílọ̀', 'ground pepper', k('ata_pepper', 'pepper', 'ata'), s('lọ̀', 'grind')),
  fish: dish('ẹja gbígbẹ', 'dried fish', s('ẹja', 'fish'), s('gbẹ', 'be dry'))
};
const lines = (...l) => `<div class="answer"><ul class="lines">${l.map(([y, en]) => `<li>${prose(y)} <span>${en}</span></li>`).join('')}</ul></div>`;
const PAGE = [
  { part: 1, h: 'Three dishes, three words', p: ['Pounded yam, {ẹ̀bà} and {àmàlà} look a little alike on the plate. Each of them is a smooth mound, and you eat it by breaking off pieces with your fingers and dipping them in soup. But in the kitchen they are made in three different ways, so each has its own verb. You have pounded the yam already. Now make the other two.'] },
  { id: 'make', at: [moments('make', M.make)], after: ['For {ẹ̀bà} you pour the {gàrí} into hot water, wait a moment, and press it together. That is why the verb is “press”. Nothing has to be pounded, so {ẹ̀bà} is ready in a few minutes.', '{Àmàlà} gets thicker and thicker over the fire, so it takes some strength to stir it with a stick. The flour is nearly white, but it turns brown in the pot.', 'Families do not all use the same verbs. Some people say {ro ẹ̀bà}, because they stir it as well.'], q: 'The words for the three dishes are from a study of cooking verbs by Oha and Ajuwon, 2019, from the Yorùbá course of the University of Georgia and from Yorùbá Wikipedia.' },
  { id: 'child', h: 'The child of the mortar', before: ['The tool for the pounding has a name that says to whom it belongs. The big mortar is {odó}, and the stick that goes into it is {ọmọdó}, the child of the mortar.', 'Pepper is ground with two tools of the same kind: a big stone that lies still, and a small one in your hand. So the small stone is called the child of the big one. <a href="../family-words/#other">The gecko and the eardrum are called a child too.</a>'], at: [grows(HISTORY, 'omodo', 'omolo')], q: 'From Wiktionary.' },
  { id: 'general', h: 'If you don’t know the word', before: ['You will not always know the special verb for a dish. Then use {sè}, “cook”, because it is right for almost every dish. If you do not want to name a dish at all, say [[dáná|kit:dana_cook]], “make a fire”.'], after: ['You will also hear {dáná} with a dish behind it: [[Ìyá mi ń dáná ìrẹsì fún wa.|ex:d81ce32f]] “My mother is cooking rice for us.”', 'The verb for eating is stricter. It has one form for when you say the food and another for when you do not. <a href="../eating/#part-3">You can see both in the lesson about food.</a>'] },

  { part: 2, h: 'The tone changes before the food', p: ['In the list at the top the word for pressing is {tẹ̀}, with a low tone, but you said {tẹ ẹ̀bà} without the mark. This is not a mistake. When the food follows a low verb, the verb rises to a middle tone, and a middle tone has no mark. {rò}, “stir”, did the same in {ro àmàlà}. You can hear it with two more low verbs, “mix” and “cook”.'] },
  { id: 'rise', at: [moments('rise', M.rise)], after: ['Only low verbs change. {gún} is high, so it stays high in front of {iyán}.', 'This is a rule for all low verbs of this kind, and not only for cooking: {rà} is “buy”, but “buy meat” is {ra ẹran}.'] },
  { id: 'front', h: 'When the food goes somewhere else', before: ['The verb rises only if the food comes right after it. You can test this with a sentence in which the food stands somewhere else. Somebody says it about Jùmọ̀kẹ́, who cannot pound yam very well:'], verse: ['ẹ̀bà nìkan ló lè tẹ̀', 'The only thing Jùmọ̀kẹ́ can make is ẹ̀bà.'], after: ['Here {ẹ̀bà} stands at the beginning, <a href="../first/#part-1">because it is the word that matters</a>. So nothing comes after {tẹ̀}, and {tẹ̀} is low again.'], q: 'The sentence about Jùmọ̀kẹ́ is from Wiktionary.' },
  { id: 'fast', h: 'The verb and the food in one word', before: ['The verb and the food are so close that they often become one word when people speak at their normal speed. Two vowels meet in the middle, and <a href="../joining/#part-4">only one of them stays</a>.'], at: [grows(HISTORY, 'gunyan', 'sesu')], after: ['Once you know {seṣu}, you can understand a proverb about secrets:'], more: [moments('life', M.life), '<div class="answer"><p>' + prose('You can boil yam without your neighbours knowing. But when the pounding begins, the whole street can hear what you are going to eat.') + '</p></div>'], q: 'The proverb and its use are from Oyekan Owomoyela’s collection.' },

  { part: 3, h: 'Where does the food lie?', p: ['There are also different verbs for what happens on the fire. Which one you need depends on where the food lies: in water, in oil, in a dry pan, or in the fire itself.'] },
  { id: 'fire', at: [moments('fire', M.fire)], after: ['{Gàrí} is dried in a wide pan, like the groundnuts, although in English people may say that it is “fried”. You may hear {sun} beside the road, where roasted maize is sold when it is ripe.', 'The line between {yan} and {sun} is not the same everywhere. For yam, for example, you may hear both, because towns and families differ. So listen to what people say near you.', 'The water has a verb of its own. In a recipe you read {Jẹ́ kí omi hó}, “Let the water boil”, because {hó} is what the water does. {sè} is what the cook does.'], q: 'From the study by Oha and Ajuwon and the textbook Yorùbá Yé Mi.' },
  { id: 'careful', h: 'Careful in the kitchen', before: ['Oil can splash, a stove can be empty, and beans that nobody watches can burn. So sometimes you have to tell people what happened, or send somebody to look.'], at: [moments('careful', M.careful)], after: ['In the sentence about the beans {sè} has its low tone. The beans are named before the verb, so no food comes after it, and the tone does not rise.'], q: 'Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.' },

  { part: 4, h: 'What with, and what for', p: ['You can now say what you do to the food. People also want to know what you use and what you are cooking for. A Yorùbá sentence can say all of this in the order of the work: first what you take, then what you do with it, and at the end what it is for.'] },
  { id: 'why', at: [moments('why', M.why)], after: ['The meat is named only once, although Olú cooks it and also sells it. It stands between the two verbs and belongs to both. In English you need another word for the second time: he cooks meat and sells “it”.', '<a href="../doing/">Bringing, taking and giving work in the same way, and there is a lesson about them.</a>'], q: 'Olú and Adé are from a grammar by Oluseye Adesola.' },

  { part: 5, h: 'Is it good?', p: ['The dish is on the fire, and now you have to find out whether it is right. Cooks in many Yorùbá families do not measure. They look, for example at <a href="../in-colour/#part-2">the colour of a plantain</a>, and they taste, and then they put it right.'] },
  { id: 'taste', at: [moments('taste', M.taste)], after: ['This sentence has {Ó}, which can be he or she. If it was your mother who tasted the food, <a href="../family-words/#part-3">you would say {wọ́n}</a>.'] },
  { id: 'salt', h: 'Oil and salt', before: ['You do not need to taste for everything. If the palm oil is missing, you can see it, because palm oil is red. But nobody can see salt. A proverb puts the two side by side:'], verse: ['Ojú la fi ń mọ àìsí epo; ẹnu la fi ń mọ àìsíyọ̀', 'With our eyes we know that there is no palm oil. With our mouth we know that there is no salt.'], after: ['Each half begins with the part of the body that finds it out, <a href="../first/#part-1">because that is the word that matters</a>: {ojú}, the eye, and then {ẹnu}, the mouth. {fi} is “with”, as in <a href="../doing/#part-2">wiping the floor with a cloth</a>, and {mọ} is “to know”. At the end stands what is missing: {epo}, palm oil, and {iyọ̀}, salt, which has joined the word in front of it.', 'People say the proverb about things that are so clear that you only have to look.', 'Salt and oil are also tasted on the day when a baby gets its name, together with honey. <a href="../../topics/?t=food&amp;p=prayer">You can read why on the page about food.</a>'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },
  { id: 'fix', h: 'Putting it right', before: ['Once you know what is wrong, you can put it right. In a recipe this is said with {tí}, “if”: if it is like this, do that.'], at: [moments('fix', M.fix)], after: ['This recipe is for people who have no mortar, so {iyán} in it is the flour for making quick pounded yam.', 'When nothing has to be put right any more, you take the pot off the fire and say {Ó ti jinná}, “It is done”. <a href="../when/#done">{ti} tells everybody that the waiting is over.</a>'], q: 'The recipe is in the textbook Yorùbá Yé Mi.' },

  { part: 6, h: 'Is it still good?', p: ['A pot of soup has stood in the kitchen since yesterday, and a child is about to eat from it. Before you give anybody old food, you want to know whether it is still good. If it is not, you have to tell people what is wrong with it.'] },
  { id: 'spoil', at: [moments('spoil', M.spoil)], after: ['People say {ti bàjẹ́} about things that are broken as well as about food. <a href="../at-home/">In the lesson about the house it is said about a door.</a>', 'If the food is rotten, you can also say {rà}, “to rot”:'], more: [lines(['[[Oúnjẹ náà ti rà.|slr:09697_01757038540]]', 'The food has rotted.']), '<div class="answer"><p>' + prose('You can ask the question about the days for any food. You can also ask where to throw away what is spoiled:') + '</p></div>', lines(['{Ọjọ́ mélòó ni búrẹ́dì lè lò kó tó bàjẹ́?}', 'How many days can bread last before it goes bad?'], ['{Ibo ni mo lè da àwọn ọsàn tó ti bàjẹ́ sí?}', 'Where can I throw the oranges that have gone bad?'])], q: 'The sentences about the yam and the rotten food were recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours. The questions are from InjongoIntent, a collection of sentences written by Yorùbá speakers.' },

  { part: 7, h: 'Read the menu', p: ['On a menu the cook’s verb becomes part of the name. A boiled egg is {ẹyin sísè}, and {sísè} is made from {sè}, “boil”. To make such a word, you take the first sound of the verb, say it with {í}, and put it in front of the verb.'] },
  { id: 'names-of', at: [grows(HISTORY, 'sise', 'sisun', 'dindin')], after: ['The new word stands after the food. A maize cob from the fire is {àgbàdo sísun}, and fried eggs are {ẹyin díndín}. <a href="../describing/#forms">“Tall” and “hard” are made in this way too when they stand next to a noun.</a>'] },
  { id: 'menu', h: 'Now find the dish', before: ['Now you can read a menu. In each name the second word tells you how the dish was cooked, so look for the verb inside it.'], at: ['<div class="look" data-scene="cold" role="group" aria-label="The name of a dish, and six pictures to choose from"></div>', '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another dish</button></div>'], after: ['The food is ready, so somebody should come and eat it. <a href="../eating/">In the lesson about food you can call people to eat with you.</a>', '<a href="../../topics/?t=food">The page with everything about food</a> has the soups, the market, the farm and many more words, and games to practise them. <a href="../../space-kitchen/">In one of the games you help in a kitchen.</a>'], q: 'The names of the dishes are from Wiktionary, the textbook Yorùbá Yé Mi and our own classes.' }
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
const TOC = [['Three dishes, three words.', 'Pounding, pressing and stirring. Also, which tool is called the child of the mortar.', 'Make'], ['The tone changes before the food.', 'Why one word has a mark when it is alone and none when a food follows. Also, a proverb about secrets.', 'Rise'], ['Where does the food lie?', 'Boiling, frying, toasting and roasting, and what to say when something goes wrong.', 'Fire'], ['What with, and what for.', 'Cooking to eat, and cooking to sell.', 'Why'], ['Is it good?', 'Tasting, and what to do when it is too hard or too soft.', 'Taste'], ['Is it still good?', 'What to say when food has gone bad, and how to ask how long it keeps.', 'Keep'], ['Read the menu.', 'How the names of dishes are made, and practice.', 'Menu']];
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
<link rel="stylesheet" href="../looks/wide.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>${prose('To cook is [[dáná|kit:dana_cook]], or {sè}. But if you say what you are cooking, there is often a special word for just that dish:')}</p>
<p class="aloud">${prose('{Mò ń gún iyán.}')}</p>
<p>I am pounding yam.</p>
</section>
<div class="first-wall" id="pound">${moments('pound', M.pound)}</div>
<section class="part" id="idea">
<div class="answer opening"><h2>Say what your hands do</h2>
<p>In English you can “make” almost any food: you make pounded yam, you make soup, you make popcorn. “Make” does not say how. In Yorùbá you usually say what your hands do to the food: you pound it, press it, stir it, or fry it.</p>
<p>So when somebody tells you what they are cooking, you also hear how much work it is. Everybody knows that pounding yam is hard. If your aunt says that she has pounded yam for you, she is telling you that she took trouble for you.</p>
<p>The names of many dishes are made from these verbs too. So at the end of this lesson you can read a menu and know how each dish was cooked.</p></div>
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

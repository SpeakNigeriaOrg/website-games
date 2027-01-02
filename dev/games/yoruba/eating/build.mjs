// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/food-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/eating/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/eating/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, sent, prose, ps, moments, grown, grows, plain, block, known, tells } = kit('food-forms.md');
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
  { key: 'eat', t: 'Something to eat', rows: [HAVE.yam.row], p: ["{mo} is “I” and {fẹ́} is “want”. After {jẹ} comes the name of the food. Now give him the orange."] },
  { key: 'drink', t: 'Water', rows: [HAVE.water.row], p: ['The sentence is built like the one about the yam. Only the verb is different: water is something you {mu}, drink.'] },
  { key: 'orange', t: 'An orange', rows: [HAVE.orange.row], p: ['You drink an orange! You suck the juice out of it, so Yorùbá says {mu}, the same word as for water.'] },
  { key: 'empty', t: 'An empty plate', rows: [HAVE.empty.row], p: ['There is no food to name, so the verb is longer: {jẹun}. It is {jẹ} joined to {ohun}, “thing”: to eat something. <a href="#part-3">Part 3 looks inside this word.</a>'] }
];
const FIND = ['water', 'yam', 'beans', 'orange', 'rice', 'amala', 'iyan'];
// ---- pictures
const food = k('ounje_food', 'food', 'oúnjẹ');
const M = {
  eaten: [{ pic: 'lid', act: 'Lift the lid', undo: 'Touch it to do it again', row: sent('6fa48926', 'Have you eaten? Yes, I have eaten.', ['?', 'you', 'have', 'eaten', 'yes', 'I', 'have', 'eaten']), p: ['{ti} says that it is already done: {mo ti jẹun}. With {fẹ́} in the same place it means that he wants to eat. <a href="../when/#eaten">With each answer Grandma does something different with the plate.</a>'] }],
  suck: [
    { t: 'The orange', pic: 'suck', act: 'Give her the orange', undo: 'Touch it to do it again', row: line('Ọmọdé ń mu ọsàn', 'The child is eating an orange.', 'child', '-ing', 'drinks', k('osan_orange', 'orange', 'ọsàn')), p: ['Orange sellers peel the skin off and cut a hole in the top. You press the orange and drink from it. What is left over is thrown away.'] },
    { t: 'The cup', pic: 'pour', act: 'Pour the water', undo: 'Touch it to do it again', row: sent('710fcc2a', 'He poured water into the cup.', ['he', 'poured', 'water', 'into', 'cup']), p: ['Water is the other thing here that you {mu}. Pour it first.'] }
  ],
  cook: [
    { t: 'The fire', pic: 'fire', act: 'Push the wood under the pot', undo: 'Touch it to do it again', row: sent('d81ce32f', 'My mother is cooking rice for us.', ['mother', 'my', '-ing', 'cooks', 'rice', 'for', 'us']), p: ['{dáná}, “to cook”, has {iná}, “fire”, in it.'] },
    { t: 'The pepper', pic: 'pepper', act: 'Take the pepper away', undo: 'Touch it to do it again', row: sent('62b8ba8b', 'Do not put too much pepper in the food.', ['do not', '', 'put', 'pepper', 'much', 'into', 'food', 'the']), p: ['{Má} at the beginning says that you should not do it.'] },
    { t: 'The lid', pic: 'cover', act: 'Put the lid on', undo: 'Touch it to do it again', row: sent('af7b623a', 'Please cover the pot.', ['please', 'cover', 'pot', 'the', '']), p: ['Look at the first and the last word after “please”: {pa} and {dé} belong together. They are one verb, “to cover”. The thing that is covered goes between its two parts.'] },
    { t: 'Too hot', pic: 'hot', act: 'Hold his hand back', undo: 'Touch it to do it again', row: sent('a4bcd53e', 'The food is hot. Please wait a little for it to cool down.', ['food', 'the', 'is hot', 'please', 'wait', 'a little', 'so that', 'it', '', 'cools']), p: ['Hold on until it has stopped steaming. {gbóná} is “hot”. It has {iná}, “fire”, in it as well.'] }
  ],
  cut: [{ pic: 'cut', act: 'Cut the meat', undo: 'Touch it to do it again', row: sent('37ee880a', 'The child cut the meat and ate it.', ['child', 'the', 'cut', 'meat', 'ate']), p: ['English needs “and” and “it”. Yorùbá does it in the order in which it happened: first {gé}, to cut, then the meat, and then {jẹ}. The meat is only named once, but it is the object of both verbs. <a href="../doing/#part-2">When somebody sends you on an errand, the verbs are in the right order too.</a>'] }],
  share: [{ pic: 'share', act: 'Put half in the other bowl', undo: 'Touch it to do it again', row: sent('ef745362', 'The children shared the food into two bowls.', ['', 'child', 'the', 'shared', 'food', 'into', 'bowl', 'two']), p: ['{Àwọn} at the front tells you that there is more than one child. After {abọ́}, “bowl”, comes {méjì}, “two”. <a href="../counting/#list">When you count aloud, you need another word for two.</a>', 'In many homes children eat from one bowl together, while each of the grown-ups has a plate. In others everybody eats from one.'] }],
  friend: [
    { t: 'A friend comes by', pic: 'friend', act: 'Bring your friend in', undo: 'Touch her to do it again', row: line('Wá jẹun', 'Come and eat.', 'come', 'eat'), p: ['She is as old as you are, so you leave out the {Ẹ} at the beginning. To somebody older, {Wá jẹun} would sound rude.'] },
    { t: 'You come by', pic: 'greet', act: 'Walk in while they are eating', undo: 'Touch him to do it again', row: line('Ẹ kú ìjẹun', 'A greeting to people who are eating.', 'you', 'greetings', 'for the meal'), p: ['Now you are the visitor, so you greet them for the meal. Yorùbá has a greeting like this for almost everything that people do. <a href="../greetings/">You can read about them on the page about greetings.</a>'] }
  ],
  wash: [{ pic: 'wash', act: 'Put her hands in the water', undo: 'Touch them to do it again', row: line('ọmọ tó mọwọ́-ọ́ wẹ̀ á bágbà jẹ', 'A child who can wash their hands eats with the elders.', 'child', 'who', 'knows hands', 'wash', 'will', 'with elders', 'eat'), p: ['Stew and pounded yam are usually eaten with the fingers, so clean hands matter. But the proverb is about more than hands. Children who have learned how to behave are welcome among the elders.', 'Two of its words are joined from two others: {mọwọ́} is {mọ̀}, “know”, with {ọwọ́}, “hand”, and {bágbà} is {bá}, “with”, and {àgbà}, “elder”. <a href="../joining/#short">You can often predict how a joined word will sound.</a>'] }],
  invite: [{ pic: 'invite', act: 'Bring the visitors in', undo: 'Touch them to do it again', row: line('Ẹ wá jẹun', 'Come and eat.', 'you', 'come', 'eat'), then: line('Ẹ ṣé a ti yó', 'Thank you, we are full.', 'you', 'did it', 'we', 'have', 'are full'), p: ['They thank you because you invited them, but they say that they are full. {Ẹ} is for several people, and also for <a href="../greetings/#part-1">one person who is older than you</a>.'] }],
  whistle: [{ pic: 'whistle', act: 'Whistle it to her', undo: 'Touch it to do it again', row: line('Ebi ń pa mí ò ṣéé fìfé wí', 'You cannot whistle “I am hungry”.', k('ebi_hunger', 'hunger', 'ebi'), '-ing', 'kills', 'me', 'not', 'can be', 'with a whistle', 'said'), p: ['She hears the tune, but she cannot tell from it that he is hungry. People say this proverb to somebody who needs help and only hints at it.'] }],
  lick: [{ pic: 'lick', act: 'Let her taste the stew', undo: 'Touch it to do it again', row: row('forefinger', s('ìka', 'finger'), s('ìfábẹ̀lá', 'for scooping and licking stew')), p: ['This finger is named after what people do with it in the kitchen: they scoop up a little stew and lick it off.'] }],
  cake: [{ pic: 'cake', act: 'Give her a piece', undo: 'Touch it to do it again', row: sent('c798d25d', 'This cake is very delicious.', ['bean cake', 'foreign', 'this', 'is sweet', 'very']), p: ['{Àkàrà} is a small fried cake made of beans. When the other kind of cake arrived it was called {àkàrà òyìnbó}, foreign àkàrà. <a href="../describing/">There is no word for “is”</a>, because {dùn} already means to be sweet, or to taste good.'] }]
};
// ---- words that are made of older ones
const HISTORY = {
  jeun: grown(k('jeun_eat', 'eat', 'jẹun'), [jẹ, s('ohun', 'thing')], [0, 1, 4, 5], 'The first two letters of {ohun} drop out, and only “un” is left of it.'),
  ounje: grown(food, [s('ohun', 'thing'), s('jíjẹ', 'to be eaten')], [0, 2, 3, 6, 7], 'The “h” drops out of {ohun}. {jíjẹ} loses its first two letters, but the high tone stays and moves to the “u”.', { 1: 5 }),
  mumi: grown(s('mumi', 'drink water'), [mu, s('omi', 'water')], [0, 1, 3, 4], 'The “o” of {omi} drops out.'),
  dana: grown(k('dana_cook', 'cook', 'dáná'), [s('dá', 'make'), k('ina_fire', 'fire', 'iná')], [0, 1, 3, 4], 'The “i” of {iná} drops out. Both high tones stay.'),
  jiya: grown(s('jìyà', 'suffer'), [jẹ, s('ìyà', 'suffering')], [0, 2, 3, 4], 'Only the “j” of {jẹ} is left.'),
  jaye: grown(s('jayé', 'enjoy life'), [jẹ, s('ayé', 'life')], [0, 2, 3, 4], 'To enjoy life is to eat it.'),
  majata: grown(s('májata', 'a sore mouth'), [s('má', 'do not'), jẹ, k('ata_pepper', 'pepper', 'ata')], [0, 1, 2, 4, 5, 6], 'The “ẹ” of {jẹ} drops out, because {ata} begins with a vowel.'),
  ifabela: grown(s('ìfábẹ̀lá', 'for scooping and licking stew'), [s('ì', ''), s('fá', 'scoop'), s('ọbẹ̀', 'stew'), s('lá', 'lick')], [0, 1, 2, 4, 5, 6, 7], 'The “ọ” of {ọbẹ̀} drops out. The {ì} in front turns everything that you do with this finger into a name.'),
  jere: grown(s('jèrè', 'earn'), [jẹ, s('èrè', 'reward')], [0, 2, 3, 4], 'When you earn something, you eat the reward.')
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'Do you say yes?', p: ['Perhaps the two visitors really were full. But perhaps they were hungry and did not say so.'] },
  { id: 'answer', before: ['If you do not know the family well, it is polite to say no at first. People think that a child who does this has been well brought up. Many say that they have just eaten, although everybody knows that it is often not true. Somebody who is close to you may simply sit down and eat.', 'What you say when you call somebody depends on who it is:'], at: [moments('friend', M.friend)], q: 'The invitations, the answers and the customs are from a study by Reuben Ikọtun, 2011. The greeting is from the textbook Yorùbá Yé Mi.' },
  { id: 'whistle', h: 'If you really are hungry', before: ['There is also a proverb for somebody who is too polite. This boy needs food, but he only whistles.'], at: [moments('whistle', M.whistle)], after: ['So say it in words: [[Ebi ń pa mí.|ex:b52f48dd]] “I am hungry.” Word for word it says that hunger is killing me. <a href="../feelings/#visit">You say that you are thirsty, cold or afraid in the same way. The page about feelings shows how.</a>'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },

  { part: 2, h: 'What would you like?', p: ['Now your guest has sat down, and you want to know what to bring. Listen for the verb: {jẹ} is “eat” and {mu} is “drink”. Which one would you use for an orange?'] },
  { id: 'have', at: ['<div class="look" data-scene="table" role="group" aria-label="A boy at a table, and eight things to put in front of him"></div>', tells('have-tells', HAVE_P)] },
  { id: 'suck', h: 'Eat it or drink it?', before: ['It depends on what your mouth does. If you bite and chew it, it is {jẹ}. If you suck it, or swallow it like water, it is {mu}.'], at: [moments('suck', M.suck)], after: ['A baby at the breast does {mu}, and so does somebody who smokes.'], q: 'The orange is from Wiktionary. The rule about biting and sucking is our own way of putting it.' },

  { part: 3, h: 'When you don’t say which food', p: ['You called the visitors with {jẹun}, but for yam the boy said {jẹ}. Both mean “eat”. {jẹ} always needs something to eat after it. If you don’t want to say what it is, you say “eat a thing”, and that is {jẹun}.'] },
  { id: 'thing', at: [grows(HISTORY, 'jeun', 'ounje', 'mumi')], after: ['If you name the food, it takes the place of the “thing”: {Mo fẹ́ jẹun} is “I want to eat”, and {Mo fẹ́ jẹ iṣu} is “I want to eat yam”. The word for food, {oúnjẹ}, is made of the same two pieces the other way round.', '<a href="../after-the-verb/">Reading, singing and fishing work like this too. They have a page of their own.</a>'], q: 'From an article by Olufunmilayọ Ogunkẹyẹ, 2004, and from Wiktionary. Linguists call a verb like this an inherent complement verb.' },
  { id: 'eaten', h: 'Have you eaten?', before: ['You can also ask whether somebody has eaten at all. Here there is no food to name either, so you need {jẹun}.'], at: [moments('eaten', M.eaten)] },

  { part: 4, h: 'Cooking it', p: ['Before you can call anybody to eat, somebody has to cook. You may hear these four things in a kitchen while the rice is on the fire.'] },
  { id: 'cook', at: [moments('cook', M.cook)] },
  { id: 'patience', before: ['The boy is not the only one who finds the waiting hard. There is a proverb about cooking that people use for any work that takes long:'], verse: ['Kò sí ohun tí sùúrù-ú sè tí kò jinná', 'There is nothing that patience cooks that is not well cooked.'], after: ['{sùúrù} is “patience”, and here it is the cook. {sè} is “to cook”. At the end comes the word that the boy is waiting for: food that is {jinná} is cooked right through. {kò} is “not”, and it is there twice: nothing stays uncooked.'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },
  { id: 'dana', h: 'The fire in the word', before: ['Before you could cook, you had to light a fire. That is why the word for cooking has a fire in it.'], at: [grows(HISTORY, 'dana')], after: ['Many dishes have a word of their own for how they are made. <a href="../cooking/">You can pound, press, stir and fry on the page about cooking.</a>'] },
  { id: 'cut', h: 'Cut it and eat it', at: [moments('cut', M.cut)], after: ['It works with other verbs as well. {Adé ń ra ẹran jẹ}: Adé is buying meat and eating it.'], q: 'Adé and his meat are from a grammar by Oluseye Adesola.' },

  { part: 5, h: 'Eating together', p: ['The food is ready and the guests have said yes. Now wash your hands.'] },
  { id: 'wash', at: [moments('wash', M.wash)], q: 'The proverb is from the collection of Oyekan Owomoyela. He translates “a person”, but the word is {ọmọ}, “child”.' },
  { id: 'share', h: 'One bowl or two?', at: [moments('share', M.share)], q: 'Who eats from one bowl is described by Reuben Ikọtun.' },
  { id: 'lick', h: 'The finger for the stew', before: ['One of your fingers even has its name from the stew.'], at: [moments('lick', M.lick), grows(HISTORY, 'ifabela')], after: ['<a href="../body/">The other names for parts of you are on the page about the body.</a>'], q: 'The name and its history are from Wiktionary.' },
  { id: 'cake', h: 'If you like it', at: [moments('cake', M.cake)] },
  { id: 'alone', h: 'Eating alone', before: ['And if nobody is there to call? One proverb wonders about a man without a wife or children who is whistling happily:'], verse: ['Orí-i kí ní ńyá àpọ́n tó ńsúfèé? Nítorí pé yó gùn-ún-yán fúnra ẹ̀ yó nìkan jẹ́?', 'Why is the bachelor so happy that he whistles? Because he will pound yam for himself and eat it alone?'], after: ['{nìkan} is “alone”, so {nìkan jẹ́} at the end is to eat alone. You can also find {iyán}, pounded yam, inside {gùn-ún-yán}, “to pound yam”. That is hard work, and he does it only for himself.', 'People say the proverb about somebody who has no one to share life and meals with.'], q: 'This proverb too is from Oyekan Owomoyela’s collection.' },

  { part: 6, h: 'What else can you eat?', p: ['{jẹ} is used for more than food. “To enjoy life” is “to eat life”, and “to suffer” is “to eat suffering”. In these words only the first letter of {jẹ} is left. <a href="../after-the-verb/#part-6">The word for “to reign” has {jẹ} in it as well.</a>'] },
  { id: 'else', at: [grows(HISTORY, 'jaye', 'jiya', 'jere')], after: ['The next word is the name for a sore mouth. It means “do not eat pepper”.'], more: [grows(HISTORY, 'majata')], q: 'This is how Wiktionary explains them.' },

  { part: 7, h: 'Now you are the host', p: ['Your guest tells you what he wants. Read the boards to find out what it is, then give it to him.'] },
  { id: 'serve', at: [look('table', 'data-mode="find" role="group" aria-label="A boy at a table, and seven things to give him"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'], after: ['<a href="../../rush/">In Lunch Rush you do this against the clock.</a> <a href="../../topics/?t=food">The page with everything about food</a> has more words, sentences and games.'] }
];
const HEAR = (id, yo, en) => { k(id, en, yo); return `<li>${prose(`[[${yo}|kit:${id}]]`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => HEAR(...x)).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Words for food and drink</h2><p>People often type them without the marks: ounje, jeun, mu.</p></div>
<div class="names">
${list('On the plate', [['iyan_pounded_yam', 'iyán', 'pounded yam'], ['amala_amala', 'àmàlà', 'a soft mound of yam, cassava or plantain flour'], ['iresi_rice', 'ìrẹsì', 'rice'], ['ewa_beans', 'èwà', 'beans'], ['isu_yam', 'iṣu', 'yam'], ['ogede_agbagba_plantain', 'ọ̀gẹ̀dẹ̀ àgbagbà', 'plantain'], ['buredi_bread', 'búrẹ́dì', 'bread'], ['osan_orange', 'ọsàn', 'orange'], ['alubosa_onion', 'àlùbọ́sà', 'onion'], ['wara_milk', 'wàrà', 'milk, cheese']])}
${list('In the kitchen', [['ile_idana_kitchen', 'ilé ìdáná', 'kitchen'], ['ikoko_pot', 'ìkòkò', 'pot'], ['awo_plate', 'àwo', 'plate'], ['abo_plate', 'abọ́', 'bowl'], ['sibi_spoon', 'ṣíbí', 'spoon'], ['obe_knife', 'ọ̀bẹ', 'knife'], ['ina_fire', 'iná', 'fire']])}
${list('What you do', [['jeun_eat', 'jẹun', 'to eat'], ['mu_to_drink', 'mu', 'to drink'], ['mu_omi_drink_water', 'mu omi', 'to drink water'], ['dana_cook', 'dáná', 'to cook'], ['ra_buy', 'rà', 'to buy']])}
</div>
</section>`;
const TOC = [['Do you say yes?', 'How to call a friend, and what to say if you really are hungry.', 'Invite'], ['What would you like?', 'Eight things on a table, and whether you eat or drink an orange.', 'Want'], ['When you don’t say which food.', 'Why there are two words for “eat”.', 'Eat'], ['Cooking it.', 'Fire, pepper, a lid and some patience.', 'Cook'], ['Eating together.', 'Clean hands, two bowls and a finger in the stew.', 'Share'], ['What else can you eat?', 'Life, for example.', 'More'], ['Now you are the host.', 'Seven orders, without any English.', 'Serve']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'eating/', title = 'Food in Yorùbá';
const desc = 'Food in Yorùbá is oúnjẹ, to eat is jẹun and to drink is mu. How to call somebody to your food, what they answer, and the names of foods to hear.'.normalize('NFC');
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
<p>${prose('Food is [[oúnjẹ|kit:ounje_food]], and to eat is [[jẹun|kit:jeun_eat]]. If somebody comes by while you are eating, you call them to your food:')}</p>
<p class="aloud">${prose('{Ẹ wá jẹun.}')}</p>
<p>Come and eat.</p>
</section>
<div class="first-wall" id="invite">${moments('invite', M.invite)}</div>
<section class="part" id="idea">
<div class="answer opening"><h2>Food is for whoever is there</h2>
<p>If somebody comes to a Yorùbá home at mealtime, they are called to the food, because it would be rude not to ask them. The visitors do not have to eat. What matters is that they have been asked.</p>
<p>${prose('[[Ìgbàlejò jẹ́ ohun pàtàkì nínú àṣà Yorùbá.|ex:058f2c13]] “Hospitality is an important part of Yorùbá culture.”')}</p>
<p>You will be able to call somebody to your food, understand what they would like and give it to them.</p></div>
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
<footer><a href="../joining/">How Yorùbá words grow together</a> <a href="../cooking/">Cooking in Yorùbá</a> <a href="../in-colour/">Colours in Yorùbá</a> <a href="../creatures/">Animals in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../../rush/">Lunch Rush, a game</a> <a href="../../">All the games</a></footer>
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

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
  { key: 'eat', t: 'Something to eat', rows: [HAVE.yam.row], p: ["{mo} is “I” and {fẹ́} is “want”. Then comes the verb, {jẹ}, and after it the name of the food. Now give him the orange and see whether the verb stays the same."] },
  { key: 'drink', t: 'Water', rows: [HAVE.water.row], p: ['The sentence is built like the one about the yam, but water is something you drink, so the verb is {mu}.'] },
  { key: 'orange', t: 'An orange', rows: [HAVE.orange.row], p: ['The verb is {mu}, as for water, so you drink an orange. That is because you suck the juice out of it.'] },
  { key: 'empty', t: 'An empty plate', rows: [HAVE.empty.row], p: ['There is no food to name, so the verb is longer. {jẹun} is {jẹ} joined to {ohun}, “thing”, so he wants to eat something. <a href="#part-3">You can see how the two words are joined in part 3.</a>'] }
];
const FIND = ['water', 'yam', 'beans', 'orange', 'rice', 'amala', 'iyan'];
// ---- pictures
const food = k('ounje_food', 'food', 'oúnjẹ');
const M = {
  eaten: [{ pic: 'lid', act: 'Lift the lid', undo: 'Touch it to do it again', row: sent('6fa48926', 'Have you eaten? Yes, I have eaten.', ['?', 'you', 'have', 'eaten', 'yes', 'I', 'have', 'eaten']), p: ['{ti} says that it is already done: {mo ti jẹun}, “I have eaten”. '] }],
  suck: [
    { t: 'The orange', pic: 'suck', act: 'Give her the orange', undo: 'Touch it to do it again', row: line('Ọmọdé ń mu ọsàn', 'The child is eating an orange.', 'child', '-ing', 'drinks', k('osan_orange', 'orange', 'ọsàn')), p: ['The top is cut off, and you press the orange and drink from it.'] },
    { t: 'The cup', pic: 'pour', act: 'Pour the water', undo: 'Touch it to do it again', row: sent('710fcc2a', 'He poured water into the cup.', ['he', 'poured', 'water', 'into', 'cup']), p: ['You {mu} water too, but first somebody has to pour it.'] }
  ],
  cook: [
    { t: 'The fire', pic: 'fire', act: 'Push the wood under the pot', undo: 'Touch it to do it again', row: sent('d81ce32f', 'My mother is cooking rice for us.', ['mother', 'my', '-ing', 'cooks', 'rice', 'for', 'us']), p: ['The cooking begins with the fire.'] },
    { t: 'The pepper', pic: 'pepper', act: 'Take the pepper away', undo: 'Touch it to do it again', row: sent('62b8ba8b', 'Do not put too much pepper in the food.', ['do not', '', 'put', 'pepper', 'much', 'into', 'food', 'the']), p: ['{Má} at the beginning says that you should not do it.'] },
    { t: 'The lid', pic: 'cover', act: 'Put the lid on', undo: 'Touch it to do it again', row: sent('af7b623a', 'Please cover the pot.', ['please', 'cover', 'pot', 'the', '']), p: ['“To cover” has two parts, {pa} and {dé}. The pot goes between them.'] },
    { t: 'Too hot', pic: 'hot', act: 'Hold his hand back', undo: 'Touch it to do it again', row: sent('a4bcd53e', 'The food is hot. Please wait a little for it to cool down.', ['food', 'the', 'is hot', 'please', 'wait', 'a little', 'so that', 'it', '', 'cools']), p: ['The rice is ready, but he has to wait.'] }
  ],
  cut: [{ pic: 'cut', act: 'Cut the meat', undo: 'Touch it to do it again', row: sent('37ee880a', 'The child cut the meat and ate it.', ['child', 'the', 'cut', 'meat', 'ate']), p: ['First comes {gé}, “to cut”, then the meat, and then {jẹ}, “to eat”.'] }],
  share: [{ pic: 'share', act: 'Put half in the other bowl', undo: 'Touch it to do it again', row: sent('ef745362', 'The children shared the food into two bowls.', ['', 'child', 'the', 'shared', 'food', 'into', 'bowl', 'two']), p: ['{Àwọn} says that there is more than one child. {méjì} is “two”.'] }],
  friend: [
    { t: 'A friend comes by', pic: 'friend', act: 'Bring your friend in', undo: 'Touch her to do it again', row: line('Wá jẹun', 'Come and eat.', 'come', 'eat'), p: ['She is one person and as old as you are, so you leave out the {Ẹ}.'] },
    { t: 'You come by', pic: 'greet', act: 'Walk in while they are eating', undo: 'Touch him to do it again', row: line('Ẹ kú ìjẹun', 'A greeting to people who are eating.', 'you', 'greetings', 'for the meal'), p: ['Now you are the visitor, and you greet them for the meal.'] }
  ],
  wash: [{ pic: 'wash', act: 'Put her hands in the water', undo: 'Touch them to do it again', row: line('ọmọ tó mọwọ́-ọ́ wẹ̀ á bágbà jẹ', 'A child who can wash their hands eats with the elders.', 'child', 'who', 'knows hands', 'wash', 'will', 'with elders', 'eat'), p: ['Washing your hands stands for good manners.'] }],
  invite: [{ pic: 'invite', act: 'Bring the visitors in', undo: 'Touch them to do it again', row: line('Ẹ wá jẹun', 'Come and eat.', 'you', 'come', 'eat'), then: line('Ẹ ṣé a ti yó', 'Thank you, we are full.', 'you', 'did it', 'we', 'have', 'are full'), p: ['You say {Ẹ} because there are two of them, and also to <a href="../greetings/#part-1">one person who is older than you</a>.'] }],
  whistle: [{ pic: 'whistle', act: 'Whistle it to her', undo: 'Touch it to do it again', row: line('Ebi ń pa mí ò ṣéé fìfé wí', 'You cannot whistle “I am hungry”.', k('ebi_hunger', 'hunger', 'ebi'), '-ing', 'kills', 'me', 'not', 'can be', 'with a whistle', 'said'), p: ['She hears the tune, but not that he is hungry.'] }],
  lick: [{ pic: 'lick', act: 'Let her taste the stew', undo: 'Touch it to do it again', row: row('forefinger', s('ìka', 'finger'), s('ìfábẹ̀lá', 'for scooping and licking stew')), p: ['With this finger people scoop up a little stew and lick it off. {ìka} is “finger”, and the long word after it says exactly that.'] }],
  cake: [{ pic: 'cake', act: 'Give her a piece', undo: 'Touch it to do it again', row: sent('c798d25d', 'This cake is very delicious.', ['bean cake', 'foreign', 'this', 'is sweet', 'very']), p: ['{dùn} is “to be sweet” or “to taste good”.'] }]
};
// ---- words that are made of older ones
const HISTORY = {
  jeun: grown(k('jeun_eat', 'eat', 'jẹun'), [jẹ, s('ohun', 'thing')], [0, 1, 4, 5], '{ohun} is “thing”. Its first two letters drop out, so only “un” is left of it.'),
  ounje: grown(food, [s('ohun', 'thing'), s('jíjẹ', 'to be eaten')], [0, 2, 3, 6, 7], 'Food is a thing that is eaten, so it is made of the same two pieces the other way round. The “h” drops out of {ohun}. {jíjẹ} loses its first two letters, but the high tone stays and moves to the “u”.', { 1: 5 }),
  mumi: grown(s('mumi', 'drink water'), [mu, s('omi', 'water')], [0, 1, 3, 4], '{mu} can be joined to what you drink in the same way. Here that is {omi}, “water”, and its “o” drops out.'),
  dana: grown(k('dana_cook', 'cook', 'dáná'), [s('dá', 'make'), k('ina_fire', 'fire', 'iná')], [0, 1, 3, 4], '{dá} is “to make”, so to cook is to make a fire. The “i” of {iná} drops out, and both high tones stay.'),
  jiya: grown(s('jìyà', 'suffer'), [jẹ, s('ìyà', 'suffering')], [0, 2, 3, 4], '{ìyà} is “suffering”. If you suffer, you have to eat it.'),
  jaye: grown(s('jayé', 'enjoy life'), [jẹ, s('ayé', 'life')], [0, 2, 3, 4], '{ayé} is “life”, so to enjoy life is to eat it. Only the “j” of {jẹ} is left.'),
  majata: grown(s('májata', 'a sore mouth'), [s('má', 'do not'), jẹ, k('ata_pepper', 'pepper', 'ata')], [0, 1, 2, 4, 5, 6], 'The “ẹ” of {jẹ} drops out, because {ata} begins with a vowel.'),
  ifabela: grown(s('ìfábẹ̀lá', 'for scooping and licking stew'), [s('ì', ''), s('fá', 'scoop'), s('ọbẹ̀', 'stew'), s('lá', 'lick')], [0, 1, 2, 4, 5, 6, 7], '{fá} is “to scoop”, {ọbẹ̀} is “stew” and {lá} is “to lick”. The {ì} in front turns all of this into a name. The “ọ” of {ọbẹ̀} drops out.'),
  jere: grown(s('jèrè', 'earn'), [jẹ, s('èrè', 'reward')], [0, 2, 3, 4], '{èrè} is a reward. When you earn something, you eat the reward for your work.')
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'Do you say yes?', p: ['The two visitors said that they were full. Perhaps that was true, but perhaps they were hungry and did not say so, because good manners can ask for a “no”.'] },
  { id: 'answer', before: ['If you do not know the family well, it is polite to say no at first. People think that a child who does this has been well brought up. Many say that they have just eaten, and everybody knows that it is often not true. Somebody who is close to you does not have to do this, and may simply sit down and eat.', 'So it matters how close you are, and the invitation shows it too:'], at: [moments('friend', M.friend)], after: ['To somebody older, {Wá jẹun} without the {Ẹ} would sound rude.', 'When you are the visitor, you do not ask for food. You greet the people for their meal, and then they will call you to it. Yorùbá has a greeting like this for almost everything that people do. <a href="../greetings/">You can learn more of them in the lesson about greetings.</a>'], q: 'The invitations, the answers and the customs are from a study by Reuben Ikọtun, 2011. The greeting is from the textbook Yorùbá Yé Mi.' },
  { id: 'whistle', h: 'If you really are hungry', before: ['You can also be too polite. If you need food and nobody notices, good manners do not help you. This boy is hungry, but he only whistles, and there is a proverb for him.'], at: [moments('whistle', M.whistle)], after: ['People say this proverb to somebody who needs help and only hints at it.', 'So when it is serious, say it in words: [[Ebi ń pa mí.|ex:b52f48dd]] “I am hungry.” Word for word it says that hunger is killing me. <a href="../feelings/#visit">In the lesson about feelings you can learn to say in the same way that you are thirsty, cold or afraid.</a>'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },

  { part: 2, h: 'What would you like?', p: ['Now your guest has sat down, and you want to know what to bring. He will use one of two verbs, {jẹ}, “eat”, or {mu}, “drink”, so the verb already tells you something about what he wants. It is not always the verb that you would expect from English: which of the two would you use for an orange? Give him things from the table to find out.'] },
  { id: 'have', at: ['<div class="look" data-scene="table" role="group" aria-label="A boy at a table, and eight things to put in front of him"></div>', tells('have-tells', HAVE_P)] },
  { id: 'suck', h: 'Eat it or drink it?', before: ['So you choose the verb by what your mouth does, and not by what the thing is. If you bite and chew it, it is {jẹ}. If you suck it, or swallow it like water, it is {mu}.'], at: [moments('suck', M.suck)], after: ['Orange sellers peel the skin off before they cut the hole in the top, and when the orange is empty you throw the rest away. So “drink” describes very well what you do with it.', 'The same rule explains two other uses of {mu}. A baby at the breast sucks, so it does {mu}, and so does somebody who smokes.'], q: 'The orange is from Wiktionary. The rule about biting and sucking is our own way of putting it.' },

  { part: 3, h: 'When you don’t say which food', p: ['You have now met two words for “eat”. You called the visitors with {jẹun}, but for yam the boy said {jẹ}. The reason is that {jẹ} always needs something to eat after it. If you do not want to say what it is, you say “eat a thing”, and “eat a thing” is {jẹun}.'] },
  { id: 'thing', at: [grows(HISTORY, 'jeun', 'ounje', 'mumi')], after: ['So the “thing” in {jẹun} holds the place of the food. As soon as you name the food, it takes that place: {Mo fẹ́ jẹun} is “I want to eat”, but {Mo fẹ́ jẹ iṣu} is “I want to eat yam”.', 'Many other verbs also need something after them, for example those for reading, singing and fishing. <a href="../after-the-verb/">There is a whole lesson about what comes after the verb.</a>'], q: 'From an article by Olufunmilayọ Ogunkẹyẹ, 2004, and from Wiktionary. Linguists call a verb like this an inherent complement verb.' },
  { id: 'eaten', h: 'Have you eaten?', before: ['When you ask whether somebody has eaten at all, you do not name a food either. So here too you need {jẹun}.'], at: [moments('eaten', M.eaten)], after: ['With {fẹ́} in the place of {ti} he would say that he wants to eat, {mo fẹ́ jẹun}. So one small word decides whether he gets a plate. <a href="../when/#eaten">You can try out more answers in the lesson on how Yorùbá says when.</a>'] },

  { part: 4, h: 'Cooking it', p: ['Before you can call anybody to eat, somebody has to cook. While the rice is on the fire, you may hear these four sentences in the kitchen, one for each thing that has to be done or not done.'] },
  { id: 'cook', at: [moments('cook', M.cook)] },
  { id: 'patience', before: ['The boy is not the only one who finds the waiting hard. So there is a proverb about patience in the kitchen, and people use it for any other work that takes long:'], verse: ['Kò sí ohun tí sùúrù-ú sè tí kò jinná', 'There is nothing that patience cooks that is not well cooked.'], after: ['Patience, {sùúrù}, is the cook in this proverb, and {sè} is “to cook”. The last word is the one that the boy is waiting for: food that is {jinná} is cooked right through.', '{kò}, “not”, is there twice: there is nothing that is not cooked. So patience gets everything done.'], q: 'The proverb is from the collection of Oyekan Owomoyela.' },
  { id: 'dana', h: 'The fire in the word', before: ['The cooking began with the fire, and “fire”, {iná}, is also in the word for cooking. It is there because you had to make a fire before you could cook. You can hear it in {gbóná}, “hot”, too.'], at: [grows(HISTORY, 'dana')], after: ['{dáná} does not say how the food is made. For that there are many other verbs, and <a href="../cooking/">in the lesson about cooking you can pound, press, stir and fry</a>.'] },
  { id: 'cut', h: 'Cut it and eat it', before: ['At the table the meat is cut before it is eaten. This sentence shows how Yorùbá tells two actions that follow each other.'], at: [moments('cut', M.cut)], after: ['The words stand in the order in which it happened. The meat is named only once, although it is cut and also eaten. English needs “and” and “it” here, but Yorùbá needs neither. <a href="../doing/#part-2">You can use the same order when you send somebody on an errand.</a>', 'You can put other verbs in the place of {gé}. {Adé ń ra ẹran jẹ} says that Adé is buying meat and eating it.'], q: 'Adé and his meat are from a grammar by Oluseye Adesola.' },

  { part: 5, h: 'Eating together', p: ['The food is ready, and the guests have said yes. Before they begin, everybody washes their hands, and a proverb says what clean hands are worth.'] },
  { id: 'wash', at: [moments('wash', M.wash)], after: ['Stew and pounded yam are usually eaten with the fingers, so a child with dirty hands cannot share the elders’ food. The proverb means more than that: children who have learned how to behave are welcome among the elders.', 'Two of the words in it are hard to recognise, because each is joined from two others. {mọwọ́} is {mọ̀}, “know”, with {ọwọ́}, “hand”, and {bágbà} is {bá}, “with”, and {àgbà}, “elder”. <a href="../joining/#short">You can often predict how a joined word will sound.</a>'], q: 'The proverb is from the collection of Oyekan Owomoyela. He translates “a person”, but the word is {ọmọ}, “child”.' },
  { id: 'share', h: 'One bowl or two?', before: ['In many homes children eat from one bowl together, while each of the grown-ups has a plate. In others everybody eats from one bowl. Here the children have two.'], at: [moments('share', M.share)], after: ['“Two” comes after the bowl, {abọ́ méjì}. <a href="../counting/#list">When you count aloud, you need another word for two.</a>'], q: 'Who eats from one bowl is described by Reuben Ikọtun.' },
  { id: 'lick', h: 'The finger for the stew', before: ['People eat with their fingers, and they also try the stew with a finger while it is cooking. One of your fingers even has its name from this.'], at: [moments('lick', M.lick), grows(HISTORY, 'ifabela')], after: ['Other parts of you have names that tell you something too. <a href="../body/">You can find them in the lesson about the body.</a>'], q: 'The name and its history are from Wiktionary.' },
  { id: 'cake', h: 'If you like it', before: ['When you like the food, tell the person who made it.'], at: [moments('cake', M.cake)], after: ['{dùn} already has “is” in it, so <a href="../describing/">you do not need a separate word for that</a>.', 'Yorùbá people made {àkàrà}, small fried cakes of beans, long before they knew this kind of cake. When it arrived, they named it after the cake that they knew: {àkàrà òyìnbó}, foreign àkàrà.'] },
  { id: 'alone', h: 'Eating alone', before: ['All of this needs somebody to share the food with. One proverb is about a man who has no wife and no children. He is whistling happily, and somebody asks why:'], verse: ['Orí-i kí ní ń yá àpọ́n tó ń súfèé? Nítorí pé yó gùn-ún-yán fúnra ẹ̀ yó nìkan jẹ́?', 'Why is the bachelor so happy that he whistles? Because he will pound yam for himself and eat it alone?'], after: ['The question is asked by people who cannot see what there is to be happy about. {gùn-ún-yán} is “to pound yam”, and you can find {iyán}, pounded yam, in it. Pounding is hard work. After it the man will have nobody to eat with, because {nìkan jẹ́} is to eat alone.', 'So people say this proverb about somebody who has no one to share life and meals with.'], q: 'This proverb too is from Oyekan Owomoyela’s collection.' },

  { part: 6, h: 'What else can you eat?', p: ['{jẹ} is used for more than food, because you can also “eat” what happens to you. “To enjoy life” is “to eat life”, and “to suffer” is “to eat suffering”.', 'These words are hard to recognise at first, because only the first letter of {jẹ} is left in them. <a href="../after-the-verb/#part-6">The word for “to reign” has {jẹ} in it as well.</a>'] },
  { id: 'else', at: [grows(HISTORY, 'jaye', 'jiya', 'jere')], after: ['There is also a word with {jẹ} that really is about food. It is the name for a sore mouth, and it tells you what not to do when you have one: “do not eat pepper”.'], more: [grows(HISTORY, 'majata')], q: 'This is how Wiktionary explains them.' },

  { part: 7, h: 'Now you are the host', p: ['You can now be the host without any English. Your guest tells you what he wants. Read the boards, find the verb and the food, and give it to him.'] },
  { id: 'serve', at: [look('table', 'data-mode="find" role="group" aria-label="A boy at a table, and seven things to give him"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'], after: ['If you want to do this faster, <a href="../../rush/">you can serve people against the clock in the game Lunch Rush</a>. <a href="../../topics/?t=food">The page with everything about food</a> has more words, sentences and games.'] }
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
const TOC = [['Do you say yes?', 'How to call a friend, and what to say if you really are hungry.', 'Invite'], ['What would you like?', 'Eight things on a table, and whether you eat or drink an orange.', 'Want'], ['When you don’t say which food.', 'Why there are two words for “eat”.', 'Eat'], ['Cooking it.', 'What you hear in the kitchen, and a proverb about patience.', 'Cook'], ['Eating together.', 'Washing hands, sharing bowls and praising the food.', 'Share'], ['What else can you eat?', 'How to enjoy life, suffer and earn.', 'More'], ['Now you are the host.', 'Give your guest what he asks for.', 'Serve']];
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
<link rel="stylesheet" href="../looks/wide.css">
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
<p>If somebody comes to a Yorùbá home at mealtime, they are called to the food, because it would be rude not to ask them. The visitors may say no, as these two did. What matters is that they have been asked.</p>
<p>${prose('This is part of something larger: [[Ìgbàlejò jẹ́ ohun pàtàkì nínú àṣà Yorùbá.|ex:058f2c13]] “Hospitality is an important part of Yorùbá culture.”')}</p>
<p>So in this lesson you learn what a host needs to say. You call somebody to your food, ask what they would like, and give it to them.</p></div>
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

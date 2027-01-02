// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/thanks-forms.md, which says where each
// form was copied from. All the prose of the page is in this file. The page is a new telling of ../thank-you-2/, which stays as it is; the first wall is the one of ../thank-you/.
//   node dev/games/yoruba/thank-you-3/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/thank-you-3/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, K, X, cut, k, s, line, row, sent, prose, moments, joined, grown, grows, plain, block, known, has } = kit('thanks-forms.md');
const first = JSON.parse(fs.readFileSync(new URL('../thank-you/words.json', import.meta.url), 'utf8')); // the first wall reads its own words and pieces
// ---- two greetings that we have built ourselves. If a speaker turns one down, make it false here: that person is then thanked with Ẹ ṣé àná everywhere on the page, and the note goes
const BUILT = { ise: true, idide: true };
// ---- words that come again and again. A word has a sound of its own only where that word itself is recorded
const ESE = cut('ab91a955', 1, 2), E = k('e_you', 'you', 'Ẹ'), KU = k('ku_greetings', 'greet', 'kú'), ANA = k('ana_yesterday', 'yesterday', 'àná'), inawo = s('ìnáwó', 'spending'), idide = s('ìdìde', 'getting up'), ise = { ...s('iṣẹ́', 'work'), say: cut('22a3e344', 2) }, ojosi = s('ọjọ́sí', 'other day');
SAY[ESE].yo = 'ẹ ṣé'.normalize('NFC'); const ese = { en: 'Thank you.', words: [s('Ẹ', 'you'), s('ṣé', 'did it')], say: ESE };
const eku = (en, ...w) => row(en, E, KU, ...w), eseana = row('Thank you for yesterday.', { ...s('Ẹ', 'you'), say: ESE }, { ...s('ṣé', 'did it'), say: ESE }, ANA), oseana = row('Thank you for yesterday.', { ...s('O', 'you'), say: K('o_se_thank_you') }, { ...s('ṣé', 'did it'), say: K('o_se_thank_you') }, ANA);
const iseana = BUILT.ise ? eku('Thank you for yesterday’s work.', ise, ANA) : eseana, ididena = BUILT.idide ? eku('Thank you for getting up and coming yesterday.', idide, ANA) : eseana, inawoana = eku('Thank you for all you spent yesterday.', inawo, ANA);
const say = (r) => r.words.map((w) => w.yo).join(' '); for (const r of [eseana, oseana, iseana, ididena, inawoana]) if (!has(say(r))) throw new Error(say(r) + ' is not in the sources');
const HIGH = (() => { const w = JSON.parse(fs.readFileSync(new URL('../../content/content.json', import.meta.url), 'utf8')).words.find((x) => x.id === 'o_se_thank_you').syllables[1]; SAY['syl:o_se_thank_you:1'] = { yo: w.text.normalize('NFC'), audio: w.audio }; return 'syl:o_se_thank_you:1'; })(); // ṣé in the same voice as the ṣe it is compared with
k('omi_water', 'water', 'omi'); k('o_you', 'you', 'o'); k('ni_at', 'in', 'ní'); // named in the text
// ---- pictures in which the reader does one thing
const again = 'Touch it to do it again';
const M = {
  meat: [
    { t: 'The meat', pic: 'meat', act: 'Push the meat onto your plate', undo: again, row: ese, p: ['Word for word, {ẹ ṣé} is “you did it”.'] },
    { t: 'Then the oranges', pic: 'oranges', act: 'Take the basin', undo: again, row: line('Ẹ ṣé púpọ̀', 'Thank you very much.', { ...E, say: ESE }, { ...s('ṣé', 'did it'), say: ESE }, 'very much'), p: ['A whole basin of oranges is much more than a piece of meat. So this time you add {púpọ̀}, “very much”.'] }
  ],
  help: [
    { t: 'You ask', pic: 'ask', act: 'Put “me” into the gap', undo: again, blank: 2, row: sent('c7257e12', 'Please, help me.', ['please', 'help', 'me', '']), p: ['“To help” is {ràn lọ́wọ́}, with a gap between the two words. The person who gets the help goes into the gap. Here that is you, so you put in {mí}, “me”.'] },
    { t: 'They come, and you thank them', pic: 'carry', act: 'Send them up the stairs', undo: again, row: sent('554f914f', 'Thank you for your help.', ['you', 'did it', 'for', 'help', 'your']), p: ['To say what the thanks is for, you add {fún}, “for”, and name it. Here it is {ìrànlọ́wọ́}, “help”. That is the {ràn lọ́wọ́} you asked with, made into a noun by the {ì} in front. {yín} is “your”, because there are several neighbours.'] }
  ],
  dawn: [{ pic: 'dawn', act: 'Pull the sun back down', undo: again, row: eku('Thank you for getting up and coming.', idide), p: ['After {ẹ kú} you name what it took from her: {ìdìde}, “getting up”.'] }],
  water: [
    { t: 'You, to the baby’s mother', pic: 'mum', act: 'Go and greet her', undo: again, row: line('Ẹ kú ọwọ́ lómi', 'Greetings, your hands are in water.', E, KU, k('owo_hand', 'hand', 'ọwọ́'), 'in water'), p: ['The mother is not washing for you, so you are not thanking her. You are telling her that you see how much work the baby is.'] },
    { t: 'The mother, to her sister', pic: 'sis', act: 'Bring the mother to her', undo: again, row: line('Ẹ kú ọwọ́ lómi', 'Thank you, your hands are in water.', E, KU, k('owo_hand', 'hand', 'ọwọ́'), 'in water'), p: ['The sister has come to help, and she is washing for the mother. So when the mother says the same words to her, they are a thank-you.'] }
  ],
  reply: [
    { t: 'Grandma answers', pic: 'wave', act: 'Say thank you to her', undo: again, row: line('Kò tọ́pẹ́', 'It isn’t enough to thank me for.', { ...s('Kò', 'not'), say: cut('aab1b437', 6) }, 'worth thanks'), p: ['Grandma paid for the whole day. But she says that it was too little to be thanked for. {kò} is the “not”.'] },
    { t: 'Your cousin answers', pic: 'shrug', act: 'Say thank you to her', undo: again, row: line('A kì í dúpẹ́ ara ẹni', 'We don’t thank our own people.', 'we', 'don’t', '', 'thank', 'body', 'oneself'), p: ['Your cousin means that you are family, and that family does not need thanks. Friends say this to each other too. {ara} is “body” and {ẹni} is “oneself”: your own people are as close to you as your own body.'] }
  ],
  bless: [{ pic: 'amin', act: 'Lift everybody’s hands', undo: again, row: line('Ọlọ́run á san yín lẹ́san ire', 'God will repay you with good.', 'God', 'will', 'repay', 'you', 'in return', 'good things'), then: { en: 'Amen.', words: [s('Àmín', 'amen')] }, p: ['{san} is “to repay”, and {ire} is “good things”. {yín} is “you”, because Grandma is an elder. This is a prayer, so everybody answers {àmín}, “amen”.'] }],
  wake: [{ pic: 'wake', act: 'Open the shutters', undo: again, row: eseana, p: ['You say the same words as yesterday and add {àná}, “yesterday”, at the end.'] }],
  again: [
    { t: 'This morning', pic: 'ana', act: 'Put “yesterday” at the end', undo: again, blank: 3, row: inawoana, p: ['Yesterday you said this with a full plate in front of you. Today you are not getting anything from her. So she can see that you have not forgotten.'] },
    { t: 'Next week', pic: 'ojosi', act: 'Put “the other day” at the end', undo: again, blank: 3, row: eku('Thank you for all you spent the other day.', inawo, ojosi), p: ['If you do not see her until next week, {àná} is no longer right. Then you say {ọjọ́sí}, “the other day”.'] }
  ],
  king: [
    { t: 'The man who came back', pic: 'bow', act: 'Bring him to the king', undo: again, row: { en: 'To know a kindness.', words: [s('mọ', 'know'), s('oore', 'a kindness')] }, then: { en: 'Grateful.', words: [s('moore', '')] }, p: ['The man says that he knows the kindness: {mọ oore}. The king uses the same two words, run together, when he calls him {moore}, grateful.'] },
    { t: 'The people who walked past', pic: 'pass', act: 'Let them walk past', undo: again, row: { en: 'An ungrateful person.', words: [s('aláìmoore', '')] }, p: ['For the others there is the word {aláìmoore}: somebody who does not know the kindness that was done to them.'] }
  ],
  vulture: [{ pic: 'knock', act: 'Knock on the door', undo: 'Knock again', row: line('Igún ṣoore ó pá lórí', 'The vulture did a kindness and went bald.', 'vulture', 'did a kindness', 'it', 'went bald', 'on the head'), p: ['{ṣoore} is “to do a kindness”. It is {ṣe}, “to do”, and {oore}, “a kindness”, run together.'] }]
};
// ---- pictures with several things to touch. The words come when all of them have been touched
const EACH = {
  feast: { act: 'Lift every dish', after: 'Touch a dish to do it again', blank: true, row: eku('Thank you for all you have spent.', inawo), parts: ['Lift the rice', 'Lift the yam', 'Lift the chicken', 'Lift the stew'] },
  load: { act: 'Touch the boy, and then the girl as well', after: 'Touch them to do it again', row: null, parts: ['The boy lifts the basket', 'The girl lifts the basket'] },
  yard: { act: 'Touch the people, one after another', after: 'Touch them to do it again', row: line('Ẹ bá mi dúpẹ́ lọ́wọ́ wọn', 'Help me thank her.', 'you', 'with', 'me', { ...s('dúpẹ́', 'thank'), say: cut('5acd6221', 1) }, { ...s('lọ́wọ́', 'to'), say: cut('5acd6221', 2) }, 'her'), parts: ['The sign-writer', 'Your best friend', 'The mother with the baby', 'Your cousin', 'The woman in green'] },
  names: { act: 'Touch a window', after: 'Touch a window again', row: null, parts: ['Tọ́pẹ́', 'Modúpẹ́', 'Olúwaṣeun'].map((n) => s(n, '').yo), says: ['enough to give thanks for', 'I give thanks', 'thank you, Lord'] }
};
// ---- choices. ok: the one that fits; says: what is answered to a choice. In seq the pieces are put down one after another
const o = (r, ok, t) => ({ yo: say(r), ok, t }), osheun = { en: 'Thank you.', words: [s('O', 'you'), k('seun_do_well', 'did a good thing', 'ṣeun')] }, esheun = { en: 'Thank you.', words: [s('Ẹ', 'you'), k('seun_do_well', 'did a good thing', 'ṣeun')] }, bare = (w, ok, t) => ({ yo: w.yo, ok, t });
const CHOOSE = {
  stool: [{ pic: 'stool', row: osheun, ask: 'She is your own age. Which one do you say?', opts: [o(osheun, 1, 'She is one person of your age, so it is {o}. Now sit down. It holds!'), o(esheun, 0, 'She looks behind her to see who else is there. She is one friend, so say {o ṣeun}.')] }],
  sign: [{ pic: 'sign', row: eku('Greetings for your work.', ise), from: 2, ask: 'What do you say to him? {Ẹ kú} …', opts: [bare(inawo, 0, 'That is for somebody who spent money. He spent the morning on a ladder with a brush.'), bare(idide, 0, 'That thanks somebody for getting up and coming. Look at what is in his hand.'), bare(ise, 1, 'Yes. Now he knows that somebody has seen how long he has been up there.')] }],
  year: [{ pic: 'year', seq: 1, of: [0, 0, 1, 1, 2, 2, 2], row: sent('45414134', 'We thank God for the new year.', ['we', 'give thanks', 'to', 'God', 'for', 'year', 'new']), ask: 'Put it together. Who is thankful, who is thanked, and what for?', opts: [[1, 'That is who is thanked. Begin with who is thankful.'], [2, 'That is what the thanks is for. It comes last.'], [0, '']].map(([i, t]) => ({ i, yo: ['A dúpẹ́', 'lọ́wọ́ Ọlọ́run', 'fún ọdún tuntun'][i], t })), good: 'Yes, that is the whole sentence.' }],
  recall: [
    { pic: 'chum', row: oseana, ask: 'Your best friend comes in first. What do you say?', opts: [o(oseana, 1, 'Yes. She is one friend of your own age.'), o(eseana, 0, 'She is one friend, your age. Yesterday she made you a stool.')] },
    { pic: 'three', row: eseana, ask: 'Here are the neighbours.', opts: [o(oseana, 0, 'There are three of them. Who got your mattress up the stairs?'), o(eseana, 1, 'Yes. There are three of them, so it is {ẹ}.')] },
    { pic: 'writer', row: iseana, ask: 'He has washed his hands since yesterday.', opts: [o(ididena, 0, 'Look at the gate. What did he do for the party?'), o(iseana, 1, 'Yes. Everybody found the house because of his sign.')] },
    { pic: 'woman', row: ididena, ask: 'She has put on another dress.', opts: [o(iseana, 0, 'Remember whose door was still dark.'), o(ididena, 1, 'Yes. She had the longest way to come.'), o(inawoana, 0, 'Remember whose door was still dark.')] },
    { pic: 'gran', row: inawoana, ask: 'Grandma has put her broom down.', opts: [o(ididena, 0, 'She was at home already. What was under the dishes?'), o(inawoana, 1, 'Yes. She paid for all of it.'), o(iseana, 0, 'She worked hard too. But what was under the dishes?')] },
    { pic: 'uncle', row: { ...row('We give thanks.', s('A', 'we'), s('dúpẹ́', 'give thanks')), say: cut('5acd6221', 0, 1) }, hear: X('5c310a40'), ask: 'Your uncle speaks first: {Ǹlẹ́, ṣé àlàáfíà ni?}', opts: [o(eseana, 0, 'He has only asked how you are, and now he is looking for the present again.'), { yo: s('A dúpẹ́', '').yo, ok: 1, t: 'Yes. He asked how you are.' }], last: 'You remembered all of them. Now call somebody who did something for you yesterday, and try it.' }
  ]
};
if (!BUILT.idide || !BUILT.ise) for (const r of CHOOSE.recall) { const seen = new Set(); r.opts = r.opts.filter((x) => !seen.has(x.yo) && seen.add(x.yo)); if (r.opts.length < 2) r.opts.unshift(o(oseana, 0, 'This is an elder, so begin with {ẹ}.')); } // the same words are not offered twice
for (const l of Object.values(CHOOSE)) for (const r of l) { r.ask = prose(r.ask); if (r.good) r.good = prose(r.good); for (const x of r.opts) x.t = prose(x.t); }
// ---- words that have grown out of older ones
const ṣe = k('se_to_do', 'do', 'ṣe'), ohun = { ...s('ohun', 'thing'), say: cut('2955f874', 6) }, ope = s('ọpẹ́', 'thanks'), to = k('to_enough', 'be enough', 'tó'), da = s('dá', 'make');
const HISTORY = {
  seun: grown(k('seun_do_well', 'do a good thing', 'ṣeun'), [ṣe, ohun], [0, 1, 4, 5], 'So {ẹ ṣeun} is “you did a thing”. You do not have to say that it was a good thing, because the other person knows what they did for you.'),
  inawo: joined(s('ìnáwó', 'spending'), [s('ì', ''), k('na_spend', 'spend', 'ná'), k('owo_money', 'money', 'owó')], '{ná} is “to spend”, and {owó} is “money”. The {ì} in front makes a noun out of them, “spending”, just as it made “help” out of “to help” in {ìrànlọ́wọ́}.'),
  tope: joined(s('tọ́pẹ́', 'be enough for thanks'), [to, ope], 'This is the end of Grandma’s answer, without the {kò}.'),
  dupe: grown({ ...s('dúpẹ́', 'give thanks'), say: cut('5acd6221', 1) }, [da, ope], [0, 1, 3, 4], '{ọpẹ́} is “thanks”. It was also at the end of Grandma’s answer, {kò tọ́pẹ́}.'),
  modupe: grown(s('Modúpẹ́', 'I give thanks'), [k('mo_i', 'I', 'mo'), da, ope], [0, 1, 2, 3, 5, 6], 'The name is the sentence {Mo dúpẹ́}, “I give thanks”, written as one word.'),
  oluwaseun: grown(s('Olúwaṣeun', 'thank you, Lord'), [s('Olúwa', 'Lord'), ṣe, ohun], [0, 1, 2, 3, 4, 5, 6, 9, 10], 'The name says “the Lord did a thing”. Its end is the {ṣeun} of {o ṣeun}, which you said to your friend for the stool. Many people with this name are simply called {Ṣeun}.'),
};
// ---- the page
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const choose = (key) => `<div class="moments choose" id="c-${key}">${look('choose', `data-key="${key}"`)}<div class="answer"><p class="ask" aria-live="polite">${CHOOSE[key][0].ask}</p><div class="opts"></div><p class="says" aria-live="polite"></p><button type="button" class="next" hidden>Next person</button>${CHOOSE[key].map((r) => `<p class="nojs"><span lang="yo">${say(r.row)}</span>: ${r.row.en}</p>`).join('')}</div></div>`;
const each = (key) => `<div class="moments" id="e-${key}">${look('each', `data-key="${key}"`)}${EACH[key].says ? `<div class="answer">${EACH[key].parts.map((t, i) => `<p class="nojs"><span lang="yo">${t}</span>: ${EACH[key].says[i]}</p>`).join('')}</div>` : ''}${EACH[key].row ? `<div class="answer"><p class="nojs"><span lang="yo">${say(EACH[key].row)}</span>: ${EACH[key].row.en}</p></div>` : ''}</div>`;
const PAGE = [
  { part: 1, h: 'Thank you, and what it is for', p: ['Grandma gives you the meat off her own plate. She is older than you, so you thank her with {ẹ}.'] },
  { id: 'meat', at: [moments('meat', M.meat)], after: ['There is also a longer thank-you: {ẹ ṣeun} to an elder or a group, {o ṣeun} to a friend. It has “a thing” in it, where the short one has “it”.'], more: [grows(HISTORY, 'seun'), `<div class="answer"><p>${prose('{ṣe}, “to do”, and the {ṣé} of a thank-you differ only in their tone. {ṣe} has a middle tone, and {ṣé} has a high one. Try to hear which is which.')}</p><button type="button" class="next open-ear" aria-expanded="false" aria-controls="ear">Test my ear</button></div><div class="drill shut" id="ear">${look('drill')}<div class="answer"><button type="button" class="next play-one">Play one</button></div><p class="answer heard" aria-live="polite"></p></div>`], q: '{ẹ ṣé púpọ̀} is from the Foreign Service Institute’s Yoruba course of 1963. The parts of {ṣeun} are from Wiktionary.' },
  { id: 'help', h: 'You can’t get the mattress up the stairs', before: ['Your bed for tonight is a mattress at the bottom of the stairs. It is bigger than you, so you cannot carry it up by yourself. You ask the neighbours.'], at: [moments('help', M.help)] },
  { id: 'stool', h: 'Your best friend has made you a stool', at: [choose('stool')] },

  { part: 2, h: 'Thanking somebody for what it cost them', p: ['All the plates are full, but nobody has said who paid for the food. Lift the dishes to find out.'] },
  { id: 'feast', at: [each('feast')], after: ['It was Grandma, so you say this to her. It is made like a greeting: first {ẹ kú}, and then what you have noticed about the person. What you have noticed here is {ìnáwó}, the money that she has spent.', 'With {ẹ ṣé} you would thank her for the food. {Ẹ kú ìnáwó} tells her something more, that you know what it cost her.'], more: [grows(HISTORY, 'inawo')] },
  { id: 'dawn', h: 'She left home before it was light', before: ['Money is not the only thing that a visit can cost. The woman in green lives far away, so she had to leave home in the dark to spend the day with you. You can thank her for that in the same way.'], at: [moments('dawn', M.dawn)] },
  { id: 'water', h: 'Hands in water', before: ['There is a new baby in the house, so somebody is always washing. For that you say {ẹ kú ọwọ́ lómi}, “your hands are in water”. Is it a thank-you? That depends on who the washing is for.'], at: [moments('water', M.water)], after: ['The words are the same both times, because they only name what the person is doing. Whether they are thanks as well, both people know without being told.', '{lómi}, “in water”, is {ní}, “in”, and {omi}, “water”, run together.'] },
  { id: 'sign', h: 'The sign by the gate', before: ['This man has been painting a sign since early morning, so that everybody can find the house.'], at: [choose('sign')], after: ['{iṣẹ́} is “work”. So you can say {ẹ kú iṣẹ́} to anybody who is working, for you or for somebody else. When people say it quickly, it becomes {ẹ kúuṣẹ́}.'], q: 'These greetings are in Rowlands’s Teach Yourself Yoruba (1969), in a study by Adekunle (2023) and in the University of Wisconsin’s Yorùbá course. <a href="../greetings/">There are many more of them on the page about greetings.</a>' },

  { part: 3, h: 'What people answer', p: ['You have thanked Grandma for the meat, the oranges and the party. What does she say now? Yorùbá has no single answer for this, like “you’re welcome” in English. Here are two that many people use. Both say that you did not need to thank them.'] },
  { id: 'reply', at: [moments('reply', M.reply), grows(HISTORY, 'tope')] },
  { id: 'load', h: 'One hand can’t lift a load', before: ['Why should family not need thanks? One person who was asked this answered with a proverb: one hand can’t lift a load onto the head.'], at: [each('load')], after: ['Nobody can lift such a load alone, so everybody has to help everybody else. People who live like that do not count who helped whom, and that is why they see no need for thanks.', 'But your cousin and Grandma do not mean that you were wrong to thank them. Go on doing it, even if you always get one of these answers.'], q: 'The first answer is from Wiktionary. The second is written the way most people post it. The proverb is the reason that one of them gave.' },

  { part: 4, h: 'When one person’s thanks is not enough', p: ['Your uncle is the last to arrive. The first thing he does is ask how you are. In English you might answer “fine, thank you”. Watch what happens when you say your thank-you to him in Yorùbá.'] },
  { id: 'uncle', at: [`<div class="film" id="film"><div class="screen"></div><div class="answer"><p class="nojs">${prose('{Ǹlẹ́, ṣé àlàáfíà ni?} “Hello, is everything all right?” If you answer {ẹ ṣé}, he looks to see what he gave you. The answer that he is waiting for is {a dúpẹ́}.')}</p></div></div>`], after: ['{Ẹ ṣé} says that the other person did something. Your uncle had not done anything for you yet, so he did not know what you were thanking him for. He expected [[a dúpẹ́|cut:5acd6221:0-1]], “we give thanks”. With that you thank God that you are well, and not your uncle. It is always “we”, even when you speak only about yourself.'], more: [grows(HISTORY, 'dupe')] },
  { id: 'yard', h: '“Help me thank her”', before: ['Then your uncle sees all the food. He wants Grandma to be thanked by more than one person. So he claps his hands until everybody is quiet, and asks them to thank her with him.'], at: [each('yard')], after: ['Some of the guests did not know who had paid. Now they have heard it, and the whole yard is thanking her.', 'The person who is thanked comes after {lọ́wọ́}. Your uncle means only Grandma, but he says {wọn}, “them”, because she is older than he is. You do the same when you say {ẹ} to her.'] },
  { id: 'new-year', h: 'The new year', before: ['Some things nobody in the yard could have done for you. You have all lived to see another year, for example. For that, somebody thanked God last night at midnight:'], at: [choose('year')], after: ['Grandma is giving her party for the same reason.', 'To each other, people say {kú ọdún tuntun}, happy new year. <a href="../greetings/#list-live">The page about greetings has the greetings for other days.</a>'] },
  { id: 'bless', before: ['Now somebody would like to repay Grandma for her party. But no present would be big enough, so they ask God to repay her:'], at: [moments('bless', M.bless)], after: ['Christians and Muslims both call God {Ọlọ́run}. The word is in the Yorùbá Bible, and somebody has ended an Eid greeting to all Muslims with this same blessing.'], q: 'The blessing is from what people post in Yorùbá. The Yorùbá Blog describes parties that give thanks for a baby’s name, a new house, a safe journey or a new year.' },
  { id: 'names', h: 'Three cousins whose names give thanks', before: ['Some parents thank God for a child by putting the thanks into the child’s name. Three of your cousins have names like that. It is late now, so somebody is calling them in to bed.'], at: [each('names'), grows(HISTORY, 'modupe', 'oluwaseun')], after: ['{Tọ́pẹ́} is what Grandma said, {kò tọ́pẹ́}, without the “not”. Grandma said that her party was not enough to give thanks for. Parents who choose this name say the opposite about their child: the child is enough to give thanks for.'] },

  { part: 5, h: 'The next morning', p: ['You thanked Grandma yesterday. When you see her this morning, you thank her once more.'] },
  { id: 'wake', at: [moments('wake', M.wake)] },
  { id: 'again', h: 'You haven’t forgotten', at: [moments('again', M.again)] },
  { id: 'reasons', before: ['People give other reasons for thanking twice as well. Some say that it is good manners. Others say that whoever gives thanks will be given more. This proverb agrees with them:'], verse: ['Bí ọmọdé bá dúpẹ́ oore àná, á rí tòní gbà.', 'If a child gives thanks for yesterday’s kindness, they will get today’s too.'], after: ['The custom is not only Yorùbá. Ewe and Akan people, and others in Ghana and Togo, also thank each other for yesterday. If you have a friend from there, ask how they say it.'] },
  { id: 'king', h: 'A king is thanked the morning after', before: ['In D. O. Fágúnwà’s novel Igbó Olódùmarè, a king pays for a man’s wedding. Early the next morning the man comes to the palace, lies down flat in front of the king and says that he knows the kindness the king has done him. The king thanks him for coming out in the cold to say so.', 'Not everybody had come back like this. The king tells the man that he once helped some other people. The next day they walked past him without a greeting. When he asked them why, they answered: do I owe you something?'], at: [moments('king', M.king)] },
  { id: 'vulture', h: 'Nobody opens the door', before: ['A proverb tells how the vulture was treated even worse. There had been no rain, so the vulture carried everybody’s sacrifice to heaven. That brought the rain, and it was still pouring when the vulture came home. It asked to be let in, but nobody opened the door. So it had to stay out in the rain, which beat down on its head until it was bald.'], at: [moments('vulture', M.vulture)], after: ['The proverb goes on: next time, don’t do a kindness like that again. People say it as a warning about doing favours. If you thank people again the next morning, they can see that you remember their kindness, so they do not have to feel like the vulture.'] },
  { id: 'recall', h: 'Now you try: who did what yesterday?', before: ['Everybody who helped yesterday comes through the yard this morning. They have nothing in their hands to remind you, so you have to remember what each of them did.'], at: [choose('recall')], q: `The king is from Igbó Olódùmarè, by D. O. Fágúnwà (1949). The proverbs and the vulture’s story are from Oyekan Owomoyela’s The Good Person. {Ẹ kú ìnáwó àná} is in the University of Wisconsin’s Yorùbá course.${BUILT.ise && BUILT.idide ? ' We built {Ẹ kú iṣẹ́ àná} and {Ẹ kú ìdìde àná} ourselves on the same pattern.' : BUILT.ise ? ' We built {Ẹ kú iṣẹ́ àná} ourselves on the same pattern.' : BUILT.idide ? ' We built {Ẹ kú ìdìde àná} ourselves on the same pattern.' : ''}` }
];
const TOC = [['Thank you, and what it is for.', 'Meat, oranges, a mattress and a stool.', 'Thank you'], ['Thanking somebody for what it cost them.', 'Money, an early start, wet hands and a morning’s work.', 'What it took'], ['What people answer.', 'Two ways to say that no thanks were needed.', 'Answers'], ['When one person’s thanks is not enough.', 'Thanking somebody together, and thanking God.', 'Together'], ['The next morning.', 'How to thank people again for yesterday, and why.', 'Next morning']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'thank-you-3/', title = 'How do you say thank you in Yorùbá?', nf = (t) => t.normalize('NFC');
const desc = nf('To a friend, o ṣé. To an elder, or to more than one person, ẹ ṣé. How to thank people for what they spent, for coming and for their work, what they answer, and how to thank them again the next morning.');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['o ṣé', 'ẹ ṣé', 'ẹ kú ìnáwó', 'a dúpẹ́', 'ẹ ṣé àná'].map(nf), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Thank you', item: url }] }];
const W1 = first.words;
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${nf('Thank you in Yorùbá: o ṣé, ẹ ṣé (o se, e se)')}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="words.json" as="fetch" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${['../brother-sister/page.css', '../thank-you-2/page.css', '../looks/looks.css', '../body/page.css', '../feelings/page.css', '../greetings/page.css', 'page.css', '../looks/wide.css'].map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
</head>
<body>
<main>
<h1>${title}</h1>
<div class="wall" role="group" aria-label="People who did something for you. Touch one to thank them.">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
</div>
<section class="answer">
<p>${prose('To thank somebody in Yorùbá, you say “you did it”. The “you” has to fit the person: {o} is for one person of your age or younger, and {ẹ} is for an older person or for several people.')}</p>
<p>${prose('{ṣé} is the “did it”. It is two words run together, {ṣe}, “to do”, and {é}, “it”. {é} has a high tone. Because of that {ṣé} has one too, so say it higher than {o} or {ẹ}.')}</p>
<p>On this page you are the boy in the red shirt, and it is New Year’s Day at Grandma’s house. People feed you, work for you and come a long way to be with you. You will learn how to thank each of them. You also stay for the night, because in Yorùbá you thank people again the next morning.</p>
<p class="nojs">${prose('To a friend: {o ṣé}. To an elder, or a group: {ẹ ṣé}.')}</p>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>New Year’s Day, and the morning after</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<section class="part" id="please">
<div class="answer opening"><h2>Please in Yorùbá</h2>
<p>${prose(`[[ẹ jọ̀ọ́|${K('e_joo_please')}]] means please. It begins with the same {ẹ}, so it suits an elder or a group.`)}</p>
<h2>Sorry in Yorùbá</h2>
<p>${prose(`[[pẹ̀lẹ́|${K('pele_sorry')}]] is sorry. Say it when you did something wrong, and also to somebody who is having a hard time.`)}</p>
<p class="quiet">Without the marks, people type these words as o se, e se, e joo and pele. That <span lang="yo">${'ṣé'.normalize('NFC')}</span> is “did it” is from the textbooks of E. C. Rowlands and of R. G. Armstrong and R. L. Awujọọla, both of 1969.</p></div>
</section>
<nav class="where" aria-label="Parts of this page">${['Start', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../greetings/">Greetings in Yorùbá</a> <a href="../how-are-you/">How are you in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../joining/">How Yorùbá words grow together</a> <a href="../eating/">Food in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand'].map((x) => '../thank-you/' + x), '../thank-you-2/letters', '../thank-you/heads', '../thank-you/people', '../thank-you-2/folk', 'folk', '../brother-sister/first', 'wall'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const lean = ({ p, ...x }) => x;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words: W1, pieces: first.pieces, ese: ESE, history: plain(HISTORY), say: SAY, drill: [{ ...ṣe, en: 'to do' }, { ...s('ṣé', 'thanks'), say: HIGH }], moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(lean)])), each: EACH, choose: CHOOSE, sign: s('Ẹ káàbọ̀', 'welcome').yo }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/thank-you-3/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

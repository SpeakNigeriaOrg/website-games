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
SAY[ESE].yo = 'ẹ ṣé'.normalize('NFC'); const ese = { en: 'Thank you.', words: [s('Ẹ', 'you'), s('ṣé', 'did')], say: ESE };
const eku = (en, ...w) => row(en, E, KU, ...w), eseana = row('Thank you for yesterday.', { ...s('Ẹ', 'you'), say: ESE }, { ...s('ṣé', 'did'), say: ESE }, ANA), oseana = row('Thank you for yesterday.', { ...s('O', 'you'), say: K('o_se_thank_you') }, { ...s('ṣé', 'did'), say: K('o_se_thank_you') }, ANA);
const iseana = BUILT.ise ? eku('Thank you for yesterday’s work.', ise, ANA) : eseana, ididena = BUILT.idide ? eku('Thank you for getting up and coming yesterday.', idide, ANA) : eseana, inawoana = eku('Thank you for all you spent yesterday.', inawo, ANA);
const say = (r) => r.words.map((w) => w.yo).join(' '); for (const r of [eseana, oseana, iseana, ididena, inawoana]) if (!has(say(r))) throw new Error(say(r) + ' is not in the sources');
const HIGH = (() => { const w = JSON.parse(fs.readFileSync(new URL('../../content/content.json', import.meta.url), 'utf8')).words.find((x) => x.id === 'o_se_thank_you').syllables[1]; SAY['syl:o_se_thank_you:1'] = { yo: w.text.normalize('NFC'), audio: w.audio }; return 'syl:o_se_thank_you:1'; })(); // ṣé in the same voice as the ṣe it is compared with
k('omi_water', 'water', 'omi'); k('o_you', 'you', 'o'); k('ni_at', 'in', 'ní'); // named in the text
// ---- pictures in which the reader does one thing
const again = 'Touch it to do it again';
const M = {
  meat: [
    { t: 'The meat', pic: 'meat', act: 'Push the meat onto your plate', undo: again, row: ese, p: ['Word for word, {ẹ ṣé} says “you did”. Grandma is your elder, so the “you” is {ẹ}.'] },
    { t: 'Then the oranges', pic: 'oranges', act: 'Take the basin', undo: again, row: line('Ẹ ṣé púpọ̀', 'Thank you very much.', { ...E, say: ESE }, { ...s('ṣé', 'did'), say: ESE }, 'very much'), p: ['Then she hands you a whole basin of oranges, so you add {púpọ̀}, “very much”.'] }
  ],
  help: [
    { t: 'You ask', pic: 'ask', act: 'Put “me” into the gap', undo: again, blank: 2, row: sent('c7257e12', 'Please, help me.', ['please', 'help', 'me', '']), p: ['{ràn lọ́wọ́} is “to help”. The person who gets the help goes in the middle, so {mí}, “me”, stands between the two halves.'] },
    { t: 'They come, and you thank them', pic: 'carry', act: 'Send them up the stairs', undo: again, row: sent('554f914f', 'Thank you for your help.', ['you', 'did', 'for', 'help', 'your']), p: ['After {fún} you say what the thanks is for. {ìrànlọ́wọ́} is “help”, the words you asked with, now with {ì} in front. {yín} is “your”, for a group or an elder.'] }
  ],
  dawn: [{ pic: 'dawn', act: 'Pull the sun back down', undo: again, row: eku('Thank you for getting up and coming.', idide), p: ['{ìdìde} is “getting up”. She got up from her own place, before it was light, and came to yours.'] }],
  water: [
    { t: 'You, to the baby’s mother', pic: 'mum', act: 'Go and greet her', undo: again, row: line('Ẹ kú ọwọ́ lómi', 'Greetings, your hands are in water.', E, KU, k('owo_hand', 'hand', 'ọwọ́'), 'in water'), p: ['She hasn’t done anything for you. You can see how much work the baby is, and you are telling her so.'] },
    { t: 'The mother, to her sister', pic: 'sis', act: 'Bring the mother to her', undo: again, row: line('Ẹ kú ọwọ́ lómi', 'Thank you, your hands are in water.', E, KU, k('owo_hand', 'hand', 'ọwọ́'), 'in water'), p: ['Her sister came to stay and help, and now her hands are in the water too. From the mother, the same words are a thank-you.'] }
  ],
  reply: [
    { t: 'Grandma answers', pic: 'wave', act: 'Say thank you to her', undo: again, row: line('Kò tọ́pẹ́', 'It isn’t enough to thank me for.', { ...s('Kò', 'not'), say: cut('aab1b437', 6) }, 'worth thanks'), p: ['She paid for the whole day, and she says that it was nothing much. {kò} is “not”.'] },
    { t: 'Your cousin answers', pic: 'shrug', act: 'Say thank you to her', undo: again, row: line('A kì í dúpẹ́ ara ẹni', 'We don’t thank our own people.', 'we', 'don’t', '', 'thank', 'body', 'oneself'), p: ['People use this answer with family and friends. {ara} is “body” and {ẹni} is “oneself”.'] }
  ],
  bless: [{ pic: 'amin', act: 'Lift everybody’s hands', undo: again, row: line('Ọlọ́run á san yín lẹ́san ire', 'God will repay you with good.', 'God', 'will', 'repay', 'you', 'in return', 'good things'), then: { en: 'Amen.', words: [s('Àmín', 'amen')] }, p: ['{san} is “to repay”. {yín} is “you”, and here it is Grandma. {ire} is “good things”. Everybody answers {àmín}, “amen”.'] }],
  wake: [{ pic: 'wake', act: 'Open the shutters', undo: again, row: eseana, p: ['{àná} is “yesterday”. You say what you said at the party and put it at the end.'] }],
  again: [
    { t: 'This morning', pic: 'ana', act: 'Put “yesterday” at the end', undo: again, blank: 3, row: inawoana, p: ['Yesterday you had her oranges in your arms. Today your hands are empty, and saying it shows her that you haven’t forgotten.'] },
    { t: 'Next week', pic: 'ojosi', act: 'Put “the other day” at the end', undo: again, blank: 3, row: eku('Thank you for all you spent the other day.', inawo, ojosi), p: ['If you don’t see her again until next week, you say {ọjọ́sí}, “the other day”.'] }
  ],
  king: [
    { t: 'The man who came back', pic: 'bow', act: 'Bring him to the king', undo: again, row: { en: 'To know a kindness.', words: [s('mọ', 'know'), s('oore', 'a kindness')] }, then: { en: 'Grateful.', words: [s('moore', '')] }, p: ['The man says {mọ oore}, to know a kindness. The king calls him somebody who is {moore}, grateful.'] },
    { t: 'The people who walked past', pic: 'pass', act: 'Let them walk past', undo: again, row: { en: 'An ungrateful person.', words: [s('aláìmoore', '')] }, p: ['Somebody who takes a kindness and doesn’t know it is an {aláìmoore}.'] }
  ],
  vulture: [{ pic: 'knock', act: 'Knock on the door', undo: 'Knock again', row: line('Igún ṣoore ó pá lórí', 'The vulture did a kindness and went bald.', 'vulture', 'did a kindness', 'it', 'went bald', 'on the head'), p: ['{ṣoore} is {ṣe}, “to do”, with {oore}, “a kindness”.'] }]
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
  seun: grown(k('seun_do_well', 'do a good thing', 'ṣeun'), [ṣe, ohun], [0, 1, 4, 5], 'You did a thing, and everybody understands that it was a good one. The {ṣé} in {ẹ ṣé} is the same word cut short.'),
  inawo: joined(s('ìnáwó', 'spending'), [s('ì', ''), k('na_spend', 'spend', 'ná'), k('owo_money', 'money', 'owó')], 'The {ì} in front turns “to spend money” into “spending”, just as it turned “to help” into “help” in {ìrànlọ́wọ́}.'),
  tope: joined(s('tọ́pẹ́', 'be enough for thanks'), [to, ope], 'Grandma put {kò}, “not”, in front of it.'),
  dupe: grown({ ...s('dúpẹ́', 'give thanks'), say: cut('5acd6221', 1) }, [da, ope], [0, 1, 3, 4], 'You heard {ọpẹ́}, “thanks”, in Grandma’s answer.'),
  modupe: grown(s('Modúpẹ́', 'I give thanks'), [k('mo_i', 'I', 'mo'), da, ope], [0, 1, 2, 3, 5, 6], 'It is a whole sentence: {Mo dúpẹ́}.'),
  oluwaseun: grown(s('Olúwaṣeun', 'thank you, Lord'), [s('Olúwa', 'Lord'), ṣe, ohun], [0, 1, 2, 3, 4, 5, 6, 9, 10], 'People often shorten it to {Ṣeun}, which is the word you said to your friend for the stool.'),
};
// ---- the page
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const choose = (key) => `<div class="moments choose" id="c-${key}">${look('choose', `data-key="${key}"`)}<div class="answer"><p class="ask" aria-live="polite">${CHOOSE[key][0].ask}</p><div class="opts"></div><p class="says" aria-live="polite"></p><button type="button" class="next" hidden>Next person</button>${CHOOSE[key].map((r) => `<p class="nojs"><span lang="yo">${say(r.row)}</span>: ${r.row.en}</p>`).join('')}</div></div>`;
const each = (key) => `<div class="moments" id="e-${key}">${look('each', `data-key="${key}"`)}${EACH[key].says ? `<div class="answer">${EACH[key].parts.map((t, i) => `<p class="nojs"><span lang="yo">${t}</span>: ${EACH[key].says[i]}</p>`).join('')}</div>` : ''}${EACH[key].row ? `<div class="answer"><p class="nojs"><span lang="yo">${say(EACH[key].row)}</span>: ${EACH[key].row.en}</p></div>` : ''}</div>`;
const PAGE = [
  { part: 1, h: 'Thank you, and what it is for', p: ['Grandma gives you the meat off her own plate.'] },
  { id: 'meat', at: [moments('meat', M.meat)], after: ['There is a longer thank-you as well: {ẹ ṣeun} to an elder or a group, {o ṣeun} to a friend.'], more: [grows(HISTORY, 'seun'), `<div class="answer"><p>${prose('{ṣe}, “to do”, is in the middle of your voice. The {ṣé} of a thank-you is high.')}</p><button type="button" class="next open-ear" aria-expanded="false" aria-controls="ear">Test my ear</button></div><div class="drill shut" id="ear">${look('drill')}<div class="answer"><button type="button" class="next play-one">Play one</button></div><p class="answer heard" aria-live="polite"></p></div>`], q: '{ẹ ṣé púpọ̀} is from the Foreign Service Institute’s Yoruba course of 1963. The parts of {ṣeun} are from Wiktionary.' },
  { id: 'help', h: 'You can’t get the mattress up the stairs', before: ['Your bed for tonight is still at the bottom of the stairs, and it is bigger than you. You have to ask somebody.'], at: [moments('help', M.help)] },
  { id: 'stool', h: 'Your best friend has made you a stool', at: [choose('stool')] },

  { part: 2, h: 'Thanking somebody for what it took', p: ['All the plates are full. Nobody has said who paid for the food.'] },
  { id: 'feast', at: [each('feast')], after: ['You say this to Grandma. {ẹ} is “you”, and {kú} is the word that greetings are made with. After it you name what the day took from her.', 'With {ẹ ṣé} you thank her for what she did. With {ẹ kú ìnáwó} you also tell her that you know what it cost.'], more: [grows(HISTORY, 'inawo')] },
  { id: 'dawn', h: 'She left home before it was light', before: ['The woman in green has come a long way with her suitcase to spend the day with you.'], at: [moments('dawn', M.dawn)] },
  { id: 'water', h: 'Hands in water', before: ['There is a new baby in the house, so somebody is always washing.'], at: [moments('water', M.water)], after: ['So {ẹ kú} by itself is not always thanks. You name what the person has on their hands. If they are doing it for you, they hear that you are grateful.', '{lómi} is {ní}, “in”, and {omi}, “water”, said as one word.'] },
  { id: 'sign', h: 'The sign by the gate', before: ['He has been painting since this morning, so that everybody would find the house.'], at: [choose('sign')], after: ['{iṣẹ́} is “work”. Said quickly, {ẹ kú iṣẹ́} becomes {ẹ kúuṣẹ́}. You can say it to anybody who is working, whether the work is for you or not.'], q: 'These greetings are in Rowlands’s Teach Yourself Yoruba (1969), in a study by Adekunle (2023) and in the University of Wisconsin’s Yorùbá course. <a href="../greetings/">There are many more of them on the page about greetings.</a>' },

  { part: 3, h: 'What people answer', p: ['You thank Grandma for the meat, the oranges and the party.'] },
  { id: 'reply', at: [moments('reply', M.reply), grows(HISTORY, 'tope')] },
  { id: 'load', h: 'One hand can’t lift a load', before: ['Somebody who doesn’t thank their own people was asked why. They answered with a proverb: one hand can’t lift a load onto the head.'], at: [each('load')], after: ['If you always lift together, nobody counts who helped. But neither answer means that you should have kept quiet. Thank them all the same.'], q: 'The first answer is from Wiktionary. The second is written the way most people post it, and the proverb is the reason that one of them gave.' },

  { part: 4, h: 'When one person’s thanks is not enough', p: ['Your uncle is the last to arrive, and the first thing he does is ask how you are. In English you might say “fine, thank you”. Watch what happens when you try that in Yorùbá.'] },
  { id: 'uncle', at: [`<div class="film" id="film"><div class="screen"></div><div class="answer"><p class="nojs">${prose('{Ǹlẹ́, ṣé àlàáfíà ni?} “Hello, is everything all right?” If you answer {ẹ ṣé}, he looks to see what he gave you. The answer that he is waiting for is {a dúpẹ́}.')}</p></div></div>`], after: ['He had given you nothing yet, so he looked to see what you were thanking him for. He was waiting for [[a dúpẹ́|cut:5acd6221:0-1]], “we give thanks”. You are thanking God that you are well, and you say “we” even when you only mean yourself.'], more: [grows(HISTORY, 'dupe')] },
  { id: 'yard', h: '“Help me thank her”', before: ['Then your uncle sees the table. He claps his hands until everybody is quiet, and asks all of them to thank Grandma with him.'], at: [each('yard')], after: ['Before this, some of them didn’t know who had paid. Now the whole yard is thanking her.', 'The person you thank comes after {lọ́wọ́}. That is Grandma, and because she is his elder he says {wọn}, the word for “them”, just as you say {ẹ} to her.'] },
  { id: 'new-year', h: 'The new year', before: ['Last night at midnight there were fireworks, and people wished each other {kú ọdún tuntun}, happy new year. <a href="../greetings/#list-live">The page about greetings has the ones for other days.</a>', 'Then somebody gave thanks for all of you:'], at: [choose('year')], after: ['You have all come through another year. That is what Grandma’s party is for.'] },
  { id: 'bless', before: ['No present you could give Grandma is as big as this day. So people ask God to repay her:'], at: [moments('bless', M.bless)], after: ['One person ended an Eid greeting to all Muslims with these same words. {Ọlọ́run} is the word for God in the Yorùbá Bible too.'], q: 'The blessing is from what people post in Yorùbá. The Yorùbá Blog describes parties that give thanks for a baby’s name, a new house, a safe journey or a new year.' },
  { id: 'names', h: 'Three cousins whose names give thanks', before: ['It is late, and somebody is calling them in to bed.'], at: [each('names'), grows(HISTORY, 'modupe', 'oluwaseun')], after: ['You met {tọ́pẹ́} when Grandma said {kò tọ́pẹ́}. A child called {Tọ́pẹ́} is enough to give thanks for.', 'Each name is a thank-you that their parents chose for them, so whoever calls them in tonight is saying it again.'] },

  { part: 5, h: 'The next morning', p: ['You wake up on your mattress. You thanked Grandma yesterday. This morning you thank her again.'] },
  { id: 'wake', at: [moments('wake', M.wake)] },
  { id: 'again', h: 'You haven’t forgotten', at: [moments('again', M.again)] },
  { id: 'reasons', before: ['Showing that you haven’t forgotten isn’t the only reason people give for thanking twice. Some say it is good manners. Some say that it may bring you more, as this proverb does:'], verse: ['Bí ọmọdé bá dúpẹ́ oore àná, á rí tòní gbà.', 'If a child gives thanks for yesterday’s kindness, they will get today’s too.'], after: ['Ewe and Akan people, and others in Ghana and Togo, also thank each other for yesterday. If you have a friend from there, ask how they say it.'] },
  { id: 'king', h: 'A king is thanked the morning after', before: ['In D. O. Fágúnwà’s novel Igbó Olódùmarè, a king pays for a man’s wedding. Early the next morning the man goes to the palace, lies down flat in front of the king and says that he knows the kindness the king has done him. The king thanks the man for coming out in the cold to say so.', 'Then the king tells the man about other people. The king had helped them too, and the next day they walked past him without a greeting. When he asked them why, they answered: do I owe you something?'], at: [moments('king', M.king)] },
  { id: 'vulture', h: 'Nobody opens the door', before: ['The vulture was treated worse than the king. There was no rain, so the vulture carried everybody’s sacrifice to heaven, and the rain came. It was still pouring when the vulture got home, and nobody would let it in out of the rain it had brought them. The rain beat down on it until it was bald.'], at: [moments('vulture', M.vulture)], after: ['People say this as a warning about doing favours. The rest of the proverb is: next time, don’t do a kindness like that again. Somebody who has been thanked the next morning has less reason to say it.'] },
  { id: 'recall', h: 'Now you try: who did what yesterday?', before: ['They all come through the yard this morning with nothing in their hands. You have to remember.'], at: [choose('recall')], q: `The king is from Igbó Olódùmarè, by D. O. Fágúnwà (1949). The proverbs and the vulture’s story are from Oyekan Owomoyela’s The Good Person. {Ẹ kú ìnáwó àná} is in the University of Wisconsin’s Yorùbá course.${BUILT.ise && BUILT.idide ? ' We built {Ẹ kú iṣẹ́ àná} and {Ẹ kú ìdìde àná} ourselves on the same pattern.' : BUILT.ise ? ' We built {Ẹ kú iṣẹ́ àná} ourselves on the same pattern.' : BUILT.idide ? ' We built {Ẹ kú ìdìde àná} ourselves on the same pattern.' : ''}` }
];
const TOC = [['Thank you, and what it is for.', 'Meat, oranges, a mattress and a stool.', 'Thank you'], ['Thanking somebody for what it took.', 'Money, an early start, wet hands and a morning’s work.', 'What it took'], ['What people answer.', 'Grandma and your cousin both make it small.', 'Answers'], ['When one person’s thanks is not enough.', 'Your uncle, the whole yard and the new year.', 'Together'], ['The next morning.', 'You thank them again, and so does a man in a novel.', 'Next morning']];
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
${['../brother-sister/page.css', '../thank-you-2/page.css', '../looks/looks.css', '../body/page.css', '../feelings/page.css', '../greetings/page.css', 'page.css'].map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
</head>
<body>
<main>
<h1>${title}</h1>
<div class="wall" role="group" aria-label="People who did something for you. Touch one to thank them.">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
</div>
<section class="answer start">
<p>${prose('{o} and {ẹ} both mean “you”. {o} is for one person your age or younger. {ẹ} is for several people, and for one person you respect. {ṣé} is the same for everybody, and your voice steps up to it.')}</p>
<p>Today is New Year’s Day, and everybody is at Grandma’s house. You are the boy in the red shirt, and you are sleeping here tonight. By tomorrow you will have a good many people to thank, for food, for work, and for coming a long way to be with you.</p>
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
<p class="quiet">Without the marks, people type these words as o se, e se, e joo and pele.</p></div>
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

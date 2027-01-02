// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/time-forms.md, which says where each
// form was copied from. All the prose of the page is in this file. The days, weeks and years are in ../days/.
//   node dev/games/yoruba/telling-time/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/telling-time/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, sent, line, row, prose, moments, joined, grown, grows, plain, block, known, tells } = kit('time-forms.md');
// ---- the clock
const C = s('aago', 'clock'), NI = k('ni_to_be', 'it is', 'ni'), PAST = s('kọjá', 'passes'), SHORT = s('ku', 'short'), MIN = s('ìṣẹ́jú', 'minute'), TEN = s('mẹ́wàá', 'ten'), HALF = s('ààbọ̀', 'half'), H = { 3: ['mẹ́ta', 'three'], 4: ['mẹ́rin', 'four'], 5: ['márùn-ún', 'five'], 6: ['mẹ́fà', 'six'] }, hour = (n) => s(H[n][0], H[n][1]), AAGO = { ...C, yo: 'Aago' };
const at = (h, m) => { const [a, b] = [H[h][1], H[h + 1]?.[1]]; const r = m === 0 ? row(`It is ${a} o’clock.`, AAGO, hour(h), NI) : m === 10 ? row(`It is ten past ${a}.`, AAGO, hour(h), PAST, MIN, TEN) : m === 30 ? row(`It is half past ${a}.`, AAGO, hour(h), HALF) : row(`It is ten to ${b}.`, AAGO, hour(h + 1), SHORT, MIN, TEN); s(r.words.map((w) => w.yo).join(' '), ''); return r; };
const CLOCK = [at(3, 0), at(3, 10), at(3, 30), at(3, 50), at(4, 0)];
const CLOCK_P = [
  ['On the full hour you need only three words: {aago}, the clock, then the number, and <a href="../describing/#part-3">{ni}, “it is”</a>, at the end.'],
  ['{kọjá} is “to pass”, and {ìṣẹ́jú} is a minute. So you say that the clock has passed three by ten minutes.'],
  ['{ààbọ̀} is “a half”, so this is three and a half. You do not need {kọjá} here.'],
  ['After the half hour you name the next hour, four, and say what is still missing. {ku} is the word for that: ten minutes are missing until four.'],
  ['The ten minutes have gone by, so nothing is missing any more, and you say only the number and {ni} again.']
].map((p, i) => ({ key: i, rows: [CLOCK[i]], p }));
const bare = (r) => ({ en: '', words: r.words.map((w) => ({ ...w, en: '' })) }), SET = [[3, 30], [3, 50], [4, 10], [5, 0], [5, 30], [5, 50]].map(([h, m]) => ({ at: h * 60 + m, row: bare(at(h, m)), en: at(h, m).en }));
// ---- pictures
const again = 'Touch it to do it again', day = k('ojo_day', 'day', 'ọjọ́'), tale = (pic, act, told) => [{ t: '', pic, act, undo: again, told, row: { en: '', words: [] } }];
// ---- one day: the reader pulls the sun. The clock in the corner says the hour that stands in the table below it
const SKY = [
  sent('7cc1c3b4', 'The farmer went to his farm in the morning.', ['farmer', 'the', 'went', 'to', 'farm', 'his', 'in', 'morning']),
  sent('b2cc02bb', 'The sun is usually hot in the afternoon.', ['sun', 'usually', 'is', 'hot', 'in', 'afternoon']),
  line('Ọjọ́ ti rọ̀', 'It is getting late.', day, 'has', k('ro_soft', 'become soft', 'rọ̀')),
  sent('e5e8300a', 'Father arrived home in the evening.', ['father', 'arrived', 'home', 'in', 'evening']),
  sent('a8d2c7a3', 'The dog is always barking at night.', ['dog', 'the', 'usually', 'is', 'barking', 'at', 'night'])
];
const SKY_P = [
  ['There are two words for the morning, {òwúrọ̀} and {àárọ̀}. The farmer’s sentence has the first one. The second one is in the time on the clock: {aago mẹ́fà àárọ̀}, six in the morning.'],
  ['{ọ̀sán} is the middle of the day as well as the afternoon, so twelve noon is {aago méjìlá ọ̀sán}. The sentence is true of most days, and <a href="../when/#again">{máa ń} says that something is usually so</a>.'],
  ['{rọ̀} is “to become soft”, and <a href="../when/#done">{ti} says that it has happened</a>. So the sentence says that the day has become soft, because the strong heat has gone out of it.', 'The word for this part of the day, {ìrọ̀lẹ́}, has the same {rọ̀} in it. Six in the early evening is {aago mẹ́fà ìrọ̀lẹ́}.'],
  ['{alẹ́} begins when it gets dark and lasts until people sleep, so ten in the evening is {aago mẹ́wàá alẹ́}.'],
  ['The dog can bark at any time after dark, so the sentence still has {alẹ́}. But for an hour when people are asleep there is a word of its own, {òru}: two at night is {aago méjì òru}.']
].map((p, i) => ({ key: i, rows: [SKY[i]], p }));
const SKYHOURS = [[6, 'aago mẹ́fà àárọ̀'], [12, 'aago méjìlá ọ̀sán'], [18, 'aago mẹ́fà ìrọ̀lẹ́'], [22, 'aago mẹ́wàá alẹ́'], [26, 'aago méjì òru']].map(([h, yo]) => ({ h, yo: s(yo, '').yo }));
// ---- the call: the hour in Lagos, and in New York in January, six hours behind
const CALL = [[8, 'aago mẹ́jọ àárọ̀', 'aago méjì òru', 'Eight in the morning in Lagos is two at night in New York. Your aunt is up, and you were asleep.'], [12, 'aago méjìlá ọ̀sán', 'aago mẹ́fà àárọ̀', 'Noon in Lagos is six in the morning in New York. You are just getting up.'], [16, 'aago mẹ́rin ọ̀sán', 'aago mẹ́wàá àárọ̀', 'Four in the afternoon in Lagos is ten in the morning in New York. You are both awake.'], [22, 'aago mẹ́wàá alẹ́', 'aago mẹ́rin ọ̀sán', 'Ten in the evening in Lagos is four in the afternoon in New York. You are awake, and your aunt is going to bed.']].map(([h, a, b, en]) => ({ h, lagos: s(a, '').yo, york: s(b, '').yo, en }));
const C3 = { ...C, yo: 'aago' }, three = (yo, en) => row(en, C3, hour(3), yo);
const M = {
  three: [
    { t: 'Afternoon', pic: 'threeday', act: 'Pull the rope', undo: again, row: three(s('ọ̀sán', 'afternoon'), 'three in the afternoon'), p: ['{aago mẹ́ta} is “three o’clock”. It is hot outside, so you add {ọ̀sán}, the afternoon.'] },
    { t: 'Night', pic: 'threenight', act: 'Pull the rope', undo: again, row: three(s('òru', 'night'), 'three at night'), p: ['The hour is the same, but now people are asleep, so you add {òru}, the night.'] }
  ],
  cock: [{ t: '', pic: 'cock', act: 'Pull the sun up', undo: again, row: line('Àkùkọ ọ́ kọ ọ̀lẹ ẹ́ pòṣé', 'The cock crows, and the lazy one hisses.', 'cock', '', 'crows', 'lazy one', '', 'hisses'), p: [] }],
  nights: [{ t: '', pic: 'nights', act: 'Pull the moon across', undo: again, row: line('lóru ìjẹta mọ́jú àná', 'in the night from Sunday to Monday', 'at night', 'two days ago', 'till morning', k('ana_yesterday', 'yesterday', 'àná')), p: [] }],
  before: [
    { t: 'Before you eat', pic: 'rice', act: 'Bring his mother in', undo: again, row: line('Kí o tó jẹun', 'Before you eat!', 'that', 'you', 'first', 'eat'), then: line('Ó ti pẹ́ jù', 'It is too late.', 'it', 'has', 'taken long', 'too'), p: ['He is the one who is going to eat, so {o}, “you”, stands between {kí} and {tó}.'] },
    { t: 'Before he left', pic: 'hug', act: 'Bring him to his sister', undo: again, row: sent('3b869578', 'He hugged his sister before leaving.', ['he', 'hugged', 'sister', 'his', 'that', 'he', 'first', 'left']), p: ['The hug came first and the leaving came later. He is the one who leaves, so {ó}, “he”, stands between {kí} and {tó}.'] },
    { t: 'After', pic: 'rainbow', act: 'Pull the rain away', undo: again, row: sent('88e8cd1e', 'We saw a rainbow in the sky after the rain.', ['we', 'saw', 'rainbow', 'in', 'sky', 'after', 'rain']), p: ['For “after” you need only one word, {lẹ́yìn}, and what came first follows it.'] }
  ],
  late: [
    { t: 'Too late', pic: 'late', act: 'Walk him to the market', undo: again, row: line('Ó ti pẹ́ jù', 'It is too late.', 'it', 'has', 'taken long', 'too'), p: ['{pẹ́} is to take a long time, and {jù} is “too much”. He has taken too long, so the market is closed.'] },
    { t: 'Too early', pic: 'early', act: 'Walk him to the market', undo: again, row: line('Ó ti yá jù', 'It is too early.', 'it', 'has', k('ya_ready', 'been quick', 'yá'), 'too'), p: ['{yá} is to be quick. He was too quick, so nobody is selling yet.'] }
  ],
  stew: [
    { t: 'Come late', pic: 'watery', act: 'Hold out your bowl', undo: again, row: line('Ẹni tí ó bá pẹ́ lẹ́yìn ni à ń yọ́ omi ọbẹ̀ dè', 'Whoever comes late gets the watery end of the stew.', 'person', 'who', 'he', 'if', 'is late', 'behind', 'is', 'we', 'are', 'keeping', 'water', 'stew', 'for'), p: ['The others have had the fish and the thick part, so only the water is left.'] },
    { t: 'Eat at once', pic: 'hot', act: 'Lift the spoon', undo: again, row: line('A kì í fi ìkánjú lá ọbẹ̀ gbígbóná', 'Nobody eats scalding stew in a hurry.', 'we', 'not', 'ever', 'with', 'haste', 'lick', 'stew', 'hot'), p: ['You ran, so you have a full bowl. But you still have to wait, because the stew is too hot to eat.'] }
  ],
  y1905: tale('y1905', 'Push the long hand back', 'The hands have gone back by almost fourteen minutes. The sun stands where it stood.'),
  ring: [{ t: '', pic: 'ring', act: 'Pick up the phone', undo: again, row: line('Ẹ pè mí lọ́jọ́ Ẹtì láago mẹ́rin ọ̀sán', 'Call me on Friday at four in the afternoon.', 'you', 'call', 'me', 'on the day', 'Friday', 'at the hour', 'four', 'afternoon'), p: [] }]
};
const HISTORY = {
  iseju: joined(s('ìṣẹ́jú', 'minute'), [s('ì', ''), s('ṣẹ́jú', 'to blink')], '{ṣẹ́jú} is “to blink”. With {ì} in front, a verb can become the name of a thing, so a minute is called a blink.'),
  lale: grown(k('lale_at_night', 'at night', 'lálẹ́'), [s('ní', 'at'), k('ale_evening', 'night', 'alẹ́')], [0, 2, 3, 4], 'The “í” of {ní} drops out, and its high tone moves to the “a”. The “n” turns into “l”.', { 1: 1 }),
  laaro: joined(s('láàárọ̀', 'in the morning'), [s('ní', 'at'), s('àárọ̀', 'morning')], 'The high tone of {ní} takes the place of the low tone at the beginning of {àárọ̀}. The low tone moves on to the next vowel.'),
  idaji: joined(s('ìdájí', 'before dawn'), [s('ì', ''), s('dá', 'alone'), s('jí', 'to wake up')], '{dá} is “alone”, and {jí} is “to wake up”. In the last dark part of the night the others are still asleep, so somebody who wakes up is awake alone.'),
  ojumo: joined(s('ojúmọ́', 'daybreak, day'), [k('oju_eye', 'face', 'ojú'), k('mo_clean', 'to be clean', 'mọ́')], '{ojú} is “face”, and {mọ́} is “to be clean”. At daybreak the darkness goes, so the face of the day is clean.')
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const story = (key) => `<div class="moments" id="m-${key}"><div class="look" data-scene="tale" data-key="${key}"></div></div>`;
const TIMES = [['àárọ̀, òwúrọ̀', 'morning', 'aago mẹ́fà àárọ̀', '6 a.m.'], ['ọ̀sán', 'midday and afternoon', 'aago mẹ́rin ọ̀sán', '4 p.m.'], ['ìrọ̀lẹ́', 'early evening', 'aago mẹ́fà ìrọ̀lẹ́', '6 p.m.'], ['alẹ́', 'evening and night', 'aago mẹ́wàá alẹ́', '10 p.m.'], ['òru', 'the middle of the night', 'aago méjì òru', '2 a.m.']];
const times = `<div class="names pairs"><table><thead><tr><th>Word</th><th>The news says</th></tr></thead><tbody>
${TIMES.map(([a, b, c, d]) => `<tr><td>${a.split(', ').map((x) => prose(`{${x}}`)).join(', ')}<small>${b}</small></td><td>${prose(`{${c}}`)}<small>${d}</small></td></tr>`).join('\n')}
</tbody></table></div>`;
const PAGE = [
  { part: 1, h: 'Read the clock', p: ['To answer the question you read the number on the clock, and then you say whether minutes have passed or are still missing. Pull the long hand from three o’clock to four and see how the answer changes.'] },
  { id: 'clock', at: [look('clock', 'role="group" aria-label="A clock with a hand that you can pull"'), tells('clock-tells', CLOCK_P)], after: ['Now you can also understand the question. {aago} is a shorter way of saying {agogo}, a bell, and {lù} is to strike. So {Aago mélòó ló lù?} asks <a href="../counting/#ask">how many</a> times the bell has struck, and that is why a number is the answer.', 'Your number can be as high as twelve. For eleven and twelve o’clock you need <a href="../counting/#teens">the numbers after ten</a>.'] },
  { id: 'minute', before: ['{ìṣẹ́jú} is “minute”. The word is made from a verb:'], at: [grows(HISTORY, 'iseju')], q: 'The ways of saying the time are from Rowlands’ Teach Yourself Yoruba, Yorùbá Yé Mi and Wiktionary.' },
  { id: 'gate', h: 'Practice: set the clock', before: ['Here you do the same thing the other way round: you read the time in Yorùbá first, and then you pull the long hand until the clock shows it.'], at: [look('set', 'role="group" aria-label="A clock to set, and a time in Yorùbá"'), `<div class="answer"><p class="says" id="set-says" aria-live="polite"></p><button type="button" class="next" id="set-next" hidden>Next</button></div>`] },

  { part: 2, h: 'Say the part of the day', p: ['A clock shows three twice in one day, so the number alone does not say whether it is day or night. The word after the number tells people that. Pull the sun and see how the word changes with the light.'] },
  { id: 'day', at: [look('sky', 'role="group" aria-label="A house, a farm, a clock, and the sun that you can pull along"'), tells('sky-tells', SKY_P), times], after: ['Where one part ends and the next begins depends on the light more than on the number. Six o’clock can be {ìrọ̀lẹ́}, and seven is usually {alẹ́}, because by then you can say: [[Oòrùn ti bọ̀.|ex:734fb10b]] “The sun has set.” If you are not sure which word to use, look out of the window to see whether it is still light.', 'You need these words for more than the time. People also <a href="../greetings/#names">greet each other by the part of the day</a>, with one greeting for the morning and another for the afternoon.'], q: 'The times are from BBC Yorùbá and other Yorùbá news.' },
  { id: 'when', h: 'In the morning, at night', before: ['When you say that something happens in the morning or at night, {ní} goes before the part of the day. In the recordings about the farmer, the sun and Father you can hear it as a word of its own, because the speaker says the sentence slowly. Most of the time people <a href="../joining/#high">run the two words together</a>:'], at: [grows(HISTORY, 'lale', 'laaro')], after: ['The other parts of the day are joined in one of these two ways. “In the middle of the night” is {lóru}, which is made like {lálẹ́}. “In the afternoon” is {lọ́sàn-án}, which is made like {láàárọ̀}.', 'The difference comes from the first vowel. {àárọ̀} and {ọ̀sán} begin with <a href="../joining/#today">a low tone</a>, and you can still hear it after the high tone of {ní}. So a vowel is written once more to carry it. {lánàá}, “yesterday”, has a longer vowel for the same reason.'], q: 'The joined forms are from Wiktionary, the FSI Basic Course, and proverbs in Oyekan Owomoyela’s collection.' },

  { part: 3, h: 'Before there were clocks', p: ['Some words for the time of day are older than the clocks in people’s houses. To see what people went by, imagine that nobody in the house has a clock. It is dark, but you have to be on the road by daybreak. So you listen for <a href="../creatures/#morning">the cock, {àkùkọ}</a>.'] },
  { id: 'cock', at: [moments('cock', M.cock)], after: ['The proverb is about a person who hears the cock and does not want to get up. {pòṣé} is to hiss through your teeth because something annoys you, and here it is the news that the night is over.', 'The lazy person may hiss, but people did trust the cock to tell them the time. An old proverb says that when a big cock crows at midnight, it settles the argument about what time it is.', 'The cock can wake you at two different times, and Yorùbá has a word for each. If it is still dark when the cock crows, that time is called {ìdájí}. If it is getting light, the time is called {ojúmọ́}.'], more: [grows(HISTORY, 'idaji', 'ojumo')], q: 'The proverbs are in the collections of Oyekan Owomoyela and Samuel Crowther. The explanations of the two words are from Wiktionary.' },
  { id: 'nights', h: 'Which night do you mean?', before: ['A night begins on one day and ends on the next, so the name of one day is not always enough. If somebody says “Monday night” in English, you may wonder on which day two in the morning was. In one of D. O. Fagunwa’s novels a traveller avoids this by naming both days: the one on which the night began, and the one on which it ended. Suppose that it is Tuesday today.'], at: [moments('nights', M.nights)], after: ['The night began on {ìjẹta}, the day before yesterday, which <a href="../days/#count">has a three in it</a> because Tuesday is counted as one. {mọ́jú} is “until daybreak”, so the night went on until the morning of {àná}, yesterday.', 'You can read the same thing in a newspaper when an election result came in at night.'], q: 'The traveller is in Fagunwa’s Ìrìnkèrindò nínú Igbó Elégbèje.' },

  { part: 4, h: 'Do this before that', p: ['Often you do not need the hour at all, because it is enough to say what comes first. For “before” you use two words, {kí} and {tó}. Between them you put the person who does the later thing.'] },
  { id: 'order', at: [moments('before', M.before)], after: ['The boy’s mother wanted him to wash his hands first. When she came with the water, he had already eaten three spoonfuls of rice. So she said {Ó ti pẹ́ jù}, “It is too late”. A proverb tells children why it is worth washing: {Ọmọ tó mọwọ́ọ́ wẹ̀ á bágbà jẹ.} “A child who knows how to wash his hands will eat with the elders.” People say it about good manners of every kind. The boy washes his hands now, and then he may finish his rice.', 'It does not have to be a person who stands between {kí} and {tó}. If you have to be on the road before the cock crows, you say {Kí àkùkọ tó kọ}, “before the cock crows”.'], q: '{Kí o tó jẹun} is what a mother calls out in the Yorùbá translation of Bayo Adebowale’s novel Out of His Mind. The proverb is in Oyekan Owomoyela’s collection. The boy with the unwashed hands is our own.' },

  { part: 5, h: 'Too early, too late', p: ['The mother with the water said {Ó ti pẹ́ jù}, “it is too late”. You need the same sentence when you come to a place at the wrong time, and there is another one for coming too soon.'] },
  { id: 'late', at: [moments('late', M.late)], after: ['{yá} is also “to be ready”. So without {jù} the sentence is good news: {Ó ti yá} says that it is time to go. <a href="../when/#done">{ti} is there because it is already so.</a>', 'If somebody is going to make you late, you can hurry them with one of these sentences:', '[[Jọ̀wọ́, tètè wá.|ex:3cf38c14]] “Please come quickly.”', '[[Yára wá síbí.|ex:dba39001]] “Hurry up and come here.”'] },
  { id: 'stew', h: 'What is the hurry? There is stew', before: ['But is it always right to hurry? Two proverbs about stew give opposite advice. The first is for somebody who takes too long, and the second is for somebody who cannot wait.'], at: [moments('stew', M.stew)], after: ['You know {pẹ́} in the first proverb from {Ó ti pẹ́ jù}. In the second, <a href="../when/#never">{kì í} says that something is never done</a>.', 'Together the two proverbs say: come early for the stew, but eat it slowly. Travellers also get both kinds of advice. One person tells them to get up early, because then they have the whole day for the journey. Another tells them to wait until it is light, because they have to see the road.'], q: 'The proverbs are in Oyekan Owomoyela’s collection.' },

  { part: 6, h: 'Whose clock?', p: ['So far you and the person you are speaking to have looked at the same clock. If one of you is in another country, the two clocks differ, so you also have to say whose clock you mean.'] },
  { id: 'y1905', h: '{aago abẹ́lé}: the clock at home', before: ['Yorùbá sports reports have a phrase for this, because many matches are played in other countries. They give the hour and add {aago abẹ́lé}: {láago mẹ́rin ọ̀sán aago abẹ́lé}, at four in the afternoon by the clock of the place. {abẹ́lé} is “of the home”. You can also meet it in {ogun abẹ́lé}, a war at home, which is a civil war.', 'The clock of one place can differ from the clock of another because the sun does not stand highest everywhere at the same moment. Lagos once had such a clock, and noon was when the sun stood highest over Lagos.', 'This changed on 1 July 1905. On that day all the clocks in the town were to go back by 13 minutes and 35 seconds, to agree with the time in Greenwich, in England. Turn them back:'], at: [story('y1905')], after: ['Today all of Nigeria has one clock, an hour ahead of Greenwich. For somebody in Lagos that clock is {aago abẹ́lé}, but for somebody in New York {aago abẹ́lé} is a different one.'], q: '{aago abẹ́lé} is from a Yorùbá report on a football match. The change of 1905 was announced in the Lagos Weekly Record. The minutes and seconds are also in the time-zone database that telephones and computers use.' },
  { id: 'call', h: 'Your aunt rings from Lagos', before: ['Suppose that you are in New York and your telephone rings. It is January, and the telephone says 2 a.m. Your aunt in Lagos asks {Aago mélòó ló lù?} You answer {Aago méjì òru}, and the last word tells her that you were asleep.', 'Her clock is six hours ahead of yours, so for her the day has begun. Move the time on until you are both awake.'], at: [look('call', 'role="group" aria-label="Two windows, one in Lagos and one in New York, and the time in each"'), '<div class="answer said"><p id="call-says" aria-live="polite"></p></div>'] },
  { id: 'ring', h: 'Arrange the next call', before: ['So that she does not wake you again, tell her when to call. You need the day, the hour and the part of the day, in this order:'], at: [moments('ring', M.ring)], after: ['You say {Ẹ} because she is your aunt. To a friend you say the same sentence without it: {Pè mí lọ́jọ́ Ẹtì láago mẹ́rin ọ̀sán}.', 'Tell her also whose clock you mean, because four in the afternoon in Lagos is ten in the morning in New York.', 'For another day, put <a href="../days/#names">its name</a> after {lọ́jọ́}. For tomorrow you say only <a href="../days/#days">{lọ́la}</a>.'], q: 'The telephone call is our own.' }
];
const TOC = ['Read the clock', 'Say the part of the day', 'Before there were clocks', 'Do this before that', 'Too early, too late', 'Whose clock?'], NAV = ['Clock', 'Light', 'Cock', 'Before', 'Late', 'Call'];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'telling-time/', title = 'What time is it? Telling the time in Yorùbá';
const desc = 'Aago mélòó ló lù? What time is it? Read a clock in Yorùbá, and say whether it is three in the afternoon or three at night.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['aago', 'ìṣẹ́jú', 'àárọ̀', 'ọ̀sán', 'alẹ́', 'òru'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'What time is it?', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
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
<section class="answer ask">
<p class="aloud">${prose('{Aago mélòó ló lù?}')}</p>
<p>What time is it?</p>
</section>
<div class="first-wall" id="three">${moments('three', M.three)}</div>
<div class="answer quick"><p><a href="../days/">Which day?</a></p></div>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map((a, i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a></li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...NAV].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../days/">Which day? Meeting somebody in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../when/">When something happens, in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, clock: CLOCK, set: SET, sky: SKY, hours: SKYHOURS, call: CALL, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(open)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/telling-time/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

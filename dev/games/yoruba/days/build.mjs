// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/time-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/days/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/days/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, X, cut, k, s, sent, line, row, made, J, prose, moments, cloths, grown, grows, plain, block, known, tells } = kit('time-forms.md');
// ---- the first picture: a path with five days on it. order: today, tomorrow, the day after, and then the two behind him
const PATH = [
  sent('fd574be3', 'I arrived today.', ['today', 'it is that', 'I', 'arrived']),
  sent('463df2e7', 'I will go to the market tomorrow.', ['I will', 'go', 'to', 'market', 'tomorrow']),
  line('Màá lọ rí ọ̀rẹ́ mi lọ́túnla', 'I will go and see my friend the day after tomorrow.', 'I will', 'go', 'see', 'friend', 'my', 'the day after tomorrow'),
  line('Mo rí ajá rẹ níjẹta', 'I saw your dog the day before yesterday.', 'I', 'saw', k('aja_dog', 'dog', 'ajá'), 'your', 'the day before yesterday'),
  sent('1d0cfb91', 'I met my friend yesterday.', ['I', 'met', 'friend', 'my', 'on', 'yesterday'])
];
const PATH_P = [
  ['{òní} is “today”. It comes first here, with {ni} behind it, because the day is what matters: he arrived today, and not on another day. <a href="../first/">There is a page about putting a word first.</a>'],
  ['This is the sentence from above. In front of a day you usually say {ní}, “on”. {ní} and {ọ̀la} run together: the vowel of {ní} is lost, its {n} turns into {l}, and its high tone moves on to the next vowel. That makes {lọ́la}. {màá} is “I will”.'],
  ['{ọ̀túnla} is “the day after tomorrow”. With {ní} it becomes {lọ́túnla}, just as {ọ̀la} became {lọ́la}.'],
  ['{ìjẹta} is “the day before yesterday”. With {ní} it becomes {níjẹta}. In front of an {i} the {n} stays, so there is no {l} this time.', 'The word has {ẹ̀ta} in it, although English would say “two days ago”. Yorùbá counts today as the first day, yesterday as the second, and the day before yesterday as the third. <a href="../counting/#days">Count the days with her on the numbers page.</a>'.replace('{ẹ̀ta}', 'the number three')],
  ['{àná} is “yesterday”. In the recording {ní} and {àná} are said one after the other. Most of the time they run together: {lánàá}. Two things happen. In front of any vowel except {i}, the {n} of {ní} turns into {l}. The high tone of {ní} takes the place of the low tone on {àná}, and that low tone moves on to the next vowel, which is why there are two vowels at the end. “Today” becomes {lónìí} in the same way. {pàdé} can mean “meet” or “met”, because a Yorùbá verb does not change for the past. The word for yesterday is what tells you.']
].map((p, i) => ({ key: i, rows: [PATH[i]], p }));
// ---- one day
const SKY = [
  sent('7cc1c3b4', 'The farmer went to his farm in the morning.', ['farmer', 'the', 'went', 'to', 'farm', 'his', 'in', 'morning']),
  sent('b2cc02bb', 'The sun is usually hot in the afternoon.', ['sun', 'usually', 'is', 'hot', 'in', 'afternoon']),
  line('Ọjọ́ ti rọ̀', 'It is getting late.', k('ojo_day', 'day', 'ọjọ́'), 'has', k('ro_soft', 'become soft', 'rọ̀')),
  sent('e5e8300a', 'Father arrived home in the evening.', ['father', 'arrived', 'home', 'in', 'evening']),
  sent('a8d2c7a3', 'The dog is always barking at night.', ['dog', 'the', 'usually', 'is', 'barking', 'at', 'night'])
];
const SKY_P = [
  ['Morning is {òwúrọ̀} or {àárọ̀}. The {ní} in front of it is the one that you met on the path.'],
  ['{ọ̀sán} is the middle of the day and the afternoon.'],
  ['{rọ̀} means to become soft. The sentence says that the day has become soft, because the strong heat of the afternoon is over. The same {rọ̀} is in {ìrọ̀lẹ́}, late afternoon or early evening.'],
  ['{alẹ́} begins when it gets dark. It covers the evening and the part of the night when people are still awake.'],
  ['The middle of the night, when everybody is asleep, is {òru}.']
].map((p, i) => ({ key: i, rows: [SKY[i]], p }));
// ---- the clock
const C = s('aago', 'clock'), NI = k('ni_to_be', 'it is', 'ni'), PAST = s('kọjá', 'passes'), SHORT = s('ku', 'is short of'), MIN = s('ìṣẹ́jú', 'minute'), TEN = s('mẹ́wàá', 'ten'), HALF = s('ààbọ̀', 'half'), H = { 3: ['mẹ́ta', 'three'], 4: ['mẹ́rin', 'four'], 5: ['márùn-ún', 'five'], 6: ['mẹ́fà', 'six'] }, hour = (n) => s(H[n][0], H[n][1]), AAGO = { ...C, yo: 'Aago' };
const at = (h, m) => { const [a, b] = [H[h][1], H[h + 1]?.[1]]; const r = m === 0 ? row(`It is ${a} o’clock.`, AAGO, hour(h), NI) : m === 10 ? row(`It is ten past ${a}.`, AAGO, hour(h), PAST, MIN, TEN) : m === 30 ? row(`It is half past ${a}.`, AAGO, hour(h), HALF) : row(`It is ten to ${b}.`, AAGO, hour(h + 1), SHORT, MIN, TEN); s(r.words.map((w) => w.yo).join(' '), ''); return r; };
const CLOCK = [at(3, 0), at(3, 10), at(3, 30), at(3, 50), at(4, 0)];
const CLOCK_P = [
  ['{aago} is the clock. It is a short way of saying {agogo}, a bell, and the question about the time still asks how often it has struck: {Aago mélòó ló lù?}'],
  ['{kọjá} is to pass, and you can also use it for walking past a house. The sentence says that the clock has passed three by ten minutes.'],
  ['{ààbọ̀} is a half, so this is “three o’clock and a half”.'],
  ['In the second half of the hour you name the next hour, as in English. {ku} says how much is still missing: ten minutes are missing before it is four.'],
  ['On the full hour you only need {ni}, “it is”, after the number.']
].map((p, i) => ({ key: i, rows: [CLOCK[i]], p }));
const bare = (r) => ({ en: '', words: r.words.map((w) => ({ ...w, en: '' })) }), SET = [[3, 30], [3, 50], [4, 10], [5, 0], [5, 30], [5, 50]].map(([h, m]) => ({ at: h * 60 + m, row: bare(at(h, m)), en: at(h, m).en }));
// ---- pictures
const again = 'Touch it to do it again', day = k('ojo_day', 'day', 'ọjọ́');
const M = {
  week: [
    { t: 'Monday', pic: 'aje', act: 'Pay for the yams', undo: again, row: line('Ọjọ́ Ajé', 'Monday', day, 'trade, wealth'), p: ['The day of trade. People also say {Mọ́ńdè}, from English, or {Àtìní}, which came through Hausa from Arabic.'] },
    { t: 'Tuesday', pic: 'isegun', act: 'Help him pull', undo: again, row: line('Ọjọ́ Ìṣẹ́gun', 'Tuesday', day, 'victory'), p: ['The day of victory. Also {Túsìdeè} or {Àtàláátà}.'] },
    { t: 'Wednesday', pic: 'ru', act: 'Pull the tablecloth away', undo: again, row: made(row('', day, s('rú', 'to upset')), 'Ọjọ́rú', 'Wednesday'), p: ['The day on which things get upset. Also {Wẹ́sìdeè} or {Àlàrùba}.'] },
    { t: 'Thursday', pic: 'bo', act: 'Bring her in', undo: again, row: made(row('', day, s('bọ̀', 'to arrive')), 'Ọjọ́bọ̀', 'Thursday'), p: ['Wiktionary reads it as the day that somebody or something arrives. One textbook says that it is the day of sacrifice, and Rowlands that it is the day of creation. Also {Tọ́sìdeè} or {Àlàmísì}.'] },
    { t: 'Friday', pic: 'eti', act: 'Pull the box open', undo: again, row: line('Ọjọ́ Ẹtì', 'Friday', day, 'it cannot be done'), p: ['{ẹtì} is something that cannot be done or does not work out, like opening this box. Many people say {Jímọ́ọ̀}, the day of the Friday prayers, or {Fúráìdeè}.'] },
    { t: 'Saturday', pic: 'abameta', act: 'Bring the third one over', undo: again, row: line('Ọjọ́ Àbámẹ́ta', 'Saturday', day, 'three ideas'), p: ['{àbá} is an idea that you put to other people, and {mẹ́ta} is three. Also {Sátidé}.'] },
    { t: 'Sunday', pic: 'aiku', act: 'Pull the shoot up', undo: again, row: line('Ọjọ́ Àìkú', 'Sunday', day, 'not dying'), p: ['{kú} is to die. {àì} in front of a verb means “not”, so {àìkú} is not dying. In the picture the tree was cut down, but it is still alive and grows again. Also {Sánńdè}, or {ọjọ́ Ìsinmi}, the day of rest.', 'You can hear it at the end of this: [[Àbúrò ìyá obìnrin mi wá sí ilé wa ní ọjọ́ Àìkú.|ex:d7a79b11]] “My mother’s younger sister visited our house on Sunday.”'] }
  ],
  pass: [
    { t: 'Last year', pic: 'passes', act: 'Let the lorry go past him', undo: again, row: line('lọ́dún tó kọjá', 'last year', k('lodun_in_year', 'in the year', 'lọ́dún'), 'that', PAST), p: ['{tó kọjá} means “that has passed”, so this is “in the year that has passed”. It is the same {kọjá} as in “ten past three”.', '[[Mo lọ sí ìlú Ìbàdàn lọ́dún tó kọjá.|ex:c0c11331]] “I travelled to Ibadan last year.”', '[[Bàbá mi ra alùpùpù tuntun ní ọ̀sẹ̀ tó kọjá.|ex:9a166022]] “My father bought a new motorcycle last week.”'] },
    { t: 'Next year', pic: 'comes', act: 'Let the other lorry come', undo: again, row: line('lọ́dún tó ń bọ̀', 'next year', k('lodun_in_year', 'in the year', 'lọ́dún'), 'that', 'is', 'coming'), p: ['{tó ń bọ̀} means “that is coming”, so this is “in the year that is coming”. Next week is {lọ́sẹ̀ tó ń bọ̀}.'] }
  ],
  again: [
    { t: 'Every day', pic: 'water', act: 'Pull the jug from day to day', undo: again, row: sent('3c74ac1d', 'You should drink water every day.', ['it', 'is right', 'that', 'you', 'drink', 'water', 'every day']), p: ['{ojúmọ́} is a day, and {ojoojúmọ́} is every day. To say “every” with a word for time, you repeat the beginning of the word: {ọ̀sẹ̀} is a week and {ọ̀sọ̀ọ̀sẹ̀} is every week, {ọdún} is a year and {ọdọọdún} is every year.'] },
    { t: 'Twice a day', pic: 'teeth', act: 'Let the sun go down', undo: again, row: sent('465d0445', 'We need to brush our teeth twice daily.', ['we', 'must', 'always', 'wash', 'tooth', 'our', 'twice', 'in a day']), p: ['{lẹ́ẹ̀mejì} is “twice”, and {lójúmọ́} is “in a day”.'] }
  ],
  order: [
    { t: 'After', pic: 'rainbow', act: 'Pull the rain away', undo: again, row: sent('88e8cd1e', 'We saw a rainbow in the sky after the rain.', ['we', 'saw', 'rainbow', 'in', 'sky', 'after', 'rain']), p: ['{lẹ́yìn} means “after” when you talk about time and “behind” when you talk about a place.'] },
    { t: 'Before', pic: 'hug', act: 'Bring him to his sister', undo: again, row: sent('3b869578', 'He hugged his sister before leaving.', ['he', 'hugged', 'sister', 'his', 'that', 'he', 'then', 'left']), p: ['“Before he left” is {kí ó tó lọ}. The {ó} in the middle is “he” or “she”: you have to say who does the next thing.'] }
  ],
  late: [
    { t: 'Too late', pic: 'late', act: 'Walk him to the market', undo: again, row: line('Ó ti pẹ́ jù', 'It is too late.', 'it', 'has', 'taken long', 'too'), p: ['{pẹ́} is to take a long time, and {jù} after it means “too much”. He took too long, and the market is closed.'] },
    { t: 'Too early', pic: 'early', act: 'Walk him to the market', undo: again, row: line('Ó ti yá jù', 'It is too early.', 'it', 'has', k('ya_ready', 'been quick', 'yá'), 'too'), p: ['{yá} is to be quick, and also to be ready. Without {jù} the sentence means that it is time to start or to go: {Ó ti yá!}'] }
  ],
  birth: [
    { t: 'The birthday', pic: 'cake', act: 'Light the candles', undo: again, row: sent('58abe23a', 'I remember my birthday.', ['I', 'remember', 'day', 'birth', 'my']), then: line('Ẹ kú ọjọ́ ìbí', 'Happy birthday!', 'you', 'greetings', 'day', 'birth'), p: ['A birthday is the day of birth, {ọjọ́ ìbí}. “Happy birthday” uses {kú}, like many other greetings. {ẹ} is for somebody older or for several people. To one friend you leave it out. <a href="../greetings/">The greetings page explains {kú}.</a>'] }
  ],
  sayings: [
    { t: 'The bat', pic: 'bat', act: 'Pull the sun down', undo: again, row: line('Bí alẹ́ kò lẹ́ òòbẹ̀ kì í fò', 'If night does not fall, the bat does not fly.', 'if', 'night', 'not', 'falls', 'bat', 'not', 'ever', 'flies'), p: ['It means that everything has its proper time, and that you cannot hurry it.'] },
    { t: 'The cock', pic: 'cock', act: 'Pull the sun up', undo: again, row: line('Àkùkọ ọ́ kọ ọ̀lẹ ẹ́ pòṣé', 'The cock crows, and the lazy one hisses.', 'cock', '', 'crows', 'lazy one', '', 'hisses'), p: ['{pòṣé} is to hiss through your teeth because something annoys you. {ọ́} and {ẹ́} are not words with a meaning of their own. In Yorùbá the voice goes up at the end of the subject, just before the verb, and here that is written as an extra vowel.'] },
    { t: 'The crooked moon', pic: 'moon', act: 'Lift him up to the moon', undo: again, row: line('Òṣùpá lé a ní kò gún', 'The moon comes out, and we say it is not straight.', k('osupa_moon', 'moon', 'òṣùpá'), 'appears', 'we', 'say', 'not', 'straight'), then: line('ẹni tọ́wọ́ ẹ̀ ẹ́ bá to kó tún un ṣe', 'Whoever can reach it may put it right.', 'the person', 'whose hand', 'his', '', 'if', 'reaches', 'should', 'again', 'it', 'make'), p: ['You say this to somebody who complains about a thing that nobody can change.'] }
  ]
};
const HISTORY = {
  ana: J(k('ana_yesterday', 'yesterday', 'àná'), [s('à', ''), k('na_spend', 'to spend', 'ná')], [1]),
  ojumo: J(s('ojúmọ́', 'day, daybreak'), [k('oju_eye', 'face', 'ojú'), k('mo_clean', 'to be clean', 'mọ́')], [3]),
  idaji: J(s('ìdájí', 'before dawn'), [s('ì', ''), s('dá', 'alone'), s('jí', 'to wake up')], [1, 3]),
  lale: grown(k('lale_at_night', 'at night', 'lálẹ́'), [s('ní', 'at'), k('ale_evening', 'night', 'alẹ́')], [0, 2, 3, 4], 'The “í” of {ní} drops out, and its high tone moves to the “a”. The “n” turns into “l”.', { 1: 1 }),
  iseju: J(s('ìṣẹ́jú', 'minute'), [s('ì', ''), s('ṣẹ́jú', 'to blink')], [1])
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
// ---- the twelve months as they are in the dictionary
const YEAR = [['January', 'seere_january'], ['February', 'erele_february'], ['March', 'erena_march'], ['April', 'igbe_april'], ['May', 'ebibi_may'], ['June', 'okudu_june'], ['July', 'agemo_july'], ['August', 'ogun_august'], ['September', 'owewe_september'], ['October', 'owawa_october'], ['November', 'beelu_november'], ['December', 'ope_december']].map(([en, id]) => [en, k(id, en).yo, id]);
const months = `<div class="answer"><div class="names pairs months"><table><tbody>
${YEAR.map(([en, yo, id]) => `<tr><td>${en}</td><td>${prose(`[[${yo}|kit:${id}]]`)}</td></tr>`).join('\n')}
</tbody></table></div></div>`;
const PAGE = [
  { part: 1, h: 'Seven days, and what their names say' },
  { id: 'week', at: [moments('week', M.week)], after: ['These seven names are the ones that are taught, written and sung. In 1969 Rowlands wrote that not many people used them, and today you will hear them side by side with the names from English and Arabic.', 'Before there was a week of seven days there was the market week. Its markets are four days apart, and it is called a week of five, because the first market day is counted again at the end: {lọ́rọọrún}, every five days.'], q: 'The meanings are from Wiktionary, Yorùbá Yé Mi and Rowlands’ Teach Yourself Yoruba. The market week is described by A. B. Ellis (1894) and Samuel Johnson (1897).' },
  { part: 2, h: 'Morning, afternoon and night' },
  { id: 'day', at: [look('sky', 'role="group" aria-label="A house, a farm, and the sun that you can pull along"'), tells('sky-tells', SKY_P)] },
  { id: 'when', h: 'In the morning, at night', before: ['In these recordings {ní} and the time are said as two words. Most of the time people run them together:'], at: [grows(HISTORY, 'lale')], after: ['So you hear {lálẹ́}, at night, and {lóru}, in the middle of the night. “In the morning” is {láàárọ̀} and “in the afternoon” is {lọ́sàn-án}. These two get one vowel more, as {lánàá} did: the low tone at the beginning of {àárọ̀} and {ọ̀sán} moves onto the high vowel after it, and that vowel is then written twice.', 'The greeting changes with the sun as well. <a href="../greetings/">Good morning, good afternoon and good night are on the greetings page.</a>'] },
  { part: 3, h: 'What time is it?' },
  { id: 'clock', at: [look('clock', 'role="group" aria-label="A clock with a hand that you can pull"'), tells('clock-tells', CLOCK_P)], after: ['You can ask in two ways. {Aago mélòó ló lù?} How many has the clock struck? {Kí ni aago wí?} What does the clock say?'], q: 'From Rowlands, Yorùbá Yé Mi and Wiktionary.' },
  { part: 4, h: 'Last year, next year, every day' },
  { id: 'pass', at: [moments('pass', M.pass)] },
  { id: 'again', at: [moments('again', M.again)] },
  { part: 5, h: 'Before, after, too late' },
  { id: 'order', at: [moments('order', M.order)] },
  { id: 'late', at: [moments('late', M.late)] },
  { part: 6, h: 'The year' },
  { id: 'birth', at: [moments('birth', M.birth)] },
  { id: 'months', h: 'The months', before: ['Touch a name to hear it. {oṣù} is a month and also the new moon.'], at: [months], after: ['The old year begins in June. In July there is the festival of {Agẹmọ}, and in August there are many festivals for {Ògún}. Rowlands wrote in 1969 that these names were not in common use, and you will find them spelled in several ways.'] },
  { part: 7, h: 'What people say, and some older words' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], after: ['There is also a proverb about how to treat time: {Ìgbà tí a bá dóko làárọ̀ ẹni}, “the time at which you get to your farm is your morning”. Owomoyela explains that you should use time as it suits you and not be its slave.'], q: 'Numbers 846, 1973, 1156 and 1008 in Oyekan Owomoyela’s collection of proverbs.' },
  { id: 'inside', h: 'Yesterday, daybreak and minute', before: ['You have already used three of these four words on this page.'], how: 'Lift a cloth, then touch an old word.', at: [cloths('ana', 'ojumo', 'idaji', 'iseju')], after: ['{àná}, yesterday, has {ná} in it, “to spend”, which is also the verb for spending money: yesterday is time that has been spent. {ojúmọ́} is daybreak, when the face of the day becomes clean. {ìdájí} is the last part of the night, when somebody who wakes up is awake alone. {ìṣẹ́jú}, a minute, comes from {ṣẹ́jú}, to blink.'], q: 'These explanations are from Wiktionary.' },
  { part: 8, h: 'Set the clock', p: ['This time there is no English. Read the time on the boards, and pull the long hand until the clock shows it.'] },
  { id: 'gate', at: [look('set', 'role="group" aria-label="A clock to set, and a time in Yorùbá"'), `<div class="answer"><p class="says" id="set-says" aria-live="polite"></p><button type="button" class="next" id="set-next" hidden>Next</button></div>`] }
];
const WEEK = [['Monday', 'Ọjọ́ Ajé', 'Mọ́ńdè'], ['Tuesday', 'Ọjọ́ Ìṣẹ́gun', 'Túsìdeè'], ['Wednesday', 'Ọjọ́rú', 'Wẹ́sìdeè'], ['Thursday', 'Ọjọ́bọ̀', 'Tọ́sìdeè'], ['Friday', 'Ọjọ́ Ẹtì', 'Jímọ́ọ̀'], ['Saturday', 'Ọjọ́ Àbámẹ́ta', 'Sátidé'], ['Sunday', 'Ọjọ́ Àìkú', 'Sánńdè']];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>The days of the week</h2><p>Every day has a Yorùbá name, and beside it one that came from English or Arabic. What the Yorùbá names say is in part 1. People often type all these words without the marks: oni, ana, ola, ojo.</p></div>
<div class="names pairs">
<table><thead><tr><th></th><th>In Yorùbá</th><th>Also said</th></tr></thead><tbody>
${WEEK.map(([en, a, b]) => `<tr><td>${en}</td><td>${prose(`{${a}}`)}</td><td>${prose(`{${b}}`)}</td></tr>`).join('\n')}
</tbody></table>
</div>
</section>`;
const TOC = [['Seven days, and what their names say:', 'trade, victory, a tablecloth.', 'Week'], ['Morning, afternoon and night:', 'a farmer, the sun and a dog.', 'Day'], ['What time is it?', 'Pull the hand of the clock.', 'Clock'], ['Last year, next year, every day:', 'two lorries and a jug of water.', 'Pass'], ['Before, after, too late:', 'rain, a hug and a closed market.', 'Before'], ['The year:', 'a birthday and twelve months.', 'Year'], ['What people say, and some older words:', 'a bat, a cock and a crooked moon.', 'Say'], ['Set the clock:', 'six times to read, without English.', 'Set']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'days/', title = 'Days and time in Yorùbá';
const desc = 'Today is òní, yesterday is àná, tomorrow is ọ̀la. The seven days of the week and what their names mean, telling the time, and the months, in pictures you can pull.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['òní', 'àná', 'ọ̀la', 'ọjọ́', 'aago'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Days and time', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: òní, àná, ọ̀la</title>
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
<p>${prose('Today is {òní}, yesterday is {àná} and tomorrow is {ọ̀la}. Now listen for “tomorrow” in a sentence.')}</p>
<p class="aloud">${prose('[[Màá lọ sí ọjà lọ́la.|ex:463df2e7]]')}</p>
<p>I will go to the market tomorrow.</p>
<p>${prose('It is the last word, but it is {lọ́la} and not {ọ̀la}. Where does the {l} come from? Pull the boy along the path to tomorrow.')}</p>
</section>
<div class="look first-wall" data-scene="path" role="group" aria-label="A boy on a path with five days on it, whom you can pull along, and a sentence"></div>
${tells('path-tells', PATH_P)}
NAMES
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>If you want the words you will use every day, begin with the first three parts.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../counting/">Numbers in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../first/">The important word first in Yorùbá</a> <a href="../doing/">Bring, take, give in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, path: PATH, sky: SKY, clock: CLOCK, set: SET, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(open)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/days/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

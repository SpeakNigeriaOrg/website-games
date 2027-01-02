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
  ['{aago} is the clock, and <a href="../describing/#part-3">{ni} at the end is “it is”</a>.'],
  ['{kọjá} is “to pass”. The clock has passed three by ten minutes. {ìṣẹ́jú} is a minute.'],
  ['{ààbọ̀} is “a half”.'],
  ['{ku} says how much is still missing. Ten minutes are missing, and then it is four.'],
  ['On the full hour the clock strikes. You say the number and {ni}.']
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
  ['Six in the morning is {aago mẹ́fà àárọ̀}. Morning is {àárọ̀} or {òwúrọ̀}.'],
  ['Twelve noon is {aago méjìlá ọ̀sán}. {ọ̀sán} is the middle of the day and the afternoon. '+'<a href="../when/#again">{máa ń} says that something is usually so.</a>'],
  ['{rọ̀} is “to become soft”, and <a href="../when/#done">{ti} says that it has happened</a>: the strong heat has gone out of the day. Six in the early evening is {aago mẹ́fà ìrọ̀lẹ́}, and {ìrọ̀lẹ́} has the same {rọ̀} in it.'],
  ['Ten in the evening is {aago mẹ́wàá alẹ́}. {alẹ́} begins when it gets dark and lasts until people sleep.'],
  ['Two at night is {aago méjì òru}. {òru} is the middle of the night, when people are asleep.']
].map((p, i) => ({ key: i, rows: [SKY[i]], p }));
const SKYHOURS = [[6, 'aago mẹ́fà àárọ̀'], [12, 'aago méjìlá ọ̀sán'], [18, 'aago mẹ́fà ìrọ̀lẹ́'], [22, 'aago mẹ́wàá alẹ́'], [26, 'aago méjì òru']].map(([h, yo]) => ({ h, yo: s(yo, '').yo }));
// ---- the call: the hour in Lagos, and in New York in January, six hours behind
const CALL = [[8, 'aago mẹ́jọ àárọ̀', 'aago méjì òru', 'Eight in the morning in Lagos is two at night in New York. Your aunt is up, and you were asleep.'], [12, 'aago méjìlá ọ̀sán', 'aago mẹ́fà àárọ̀', 'Noon in Lagos is six in the morning in New York. You are just getting up.'], [16, 'aago mẹ́rin ọ̀sán', 'aago mẹ́wàá àárọ̀', 'Four in the afternoon in Lagos is ten in the morning in New York. You are both awake.'], [22, 'aago mẹ́wàá alẹ́', 'aago mẹ́rin ọ̀sán', 'Ten in the evening in Lagos is four in the afternoon in New York. You are awake, and your aunt is going to bed.']].map(([h, a, b, en]) => ({ h, lagos: s(a, '').yo, york: s(b, '').yo, en }));
const C3 = { ...C, yo: 'aago' }, three = (yo, en) => row(en, C3, hour(3), yo);
const M = {
  three: [
    { t: 'Afternoon', pic: 'threeday', act: 'Pull the rope', undo: again, row: three(s('ọ̀sán', 'afternoon'), 'three in the afternoon'), p: ['{aago mẹ́ta} is “three o’clock”. {ọ̀sán} is the afternoon, when the sun is hot.'] },
    { t: 'Night', pic: 'threenight', act: 'Pull the rope', undo: again, row: three(s('òru', 'night'), 'three at night'), p: ['{òru} is the night, when people are asleep.'] }
  ],
  cock: [{ t: '', pic: 'cock', act: 'Pull the sun up', undo: again, row: line('Àkùkọ ọ́ kọ ọ̀lẹ ẹ́ pòṣé', 'The cock crows, and the lazy one hisses.', 'cock', '', 'crows', 'lazy one', '', 'hisses'), p: [] }],
  nights: [{ t: '', pic: 'nights', act: 'Pull the moon across', undo: again, row: line('lóru ìjẹta mọ́jú àná', 'in the night from Sunday to Monday', 'at night', 'two days ago', 'till morning', k('ana_yesterday', 'yesterday', 'àná')), p: [] }],
  before: [
    { t: 'Before you eat', pic: 'rice', act: 'Bring his mother in', undo: again, row: line('Kí o tó jẹun', 'Before you eat!', 'that', 'you', 'first', 'eat'), then: line('Ó ti pẹ́ jù', 'It is too late.', 'it', 'has', 'taken long', 'too'), p: ['His mother calls from the door: wash your hands before you eat. When she gets to him with the water, he has swallowed three spoonfuls of rice.', '{Ọmọ tó mọwọ́ọ́ wẹ̀ á bágbà jẹ.} “A child who knows how to wash his hands will eat with the elders.” It is about good manners of every kind. The boy washes his hands now, and then he may finish his rice.'] },
    { t: 'Before he left', pic: 'hug', act: 'Bring him to his sister', undo: again, row: sent('3b869578', 'He hugged his sister before leaving.', ['he', 'hugged', 'sister', 'his', 'that', 'he', 'first', 'left']), p: ['Here {ó} stands in the middle, “he”, because he is the one who leaves.'] },
    { t: 'After', pic: 'rainbow', act: 'Pull the rain away', undo: again, row: sent('88e8cd1e', 'We saw a rainbow in the sky after the rain.', ['we', 'saw', 'rainbow', 'in', 'sky', 'after', 'rain']), p: ['{lẹ́yìn} is “after”, and for a place it is “behind”. The rain went first.'] }
  ],
  late: [
    { t: 'Too late', pic: 'late', act: 'Walk him to the market', undo: again, row: line('Ó ti pẹ́ jù', 'It is too late.', 'it', 'has', 'taken long', 'too'), p: ['{pẹ́} is to take a long time, and {jù} is “too much”. The market is closed.'] },
    { t: 'Too early', pic: 'early', act: 'Walk him to the market', undo: again, row: line('Ó ti yá jù', 'It is too early.', 'it', 'has', k('ya_ready', 'been quick', 'yá'), 'too'), p: ['{yá} is to be quick, and to be ready. Without {jù} the sentence says that it is time to go: {Ó ti yá.} <a href="../when/#done">{ti} is there because it is already so.</a>'] }
  ],
  stew: [
    { t: 'Come late', pic: 'watery', act: 'Hold out your bowl', undo: again, row: line('Ẹni tí ó bá pẹ́ lẹ́yìn ni à ń yọ́ omi ọbẹ̀ dè', 'Whoever comes late gets the watery end of the stew.', 'person', 'who', 'he', 'if', 'is late', 'behind', 'is', 'we', 'are', 'keeping', 'water', 'stew', 'for'), p: ['The people who came first have had the fish and the thick part. Water is left.'] },
    { t: 'Eat at once', pic: 'hot', act: 'Lift the spoon', undo: again, row: line('A kì í fi ìkánjú lá ọbẹ̀ gbígbóná', 'Nobody eats scalding stew in a hurry.', 'we', 'not', 'ever', 'with', 'haste', 'lick', 'stew', 'hot'), p: ['You ran, and you have your bowl. It has just come off the fire, so you have to wait after all. <a href="../when/#never">{kì í} says that something is never done.</a>'] }
  ],
  y1905: tale('y1905', 'Push the long hand back', 'The hands have gone back by almost fourteen minutes. The sun stands where it stood.'),
  ring: [{ t: '', pic: 'ring', act: 'Pick up the phone', undo: again, row: line('Ẹ pè mí lọ́jọ́ Ẹtì láago mẹ́rin ọ̀sán', 'Call me on Friday at four in the afternoon.', 'you', 'call', 'me', 'on the day', 'Friday', 'at the hour', 'four', 'afternoon'), p: [] }]
};
const HISTORY = {
  iseju: joined(s('ìṣẹ́jú', 'minute'), [s('ì', ''), s('ṣẹ́jú', 'to blink')], 'With {ì} in front, a verb can become the name of a thing. A minute is a blink.'),
  lale: grown(k('lale_at_night', 'at night', 'lálẹ́'), [s('ní', 'at'), k('ale_evening', 'night', 'alẹ́')], [0, 2, 3, 4], 'The “í” of {ní} drops out, and its high tone moves to the “a”. The “n” turns into “l”.', { 1: 1 }),
  laaro: joined(s('láàárọ̀', 'in the morning'), [s('ní', 'at'), s('àárọ̀', 'morning')], 'The high tone of {ní} takes the place of the low tone at the beginning of {àárọ̀}. The low tone moves on to the next vowel.'),
  idaji: joined(s('ìdájí', 'before dawn'), [s('ì', ''), s('dá', 'alone'), s('jí', 'to wake up')], 'In the last dark part of the night, somebody who wakes up is awake alone.'),
  ojumo: joined(s('ojúmọ́', 'daybreak, day'), [k('oju_eye', 'face', 'ojú'), k('mo_clean', 'to be clean', 'mọ́')], 'At daybreak the face of the day becomes clean.')
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const story = (key) => `<div class="moments" id="m-${key}"><div class="look" data-scene="tale" data-key="${key}"></div></div>`;
const TIMES = [['àárọ̀, òwúrọ̀', 'morning', 'aago mẹ́fà àárọ̀', '6 a.m.'], ['ọ̀sán', 'midday and afternoon', 'aago mẹ́rin ọ̀sán', '4 p.m.'], ['ìrọ̀lẹ́', 'early evening', 'aago mẹ́fà ìrọ̀lẹ́', '6 p.m.'], ['alẹ́', 'evening and night', 'aago mẹ́wàá alẹ́', '10 p.m.'], ['òru', 'the middle of the night', 'aago méjì òru', '2 a.m.']];
const times = `<div class="names pairs"><table><thead><tr><th>Word</th><th>The news says</th></tr></thead><tbody>
${TIMES.map(([a, b, c, d]) => `<tr><td>${a.split(', ').map((x) => prose(`{${x}}`)).join(', ')}<small>${b}</small></td><td>${prose(`{${c}}`)}<small>${d}</small></td></tr>`).join('\n')}
</tbody></table></div>`;
const PAGE = [
  { part: 1, h: 'Read the clock' },
  { id: 'clock', at: [look('clock', 'role="group" aria-label="A clock with a hand that you can pull"'), tells('clock-tells', CLOCK_P)], after: ['{aago} is a shorter way of saying {agogo}, a bell, and {lù} is to strike. So {Aago mélòó ló lù?} asks <a href="../counting/#ask">how many</a> times the bell has struck. For eleven and twelve o’clock you need <a href="../counting/#teens">the numbers after ten</a>.'] },
  { id: 'minute', at: [grows(HISTORY, 'iseju')], q: 'The ways of saying the time are from Rowlands’ Teach Yourself Yoruba, Yorùbá Yé Mi and Wiktionary.' },
  { id: 'gate', h: 'Practice: set the clock', before: ['Read the Yorùbá, and pull the long hand until the clock shows it.'], at: [look('set', 'role="group" aria-label="A clock to set, and a time in Yorùbá"'), `<div class="answer"><p class="says" id="set-says" aria-live="polite"></p><button type="button" class="next" id="set-next" hidden>Next</button></div>`] },

  { part: 2, h: 'Say the part of the day', p: ['The number on the clock does not say whether it is day or night. The word after the number does. Pull the sun and see how the word changes with the light.'] },
  { id: 'day', at: [look('sky', 'role="group" aria-label="A house, a farm, a clock, and the sun that you can pull along"'), tells('sky-tells', SKY_P), times], after: ['[[Oòrùn ti bọ̀.|ex:734fb10b]] “The sun has set.” After this it is {alẹ́}. The edges are not sharp: six o’clock can be {ìrọ̀lẹ́}, and seven is usually {alẹ́}. Look out of the window to see whether it is still light.', 'People also <a href="../greetings/#names">greet each other by the part of the day</a>, with one greeting for the morning and another for the afternoon.'], q: 'The times are from BBC Yorùbá and other Yorùbá news.' },
  { id: 'when', h: 'In the morning, at night', before: ['In the recordings about the farmer, the sun and Father, {ní} and the part of the day are said as two words, slowly. Most of the time people <a href="../joining/#high">run them together</a>:'], at: [grows(HISTORY, 'lale', 'laaro')], after: ['“At night” is {lálẹ́}, and “in the middle of the night” is {lóru}. “In the morning” is {láàárọ̀}, and “in the afternoon” is {lọ́sàn-án}. In these last two <a href="../joining/#today">the low tone</a> at the beginning of {àárọ̀} and {ọ̀sán} is still heard after the high one, so a vowel is written once more to carry it. {lánàá}, “yesterday”, has a longer vowel for the same reason.'], q: 'The joined forms are from Wiktionary, the FSI Basic Course, and proverbs in Oyekan Owomoyela’s collection.' },

  { part: 3, h: 'Before there were clocks', p: ['Nobody in the house has a clock, it is dark, and you have to be on the road by daybreak. Listen for <a href="../creatures/#morning">the cock, {àkùkọ}</a>.'] },
  { id: 'cock', at: [moments('cock', M.cock)], after: ['{pòṣé} is to hiss through your teeth because something annoys you. Whoever wants to sleep on does not like to be told that the night is over.', 'The cock was believed, too. An old proverb says that when a big cock crows at midnight, it settles the argument about what time it is. There are two words for what you see when you get up:'], more: [grows(HISTORY, 'idaji', 'ojumo')], q: 'The proverbs are in the collections of Oyekan Owomoyela and Samuel Crowther. The explanations of the two words are from Wiktionary.' },
  { id: 'nights', h: 'Which night do you mean?', before: ['“Monday night” in English can leave you wondering about two in the morning. In one of D. O. Fagunwa’s novels a traveller names two days: the one on which the night began, and the one on which it ended. It is Tuesday today.'], at: [moments('nights', M.nights)], after: ['{mọ́jú} is “until daybreak”. Newspapers write in the same way, when an election result comes in at night. {ìjẹta} is the day before yesterday, and <a href="../days/#count">it has a three in it</a>.'], q: 'The traveller is in Fagunwa’s Ìrìnkèrindò nínú Igbó Elégbèje.' },

  { part: 4, h: 'Do this before that', p: ['“Before” is {kí} and {tó}. Between the two you put the person who does the next thing.'] },
  { id: 'order', at: [moments('before', M.before)], after: ['In {Kí o tó jẹun} the person is {o}, you. It can also be a cock: {Kí àkùkọ tó kọ}, “before the cock crows”.'], q: '{Kí o tó jẹun} is what a mother calls out in the Yorùbá translation of Bayo Adebowale’s novel Out of His Mind. The proverb is in Oyekan Owomoyela’s collection. The boy with the unwashed hands is our own.' },

  { part: 5, h: 'Too early, too late' },
  { id: 'late', at: [moments('late', M.late)], after: ['To hurry somebody, say one of these:', '[[Jọ̀wọ́, tètè wá.|ex:3cf38c14]] “Please come quickly.”', '[[Yára wá síbí.|ex:dba39001]] “Hurry up and come here.”'] },
  { id: 'stew', h: 'What is the hurry? There is stew', at: [moments('stew', M.stew)], after: ['Each proverb is right for one of the two mistakes: the first is for somebody who takes too long, the second for somebody who cannot wait.', 'Travellers are given both kinds of advice as well. One person says: get up early. Another says: wait until it is light. Early is good for the journey, and light is good for the traveller, who has to see the road.'], q: 'The proverbs are in Oyekan Owomoyela’s collection.' },

  { part: 6, h: 'Whose clock?' },
  { id: 'y1905', h: '{aago abẹ́lé}: the clock at home', before: ['When a match is played in another country, a Yorùbá sports report gives the hour and adds {aago abẹ́lé}: {láago mẹ́rin ọ̀sán aago abẹ́lé}, at four in the afternoon by the clock of the place. {abẹ́lé} is “of the home”. {ogun abẹ́lé}, a war at home, is a civil war.', 'Lagos once had a home clock of its own. Noon was when the sun stood highest over Lagos. On 1 July 1905 all the clocks in the town were to go back by 13 minutes and 35 seconds, to agree with the time in Greenwich, in England.'], at: [story('y1905')], after: ['Now all of Nigeria has one clock, an hour ahead of Greenwich. For somebody in Lagos that is {aago abẹ́lé}. Somebody in New York has another one.'], q: '{aago abẹ́lé} is from a Yorùbá report on a football match. The change of 1905 was announced in the Lagos Weekly Record. The minutes and seconds are also in the time-zone database that telephones and computers use.' },
  { id: 'call', h: 'Your aunt rings from Lagos', before: ['You are in New York. It is January, and your telephone says 2 a.m. Your aunt asks {Aago mélòó ló lù?} You answer {Aago méjì òru.} Now she knows, by the last word, that you were asleep.', 'Lagos is six hours ahead. Move the time on until you are both awake.'], at: [look('call', 'role="group" aria-label="Two windows, one in Lagos and one in New York, and the time in each"'), '<div class="answer said"><p id="call-says" aria-live="polite"></p></div>'] },
  { id: 'ring', h: 'Arrange the next call', at: [moments('ring', M.ring)], after: ['{Ẹ} is for your aunt. To a friend you say {Pè mí lọ́jọ́ Ẹtì láago mẹ́rin ọ̀sán}, without it. Say also whose clock you mean: four in the afternoon in Lagos is ten in the morning in New York.', 'For another day, put <a href="../days/#names">its name</a> after {lọ́jọ́}, or say <a href="../days/#days">{lọ́la}</a> for tomorrow.'], q: 'The telephone call is our own.' }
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

// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/time-forms.md, which says where each
// form was copied from. All the prose of the page is in this file. The clock and the parts of the day are in ../telling-time/.
//   node dev/games/yoruba/days/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/days/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, sent, line, row, prose, moments, block, known, tells } = kit('time-forms.md');
const again = 'Touch it to do it again', day = k('ojo_day', 'day', 'ọjọ́'), tale = (pic, act, told) => [{ t: '', pic, act, undo: again, told, row: { en: '', words: [] } }];
// ---- part 1: four days. order: today, tomorrow, the day after, yesterday
const WALK = [
  sent('2a12f378', 'He did not go to school today.', ['did not', 'go', 'to', 'school', 'today']),
  sent('463df2e7', 'I will go to the market tomorrow.', ['I will', 'go', 'to', 'market', 'tomorrow']),
  line('Màá rí yín lọ́túnla', 'I will see you the day after tomorrow.', 'I will', 'see', 'you', 'the day after tomorrow'),
  sent('567b87e3', 'I went to greet my father’s younger sister yesterday.', ['I', 'went', 'greet', 'younger one', 'father', 'woman', 'my', 'yesterday'])
];
const WALK_P = [
  ['Today is {òní}. In a sentence <a href="../joining/#today">“on” is joined to the front of it</a>, so you say {lónìí}.', 'This sentence can be about a boy or a girl, because Yorùbá uses <a href="../first/#names">the same word for “he” and “she”</a>.'],
  ['Tomorrow is {ọ̀la}. “On” is joined to it in the same way, so in a sentence you say {lọ́la}. You have not gone yet, so the sentence begins with <a href="../when/#will">{màá}, “I will”</a>.'],
  ['The day after tomorrow is {ọ̀túnla}, so in a sentence you say {lọ́túnla}.'],
  ['Yesterday is {àná}, so in a sentence you say {lánàá}. Here {lọ} means “went”, although it meant “go” in the sentence about tomorrow. <a href="../when/#told">The verb itself does not change</a>, because the day word already tells your listener when.']
].map((p, i) => ({ key: i, rows: [WALK[i]], p }));
// ---- part 2: back to the dog
const COUNT = [
  row('Today is one.', k('oni_today', 'today', 'òní')),
  row('Yesterday is two.', k('ana_yesterday', 'yesterday', 'àná')),
  line('Mo rí ajá rẹ níjẹta', 'I saw your dog the day before yesterday.', 'I', 'saw', k('aja_dog', 'dog', 'ajá'), 'your', 'two days ago'),
  line('Mo rí ajá rẹ níjẹrin', 'I saw your dog three days ago.', 'I', 'saw', k('aja_dog', 'dog', 'ajá'), 'your', 'three days ago')
];
const COUNT_P = [
  ['Today is the first day of the count, so Tuesday is one.'],
  ['The day before it is Monday, so Monday is two.'],
  ['Sunday is three, and its name tells you so: {ìjẹta}, the day before yesterday, ends in <a href="../counting/#list">{ẹ̀ta}, “three”</a>. In English the same day is “two days ago”.'],
  ['Saturday is four, so its name, {ìjẹrin}, ends in {ẹ̀rin}, “four”. In English the same day is “three days ago”.']
].map((p, i) => ({ key: i, rows: [COUNT[i]], p }));
// ---- pictures
const meet = (yo, en, ...g) => line('Ẹ jẹ́ ká pàdé ' + yo, `Let us meet ${en}.`, 'you', 'let', 'us', 'meet', ...g), waited = sent('ab91a955', 'Greetings, thank you for waiting for me.', ['greetings', 'you', 'thanks', 'for', 'how', 'you', 'did', 'wait', 'for', 'me']);
const M = {
  see: [
    { t: 'Tomorrow', pic: 'see1', act: 'Walk to tomorrow', undo: again, row: sent('b4ee2e3c', 'Goodbye, mother, I will see you tomorrow.', ['', 'goodbye', 'mother', 'I will', 'see', 'you', 'tomorrow']), p: ['{yín} is “you” for your mother, or for several people. The day comes at the end: {lọ́la} is “tomorrow”.'] },
    { t: 'On Friday', pic: 'see3', act: 'Walk to Friday', undo: again, row: line('Màá rí yín lọ́jọ́ Ẹtì', 'I will see you on Friday.', 'I will', 'see', 'you', 'on the day', 'Friday'), p: ['{lọ́jọ́} is “on the day”, so any day’s name can follow it. <a href="#names">Here are the seven names.</a>'] },
    { t: 'Next week', pic: 'see7', act: 'Walk to next week', undo: again, row: line('Màá rí yín lọ́sẹ̀ tó ń bọ̀', 'I will see you next week.', 'I will', 'see', 'you', 'in the week', 'that', 'is', 'coming'), p: ['{ọ̀sẹ̀} is “week”, and {tó ń bọ̀} is “that is coming”, so next week is the week that is coming.'] }
  ],
  beasts: [{ t: '', pic: 'beasts', act: 'Bring her to the market', undo: again, row: line('lọ́jọ́ mẹ́sàn-án mẹ́sàn-án', 'every ninth day', 'on the day', 'nine', 'nine'), p: [] }],
  weeks: tale('weeks', 'Let four weeks go by', 'Four weeks have passed. The market was held on seven days, and one of them was a Sunday.'),
  ife: tale('ife', 'Carry the market to its next day', 'From Monday to the next Monday, counted from one to eight.'),
  pass: [
    { t: 'Last year', pic: 'passes', act: 'Let the lorry go past him', undo: again, row: sent('c0c11331', 'I travelled to Ibadan last year.', ['I', 'went', 'to', 'city', 'Ibadan', 'in the year', 'that', 'passed']), p: ['{tó kọjá} is “that has passed”, so last year is the year that has passed. It goes after “week” in the same way:', '[[Bàbá mi ra alùpùpù tuntun ní ọ̀sẹ̀ tó kọjá.|ex:9a166022]] “My father bought a new motorcycle last week.”'] },
    { t: 'Next year', pic: 'comes', act: 'Let the lorry come back', undo: again, row: line('lọ́dún tó ń bọ̀', 'next year', k('lodun_in_year', 'in the year', 'lọ́dún'), 'that', 'is', 'coming'), p: ['{tó ń bọ̀} is “that is coming”, so next year is the year that is coming, and next week is {lọ́sẹ̀ tó ń bọ̀}. The lorry in the picture comes back, because {bọ̀} is also the verb for coming back.'] }
  ],
  round: [
    { t: 'Month', pic: 'osu', act: 'Turn the moon', undo: again, row: row('The new moon, and a month', s('oṣù', 'month')), p: ['{oṣù} is the new moon. When the next new moon comes, a month has passed, so a month is called {oṣù} too.'] },
    { t: 'Year', pic: 'odun', act: 'Turn the year', undo: again, row: row('A festival, and a year', k('odun_year', 'year', 'ọdún')), p: ['{ọdún} is a festival. When the festival is held again, a year has passed, so a year is called {ọdún} too.'] }
  ],
  birth: [
    { t: 'Born', pic: 'grows', act: 'Let him grow up', undo: again, row: line('Wọ́n bí mi', 'I was born.', 'they', 'bore', 'me'), p: ['Word for word this is “they gave birth to me”. To say when, add the year: {Wọ́n bí mi ní ọdún 1993.} “I was born in 1993.”', 'For the day, the words are {ọjọ́ ìbí}: [[Mo rántí ọjọ́ ìbí mi.|ex:58abe23a]] “I remember my birthday.”'] },
    { t: 'How old?', pic: 'cake', act: 'Light the candles', undo: again, row: line('Ọmọ ọdún mélòó ni ọ́', 'How old are you?', 'child', 'year', 'how many', 'is', 'you'), then: line('Ọmọ ọdún márùn-ún ni mí', 'I am five years old.', 'child', 'year', 'five', 'is', 'I'), p: ['You ask this of a child, or of somebody your own age. {mélòó} asks <a href="../counting/#ask">how many</a>, so in the answer your number goes in its place: {Ọmọ ọdún márùn-ún ni mí}, “I am five years old”.'] }
  ],
  again: [{ t: '', pic: 'water', act: 'Pull the jug from day to day', undo: again, row: sent('3c74ac1d', 'You should drink water every day.', ['it', 'is right', 'that', 'you', 'drink', 'water', 'every day']), p: [] }],
  meet: [
    { t: 'The day after tomorrow', pic: 'meet2', act: 'Go and meet them', undo: again, row: meet('lọ́túnla', 'the day after tomorrow', 'day after tomorrow'), then: waited, p: ['You are speaking to two friends, so you say {Ẹ}, because <a href="../greetings/#meet">{Ẹ} is “you” for several people</a>.'] },
    { t: 'On Friday', pic: 'meet3', act: 'Go and meet her', undo: again, row: meet('lọ́jọ́ Ẹtì', 'on Friday', 'on the day', 'Friday'), then: waited, p: ['You are speaking to one person, but she is your aunt and older than you, so you say {Ẹ} to her too. For any other day, put its name after {lọ́jọ́}.'] }
  ]
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const story = (key) => `<div class="moments" id="m-${key}"><div class="look" data-scene="tale" data-key="${key}"></div></div>`;
const choose = (id, label, next) => `${look('choose', `data-key="${id}" role="group" aria-label="${label}"`)}\n<div class="answer said"><p id="${id}-says" aria-live="polite"></p>${next ? `<button type="button" class="next" id="${id}-next">${next}</button>` : ''}</div>`;
// ---- the twelve months as they are in the dictionary
const YEAR = [['January', 'seere_january'], ['February', 'erele_february'], ['March', 'erena_march'], ['April', 'igbe_april'], ['May', 'ebibi_may'], ['June', 'okudu_june'], ['July', 'agemo_july'], ['August', 'ogun_august'], ['September', 'owewe_september'], ['October', 'owawa_october'], ['November', 'beelu_november'], ['December', 'ope_december']].map(([en, id]) => [en, k(id, en).yo, id]);
const months = `<div class="answer"><div class="names pairs months"><table><tbody>
${YEAR.map(([en, yo, id]) => `<tr><td>${en}</td><td>${prose(`[[${yo}|kit:${id}]]`)}</td></tr>`).join('\n')}
</tbody></table></div></div>`;
const WEEK = [['Monday', 'Ọjọ́ Ajé', 'Mọ́ńdè'], ['Tuesday', 'Ọjọ́ Ìṣẹ́gun', 'Túsìdeè'], ['Wednesday', 'Ọjọ́rú', 'Wẹ́sìdeè'], ['Thursday', 'Ọjọ́bọ̀', 'Tọ́sìdeè'], ['Friday', 'Ọjọ́ Ẹtì', 'Jímọ́ọ̀'], ['Saturday', 'Ọjọ́ Àbámẹ́ta', 'Sátidé'], ['Sunday', 'Ọjọ́ Àìkú', 'Sánńdè']];
const names = `<div class="names pairs">
<table><thead><tr><th></th><th>In Yorùbá</th><th>Also said</th></tr></thead><tbody>
${WEEK.map(([en, a, b]) => `<tr><td>${en}</td><td>${prose(`{${a}}`)}</td><td>${prose(`{${b}}`)}</td></tr>`).join('\n')}
</tbody></table>
</div>`;
// ---- what each name says: the picture, what the reader does in it, the words
const SAYS = [
  ['aje', 'Pay for the yams', '{Ajé} is trade and wealth, and also the {òrìṣà} of trade. That is why people wish each other money on a Monday.'],
  ['isegun', 'Help him pull', '{ìṣẹ́gun} is victory, so on a Tuesday people wish each other victory.'],
  ['ru', 'Pull the tablecloth away', '{rú} is to upset or stir up, which is what happens to the things on this table.'],
  ['bo', 'Bring her in', '{bọ̀} is to arrive, so one dictionary reads the name as the day when somebody arrives. This is not certain, because two textbooks explain the name differently: one by sacrifice, the other by creation.'],
  ['eti', 'Pull the box open', '{Ẹtì} is something that cannot be done, like opening this box. That fits what kings and commanders believed in the wars of the nineteenth century: they thought Friday a bad day for an attack.'],
  ['abameta', 'Bring the third one over', '{àbá} is an idea that you put to other people, and {mẹ́ta} is three. The dictionary takes the name apart in this way, but we know of no story that says what the three ideas were.'],
  ['aiku', 'Pull the shoot up', '{kú} is to die, and {àìkú} is not dying. The tree in the picture was cut down, but it did not die, and now it grows again.']
];
const weekdays = `<ul class="weekdays">${SAYS.map(([pic, act, p], i) => `<li><div class="look" data-scene="day" data-pic="${pic}" data-act="${act}"></div><div><h4>${WEEK[i][0]}</h4><p class="name">${prose(`{${WEEK[i][1]}}`)}</p><p>${prose(p)}</p></div></li>`).join('\n')}</ul>`;
// ---- the notice from a church: [what is written, which day of the week, in English]
const NOTICE = [['Ọjọ́rú, aago 9 òwúrọ̀', 2, 'Wednesday, 9 in the morning'], ['Ọjọ́ Ẹtì, aago 6 ìrọ̀lẹ́', 4, 'Friday, 6 in the evening'], ['Ọjọ́ Àìkú, aago 10 òwúrọ̀', 6, 'Sunday, 10 in the morning']];
for (const [yo] of NOTICE) s(yo, '');
const notice = `<div class="answer"><div class="notice">${NOTICE.map(([yo, , en], i) => `<p${i ? '' : ' class="now"'}><span lang="yo">${yo.normalize('NFC')}</span><span class="en">${en}</span></p>`).join('')}</div></div>\n${look('notice', 'role="group" aria-label="The seven days of a week. Touch the day in the notice"')}\n<div class="answer said"><p id="notice-says" aria-live="polite"></p></div>`;
const PAGE = [
  { part: 1, h: 'Yesterday, today, tomorrow', p: ['To tell somebody when, you need a word for the day. Begin with today and the days next to it.'] },
  { id: 'days', at: [look('walk', 'role="group" aria-label="Four days beside each other, Monday to Thursday, and a boy whom you can pull along"'), tells('walk-tells', WALK_P)] },

  { part: 2, h: 'Today is the first day of the count', p: ['For the days before yesterday, Yorùbá uses numbers, and the count begins with today. English begins with yesterday, so the two languages give the same day a different number.', 'To see this, suppose that you saw your friend’s dog on Saturday and again on Sunday. Today is Tuesday. Walk back from today and count the days aloud.'] },
  { id: 'count', at: [look('count', 'role="group" aria-label="The days from Saturday to Tuesday, and a boy whom you can pull back"'), tells('count-tells', COUNT_P)], after: ['So the number that you hear in the Yorùbá word is one higher than the English number. When your friend says {níjẹrin}, think of three days ago, and you will both mean the same Saturday.', 'You do not need to count for tomorrow and the day after, because {lọ́la} and {lọ́túnla} have no number in them.'], q: 'The words are from Wiktionary.' },

  { part: 3, h: 'The baby is named on the eighth day', p: ['Families count in this way when a baby is born, so you need it to arrive at the naming on the right day. Suppose that your cousin has a baby on Wednesday. Your aunt rings you and says:'] },
  { id: 'naming', verse: ['Ọjọ́ kẹjọ ni à ń sọ ọmọ lórúkọ.', 'We name a child on the eighth day.'], at: [choose('naming', 'Two weeks. Choose the day on which you go to the naming')], after: ['The day of birth was the first day, so the eighth day is the same day of the next week. This baby was born on a Wednesday and is named on the next Wednesday.', 'Your aunt puts the day first, with {ni} after it, because the day is what she wants you to hear. <a href="../first/#when">A day or a place can go to the front for this reason.</a>', 'In the past she could not have said {ọjọ́ kẹjọ} in every family, because families waited for different days. Some {Ọ̀yọ́} families named a girl on the seventh day and a boy on the ninth, and a boy and a girl born together on the eighth. In other families it was the fifth day or the sixth. Now it is the eighth day in most places, and a Yorùbá writer gives the reason: this way everybody is equal.', 'Whichever day a family chose, the child was given a name on it: [[Gbogbo ọmọ ló ní orúkọ tirẹ̀.|ex:e29574c8]] “Every child has a name of his or her own.”'], q: 'The customs are from a Yorùbá article on naming on the site Ọ̀rọ̀ Yorùbá. The telephone call is our own.' },

  { part: 4, h: 'The market comes back', p: ['Many markets do not meet on the same day of every week. To know when to go, you count from the last market day, and again that day is one. A market in the town of Akungba, for example, meets on Monday and then on Friday. When does it meet after that? Touch the day.'] },
  { id: 'market', at: [choose('market', 'Four weeks and a day. Put the market on its next day', 'Show the next market day')], after: ['You counted Monday as one, and on Friday, five, the market was back. Friday is then the first day of the next count, so the market after it is on Tuesday.', 'Because people count to five, they call this a market of five days. The Yorùbá word for these five days is {ọrún}, so a market like this is an {ọjà ọrún}.', 'Many markets in Yorùbá towns and villages still meet like this. Neighbouring places choose different days, so that a trader can go from one market to the next.'], q: 'The market of Monday and Friday is in a study by A. A. Ehinmowo and A. O. Ibitoye, 2010.' },
  { id: 'rounds', h: 'Nine days, and seventeen', after: ['Some markets stay away longer, so people need names for later days of the count as well. Go on counting from the first Monday: Friday is five, the Tuesday after it is nine, Saturday is thirteen, and the next Wednesday is seventeen. The ninth day is called {isán}, and there are markets that come back on {isán}. The seventeenth day is called {ìtàdógún}, and other markets come back on that day.', 'The name {ìtàdógún} tells you its number. It has {ẹ̀ta}, three, and {ogún}, twenty, in it, because seventeen is <a href="../counting/#teens">three short of twenty</a>.', 'You can use these names for other plans too. In D. O. Fagunwa’s novel Ìrìnkèrindò nínú Igbó Elégbèje the king tells a group of hunters to fix the day on which they will set out, and they fix {ìtàdógún}.'], q: 'The words are from Wiktionary, the dictionary of Samuel Crowther and a study by A. O. Okewande, 2020.' },
  { id: 'beasts', h: 'Every ninth day', before: ['{isán} is the name of one day. If you mean that something happens on every ninth day, you need a longer phrase. In the same novel, two animals meet on every ninth day.', 'An elephant and a leopard each want to go to a market where people buy and sell. They cannot go there as animals, so they leave their own skins at home and borrow human bodies, an arm here and a head there.'], at: [moments('beasts', M.beasts)], after: ['{mẹ́sàn-án} is nine. Fagunwa says it twice, because the day comes again and again: “every ninth day”.', 'At the market the two animals fell in love, and each of them believed that the other one was a person. The elephant rented a house in the town, and they met there {lọ́jọ́ mẹ́sàn-án mẹ́sàn-án}, when the market was held. They both counted market day as one and came back on nine, so in a whole year neither of them missed the other.', 'Later they had a son, who had his father’s large feet and his mother’s speed. He is one of the hunters who set out on {ìtàdógún}, and the story explains why nobody could ever throw him in a wrestling match. Fagunwa does not say whether the elephant and the leopard ever learned that the other one was an animal too.'], q: 'The story is in Ìrìnkèrindò nínú Igbó Elégbèje.' },
  { part: 5, h: 'How {ọ̀sẹ̀} came to mean “week”', p: ['You now have names for the fifth day, the ninth and the seventeenth. A week of seven days has a name as well: {ọ̀sẹ̀}. But this word is older than the week of seven days in Yorùbá towns, so it must have meant something else first.'] },
  { id: 'weeks', before: ['At first {ọ̀sẹ̀} was the day on which people worship an {òrìṣà}, a Yorùbá god. {ọ̀sẹ̀ Ògún}, for example, is the day of {Ògún}, the god of iron. It comes back on every fifth day, as the market does, so the word had nothing to do with seven.', 'The word was first used for seven days in Sierra Leone, far from the Yorùbá towns. From the 1820s, British ships stopped slave ships at sea and took the people on board to Sierra Leone. Many of them were Yorùbá. The missionaries there kept Sunday, and because Sunday was a day of worship too, the Yorùbá people called it {ọ̀sẹ̀}. This {ọ̀sẹ̀} came back after seven days.', 'Around 1840 some of these people came home to {Abẹ́òkúta}, and it is likely that they brought the new use of {ọ̀sẹ̀} with them. But the market there was still an {ọjà ọrún}, so the town now had two ways of counting its days. See what happens when both go on for four weeks:'], at: [story('weeks')], after: ['Once in four weeks the market was on a Sunday, and on those days some people did not come to church. In 1875 Daniel Coker, who worked for the church in {Abẹ́òkúta}, complained that they stayed away “when the fifth day falls on a Thursday and Sunday”. His fifth day is the {ọrún} of the market.', 'By then {ọ̀sẹ̀} no longer meant only the day. Crowther’s dictionary of 1852 gives two meanings: a holy day, and the time from one holy day to the next. Today you will usually hear it for the time, as in {ọ̀sẹ̀ tó kọjá}, “last week”.', 'One name still keeps the old meaning. {Abọ́sẹ̀dé} is usually a girl who was born on a Sunday, so the {ọ̀sẹ̀} in her name is the day and not the week.'], q: 'The word in Sierra Leone is in a book by Sarah Tucker, 1854. Coker’s letter is quoted by T. Alanamu, 2018. {ọ̀sẹ̀ Ògún} is from Wiktionary, and the name from Wikipedia.' },
  { id: 'ife', h: 'The market that moved to {Ọjọ́ Ajé}', before: ['Some markets have changed to the week of seven days too. {Èjìgbòmẹkùn}, a market in {Ilé-Ifẹ̀}, used to be an {ọjà ọrún}, but now it meets every Monday. People there explain why it was given this day: Monday is {Ọjọ́ Ajé}, the day of {Ajé}, the {òrìṣà} of trade.', 'Although it meets once a week, they call it a market of eight days. The reason is the count that you used for the baby: Monday is one, so the next Monday is eight.'], at: [story('ife')], q: 'The market was described to A. Ajayi and a colleague in 2019.' },
  { part: 6, h: 'The seven days', p: ['{Ọjọ́ Ajé} is one of the seven names that you need when you arrange something within a week. Each day has two names in this table, because you will read and hear both. The news and church notices use the Yorùbá ones. People who are talking about a traffic jam or a football match often use the names that come from English.', 'Only {Jímọ́ọ̀}, in the second column, does not come from English. It came from Arabic with the Friday prayer, and many people use it for Friday.'] },
  { id: 'names', at: [names], after: ['In a sentence “on” goes before the day: [[Àbúrò ìyá obìnrin mi wá sí ilé wa ní ọjọ́ Àìkú.|ex:d7a79b11]] “My mother’s younger sister visited our house on Sunday.” Said as one word, {ní ọjọ́} is the {lọ́jọ́} that you met at the top of this page.'] },
  { id: 'week', h: 'What the names say', before: ['The Yorùbá names are easier to remember when you know the words inside them. Each picture shows you one of these words.'], at: [weekdays], after: ['So you can say what the words mean. Who chose them for the seven days is another question, and we found no source that answers it.'], q: 'The meanings are from Wiktionary and from the textbooks Yorùbá Yé Mi and Teach Yourself Yoruba. Friday in the wars is from Samuel Johnson’s history.' },
  { id: 'notice', h: 'Practice: read the notice', before: ['A church notice is one of the places where you will need the Yorùbá names, because it tells you when to come. Touch the day that is written in the first line, then go on to the next line.'], at: [notice], q: 'The notice is from the Yorùbá order of service of the Celestial Church of Christ.' },

  { part: 7, h: 'Weeks, months and years', p: ['The name of a day is enough for a plan within one week. To talk about anything further away, you also need to say which week, which month or which year.'] },
  { id: 'pass', h: 'Last and next', at: [moments('pass', M.pass)] },
  { id: 'round', h: 'One word for the day and for the time', before: ['You have seen that {ọ̀sẹ̀} was a day first and then the time until that day comes again. The words for “month” and “year” have two meanings of the same kind.'], at: [moments('round', M.round)], after: ['Because {ọdún} is a festival, you can say {Ẹ kú ọdún} at Christmas, at {Iléyá} and at New Year. It is one of <a href="../greetings/#live">the many greetings with {kú}</a>. At New Year {ọdún} is also the year that begins, so people add a wish for it: {Ọdún á yabo fún wa o!} “May the year be good to us.”', 'In this wish {ya} is “turn out”, and {abo} is “female”. People wish for a year that is {abo} because they mean one that goes gently and brings good things: children, food, health, money enough.'], q: 'What people wish for in this greeting is described by J. A. A. Ayoade, as quoted by A. K. Fayemi.' },
  { id: 'birth', h: 'When were you born?', before: ['With {ọdún} you can also say in which year you were born, and how old you are.'], at: [moments('birth', M.birth)], after: ['People can only tell you the year if somebody wrote it down. Before that was usual, they dated a birth by something that everybody remembered, such as a war, a king’s crowning or a festival.', 'Some names still tell you what was happening when the child was born. Abiodun, for example, was born at a festival, an {ọdún}, and you can hear that word at the end of the name. <a href="../joining/#names">Many names are short sentences that have grown together in this way.</a>'], q: 'The name is from Samuel Johnson.' },
  { id: 'months', h: 'A date', before: ['For an exact date you give the day first and then the month. {Ọjọ́ 31 oṣù Kejìlá} is 31 December: day 31 of the twelfth month. News and notices count the months like this, so you can read a date as soon as you know the numbers.', 'The months have older names as well, but people do not all use the same list, so it is safer to learn the numbers first. These are the older names in the dictionary:'], at: ['MONTHS'] },
  { id: 'again', h: 'Every day, every week', before: ['A date is for something that happens once. For something that you do again and again, you need the words for “every day”, “every week” and “every year”.'], at: [moments('again', M.again)], after: ['{lójoojúmọ́} is “every day”. The other words for “every” are made by repeating the beginning of the word. A week is {ọ̀sẹ̀}, so every week is {ọ̀sọ̀ọ̀sẹ̀}. A year is {ọdún}, so every year is {ọdọọdún}.'] },

  { part: 8, h: 'Meet them on the right day', p: ['You now have what you need for two things that people do with these words. You can understand an invitation that gives you a number of days, and you can arrange a meeting yourself.'] },
  { id: 'horses', h: 'The day of the horses', before: ['The invitation is to a festival. Once a year the people of {Ìjẹ̀bú Òde} fill the open ground in front of the king’s palace, {Ojúde Ọba}. Riders come on decorated horses. The others walk in with their {regberegbe}, the group of people who were born within the same three years.', 'The date changes from year to year, because it depends on {Iléyá}, the Muslim feast of sacrifice, which moves with the moon. BBC Yorùbá has described the day of the horses in two ways: once as two days after {Iléyá}, and once as its third day. Both are right, because the second way counts {Iléyá} itself as one. Suppose that {Iléyá} is on a Wednesday: Wednesday is one, Thursday two and Friday three, so the festival is on Friday.', 'Today is Tuesday, and somebody who will be riding invites you: come on {ọjọ́ mẹ́rin òní}. Word for word it says “four days, today”, so today is one again. Choose your day.'], at: [choose('horses', 'One week. Today is Tuesday. Choose the day on which you go')], q: 'The day of the festival is from BBC Yorùbá. The riders and the age groups are described by BellaNaija. The invitation is our own, and its words, {ọjọ́ mẹ́rin òní}, are in the textbook Yorùbá Yé Mi.' },
  { id: 'meet', h: 'Arrange to meet somebody', before: ['When you arrange a meeting yourself, you begin with {Ẹ jẹ́ ká pàdé}, “let us meet”, and then you say where or when. This sentence says where: [[Ẹ jẹ́ ká pàdé níta ilé ẹ̀kọ́.|ex:062106bc]] “Let us meet outside the school.”', 'To say when, you put the day in the same place. In the pictures the others are there before you, so you <a href="../thank-you-2/">thank them</a> for waiting.'], at: [moments('meet', M.meet)], after: ['For tomorrow you say {lọ́la} in this place, and for next week {lọ́sẹ̀ tó ń bọ̀}.', 'The others will also want to know at what time. <a href="../telling-time/">You can learn that in the lesson about telling the time.</a>'] }
];
const TOC = ['Yesterday, today, tomorrow', 'Today is the first day of the count', 'The baby is named on the eighth day', 'The market comes back', 'How {ọ̀sẹ̀} came to mean “week”', 'The seven days', 'Weeks, months and years', 'Meet them on the right day'], SHORT = ['Today', 'Count', 'Baby', 'Stall', 'Week', 'Days', 'Year', 'Meet'];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'days/', title = 'Which day? Yorùbá words for meeting somebody';
const desc = 'See you tomorrow, on Friday, next week: màá rí yín lọ́la. The days of the week in Yorùbá, and why a baby is named on the eighth day and a market comes back on the fifth.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['òní', 'àná', 'ọ̀la', 'ọjọ́', 'ọ̀sẹ̀', 'ọdún'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Which day?', item: url }] }];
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
<section class="answer top">
<p class="aloud">${prose('[[Ó dàbọ̀, màmá, màá rí yín lọ́la.|ex:b4ee2e3c]]')}</p>
<p>Goodbye, mother, I will see you tomorrow.</p>
</section>
<div class="first-wall" id="see">${moments('see', M.see)}</div>
<div class="answer quick"><p><a href="#birth">I was born in …</a> <a href="../telling-time/">What time is it?</a></p></div>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map((a, i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${prose(a)}</a></li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...SHORT].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../telling-time/">Telling the time in Yorùbá</a> <a href="../when/">When something happens, in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('MONTHS', () => months);
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: {}, say: SAY, walk: WALK, count: COUNT, notice: NOTICE.map(([yo, at, en]) => ({ yo: yo.normalize('NFC'), at, en })), moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(open)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/days/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

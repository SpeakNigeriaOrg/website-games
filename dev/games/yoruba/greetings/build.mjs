// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/greetings-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/greetings/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/greetings/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, sent, line, row, made, J, yo, prose, quiet, cut, tells, tabs, moments, grown, grows, plain, block, known, X } = kit('greetings-forms.md');
const you = k('e_you', 'you'), ku = k('ku_greetings', 'greetings on'), as = (w, en) => ({ ...w, en });
const WORK = { say: cut('22a3e344', 2).say }; // the word inside a recorded sentence
for (const t of ['ẹ', 'kú']) s(t, '');

// ---- the top of the page: one day. The last board is what the hour is
const HOURS = [['káàárọ̀', s('àárọ̀', 'the morning'), 'good morning'], ['káàsán', s('àsán', 'the midday'), 'good afternoon'], ['kúùrọ̀lẹ́', s('ìrọ̀lẹ́', 'the early evening'), 'good evening, before dark'], ['káalẹ́', s('alẹ́', 'the evening'), 'good evening, after dark']];
const one = ([t, w, en]) => made(row('', ku, w), t, en), polite = ([t, w, en]) => made(row('', you, ku, w), 'ẹ ' + t, en);
const DAY = { friend: HOURS.map(one), elder: HOURS.map(polite), many: HOURS.map(polite) }, WHOM = { friend: 'Greet your friend', elder: 'Greet Grandma', many: 'Greet the three people' };
const DAY_P = [
  ['You say it until noon. {àárọ̀} is “morning”.'], ['From noon until about four o’clock. {ọ̀sán} is “midday”, and in the greeting it is {àsán}.'], ['From about four until seven. {ìrọ̀lẹ́} is made of {rọ̀}, “to be soft”, and {alẹ́}: the soft part of the evening. It is the time when the heat and the light grow weaker.'], ['After about seven. It is for meeting somebody. <a href="#until">When you part for the night, you say {ó dàárọ̀}.</a>']
];

// ---- one friend, and what happens to him
const hap = (t, w, en, plainForm) => { s(t, ''); return plainForm ? row(en, ku, w) : made(row('', ku, w), t, en); };
const HAPPENS = { none: { row: row('', k('nle_hi', 'hello')) }, things: [
  { id: 'load', name: 'a heavy box', row: hap('kú ẹrù', s('ẹrù', 'the load'), 'I see that you are carrying a load.', 1), p: ['You greet him for the box on his head.'] },
  { id: 'rain', name: 'rain', row: hap('kú òjò', s('òjò', 'the rain'), 'I see that you are in the rain.', 1), p: ['He is getting wet. With this greeting you tell him that you have noticed.'] },
  { id: 'broom', name: 'some work', row: hap('kúuṣẹ́', { ...s('iṣẹ́', 'the work'), ...WORK }, 'well done, you are working'), p: ['{kúuṣẹ́} is one of the greetings you will need most. You say it to anybody who is working, and again when they have finished.'] },
  { id: 'bag', name: 'a journey', row: hap('kú ìrìn', k('irin_walk', 'the journey'), 'I see that you are on a journey.', 1), p: ['{ìrìn} is walking, and also a journey. You can say it to somebody who is setting out and to somebody who has arrived.'] }
] };
const HAPPENS_T = [{ key: 'none', t: 'Nothing', rows: [HAPPENS.none.row], p: ['Nothing special is happening, so you just say hello: [[ǹlẹ́|kit:nle_hi]]. Now give him something to carry, or let it rain.'] }, ...HAPPENS.things.map((t) => ({ key: t.id, t: t.name, rows: [t.row], p: t.p }))];

const Oo = s('òo', 'yes'), fine = k('daadaa_good', 'well', 'dáadáa'), se = s('ṣé', 'is it so?'), ni = k('ni_to_be', 'it is', 'ni'), peace = s('àlàáfíà', 'peace'), how = s('ńkọ́', 'what about?'), all = s('gbogbo', 'all'), home = k('ile_home', 'home', 'ilé');
s('dáadáa ni', ''); const M = {
  elders: [
    { t: 'He is standing', pic: 'stands', act: 'Let the sun move on', undo: 'Touch it to do it again', row: made(row('', you, ku, s('ìdúró', 'the standing')), 'ẹ kúùdúró', 'I see that you are standing and waiting.'), p: ['He has been standing there all day. {dúró} is “to stand”, and also “to wait”.'] },
    { t: 'He is sitting', pic: 'sits', act: 'Pull the curtain open', undo: 'Touch it to do it again', row: made(row('', you, ku, s('ìjókòó', 'the sitting')), 'ẹ kúùjókòó', 'I see that you are sitting there'), p: ['You come into a room, and he is already sitting there. {jókòó} is “to sit”.'] },
    { t: 'At the market', pic: 'market', act: 'Walk up to her table', undo: 'Touch her to do it again', row: (s('ẹ kú ọjà', ''), row('Greetings on the market.', you, ku, k('oja_market', 'the market', 'ọjà'))), p: ['You greet her before you ask what the oranges cost.'] },
    { t: 'At work', pic: 'works', act: 'Paint the wall with him', undo: 'Touch it to do it again', row: made(row('', you, ku, { ...s('iṣẹ́', 'the work'), ...WORK }), 'ẹ kúuṣẹ́', 'well done, you are working'), p: ['To your friend it was {kúuṣẹ́}. He is older than you, so {ẹ} goes in front.'] }
  ],
  comes: [
    { t: 'Welcome', pic: 'comes', act: 'Bring her in through the gate', undo: 'Touch her to do it again', row: made(row('', you, ku, k('abo_arrival', 'coming back', 'àbọ̀')), 'ẹ káàbọ̀', 'welcome'), then: made(row('', you, ku, home), 'ẹ kúulé', 'greetings to you at home'), p: ['She is greeted because she has come back: {ẹ káàbọ̀}. Now it is her turn. The others have been at home, {ilé}, so she greets them on that: {ẹ kúulé}.'] },
    { t: 'After a long time', pic: 'days', act: 'Let three days go by', undo: 'Touch him to do it again', row: (s('ẹ kú ọjọ́ mẹ́ta', ''), row('It has been a long time!', you, ku, k('ojo_day', 'day', 'ọjọ́'), s('mẹ́ta', 'three'))), p: ['You have not seen each other for three days, so you greet him for them. People also say it when it has been much longer than three days.'] }
  ],
  meet: [
    { t: 'A friend', pic: 'friend', act: 'Walk up to him', undo: 'Touch her to do it again', row: DAY.friend[0], p: ['He is as old as you are, so there is no “you” in front.'] },
    { t: 'Grandma', pic: 'elder', act: 'Walk up to her', undo: 'Touch her to do it again', row: DAY.elder[0], p: ['She is older than you, so [[ẹ|kit:e_you]] goes in front. It is the “you” that shows respect. <a href="../family-words/#part-3">“He” and “she” change too when you talk about somebody older.</a>'] },
    { t: 'Three people', pic: 'many', act: 'Walk up to them', undo: 'Touch her to do it again', row: DAY.many[0], p: ['{ẹ} is also the “you” for more than one person. That is why the little girl is greeted with it here too.'] }
  ],
  baby: [
    { t: 'The mother', pic: 'safe', act: 'Pull the curtain open', undo: 'Touch it to do it again', row: (s('ẹ kú ewu ọmọ', ''), row('I am glad that you came safely through the birth.', you, ku, s('ewu', 'the danger'), k('omo_child', 'the child', 'ọmọ'))), p: ['{ewu} is “danger” and {ọmọ} is “child”. Everybody is happy about the baby. The greeting is about the mother: giving birth is dangerous, and she has come through it.'] },
    { t: 'A week later', pic: 'washes', act: 'Hang up the washing', undo: 'Touch it to do it again', row: (s('ẹ kú ọwọ́ lómi', ''), row('I see that your hands are always in water.', you, ku, k('owo_hand', 'hand', 'ọwọ́'), s('lómi', 'in water'))), p: ['A new baby means washing, for whoever looks after it: the clothes, the napkins and the baby itself. <a href="../thank-you-2/#baby">Said to an aunt who has come to help, the same words are a thank-you.</a>'] },
    { t: 'The party', pic: 'spends', act: 'Take the cloth off the table', undo: 'Touch it to do it again', row: (s('ẹ kú ìnáwó', ''), row('Thank you for all that you have spent.', you, ku, s('ìnáwó', 'spending money'))), p: ['The baby gets its name <a href="../days/#part-3">on the eighth day</a>, and there is a party with food for everybody. The guests greet the father for what it cost him. {ìnáwó} is made of {ná}, “to spend”, and {owó}, “money”.'] },
    { t: 'Grandma has come', pic: 'visits', act: 'Bring her in', undo: 'Touch her to do it again', row: (s('ẹ kú ìdìde', ''), row('Thank you for getting up and coming.', you, ku, s('ìdìde', 'getting up'))), p: ['Now the family does the greeting. {dìde} is “to get up”. Grandma was at home and could have stayed there, so they greet her for getting up.'] }
  ],
  depends: [
    { t: 'You walk past', pic: 'works', act: 'Paint the wall with him', undo: 'Touch it to do it again', row: made(row('', you, ku, { ...s('iṣẹ́', 'the work'), ...WORK }), 'ẹ kúuṣẹ́', 'I see that you are working'), p: ['You do not know him, and the wall is not yours. This is a friendly hello.'] },
    { t: 'She does it for you', pic: 'helps', act: 'Hang up the washing', undo: 'Touch it to do it again', row: made(row('', you, ku, { ...s('iṣẹ́', 'the work'), ...WORK }), 'ẹ kúuṣẹ́', 'thank you for your work'), p: ['Those are your shirts on the line. Your aunt has washed them, so now you are thanking her.'] },
    { t: 'He has done nothing', pic: 'idles', act: 'Let the day go by', undo: 'Touch it to do it again', row: made(row('', ku, { ...s('iṣẹ́', 'the work'), ...WORK }), 'kúuṣẹ́', 'well done, hard worker!'), p: ['He was going to sweep the yard this morning. Now it is evening. You both know what he has been doing all day, so he knows that you are teasing him.'] }
  ],
  live: [
    { t: 'Good luck', pic: 'prize', act: 'Take the cup from her', undo: 'Touch it to do it again', row: { en: 'Congratulations!', words: [ku, s('oríire', 'good luck')], say: X('d8291a6b') }, p: ['He has won something. You greet him on his good luck, {oríire}. <a href="../body/#luck">The word says that he has a good head.</a>'] },
    { t: 'A birthday', pic: 'cake', act: 'Light the candles', undo: 'Touch it to do it again', row: (s('kú ọjọ́ ìbí', ''), row('Happy birthday!', ku, k('ojo_day', 'day', 'ọjọ́'), s('ìbí', 'birth'))), p: ['{ọjọ́ ìbí} is the day of birth. For a festival or the new year you put {ọdún}, <a href="../days/#round">“year” or “festival”</a>, in the same place: {kú ọdún}.'] },
    { t: 'A cold day', pic: 'cold', act: 'Pull the cloud over the sun', undo: 'Touch it to do it again', row: (s('kú òtútù', ''), row('I see that you are cold.', ku, s('òtútù', 'the cold'))), p: ['You can use {kú} for unpleasant things too. It does not mean “congratulations”.'] }
  ],
  answer: [{ pic: 'answer', act: 'Make your answer long', undo: 'Touch it to do it again', row: row('Yes, thank you.', Oo), then: made(row('', Oo, you, ku, HOURS[0][1], s('náà', 'too')), 'òo ẹ káàárọ̀ náà', 'yes, good morning to you too'), p: ['A neighbour has said good morning to you. First you say {òo}, slowly. It means that you have heard the greeting and accept it. Then you give the same greeting back and add {náà}, “too”.'] }],
  how: [
    { t: 'Your family', pic: 'door', act: 'Open the door', undo: 'Touch it to do it again', row: line('gbogbo ilé ńkọ́', 'How is everybody at home?', all, home, how), then: line('dáadáa ni', 'They are fine.', fine, ni), p: ['{ńkọ́} asks how somebody is. You put it after the person you are asking about, so you can ask after a whole family in this way, one after the other.'] },
    { t: 'Your sleep', pic: 'slept', act: 'Pull the blanket away', undo: 'Touch it to do it again', row: line('ṣé o sùn dáadáa', 'Did you sleep well?', se, 'you', k('sun_to_sleep', 'sleep', 'sùn'), fine), then: line('mo sùn dáadáa', 'I slept well.', k('mo_i', 'I'), k('sun_to_sleep', 'sleep', 'sùn'), fine), p: ['{ṣé} at the beginning makes <a href="../asking/#came">a question that you can answer with yes or no</a>. Yes is [[bẹ́ẹ̀ni|kit:beeni_yes]].'] }
  ],
  body: [
    { t: 'A girl kneels', pic: 'kneels', act: 'Bring her down on her knees', undo: 'Let her stand up again', row: made(row('To kneel to the ground.', s('kún', 'to kneel'), k('ile_land', 'the ground', 'ilẹ̀')), 'kúnlẹ̀', 'to kneel'), p: ['She kneels down while she says her greeting. Then Grandma says {Dìde}, “stand up”.'] },
    { t: 'A boy lies down', pic: 'lies', act: 'Bring him down flat', undo: 'Let him stand up again', row: made(row('To lie down towards the ground.', s('dọ̀', 'to lie'), s('bá', 'towards'), k('ile_land', 'the ground', 'ilẹ̀')), 'dọ̀bálẹ̀', 'to lie down flat in greeting'), p: ['In both words the ground is at the end, {ilẹ̀}. Today many people only bend their knees quickly, or reach a hand towards the ground.'] }
  ],
  name: [{ pic: 'card', act: 'Lift his card', undo: 'Touch it to do it again', row: line('kí ni orúkọ rẹ', 'What is your name?', s('kí', 'what'), ni, s('orúkọ', 'name'), 'your'), then: line('orúkọ mi ni Olúfẹ́mi', 'My name is Olufemi.', s('orúkọ', 'name'), k('mi_my', 'my'), ni, 'Olufemi'), p: ['To answer, you can keep two of his words, {orúkọ} and {ni}, and put your own name at the end.', 'You can also ask in this way: [[Sọ orúkọ rẹ fún mi.|ex:ed5c97b7]] “Tell me your name.” <a href="../joining/#part-7">Many Yorùbá names are whole sentences, and you can learn to read them.</a>'] }],
  until: [
    { t: 'Good night', pic: 'dawn', act: 'Pull the sun up', undo: 'Touch it to do it again', row: made(row('Until it is morning.', s('ó', 'it'), s('di', 'becomes'), s('àárọ̀', 'morning')), 'ó dàárọ̀', 'good night'), p: ['You will see each other again in the morning, {àárọ̀}, so you part until then.'] },
    { t: 'Goodbye', pic: 'leaves', act: 'Walk her to the gate', undo: 'Touch her to do it again', row: sent('b4ee2e3c', 'Goodbye, mother, I will see you tomorrow.', ['it', 'until coming back', 'mother', 'I will', 'see', 'you', 'tomorrow']), p: ['[[dàbọ̀|kit:dabo_until_return]] is “until the coming back”. {àbọ̀}, the coming back, is also in {káàbọ̀}, “welcome”.'] }
  ]
};

const u = (t, en) => s(t, en), i_ = u('ì', ''), a_ = u('à', '');
const HISTORY = {
  kaaro: J(u('káàárọ̀', 'good morning'), [ku, HOURS[0][1]], [2]), kuuse: J(u('kúuṣẹ́', 'greetings on your work'), [ku, u('iṣẹ́', 'work')], [2]), kaale: J(u('káalẹ́', 'good evening'), [ku, HOURS[3][1]], [2]), kuule: J(u('kúulé', 'greetings to you at home'), [ku, home], [2]),
  ijokoo: grown(u('ìjókòó', 'sitting'), [i_, k('jokoo_sit', 'to sit', 'jókòó')], [0, 1, 2, 3, 4, 5], 'If you know “to sit”, you can recognise {kúùjókòó}.'), iduro: grown(u('ìdúró', 'standing, waiting'), [i_, u('dúró', 'to stand, to wait')], [0, 1, 2, 3, 4], 'If you know “to wait”, you can recognise {kúùdúró}.'), irin: grown(k('irin_walk', 'a walk, a journey', 'ìrìn'), [i_, k('rin_to_walk', 'to walk', 'rìn')], [0, 1, 2, 3], 'If you know “to walk”, you can recognise {kú ìrìn}.'),
  abo: grown(k('abo_arrival', 'the coming back', 'àbọ̀'), [a_, k('bo_return', 'to come back', 'bọ̀')], [0, 1, 2], 'The vowel in front is {à}.')
};

// ---- somebody whom the reader has to find
const cold = (t, en, ...of) => ({ yo: s(t, '').yo, en, of });
const COLD = { work: cold('ẹ kúuṣẹ́', 'well done, you are working', ku, u('iṣẹ́', 'work')), sit: cold('ẹ kúùjókòó', 'greetings on sitting there', ku, u('ìjókòó', 'sitting')), stand: cold('ẹ kúùdúró', 'greetings on standing there', ku, u('ìdúró', 'standing')), market: cold('ẹ kú ọjà', 'greetings on the market', ku, k('oja_market', 'market', 'ọjà')), load: cold('ẹ kú ẹrù', 'greetings on the load', ku, u('ẹrù', 'load')), come: cold('ẹ káàbọ̀', 'welcome', ku, k('abo_arrival', 'the coming back', 'àbọ̀')), rain: cold('kú òjò', 'greetings on the rain', ku, u('òjò', 'rain')), baby: cold('ẹ kú ọwọ́ lómi', 'greetings on the washing for the baby', ku, k('owo_hand', 'hand', 'ọwọ́'), u('lómi', 'in water')) }, ORDER = ['market', 'rain', 'sit', 'come', 'work', 'baby', 'load', 'stand'];

const look = (n, w) => `<div class="look"${w ? ` id="w-${w}"` : ''} data-scene="${n}"${w ? ` data-word="${w}"` : ''}></div>`, pair = (...w) => `<div class="pairs">${w.map((x) => look('hinge', x)).join('')}</div>`;
// ---- the greetings of a chapter in one list: [the greeting, what stands behind kú, when you say it]
const LISTS = {
  doing: [['kúuṣẹ́', 'iṣẹ́', 'work', 'somebody who is working or has just finished'], ['kúùjókòó', 'ìjókòó', 'sitting', 'people who are sitting when you come in'], ['kúùdúró', 'ìdúró', 'standing', 'people who are standing or waiting'], ['kú ọjà', 'ọjà', 'market', 'people who are selling at the market'], ['kú ẹrù', 'ẹrù', 'load', 'somebody who is carrying something'], ['kú ìrìn', 'ìrìn', 'journey', 'somebody who is setting out or has arrived'], ['kúùsinmi', 'ìsinmi', 'rest', 'somebody who is resting, or anybody on a Sunday']],
  back: [['káàbọ̀', 'àbọ̀', 'coming back', 'somebody who has just arrived'], ['kúulé', 'ilé', 'home', 'the people at home, when you come in'], ['kú ọjọ́ mẹ́ta', 'ọjọ́ mẹ́ta', 'three days', 'somebody you have not seen for a long time'], ['kú àtijọ́', 'àtijọ́', 'past days', 'the same']],
  good: [['kú oríire', 'oríire', 'good luck', 'congratulations'], ['kú ọdún', 'ọdún', 'year, festival', 'any festival'], ['kú ọdún tuntun', 'ọdún tuntun', 'new year', 'happy new year'], ['kú ọjọ́ ìbí', 'ọjọ́ ìbí', 'day of birth', 'happy birthday'], ['kú ewu ọdún', 'ewu ọdún', 'dangers of the year', 'everybody who has reached the new year']],
  birth: [['kú ewu ọmọ', 'ewu ọmọ', 'danger of the child', 'a mother who has come safely through a birth'], ['kú ọwọ́ lómi', 'ọwọ́ lómi', 'hands in water', 'whoever looks after a new baby'], ['kú ìnáwó', 'ìnáwó', 'spending money', 'somebody who has given a party or a present'], ['kú ìdìde', 'ìdìde', 'getting up', 'somebody who has come to see you']],
  hard: [['kú òjò', 'òjò', 'rain', 'somebody who is out in the rain'], ['kú òtútù', 'òtútù', 'cold', 'anybody, when it is cold'], ['kú ooru', 'ooru', 'heat', 'anybody, when it is hot'], ['kú ọyẹ́', 'ọyẹ́', 'harmattan', 'anybody, when the dry wind blows'], ['kú ìrọ́jú', 'ìrọ́jú', 'bearing up', 'somebody who has had a loss']]
};
const rows = (l) => `<tbody>${l.map(([g, w, en, when]) => { s(g, ''); return `<tr><td>${prose(`{${g}}`)}</td><td>${prose(`{${w}}`)}<br>${en}</td><td>${when}</td></tr>`; }).join('')}</tbody>`;
const list = (...g) => `<div class="names pairs three gives"><table>${g.map(([h, l]) => `<thead><tr><th>${h}</th><th>What follows {kú}</th><th>Who or when</th></tr></thead>`.replace('{kú}', yo('kú')) + rows(l)).join('')}</table></div>`;
const ELDER = 'The list has the greetings as you say them to a friend. For an elder, or for several people, put {ẹ} in front.';
const PAGE = [
  { part: 1, h: 'A friend or an older person', p: ['You greet an older person a little differently from a friend.'] },
  { id: 'meet', h: 'A friend, an elder, several people', at: [moments('meet', M.meet)], after: ['With a stranger, {ẹ} is the safe choice.', 'There is also a “hello” that you can use at any time of the day. It works in the same way: [[ǹlẹ́|kit:nle_hi]] to a friend, [[ẹ ǹlẹ́|kit:e_nle_hello]] to an elder. To a whole room you can say [[Ẹ ǹlẹ́, gbogbo yín.|ex:1fa4b96d]] “Hello, everyone.”'] },

  { part: 2, h: 'You can greet people on anything', p: ['In “good morning”, {kú} is followed by the morning. It can also be followed by somebody’s work, the rain, a long wait or a new baby.', 'Try it on a friend first. After that come people at work, people coming home, a new baby, and good and hard days. Each of these parts ends with a list.'] },
  { id: 'happens', h: 'Change what happens to him', at: [look('happens'), tells('happens-tells', HAPPENS_T)], after: ['{kú} stays the same. Only the word after it changes. So whenever you learn a new word for something that people do, you may have learned a greeting as well.'], q: 'The greetings for the rain and for work are from the textbook Yorùbá Yé Mi. The one for the load is printed with {ẹ}, for an elder. We left it out for a friend, as E. C. Rowlands says one can.' },

  { part: 3, h: 'What people are doing', p: ['You can say these to people you do not know, such as a woman selling oranges or a man painting a wall. You only need the word for what they are doing, but you do have to look at them first.', 'The people in the pictures are older than you, so they all get {ẹ}.'] },
  { id: 'elders', h: 'Four people in the street', at: [moments('elders', M.elders)] },
  { id: 'made', h: 'From “to sit” to “sitting”', before: ['Behind {kú} you need a noun, the name of a thing. “To sit” is a verb, so it has to become “sitting” first. Yorùbá does that with one vowel in front. Watch it happen three times.'], at: [grows(HISTORY, 'ijokoo', 'iduro', 'irin')] },
  { id: 'list-doing', h: 'Collection: what people are doing', before: [ELDER], at: [list(['Greeting', LISTS.doing])] },

  { part: 4, h: 'Coming home', p: ['When somebody comes home, the people in the house greet them, and they greet the people in the house. There is a proverb that a warm greeting fills you more than food does.'] },
  { id: 'comes', h: 'Welcome, and the answer to it', at: [moments('comes', M.comes)], after: ['You can say {káàbọ̀} at a house, a school or an airport: [[Ẹ káàbọ̀ sí ilé-ẹ̀kọ́ wa.|ex:2f890221]] “You are welcome to our school.” The word in it, {àbọ̀}, is made like the ones in the last chapter:'], more: [grows(HISTORY, 'abo')] },
  { id: 'list-back', h: 'Collection: coming home', at: [list(['Greeting', LISTS.back])] },

  { part: 5, h: 'One baby, four greetings', p: ['When a baby is born, you can greet the family in many ways. Each greeting is about something that somebody has done or has been through.'] },
  { id: 'baby', h: 'Who is greeted, and for what', at: [moments('baby', M.baby)], after: ['The baby is the good news. There are greetings for good news too, such as {kú oríire}, “congratulations”. These four are about the people around the baby. They name the danger, the washing, the money and the visit.', 'That is something you can learn from these greetings. When you hear good news, you can ask yourself what it took, and who did it. Then you know whom to greet, and for what.', 'The greeting for the birth is so important that people give it even in a quarrel. If two families are not speaking to each other and a child is born in one of them, the other family still has to greet them.'] },
  { id: 'list-birth', h: 'Collection: a new baby, and a party', at: [list(['Greeting', LISTS.birth])], q: 'The greetings are from Yorùbá Yé Mi, a course of the University of Wisconsin, and from Armstrong and Awujọọla (1969). What is said about a quarrel is from a course of the University of Georgia.' },

  { part: 6, h: 'Good days and hard days', p: ['{kú} is used for good news and for trouble. When something happens to one person, the people around them share it, and they show that by greeting.'] },
  { id: 'live', h: 'Good luck, a birthday, a cold day', at: [moments('live', M.live)] },
  { id: 'list-live', h: 'Collection: good days and hard days', at: [list(['Good days', LISTS.good], ['Hard days', LISTS.hard])], after: ['{ewu} is the danger that you know from the birth. {kú ewu ọdún} greets people at the new year because they have come safely through the old one.', 'To somebody who has had a loss you can also say [[pẹ̀lẹ́|kit:pele_sorry]], “sorry”. The family may answer with {ẹ kú ìdìde}, the greeting that Grandma got when she came to see the baby. In both houses you are thanked because you got up and came.'], q: 'The greetings in the three lists are from Rowlands, from Armstrong and Awujọọla’s Book of Greetings and Responses (1969), from Yorùbá Yé Mi, a course of the University of Wisconsin, and Wiktionary. That a family in mourning greets its visitors with {ẹ kú ìdìde} is from Armstrong and Awujọọla too. That good and bad fortune is shared, and greeted for that reason, is described by Opoola and Adeoye (2019). Some of the greetings are printed there only with {ẹ}.' },

  { part: 7, h: 'The same greeting can mean different things', p: ['One greeting can mean three things. The words do not change. What you mean by them depends on what has happened, so the other person has to know that as well.'] },
  { id: 'depends', h: 'A hello, a thank-you, and a joke', at: [moments('depends', M.depends)], after: ['In all three, {iṣẹ́} is “work”. To know which one somebody means, you have to know what has happened between the two people. Once you know it, you can also make the joke yourself.', 'It also works the other way round. When somebody greets you, listen to the word after {kú}. It tells you what they have noticed about you.', '<a href="../thank-you-2/#stood">On the thank-you page a man who has been standing for a long time is greeted in three ways.</a>'], q: 'That these greetings can be thanks, praise, sympathy or mockery is described by Adekunle, “A Pragmatic Analysis of Time and Circumstance Greetings among the Yoruba” (2023). The three pictures are our own examples.' },

  { part: 8, h: 'The answer, and how are you?', p: ['When somebody greets you, you answer. Then you ask each other how you are.'] },
  { id: 'answer', h: 'Answer the greeting', at: [moments('answer', M.answer)] },
  { id: 'how', h: 'How are you?', before: ['When you have greeted each other, you ask how the other one is. {Ṣé àlàáfíà ni?} is “Is it peace?” If all is well, you say it back without {ṣé}: {Àlàáfíà ni}. You can ask a friend in one breath: [[Ǹlẹ́, ṣé àlàáfíà ni?|ex:5c310a40]] “Hi, is everything alright?”', 'You can also say [[Mo wà dáadáa.|ex:2f0e13b9]] “I am fine”, or [[Ara mi yá dáadáa.|ex:d2447a76]] “I am feeling well.” Many people answer {A dúpẹ́}, “we give thanks”. <a href="../thank-you-2/#film">The thank-you page explains why that is an answer to “how are you?”.</a>', '<a href="../feelings/">If you are not fine, the page about feelings has the words for it.</a>'] },
  { id: 'home', h: 'Your family, and your sleep', before: ['People also ask after your family, and in the morning they ask how you slept.'], at: [moments('how', M.how)], q: 'The questions and answers in the pictures are from Yorùbá Yé Mi.' },

  { part: 9, h: 'Meeting an elder, or somebody new', p: ['Children kneel or lie down when they greet an elder. When you meet somebody for the first time, you ask for their name.'] },
  { id: 'body', h: 'Kneeling, and lying flat', at: [moments('body', M.body)], q: 'What girls and boys do is described in Yorùbá Yé Mi. That many people do less today is our own remark.' },
  { id: 'name', h: 'What is your name?', at: [moments('name', M.name)] },

  { part: 10, h: 'Goodbye', p: ['When you part, you name the time when you will meet again.'] },
  { id: 'until', h: 'Good night, and goodbye', at: [moments('until', M.until)], after: ['If you will meet tomorrow, {ọ̀la}, you can say {ó dọ̀la}. If you want to send a greeting home with somebody: [[Ó dàbọ̀, ẹ kí gbogbo àwọn ará ilé fún mi.|ex:73b87b1d]] “Goodbye, greet everyone at home for me.”'], q: 'For good night some people write and say {ó dààárọ̀}, with a longer vowel.' },

  { part: 11, h: 'Said fast', p: ['When people speak at normal speed, {kú} runs into the next word and one vowel changes. This part shows you which one, so that you can understand the greeting when you hear it. <a href="../joining/#part-6">A company, a “house of work”, gets its long vowel in the same way.</a>'] },
  { id: 'join', h: 'Slowly and fast', before: ['Move the slider from slow to fast, and watch the place where the two words meet.'], at: [pair('kaaro', 'kaale', 'kuuse', 'kuule')], after: ['In the first two, the {ú} of {kú} changes: it becomes {á}, like the vowel after it. In the last two the {i} changes: it becomes {u}, like the vowel before it. That happens when the next word begins with {i}.', 'If you hear {kúu} or {kúù}, the word behind it probably begins with {i}. That is how you find {iṣẹ́}, “work”, in {kúuṣẹ́}.', 'You can also keep the two words apart. That sounds warmer or more formal: Rowlands says that {káàbọ̀} may be no more than a quick “hello”, and that {kú àbọ̀} is more like “I am very glad to see you”.', 'Not every greeting is joined like this. {Kú ẹrù}, to somebody with a load, is normally said and written in full. If somebody says it very fast, it may sound like {kẹ́ẹrù}.'] },

  { part: 12, h: 'Greet them all', p: ['Read the greeting and find the person it is for. Then try it with the people around you: look at somebody, and ask yourself what they are in the middle of.'] },
  { id: 'cold', at: [look('cold'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another greeting</button></div>'] }
];

// ---- the answers at the top, in a list
const LIST = [['By the time of day', ['Good morning', 'ẹ káàárọ̀', 'until noon'], ['Good afternoon', 'ẹ káàsán', 'noon to four'], ['Good evening', 'ẹ kúùrọ̀lẹ́', 'four to seven'], ['Good evening', 'ẹ káalẹ́', 'after seven'], ['Good night', 'ó dàárọ̀', 'when you part']], ['Coming and going', ['Hello', 'ẹ ǹlẹ́', 'to an elder', 'kit:e_nle_hello'], ['Hi', 'ǹlẹ́', 'to a friend', 'kit:nle_hi'], ['Welcome', 'ẹ káàbọ̀', ''], ['Goodbye', 'ó dàbọ̀', '']], ['Asking', ['How are you?', 'ṣé àlàáfíà ni', ''], ['How is everybody at home?', 'gbogbo ilé ńkọ́', ''], ['I am fine', 'Mo wà dáadáa.', '', 'ex:2f0e13b9'], ['What is your name?', 'kí ni orúkọ rẹ', ''], ['My name is …', 'orúkọ mi ni', '']]];
const cap = (t) => t[0].toLocaleUpperCase('yo') + t.slice(1), q_ = (en, t) => (en.endsWith('?') ? t + '?' : en.endsWith('…') ? t + ' …' : t);
const G4_ = ['Ẹ ' + s('káàárọ̀', '').yo];
const names = `<section class="part" id="names">
${tells('street-tells', DAY_P.map((p, i) => ({ key: i, t: '', rows: [DAY.elder[i]], p })))}
<div class="answer"><h2>The word ${yo('kú')}</h2>
<p>When you move the sun, only the end of the greeting changes. It is the time of day: ${yo('àárọ̀')} is “morning”, and ${yo('alẹ́')} is “evening”. ${yo('ẹ')} is “you”, for an older person or for several people. ${yo('kú')} is the word that greets them. <a href="../telling-time/#part-2">You need the same words for the parts of the day when you tell the time.</a></p>
<p>${yo('kú')} is in most of the greetings on this page.</p></div>
<div class="answer" id="notice"><h2>What people are greeted for</h2>
<p>You can learn a lot about Yorùbá life from what people are greeted for. A mother is greeted because she has come through the danger of giving birth. Whoever washes the baby’s clothes is greeted for having wet hands. A host is greeted for the money that the party cost, and the guests are greeted for getting up and coming.</p>
<p>People notice what something has cost somebody else. A greeting tells that person that they have noticed. They do it for good news and for bad news, for family and for strangers.</p>
<p>To greet people like this, you need to know more than the words. You have to look at somebody and understand what they are in the middle of. Some greetings also depend on what the two of you know.</p></div>
<div class="answer" id="aku"><h2>Yorùbá people took their greetings with them</h2>
<p>Yorùbá people come from the southwest of Nigeria and from Benin and Togo beside it. Many also live in Ghana, Ivory Coast, Sierra Leone and the Gambia. In the last sixty years, families have moved to Britain, Ireland, the United States, Canada and many other countries.</p>
<p>Long before that, the slave trade took a great many Yorùbá people across the Atlantic. Their descendants live in Brazil, Cuba, Trinidad and other parts of the Americas. In Cuba, Yorùbá is no longer spoken at home, but it is still used in prayers and songs, and is called Lucumí. A Lucumí word list from Cuba still has the greetings. “Happy New Year” is <i>okú odún</i>. In Nigeria it is ${yo('ẹ kú ọdún')}.</p>
<p>The British navy stopped some of the slave ships and took the people on them to Freetown, in Sierra Leone. Many of them were Yorùbá, from different towns. They greeted each other the way they did at home, and other people heard ${yo('kú')} so often that they called them the Aku. Their descendants in Sierra Leone and the Gambia are still called Oku or Aku.</p>
<p>So these greetings can start a conversation with Yorùbá people in Lagos, London or Houston.</p>
<p class="quiet">The origin of the name Aku is from T. J. Bowen’s dictionary of 1858. In the Gambia, Aku is also the name of a larger group whose families came from Freetown.</p></div>
<div class="answer opening"><h2>Greetings in Yorùbá and English</h2>
<p>These are the greetings that you will need first. Touch a red word to hear it. The black ones are not recorded yet.</p></div>
<div class="names says">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(([en, t, when, key]) => { if (!key) s(t, ''); return `<li><span class="en">${en}${when ? `, ${when}` : ''}</span> ${key ? prose(`[[${t}|${key}]]`) : `<b lang="yo">${q_(en, cap(t).normalize('NFC'))}</b>`}</li>`; }).join('\n')}\n</ul></div>`).join('\n')}
</div>
<div class="answer"><p class="quiet">People often type them without the marks: e kaaro, e kaasan, e kurole, e kaale, e kaabo.</p></div>
</section>`;
const TOC = [['A friend or an older person', 'When to say {ẹ}.', 'Who'], ['You can greet people on anything', 'A load, the rain, work, a journey.', '{kú}'], ['What people are doing', 'Working, sitting, waiting, selling.', 'Doing'], ['Coming home', 'Welcome, and “it has been a long time”.', 'Home'], ['One baby, four greetings', 'The danger, the washing, the money, the visit.', 'Baby'], ['Good days and hard days', 'A birthday, the new year, the cold, a loss.', 'Days'], ['The same greeting can mean different things', 'A hello, a thank-you, and a joke.', 'Same'], ['The answer, and how are you?', 'What you say when somebody greets you.', 'Answer'], ['Meeting an elder, or somebody new', 'Kneeling, and “What is your name?”', 'New'], ['Goodbye', 'Good night, and until tomorrow.', 'Bye'], ['Said fast', 'What happens to {kú} in normal speech.', 'Fast'], ['Greet them all', 'Find the person for each greeting.', 'Try']];
const GROUPS = [['Greetings', 0, 7], ['The rest of the conversation', 7, 10], ['Practice', 10, 12]];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'greetings/', title = 'Greetings in Yorùbá', w = (t) => s(t, '').yo, bare_ = (t) => t.normalize('NFD').replace(/\p{M}/gu, ''), G4 = HOURS.map(([t]) => 'Ẹ ' + w(t));
const desc = `Good morning in Yorùbá is ${G4[0]}, good afternoon is ${G4[1]}, good evening is ${G4[3]}, welcome is Ẹ ${w('káàbọ̀')}. Move the sun and greet people for what they are doing.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: [...G4, 'Ẹ ' + w('káàbọ̀'), cap(w('ó dàbọ̀'))], learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Greetings', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: good morning is ${G4[0]}</title>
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
<link rel="stylesheet" href="../looks/opening.css">
<link rel="stylesheet" href="../describing/page.css">
<link rel="stylesheet" href="page.css">
<link rel="stylesheet" href="own.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>A greeting shows people that you see them. In Yorùbá it can also say what you see: that they are working, or out in the rain.</p>
<p>Start with “good morning”, ${yo(G4[0])}. Then move the sun.</p>
</section>
<div class="look first-wall" data-scene="street" role="group" aria-label="A street with the sun above it. Move the sun, or touch somebody to greet them."></div>
${names}
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
${GROUPS.map(([h, a_, z]) => `<h3>${h}</h3>\n<ol>\n${TOC.slice(a_, z).map(([a, b], i) => `<li><b>${a_ + i + 1}</b> <a href="#part-${a_ + i + 1}">${a}</a> ${prose(b)}</li>`).join('\n')}\n</ol>`).join('\n')}</div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where many" aria-label="Parts of this page">${['Day', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${prose(t)}</span></a>`).join('')}</nav>
</main>
<footer><a href="../joining/">How Yorùbá words grow together</a> <a href="../days/">Days and time in Yorùbá</a> <a href="../first/">The important word first in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x))].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: Object.fromEntries(Object.entries(plain(HISTORY)).map(([key, { how, ...w }]) => [key, w])), say: SAY, day: DAY, whom: WHOM, happens: { none: HAPPENS.none, things: HAPPENS.things.map(bare) }, cold: COLD, coldOrder: ORDER, coldAsk: 'Who is it for?', moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/greetings/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

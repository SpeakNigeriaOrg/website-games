// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/greetings-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/greetings/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/greetings/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, sent, line, row, made, J, yo, prose, quiet, cut, tells, tabs, moments, cloths, plain, block, known, X } = kit('greetings-forms.md');
const you = k('e_you', 'you'), ku = k('ku_greetings', 'greetings on'), as = (w, en) => ({ ...w, en });
const WORK = { say: cut('22a3e344', 2).say }; // the word inside a recorded sentence
for (const t of ['ẹ', 'kú']) s(t, '');

// ---- the top of the page: one day. The last board is what the hour is
const HOURS = [['káàárọ̀', s('àárọ̀', 'the morning'), 'good morning'], ['káàsán', s('àsán', 'the midday'), 'good afternoon'], ['kúùrọ̀lẹ́', s('ìrọ̀lẹ́', 'the early evening'), 'good evening, before dark'], ['káalẹ́', s('alẹ́', 'the evening'), 'good evening, after dark']];
const one = ([t, w, en]) => made(row('', ku, w), t, en), polite = ([t, w, en]) => made(row('', you, ku, w), 'ẹ ' + t, en);
const DAY = { friend: HOURS.map(one), elder: HOURS.map(polite), many: HOURS.map(polite) }, WHOM = { friend: 'Greet your friend', elder: 'Greet Grandma', many: 'Greet the three people' };
const DAY_P = [
  ['You say it until noon. {àárọ̀} is “morning”, and {kú} is the word for greeting somebody on something.'], ['From noon until about four o’clock. {ọ̀sán} is “midday”, and in the greeting it is {àsán}.'], ['From about four until seven. {ìrọ̀lẹ́} is made of {rọ̀}, “to be soft”, and {alẹ́}: the soft part of the evening. English says good afternoon at the beginning of it, and good evening at the end.'], ['After about seven. When you part and somebody goes to bed, you say something else: {ó dàárọ̀}. You will find it <a href="#part-7">further down</a>.']
];

// ---- one friend, and what happens to him
const hap = (t, w, en, plainForm) => { s(t, ''); return plainForm ? row(en, ku, w) : made(row('', ku, w), t, en); };
const HAPPENS = { none: { row: row('', k('nle_hi', 'hello')) }, things: [
  { id: 'load', name: 'a heavy box', row: hap('kú ẹrù', s('ẹrù', 'the load'), 'I see that you are carrying a load.', 1), p: ['He has a box on his head, and that is what you greet him for.'] },
  { id: 'rain', name: 'rain', row: hap('kú òjò', s('òjò', 'the rain'), 'I see that you are in the rain.', 1), p: ['In English you might say “awful weather!” to somebody. Here the rain goes into the greeting itself.'] },
  { id: 'broom', name: 'some work', row: hap('kúuṣẹ́', { ...s('iṣẹ́', 'the work'), ...WORK }, 'well done, you are working'), p: ['{kúuṣẹ́} is one of the greetings you will need most. You say it to anybody who is working, and again when they have finished.'] },
  { id: 'bag', name: 'a journey', row: hap('kú ìrìn', k('irin_walk', 'the journey'), 'I see that you are on a journey.', 1), p: ['{ìrìn} is walking, and also a journey. You can say it to somebody who is setting out and to somebody who has arrived.'] }
] };
const HAPPENS_T = [{ key: 'none', t: 'Nothing', rows: [HAPPENS.none.row], p: ['Nothing special is happening, so you just say hello: [[ǹlẹ́|kit:nle_hi]]. To Grandma it would be [[ẹ ǹlẹ́|kit:e_nle_hello]].'] }, ...HAPPENS.things.map((t) => ({ key: t.id, t: t.name, rows: [t.row], p: t.p }))];

const Oo = s('òo', 'yes, thank you'), fine = k('daadaa_good', 'well', 'dáadáa'), se = s('ṣé', 'is it so?'), ni = k('ni_to_be', 'it is', 'ni'), peace = s('àlàáfíà', 'peace'), how = s('ńkọ́', 'what about?'), all = s('gbogbo', 'all'), home = k('ile_home', 'home', 'ilé');
s('dáadáa ni', ''); const M = {
  elders: [
    { t: 'He is standing', pic: 'stands', act: 'Let the sun move on', undo: 'Touch it to do it again', row: (s('ẹ kú ìdúró', ''), row('I see that you are standing and waiting.', you, ku, s('ìdúró', 'the standing'))), p: ['The sun has gone right across the sky, and he is still standing there. So that is his greeting. {dúró} is “to stand” and also “to wait”.'] },
    { t: 'He is sitting', pic: 'sits', act: 'Pull the curtain open', undo: 'Touch it to do it again', row: made(row('', ku, s('ìjókòó', 'the sitting')), 'kúùjókòó', 'I see that you are sitting there'), p: ['You come into a room, and somebody is already sitting there. {jókòó} is “to sit”.'] },
    { t: 'At the market', pic: 'market', act: 'Walk up to her table', undo: 'Touch her to do it again', row: (s('ẹ kú ọjà', ''), row('Greetings on the market.', you, ku, k('oja_market', 'the market', 'ọjà'))), p: ['You greet her before you ask what the oranges cost.'] },
    { t: 'At work', pic: 'works', act: 'Paint the wall with him', undo: 'Touch it to do it again', row: made(row('', you, ku, { ...s('iṣẹ́', 'the work'), ...WORK }), 'ẹ kúuṣẹ́', 'well done, you are working'), p: ['To your friend it was {kúuṣẹ́}. He is older than you, so {ẹ} goes in front.'] },
    { t: 'After a long time', pic: 'days', act: 'Let three days go by', undo: 'Touch him to do it again', row: (s('ẹ kú ọjọ́ mẹ́ta', ''), row('It has been a long time!', you, ku, k('ojo_day', 'day', 'ọjọ́'), s('mẹ́ta', 'three'))), p: ['You have not seen each other for three days, and you greet him for them. People also say it when it has been much longer than three days.'] }
  ],
  comes: [{ pic: 'comes', act: 'Bring her in through the gate', undo: 'Touch her to do it again', row: made(row('', you, ku, k('abo_arrival', 'coming back', 'àbọ̀')), 'ẹ káàbọ̀', 'welcome'), then: made(row('', you, ku, home), 'ẹ kúulé', 'greetings to you at home'), p: ['She has come back, so she is greeted for that: {ẹ káàbọ̀}. Now it is her turn. What are the others in the middle of? They are at home, {ilé}, and so she says {ẹ kúulé}.', 'In {àbọ̀} there is [[bọ̀|kit:bo_return]], “to come back”. Here is somebody saying it at a school: [[Ẹ káàbọ̀ sí ilé-ẹ̀kọ́ wa.|ex:2f890221]] “You are welcome to our school.”'] }],
  answer: [{ pic: 'answer', act: 'Make her answer long', undo: 'Touch it to do it again', row: row('Yes, thank you.', Oo), then: made(row('', Oo, you, ku, HOURS[0][1], s('náà', 'too')), 'òo ẹ káàárọ̀ náà', 'yes, good morning to you too'), p: ['{òo} is said slowly. It shows that you have heard the greeting and accept it. Then you can give the same greeting back and add {náà}, “too”.'] }],
  how: [
    { t: 'Everybody at home', pic: 'door', act: 'Open the door', undo: 'Touch it to do it again', row: line('gbogbo ilé ńkọ́', 'How is everybody at home?', all, home, how), then: line('dáadáa ni', 'They are fine.', fine, ni), p: ['{ńkọ́} is a very useful little word. Put it behind somebody, and you have asked after them. You can go through the whole house in this way, one person after the other.'] },
    { t: 'Did you sleep well?', pic: 'slept', act: 'Pull the blanket away', undo: 'Touch it to do it again', row: line('ṣé o sùn dáadáa', 'Did you sleep well?', se, 'you', k('sun_to_sleep', 'sleep', 'sùn'), fine), then: line('mo sùn dáadáa', 'I slept well.', k('mo_i', 'I'), k('sun_to_sleep', 'sleep', 'sùn'), fine), p: ['{ṣé} at the beginning makes a question that you can answer with yes or no. Yes is [[bẹ́ẹ̀ni|kit:beeni_yes]].'] }
  ],
  body: [
    { t: 'A girl kneels', pic: 'kneels', act: 'Bring her down on her knees', undo: 'Let her stand up again', row: made(row('To kneel to the ground.', s('kún', 'to kneel'), k('ile_land', 'the ground', 'ilẹ̀')), 'kúnlẹ̀', 'to kneel'), p: ['She greets Grandma with her knees as well as with her words. Then Grandma says {Dìde}, “stand up”.'] },
    { t: 'A boy lies down', pic: 'lies', act: 'Bring him down flat', undo: 'Let him stand up again', row: made(row('To lie down towards the ground.', s('dọ̀', 'to lie'), s('bá', 'towards'), k('ile_land', 'the ground', 'ilẹ̀')), 'dọ̀bálẹ̀', 'to lie down flat in greeting'), p: ['In both words the ground is at the end, {ilẹ̀}. Many families do only a small part of this today: a quick bend of the knees, or a hand towards the ground.'] }
  ],
  name: [{ pic: 'card', act: 'Lift his card', undo: 'Touch it to do it again', row: line('kí ni orúkọ rẹ', 'What is your name?', s('kí', 'what'), ni, s('orúkọ', 'name'), 'your'), then: line('orúkọ mi ni Olúfẹ́mi', 'My name is Olufemi.', s('orúkọ', 'name'), k('mi_my', 'my'), ni, 'Olufemi'), p: ['Look at where {ni} stands. In the question it comes straight after {kí}, “what”, and in the answer it comes straight before the name.', 'You can also ask in this way: [[Sọ orúkọ rẹ fún mi.|ex:ed5c97b7]] “Tell me your name.”'] }],
  until: [
    { t: 'Good night', pic: 'dawn', act: 'Pull the sun up', undo: 'Touch it to do it again', row: made(row('Until it is morning.', s('ó', 'it'), s('di', 'becomes'), s('àárọ̀', 'morning')), 'ó dàárọ̀', 'good night'), p: ['Literally it says “until it is morning”, because that is when you will see each other again.'] },
    { t: 'Goodbye', pic: 'leaves', act: 'Walk her to the gate', undo: 'Touch her to do it again', row: sent('b4ee2e3c', 'Goodbye, mother, I will see you tomorrow.', ['it', 'until coming back', 'mother', 'I will', 'see', 'you', 'tomorrow']), p: ['In [[dàbọ̀|kit:dabo_until_return]] there is {àbọ̀}, the coming back. It is the same one as in {káàbọ̀}, “welcome”.'] }
  ]
};

const u = (t, en) => s(t, en), i_ = u('ì', ''), a_ = u('à', '');
const HISTORY = {
  kaaro: J(u('káàárọ̀', 'good morning'), [ku, HOURS[0][1]], [2]), kuuse: J(u('kúuṣẹ́', 'greetings on your work'), [ku, u('iṣẹ́', 'work')], [2]), kaale: J(u('káalẹ́', 'good evening'), [ku, HOURS[3][1]], [2]), kuule: J(u('kúulé', 'greetings to you at home'), [ku, home], [2]),
  irole: J(u('ìrọ̀lẹ́', 'the early evening'), [i_, k('ro_soft', 'to be soft', 'rọ̀'), HOURS[3][1]], [1, 2.5], { loses: true }), ijokoo: J(u('ìjókòó', 'sitting'), [i_, k('jokoo_sit', 'to sit', 'jókòó')], [1], { loses: true }), irin: J(k('irin_walk', 'a walk, a journey', 'ìrìn'), [i_, k('rin_to_walk', 'to walk', 'rìn')], [1], { loses: true }), abo: J(k('abo_arrival', 'the coming back', 'àbọ̀'), [a_, k('bo_return', 'to come back', 'bọ̀')], [1], { loses: true })
};

// ---- somebody whom the reader has to find
const cold = (t, en, ...of) => ({ yo: s(t, '').yo, en, of });
const COLD = { work: cold('ẹ kúuṣẹ́', 'well done, you are working', ku, u('iṣẹ́', 'work')), sit: cold('kúùjókòó', 'greetings on sitting there', ku, u('ìjókòó', 'sitting')), stand: cold('ẹ kú ìdúró', 'greetings on standing there', ku, u('ìdúró', 'standing')), market: cold('ẹ kú ọjà', 'greetings on the market', ku, k('oja_market', 'market', 'ọjà')), load: cold('ẹ kú ẹrù', 'greetings on the load', ku, u('ẹrù', 'load')), come: cold('ẹ káàbọ̀', 'welcome', ku, k('abo_arrival', 'the coming back', 'àbọ̀')), rain: cold('kú òjò', 'greetings on the rain', ku, u('òjò', 'rain')), night: cold('ẹ káalẹ́', 'good evening', ku, u('alẹ́', 'evening')) }, ORDER = ['market', 'rain', 'sit', 'come', 'work', 'night', 'load', 'stand'];

const look = (n, w) => `<div class="look"${w ? ` id="w-${w}"` : ''} data-scene="${n}"${w ? ` data-word="${w}"` : ''}></div>`, pair = (...w) => `<div class="pairs">${w.map((x) => look('hinge', x)).join('')}</div>`;
const PAGE = [
  { part: 1, h: 'Who are you greeting?', p: ['Touch Grandma at the top of the page, and then touch your friend. For Grandma there is one more board in front: [[ẹ|kit:e_you]], “you”. It is the “you” for somebody older than you, and also for several people at once. So the three people under the cloth are greeted with {ẹ} too, even though one of them is a little girl.', 'To one friend of your own age you leave it out.'] },

  { part: 2, h: 'It is not only about the time', p: ['In English you greet people by the clock: good morning, good evening. In Yorùbá the morning is only one of the things that can be going on. You notice what somebody is doing, or what is happening to them, and you greet them for that.'] },
  { id: 'happens', h: 'Do something to him', before: ['Your friend is standing in the street, and you can decide what happens to him.'], at: [look('happens'), tells('happens-tells', HAPPENS_T)], after: ['The first board never changes. {kú} is only used for greeting, and what comes behind it is whatever is happening.'], q: 'The greetings for the rain and for work are from the textbook Yorùbá Yé Mi. The one for the load is printed with {ẹ}, for an elder. We left it out for a friend, as E. C. Rowlands says one can.' },
  { id: 'elders', h: 'What are they in the middle of?', before: ['Now go down the street and look at everybody.'], at: [moments('elders', M.elders)], after: ['Nobody has a complete list. A hundred and seventy years ago a traveller wrote that he had come to a hundred of these greetings and more. In Sierra Leone people called the Yorùbá the Aku, because they heard them say it so often.', 'Some of them also say thank you, or that you are sorry for somebody. <a href="../thank-you-2/#feast">The ones for thanking people after a party are on the thank-you page.</a>'], q: 'From Rowlands, from Armstrong and Awujọọla’s Book of Greetings and Responses (1969) and from Wiktionary. The traveller was T. J. Bowen, in 1857.' },

  { part: 3, h: 'How the greeting grows together', p: ['You have seen the boards run together. Two vowels meet, the {ú} of {kú} and the first one of the next word, and one of them changes to be like the other.'] },
  { id: 'join', h: 'Slowly and fast', before: ['Move the slider and watch which vowel wins.'], at: [pair('kaaro', 'kuuse', 'kaale', 'kuule')], after: ['If the next word begins with {i}, the {i} changes into {u}, and you hear a long {u}: {kúuṣẹ́}, {kúulé}. If it begins with any other vowel, it is the {u} of {kú} that changes: {káàárọ̀}, {káalẹ́}.', 'You can also leave the two words apart. Rowlands says that {káàbọ̀} may be no more than a quick “hello”, and that {kú àbọ̀}, said slowly, is more like “I am very glad to see you”.'] },
  { id: 'made', h: 'The words inside', how: 'Cloth with a seam is one word that was sewn together from older words. Touch it to lift the cloth, then touch an old word.', at: [cloths('irole', 'ijokoo', 'irin', 'abo')], after: ['Many of the words after {kú} are nouns made from verbs: “to sit” becomes “sitting”, and “to walk” becomes “walking”. Yorùbá makes such a noun by putting a vowel in front of the verb. So if you know the verb, you can often recognise the greeting.', '<a href="../body/#day">The word for daybreak is made in a different way, from “eye” and “clear”. You can see it on the page about the body.</a>'] },

  { part: 4, h: 'And what do they say?', p: ['When somebody greets you, you answer. Here is how.'] },
  { id: 'answer', h: 'Wait for the answer', at: [moments('answer', M.answer)] },
  { id: 'comes', h: 'Welcome, and the answer to it', at: [moments('comes', M.comes)] },

  { part: 5, h: 'How are you?', p: ['After the greeting come the questions. {Ṣé àlàáfíà ni?} is “is it peace?”, and you can answer with the same word: {Àlàáfíà ni}. If they ask with {dáadáa}, “well”, you answer with that: {Ṣé dáadáa ni?} {Dáadáa ni}.', 'You will also hear {A dúpẹ́}, “we give thanks”. <a href="../thank-you-2/#film">The thank-you page explains why that is an answer to “how are you?”.</a>'] },
  { id: 'how', h: 'Ask after them', at: [moments('how', M.how)], after: ['These answers are recorded: [[Mo wà dáadáa.|ex:2f0e13b9]] “I am fine.” And [[Ara mi yá dáadáa.|ex:d2447a76]] “I am feeling well.” When somebody is not fine, <a href="../feelings/">they can tell you what is wrong</a>.'], q: 'The questions and answers in the pictures are from Yorùbá Yé Mi.' },

  { part: 6, h: 'With your body, and with your name', p: ['When children greet somebody older, they also kneel or lie down.'] },
  { id: 'body', at: [moments('body', M.body)], after: ['{kúnlẹ̀} is a verb and a noun joined into one word. <a href="../after-the-verb/">There are hundreds of them.</a>'], q: 'What girls and boys do is described in Yorùbá Yé Mi. That many families do less today is our own remark.' },
  { id: 'name', h: 'Somebody you have never met', at: [moments('name', M.name)] },

  { part: 7, h: 'Until we meet again', p: ['Greetings are about what is happening now. When people part, they talk about the next time they will meet.'] },
  { id: 'until', at: [moments('until', M.until)], after: ['For good night some people write and say {ó dààárọ̀}, with a longer vowel. Till tomorrow is {ó dọ̀la}. {ọ̀la} is “tomorrow”.'] },

  { part: 8, h: 'Greet them all', p: ['You have a greeting, and you do not know yet who it is for. Look at the people and see what they are in the middle of.'] },
  { id: 'cold', at: [look('cold'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another greeting</button></div>'] }
];

// ---- the answers at the top, in a list
const LIST = [['By the time of day', ['Good morning', 'ẹ káàárọ̀', 'until noon'], ['Good afternoon', 'ẹ káàsán', 'noon to four'], ['Good evening', 'ẹ kúùrọ̀lẹ́', 'four to seven'], ['Good evening', 'ẹ káalẹ́', 'after seven'], ['Good night', 'ó dàárọ̀', 'when you part']], ['Coming and going', ['Hello', 'ẹ ǹlẹ́', 'to an elder', 'kit:e_nle_hello'], ['Hi', 'ǹlẹ́', 'to a friend', 'kit:nle_hi'], ['Welcome', 'ẹ káàbọ̀', ''], ['Goodbye', 'ó dàbọ̀', '']], ['Asking', ['How are you?', 'ṣé àlàáfíà ni', ''], ['How is everybody at home?', 'gbogbo ilé ńkọ́', ''], ['I am fine', 'Mo wà dáadáa.', '', 'ex:2f0e13b9'], ['What is your name?', 'kí ni orúkọ rẹ', ''], ['My name is …', 'orúkọ mi ni', '']]];
const cap = (t) => t[0].toLocaleUpperCase('yo') + t.slice(1), q_ = (en, t) => (en.endsWith('?') ? t + '?' : en.endsWith('…') ? t + ' …' : t);
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Greetings in Yorùbá and English</h2>
<p>Move the sun, or touch somebody in the street. In the list, touch a red word to hear it. The black ones are not recorded yet. People often type them without the marks: e kaaaro, e kaasan, e kuurole, e kaale, e kaabo.</p></div>
${tells('street-tells', DAY_P.map((p, i) => ({ key: i, t: '', rows: [DAY.elder[i]], p })))}
<div class="names says">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(([en, t, when, key]) => { if (!key) s(t, ''); return `<li><span class="en">${en}${when ? `, ${when}` : ''}</span> ${key ? prose(`[[${t}|${key}]]`) : `<b lang="yo">${q_(en, cap(t).normalize('NFC'))}</b>`}</li>`; }).join('\n')}\n</ul></div>`).join('\n')}
</div>
</section>`;
const TOC = [['Who are you greeting?', 'An elder, a friend, or several people.', 'Who'], ['It is not only about the time:', 'rain, a load, work, a journey.', 'What'], ['How the greeting grows together:', 'which vowel wins.', 'Join'], ['And what do they say?', 'The answer, and welcome.', 'Answer'], ['How are you?', 'And how is everybody at home?', 'How'], ['With your body, and with your name:', 'kneeling, lying flat, and “what is your name?”', 'Body'], ['Until we meet again:', 'good night and goodbye.', 'Until'], ['Greet them all:', 'find the person for the greeting.', 'Find']];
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
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>“Good morning” is ${yo(G4[0])}, “good afternoon” is ${yo(G4[1])}, “good evening” is ${yo(G4[3])}, and “welcome” is ${yo('Ẹ ' + w('káàbọ̀'))}.</p>
<p>All four begin in the same way. What is the part that they share? Move the sun across the sky, and watch the greeting being put together.</p>
</section>
<div class="look first-wall" data-scene="street" role="group" aria-label="A street with the sun above it. Move the sun, or touch somebody to greet them."></div>
${names}
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>Parts 1 and 2 show you how to greet almost anybody. Part 5 is for the questions that come after the greeting.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Day', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../days/">Days and time in Yorùbá</a> <a href="../first/">The important word first in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../after-the-verb/">The word after the verb in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x))].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, day: DAY, whom: WHOM, happens: { none: HAPPENS.none, things: HAPPENS.things.map(bare) }, cold: COLD, coldOrder: ORDER, coldAsk: 'Who is it for?', moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/greetings/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

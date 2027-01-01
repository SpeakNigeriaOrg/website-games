// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/actions-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/doing/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/doing/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, cut, k, s, line, row, sent, J, prose, ps, moments, cloths, plain, block, known, tells } = kit('actions-forms.md');
// ---- the first picture: take a thing, and then come with it or go with it. The last word is the way that the reader pulls
const COME = k('wa_come', 'come', 'wá'), GO = k('lo_go', 'go', 'lọ');
const thing = (verb, what, a, b) => ({ wa: row(a, verb, what, COME), lo: row(b, verb, what, GO) });
const THINGS = {
  shoes: { en: 'the shoes', ...thing(k('mu_take', 'take', 'mú'), k('bata_shoe', 'shoes', 'bàtà'), 'Bring the shoes.', 'Take the shoes away.') },
  chair: { en: 'the chair', ...thing(k('gbe_put', 'carry', 'gbé'), k('aga_chair', 'chair', 'àga'), 'Bring the chair.', 'Take the chair away.') },
  books: { en: 'the books', ...thing(s('kó', 'gather up'), s('ìwé', 'books', { say: cut('8028d52a', 2) }), 'Bring the books.', 'Take the books away.') }
};
const BRING_P = [
  { key: 'shoes', rows: [THINGS.shoes.wa, THINGS.shoes.lo], p: ['{mú} is “to take”, {wá} is “to come” and {lọ} is “to go”. He takes the shoes, and then he comes to you or goes away. So “bring” is “take” and “come”, one verb for each thing that he does. {mú} is for something light, or for a person whom you bring along.'] },
  { key: 'chair', rows: [THINGS.chair.wa, THINGS.chair.lo], p: ['A chair has to be lifted and carried, and so the first verb is {gbé}. The last one is still {wá} or {lọ}.'] },
  { key: 'books', rows: [THINGS.books.wa, THINGS.books.lo], p: ['{kó} is for picking up several things at once. The word {ìwé} does not change, so it is the verb that tells you that there are several books.'] }
];
// ---- orders without English. In the last three the board in the middle is bare, and the first verb has to tell what to take
const ORDERS = [['shoes', 'wa'], ['chair', 'lo'], ['books', 'wa'], ['chair', 'wa', 1], ['books', 'lo', 1], ['shoes', 'lo', 1]];
// ---- a verb that opens. The pieces, and where each of them stands before (a) and after (b)
const WHO = {
  door: { t: 'The door', pic: 'shutter', act: 'Pull him into the picture', undo: 'Touch him to do it again', a: { ...line('ilẹ̀kùn náà padé', 'The door is shut.', 'door', 'the', 'shut') }, b: { ...line('Adé pa ilẹ̀kùn náà dé', 'Ade shut the door.', 'Ade', 'shut', 'door', 'the', '') }, bits: [['ilẹ̀kùn', 0, 2, 'door'], ['náà', 1, 3, 'the'], ['pa', 2, 1, ''], ['dé', 3, 4, ''], ['Adé', null, 0, 'Ade']], say: k('pade_shut', 'shut', 'padé').say, p: ['The door is shut, and nobody says who did it. There is no object, and the verb is one word, {padé}. In the second sentence {Adé} shuts something, so there is an object, the door. It goes between {pa} and {dé}.', 'The same happens with a pot: [[Jọ̀wọ́, pa ìkòkò náà dé.|ex:af7b623a]] Please, cover the pot.'] },
  yam: { t: 'The yam', pic: 'spoilt', act: 'Pull him into the picture', undo: 'Touch him to do it again', a: { ...line('Ó ti bà jẹ́', 'It is spoilt.', 'it', 'has', 'spoil', '') }, b: { ...line('Olú ba iṣu jẹ́', 'Olu spoilt the yam.', 'Olu', 'spoilt', 'yam', '') }, bits: [['Ó', 0, null, 'it'], ['ti', 1, null, 'has'], ['bà', 2, 1, '', 'ba'], ['jẹ́', 3, 3, ''], ['Olú', null, 0, 'Olu'], ['iṣu', null, 2, 'yam']], p: ['In the second sentence the yam is the object, and it goes between {ba} and {jẹ́}. The tone changes as well: {bà} has a low tone, but in front of a noun it becomes {ba}, with a mid tone.'] }
};
// ---- one small word for the whole row
const goods = (en, w) => row(en, s('Awakọ̀', 'driver'), s('náà', 'the'), w, s('kẹ́rù', 'pack goods'), GO, k('si_toward', 'to', 'sí'), k('oja_market', 'market', 'ọjà'));
const DRIVE = { will: goods('The driver will take goods to the market.', s('máa', 'will', { say: cut('af14b21e', 1) })), now: sent('87762c96', 'The driver is taking goods to the market.', ['driver', 'the', '-ing', 'pack goods', 'go', 'to', 'market']), has: goods('The driver has taken goods to the market.', k('ti_have', 'has', 'ti')) };
const DRIVE_P = [
  { key: 'will', rows: [DRIVE.will], p: ['{máa} says that he is going to do it. Drive him to the market and watch that word. It is the only one that changes.'] },
  { key: 'now', rows: [DRIVE.now], p: ['{ń} says that he is doing it now. There are two verbs, to load and to go, but you say {ń} only once, before the first one.'] },
  { key: 'has', rows: [DRIVE.has], p: ['{ti} says that he has done it. It is said once and counts for both verbs.'] }
];
// ---- pictures
const again = 'Touch it to do it again';
const M = {
  take: [
    { t: 'The water', pic: 'water', act: 'Bring the water', undo: again, row: sent('c5bd4df9', 'Bring me some water.', ['take', 'water', 'come', 'give', 'me']), p: ['There are three verbs here. She takes the water, she comes with it, and she gives it to you. “For me” is really “give me”.'] },
    { t: 'The box', pic: 'box', act: 'Pull the box over', undo: again, row: sent('b7fcb153', 'Please pull it over here.', ['please', 'pull', 'it', 'come', 'to here']), p: ['You pull it, and it comes. The first verb says what you do, and the second one says which way it goes.'] },
    { t: 'The bird', pic: 'fly', act: 'Take the bird up', undo: again, row: sent('63697bc8', 'The bird flew to the top of the tree.', ['bird', 'the', 'fly', 'go', 'to', 'head', 'tree']), p: ['Nothing is carried here, but it works in the same way. {fò} is how it moves, and {lọ} is the direction, away from where you are standing.'] }
  ],
  give: [
    { t: 'The money', pic: 'money', act: 'Give her the money', undo: again, row: sent('dcf046f9', 'Father gave me money.', ['Father', 'gave', 'me', '', 'money']), p: ['Here {fún} is the only verb, and it is “give”. The person comes straight after it, and the thing comes later, after {ní}.'] },
    { t: 'The cap', pic: 'cap', act: 'Put the cap on his head', undo: again, row: sent('69695a0a', 'I bought a cap for my father.', ['I', 'bought', 'cap', 'give', 'father', 'my']), p: ['First he buys the cap, and then he gives it. {fún} is the verb “to give”, and in sentences like this it does the work of the English word “for”.'] }
  ],
  use: [
    { t: 'The comb', pic: 'comb', act: 'Comb his hair', undo: again, row: sent('9e5a34da', 'I combed my hair with a comb.', ['I', 'used', 'comb', 'comb', 'hair', 'my']), p: ['He takes the comb, and then he combs. If you say it in this order, you do not need a word for “with”.'] },
    { t: 'The bird', pic: 'touch', act: 'Touch it, but gently', undo: again, row: sent('8f6268a1', 'He touched it lightly.', ['he', 'used', 'hand', 'touch', 'it', 'lightly']), p: ['{fi} is also used for a part of your own body, here the hand. {fẹ́ẹ́rẹ́fẹ́} is how he does it.'] },
    { t: 'The picture', pic: 'show', act: 'Turn the picture round', undo: again, row: sent('50374b2f', 'The teacher showed the students a picture.', ['teacher', 'the', 'used', 'picture', 'appear', 'the', 'students']), p: ['The teacher takes a picture and lets it be seen. {fi} and {hàn} together are the usual way to say “show”.'] }
  ],
  with: [
    { t: 'At their house', pic: 'gone', act: 'Open the door', undo: again, row: sent('625663d8', 'I didn’t meet them at home.', ['I', 'not', 'meet', 'them', 'at home']), p: ['{bá} is “to meet”. He came to see them, but there was nobody to meet.'] },
    { t: 'The cloth', pic: 'fold', act: 'Bring Fola to the other end', undo: again, row: line('Fọlá, wá bá mi ká aṣọ', 'Fola, come and help me fold the cloth.', 'Fola', 'come', 'meet', 'me', 'fold', 'cloth'), p: ['Now a second verb follows. {Fọlá} comes and meets him, and then they fold the cloth, {ká aṣọ}. When {bá} stands before another verb, it says whom you do it with. That is also how you ask for help: {bá mi}, and then what needs to be done.'] },
    { t: 'The fight', pic: 'fight', act: 'Pull them apart', undo: again, row: sent('190ef0a5', 'Don’t fight with your friends.', ['do not', '', 'meet', 'the', 'friends', 'your', 'fight']), p: ['It is the same order as with the cloth: {bá}, then the people, then what you do with them. {jà} is “to fight”.'] },
    { t: 'The umbrella', pic: 'rainy', act: 'Open it for her', undo: again, row: line('Bá mi ga agbòjò yìí', 'Help me open this umbrella.', 'meet', 'me', 'raise', 'umbrella', 'this'), p: ['It takes two to fold a big cloth, but one person can open an umbrella. {bá mi} is also what you say when somebody does the whole job for you: {Alágbẹ̀dẹ ló bá mi rọ àdá yẹn}, it was a blacksmith who made that cutlass for me.'] }
  ],
  away: [
    { t: 'Throw it away', pic: 'throw', act: 'Throw it in the basket', undo: again, row: sent('db3ef95e', 'Throw it away.', ['throw', 'it', 'away']), p: ['{sọ} is to throw, and {nù} is away. {nù} never stands alone. It always comes after another verb, and the thing that you throw away goes between the two.'] },
    { t: 'Hold on to it', pic: 'grip', act: 'Catch the balloon', undo: again, row: sent('b9f0c62e', 'I held on to it.', ['I', 'grip', 'it', 'hold']), p: ['“To hold on to” is made of two verbs, {dì} and {mú}. “It” goes between them, and here it is only one vowel, {í}.'] }
  ]
};
// ---- words that are made of older ones
const HISTORY = {
  sare: J(k('sare_run', 'run', 'sáré'), [s('sá', 'run, flee'), k('ere_game', 'race, play', 'eré')], [2], { loses: 1 }),
  korin: J(k('korin_sing', 'sing', 'kọrin'), [k('ko_recite', 'recite', 'kọ'), k('orin_song', 'song', 'orin')], [2], { loses: 1 }),
  patewo: J(k('patewo_clap', 'clap', 'pàtẹ́wọ́'), [s('pa', 'put together'), s('àtẹ́', 'something flat'), k('owo_hand', 'hand', 'ọwọ́')], [1, 4], { loses: 1 }),
  kunle: J(s('kúnlẹ̀', 'kneel'), [s('kún', 'kneel'), k('ile_land', 'ground', 'ilẹ̀')], [3], { loses: 1 }),
  apeja: J(s('apẹja', 'fisherman'), [s('a', ''), k('pa_kill', 'kill', 'pa'), s('ẹja', 'fish')], [1, 2], { loses: 1 }),
  aranso: J(s('aránṣọ', 'tailor'), [s('a', ''), s('rán', 'sew'), k('aso_cloth', 'clothes', 'aṣọ')], [1, 4], { loses: 1 }),
  agbaboolu: J(s('agbábọ́ọ̀lù', 'footballer'), [s('a', ''), k('gba_sweep', 'kick', 'gbá'), k('boolu_ball', 'ball', 'bọ́ọ̀lù')], [1, 4], { loses: 1 })
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'Take, then come', p: ['In English one verb often covers several steps. In Yorùbá each step can have a verb of its own, and the verbs stand in the order in which things happen.'] },
  { id: 'take', at: [moments('take', M.take)], after: ['It can be a longer way as well: {Wá gbé àpò yìí sí yàrá ìyá ẹ}. Come and take this bag to your mother’s room. First you come, then you lift it, and the room is where it ends up.', 'The same two verbs, {gbé} and {lọ}, are in a way of saying that somebody is fast asleep: {Oorun ti gbé e lọ}. Word for word, sleep has carried her away.'], q: 'Which verb goes with which load is in Rowlands’ textbook. The bag and the sleep are from Wiktionary.' },

  { part: 2, h: 'Do it, then give it' },
  { id: 'give', at: [moments('give', M.give)], after: ['“Tell me” is made with {fún} as well. You say something and give it to me: [[Sọ orúkọ rẹ fún mi.|ex:ed5c97b7]] Tell me your name.', 'And cooking: [[Ìyá mi ń dáná ìrẹsì fún wa.|ex:d81ce32f]] My mother is cooking rice for us.'] },

  { part: 3, h: 'Take it, then use it', p: ['{fi} is to use something. It brings in the comb or the broom or the spoon, and then a second verb says what is done with it.'] },
  { id: 'use', at: [moments('use', M.use)], after: ['{fi} always wants that second verb. {Mo fi ṣíbí jẹ ìrẹsì}: I used a spoon and ate rice. If you only want to say that you used one, the verb is {lò}: {Mo lo ṣíbí}.', '<a href="../at-home/#sweep">On the page about the house, a mother takes a broom and sweeps.</a>'], q: 'The two sentences about the spoon are from Wiktionary.' },

  { part: 4, h: 'Meet somebody, then do it together', p: ['The comb came into the sentence with {fi}, because it was a thing that you use. A person comes in with a different verb.'] },
  { id: 'with', at: [moments('with', M.with)], q: 'That {bá} is “to meet” and does the work of “with” is from Rowlands’ Teach Yourself Yoruba. The cloth, the umbrella and the blacksmith are from Wiktionary, and the other two sentences are our recordings.' },

  { part: 5, h: 'Who did it?', p: ['Some verbs have two parts. When there is no object, the two parts stand together. When somebody does it to something, the object goes between the two parts.'] },
  { id: 'who', at: [`<div class="moments" id="m-who"><div class="answer"><div class="tabs"><button type="button" aria-pressed="true">The door</button><button type="button" aria-pressed="false">The yam</button></div></div>${look('who', 'data-key="who" role="group" aria-label="Something has happened, and somebody is hiding"')}\n${tells('who-tells', Object.entries(WHO).map(([key, w]) => ({ key, rows: [w.a, w.b], p: w.p })))}</div>`], after: ['The Yorùbá name for such a verb is {ọ̀rọ̀-ìṣe ẹlẹ́là}, a verb that is split.'], q: 'The door is from an article by Parrish and Feldscher, 2019. The yam and the name are from Wiktionary.' },
  { id: 'away', at: [moments('away', M.away)], after: ['“Help” opens too: [[Jọ̀wọ́, ràn mí lọ́wọ́.|ex:c7257e12]] Please, help me. <a href="../thank-you-2/#help">On the thank-you page you can open that one yourself.</a>'] },

  { part: 6, h: 'Will take, is taking, has taken' },
  { id: 'drive', at: [look('drive', 'role="group" aria-label="A road, a lorry, and the market at the end"'), tells('drive-tells', DRIVE_P)], after: ['It is the same with the sleeper from above. In {Oorun ti gbé e lọ} there are two verbs, and one {ti}.', '<a href="../../topics/?t=doing&amp;l=2">Practise this with two games</a>: read who is doing what, and then make such a sentence yourself.'], q: 'The rule is in Oluseye Adesola’s Yorùbá grammar.' },

  { part: 7, h: 'Verbs joined to a noun', p: ['Some verbs have a noun joined to them: the usual object of the verb. <a href="../after-the-verb/">The page about the word after the verb explains how this works.</a>'] },
  { id: 'inside', how: 'Lift a cloth, then touch an old word.', at: [cloths('sare', 'korin', 'patewo', 'kunle')] },
  { id: 'doer', before: ['Put an {a} in front of what somebody does, and you have the person who does it.'], at: [cloths('apeja', 'aranso', 'agbaboolu')], after: ['A footballer is literally “one who kicks a ball”, and a fisherman is “one who kills fish”.'], q: 'All of these are from Wiktionary.' },

  { part: 8, h: 'Do what it says', p: ['Now there is no English. Read the boards, touch the right thing, and then bring it here or take it away. In the last three the board in the middle is bare, but the first verb still tells you what to pick up.'] },
  { id: 'orders', at: [look('bring', 'data-mode="seek" role="group" aria-label="A boy, three things to carry, and a house far away"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'] }
];
const HEAR = (id, yo, en) => { const w = k(id, en, yo); return `<li>${prose(w.say ? `[[${yo}|kit:${id}]]` : `{${yo}}`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => HEAR(...x)).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Verbs to say and do</h2><p>The first three are the ones from the picture. People often type them without the marks: mu wa, mu lo.</p></div>
<div class="names">
${list('Coming and going', [['wa_come', 'wá', 'to come'], ['lo_go', 'lọ', 'to go'], ['rin_to_walk', 'rìn', 'to walk'], ['sare_run', 'sáré', 'to run'], ['fo_jump', 'fò', 'to jump, to fly'], ['yara_hurry', 'yára', 'to hurry'], ['ra_crawl', 'rá', 'to crawl'], ['subu_to_fall', 'ṣubú', 'to fall'], ['jokoo_sit', 'jókòó', 'to sit down'], ['dide_stand', 'dìde', 'to stand up']])}
${list('With your hands', [['mu_take', 'mú', 'to take, to hold'], ['gbe_put', 'gbé', 'to lift, to carry'], ['fa_to_pull', 'fà', 'to pull'], ['ti_push', 'tì', 'to push'], ['so_throw', 'sọ', 'to throw'], ['ge_cut', 'gé', 'to cut'], ['fo_wash', 'fọ̀', 'to wash a thing'], ['we_to_bathe', 'wẹ̀', 'to bathe'], ['si_open', 'ṣí', 'to open'], ['ko_write', 'kọ', 'to write'], ['patewo_clap', 'pàtẹ́wọ́', 'to clap']])}
${list('And the rest of the day', [['jeun_eat', 'jẹun', 'to eat'], ['mu_to_drink', 'mu', 'to drink'], ['so_say', 'sọ', 'to say'], ['ri_see', 'rí', 'to see'], ['wo_to_look', 'wò', 'to look'], ['korin_sing', 'kọrin', 'to sing'], ['jo_dance', 'jó', 'to dance'], ['ka_read', 'kà', 'to read, to count'], ['ra_buy', 'rà', 'to buy'], ['fun_give', 'fún', 'to give'], ['sun_to_sleep', 'sùn', 'to sleep']])}
</div>
<div class="answer"><p><a href="../actions/">Touch a verb and a boy does it.</a></p></div>
</section>`;
const TOC = [['Take, then come:', 'some water, a box and a bird.', 'Come'], ['Do it, then give it:', 'money and a cap.', 'Give'], ['Take it, then use it:', 'a comb, a finger and a picture.', 'Use'], ['Meet somebody, then do it together:', 'a cloth to fold, a fight and an umbrella.', 'With'], ['Who did it?', 'A door and a yam, and somebody who is hiding.', 'Who'], ['Will take, is taking, has taken:', 'a lorry on its way to the market.', 'When'], ['Verbs joined to a noun:', 'run, sing, clap, and the people who do it.', 'Inside'], ['Do what it says:', 'six orders without English.', 'Do it']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'doing/', title = 'Bring, take and give in Yorùbá';
const desc = 'Bring in Yorùbá is two verbs, mú and wá: take, then come. Take away is mú and lọ. Pull a boy towards you or send him away and see the verbs change, with recordings.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['mú wá', 'mú lọ', 'gbé', 'fún', 'fi', 'padé'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Bring, take and give', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: mú wá, mú lọ, fún</title>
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
<p class="aloud">${prose('[[Mú bàtà rẹ wá.|ex:52170e02]]')}</p>
<p>Bring your shoes.</p>
<p>${prose('{bàtà rẹ} is “your shoes”. So “bring” must be the rest: {mú} in front of the shoes and [[wá|kit:wa_come]] behind them. Why does it take two words? Pull the boy towards you, then send him away, and watch the last board.')}</p>
</section>
<div class="look first-wall" data-scene="bring" role="group" aria-label="A boy, three things to carry, and a house far away"></div>
${tells('bring-tells', BRING_P)}
NAMES
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>Begin with the first two parts. You need them whenever you ask somebody to bring you something or do something for you.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../describing/">Describing things in Yorùbá</a> <a href="../in-colour/">Colours in Yorùbá</a> <a href="../creatures/">Animals in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../body/">Body parts in Yorùbá</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, things: THINGS, orders: ORDERS, drive: DRIVE, moments: { ...Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])), who: Object.values(WHO).map(({ b, ...w }) => ({ ...bare(w), row: b })) } }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/doing/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

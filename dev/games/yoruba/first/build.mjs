// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/stress-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/first/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/first/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, X, cut, k, s, sent, line, row, made, J, prose, moments, cloths, grown, grows, plain, block, known, tells } = kit('stress-forms.md');
const cap = (w) => ({ ...w, yo: w.yo[0].toUpperCase() + w.yo.slice(1) }), LO = s('ló', 'it is that', { say: cut('e29574c8', 2) }), NI = k('ni_to_be', 'it is that', 'ni');
const WHO = [k('mama_mother', 'mother', 'màmá'), k('baba_father', 'father', 'bàbá')], WHAT = [k('aso_cloth', 'cloth', 'aṣọ'), k('bata_shoe', 'shoes', 'bàtà')], PLACE = k('oja_market', 'market', 'ọjà'), RA = s('ra', 'bought', { say: cut('2c4d6718', 1) }), GONE = k('ra_buy', 'bought', 'rà'), AT = k('ni_at', 'at, in', 'ní'), FROM = s('ti', 'there');
// ---- the first picture: a lamp over a stage. English shouts the word, Yorùbá brings it to the front
const full = (slot, who, what, up) => { const [a, b] = [WHO[who], WHAT[what]], [A, B] = [a.en, b.en]; return slot === undefined ? row(`${A[0].toUpperCase() + A.slice(1)} bought ${B} at the market.`, cap(a), RA, b, AT, PLACE) : slot === 0 ? row(`${A.toUpperCase()} bought ${B} at the market.`, cap(a), LO, RA, b, AT, PLACE) : slot === 1 ? row(`${A[0].toUpperCase() + A.slice(1)} bought ${B.toUpperCase()} at the market.`, cap(b), NI, cap(a), GONE, AT, PLACE) : row(`${A[0].toUpperCase() + A.slice(1)} bought ${B} at the MARKET.`, cap(PLACE), NI, cap(a), FROM, RA, b); };
const LAMP = [full(undefined, 0, 0), full(0, 0, 0), full(1, 0, 0), full(2, 0, 0)];
const LAMP_P = [
  ['This is the ordinary sentence. It tells you what happened, and no part of it matters more than another. The lamp is not over anything yet.'],
  ['It was Mother, and nobody else. She was at the front already, and now {ló} stands behind her: “it is she who”. Pull the lamp on to the cloth.'],
  ['It was cloth, and not something else. {aṣọ} has moved to the front of the sentence, and {ni}, “it is”, stands behind it. Most words go to the front in this way: first the word, then {ni}.', '“Bought” also sounds lower now. It is {rà}, and it becomes {ra} only when the thing you buy comes straight after it.'],
  ['It was at the market, and not somewhere else. {ọjà} is at the front with {ni} behind it, just like the cloth. With a place, you also leave out {ní}, “at”, and put {ti} before the verb.']
].map((p, i) => ({ key: i, rows: [LAMP[i]], p }));
// ---- pictures
const again = 'Touch it to do it again';
const M = {
  not: [
    { t: 'The pot', pic: 'broke', act: 'Pull the curtain away', undo: again, row: line('Ṣé ìwọ lo fọ́ ọ', 'Did YOU break it?', 'is it so', 'you', 'it is that you', 'broke', 'it'), then: line('Èmi kọ́ Táíwò ni', 'It was not me. It was Taiwo.', 'I', 'it is not', 'Taiwo', 'it is'), p: ['{ìwọ} is “you”, and it is at the front because the question is about who did it. In the answer {kọ́} stands behind {èmi}, “I”, where you would expect {ni}. It says the opposite of {ni}: it was not this one.'] },
    { t: 'The red spot', pic: 'blood', act: 'Bring the tin that was knocked over', undo: again, row: line('Ẹ̀jẹ̀ kọ́', 'It is not blood.', 'blood', 'it is not'), then: line('Ọ̀dà ni', 'It is paint.', 'paint', 'it is'), p: ['{kọ́} comes after the word that is wrong, and {ni} after the word that is right. If you already know {kò} for “not”: that one goes before a verb.'] }
  ],
  me: [
    { t: 'The new dress', pic: 'mine', act: 'Pull her to the front', undo: again, row: sent('c2e96ee8', 'I am the one who bought that new dress.', ['I', 'it is that', 'I', 'bought', 'cloth', 'new', 'the']), p: ['{èmi} is at the front with {ni} behind it. {mo} still stands before the verb, so “I” is in the sentence twice.'] },
    { t: 'Today', pic: 'today', act: 'Tear off yesterday', undo: again, row: sent('fd574be3', 'I arrived TODAY.', ['today', 'it is that', 'I', 'arrived']), p: ['{òní} is “today”. A time can go to the front just like a person, a thing or a place.'] },
    { t: 'Every child', pic: 'names', act: 'Pull the pencil along', undo: again, row: sent('e29574c8', 'Every child has a name of his or her own.', ['every', 'child', 'it is that', 'has', 'name', 'their own']), p: ['This is the {ló} that stood behind Mother. The {ó} in it means “he” or “she”, and it stays the same even for many children.'] }
  ],
  verb: [
    { t: 'The pot on the table', pic: 'smash', act: 'Push the pot off the table', undo: again, row: line('Fífọ́ ló fọ́', 'It is BROKEN.', 'breaking', 'it is that it', 'broke'), p: ['{fọ́} is to break. The noun at the front is {fífọ́}, “breaking”. To make it, you say the first consonant of the verb once more, with a high {í}. After {ló} comes {fọ́} itself.'] },
    { t: 'The word that will not come', pic: 'papa', act: 'Help the word out', undo: again, row: line('Pípẹ́ ni yó pẹ̀ẹ́ akólòlò á pe baba', 'It may take long, but he will say Papa.', 'taking long', 'it is that', 'it will', 'take long', 'stammerer', 'will', 'call', 'father'), p: ['{pẹ́} is to take long, and {pípẹ́} is made from it in the same way as {fífọ́}. An {akólòlò} is somebody who stammers. People say this about anybody who needs a little longer.'] }
  ],
  sayings: [
    { t: 'The palm oil', pic: 'oil', act: 'Let the other one come nearer', undo: again, row: line('Epo ni mo rù', 'What I am carrying is OIL!', 'palm oil', 'it is that', 'I', 'carry'), then: line('oníyangí má ba tèmi jẹ́', 'You with the sand, do not spoil mine!', 'sand carrier', 'do not', 'spoil', 'mine', ''), p: ['{epo}, palm oil, is at the front, because that is what the other one has to hear: sand would spoil it. The proverb says that whoever has something that is easily spoilt should say so in time.'] },
    { t: 'The cuckoo', pic: 'wet', act: 'Let the bird go where it wants', undo: again, row: line('Ẹ̀lúlùú ìwọ ló fòjò pa ara rẹ', 'Cuckoo, YOU got yourself wet.', 'cuckoo', 'you', 'it is that', 'let the rain', 'beat', 'body', 'your'), p: ['{ìwọ}, “you”, is at the front: the cuckoo has only itself to blame. The question about the pot had {lo} in this place, and here it is {ló}. You can say either. For “I” there are two ways as well: {Èmi ni mo fọ́ ọ} or {Èmi ló fọ́ ọ}, “I am the one who broke it”.'] }
  ]
};
const N = s('ni', 'it is that'), HISTORY = {
  lo3: J(s('ló', 'it is that he or she'), [N, s('ó', 'he or she')], [1], { loses: 1 }),
  la: J(s('la', 'it is that we'), [N, s('a', 'we')], [1], { loses: 1 }),
  le: J(s('lẹ', 'it is that you, several or older'), [N, s('ẹ', 'you')], [1], { loses: 1 }),
  niyi: grown(s('nìyí', 'this is'), [N, s('èyí', 'this')], [0, 1, 3, 4], 'The “è” drops out, but its low tone stays and moves to the vowel of {ni}.', { 1: 2 }),
  rira: J(s('rírà', 'buying'), [s('rí', 'its beginning, once more'), s('rà', 'to buy')], [2]),
  fifo: J(s('fífọ́', 'breaking'), [s('fí', 'its beginning, once more'), s('fọ́', 'to break')], [2]),
  pipe: J(s('pípẹ́', 'taking long'), [s('pí', 'its beginning, once more'), s('pẹ́', 'to take long')], [2])
};
// ---- a question and two short answers
const bare = (r) => ({ en: '', words: r.words.map((w) => ({ ...w, en: '' })) }), nl = { yo: 'ni' }, TA = s('Ta', ''), KI = s('Kí', ''), NIBO = s('Níbo', '');
const ASK = (slot, a, b) => (slot === 0 ? row('', TA, LO, RA, WHAT[b]) : slot === 1 ? row('', KI, NI, cap(WHO[a]), GONE) : row('', NIBO, NI, cap(WHO[a]), FROM, RA, WHAT[b]));
['Ta ló ra aṣọ', 'Kí ni Màmá rà', 'Níbo ni Màmá ti ra aṣọ', 'Màmá ni', 'Aṣọ ni', 'Ọjà ni'].forEach((x) => s(x, ''));
const ANS = (slot, a, b) => `${cap([WHO[a], WHAT[b], PLACE][slot]).yo} ${nl.yo}`, GATE = [[0, 0, 0, 1], [1, 0, 0, 2], [2, 1, 1, 0], [1, 1, 1, 0], [0, 1, 0, 2], [2, 0, 1, 1]].map(([slot, who, what, other]) => ({ slot, who, what, ask: bare(ASK(slot, who, what)), full: bare(full(slot, who, what)), picks: [{ yo: ANS(slot, who, what), ok: 1 }, { yo: ANS(other, who, what) }], en: ['It was ' + ['Mother', 'Father'][who], ['It was cloth', 'It was shoes'][what], 'It was at the market'][slot] + '. The answer stands where the question word stood.' }));
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const PAGE = [
  { part: 1, h: 'Not me, him' },
  { id: 'not', before: ['Often you put a word first because somebody has the wrong idea. Then you may also want to say what it was not.'], at: [moments('not', M.not)], q: 'Both are from Rowlands’ Teach Yourself Yoruba.' },

  { part: 2, h: 'I, today, and every child' },
  { id: 'me', at: [moments('me', M.me)], q: 'All three are sentences that we have recorded.' },

  { part: 3, h: 'Small words that run together' },
  { id: 'joins', before: ['Behind Mother you saw {ló}, and in the question about the pot you saw {lo}. Both are {ni} run together with the small word that follows it. The same happens with “we” and with the “you” for several people or somebody older.'], how: 'Lift a cloth, then touch an old word.', at: [cloths('lo3', 'la', 'le')], after: ['Before a vowel, {ni} loses its own vowel and its {n} turns into {l}. {mo} and {wọ́n} do not begin with a vowel, so {ni} stays whole before them, as it did in “I am the one who bought that new dress”.'], q: 'From Rowlands’ Teach Yourself Yoruba.' },

  { part: 4, h: 'What happened, and not who did it' },
  { id: 'verb', before: ['So far a person, a thing, a place or a day has gone to the front. But what if the important part is what happened? The pot is not just dirty, it is broken. When the cloth went to the front, it left its old place empty. A verb cannot leave its place empty, because the sentence still needs its verb. So it is said twice: once at the front, as a noun, and once in its usual place.'], at: [moments('verb', M.verb)] },
  { id: 'copies', before: ['Here are the two nouns from the pictures, and one more from the verb you met first, {rà}, to buy.'], at: [cloths('rira', 'fifo', 'pipe')], after: ['With {rírà} you can say {Rírà ni bàbá ra bàtà}: Father <b>bought</b> the shoes. Nobody gave them to him.'], q: 'The broken pot is from Rowlands, the stammerer is number 1879 in Oyekan Owomoyela’s collection of proverbs, and the shoes are from the Universal Dependencies notes on Yorùbá.' },

  { part: 5, h: 'What people say' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], q: 'Numbers 290 and 1496 in Oyekan Owomoyela’s collection of proverbs.' },

  { part: 6, h: 'Everyday sentences with ni' },
  { id: 'met', before: ['{ni} is not only for correcting somebody. When you show people your book, your dog or your mother, English begins with “this is”. Yorùbá begins with the one you are showing: {Ìwé mi nìyí.} This is my book. {Ajá mi nìyí.} This is my dog. {Ìyá mi nìyí.} This is my mother. The last word is {ni} run together with {èyí}, “this”.'], at: [grows(HISTORY, 'niyi')], after: ['You can also put “this” at the front: [[Èyí ni ìwé mi.|ex:6128c040]] [[Èyí ni ilé mi.|ex:524a5451]] This is my house. That fits when you choose one from several: this one, and not that one.', 'Other small sentences have {ni} at the end. {Àlàáfíà ni}: all is well. And {bẹ́ẹ̀ ni}, yes, says “it is so”. People often type these small words without the marks: ni, lo, ko.', 'Questions are built like this too. {ta} is “who”, {kí} is “what” and {níbo} is “where”, and each of them stands at the front with {ni} behind it, just where the lamp put Mother, the cloth and the market. <a href="../asking/">There is a page about questions.</a>'] },

  { part: 7, h: 'Answer what was asked', p: ['Here are the three question words from just above, without any English. Both answers are true, but only one of them is an answer to the question.'] },
  { id: 'gate', at: [look('gate', 'role="group" aria-label="A picture, and a question about it"'), `<div class="answer"><div class="picks" id="gate-picks"><button type="button" lang="yo"></button><button type="button" lang="yo"></button></div><p class="says" id="gate-says" aria-live="polite"></p><button type="button" class="next" id="gate-next" hidden>Next</button></div>`] }
];
const LONG = [['I', '{mo}', '{èmi}'], ['you', '{o}', '{ìwọ}'], ['he, she', '{ó}', '{òun}'], ['we', '{a}', '{àwa}'], ['you, several or older', '{ẹ}', '{ẹ̀yin}'], ['they', '{wọ́n}', '{àwọn}']];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>What if it was I?</h2><p>${prose('{màmá} and {aṣọ} can stand at the front just as they are. “I” cannot: {mo} is always said together with the verb that follows it. At the front you need a longer word for “I”, {èmi}. The other small words of this kind have a longer form too.')}</p></div>
<div class="names pairs">
<table><thead><tr><th></th><th>Before the verb</th><th>At the front</th></tr></thead><tbody>
${LONG.map(([en, v, n]) => `<tr><td>${en}</td><td>${prose(v)}</td><td>${prose(n)}</td></tr>`).join('\n')}
</tbody></table>
</div>
</section>`;
const TOC = [['Not me, him:', 'a broken pot and a red spot.', 'Not me'], ['I, today, and every child:', 'three sentences with something at the front.', 'Today'], ['Small words that run together:', 'ló, la and lẹ.', 'Joined'], ['What happened, and not who did it:', 'a verb at the front.', 'Verbs'], ['What people say:', 'palm oil and a wet cuckoo.', 'Sayings'], ['Everyday sentences with ni:', 'my book, my house and yes.', 'Daily'], ['Answer what was asked:', 'questions without English.', 'Answer']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'first/', title = 'The important word first in Yorùbá';
const desc = 'English says the important word louder. Yorùbá puts it first, with ni behind it: Màmá ló ra aṣọ, it was Mother who bought cloth. Pull a lamp over the picture and watch the words move.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ni', 'ló', 'kọ́', 'èmi'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'The important word first', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: ni, ló, kọ́</title>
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
<p>Say these two sentences out loud.</p>
<p class="aloud"><b>Mother</b> bought cloth.</p>
<p class="aloud">Mother bought <b>cloth</b>.</p>
<p>The words are the same. Only your voice tells the listener what matters: that it was Mother and not somebody else, or that it was cloth and not something else.</p>
<p>${prose('In Yorùbá the height of your voice is already part of each word: {màmá}, “mother”, starts low and ends high. So how do you say that it was Mother? In the picture, pull the lamp over her and watch the sentence.')}</p>
</section>
<div class="look first-wall" data-scene="lamp" role="group" aria-label="Mother, cloth and a market, a lamp that you can pull along, and a sentence"></div>
${tells('lamp-tells', LAMP_P)}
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
<footer><a href="../days/">Days and time in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../describing/">Describing things in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, lamp: LAMP, gate: GATE, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(open)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/first/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

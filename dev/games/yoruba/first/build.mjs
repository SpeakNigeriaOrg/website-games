// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/stress-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/first/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/first/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, X, cut, k, s, sent, line, row, made, J, prose, moments, cloths, plain, block, known, tells } = kit('stress-forms.md');
const cap = (w) => ({ ...w, yo: w.yo[0].toUpperCase() + w.yo.slice(1) }), LO = s('ló', 'it is that', { say: cut('e29574c8', 2) }), NI = k('ni_to_be', 'it is that', 'ni');
const WHO = [k('mama_mother', 'mother', 'màmá'), k('baba_father', 'father', 'bàbá')], WHAT = [k('aso_cloth', 'cloth', 'aṣọ'), k('bata_shoe', 'shoes', 'bàtà')], PLACE = k('oja_market', 'market', 'ọjà'), RA = s('ra', 'bought', { say: cut('2c4d6718', 1) }), GONE = k('ra_buy', 'bought', 'rà'), AT = k('ni_at', 'at, in', 'ní'), FROM = s('ti', 'there');
// ---- the first picture: a lamp over a stage. English shouts the word, Yorùbá brings it to the front
const full = (slot, who, what, up) => { const [a, b] = [WHO[who], WHAT[what]], [A, B] = [a.en, b.en]; return slot === undefined ? row(`${A[0].toUpperCase() + A.slice(1)} bought ${B} at the market.`, cap(a), RA, b, AT, PLACE) : slot === 0 ? row(`${A.toUpperCase()} bought ${B} at the market.`, cap(a), LO, RA, b, AT, PLACE) : slot === 1 ? row(`${A[0].toUpperCase() + A.slice(1)} bought ${B.toUpperCase()} at the market.`, cap(b), NI, cap(a), GONE, AT, PLACE) : row(`${A[0].toUpperCase() + A.slice(1)} bought ${B} at the MARKET.`, cap(PLACE), NI, cap(a), FROM, RA, b); };
const LAMP = [full(undefined, 0, 0), full(0, 0, 0), full(1, 0, 0), full(2, 0, 0)];
const LAMP_P = [
  ['This is the ordinary sentence. It tells what happened and does not stress any part of it.'],
  ['It was Mother, and nobody else. {ló} is two words joined together: {ni} and {ó}, “she”.'],
  ['It was cloth, and not something else. “To buy” is {rà}, with a low tone. When a noun follows it directly, the tone rises to the middle: {ra aṣọ}. Here {aṣọ} has moved to the front, so nothing follows the verb and it is {rà} again.'],
  ['It was at the market, and not somewhere else. When you move a place to the front, you leave out {ní}, “at”, and put {ti} before the verb.']
].map((p, i) => ({ key: i, rows: [LAMP[i]], p }));
// ---- pictures
const again = 'Touch it to do it again';
const M = {
  not: [
    { t: 'The pot', pic: 'broke', act: 'Pull the curtain away', undo: again, row: line('Ṣé ìwọ lo fọ́ ọ', 'Did YOU break it?', 'is it so', 'you', 'it is that you', 'broke', 'it'), then: line('Èmi kọ́ Táíwò ni', 'It was not me. It was Taiwo.', 'I', 'it is not', 'Taiwo', 'it is'), p: ['{kọ́} is the opposite of {ni}. It says that it was not this one, and that there is another one.'] },
    { t: 'The red spot', pic: 'blood', act: 'Bring the tin that was knocked over', undo: again, row: line('Ẹ̀jẹ̀ kọ́', 'It is not blood.', 'blood', 'it is not'), then: line('Ọ̀dà ni', 'It is paint.', 'paint', 'it is'), p: ['{kọ́} comes after the word that is wrong: not blood. {kò} also means “not”, but it is another word, and it goes before a verb.'] }
  ],
  me: [
    { t: 'The new dress', pic: 'mine', act: 'Pull her to the front', undo: again, row: sent('c2e96ee8', 'I am the one who bought that new dress.', ['I', 'it is that', 'I', 'bought', 'cloth', 'new', 'the']), p: ['{mo} can only be used directly before a verb. When “I” moves to the front you need its full form, {èmi}. You still say {mo} before the verb as well, so “I” is in the sentence twice.'] },
    { t: 'Today', pic: 'today', act: 'Tear off yesterday', undo: again, row: sent('fd574be3', 'I arrived TODAY.', ['today', 'it is that', 'I', 'arrived']), p: ['Words for time can move to the front too.'] },
    { t: 'Every child', pic: 'names', act: 'Pull the pencil along', undo: again, row: sent('e29574c8', 'Every child has a name of his or her own.', ['every', 'child', 'it is that', 'has', 'name', 'their own']), p: ['{ló} has {ó} in it, he or she, even though these are many children.'] }
  ],
  verb: [
    { t: 'The pot on the table', pic: 'smash', act: 'Push the pot off the table', undo: again, row: line('Fífọ́ ló fọ́', 'It is BROKEN.', 'breaking', 'it is that it', 'broke'), p: ['{fọ́} is to break. It is said twice here. The first time it has been made into a noun, “breaking”: you repeat its first consonant with a high {í}, and {fọ́} becomes {fífọ́}. The second time it is the ordinary verb.'] },
    { t: 'The word that will not come', pic: 'papa', act: 'Help the word out', undo: again, row: line('Pípẹ́ ni yó pẹ̀ẹ́ akólòlò á pe baba', 'It may take long, but he will say Papa.', 'taking long', 'it is that', 'it will', 'take long', 'stammerer', 'will', 'call', 'father'), p: ['The {akólòlò} is somebody who stammers. This is said to anybody who needs a little longer.'] }
  ],
  sayings: [
    { t: 'The palm oil', pic: 'oil', act: 'Let the other one come nearer', undo: again, row: line('Epo ni mo rù', 'What I am carrying is OIL!', 'palm oil', 'it is that', 'I', 'carry'), then: line('oníyangí má ba tèmi jẹ́', 'You with the sand, do not spoil mine!', 'sand carrier', 'do not', 'spoil', 'mine', ''), p: ['Whoever has something that is easily spoilt should say so in time. {epo} is at the front, because that is what the other one has to hear.'] },
    { t: 'The cuckoo', pic: 'wet', act: 'Let the bird go where it wants', undo: again, row: line('Ẹ̀lúlùú ìwọ ló fòjò pa ara rẹ', 'Cuckoo, YOU got yourself wet.', 'cuckoo', 'you', 'it is that', 'let the rain', 'beat', 'body', 'your'), p: ['{ìwọ}, “you”, is at the front with {ló}. The speaker is blaming the cuckoo and nobody else.'] }
  ]
};
const N = s('ni', 'it is that'), HISTORY = {
  lo3: J(s('ló', 'it is that he or she'), [N, s('ó', 'he or she')], [1], { loses: 1 }),
  la: J(s('la', 'it is that we'), [N, s('a', 'we')], [1], { loses: 1 }),
  le: J(s('lẹ', 'it is that you, several or older'), [N, s('ẹ', 'you')], [1], { loses: 1 }),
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
  { id: 'not', at: [moments('not', M.not)], q: 'Both are from Rowlands’ Teach Yourself Yoruba.' },

  { part: 2, h: 'I, today, and every child' },
  { id: 'me', at: [moments('me', M.me)], q: 'All three are sentences that we have recorded.' },

  { part: 3, h: 'Small words that run together' },
  { id: 'joins', how: 'Lift a cloth, then touch an old word.', at: [cloths('lo3', 'la', 'le')], after: ['Before a vowel the {n} of {ni} turns into {l}, and its own vowel is gone. Before {mo} and {wọ́n} nothing happens: {ni} stays as it is.'], q: 'From Rowlands’ Teach Yourself Yoruba.' },

  { part: 4, h: 'What happened, and not who did it' },
  { id: 'verb', before: ['You can stress a verb as well. A noun moves to the front and leaves its old place empty. A verb cannot do that, because the sentence still needs a verb. So you make a noun from the verb, put that at the front, and say the verb again in its usual place.'], at: [moments('verb', M.verb)] },
  { id: 'copies', at: [cloths('rira', 'fifo', 'pipe')], after: ['In the same way you can say {Rírà ni bàbá ra bàtà}: Father bought the shoes, and did not get them in another way.'], q: 'The broken pot is from Rowlands, the stammerer is number 1879 in Oyekan Owomoyela’s collection of proverbs, and the shoes are from the Universal Dependencies notes on Yorùbá.' },

  { part: 5, h: 'What people say' },
  { id: 'sayings', at: [moments('sayings', M.sayings)], q: 'Numbers 290 and 1496 in Oyekan Owomoyela’s collection of proverbs.' },

  { part: 6, h: 'Everyday sentences with ni' },
  { id: 'met', before: ['Many small everyday sentences are built in this way, although nobody is being contradicted: [[Èyí ni ìwé mi.|ex:6128c040]] This is my book. [[Èyí ni ilé mi.|ex:524a5451]] This is my house. {Àlàáfíà ni}: all is well. And {bẹ́ẹ̀ ni}, yes, says “it is so”.', 'Questions are built like this too. <a href="../asking/">The question word stands in the same place, with {ni} behind it.</a>'] },

  { part: 7, h: 'Answer what was asked', p: ['Now without any English. Both answers are true, but only one of them is an answer to the question.'] },
  { id: 'gate', at: [look('gate', 'role="group" aria-label="A picture, and a question about it"'), `<div class="answer"><div class="picks" id="gate-picks"><button type="button" lang="yo"></button><button type="button" lang="yo"></button></div><p class="says" id="gate-says" aria-live="polite"></p><button type="button" class="next" id="gate-next" hidden>Next</button></div>`] }
];
const LONG = [['I', '{mo}', '{èmi}'], ['you', '{o}', '{ìwọ}'], ['he, she', '{ó}', '{òun}'], ['we', '{a}', '{àwa}'], ['you, several or older', '{ẹ}', '{ẹ̀yin}'], ['they', '{wọ́n}', '{àwọn}']];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>I, and I at the front</h2><p>Small words like “I” and “you” have a second, longer form. It is the one that can stand at the front.</p></div>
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
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>${prose(`In English you say the important word louder: MOTHER bought cloth. In Yorùbá every word already has its own tones, so you do not show importance with your voice. You move the important word to the front of the sentence and put {ni} behind it: {Màmá ló ra aṣọ}.`)}</p>
<p>${prose('“Not this one” is {kọ́}. People type them without the marks: ni, lo, ko.')}</p>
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

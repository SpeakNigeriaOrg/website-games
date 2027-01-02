// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/numbers-forms.md, which says where each
// form was copied from. All the prose of the page is in this file; the reasons for it are in plan/prototypes/numbers-draft.md and numbers-meaning.md.
//   node dev/games/yoruba/counting/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/counting/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import { kit, nfc, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, prose, yo, moments, tells, joined, grown, grows, plain, block, known, cut } = kit('numbers-forms.md');
const again = 'Touch it to do it again', EN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], few = (q) => EN[q];
const ogun = k('ogun_twenty', 'twenty', 'ogún'), ni = k('ni_at', 'of', 'ní'), owo = k('owo_money', 'money', 'owó'), eran = k('eran_meat', 'meat', 'ẹran'), ile = k('ile_home', 'home', 'ilé'), iya = k('iya_mother', 'mother', 'ìyá');

// ---- the numbers. HOW: after a thing; ALOUD: counting aloud; SUM: for money and sums, read out of the file of sources
const HOW = { 1: 'kan', 2: 'méjì', 3: 'mẹ́ta', 4: 'mẹ́rin', 5: 'márùn-ún', 6: 'mẹ́fà', 7: 'méje', 8: 'mẹ́jọ', 9: 'mẹ́sàn-án', 10: 'mẹ́wàá', 11: 'mọ́kànlá', 12: 'méjìlá', 13: 'mẹ́tàlá', 14: 'mẹ́rìnlá', 15: 'mẹ́ẹ̀ẹ́dógún', 16: 'mẹ́rìndínlógún', 17: 'mẹ́tàdínlógún', 18: 'méjìdínlógún', 19: 'mọ́kàndínlógún', 21: 'mọ́kànlélógún', 22: 'méjìlélógún', 23: 'mẹ́tàlélógún', 24: 'mẹ́rìnlélógún', 25: 'mẹ́ẹ̀ẹ́dọ́gbọ̀n', 26: 'mẹ́rìndínlọ́gbọ̀n', 27: 'mẹ́tàdínlọ́gbọ̀n', 28: 'méjìdínlọ́gbọ̀n', 31: 'mọ́kànlélọ́gbọ̀n', 32: 'méjìlélọ́gbọ̀n', 33: 'mẹ́tàlélọ́gbọ̀n', 34: 'mẹ́rìnlélọ́gbọ̀n', 36: 'mẹ́rìndínlógójì', 37: 'mẹ́tàdínlógójì', 38: 'méjìdínlógójì', 41: 'mọ́kànlélógójì', 42: 'méjìlélógójì', 44: 'mẹ́rìnlélógójì', 49: 'mọ́kàndínláàádọ́ta' };
const ALOUD = ['', 'ení', 'èjì', 'ẹ̀ta', 'ẹ̀rin', 'àrún', 'ẹ̀fà', 'èje', 'ẹ̀jọ', 'ẹ̀sán', 'ẹ̀wá'], SUM = {};
for (const m of nfc(fs.readFileSync(new URL('../../../../plan/prototypes/numbers-forms.md', import.meta.url), 'utf8')).matchAll(/^- (\d+): (.+)$/gm)) { const f = m[2].split('=').at(-1).split('/')[0].trim(); if (+m[1] <= 50) SUM[m[1]] = f; } SUM[15] = nfc('ẹ̀ẹ́dógún');
const ROUND = { 20: 'ogún', 30: 'ọgbọ̀n', 40: 'ogójì', 50: 'àádọ́ta', 60: 'ọgọ́ta', 70: 'àádọ́rin', 80: 'ọgọ́rin', 90: 'àádọ́rùn-ún', 100: 'ọgọ́rùn-ún', 200: 'igba', 300: 'ọ̀ọ́dúnrún', 400: 'irínwó', 500: 'ẹ̀ẹ́dẹ́gbẹ̀ta', 600: 'ẹgbẹ̀ta', 700: 'ẹ̀ẹ́dẹ́gbẹ̀rin', 800: 'ẹgbẹ̀rin', 900: 'ẹ̀ẹ́dẹ́gbẹ̀rún', 1000: 'ẹgbẹ̀rún', 2000: 'ẹgbẹ̀wá' };
const form = (t) => s(t, '').yo, NAME = { 10: 'ten', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'a hundred' };
/** 37 is “three short of forty” */
const how = (q) => { const d = q % 10, ten = q - d; return d === 0 ? '' : d < 5 ? `${few(d)} over ${NAME[ten]}` : `${few(10 - d)} short of ${NAME[ten + 10]}`; };
const LOOK = {}; for (let q = 1; q <= 100; q++) LOOK[q] = { ...(HOW[q] ? { thing: form(HOW[q]) } : {}), ...(SUM[q] && !ROUND[q] ? { sum: form(SUM[q]) } : {}), ...(ROUND[q] ? { round: form(ROUND[q]) } : {}), ...(q > 10 && q % 10 ? { how: how(q) } : {}) }; for (const q of Object.keys(ROUND)) if (q > 100) LOOK[q] = { round: form(ROUND[q]) };

// ---- the bowl
const say6 = { say: cut('58661ebd', 3) }, number = (q, o = {}) => s(HOW[q], EN[q], { ...(q === 6 ? say6 : {}), ...o });
const THINGS = [['egg', 'egg', s('ẹyin', 'egg')], ['orange', 'orange', k('osan_orange', 'orange', 'ọsàn')], ['book', 'book', s('ìwé', 'book')], ['rabbit', 'rabbit', k('ehoro_rabbit', 'rabbit', 'ehoro')]];
const BOWL = THINGS.map(([key, en, w]) => ({ key, rows: [row(`no ${en}s yet`, w), ...Array.from({ length: 10 }, (_, i) => row(`${EN[i + 1]} ${en}${i ? 's' : ''}`, w, number(i + 1)))] }));

// ---- four people ask
const I = ['I', 'want'], ASK = [
  { key: 'cake', t: 'Birthday', q: 'Ọmọ ọdún mélòó ni ẹ́', en: 'How old are you?', pre: 1, blank: 2, picks: [8, 10].map((q) => ({ n: q, ...line(`Ọmọ ọdún ${HOW[q]} ni mí`, `I am ${EN[q]} years old.`, 'child', 'year', EN[q], 'is', 'me') })), p: 'Word for word, the question is “child of how many years are you?” You can keep all of it and put your own number in the place of {mélòó}.' },
  { key: 'house', t: 'Stairs', q: 'Òkè kelòó', en: 'Which floor?', pre: 1, blank: 1, picks: [['kejì', 'second', 2], ['kẹta', 'third', 3]].map(([f, en, q]) => ({ n: q, ...row(`the ${en} floor`, k('oke_mountain', 'floor', 'òkè'), s(f, en)) })), p: 'Here the question is not how many floors there are, but which one in the row. For that, the question and the answer both begin with k. {kejì} is second, {kẹta} is third. With days, <a href="../days/#part-2">today is already the first</a>.' },
  { key: 'ball', t: 'Ball', q: 'ẹ̀ẹ̀melòó', en: 'How many times?', pre: 3, blank: 0, picks: [['ẹ̀ẹ̀mejì', 'twice', 2], ['ẹ̀ẹ̀mẹta', 'three times', 3]].map(([f, en, q]) => ({ n: q, ...row(`He kicks it ${en}.`, s(f, en)) })), p: 'For “how many times”, the question and the answer share even more, the whole beginning: {ẹ̀ẹ̀melòó}, {ẹ̀ẹ̀mejì}, {ẹ̀ẹ̀mẹta}.' }
].map((a) => ({ ...a, q: form(a.q) }));

// ---- pictures in which the reader does something once
const M = {
  stall: [
    { t: 'Price', pic: 'scoop', act: 'Show her the spoon', undo: again, row: line('Eélòó ni ìgbákọ àmàlà kan', 'How much is one scoop of àmàlà?', 'how much', 'is', 'scoop', k('amala_amala', 'àmàlà', 'àmàlà'), 'one'), then: row('Twenty naira.', ogun, s('náírà', 'naira')), p: ['Àmàlà is a soft brown dish made of yam flour. It is sold by the scoop, so you ask for the price of one scoop. “How much?” in money is {Eélòó}, and not {mélòó}.'] },
    { t: 'Too much?', pic: 'offer', act: 'Offer her fifteen', undo: again, row: line('Ṣé ó gba náírà mẹ́ẹ̀ẹ́dógún', 'Will it go for fifteen naira?', 'is it so', 'it', 'accepts', 'naira', 'fifteen'), then: line('Rárá kò gbà', 'No, it won’t.', k('rara_no', 'no', 'rárá'), 'it doesn’t', 'accept'), p: ['Twenty is more than you want to pay, so you offer fifteen. {gbà} is “to accept”: you ask whether the price accepts your money. The seller says that it does not.'] }
  ],
  home: [{ pic: 'home', act: 'Ask about the family', undo: again, row: line('Gbogbo ilé ńkọ́', 'How is everybody at home?', 'all', ile, 'how about'), then: line('Dáadáa ni wọ́n wà', 'They are well.', 'well', 'it is', 'they', 'are'), p: ['The answer covers every child in the house. But it does not say how many there are, and there is a reason for that.'] }],
  more: [
    { t: 'Over', pic: 'over', act: 'Light the last candles', undo: again, row: line('Ìyá àgbà ti lé ní ọgọ́ta ọdún', 'Grandmother is over sixty.', iya, k('agba_adult', 'elder', 'àgbà'), 'has', 'passed', '', 'sixty', k('odun_year', 'year', 'ọdún')), p: ['{lé} is “to be more than”. Here it keeps a secret politely: you tell the truth about Grandmother’s age, but you do not say how much more it is.'] },
    { t: 'Short', pic: 'short', act: 'Move the branches away', undo: again, row: line('Ọdún mi fi díẹ̀ dín ní ẹgbẹ̀wá ni', 'My years are a little short of two thousand.', k('odun_year', 'years', 'ọdún'), 'my', 'by', 'a little', 'less', 'than', '2,000', ''), p: ['{dín} is the opposite, “to be less than”. The spirit who guards the forest says this about its own age, to a visitor in D. O. Fágúnwà’s novel Igbó Olódùmarè.'] }
  ],
  books: [
    { t: 'Twenty books', pic: 'books', act: 'Take them all down', undo: again, row: row('twenty books', ogun, s('ìwé', 'book')), p: ['{ogún} stands before the books, as in “a score of books” in English. So you are saying how many there are.'] },
    { t: 'The twentieth book', pic: 'book20', act: 'Take the last one down', undo: again, row: row('the twentieth book', s('ìwé', 'book'), ogun), p: ['If you put {ogún} after the book, where the smaller numbers stand, it no longer says how many. Now it says which book you mean.'] }
  ],
  monkey: [{ pic: 'monkey', act: 'Pull the branch down', undo: again, row: line('Àáyá kan-án bẹ̀ ọ́ wò', 'One monkey peeps at you;', 'monkey', 'one', 'peeps', 'you', 'look'), then: line('igba wọ́n ti rí ọ', 'two hundred have seen you.', 'two hundred', 'they', 'have', 'seen', 'you'), p: ['{Àáyá} is the black and white colobus. It lives in groups. So when you notice one, many others have been looking at you for some time. Nobody has counted them, but {igba} says that there are more than you would think.'] }]
};
const word = (yo_, en) => s(yo_, en), pull = k('fa_to_pull', 'to pull', 'fà'), come = k('wa_come', 'to come', 'wá'), laugh = k('rin_laugh', 'to laugh', 'rín');
const STRING = { rows: Array.from({ length: 11 }, (_, i) => (i ? row(`${EN[i]} ${i > 1 ? 'shells' : 'shell'}`, word(ALOUD[i], EN[i])) : row('an empty string'))), six: row('I draw you to myself.', word('ẹ̀fà', 'six'), pull), ten: row('Come. I hope that you are well.', word('ẹ̀wá', 'ten'), come, k('osan_orange', 'orange', 'ọsàn'), word('sàn', 'to be well')) };
const TUNES = [{ a: word('ẹ̀fà', 'six'), b: pull }, { a: word('ẹ̀rin', 'four'), b: laugh }];
const COUNT = { row: line('Ìyá kà ọmọ́ kà ni òwò', 'Mother counts, the child counts, and that is trading.', iya, k('ka_read', 'counts', 'kà'), 'child', k('ka_read', 'counts', 'kà'), 'that is', 'trading') };
const ROAD = [...Array.from({ length: 18 }, (_, i) => i + 11), 30].map((q) => ({ n: q, how: how(q), ...row(how(q) ? `${q}: ${how(q)}` : String(q), ROUND[q] ? (q === 20 ? ogun : s(ROUND[q], NAME[q])) : s(HOW[q], String(q))) })); ROAD.unshift({ n: 10, how: '', ...row('10', s('mẹ́wàá', 'ten')) });
const TEN = { 2: 'twenty', 3: 'it has a name of its own', 4: 'two twenties', 5: 'ten short of sixty', 6: 'three twenties', 7: 'ten short of eighty', 8: 'four twenties', 9: 'ten short of a hundred', 10: 'five twenties' }, SHELVES = Array.from({ length: 9 }, (_, i) => ({ n: i + 2, sum: TEN[i + 2], row: row(`${NAME[(i + 2) * 10]} books`, i ? s(ROUND[(i + 2) * 10], NAME[(i + 2) * 10]) : ogun, s('ìwé', 'book')) }));
const BAGS = [row('200 naira', s('àpò', 'bag'), s('kan', 'one')), row('400 naira', s('àpò', 'bag'), s('méjì', 'two')), row('500 naira', s('àpò', 'bag'), s('méjì', 'two'), s('àbọ̀', 'and a half'))], FLOOR = { rows: [row('200 cowries in a heap', s('igba', '200')), row('600 cowries: three heaps', s('ẹgbẹ̀ta', '600')), row('2,000 cowries: ten heaps', s('ẹgbẹ̀wá', '2,000')), row('20,000 cowries: a full bag', s('ọ̀kẹ́', '20,000'))] }, AJO = { da: row('Everybody puts in a share.', s('dá', 'put in'), s('àjọ', 'savings')), ko: row('One person takes it all home.', s('kó', 'gather up'), s('àjọ', 'savings')) };
const DO = [
  { key: 'plates', of: [3, 1, 2], want: 2, row: line('Mo fẹ́ méjì', 'I want two.', 'I', 'want', 'two'), ask: 'Give him what he asks for.', no: 'He asked for {méjì}, two.' },
  { key: 'oranges', of: [1, 4, 2], want: 1, row: line('Ẹ fún mi ní ọ̀kan', 'Give me one.', 'you', 'give', 'me', '', 'one'), ask: 'Which basket does she want?', no: '{ọ̀kan} is one, without the thing beside it.' },
  { key: 'bells', of: [1, 2, 3], want: 3, row: line('Òkè kẹta ni àwọn Bánkẹ́ ń gbé', 'Bánkẹ́’s family live on the third floor.', 'floor', 'third', 'it is', '', 'Bánkẹ́ and others', '-ing', 'live'), ask: 'Visit Bánkẹ́. Ring the right bell.', no: '{kẹta} is third.' },
  { key: 'tables', of: [2, 4, 3], want: 3, row: line('Ìwé mẹ́ta ni ó wà lórí tábìlì', 'There are three books on the table.', 'book', 'three', 'it is', 'that', 'are', 'on', k('tabili_table', 'table', 'tábìlì')), ask: 'Which table is it?', no: '{mẹ́ta} is three.' },
  { key: 'cakes', of: [78, 84], want: 84, row: line('Bàbá àgbà ti lé ní ọgọ́rin ọdún', 'Grandfather is over eighty.', 'father', k('agba_adult', 'elder', 'àgbà'), 'has', 'passed', '', 'eighty', k('odun_year', 'year', 'ọdún')), ask: 'Which cake is his?', no: '{lé} is “over”, so he is more than eighty.' },
  { key: 'pay', of: [200, 400, 500], want: 500, row: row('two and a half bags', s('àpò', 'bag'), s('méjì', 'two'), s('àbọ̀', 'and a half')), ask: 'The bookseller names the price. Pay him.', no: 'One {àpò} is ₦200.' }
];
const HISTORY = {
  eighteen: joined(s('méjìdínlógún', 'eighteen'), [s('méjì', 'two'), s('dín', 'short'), ni, ogun], 'Two, short, of, twenty. {ní ogún} is said quickly as {lógún}: the “i” drops out, and the “n” turns into an “l”.'),
  eeji: grown(s('eéjì', 'two cowries'), [owo, s('èjì', 'two')], [0, 2, 4, 5], 'The “w” of {owó} drops out, and so does the first “e” of {èjì}. The two “o”s take its sound and become “e”. Only the high tone of {owó} is left.')
};
// ---- what stands on the page itself
const tb = (rows, head) => `<table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`, w = (t) => yo(form(t));
const first = `<div class="answer">${tb(Array.from({ length: 10 }, (_, i) => [i + 1, yo(`${form('ẹyin')} <b>${form(HOW[i + 1])}</b>`), w(ALOUD[i + 1])]), ['', 'how many eggs', 'counting aloud'])}</div>`;
const pairs = (l, h) => `<div><h4>${h}</h4>${l.map((q) => `<p><span>${q}</span> ${w(HOW[q])}</p>`).join('')}</div>`, two = `<div class="answer split">${pairs([11, 12, 13, 14], 'over ten')}${pairs([19, 18, 17, 16, 15], 'short of twenty')}</div>`;
const RHYME = [['Ení bí ení, lọmọdé ń kawó', 'One by one, children count money.'], ['Èjì bí èjì, làgbà ń tayò', 'Two by two, grown-ups play the game of ayò.'], ['Ẹ̀ta bí ẹ̀ta, ẹ jẹ́ kí a *ta*ra wa lọ́rẹ', 'Three by three, let us give each other presents.'], ['Ẹ̀rin bí ẹ̀rin, ẹni *rín* ni làá *rín*', 'Four by four, we laugh with the one who laughs with us.'], ['Àrún bí àrún, baba má ṣe wá l\'*árun*gún', 'Five by five, father, do not make idlers of us.'], ['Ẹ̀fà bí ẹ̀fà, ẹ jẹ́ ká *fa*ra wa mọ́ra', 'Six by six, let us draw close to one another.'], ['Èje bí èje, olúgbọ́n ṣorò ó kì*je*', 'Seven by seven, the festival of the Olúgbọ́n, a king, lasts seven days.'], ['Ẹ̀jọ bí ẹ̀jọ, ẹni bíni làá *jọ*', 'Eight by eight, we look like the people who gave birth to us.'], ['Ẹ̀sán bí ẹ̀sán, ilé mi á *san*, ọ̀nà mi á *san*', 'Nine by nine, my home will be well, and my road will be well.'], ['Ẹ̀wá bí ẹ̀wá, wí*wá* ni a ń *wá* mọ́ tọwọ́ ẹni', 'Ten by ten, we look for more to add to what we have.']];
const verse = (l) => `<ol class="rhyme">${l.map(([y, en]) => { form(y.replaceAll('*', '')); return `<li value="${RHYME.findIndex((q) => q[0] === y) + 1}">${yo(nfc(y).replace(/\*(.+?)\*/g, '<b>$1</b>'))} ${en}</li>`; }).join('')}</ol>`, rhyme = `<div class="answer">${verse([3, 5, 7, 9].map((i) => RHYME[i]))}</div><details class="answer"><summary>The whole rhyme, from one to ten</summary>${verse(RHYME)}</details>`;
const look = (key, label) => `<div class="look" data-scene="${key}" role="group" aria-label="${label}"></div>`, says = (id) => `<p class="says" id="${id}" aria-live="polite"></p>`;
const line2 = (y, en) => `<p class="verse"><span lang="yo">${form(y.replace(/[.,?;]/g, (c) => c))}</span> ${en}</p>`;
const PAGE = [
  { part: 1, h: 'The question starts your answer', p: ['{Mélòó lo fẹ́?} “How many do you want?” {Mo fẹ́ méjì.} “I want two.”', 'Listen to the first sound of {mélòó}. {méjì}, {mẹ́ta} and {mẹ́rin} begin with the same sound. So somebody who asks you “how many?” has already said the beginning of your answer. This works for other questions with numbers as well:'] },
  { id: 'ask', at: [`<div class="several three" id="ask-all">${ASK.map((a, i) => `<div class="moments"><div class="answer"><h4>${a.t}</h4></div>${look('ask', `${a.en} You answer`).replace('data-scene', `data-i="${i}" data-scene`)}<div class="choices" data-for="${a.key}"></div>\n${tells('ask-tells-' + a.key, [{ rows: [{ en: a.en, words: a.q.split(' ').map((x) => ({ yo: x })) }, a.picks[0]], p: [a.p] }])}</div>`).join('\n')}</div>`], after: ['So when you are not sure of a number, begin with the sound that you have just heard. <a href="../asking/#mat">The lesson on questions shows why {lo} is in {Mélòó lo fẹ́?}</a>', 'Two kinds of number do not follow this. One is the number one: it is {kan} after a thing, {ọ̀kan} by itself, and {kìíní} for “first”. The others are round numbers such as {ogún}, “twenty”, which have no “m” to begin with.', 'You will need a round number when you say how old your parents are, for example. Anybody who is older than you gets <a href="../greetings/#part-1">the respectful {wọ́n}</a> as well: {Ọmọ ogójì ọdún ni wọ́n.} “They are forty.”'], q: 'The questions and answers are from our classes, the textbook Yorùbá Yé Mi and everyday sentences.' },

  { part: 2, h: 'Mother counts, then the child counts', p: ['The same words help you when you buy something, because there you ask for a number too. It is lunchtime, and you want àmàlà from a food stall. Nothing has a price written on it, so you ask.'] },
  { id: 'stall', at: [moments('stall', M.stall)], after: ['These prices are from a textbook, and the food costs far more now. You will also often hear the price in English. In sales recorded in markets in Lagos and Ìbàdàn in 2011, most of the bargaining was in Pidgin with English numbers: “two-five” was 2,500 naira. So learn to say in Yorùbá how many you want, and be ready for the price in either language.'], q: 'The conversation is in the textbook Yorùbá Yé Mi. The sales were recorded by Moses Alo and Taiwo Soneye. The sayings in this part are from the collection of Oyekan Owomoyela.' },
  { id: 'present', h: 'A little extra', before: ['Even if the seller does not accept a lower price, you may get a little more food for your money. A kind seller adds something that nobody has counted, called {ènì}. This was said of Arogun, who sold corn meal:'], verse: ['Ọ̀kan ṣoṣo ni mo rà, igba ènì ló fi sí i.', 'I bought only one, and two hundred extras were added to it.'], after: ['{igba} is “two hundred”. Nobody thinks that Arogun really gave two hundred extras: here the number simply means very many. So people say this now of anybody who does far more than they had to.'] },
  { id: 'twice', h: 'How the money is counted', before: ['Everything except the extra has to be counted, and so does the money. For a long time the money was cowries, small white shells. No number is stamped on a shell, as it is on a coin, so every heap had to be counted by hand. A proverb says how that was done.'], at: [look('count', 'A trader and a child count the same heap of shells'), `<div class="answer">${says('count-says')}</div>`], after: ['Two people count, because one alone can make a mistake. When the child finds the same number as the mother, the sale is done. If one of them finds another number, perhaps because two shells stuck together, they count again.'] },

  { part: 3, h: 'Greeting a parent', p: ['At the stall everybody counts aloud. But there is something that you do not count. Go back to the moment before you ordered. You greet the person behind the stall, and you ask about home.'] },
  { id: 'home', at: [moments('home', M.home)], after: ['Many older people do not want to say how many children they have. A proverb tells other people not to say it for them either:'] },
  { id: 'children', verse: ['A kì í ka ọmọ fún òbí.', 'One does not count children for their parents.'], after: ['{kì í} makes it a rule: this is something that one never does. Older people who were asked about it gave two reasons. Some fear that evil spirits will harm a woman whose children have been counted. Others think of the woman who has no children. If people say of every woman simply that she has children, whether she has twelve or none, nobody’s trouble is announced in public.', 'Younger people may not know the rule at all. In the same study, fewer than half of the students had heard of it. But you cannot see whether the person in front of you keeps it. So ask {Gbogbo ilé ńkọ́?}, and leave the number to them.'], q: 'The study is by Adebola Adebileje, 2012. It was made near two Nigerian universities.' },

  { part: 4, h: 'Six shells from a prince', p: ['A number can also say something that has nothing to do with counting. In the nineteenth century a prince in Ìjẹ̀bú-Òde wanted to see a brother who was living far away. He took six cowries, threaded a feather through them and sent them off, without any letter.', 'His brother understood them, because he listened to the words. Six is {ẹ̀fà}, which sounds like {fà}, “to pull”. The feather was for cleaning one’s ears, so it told him to listen. Together they said:', '“By these six cowries I do draw you to myself, and you should also draw closely to me.”'] },
  { id: 'string', before: ['Now thread a string yourself, and send it. First try six, as the prince did. Then try ten, which has another message.'], at: [look('string', 'Thread shells on a string and send it to somebody far away'), `<div class="answer">${says('string-says')}</div>`], after: ['Ten is {ẹ̀wá}, which sounds like {wá}, “to come”. In 1854 the king of Ìjẹ̀bú sent ten cowries to David Hinderer, a missionary in Ìbàdàn, because he wanted him to visit. He added the seed of an orange. Orange is {ọsàn}, which sounds like {sàn}, “to be well”. So the king was asking after Hinderer’s health too.', 'A message like this is called {àrokò}. Six does not really come from pulling, and ten does not come from coming. The words only sound alike. But that is enough for a message, as long as both people hear it.'] },
  { id: 'rhyme', h: 'A rhyme for the evening', before: ['It is also enough to help you remember the numbers. Children had a rhyme for the evenings that goes from one to ten, and in many lines another word sounds like the number. In these four lines that word is underlined.'], at: [rhyme] },
  { id: 'tunes', before: ['To sound alike, two words also need the same tones. {fà}, “to pull”, is as low as the end of {ẹ̀fà}, so the two match. In the line about four the match is not exact: {rín}, “to laugh”, is higher than the end of {ẹ̀rin}.'], at: [look('tunes', 'Two numbers and the words that they sound like, with their tones')], q: 'The prince’s message was printed by G. W. Bloxam in 1887. The king’s is in Anna Hinderer’s book about her years in Ìbàdàn. The rhyme is in a study of children’s verse by Àránsí, 2021.' },

  { part: 5, h: 'A little over, a little short', p: ['From one to ten, every number has its own word. The numbers after that are made from a round number that is close by. You say that there is a little more than that, or a little less. You can already do this when you do not want to be exact:'] },
  { id: 'over', at: [moments('more', M.more)], after: ['The spirit says {díẹ̀}, “a little”. If you want to be exact, you say how much instead. Put two in its place and twenty after it, and the words grow together into a number:'] },
  { id: 'grow', at: [grows(HISTORY, 'eighteen')], after: ['So eighteen is “two short of twenty”. <a href="../joining/#small">The {ní} in the middle turns into “l” in many other words too.</a>'] },
  { id: 'road', h: 'The string changes posts', before: ['Not every number is short of the next ten. Some are over the last one. Walk from ten to thirty, and watch which post the string is tied to.'], at: [look('road', 'A road with posts at ten, twenty and thirty')], after: ['One to four are over the ten behind you. From five on, they are short of the ten in front of you. The same happens after every ten. So listen for the middle of the word: {lé} means over, and {dín} means short. Only between ten and twenty is it different, because there “over ten” is a short {lá} at the end.', 'English does the same with the clock: it is ten past five, but then it is ten to six. Yorùbá does it with every ten. Nobody knows for certain why the change comes at five.'] },
  { id: 'teens', h: 'Eleven to nineteen', before: ['Here are the numbers from eleven to nineteen, in the order in which they are made. On the left you count up from ten, one more each time. On the right you count back from twenty.'], at: [two], after: ['In most of them you can hear the small number at the beginning. But {kan}, {mẹ́ta} and {mẹ́rin} go low at the end when something follows them: {mẹ́ta}, {mẹ́tàlá}, {mẹ́tàdínlógún}. Fifteen looks a little different, because it is made from another word, {ẹ̀ẹ́dógún}.'], q: 'The spirit’s age is from Igbó Olódùmarè, 1949. Grandmother is from a recorded everyday sentence.' },

  { part: 6, h: 'Twenty goes first', p: ['Eighteen needed the word for twenty, {ogún}. By itself, twenty behaves in another way than the smaller numbers. They stand after the thing, but twenty and the other round numbers stand before it.'] },
  { id: 'twenty', at: [moments('books', M.books)] },
  { id: 'tens', h: 'Counting in twenties', before: ['Twenty is also what the bigger numbers are made of. {ogójì}, “forty”, has {èjì}, “two”, in it, because it is two twenties. {ọgọ́ta}, “sixty”, has {ẹ̀ta}, “three”. For the tens in between, you use “short of” again: fifty, {àádọ́ta}, is ten short of sixty.'], at: [look('tens', 'Shelves with twenty books on each')], after: ['Thirty is not made like this. {ọgbọ̀n} is the only one of the tens that you have to learn by itself.'] },
  { id: 'monkey', h: 'Two hundred', before: ['Ten twenties are two hundred, {igba}. That is the number of extras that Arogun gave, and it means “very many” in another proverb, too:'], at: [moments('monkey', M.monkey)], q: 'The two ways with twenty are explained by Oladiipo Ajiboye, 2010. The proverb is from Owomoyela.' },

  { part: 7, h: 'A bag of shells, a bag of naira', p: ['Two hundred was important because of the shells. People counted so much money that there is a third set of numbers only for that. At the front of each one is {owó}, “money”, but it has melted into the number:'] },
  { id: 'shells', at: [grows(HISTORY, 'eeji'), `<div class="answer"><p class="set">${Array.from({ length: 10 }, (_, i) => `<span>${i + 1} ${w(SUM[i + 1])}</span>`).join(' ')}</p></div>`], after: ['The other numbers in this set are made in the same way. <a href="../joining/">Two vowels that meet often become one sound like this.</a> You already know one word that belongs to them: {Eélòó}, “how much?”, which you asked at the food stall. Children also use this set for sums at school.'] },
  { id: 'floor', h: 'Heaps of two hundred', before: ['Somebody who had to count thousands of shells could not do it one by one. In 1887 a missionary, Adolphus Mann, described how it was done. A bag of shells was emptied on the floor. Somebody knelt beside it and took five shells and another five, until there were a hundred. Then a second hundred was swept together with the first. That was {igba}, two hundred.', 'From 600 on, the numbers count such heaps. Six hundred is three heaps, and so you can hear {ẹ̀ta}, “three”, at the end of {ẹgbẹ̀ta}.'], at: [look('floor', 'Shells counted on the floor, five at a time, until there are heaps of two hundred')], after: ['In the same way {ẹgbẹ̀rin}, 800, is four heaps and ends like {ẹ̀rin}. {ẹgbẹ̀rún}, 1,000, is five heaps and ends like {àrún}. {ẹgbẹ̀wá}, 2,000, is ten heaps, with {ẹ̀wá} at the end. It is the number that the spirit of the forest used for its age.', 'Ten times two thousand shells filled an {ọ̀kẹ́}, a bag as heavy as a man could carry. That is why {ọ̀kẹ́} is a bag and also the number 20,000.', 'Shells like these paid for yams and cloth. During the slave trade they also paid for people.'] },
  { id: 'bags', h: 'The bag that is money now', before: ['Later, coins came instead of shells, and after them paper. But people went on counting in bags. The big bag, {àpò}, became the name for a hundred pounds. When Nigeria changed to the naira in 1973, a hundred pounds became two hundred naira. So an {àpò} is ₦200 now. Pay for a book with it.'], at: [look('bags', 'Bags of two hundred naira on a bookseller’s table')], after: ['You may see this in print as well: a publisher of Yorùbá books writes the price of ₦500 in just this way. For bigger sums you need the heaps again. A thousand naira is {ẹgbẹ̀rún}, five heaps of two hundred:'] },
  { id: 'thousand', at: [line2('Túndé jẹ mí ní ẹgbẹ̀rún mẹ́wàá náírà.', 'Túndé owes me ten thousand naira.')] },

  { part: 8, h: 'Nine people save together', p: [] },
  { id: 'club', verse: ['Wọ́n ní ká dá àjọ kí owó baà le pọ̀.', 'They said that we should save together so that the money would grow.'], after: ['For a big sum, people often save together. Such a group is an {àjọ}, often called esusu in English, and you need two verbs to talk about it. Everybody {dá àjọ}: {dá} is to put in your share. Then one person {kó àjọ}, when their turn comes: {kó} is to gather everything up, <a href="../doing/#part-1">as you do with a pile of books</a>.', 'Suppose that there are nine people. Every month all of them {dá àjọ}, each with the same sum, and one of them will {kó àjọ}. After nine months everybody has had a turn and has taken home exactly what they paid in. So nobody has more money than before. What you gain is a large sum at one time, enough for a sewing machine, a term’s school fees or a stall full of goods.'] },
  { id: 'ajo', verse: ['Ta ni á kó àjọ ní oṣù tó ń bọ̀?', 'Who will collect it next month?'], at: [look('ajo', 'Nine people sit round a mat, each with a bowl'), `<div class="choices" id="ajo-picks" hidden><button type="button" data-a="gap">Leave it empty</button><button type="button" data-a="help">Pay it yourself</button></div><div class="answer">${says('ajo-says')}</div>`], after: ['The first person can {kó àjọ} after paying once. So the other eight have to trust that everybody will go on with {dá àjọ}.', 'Sometimes a member cannot pay. Somebody who runs such a group at a market in Ìbàdàn told a researcher what they do then. They quietly put in the money themselves, so that the next person can still take home the full sum.'], q: 'The person in Ìbàdàn is quoted in Cynthia Akamere’s thesis, 2024.' },
  'PRACTICE'
];
const practice = `</section>
<section class="part" id="practice">
<div class="answer opening"><h2>What did they say?</h2><p>Practice: now other people need a number from you. Six of them speak to you. Listen for the number, and do what they ask. The English appears when you have done it.</p></div>
${look('do', 'Somebody speaks, and you choose what to do')}
<div class="answer">${says('do-says')}<button type="button" class="next" id="do-next" hidden>Next person</button></div>`;
const gap = '<span class="none">–</span>', all = Array.from({ length: 40 }, (_, i) => i + 11), names = `<section class="part" id="names">
<div class="answer opening"><h2>Look up a number</h2>
<form id="find"><label for="find-n">Type a number</label> <input id="find-n" inputmode="numeric" autocomplete="off" maxlength="5" value="37"></form>
<div id="find-says" aria-live="polite"></div><p>Round numbers have only one form, and they go before the thing.</p></div>
<div class="numbers">
<div><h3>Tens</h3>${tb(Object.entries(ROUND).filter(([q]) => q <= 100).map(([q, f]) => [q, w(f)]), ['', ''])}</div>
<div><h3>Hundreds</h3>${tb(Object.entries(ROUND).filter(([q]) => q > 100).map(([q, f]) => [(+q).toLocaleString('en'), q === '2000' ? `${w(f)}, ${w('ẹgbàá')}, ${w('ẹgbẹ̀rún méjì')}` : w(f)]), ['', ''])}</div>
<div class="other"><h3>Other words</h3>${tb([['0', w('òdo')], ['half', w('ìdajì')], ['both', w('méjèèjì')], ['all three', w('mẹ́tẹ̀ẹ̀ta')], ['first', w('kìíní')], ['second', w('kejì')], ['third', w('kẹta')], ['once', w('ẹ̀ẹ̀kan')], ['twice', w('ẹ̀ẹ̀mejì')]], ['', ''])}</div>
</div>
<details class="answer" id="all-numbers"><summary>All numbers from 11 to 50</summary>
<p>Where there is only a line, we have not found the word in any text yet. But it should be made like its neighbours: 28 is two short of thirty, so 29 is one short of it.</p>
${tb(all.map((q) => (ROUND[q] ? [q, w(ROUND[q]), ''] : [q, HOW[q] ? w(HOW[q]) : gap, w(SUM[q])])), ['', 'after a thing', 'money and sums'])}</details>
<div class="answer"><p>In messages many people leave out the marks, so you may see the numbers like this: okan, meji, meta, merin, marun, mefa, meje, mejo, mesan, mewa.</p>
<p class="quiet">${prose('No fluent speaker has checked this page yet. We are least sure of 19, {mọ́kàndínlógún}, which we have not found written after a thing, and of {Òkè kelòó?} as a question by itself. Only a few of the words have a recording so far. Those are the ones that you can touch.')}</p>
<p class="quiet">The proverbs are from the collection of Oyekan Owomoyela. Some of the sentences come from the speech collection OpenSLR 86, read by volunteers and shared under the licence CC BY-SA 4.0. The translations of those are ours.</p></div>
</section>`;
const TOC = [['The question starts your answer.', '', 'Ask'], ['Mother counts, then the child counts.', '', 'Count'], ['Greeting a parent.', '', 'Greet'], ['Six shells from a prince.', '', 'Send'], ['A little over, a little short.', '11 to 30.', 'Over'], ['Twenty goes first.', '20 to 200.', 'Tens'], ['A bag of shells, a bag of naira.', '', 'Bag'], ['Nine people save together.', '', 'Save']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'counting/', title = 'Numbers in Yorùbá';
const desc = nfc('One to ten in Yorùbá is kan, méjì, mẹ́ta, mẹ́rin, márùn-ún, mẹ́fà, méje, mẹ́jọ, mẹ́sàn-án, mẹ́wàá. Say the thing first: ẹyin mẹ́ta, three eggs. With prices, ages and the numbers to 2,000.');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: Array.from({ length: 10 }, (_, i) => form(HOW[i + 1])), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Numbers', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: one to ten, prices, and the big ones</title>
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
<section class="answer top"><p>Say the thing first and the number after it.</p></section>
<div class="first-wall" id="one-to-ten">${look('bowl', 'A bowl of eggs that you can fill and empty')}</div>
<section class="part" id="list">
${first}
<div class="answer"><p>${prose('The word for the thing stays the same, whether there is one or ten, because the number already says how many. There are two sets of numbers. Use the first one behind a thing. Use the second, {ení}, {èjì}, {ẹ̀ta}, when there is no thing and you only count aloud, as children do on their fingers.')}</p>
<p><a href="#names">Look up a bigger number</a></p></div>
<div class="answer"><h2>A number that two people share</h2>
<p>You nearly always need a number because of somebody else. A buyer and a seller have to agree on the same sum. Friends who save together have to know what each of them pays. A number can even be a message: a prince once sent his brother six shells to say “come closer”, because the word for six sounds like the word for “pull”. But there is also a number that you should not ask an older person for, and that is how many children they have. So in this lesson you learn the numbers together with what people do with them.</p></div>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
<li><a href="#practice">What did they say?</a> Practice.</li>
<li><a href="#names">Look up a number.</a></li>
</ol></div>
${PAGE.map((d) => (d === 'PRACTICE' ? practice : block(d))).join('\n')}
</section>
${names}
<nav class="where" aria-label="Parts of this page">${TOC.map((t, i) => `<a href="#part-${i + 1}"><b>${i + 1}</b> <span>${t[2]}</span></a>`).join('')}</nav>
</main>
<footer><a href="../days/">Days in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const bare = ({ p, ...o }) => o, note = (t) => prose(t);
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, bowl: BOWL, aloud: ALOUD.map((x) => (x ? form(x) : '')), ask: ASK.map(bare), string: STRING, tunes: TUNES, count: COUNT, road: ROAD, shelves: SHELVES, bags: BAGS, floor: FLOOR, ajo: AJO, do: DO.map((d) => ({ ...d, no: note(d.no) })), look: LOOK, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/counting/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

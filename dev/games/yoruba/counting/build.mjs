// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/numbers-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/counting/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/counting/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, made, J, yo, prose, ps, moments, cloths, plain, block, known, cut, sent } = kit('numbers-forms.md');
const EN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const ONE = ['', 'oókan', 'eéjì', 'ẹẹ́ta', 'ẹẹ́rin', 'aárùn-ún', 'ẹẹ́fà', 'eéje', 'ẹẹ́jọ', 'ẹẹ́sàn-án', 'ẹẹ́wàá', 'oókànlá', 'eéjìlá', 'ẹẹ́tàlá', 'ẹẹ́rìnlá', 'aárùn-úndínlógún', 'ẹẹ́rìndínlógún', 'ẹẹ́tàdínlógún', 'eéjìdínlógún', 'oókàndínlógún', 'ogún'];
const num = (n) => (n === 1 ? k('ookan_one', 'one', ONE[1]) : n === 20 ? k('ogun_twenty', 'twenty', 'ogún') : s(ONE[n], EN[n])), in_ = k('ni_at', 'in', 'ní'), le = s('lé', 'more than'), din = s('dín', 'less');
const COUNT = Array.from({ length: 20 }, (_, i) => { const n = i + 1; return { n, form: s(ONE[n], '').yo, row: n <= 10 || n === 20 ? row(EN[n], num(n)) : n < 15 ? made(row(`${EN[n - 10]} more than ten`, num(n - 10), le, num(10)), ONE[n], EN[n]) : made(row(`${EN[20 - n]} less than twenty`, num(20 - n), din, in_, num(20)), ONE[n], EN[n]) }; });
// ---- twenties
const w = (t) => s(t, '').yo, TEN = { 4: ['ogójì', 'èjì', 'two'], 6: ['ọgọ́ta', 'ẹ̀ta', 'three'], 8: ['ọgọ́rin', 'ẹ̀rin', 'four'], 10: ['ọgọ́rùn-ún', 'àrún', 'five'] }, HALF = { 5: ['àádọ́ta', 'ọgọ́ta', 'sixty', 'fifty'], 7: ['àádọ́rin', 'ọgọ́rin', 'eighty', 'seventy'], 9: ['àádọ́rùn-ún', 'ọgọ́rùn-ún', 'a hundred', 'ninety'] }, TENEN = { 4: 'forty', 6: 'sixty', 8: 'eighty', 10: 'a hundred' };
const TENS = Array.from({ length: 9 }, (_, i) => { const n = i + 2; if (n === 2) return { sum: 'one ring', row: row('twenty', num(20)) }; if (n === 3) return { sum: 'a ring and a half', row: row('thirty', s('ọgbọ̀n', 'thirty')) }; if (TEN[n]) return { sum: `${TEN[n][2]} twenties`, row: made(row(`${TEN[n][2]} twenties`, num(20), s(TEN[n][1], TEN[n][2])), TEN[n][0], TENEN[n]) }; const [f, up, upen, is] = HALF[n]; return { sum: `ten less than ${upen}`, row: made(row(`ten less than ${upen}`, s('ẹ̀wá', 'ten'), din, in_, s(up, upen)), f, is) }; });
// ---- days
const day = k('ojo_day', 'day', 'ọjọ́'), today = k('oni_today', 'today', 'òní');
const DAYS = [{ t: 'Saturday', en: 'Saturday, the day before yesterday', row: made(row('the third day', in_, s('ìjẹta', 'the third day')), 'níjẹta', 'the day before yesterday') }, { t: 'Sunday', en: 'Sunday, yesterday', row: row('yesterday', s('lánàá', 'yesterday')) }, { t: 'Monday', en: 'Monday, today', row: row('today', s('lónìí', 'today')) }, { t: 'Tuesday', en: 'Tuesday, tomorrow', row: row('tomorrow', s('lọ́la', 'tomorrow')) }, { t: 'Wednesday', en: 'Wednesday, the day after tomorrow', row: row('the day after tomorrow', s('lọ́túnla', 'the day after tomorrow')) }, { t: 'Thursday', en: 'Thursday, three days from now', row: row('in three days', in_, day, s('mẹ́rin', 'four'), today) }];
// ---- pictures
const six = { ...s('mẹ́fà', 'six'), say: cut('58661ebd', 3) }, two = s('méjì', 'two'), child = s('ọmọ', 'child'), year = k('odun_year', 'year', 'ọdún');
const M = {
  dog: [{ pic: 'dog', act: 'Send the dog to the other door', undo: 'Touch it to do it again', row: line('Ajá kì í rorò kó ṣọ́ ojúlé méjì', 'A dog cannot guard two doorways.', k('aja_dog', 'dog', 'ajá'), 'never', '', 'fierce', 'so that it', 'guards', 'doorway', two), p: ['However fierce the dog is, he can only be at one door at a time. People say it to somebody who has taken on two things at once.'] }],
  gamble: [{ pic: 'gamble', act: 'Pull a second ring out of it', undo: 'Touch it to do it again', row: made(row('turn twenty into forty', s('sọ', 'make'), num(20), s('di', 'become'), s('ogójì', 'forty')), 'sogúndogójì', 'gambling'), p: ['You put down twenty and hope to go home with forty. That sentence has become the word for gambling.'] }],
  many: [
    { t: 'Six', pic: 'eggs', act: 'Put in the last egg', undo: 'Touch it to do it again', row: sent('58661ebd', 'I bought six eggs at the market.', ['I', 'bought', 'egg', 'six', 'at', 'market']), p: ['The eggs come first and then how many: {ẹyin mẹ́fà}, “egg six”. The word for egg does not change. The number already tells you that there are several.'] },
    { t: 'Two', pic: 'turkeys', act: 'Bring the second turkey', undo: 'Touch it to do it again', row: sent('622c9c98', 'I saw two turkeys on the farm.', ['I', 'saw', 'turkey', 'two', 'on', 'farm']), p: ['When you count, two is {eéjì}. When you say how many turkeys there are, it is {méjì}.'] },
    { t: 'One', pic: 'rabbit', act: 'Pull the bush aside', undo: 'Touch it to do it again', row: sent('733a49a1', 'I saw a rabbit in the forest.', ['I', 'saw', 'rabbit', 'one', 'in', 'forest']), p: ['One is the exception. After a thing it is only {kan}. It is also the nearest thing Yorùbá has to “a”: {ehoro kan} is one rabbit, or just a rabbit.'] }
  ],
  sums: [
    { t: 'More', pic: 'more', act: 'Lift one more up', undo: 'Touch it to do it again', row: COUNT[10].row, p: ['The word says exactly this: one more than ten. {lé} means “to be more than”.'] },
    { t: 'Less', pic: 'less', act: 'Pull off the last four', undo: 'Touch it to do it again', row: COUNT[15].row, p: ['Here you begin with twenty and take four off. {dín} means “to become less”. So sixteen is twenty with four taken off.'] }
  ],
  heap: [{ pic: 'heap', act: 'Sweep the second heap over', undo: 'Touch it to do it again', row: row('two hundred', s('igba', 'two hundred')), p: ['Two heaps of a hundred cowries become one heap, and that is {igba}, two hundred. This is how traders counted their money: five and five up to a hundred, then two hundreds swept together, and then the next two hundred.'] }],
  monkey: [{ pic: 'monkey', act: 'Pull the branch down', undo: 'Touch it to do it again', row: line('Àáyá kan-án bẹ̀ ọ́ wò igba wọ́n ti rí ọ', 'If one monkey sees you, two hundred have seen you.', 'monkey', 'one', 'looks at', 'you', '', 'two hundred', 'they', 'have', 'seen', 'you'), p: ['The monkey in the proverb is {àáyá}, the black and white colobus. It lives in groups, so where you see one there are others who can see you.'] }],
  books: [
    { t: 'Twenty books', pic: 'books', act: 'Take them all down', undo: 'Touch it to do it again', row: row('twenty books', num(20), s('ìwé', 'book')), p: ['The number stands first, and you have your arms full: {ogún ìwé}.'] },
    { t: 'The twentieth book', pic: 'book20', act: 'Take the last one down', undo: 'Touch it to do it again', row: row('the twentieth book', s('ìwé', 'book'), num(20)), p: ['Now the number stands behind, and it is only one book, number twenty in the row: {ìwé ogún}.'] }
  ],
  rhyme: [{ pic: 'laugh', act: 'Bring her over to him', undo: 'Touch her to do it again', row: line('Ẹ̀rin bí ẹ̀rin ẹni rín ni làá rín', 'Four by four, you laugh at me and I laugh at you.', 'four', 'like', 'four', 'whoever', 'laughs', 'it is', 'one', 'laughs'), p: ['Say {ẹ̀rin}, four, and then {rín}, to laugh. Nobody is saying that the two words are related. They sound alike, and that is how you remember which line comes next.'] }],
  fork: [{ pic: 'fork', act: 'Walk up the road', undo: 'Touch her to do it again', row: sent('a1a3a9bf', 'The road divides into two.', ['road', 'the', 'splits', 'into', 'two']), p: ['Here {méjì} stands alone, because there is no need to say two of what.'] }],
  half: [{ pic: 'half', act: 'Cut the yam', undo: 'Touch it to do it again', row: made(row('a share of two', s('ìdá', 'share'), s('èjì', 'two')), 'ìdajì', 'half'), p: ['One yam and two shares, and so each share is a half.'] }],
  price: [
    { t: 'How much?', pic: 'price', act: 'Hold out the money', undo: 'Touch it to do it again', row: line('Eélòó ni ata yìí', 'How much is this pepper?', 'how much', 'is', 'pepper', 'this'), then: line('Ogúnun náírà ni', 'It is twenty naira.', 'twenty', 'naira', 'it is'), p: ['Money has its own question. {Eélòó} asks how much something costs, and {mélòó} asks how many there are. The first one has {owó}, money, at the front, like the words you count with.', 'The seller’s price in this textbook is old. Pepper has not cost twenty naira for a long time.'] },
    { t: 'How old?', pic: 'two', act: 'Bring her to her cake', undo: 'Touch her to do it again', row: line('Ọmọ ọdún mélòó ni Tèmi', 'How old is Temi?', child, year, 'how many', 'is', 'Temi'), then: line('Ọmọ ọdún méjì ni Tèmi', 'Temi is two years old.', child, year, two, 'is', 'Temi'), p: ['Tèmi is “a child of two years”. Grown-ups are a child of so many years as well. A man of twenty is {Ọmọ ogún ọdún}. Can you see what has happened to the twenty? It stands in front of the years.'] }
  ]
};
// ---- words that are made of older ones
const HISTORY = {
  ijeta: J(s('ìjẹta', 'the day before yesterday'), [s('ìjọ', 'day'), s('ẹ̀ta', 'three')], [2.5], { loses: 1 }),
  eeji: J(s('eéjì', 'two, when you count'), [k('owo_money', 'money', 'owó'), s('èjì', 'two')], [2], { loses: 1 }),
  eeta: J(s('ẹẹ́ta', 'three, when you count'), [k('owo_money', 'money', 'owó'), s('ẹ̀ta', 'three')], [2], { loses: 1 }),
  meta: J(s('mẹ́ta', 'three of something'), [k('mu_take', 'take', 'mú'), s('ẹ̀ta', 'three')], [1], { loses: 1 }),
  ibeji: J(s('ìbejì', 'twins'), [s('ì', ''), s('bí', 'give birth'), s('èjì', 'two')], [1, 2.5], { loses: true, lost: true }),
  iyemeji: J(s('iyèméjì', 'doubt'), [s('iyè', 'mind'), two], [3], { loses: 1 }),
  enikan: J(s('ẹnìkan', 'somebody'), [k('eni_person', 'person', 'ẹni'), s('kan', 'one')], [3], { loses: 1 })
};
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`, tell = (id, o) => `<div class="answer"><div class="tells" id="${id}">${Object.entries(o).map(([key, p], i) => `<div data-k="${key}"${i ? '' : ' class="on"'}><p class="nojs">${{ take: '15 to 19', one: '1 to 10', add: '11 to 14', all: '20', half: '50, 70, 90', full: '40, 60, 80, 100', own: '20 and 30', 2: 'Today', 1: 'Yesterday', 0: 'The day before yesterday', 3: 'Tomorrow', 4: 'The day after tomorrow', 5: 'The day after that' }[key]}:</p>${ps(p)}</div>`).join('')}</div></div>`;
const TELL = {
  ring: { take: ['Now you are counting back from twenty. The empty places are the cowries that somebody has taken off: {ẹẹ́rìndínlógún} is four less than twenty.'], one: ['Up to ten every number has a name of its own. This is how you count aloud, one after another.'], add: ['From eleven to fourteen you add to ten: {ẹẹ́tàlá}, thirteen, is three more than ten.'], all: ['A whole ring is twenty, and it has a name of its own: [[ogún|kit:ogun_twenty]].'] },
  tens: { half: ['The last ring is twenty as well, but ten have been taken off it. So fifty is sixty with ten missing.'], full: ['Count the rings and you have the word. {ọgọ́ta} is three twenties.'], own: ['Twenty and thirty are not made of anything smaller. You have to learn them: {ogún} and {ọgbọ̀n}.'] },
  day: { 2: ['Today is counted as day one.'], 1: ['Yesterday is the second day, because today is the first.'], 0: ['Look into this word and you find {ẹ̀ta}, three. The day before yesterday is the third day, if you count today as well.'], 3: ['One day on. If you count today too, this is the second day.'], 4: ['Wednesday is the third day.'], 5: ['In English this is in three days. In Yorùbá it is day four, because today was counted: {ọjọ́ mẹ́rin òní}.'] }
};

const FIND = [{ n: 4, of: [4, 14, 16] }, { n: 13, of: [17, 3, 13] }, { n: 17, of: [13, 17, 7] }, { n: 11, of: [19, 11, 1] }, { n: 19, of: [11, 9, 19] }, { n: 18, of: [18, 12, 8] }, { n: 14, of: [16, 14, 4] }, { n: 16, of: [6, 14, 16] }];
for (const f of FIND) if (!f.of.includes(f.n)) throw new Error('find ' + f.n);

const VERSE = [['Ení bí ení lọmọdé ń kawó', 'One by one, children count money.'], ['Èjì bí èjì làgbà ń tayò', 'Two by two, grown-ups play ayò.'], ['Ẹ̀ta bí ẹ̀ta ẹ jẹ́ kí a tara wa lọ́rẹ', 'Three by three, let us give each other presents.'], ['Ẹ̀rin bí ẹ̀rin, ẹni rín ni làá rín', 'Four by four, you laugh at me and I laugh at you.'], ["Àrún bí àrún, baba má ṣe wá l'árungún", 'Five by five, father, do not make idlers of us.'], ['Ẹ̀fà bí ẹ̀fà, ẹ jẹ́ ká fara wa mọ́ra', 'Six by six, let us be good to one another.'], ['Èje bí èje, olúgbọ́n ṣorò ó kìje', 'Seven by seven, the Olúgbọ́n’s festival lasts seven days.'], ['Ẹ̀jọ bí ẹ̀jọ, ẹni bíni làá jọ', 'Eight by eight, we look like the people who gave birth to us.'], ['Ẹ̀sán bí ẹ̀sán, ilé mi á san ọ̀nà mi á san', 'Nine by nine, my home will be well and my road will be well.'], ['Ẹ̀wá bí ẹ̀wá, wíwá ni a ń wá mọ́ tọwọ́ ẹni', 'Ten by ten, we look for more to add to what we have.']];
const RHYME = `<div class="answer"><ol class="rhyme">${VERSE.map(([y, e]) => `<li>${prose(`{${y}}`)}<br>${e}</li>`).join('')}</ol></div>`;

const PAGE = [
  { part: 1, h: 'How many are there?', p: ['The numbers in the ring are for counting. When you say how many of something there are, the number changes a little and goes after the thing.'] },
  { id: 'many', at: [moments('many', M.many)] },
  { id: 'two-words', h: 'Why are there two words for three?', before: ['People in Yorubaland used to pay with cowries, and counting was very often counting money. You can still see it in the numbers that you count with. Every one of them, from {oókan} to {ẹẹ́wàá}, has {owó}, money, at the front. The numbers for how many have {mú}, to take.'], how: 'Lift a cloth, then touch an old word.', at: [cloths('eeji', 'eeta', 'meta')], q: 'This is how Wiktionary explains the two sets.' },

  { part: 2, h: 'More than ten, less than twenty', p: ['Eleven to fourteen are ten and some more. From fifteen the numbers look up to twenty instead.'] },
  { id: 'sums', at: [moments('sums', M.sums)], after: ['And this goes on. At {eéjìlélógún}, 22, you are two more than twenty. At {eéjìdínlọ́gbọ̀n}, 28, you are two less than thirty. Whenever you see {lé} in the middle, somebody has added, and whenever you see {dín}, somebody has taken away.', 'Fifteen has a short name too, {ẹ̀ẹ́dógún}.'] },

  { part: 3, h: 'How many twenties?', p: ['In English you count in tens. Yorùbá has rings of twenty.'] },
  { id: 'tens', how: null, at: [look('tens', 'role="group" aria-label="Five rings of twenty cowries"'), tell('tens-tells', TELL.tens)], after: ['After a hundred you go on in the same way: {ọgọ́fà}, 120, is six twenties, and {àádọ́fà}, 110, is ten less. Ten twenties are two hundred, and that is a new word, {igba}.', 'Then the two hundreds are counted. {ẹgbẹ̀ta} is three of them, 600, and {ẹ̀ẹ́dẹ́gbẹ̀ta} is a hundred less, 500.'], q: 'E. C. Rowlands wrote in 1969 that many Yorùbá people used English for the bigger numbers.' },

  { id: 'heap', h: 'Sweep up two hundred', at: [moments('heap', M.heap)], q: 'Adolphus Mann described the counting in 1887. He thought that the word {igba} came from the sweeping as well, but nobody has shown that it does.' },

  { id: 'gamble', h: 'Turn twenty into forty', at: [moments('gamble', M.gamble)] },

  { part: 4, h: 'Numbers in other words' },
  { id: 'fork', at: [moments('fork', M.fork)], verse: ['Ọ̀nà kan ò wọjà', 'There is not only one road that goes to the market.'], after: ['Here is {kan} again. If this way does not work, there is another one.'] },
  { id: 'dog', at: [moments('dog', M.dog)] },
  { id: 'monkey', at: [moments('monkey', M.monkey)], q: 'The proverb is from the collection of Oyekan Owomoyela.' },
  { id: 'half', at: [moments('half', M.half)] },
  { id: 'inside', how: 'Lift a cloth, then touch an old word.', at: [cloths('ibeji', 'iyemeji', 'enikan')], after: ['Somebody who doubts has two minds about it. “Doubt” in English has a two in it as well: it goes back to the Latin word for two.', '<a href="../family-words/#part-5">You can meet the twins on the family page.</a>'] },

  { id: 'rhyme', h: 'A rhyme to count with', p: ['Children count with this one. In every line there is a word that sounds like the number.'], at: [moments('rhyme', M.rhyme), RHYME], q: 'The rhyme and its translation are from Àránsí Ayọ̀ọlá Ọládùnńkẹ́, 2021. Other people know other lines.' },

  { part: 5, h: 'Today is number one', p: ['Touch the days and watch the numbers above her.'] },
  { id: 'days', at: [look('days', 'role="group" aria-label="Five days, from yesterday on"'), tell('day-tells', TELL.day), cloths('ijeta')], after: ['So if somebody promises you something for {ọjọ́ mẹ́rin òní}, do not wait until Friday!', 'And if you have not seen a friend for a long time, you greet the three days: {Ẹ kú ọjọ́ mẹ́ta}. It may have been three years. The answer is {ọjọ́ kan pẹ̀lú}, one day more.', '<a href="../greetings/">More things to greet people for are on the greetings page.</a>'], q: 'The warning is from E. C. Rowlands, the greeting from Wiktionary.' },

  { part: 6, h: 'How much, and how old?' },
  { id: 'price', at: [moments('price', M.price)], after: ['Twenty, thirty and the other round numbers stand before the thing: {ogún ìyàwó} is twenty wives and {ọgọ́rùn-ún ọdún} is a hundred years. All the others come after it, as in {ọmọ mẹ́tàdínlógún}, seventeen children.'], q: 'The questions and the examples are from the textbook Yorùbá Yé Mi.' },

  { id: 'books', h: 'Twenty books, or the twentieth book?', at: [moments('books', M.books)], q: 'This pair is from an article by Ọládiípọ̀ Ajíbóyè, 2010.' },

  { part: 7, h: 'Which number is it?', p: ['Look for {lé} or {dín} first. Then you know which way to go.'] },
  { id: 'find', at: [look('ring', 'data-mode="find" role="group" aria-label="Cowries on a ring"'), '<div class="answer"><div class="tabs picks" id="find-pick" role="group" aria-label="Three numbers"></div><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Another one</button></div>'], after: ['[[Ọmọ náà mọ bí a ṣe ń kà ní èdè Yorùbá.|ex:cd450920]] “The child knows how to count in Yorùbá.” {kà} is “to count”, and it is also “to read”. <a href="../after-the-verb/">Reading is on the page about the word after the verb.</a>'] }
];

// ---- the list: every number up to fifty, then the round ones
const SRC = (await import('node:fs')).readFileSync(new URL('../../../../plan/prototypes/numbers-forms.md', import.meta.url), 'utf8'), LIST = Object.fromEntries([...SRC.matchAll(/^- (\d+): (.+)$/gm)].map(([, n, f]) => [n, f.split(' = ').at(-1).split('/')[0].trim().normalize('NFC')])), MANY = ['', 'kan', 'méjì', 'mẹ́ta', 'mẹ́rin', 'márùn-ún', 'mẹ́fà', 'méje', 'mẹ́jọ', 'mẹ́sàn-án', 'mẹ́wàá', 'mọ́kànlá', 'méjìlá', 'mẹ́tàlá'];
const cell = (n) => (n === 1 ? prose('[[oókan|kit:ookan_one]]') : n === 20 ? prose('[[ogún|kit:ogun_twenty]]') : yo(w(LIST[n]))), rows = (l, how) => `<table><thead><tr><th scope="col">Number</th><th scope="col">To count</th>${how ? '<th scope="col">How many</th>' : ''}</tr></thead><tbody>${l.map((n) => `<tr><th scope="row">${n.toLocaleString('en')}</th><td>${cell(n)}</td>${how ? `<td>${MANY[n] ? yo(w(MANY[n])) : ''}</td>` : ''}</tr>`).join('')}</tbody></table>`, span = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Yorùbá numbers from 1 to 100, and more</h2>
<p>Two red words can be heard. The others are not recorded yet. People often type them without the marks: ookan, eeji, eeta, eewaa, ogun.</p></div>
${tell('ring-tells', TELL.ring)}
<div class="numbers">
<div><h3>1 to 13</h3>${rows(span(1, 13), 1)}</div>
<div><h3>14 to 30</h3>${rows(span(14, 30))}</div>
<div><h3>31 to 50</h3>${rows(span(31, 50))}</div>
<div><h3>Round numbers</h3>${rows([10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000])}</div>
</div>
<p class="answer quiet">Zero is ${yo(w('òdo'))}. The numbers are from the textbook Yorùbá Yé Mi (University of Texas at Austin).</p>
</section>`;
const TOC = [['How many are there?', 'Six eggs, two turkeys, one rabbit.', 'Many'], ['More than ten, less than twenty:', 'put one on, take four off.', 'Sums'], ['How many twenties?', 'From twenty to a hundred, and a word for gambling.', 'Tens'], ['Numbers in other words:', 'a road, a dog, a monkey, and a rhyme.', 'Words'], ['Today is number one:', 'how to count days.', 'Days'], ['How much, and how old?', 'Pepper, a birthday, and twenty books.', 'Money'], ['Which number is it?', 'Eight rings.', 'Find']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'counting/', title = 'Numbers in Yorùbá';
const desc = 'Count to 20 in Yorùbá on a ring of cowries: oókan is one, ẹẹ́wàá is ten, ogún is twenty. Sixteen is four less than twenty. All the numbers from 1 to 50, and the round ones to 2,000.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: COUNT.map((c) => c.form), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Numbers', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: 1 to 100</title>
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
<p>Four is ${cell(4)}, and twenty is ${cell(20)}. Now look at the word for sixteen:</p>
<p class="aloud">${cell(16)}</p>
<p>It begins with four and ends with twenty. What are they doing in sixteen? The ring has room for twenty cowries, the shells that people used to pay with. Move round it, and look at the empty places.</p>
</section>
<div class="look first-wall" data-scene="ring" role="group" aria-label="Twenty places for cowries on a ring. Move round it to count."></div>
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
<footer><a href="../days/">Days and time in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../creatures/">Animals in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../../numbers/">Pictures of the numbers to 400</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
<script type="module" src="../../weekly/back.js"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, count: COUNT, tens: TENS, days: DAYS, find: FIND, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/counting/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

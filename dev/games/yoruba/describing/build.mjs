// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/describing-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/describing/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/describing/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, cut, k, s, sent, line, row, prose, moments, grown, grows, block, known, said } = kit('describing-forms.md');
const put = (w, yo, en) => ({ ...w, yo: yo ?? w.yo, en: en ?? w.en }), NAA = s('náà', 'the', { say: cut('fe915f5d', 1) });
const KERE = s('kéré', 'is small'), TOBI = s('tóbi', 'is big'), GA = s('ga', 'is tall', { say: cut('8efa3cc3', 2) }), JU = s('jù', 'too much'), KEKERE = k('kekere_small', 'small', 'kékeré'), NLA = s('ńlá', 'big', { say: cut('1b3efc73', 3) });
// ---- the first picture: a cap that is pulled from too small to too big
const CAP = put(k('fila_hat', 'cap', 'fìlà'), 'Fìlà');
const SIZE = [row('The cap is too small.', CAP, NAA, KERE, JU), row('The cap is small.', CAP, NAA, KERE), row('The cap fits me.', CAP, NAA, s('wọ̀', 'fits'), s('mí', 'me')), row('The cap is big.', CAP, NAA, TOBI), row('The cap is too big.', CAP, NAA, TOBI, JU)];
// ---- a tree beside a house
const TREE = s('Igi', 'tree'), HOUSE = k('ile_home', 'house', 'ilé'), REACH = s('tó', 'reaches');
const PASS = [row('The tree is not as tall as the house.', TREE, NAA, s('kò', 'not', { say: cut('aab1b437', 6) }), GA, REACH, HOUSE), row('The tree is as tall as the house.', TREE, NAA, GA, REACH, HOUSE), row('The tree is taller than the house.', TREE, NAA, GA, s('ju', 'passes'), HOUSE, k('lo_go', 'goes', 'lọ'))];
// ---- six dogs
const DOG = k('aja_dog', 'dog', 'ajá'), WHICH = { dog: put(DOG, 'Ajá'), kekere: { ...KEKERE, name: 'small' }, nla: { ...NLA, name: 'big' }, dudu: { ...s('dúdú', 'black', { say: cut('55280e75', 4) }), name: 'black' }, funfun: { ...s('funfun', 'white'), name: 'white' } };
// ---- pictures. Each one stands by itself with its words under it: nothing waits behind a tab
const hear = 'Touch the picture to hear it', again = 'Touch the picture to see it again';
const M = {
  like: [
    { t: 'The cloth', pic: 'dirty', act: 'Pull the cloth down', undo: hear, row: sent('dc7d1ecc', 'The cloth is dirty.', ['cloth', 'the', 'is dirty']), p: ['{dọ̀tí} is “to be dirty”. It comes right after {aṣọ náà}, “the cloth”, just as {kéré} came right after “the cap”.'] },
    { t: 'The room', pic: 'clean', act: 'Sweep the room', undo: hear, row: sent('0625c53f', 'My room is very clean.', ['room', 'my', 'is clean', 'very']), p: ['{mọ́} is “to be clean”. {gan-an} after it means “very”.'] },
    { t: 'The rabbit', pic: 'tiny', act: 'Lift the leaf', undo: hear, row: sent('cbb0c800', 'The baby rabbit is very small.', ['child', 'rabbit', 'the', 'is small', 'very']), p: ['Here is {gan-an} again, after {kéré}. A baby rabbit is {ọmọ ehoro}, the child of a rabbit.'] },
    { t: 'The water', pic: 'hot', act: 'Put the pot on the fire', undo: hear, row: sent('fd59f124', 'The water is already hot.', ['water', 'the', 'already', 'is hot']), p: ['{gbóná} is “to be hot”. {ti} before it means “already”. Without {ti}, the sentence would only say that the water is hot.'] },
    { t: 'The plantain', pic: 'ripe', act: 'Pull the sun across the sky', undo: hear, row: sent('1da626ce', 'This plantain is ripe.', ['plantain', '', 'this', 'has', 'ripened']), p: ['Here is {ti} again, before {pọ́n}, “to be ripe”. The plantain was green before, but now it has already ripened. <a href="../in-colour/#part-2">{pọ́n} is also “to turn red”.</a>'] }
  ],
  edge: [
    { t: 'What is it?', pic: 'basket', act: 'Lift the lid', undo: again, row: line('Ajá ni', 'It is a dog.', DOG, 'it is'), p: ['In English “is” comes before “a dog”. In Yorùbá {ajá} comes first, and {ni} follows it. <a href="../first/#part-1">With the same {ni} you can say who it was that broke the pot.</a>'] },
    { t: 'Where is it?', pic: 'under', act: 'Bring the dog to the table', undo: again, row: line('Ajá náà wà lábẹ́ tábìlì', 'The dog is under the table.', DOG, NAA, 'is', 'under', 'table'), p: ['{wà} stands where “is” stands in English: after the dog and before the place.'] }
  ],
  same: [
    { t: 'The palm tree', pic: 'palm', act: 'Pull him up', undo: again, row: line('Ó ga bí ọ̀pẹ', 'He is as tall as a palm tree.', 'he', 'is tall', 'like', 'palm tree'), p: ['{ga} is the verb that you used for the tree and the house.'] },
    { t: 'The honey', pic: 'honey', act: 'Give him a spoon of it', undo: again, row: line('Ó dùn bí oyin', 'It is as sweet as honey.', 'it', 'is sweet', 'like', 'honey'), p: ['{dùn} is “to be sweet”. It describes anything pleasant, even a voice or <a href="../feelings/">a happy feeling</a>.'] },
    { t: 'The bitter leaf', pic: 'bitter', act: 'Give him a leaf', undo: again, row: line('Ó korò bí ewúro', 'It is as bitter as bitter leaf.', 'it', 'is bitter', 'like', 'bitter leaf'), p: ['{ewúro} is a leaf that people eat. A proverb promises that its aftertaste is sweet: {Adùn ní ń gbẹ̀hìn ewúro}.'] }
  ],
  sayings: [
    { t: 'The present', pic: 'gift', act: 'Give her the yams', undo: again, row: line('Ó ti pọ̀jù', 'It is too much!', 'it', 'already', 'is too much'), p: ['This is a polite thing to say when you are given a present. {pọ̀jù} is {pọ̀}, “to be a lot”, with the {jù} from “too big”.'] },
    { t: 'The dancer', pic: 'dance', act: 'Bring him to the drum', undo: again, row: line('Kúkúrú yẹ ijó', 'Short is good for dancing.', 'short', 'suits', 'dance'), p: ['{yẹ} is “to suit”: short suits dancing. In this proverb {kúkúrú} has no noun beside it. By itself it means “being short”.'] }
  ]
};
// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const NI = s('ní', 'to have'), NI_IS = s('ni', 'it is'), I = s('ì', ''), LE = s('le', 'is hard'), KURU = s('kúrú', 'is short'), HEAD = k('ori_head', 'head', 'orí'), BODY = k('ara_body', 'body', 'ara'), BEAUTY = k('ewa_beauty', 'beauty', 'ẹwà');
const HISTORY = {
  giga: grown(s('gíga', 'tall, next to a noun'), [GA, GA], [0, 1, 2, 3], 'The first {ga} keeps its “g”, but its vowel turns into a high {í}.'),
  lile: grown(s('líle', 'hard, next to a noun'), [LE, LE], [0, 1, 2, 3], '{le} does the same: the “l” stays, and the first vowel turns into a high {í}.'),
  kukuru: grown(s('kúkúrú', 'short, next to a noun'), [KURU, KURU], [0, 1, 4, 5, 6, 7], 'A longer verb can keep its whole first syllable. Here that is {kú}. The rest of the first {kúrú} drops out.'),
  kekere: grown({ ...KEKERE, en: 'small, next to a noun' }, [KERE, KERE], [0, 1, 4, 5, 6, 7], '{kéré} keeps its first syllable too. One tone also changes: the middle syllable of {kékeré} comes down from high to middle.'),
  lagbara: grown(s('lágbára', 'is strong'), [NI, s('agbára', 'strength')], [0, 2, 3, 4, 5, 6, 7], 'The {í} of {ní} drops out. Its high tone stays behind and moves to the next vowel. The “n” turns into “l”.', { 1: 1 }),
  lowo: grown(s('lówó', 'is rich'), [NI, s('owó', 'money')], [0, 2, 3, 4], 'The same three things happen: the {í} drops out, its high tone moves to the next vowel, and “n” turns into “l”.', { 1: 1 }),
  lewa: grown(s('lẹ́wà', 'is beautiful'), [NI, BEAUTY], [0, 2, 3, 4], 'This is a second way to say “is beautiful”. The picture of verbs had {rẹwà}, which also has {ẹwà} inside it.', { 1: 1 }),
  lewu: grown(s('léwu', 'is dangerous'), [NI, s('ewu', 'danger')], [0, 2, 3, 4], 'Now you can often work out a new word yourself. If {ewu} is “danger”, then having danger is being dangerous: {léwu}.', { 1: 1 }),
  irori: grown(s('ìrọ̀rí', 'a pillow'), [I, s('rọ̀', 'to be soft'), HEAD], [0, 1, 2, 4, 5], 'A pillow is something soft for the head. {ì} at the front makes a noun. The first vowel of {orí} drops out.'),
  ilera: grown(s('ìlera', 'health'), [I, s('le', 'to be firm'), BODY], [0, 1, 2, 4, 5], 'Health is having a firm body. {le} is the verb that you saw in {líle}, “hard”. The first vowel of {ara} drops out.'),
  gbera: grown(s('gbéra', 'to carry the body'), [s('gbé', 'to carry'), BODY], [0, 1, 2, 4, 5], 'Add {ga}, “to be tall”, and you have {gbéra ga}, “to be proud”: a proud person carries their body high.'),
  iwa: grown(s('lẹwà', 'is beauty'), [NI_IS, BEAUTY], [0, 2, 3, 4], 'The vowel of {ni} drops out, and “n” turns into “l”. {ni} has a middle tone, so {lẹwà} begins with a middle tone.')
};
// ---- the picture of verbs: all of them are among the 100 most common describing words of English (plan/prototypes/common-adjectives.json). Each word looks like what it means (verbs.js)
const VERBS = [['kéré small', 'tóbi big', 'kúrú short'], ['ga high', 'gùn long', 'rẹlẹ̀ low'], ['wúwo heavy', 'fúyẹ́ light', 'le hard'], ['fẹ̀ wide', 'kún full', 'gbó old'], ['gbóná hot', 'tutù cold', 'mọ́ clean'], ['dúdú black', 'funfun white', 'pupa red'], ['rẹwà beautiful', 'dùn sweet', 'dára good'], ['burú bad', 'rọrùn easy', 'ṣòro difficult'], ['gbọ́n smart', 'gbajúmọ̀ famous', 'yàtọ̀ different']].map((l) => l.map((x) => { const [yo, en] = x.split(' '); return s(yo, en); }));
// ---- one board is missing
const ok = (w) => ({ yo: w.yo, ok: 1 }), no = (w) => ({ yo: w.yo }), two = (a, b) => [[ok(a), no(b)], [ok(b), no(a)]], bare = (id, f, n) => sent(id, '', f).words.slice(0, n).map((w) => ({ ...w, en: '' })), blankly = (w) => ({ ...w, en: '' });
const CLEAN = k('mo_clean', '', 'mọ́'), DIRTY = k('doti_dirty', '', 'dọ̀tí'), HOT = k('gbona_hot', '', 'gbóná'), COLD = s('tutù', '', { say: cut('a4bcd53e', 9) }), SHORT = s('kúrú', '');
const G = (pic, before, a, b, after, en, hint = 'Look at the picture again.') => ({ pic, at: before.length, rows: [a, b].map((w) => ({ en: '', words: [...before, w, ...after].map(blankly) })), picks: two(a, b), en, hint });
const HAVE = sent('3db20d05', '', ['', '', '', '', '']).words, GATE = [
  G('house', [put(HOUSE, 'Ilé'), NAA], KERE, TOBI, [], ['The house is small.', 'The house is big.']),
  G('cloth', [put(k('aso_cloth', '', 'aṣọ'), 'Aṣọ'), NAA], CLEAN, DIRTY, [], ['The cloth is clean.', 'The cloth is dirty.']),
  G('water', [put(k('omi_water', '', 'omi'), 'Omi'), NAA], COLD, HOT, [], ['The water is cold.', 'The water is hot.']),
  G('sibling', [put(k('egbon_older_sibling', '', 'ẹ̀gbọ́n'), 'Ẹ̀gbọ́n'), k('mi_my', '', 'mi')], SHORT, GA, [], ['My older brother is short.', 'My older brother is tall.']),
  { ...G('dog', [put(DOG, 'Ajá'), NAA], KERE, TOBI, [], ['The dog is small.', 'The dog is big.'], 'That is the form for “a small dog” or “a big dog”. This sentence needs the verb, “is small” or “is big”.'), picks: [[ok(KERE), no(KEKERE)], [ok(TOBI), no(NLA)]] },
  { ...G('mine', [HAVE[0], HAVE[1], HAVE[2]], KEKERE, NLA, [HAVE[4]], ['I have a small dog.', 'I have a big dog.'], 'That is the verb, “is small” or “is big”. This sentence needs the form that goes next to a noun.'), picks: [[ok(KEKERE), no(KERE)], [ok(NLA), no(TOBI)]] }
];
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const cards = (key) => `<div class="cards">${M[key].map((m, i) => moments(`${key}-${i}`, [m])).join('\n')}</div>`;
const PAIRS = [['small', '{kéré}', `[[kékeré|${KEKERE.say}]]`], ['big', '{tóbi}', `[[ńlá|${NLA.say}]]`], ['tall', `[[ga|${GA.say}]]`, '{gíga}'], ['short', '{kúrú}', '{kúkúrú}'], ['hard', '{le}', '{líle}'], ['hot', '{gbóná}', '{gbígbóná}'], ['bad', '{burú}', '{búburú}'], ['cold', `[[tutù|${COLD.say}]]`, '{tútù}']];
const names = `<div class="names pairs" id="names">
<table><thead><tr><th></th><th>is …</th><th>next to a noun</th></tr></thead><tbody>
${PAIRS.map(([en, v, n]) => `<tr><td>${en}</td><td>${prose(v)}</td><td>${prose(n)}</td></tr>`).join('\n')}
</tbody></table>
</div>`;
const PAGE = [
  { part: 1, h: 'What is it like?', p: ['These five sentences are built like the one about the cap: first the thing, then a verb that says what it is like.', 'You will also meet two small words. {gan-an}, “very”, comes after the verb. {ti}, “already”, comes before it. <a href="../when/#done">It can also tell somebody that the waiting is over.</a>'] },
  { id: 'like', at: [cards('like')] },
  { part: 2, h: 'A small dog', p: ['English uses the word “small” for two different jobs.'] },
  { id: 'jobs', at: [`<div class="names pairs"><table><tbody>${[['The dog is small.', '{Ajá náà kéré.}'], ['a small dog', '{ajá kékeré}']].map(([en, yo]) => `<tr><td>${en}</td><td>${prose(yo)}</td></tr>`).join('')}</tbody></table></div>`], after: ['“The dog is small” is a whole sentence. It tells you something about the dog. This is the job that {kéré} does, because {kéré} means “is small”.', '“A small dog” is not a sentence yet. It only says which kind of dog you mean, and you are still waiting to hear what the dog did. There is no “is” in it, so {kéré} does not fit. Yorùbá uses another form of the word, {kékeré}, and puts it straight after the noun.'] },
  { id: 'which', before: ['Choose a word. Only the dogs that it describes will stay.'], at: [look('which', 'role="group" aria-label="Six dogs, and the words for them"'), `<div class="answer"><div class="picks four" id="which-picks">${['kekere', 'nla', 'dudu', 'funfun'].map((a) => `<button type="button" data-a="${a}" aria-pressed="false"><span lang="yo">${WHICH[a].yo}</span> <small>${WHICH[a].name}</small></button>`).join('')}</div></div>`], after: ['Longer descriptions keep the same order. The noun comes first, followed by size and colour, then a number, then “this” or “the”. <a href="../counting/#part-6">Only twenty and the other round numbers go in front of the noun.</a> For example, {àwọn ọmọ kékeré méjì yìí} means “these two little children”.', 'Word by word, {ọmọ} is “child”, {kékeré} “small”, {méjì} “two” and {yìí} “this”. {àwọn} at the beginning shows that there is more than one child. Yorùbá needs it because the noun itself never changes: {ajá} is the word for one dog and for six.'] },
  { id: 'forms', h: 'Why kéré became kékeré', before: ['Many describing words have two forms like these: a short one for “is small”, and a longer one for “a small dog”.', 'You can often make the long form yourself. Start with the verb said twice, and watch what happens to the first one.'], at: [grows(HISTORY, 'giga', 'lile', 'kukuru', 'kekere')], after: ['These are the pairs you will need most often. <a href="../cooking/#part-7">“Boiled” and “fried” on a menu are made by doubling too.</a>'], more: [names, `<div class="answer">${['Two pairs in the table are not made by doubling. “Big” uses a different word next to a noun, {ńlá}. “Cold” changes only its first tone, from middle to high.', 'The colours {dúdú}, “black”, {funfun}, “white”, and {pupa}, “red”, have just one form, which does both jobs. <a href="../in-colour/">See the page about colours.</a>', 'People often type all these words without their marks: kere, kekere, tobi, nla.'].map((x) => `<p>${prose(x)}</p>`).join('\n')}</div>`] },
  { part: 3, h: 'So is there a word for “is”?', p: ['A cap can “small”, and a cloth can “dirty”. It may look as if Yorùbá never needs a word for “is”. But what about “It is a dog”? A dog is a thing, not something that a thing does, so there is no verb to do the work. Yorùbá needs a word here, just as English does: {ni}.', '“The dog is under the table” has no such verb either, because “under the table” is a place. For places Yorùbá has another word, {wà}. <a href="../at-home/#part-2">You can use it to say where in a house the book is.</a> English uses “is” both for what something is and for where it is. Yorùbá keeps the two apart.'] },
  { id: 'edge', at: [cards('edge')], after: ['English can sometimes do without “is” here too: “The dog lies under the table.” Yorùbá does the same with {dùbúlẹ̀}, “to lie down”, and then {wà} is not needed: [[Ajá náà dùbúlẹ̀ lábẹ́ tábìlì.|ex:100e892b]]', 'You will also meet {jẹ́}. It links two things, as “is” does in “A leopard is a strong animal”, and it stands between them just like “is”: [[Ẹkùn jẹ́ ẹranko tó lágbára.|ex:f36094d5]]'] },
  { part: 4, h: 'Taller than the house', p: ['To compare two things, add a second verb after the describing word. It says whether the first thing reaches the second one or passes it.'] },
  { id: 'pass', at: [look('pass', 'role="group" aria-label="A house and a tree that you can pull up, and a sentence"')], after: ['{tó} is “to reach”. In {Igi náà ga tó ilé}, the tree is tall enough to reach the house, so they are equally tall. {kò}, “not”, goes before the first verb: in {Igi náà kò ga tó ilé}, the tree is not that tall.', '{ju} is “to pass”. In {Igi náà ga ju ilé lọ}, the tree is tall, passes the house, and goes on: that is how Yorùbá says “taller than”. The house stands between {ju} and {lọ}, “to go”.', 'You have met this verb already. In “the cap is too big” it was {jù}, because the cap had passed the size that fits. It has a low tone there, but before a noun such as {ilé} the tone becomes a middle one.', 'The same pattern works with other describing words. Use {tóbi} for “bigger than” and {kéré} for “smaller than”.'] },
  { id: 'same', h: 'As sweet as honey', before: ['English says “as busy as a bee”. Yorùbá has favourite comparisons too, made with {bí}, “like”.'], at: [cards('same')] },
  { part: 5, h: 'Strong, beautiful and rich', p: ['The picture of verbs near the top of the page left out some very common words, such as “strong” and “rich”. For these, Yorùbá starts with a noun, such as “strength” or “money”, and makes a verb out of it.', 'English also turns nouns into describing words. It adds an ending: “beauty” becomes “beautiful”, and “danger” becomes “dangerous”. Yorùbá puts {ní}, “to have”, in front. If you have strength, you are strong. The two words grow together into one new verb, and you can use it just like {kéré}, without a word for “is”.'] },
  { id: 'having', at: [grows(HISTORY, 'lagbara', 'lowo', 'lewa', 'lewu')], after: ['These verbs say that somebody is strong or beautiful. For “a strong person” you need another form, just as you did for “a small dog”. It is {alágbára}, and you can still see {agbára}, “strength”, inside it. <a href="../joining/#part-5">It begins like the words for an owner and a seller.</a> “A beautiful person” is {arẹwà}.'] },
  { id: 'inside', h: 'Soft, hard and tall inside other words', before: ['Describing words are also hidden inside longer words. In each of these, two vowels meet where the words join, and <a href="../joining/#idea">one of the two drops out</a>.'], at: [grows(HISTORY, 'irori', 'ilera', 'gbera')] },
  { part: 6, h: 'What people say' },
  { id: 'sayings', at: [cards('sayings')], after: ['<a href="../thank-you-2/#bigger">There are more ways to thank somebody for a big present.</a>', 'If a trader asks for too much money, you can say {ó pọ̀jù}, without {ti}.'] },
  { id: 'character', h: 'Character is beauty', before: ['What makes a person beautiful? A Yorùbá proverb answers in two words: {Ìwà lẹwà}, “Character is beauty”. {ìwà} is “character”, and {lẹwà} is “is beauty”. It is made of {ni}, “is”, and {ẹwà}, “beauty”.'], at: [grows(HISTORY, 'iwa')], after: ['Compare {lẹ́wà}, “is beautiful”, from part 5. It begins with a high tone, which it got from {ní}, “to have”. That one tone is the difference between having beauty and being beauty.'] },
  { part: 7, h: 'Look and choose', p: ['Look at the picture and choose the missing word. The English appears when you have found it. Some questions ask you to choose between the two forms, such as {kéré} and {kékeré}.'] },
  { id: 'gate', at: [look('gate', 'role="group" aria-label="A picture, and a sentence with one word missing"'), `<div class="answer"><div class="picks" id="gate-picks"><button type="button" lang="yo"></button><button type="button" lang="yo"></button></div><p class="says" id="gate-says" aria-live="polite"></p><button type="button" class="next" id="gate-next" hidden>Next</button></div>`], q: 'The 100 most common English words are from the Corpus of Contemporary American English. Where the sentences come from: some are our own recordings. The proverbs are from Oyekan Owomoyela’s collection. The comparisons, and the parts of “pillow”, “health” and “proud”, are from Wiktionary. The rest are from Rowlands’ Teach Yourself Yoruba and Yorùbá Yé Mi, or were made by us on patterns in those books and in Stevick and Aremu’s Yoruba Basic Course.' }
];
const TOC = [['What is it like?', 'Dirty, clean, small, hot and ripe.', 'Like'], ['A small dog', 'How a word changes when it goes next to a noun.', 'Which'], ['So is there a word for “is”?', 'Yes: one for what something is, and one for where it is.', 'Is'], ['Taller than the house', 'How to compare things.', 'Compare'], ['Strong, beautiful and rich', 'Turning a noun into a describing word.', 'Having'], ['What people say', 'A present, a dancer, and a proverb about beauty.', 'Sayings'], ['Look and choose', 'Try it yourself.', 'Look']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'describing/', title = 'Describing things in Yorùbá';
const desc = 'In Yorùbá, “is small” is one word: kéré. Describing words are verbs, so they need no word for “is”. Pull a cap from too small to too big and watch the sentence change.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['kéré', 'tóbi', 'kékeré', 'ńlá', 'ga', 'jù'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Describing things', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: kéré, tóbi, ńlá</title>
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
<p>Does this cap fit? Pull it bigger, and watch the sentence under the picture change.</p>
</section>
<div class="look first-wall" data-scene="size" role="group" aria-label="A boy with a cap that you can pull bigger, and a sentence"></div>
<section class="answer">
<p class="nojs">${SIZE.map(said).join(' ')}</p>
<p>${prose('Look at the cap that fits: {Fìlà náà wọ̀ mí}. “The” comes after “cap” in Yorùbá, but otherwise this is just like English: “The cap fits me.”')}</p>
<p>${prose('You could also say “The cap is the right size for me”, but you don’t have to, because English has the verb “fit”. It has a few more verbs like that. “It stinks” is another way to say “It is smelly”, and “It matters” is another way to say “It is important”.')}</p>
<p>${prose('What English does now and then, Yorùbá does all the time. It has verbs for being small, big, clean, hot, ripe and much more. {kéré} is “to be small”, so {Fìlà náà kéré} is a bit like saying “The cap smalls”. {tóbi} is “to be big”.')}</p>
<p>There are a great many of these verbs. The English words in this picture are all among the 100 describing words that people use most. In Yorùbá, each of them is a verb.</p>
</section>
<div class="look" id="verbs" data-scene="verbs" role="img" aria-label="${VERBS.flat().map((w) => `${w.yo}, is ${w.en}`).join('; ')}"></div>
<section class="answer">
<p class="nojs">${prose(VERBS.flat().map((w) => `{${w.yo}}, is ${w.en}`).join('; '))}.</p>
<p>${prose('To say “too”, add {jù} at the end: {kéré jù} is “too small”, and {tóbi jù} is “too big”.')}</p>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>The first three parts have what you will use most often.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../joining/">How Yorùbá words grow together</a> <a href="../first/">The important word first in Yorùbá</a> <a href="../in-colour/">Colours in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../doing/">Actions in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, verbs: VERBS, size: SIZE, pass: PASS, which: WHICH, gate: GATE, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map((m, i) => [`${key}-${i}`, [open(m)]]))) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/describing/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

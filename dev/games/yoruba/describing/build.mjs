// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/describing-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/describing/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/describing/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, cut, k, s, sent, slr, line, row, prose, moments, grown, grows, block, known, said } = kit('describing-forms.md');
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
    { t: 'The room', pic: 'clean', act: 'Sweep the room', undo: hear, row: sent('0625c53f', 'My room is very clean.', ['room', 'my', 'is clean', 'very']), p: ['{mọ́} is “to be clean”. She has swept the whole room, so she adds {gan-an}, “very”.'] },
    { t: 'The rabbit', pic: 'tiny', act: 'Lift the leaf', undo: hear, row: sent('cbb0c800', 'The baby rabbit is very small.', ['child', 'rabbit', 'the', 'is small', 'very']), p: ['{gan-an} stands at the end again, this time after {kéré}. The thing that is small can be more than one word: {ọmọ ehoro} is “the child of a rabbit”, a baby rabbit.'] },
    { t: 'The water', pic: 'hot', act: 'Put the pot on the fire', undo: hear, row: sent('fd59f124', 'The water is already hot.', ['water', 'the', 'already', 'is hot']), p: ['{gbóná} is “to be hot”. The water was cold before, so {ti} says that it is already hot. Without {ti}, the sentence would not tell you about the change.'] },
    { t: 'The plantain', pic: 'ripe', act: 'Pull the sun across the sky', undo: hear, row: sent('1da626ce', 'This plantain is ripe.', ['plantain', '', 'this', 'has', 'ripened']), p: ['The plantain has changed too. It was green before, but now it has ripened, so {ti} stands before {pọ́n}, “to be ripe”. <a href="../in-colour/#part-2">{pọ́n} is also “to turn red”.</a>'] }
  ],
  lost: [
    { t: 'You miss something', pic: 'where', act: 'Lift the blanket', undo: hear, row: slr('01208_00476721027', ['shoes', 'my', 'where is', 'where', 'is it you', 'put', 'them', 'to']), p: ['{dà} asks for a thing that should be here. It comes after the name of the thing. The second question asks the other person: {níbo} is “where”, and {wọn} are the shoes.'] },
    { t: 'You have found something', pic: 'whose', act: 'Pick the cap up', undo: again, row: line('Fìlà ta ni èyí', 'Whose cap is this?', CAP, 'who', 'is it', 'this'), p: ['{ta} is “who”, and it comes after the name of the thing. Put another thing in the place of {fìlà}, and you can ask about that: {Ìwé ta ni èyí?} “Whose book is this?”'] }
  ],
  child: [{ t: '', pic: 'child', act: 'Move the man aside', undo: hear, row: slr('00295_00099754894', ['help', 'they', '-ing', 'look for', 'girl', 'small', 'one', 'oh']), p: ['“They” are the people who have lost the girl. {ń wá} is “are looking for”, and {ọmọbìrin} is “girl”.'] }],
  edge: [
    { t: 'What is it?', pic: 'basket', act: 'Lift the lid', undo: again, row: line('Ajá ni', 'It is a dog.', DOG, 'it is'), p: ['In English “is” comes before “a dog”. In Yorùbá {ajá} comes first, and {ni} follows it. <a href="../first/#part-1">With the same {ni} you can say who it was that broke the pot.</a>'] },
    { t: 'Where is it?', pic: 'under', act: 'Bring the dog to the table', undo: again, row: line('Ajá náà wà lábẹ́ tábìlì', 'The dog is under the table.', DOG, NAA, 'is', 'under', 'table'), p: ['This is about a place, so you need {wà}. It stands where “is” stands in English: after the dog and before the place. <a href="../at-home/#part-2">With {wà} you can say where in a house a book is.</a>'] }
  ],
  same: [
    { t: 'The palm tree', pic: 'palm', act: 'Pull him up', undo: again, row: line('Ó ga bí ọ̀pẹ', 'He is as tall as a palm tree.', 'he', 'is tall', 'like', 'palm tree'), p: ['{ga} is the verb from the tree and the house.'] },
    { t: 'The honey', pic: 'honey', act: 'Give him a spoon of it', undo: again, row: line('Ó dùn bí oyin', 'It is as sweet as honey.', 'it', 'is sweet', 'like', 'honey'), p: ['{dùn} is “to be sweet”. You can also say it of a voice or <a href="../feelings/">a happy feeling</a>.'] },
    { t: 'The bitter leaf', pic: 'bitter', act: 'Give him a leaf', undo: again, row: line('Ó korò bí ewúro', 'It is as bitter as bitter leaf.', 'it', 'is bitter', 'like', 'bitter leaf'), p: ['People eat this leaf although it is bitter. A proverb says why: {Adùn ní ń gbẹ̀hìn ewúro}, its aftertaste is sweet.'] }
  ],
  sayings: [
    { t: 'The present', pic: 'gift', act: 'Give her the yams', undo: again, row: line('Ó ti pọ̀jù', 'It is too much!', 'it', 'already', 'is too much'), p: ['{pọ̀jù} is {pọ̀}, “to be a lot”, with the {jù} from “too big”. When you are given a present, it is polite to say that it is too much.'] },
    { t: 'The dancer', pic: 'dance', act: 'Bring him to the drum', undo: again, row: line('Kúkúrú yẹ ijó', 'Short is good for dancing.', 'short', 'suits', 'dance'), p: ['{yẹ} is “to suit”, so the proverb says that being short suits a dancer.'] }
  ]
};
// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const NI = s('ní', 'to have'), NI_IS = s('ni', 'it is'), I = s('ì', ''), LE = s('le', 'is hard'), KURU = s('kúrú', 'is short'), HEAD = k('ori_head', 'head', 'orí'), BODY = k('ara_body', 'body', 'ara'), BEAUTY = k('ewa_beauty', 'beauty', 'ẹwà');
const HISTORY = {
  giga: grown(s('gíga', 'tall, next to a noun'), [GA, GA], [0, 1, 2, 3], 'The first {ga} keeps its “g”, but its vowel turns into a high {í}.'),
  lile: grown(s('líle', 'hard, next to a noun'), [LE, LE], [0, 1, 2, 3], '{le} does the same: the “l” stays, and the first vowel turns into a high {í}.'),
  kukuru: grown(s('kúkúrú', 'short, next to a noun'), [KURU, KURU], [0, 1, 4, 5, 6, 7], 'A longer verb can keep its whole first syllable, so here no {í} is needed. The {kú} of the first {kúrú} stays, and the rest of it drops out.'),
  kekere: grown({ ...KEKERE, en: 'small, next to a noun' }, [KERE, KERE], [0, 1, 4, 5, 6, 7], '{kéré} keeps its first syllable too. One tone also changes: the middle syllable of {kékeré} comes down from high to middle.'),
  lagbara: grown(s('lágbára', 'is strong'), [NI, s('agbára', 'strength')], [0, 2, 3, 4, 5, 6, 7], '{agbára} is “strength”, so this is “to have strength”. The {í} of {ní} drops out. Its high tone stays behind and moves to the next vowel. The “n” turns into “l”.', { 1: 1 }),
  lowo: grown(s('lówó', 'is rich'), [NI, s('owó', 'money')], [0, 2, 3, 4], '{owó} is “money”, so somebody who has money is rich. The same three things happen: the {í} drops out, its high tone moves to the next vowel, and “n” turns into “l”.', { 1: 1 }),
  lewa: grown(s('lẹ́wà', 'is beautiful'), [NI, BEAUTY], [0, 2, 3, 4], '{ẹwà} is “beauty”. This is a second way to say “is beautiful”, because the picture of verbs had {rẹwà}, which also has {ẹwà} inside it.', { 1: 1 }),
  lewu: grown(s('léwu', 'is dangerous'), [NI, s('ewu', 'danger')], [0, 2, 3, 4], 'Now you can often work out a new word yourself. If {ewu} is “danger”, then having danger is being dangerous: {léwu}.', { 1: 1 }),
  ilera: grown(s('ìlera', 'health'), [I, s('le', 'to be firm'), BODY], [0, 1, 2, 4, 5], '{le} is the verb that you saw in {líle}, “hard”, and {ara} is “body”. So health is having a firm body. The first vowel of {ara} drops out.'),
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
// ---- find the thing or the person that is described: [what stands there], [[the sentence, which one it is, what is said when it is found]]
const FIND = { bag: [['kekere', 'pupa'], ['nla', 'dudu'], ['kekere', 'dudu'], ['nla', 'pupa'], ['kekere', 'funfun'], ['nla', 'funfun']], child: [['pupa'], ['funfun', 'pupa'], ['dudu'], ['pupa', 'funfun'], ['funfun'], ['blue']] };
const PUPA = s('pupa', 'red'), bagged = (size, colour) => line(`Mo ń wá àpò ${size.yo} ${colour.yo} kan`, `I am looking for a ${size.name} ${colour.name ?? colour.en} bag.`, 'I', '-ing', 'look for', 'bag', size, { ...colour, en: colour.name ?? colour.en }, 'one'), wears = (yo, en, ...w) => line(yo, en, 'he or she', 'wears', 'clothes', ...w);
const SEEK = [
  { kind: 'bag', want: 2, row: bagged({ ...WHICH.kekere }, WHICH.dudu) }, { kind: 'bag', want: 3, row: bagged(WHICH.nla, { ...PUPA, name: 'red' }) }, { kind: 'bag', want: 5, row: bagged(WHICH.nla, WHICH.funfun) },
  { kind: 'child', want: 2, row: wears('Ó wọ aṣọ dúdú', 'The child is wearing black clothes.', 'black') }, { kind: 'child', want: 3, row: wears('Ó wọ aṣọ pupa àti fìlà funfun', 'The child is wearing red clothes and a white cap.', 'red', 'and', 'cap', 'white') }, { kind: 'child', want: 1, row: wears('Ó wọ aṣọ funfun àti fìlà pupa', 'The child is wearing white clothes and a red cap.', 'white', 'and', 'cap', 'red') }
];
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const cards = (key) => `<div class="cards">${M[key].map((m, i) => moments(`${key}-${i}`, [m])).join('\n')}</div>`;
const PAIRS = [['small', '{kéré}', `[[kékeré|${KEKERE.say}]]`], ['big', '{tóbi}', `[[ńlá|${NLA.say}]]`], ['tall', `[[ga|${GA.say}]]`, '{gíga}'], ['short', '{kúrú}', '{kúkúrú}'], ['hard', '{le}', '{líle}'], ['hot', '{gbóná}', '{gbígbóná}'], ['bad', '{burú}', '{búburú}'], ['cold', `[[tutù|${COLD.say}]]`, '{tútù}']];
const names = `<div class="names pairs" id="names">
<table><thead><tr><th></th><th>is …</th><th>next to a noun</th></tr></thead><tbody>
${PAIRS.map(([en, v, n]) => `<tr><td>${en}</td><td>${prose(v)}</td><td>${prose(n)}</td></tr>`).join('\n')}
</tbody></table>
</div>`;
const LOST_Q = 'Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.';
const PAGE = [
  { part: 1, h: 'What is it like?', p: ['Here are five more sentences like the one about the cap. Each begins with the thing, and then comes a verb that says what it is like.', 'Two small words make these sentences more exact. {gan-an}, “very”, comes after the verb. {ti}, “already”, comes before it, because it says that something has changed. <a href="../when/#done">You can use it to tell somebody that the waiting is over.</a>'] },
  { id: 'like', at: [cards('like')] },
  { part: 2, h: 'A small dog', p: ['The verbs from part 1 make whole sentences. But you also want to say “a small dog” in the middle of a sentence, and for that the verb does not work. English hides the difference, because it uses the word “small” for both jobs.'] },
  { id: 'jobs', at: [`<div class="names pairs"><table><tbody>${[['The dog is small.', '{Ajá náà kéré.}'], ['a small dog', '{ajá kékeré}']].map(([en, yo]) => `<tr><td>${en}</td><td>${prose(yo)}</td></tr>`).join('')}</tbody></table></div>`], after: ['“The dog is small” is a whole sentence. It tells you something about the dog. {kéré} does this job, because {kéré} means “is small”.', '“A small dog” is not a sentence yet. It only says which kind of dog you mean, and you are still waiting to hear what the dog did. There is no “is” in it, so {kéré} does not fit. Yorùbá uses another form of the word, {kékeré}, and puts it straight after the noun.'] },
  { id: 'which', before: ['With these forms you can say which of several dogs you mean. Choose a word, and only the dogs that it describes will stay.'], at: [look('which', 'role="group" aria-label="Six dogs, and the words for them"'), `<div class="answer"><div class="picks four" id="which-picks">${['kekere', 'nla', 'dudu', 'funfun'].map((a) => `<button type="button" data-a="${a}" aria-pressed="false"><span lang="yo">${WHICH[a].yo}</span> <small>${WHICH[a].name}</small></button>`).join('')}</div></div>`], after: ['You can say more than one thing about the dogs. Then the noun still comes first, followed by size and colour, then a number, then “this” or “the”. For example, {àwọn ọmọ kékeré méjì yìí} means “these two little children”: {ọmọ} is “child”, {kékeré} “small”, {méjì} “two” and {yìí} “this”.', 'The word at the beginning, {àwọn}, shows that there is more than one child. Yorùbá needs it because the noun itself never changes: {ajá} is the word for one dog and for six.', '<a href="../counting/#part-6">Only round numbers, such as twenty, stand before the noun.</a>'] },
  { id: 'forms', h: 'Why kéré became kékeré', before: ['{kéré} and {kékeré} are not two words that you have to learn separately. Many describing words have a short form for “is small” and a longer one for “a small dog”, and you can often make the longer one yourself. Start with the verb said twice, and watch what happens to the first one.'], at: [grows(HISTORY, 'giga', 'lile', 'kukuru', 'kekere')], after: ['<a href="../cooking/#part-7">“Boiled” and “fried” on a menu are made by doubling too.</a> Here are the pairs that you will need most often:'], more: [names, `<div class="answer">${['Two pairs in the table are not made by doubling. “Big” uses a different word next to a noun, {ńlá}. “Cold” changes only its first tone, from middle to high.', 'The colours {dúdú}, “black”, {funfun}, “white”, and {pupa}, “red”, have just one form, which does both jobs. <a href="../in-colour/">You can learn more about them in the lesson about colours.</a>', 'People often type all these words without their marks: kere, kekere, tobi, nla.'].map((x) => `<p>${prose(x)}</p>`).join('\n')}</div>`] },
  { part: 3, addr: 'lost', h: 'Something is lost', p: ['You want to leave the house, and your shoes are not where you left them. Or you are on a bus, and somebody has left a cap on the seat. Each needs its own question.'] },
  { id: 'missing', at: [cards('lost')], after: ['So {dà} is for a thing that you miss, and {ta ni èyí} is for a thing that you have found. You can use {dà} with a longer name too: [[Ìgbákọ tí mo fẹ́ lò dà?|slr:07505_01439149460]] “Where is the serving spoon that I want to use?” If you see that somebody has your shoes on, ask: [[Ta ló wọ bàtà mi?|slr:01208_00379915223]] “Who is wearing my shoes?”', 'If you have looked everywhere, say that the thing is lost, {ti sọnù}: [[Ẹ̀rọ ìbánisọ̀rọ̀ mi ti sọnù.|slr:00295_01863644465]] “My phone is lost.” While you are still looking, you can say {N kò rí àpò owó mi.} “I cannot find my purse.”'], q: LOST_Q },
  { id: 'what', h: 'Say what it looks like', before: ['People can only help you if they know what to look for. So name the thing, and then say its size and its colour, as you did with the dogs: {Mo ń wá àpò kékeré dúdú kan.} “I am looking for a small black bag.” {mo ń wá} is “I am looking for”, and {kan}, “one”, does the work of “a”.', 'You can put the colour into the question as well: {Bàtà dúdú mi dà?} “Where are my black shoes?”'] },
  { id: 'child', h: 'A child is lost in the crowd', before: ['At a market or a big party, a small child lets go of a hand and is gone. People call out {Gbàjarè}, a cry for help, so that everybody looks:'], at: [moments('child-0', M.child)], after: ['If you know her name, you can say it with the same {ti sọnù} as for the phone: [[Oyíndà ti sọnù lọ́nà.|slr:01208_01239175573]] “Oyíndà has got lost on the way.”', 'Then say what she is wearing: {Ó wọ aṣọ pupa.} “She is wearing red clothes.” {wọ} is “to wear”, and {ó} is “he” or “she”. In a longer sentence the clothes can come first: [[Ṣòkòtò funfun la wọ̀ lọ sí ilé ìjọsìn náà.|slr:08421_01858024247]] “We wore white trousers to the church.”', 'Ask people to tell you when they see her: [[Tí o bá rí i, pè mí.|ex:cedf6861]] “If you see her, call me.” You are waiting for this answer: [[mo ti rí i|ex:06a91ce9]] “I have found her.” {rí} is “to see”, and here also “to find”.'], q: LOST_Q },
  { id: 'find', h: 'Practice: find it', before: ['Read what somebody is looking for, and touch it. First it is a bag, and then a child.'], at: [look('find', 'role="group" aria-label="Six bags or six children, and a sentence about one of them"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'] },
  { part: 4, addr: 'part-3', h: 'So is there a word for “is”?', p: ['A cap can “small”, and a cloth can “dirty”, so it may look as if Yorùbá never needs a word for “is”. But what about “It is a dog”? A dog is a thing, not something that a thing does, so there is no verb to do the work. Yorùbá needs a word here, just as English does: {ni}.', '“The dog is under the table” has no such verb either, because “under the table” is a place. But for places Yorùbá has another word, {wà}. So English uses “is” both for what something is and for where it is, while Yorùbá keeps the two apart.'] },
  { id: 'edge', at: [cards('edge')], after: ['You do not need {wà} if another verb already tells people where the dog is. English can say “The dog lies under the table” without “is”. Yorùbá does the same with {dùbúlẹ̀}, “to lie down”: [[Ajá náà dùbúlẹ̀ lábẹ́ tábìlì.|ex:100e892b]]', 'You will also meet a third word, {jẹ́}. It links two things, as “is” does in “A leopard is a strong animal”, and it stands between them just like “is”: [[Ẹkùn jẹ́ ẹranko tó lágbára.|ex:f36094d5]]'] },
  { part: 5, addr: 'part-4', h: 'Taller than the house', p: ['So far you have described one thing by itself. You can also compare it with another. In Yorùbá you do this with a second verb after the describing word, which says whether the first thing reaches the other one or passes it. Pull the tree up, and watch the second verb change.'] },
  { id: 'pass', at: [look('pass', 'role="group" aria-label="A house and a tree that you can pull up, and a sentence"')], after: ['{tó} is “to reach”. In {Igi náà ga tó ilé}, the tree is tall enough to reach the house, so they are equally tall. If it does not reach the house, {kò}, “not”, goes before the first verb: {Igi náà kò ga tó ilé}, “the tree is not as tall as the house”.', '{ju} is “to pass”. In {Igi náà ga ju ilé lọ}, the tree is tall, passes the house, and goes on. That is how Yorùbá says “taller than”. The house stands between {ju} and {lọ}, “to go”.', 'You have met this verb already. In “the cap is too big” it was {jù}, because the cap had passed the size that fits. It has a low tone there, but before a noun such as {ilé} the tone becomes a middle one.', 'You can put other describing words in the place of {ga}: {tóbi} for “bigger than”, or {kéré} for “smaller than”.'] },
  { id: 'same', h: 'As sweet as honey', before: ['Sometimes you do not want to measure, but to say that somebody is very tall. Then you compare them with something that everybody knows. English says “as busy as a bee”. Yorùbá has such comparisons too, and makes them with {bí}, “like”.'], at: [cards('same')] },
  { part: 6, addr: 'part-5', h: 'Strong, beautiful and rich', p: ['The picture of verbs near the top of the page left out some very common words, such as “strong” and “rich”. That is because Yorùbá makes these verbs from nouns, such as “strength” or “money”.', 'English also turns nouns into describing words, but it adds an ending: “beauty” becomes “beautiful”, and “danger” becomes “dangerous”. Yorùbá puts {ní}, “to have”, in front. If you have strength, you are strong. The two words grow together into one new verb, and you can use it just like {kéré}, without a word for “is”.'] },
  { id: 'having', at: [grows(HISTORY, 'lagbara', 'lowo', 'lewa', 'lewu')], after: ['These verbs say that somebody is strong or beautiful. For “a strong person” you need another form, just as you did for “a small dog”. It is {alágbára}, and you can still see {agbára}, “strength”, inside it. <a href="../joining/#part-5">It begins like the words for an owner and a seller.</a> “A beautiful person” is {arẹwà}.'] },
  { id: 'inside', h: 'Soft and firm inside other words', before: ['Describing words can also stand inside a longer word. “Health” has {le}, “to be firm”, in it:'], at: [grows(HISTORY, 'ilera')], after: ['“Pillow”, {ìrọ̀rí}, is made in the same way from {rọ̀}, “to be soft”, and {orí}, “head”. <a href="../joining/#idea">You can learn why one of the two vowels drops out.</a>'] },
  { part: 7, addr: 'part-6', h: 'What people say', p: ['You now have the describing words, and here you can hear what people do with them: one sentence for a present, and one for a dancer who is not tall.'] },
  { id: 'sayings', at: [cards('sayings')], after: ['The first sentence changes its meaning if you leave out {ti}. {Ó ti pọ̀jù} thanks somebody, but {ó pọ̀jù} tells a trader that the price is too high.', 'In the proverb, {kúkúrú} has no noun beside it, although it is the form that stands next to a noun. By itself it means “being short”.', '<a href="../thank-you-2/#bigger">In the lesson about thanking you can learn more ways to thank somebody for a big present.</a>'] },
  { id: 'character', h: 'Character is beauty', before: ['You can describe how a person looks with {lẹ́wà}. But a proverb says what really makes a person beautiful, and it needs only two words: {Ìwà lẹwà}, “Character is beauty”. {ìwà} is “character”. {lẹwà} looks almost like {lẹ́wà}, but it is made of {ni}, “is”, and {ẹwà}, “beauty”.'], at: [grows(HISTORY, 'iwa')], after: ['So listen to the first tone. {lẹ́wà}, “is beautiful”, begins with a high tone, which it got from {ní}, “to have”. {lẹwà} does not. That one tone is the difference between having beauty and being beauty.'] },
  { part: 8, addr: 'part-7', h: 'Look and choose', p: ['Here you can test whether you know the verbs and their other forms. Look at the picture and choose the missing word. Sometimes you have to decide between two forms, such as {kéré} and {kékeré}, so ask yourself whether the sentence needs an “is”. The English appears when you have found the word.'] },
  { id: 'gate', at: [look('gate', 'role="group" aria-label="A picture, and a sentence with one word missing"'), `<div class="answer"><div class="picks" id="gate-picks"><button type="button" lang="yo"></button><button type="button" lang="yo"></button></div><p class="says" id="gate-says" aria-live="polite"></p><button type="button" class="next" id="gate-next" hidden>Next</button></div>`], q: 'The 100 most common English words are from the Corpus of Contemporary American English. Where the sentences come from: some are our own recordings. The proverbs are from Oyekan Owomoyela’s collection. The comparisons, and the parts of “pillow”, “health” and “proud”, are from Wiktionary. The rest are from Rowlands’ Teach Yourself Yoruba and Yorùbá Yé Mi, or were made by us on patterns in those books and in Stevick and Aremu’s Yoruba Basic Course.' }
];
const ADDR = PAGE.filter((d) => d.part).map((d) => d.addr ?? 'part-' + d.part), made = (d) => (d.addr ? block(d).replace(`id="part-${d.part}"`, `id="${d.addr}"`) : block(d)); // the parts that were there before 2 January 2027 keep their addresses, because other lessons link to them
const TOC = [['What is it like?', 'Dirty, clean, small, hot and ripe.', 'Like'], ['A small dog', 'How a word changes when it goes next to a noun.', 'Which'], ['Something is lost', 'Where are my shoes? Whose is this? A child lost in a crowd.', 'Lost'], ['So is there a word for “is”?', 'Yes: one for what something is, and one for where it is.', 'Is'], ['Taller than the house', 'How to compare things.', 'Compare'], ['Strong, beautiful and rich', 'Turning a noun into a describing word.', 'Having'], ['What people say', 'A present, a dancer, and a proverb about beauty.', 'Sayings'], ['Look and choose', 'Try it yourself.', 'Look']];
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
<link rel="stylesheet" href="../looks/wide.css">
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
<p>So to describe things in Yorùbá you learn verbs, and there are a great many of them. The English words in this picture are all among the 100 describing words that people use most. In Yorùbá, each of them is a verb.</p>
</section>
<div class="look" id="verbs" data-scene="verbs" role="img" aria-label="${VERBS.flat().map((w) => `${w.yo}, is ${w.en}`).join('; ')}"></div>
<section class="answer">
<p class="nojs">${prose(VERBS.flat().map((w) => `{${w.yo}}, is ${w.en}`).join('; '))}.</p>
<p>${prose('The first and the last cap did not fit, and for that you also need “too”. Add {jù} at the end: {kéré jù} is “too small”, and {tóbi jù} is “too big”.')}</p>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>Begin with the first three parts, because they have what you will use most often.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#${ADDR[i]}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(made).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? ADDR[i - 1] : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../joining/">How Yorùbá words grow together</a> <a href="../first/">The important word first in Yorùbá</a> <a href="../in-colour/">Colours in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../doing/">Actions in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, verbs: VERBS, size: SIZE, pass: PASS, which: WHICH, gate: GATE, find: FIND, seek: SEEK, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map((m, i) => [`${key}-${i}`, [open(m)]]))) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/describing/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

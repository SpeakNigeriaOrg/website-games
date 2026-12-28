// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/family-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/family-words/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/family-words/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, made, J, yo, prose, tells, moments, cloths, plain, block, known, X } = kit('family-forms.md');
const older = k('egbon_older_sibling', 'older sibling', 'ẹ̀gbọ́n'), younger = k('aburo_younger_sibling', 'younger sibling', 'àbúrò'), father = s('bàbá', 'father'), mother = k('iya_mother', 'mother', 'ìyá'), man = k('okunrin_man', 'man', 'ọkùnrin'), woman = s('obìnrin', 'woman'), my = k('mi_my', 'my', 'mi'), child = s('ọmọ', 'child');
const bi = s('bí', 'to give birth'); k('e_you', 'you');

// ---- the two families. Each of the eight is three choices: older or younger, whose side, a woman or a man
const REC = { fyw: 'aburo_baba_obinrin_younger_paternal_aunt', myw: 'aburo_iya_obinrin_younger_maternal_aunt', fym: 'aburo_baba_okunrin_younger_paternal_uncle', fem: 'egbon_baba_okunrin_older_paternal_uncle', mem: 'egbon_iya_okunrin_older_maternal_uncle' };
const HEARD = { few: ['a30541f7', 'My father’s older sister lives in Lagos.'], fyw: ['567b87e3', 'I went to greet my father’s younger sister yesterday.'], fem: ['b8075795', 'My father and his older brother went to the family meeting together.'], myw: ['d7a79b11', 'My mother’s younger sister came to our house on Sunday.'], mew: ['2cb65ce6', 'My mother’s older sister gave me a present.'], mym: ['7f5304b0', 'My mother’s younger brother loves football.'], mem: ['81d1845f', 'My mother’s older brother is a doctor.'] };
const TEXT = { '567b87e3': 'Mo lọ kí àbúrò bàbá obìnrin mi lánàá.', a30541f7: 'Ẹ̀gbọ́n bàbá obìnrin mi ń gbé ní Èkó.', b8075795: 'Bàbá mi àti ẹ̀gbọ́n wọn ọkùnrin jọ lọ sí ìpàdé ìdílé.', d7a79b11: 'Àbúrò ìyá obìnrin mi wá sí ilé wa ní ọjọ́ Àìkú.', '2cb65ce6': 'Ẹ̀gbọ́n ìyá obìnrin mi fún mi ní ẹ̀bùn.', '7f5304b0': 'Àbúrò ìyá mi ọkùnrin fẹ́ràn eré bọ́ọ̀lù.', '81d1845f': 'Ẹ̀gbọ́n ìyá mi ọkùnrin jẹ́ dókítà.' };
const KIN = {}, TELL = {}; for (const [a, age] of [['e', older], ['y', younger]]) for (const [f, side] of [['f', father], ['m', mother]]) for (const [w, sex] of [['w', woman], ['m', man]]) { const id = f + a + w, is = `my ${f === 'f' ? 'father' : 'mother'}’s ${a === 'e' ? 'older' : 'younger'} ${w === 'w' ? 'sister' : 'brother'}`, r = row('', age, side, sex); if (REC[id]) r.say = k(REC[id], is).say; KIN[id] = { is: is.replace('’', "'"), row: r }; const [x, en] = HEARD[id] ?? []; TELL[id] = [!x ? 'Read it from the back: a man, your father’s side, and younger than your father.' : `Somebody says it: [[${TEXT[x]}|ex:${x}]] “${en}”`]; }
Object.assign(KIN, { father: { is: 'my father', row: row('', father, my) }, mother: { is: 'my mother', row: row('', mother, my) }, eb: { is: 'my older brother', row: row('', older, my) }, eg: { is: 'my older sister', row: row('', older, my) }, yb: { is: 'my younger brother', row: row('', younger, my) }, me: { is: 'me', row: row('', k('mo_i', 'I')) } });
Object.assign(TELL, { father: ['He is {bàbá}. Everybody in the row with him is named after him.'], mother: ['She is {ìyá}, or [[màmá|kit:mama_mother]]. Everybody in the row with her is named after her.'], eb: ['He was born before you, so he is your {ẹ̀gbọ́n}.'], eg: ['She was born before you too, so she is also your {ẹ̀gbọ́n}. It is the same word for a sister and a brother.'], yb: ['He was born after you, and so he is your {àbúrò}.'], me: ['That is you. All the names in this picture begin where you stand.'] });
const EIGHT = Object.keys(REC).concat('few', 'mew', 'mym'), FIND = ['yb', 'mem', 'fyw', 'eg', 'mym', 'few', 'myw', 'fem', 'mew', 'fym'];

// ---- the row of five, with the light and with the bride
const SIB = { tags: { before: older.yo, after: younger.yo }, rows: { before: row('my older brother or sister', older, my), after: row('my younger brother or sister', younger, my), me: row('', k('mo_i', 'I')) } };
const wife = s('ìyàwó', 'wife'), BRIDE = { tags: { before: wife.yo, after: mother.yo }, rows: { before: row('This child was here before her.', wife), after: row('This child was born after she came.', mother) } };

const there = [s('wọ́n', 'they'), s('wà', 'are there')], M = {
  home: [{ pic: 'home', act: 'Open the door', undo: 'Touch it to do it again', row: line('Bàbáà rẹ ńkọ́', 'How is your father?', 'father', 'your', s('ńkọ́', 'what about?')), then: line('Wọ́n wà', 'He is fine.', ...there), p: ['Only one man is standing there, and still the answer is {wọ́n}, “they”. You speak of your father, your mother or anybody older than you as if they were several people. For your younger brother you would say {ó}, “he”.', 'It is the same thing as saying {ẹ} to Grandma when <a href="../greetings/#part-1">you greet her</a>.'] }],
  tade: [{ pic: 'tade', act: 'Bring the boy to him', undo: 'Touch him to do it again', row: line('Bàbáa Tádé', 'the father of Tade', 'father of', 'Tade'), p: ['The boy is called {Tádé}. You do not call people who are older than you by their name. But you may know the name of their child, and so he is {Bàbáa Tádé}, and Tádé’s mother is {Màmáa Tádé}. Many wives call their husbands by the child’s name too.'] }],
  grand: [
    { t: 'Father’s father', pic: 'fathers', act: 'Pull up his father', undo: 'Touch it to do it again', row: line('bàbá bàbá', 'father’s father, grandfather', father, father), p: ['{bàbá bàbá} is “father of father”. You can also combine the two words: {ìyá bàbá} is your father’s mother, and {bàbá ìyá} is your mother’s father.'] },
    { t: 'Mother’s mother', pic: 'mothers', act: 'Pull up her mother', undo: 'Touch it to do it again', row: line('ìyá ìyá', 'mother’s mother, grandmother', mother, mother), p: ['You will also hear {ìyá àgbà} and {bàbá àgbà}. [[àgbà|kit:agba_adult]] is a grown-up person, an elder. To their face, many people simply say mother and father.'] }
  ],
  twins: [
    { t: 'The first', pic: 'first', act: 'Send him out to look', undo: 'Touch him to do it again', row: made(line('Tọ́ ayé wò', 'Taste the world and see.', s('tọ́', 'taste'), s('ayé', 'the world'), s('wò', 'look')), 'Táíwò', 'the twin who comes out first'), p: ['The first twin goes out to see what the world is like. That is {Táíwò}, whether it is a girl or a boy.'] },
    { t: 'The second', pic: 'second', act: 'Now bring out the other one', undo: 'Touch him to do it again', row: line('Kẹ́hìndé', 'the twin who comes out second', 'the one who comes last'), p: ['{Kẹ́hìndé} waited inside until {Táíwò} called that it was all right. Now, who is the {ẹ̀gbọ́n}? It is {Kẹ́hìndé}, who was born second! It is the elder who sends the younger one ahead.'] },
    { t: 'The next child', pic: 'third', act: 'Bring her to the twins', undo: 'Touch her to do it again', row: line('Ìdòwú', 'the child born after twins', 'born after the twins'), p: ['The next child after twins has a fixed name as well: {Ìdòwú}.'] },
    { t: 'And the next', pic: 'fourth', act: 'And one more', undo: 'Touch him to do it again', row: line('Àlàbá', 'the second child after twins', 'born after that one'), p: ['And the one after {Ìdòwú} is {Àlàbá}. So if you meet somebody called {Àlàbá}, you already know something about three brothers and sisters.'] }
  ],
  other: [
    { t: 'Of the hand', pic: 'arms', act: 'Lift the baby up', undo: 'Touch it to do it again', row: made(row('child of the hand', child, k('owo_hand', 'hand', 'ọwọ́')), 'ọmọ-ọwọ́', 'baby'), p: ['A baby is a child of the hand, because it still has to be carried. Here is one: [[Ọmọ ọwọ́ náà ń sunkún.|ex:9707499d]] “The baby is crying.”'] },
    { t: 'Of the mortar', pic: 'pound', act: 'Pound with her', undo: 'Touch it to do it again', row: made(row('child of the mortar', child, s('odó', 'mortar')), 'ọmọdó', 'pestle'), p: ['The pestle that goes into the big wooden mortar is called its child.'] },
    { t: 'In the house', pic: 'wall', act: 'Chase it along the wall', undo: 'Touch it to do it again', row: made(row('child in the house', child, k('ni_at', 'in', 'ní'), k('ile_home', 'the house', 'ilé')), 'ọmọnílé', 'gecko'), p: ['The gecko lives in people’s houses. The eardrum is the child in the ear, {ọmọlétí}. <a href="../body/">You can find it on the body page.</a>'] }
  ],
  brave: [{ pic: 'brave', act: 'Bring his little brother', undo: 'Touch him to do it again', row: line('ó lábùúrò', 'He has a younger brother.', s('ó', 'he'), 'has a younger sibling'), p: ['{Dàda} is a name for children who are born with a lot of hair. The big boy wants to fight, and {Dàda} cannot. But look who is coming.'] }]
};

const u = (t, en) => s(t, en), i_ = u('ì', ''), a_ = u('à', ''), o_ = u('ò', ''), one = u('ọ̀kan', 'one');
const HISTORY = {
  obi: J(u('òbí', 'parent'), [o_, bi], [1]), ibeji: J(u('ìbejì', 'twins'), [i_, bi, u('èjì', 'two')], [1, 2.5], { loses: true, lost: true }), akobi: J(u('àkọ́bí', 'the first born'), [a_, u('kọ́', 'first'), bi], [1, 3]), igbeyin: J(u('àbígbẹ̀yìn', 'the last born'), [a_, bi, u('gbẹ̀yìn', 'last')], [1, 3]), ojoibi: J(u('ọjọ́-ìbí', 'birthday'), [k('ojo_day', 'day', 'ọjọ́'), u('ìbí', 'birth')], [3]),
  iyekan: J(u('iyèkan', 'brother or sister by one mother'), [u('iye', 'mother'), one], [2.5], { loses: true }), obakan: J(u('ọbàkan', 'brother or sister by one father'), [u('ọba', 'father'), one], [2.5], { loses: true })
};

const look = (n, attrs = '') => `<div class="look" data-scene="${n}" ${attrs}></div>`, tell = (id, o) => tells(id, Object.entries(o).map(([key, p]) => ({ key, t: '', rows: [KIN[key].row], p })));
const choice = (of, ...l) => `<div class="tabs" role="group">${l.map(([key, t], i) => `<button type="button" data-of="${of}" data-k="${key}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
const lineTells = (id, d, o) => tells(id, Object.entries(o).map(([key, p]) => ({ key, t: '', rows: [d.rows[key]], p })));
const VERSE = { dada: 'Dàda ò leè jà, ṣùgbọ́n ó lábùúrò tó gbójú.', history: 'Àbúrò kì í pa ẹ̀gbọ́n nítàn.' };
const PAGE = [
  { part: 1, h: 'Who was born first?', p: ['English wants to know whether somebody is your brother or your sister. The Yorùbá words tell you something else: who was born before whom. And that depends on who is speaking.'] },
  { id: 'five', before: ['Here are five children in the order in which they were born. The light shows who is speaking. Move it, and watch the names above the others.'], at: [look('line', 'data-of="sib"'), lineTells('sib-tells', SIB, { before: ['Everybody who was born before you is your {ẹ̀gbọ́n}. Look at the second child: she is taller than the first, and that changes nothing.'], after: ['Everybody who was born after you is your {àbúrò}. Move the light to that child, and you are the {ẹ̀gbọ́n}.'] })], after: ['So nobody is simply a “sister”. Each of these five is somebody’s older one and somebody else’s younger one, except the first and the last. If it matters whether it is a boy, you can add it: [[àbúrò lọ́kùnrin|kit:aburo_lokunrin_younger_brother]], “younger brother”.', 'To ask about somebody’s family, you ask twice. {Àbúrò mélòó ni o ní?} is “How many younger brothers and sisters do you have?”, and for the older ones you begin with {ẹ̀gbọ́n}.', '<a href="../brother-sister/">There is also a page only about brothers and sisters, where you find out who was born first.</a>'], q: 'The question is from the textbook Yorùbá Yé Mi. According to the anthropologist W. R. Bascom and the sociologist Oyeronke Oyewumi, cousins are counted in the same way.' },

  { part: 2, h: 'Aunts and uncles', p: ['There is no single word for “aunt” or “uncle”. You say how to get there: whose brother or sister, and older or younger?'] },
  { id: 'build', h: 'Put somebody together', before: ['Choose three things, and see who steps into the light.'], at: [`<div class="answer choices" id="build-choices">${choice('age', ['e', 'Older'], ['y', 'Younger'])}${choice('side', ['m', 'Mother’s side'], ['f', 'Father’s side'])}${choice('sex', ['m', 'A man'], ['w', 'A woman'])}</div>`, look('tree', 'data-mode="build"'), tell('build-tells', Object.fromEntries(['mem', ...EIGHT.filter((x) => x !== 'mem')].map((x) => [x, TELL[x]])))], after: ['Two choices each time, three times, and you can name eight people.', 'Listen for where {mi}, “my”, is standing. Sometimes the speaker says it at the very end, {àbúrò bàbá obìnrin mi}, and sometimes before the last word, {ẹ̀gbọ́n ìyá mi ọkùnrin}.'] },
  { id: 'grand', h: 'One step further up', at: [moments('grand', M.grand)] },

  { part: 3, h: 'How you speak about them', p: ['Somebody who was born before you is spoken to and spoken about in a special way.'] },
  { id: 'home', h: 'How many are at home?', at: [moments('home', M.home)], q: 'The question and the answer are from Yorùbá Yé Mi. There, “they are fine” about several younger brothers and sisters is exactly the same.' },
  { id: 'tade', h: 'What do you call him?', at: [moments('tade', M.tade)], q: 'From Yorùbá Yé Mi. In a study in Ile-Ife, printed in 2004, about half of the wives called their husband by the child’s name when they were alone with him, and three quarters did so when his parents or the children were there.' },
  { id: 'moves-in', h: 'A bride moves in', before: ['Now a woman marries into the family. For her new family she is not born on her birthday but on the day she arrives. Put her somewhere between the five children, and see what each of them calls her.'], at: [look('line', 'data-of="bride"'), lineTells('bride-tells', BRIDE, { before: ['This child was already here when she came. So the child is older in this family than she is, and calls her “our wife”, {ìyàwó}, even if the child has only just learned to talk.'], after: ['This child was born after she came. For this one she is a mother, {ìyá}.'] })], after: ['The bride has a word for them too. All those who were there before her are her [[ọkọ|kit:oko_husband]], her “husbands”, the girls as well as the boys.'], q: 'This is how W. R. Bascom described large households in Ile-Ife in the 1930s, and Oyeronke Oyewumi describes the same order in 1997. We do not know in how many families it is still so. Both of them wrote about it in English, and we have put in the Yorùbá words for wife, mother and husband.' },

  { part: 4, h: 'Words with a birth in them', p: ['{bí} is “to give birth”. Many family words are made from it.'] },
  { id: 'birth', how: 'Cloth with a seam is one word that was sewn together from older words. Touch it to lift the cloth, then touch an old word.', at: [cloths('obi', 'akobi', 'igbeyin', 'ibeji', 'ojoibi')], after: ['A parent is somebody who gives birth, and fathers are {òbí} too. Here are both of them: [[Ìfẹ́ àwọn òbí fún ọmọ wọn kò ní òpin.|ex:aab1b437]] “Parents’ love for their child has no end.”'], q: 'From Wiktionary. {ẹbí}, “family”, looks as if it belonged here too, but nobody there says so, and so we leave it out.' },
  { id: 'half', h: 'One mother or one father', at: [cloths('iyekan', 'obakan')], after: ['In a family with several wives this was an important difference. Children of one mother stick together. {iye} and {ọba} are old words for mother and father.'], q: 'The words are from Wiktionary. That children of one mother feel closer to each other is what Oyeronke Oyewumi writes.' },
  { id: 'other', h: 'Children of other things', before: ['{ọmọ} is “child”. It is also in the names of things and animals that belong to something bigger.'], at: [moments('other', M.other)] },

  { part: 5, h: 'The twins, and who comes after them', p: ['More twins are born among the Yorùbá than almost anywhere else in the world. Their names are given in advance: there is one for the twin who comes out first and one for the second.'] },
  { id: 'twins', at: [moments('twins', M.twins)], q: 'From E. C. Rowlands and Augustine Agwuele. Rowlands gives another reason why the second twin is the elder: in a procession the most important person walks at the back.' },

  { part: 6, h: 'What a little brother is good for' },
  { id: 'brave', at: [moments('brave', M.brave)], verse: [VERSE.dada, 'Dàda cannot fight, but he has a brave younger brother.'], after: ['People say it when somebody is not strong, but has a family that is.'] },
  { id: 'history', h: 'And what he should not do', verse: [VERSE.history, 'The younger one does not tell the older one what happened in the past.'], after: ['The older one was already there, and knows it better.'], q: 'Both proverbs are from Oyekan Owomoyela’s collection. He translates “younger brother” and “younger person”. The remarks behind them are ours.' },

  { part: 7, h: 'Who is it?', p: ['You hear the words, and you look for the person. Begin at yourself and follow the way.'] },
  { id: 'find', at: [look('tree', 'data-mode="find"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Another one</button></div>'], after: ['And now some of them in one evening at home: [[Ìyá rẹ́rìn-ín músẹ́ sí ọmọ rẹ̀.|ex:a5172df1]] “Mother smiled at her child.” [[Ó dìmọ́ màmá rẹ̀ nígbà tí ó dé ilé.|ex:16aa1e2b]] “He hugged his mother when he came home.” [[Mo nífẹ̀ẹ́ àwọn àbúrò mi gan-an.|ex:51c1fa00]] “I love my younger brothers and sisters very much.” <a href="../feelings/">More about love is on the page about feelings.</a>'] }
];
for (const v of Object.values(VERSE)) s(v, '');

const LIST = [['Parents and children', ['Mother', 'ìyá', '', 'kit:iya_mother'], ['Mum', 'màmá', '', 'kit:mama_mother'], ['Father', 'bàbá'], ['Parent', 'òbí'], ['Child, son, daughter', 'ọmọ'], ['Baby', 'ọmọ-ọwọ́'], ['Twins', 'ìbejì']], ['Brothers and sisters', ['Older brother or sister', 'ẹ̀gbọ́n', '', 'kit:egbon_older_sibling'], ['Younger brother or sister', 'àbúrò', '', 'kit:aburo_younger_sibling'], ['Younger brother', 'àbúrò lọ́kùnrin', '', 'kit:aburo_lokunrin_younger_brother'], ['First born', 'àkọ́bí'], ['Last born', 'àbígbẹ̀yìn']], ['The others', ['Husband', 'ọkọ', '', 'kit:oko_husband'], ['Wife', 'ìyàwó'], ['Grandfather', 'bàbá àgbà'], ['Grandmother', 'ìyá àgbà'], ['Family', 'ẹbí'], ['Family, household', 'ìdílé'], ['The whole wide family', 'mọ̀lẹ́bí']]];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Family words in Yorùbá and English</h2>
<p>Touch anybody in the picture. The yellow line shows how you get from yourself to them. In the list, touch a red word to hear it. The black ones are not recorded yet. People often type them without the marks: iya, baba, egbon, aburo.</p></div>
${tell('touch-tells', { fyw: TELL.fyw, ...TELL })}
<div class="names says">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(([en, t, , key]) => { if (!key) s(t, ''); return `<li><span class="en">${en}</span> ${key ? prose(`[[${t}|${key}]]`) : `<b lang="yo">${t.normalize('NFC')}</b>`}</li>`; }).join('\n')}\n</ul></div>`).join('\n')}
</div>
</section>`;
const TOC = [['Who was born first?', 'Five children and a light.', 'First'], ['Aunts and uncles:', 'three choices, eight people. And grandparents.', 'Aunts'], ['How you speak about them:', 'one father, and you say “they”.', 'Speak'], ['Words with a birth in them:', 'parent, twins, birthday, and a gecko.', 'Birth'], ['The twins, and who comes after them:', 'and which twin is the elder.', 'Twins'], ['What a little brother is good for:', 'two proverbs.', 'Brother'], ['Who is it?', 'Find ten people in the family.', 'Find']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'family-words/', title = 'Family in Yorùbá', w = (t) => s(t, '').yo;
const desc = `Mother in Yorùbá is ìyá, father is bàbá. An older brother or sister is ẹ̀gbọ́n, a younger one is àbúrò. Touch anybody in two families and see what you call them.`.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ìyá', 'bàbá', 'ẹ̀gbọ́n', 'àbúrò', 'ọmọ', 'òbí'], learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Family', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: mother, father, brother, sister</title>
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
<p>“Mother” is ${yo(w('ìyá'))} and “father” is ${yo(w('bàbá'))}. “Sister” is not so simple. The girl marked “me” has a sister and two brothers, and Yorùbá has two words for the three of them.</p>
<p>Touch the children beside her and see who shares a word. Then touch the grown-ups.</p>
</section>
<div class="look first-wall" data-scene="tree" data-mode="touch" role="group" aria-label="Two families. Touch somebody to hear what you call them."></div>
${'NAMES'}
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../counting/">Numbers in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../brother-sister/">Brother or sister in Yorùbá</a> <a href="../../family/">Family Photo</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), 'kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, kin: KIN, build: EIGHT, find: FIND, sib: SIB, bride: BRIDE, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/family-words/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

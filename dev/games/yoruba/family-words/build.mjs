// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/family-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/family-words/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/family-words/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, made, yo, prose, tells, moments, grown, grows, plain, block, known, X } = kit('family-forms.md');
const older = k('egbon_older_sibling', 'older sibling', 'ẹ̀gbọ́n'), younger = k('aburo_younger_sibling', 'younger sibling', 'àbúrò'), father = s('bàbá', 'father'), mother = k('iya_mother', 'mother', 'ìyá'), man = k('okunrin_man', 'man', 'ọkùnrin'), woman = s('obìnrin', 'woman'), my = k('mi_my', 'my', 'mi'), child = s('ọmọ', 'child');
const bi = s('bí', 'to give birth'); k('e_you', 'you');

// ---- the two families. Each of the eight is three choices: older or younger, whose side, a woman or a man
const REC = { fyw: 'aburo_baba_obinrin_younger_paternal_aunt', myw: 'aburo_iya_obinrin_younger_maternal_aunt', fym: 'aburo_baba_okunrin_younger_paternal_uncle', fem: 'egbon_baba_okunrin_older_paternal_uncle', mem: 'egbon_iya_okunrin_older_maternal_uncle' };
const HEARD = { few: ['a30541f7', 'My father’s older sister lives in Lagos.'], fyw: ['567b87e3', 'I went to greet my father’s younger sister yesterday.'], fem: ['b8075795', 'My father and his older brother went to the family meeting together.'], myw: ['d7a79b11', 'My mother’s younger sister came to our house on Sunday.'], mew: ['2cb65ce6', 'My mother’s older sister gave me a present.'], mym: ['7f5304b0', 'My mother’s younger brother loves football.'], mem: ['81d1845f', 'My mother’s older brother is a doctor.'] };
const TEXT = { '567b87e3': 'Mo lọ kí àbúrò bàbá obìnrin mi lánàá.', a30541f7: 'Ẹ̀gbọ́n bàbá obìnrin mi ń gbé ní Èkó.', b8075795: 'Bàbá mi àti ẹ̀gbọ́n wọn ọkùnrin jọ lọ sí ìpàdé ìdílé.', d7a79b11: 'Àbúrò ìyá obìnrin mi wá sí ilé wa ní ọjọ́ Àìkú.', '2cb65ce6': 'Ẹ̀gbọ́n ìyá obìnrin mi fún mi ní ẹ̀bùn.', '7f5304b0': 'Àbúrò ìyá mi ọkùnrin fẹ́ràn eré bọ́ọ̀lù.', '81d1845f': 'Ẹ̀gbọ́n ìyá mi ọkùnrin jẹ́ dókítà.' };
const KIN = {}, TELL = {}; for (const [a, age] of [['e', older], ['y', younger]]) for (const [f, side] of [['f', father], ['m', mother]]) for (const [w, sex] of [['w', woman], ['m', man]]) { const id = f + a + w, is = `my ${f === 'f' ? 'father' : 'mother'}’s ${a === 'e' ? 'older' : 'younger'} ${w === 'w' ? 'sister' : 'brother'}`, r = row('', age, side, sex); if (REC[id]) r.say = k(REC[id], is).say; KIN[id] = { is: is.replace('’', "'"), row: r }; const [x, en] = HEARD[id] ?? []; TELL[id] = [!x ? 'This is your father’s younger brother. The name says it in three words: {àbúrò}, younger, {bàbá}, than your father, and {ọkùnrin}, a man.' : `Somebody says it: [[${TEXT[x]}|ex:${x}]] “${en}”`]; }
Object.assign(KIN, { father: { is: 'my father', row: row('', father, my) }, mother: { is: 'my mother', row: row('', mother, my) }, eb: { is: 'my older brother', row: row('', older, my) }, eg: { is: 'my older sister', row: row('', older, my) }, yb: { is: 'my younger brother', row: row('', younger, my) }, me: { is: 'me', row: row('', k('mo_i', 'I')) } });
Object.assign(TELL, { father: ['He is {bàbá}. The names of his brothers and sisters have {bàbá} in them, because they are your family through him.'], mother: ['She is {ìyá}, or [[màmá|kit:mama_mother]]. The names of her brothers and sisters have {ìyá} in them, because they are your family through her.'], eb: ['He was born before you, so he is your {ẹ̀gbọ́n}.'], eg: ['She was born before you too, so she is also your {ẹ̀gbọ́n}. The word does not say whether it is a sister or a brother.'], yb: ['He was born after you, so he is your {àbúrò}.'], me: ['That is you. Each name in this picture says what the person is to you, so for your brother some of the names would be different.'] });
const EIGHT = Object.keys(REC).concat('few', 'mew', 'mym'), FIND = ['yb', 'mem', 'fyw', 'eg', 'mym', 'few', 'myw', 'fem', 'mew', 'fym'];

// ---- the row of five, with the light and with the bride
const SIB = { tags: { before: older.yo, after: younger.yo }, rows: { before: row('my older brother or sister', older, my), after: row('my younger brother or sister', younger, my), me: row('', k('mo_i', 'I')) } };
const wife = s('ìyàwó', 'wife'), BRIDE = { tags: { before: wife.yo, after: mother.yo }, rows: { before: row('This child was here before her.', wife), after: row('This child was born after she came.', mother) } };

const there = [s('wọ́n', 'they'), s('wà', 'are there')], M = {
  home: [{ pic: 'home', act: 'Open the door', undo: 'Touch it to do it again', row: line('Bàbáà rẹ ńkọ́', 'How is your father?', 'father', 'your', s('ńkọ́', 'what about?')), then: line('Wọ́n wà', 'He is fine.', ...there), p: ['There is only one man, but the answer has {wọ́n}, “they”, because he is a father.'] }],
  tade: [{ pic: 'tade', act: 'Bring the boy to him', undo: 'Touch him to do it again', row: line('Bàbáa Tádé', 'the father of Tade', 'father of', 'Tade'), p: ['The boy is {Tádé}, so his father is {Bàbáa Tádé}, and his mother is {Màmáa Tádé}.'] }],
  grand: [
    { t: 'Father’s father', pic: 'fathers', act: 'Pull up his father', undo: 'Touch it to do it again', row: line('bàbá bàbá', 'father’s father, grandfather', father, father), p: ['{bàbá bàbá} is “father of father”. The person you mean comes first.'] },
    { t: 'Mother’s mother', pic: 'mothers', act: 'Pull up her mother', undo: 'Touch it to do it again', row: line('ìyá ìyá', 'mother’s mother, grandmother', mother, mother), p: ['{ìyá ìyá} is “mother of mother”.'] }
  ],
  twins: [
    { t: 'The first', pic: 'first', act: 'Send him out to look', undo: 'Touch him to do it again', row: made(line('Tọ́ ayé wò', 'Taste the world and see.', s('tọ́', 'taste'), s('ayé', 'the world'), s('wò', 'look')), 'Táíwò', 'the twin who comes out first'), p: ['The first twin is sent out to see what the world is like, and the name says so. Every first twin is {Táíwò}, whether it is a girl or a boy.'] },
    { t: 'The second', pic: 'second', act: 'Now bring out the other one', undo: 'Touch him to do it again', row: line('Kẹ́hìndé', 'the twin who comes out second', 'the one who comes last'), p: ['{Kẹ́hìndé} waited inside until {Táíwò} called that it was all right.'] },
    { t: 'The next child', pic: 'third', act: 'Bring her to the twins', undo: 'Touch her to do it again', row: line('Ìdòwú', 'the child born after twins', 'born after the twins'), p: ['The twins also decide the name of the child who is born after them. That child is {Ìdòwú}.'] },
    { t: 'And the next', pic: 'fourth', act: 'And one more', undo: 'Touch him to do it again', row: line('Àlàbá', 'the second child after twins', 'born after that one'), p: ['The child after {Ìdòwú} has a fixed name too, {Àlàbá}.'] }
  ],
  other: [
    { t: 'Of the hand', pic: 'arms', act: 'Lift the baby up', undo: 'Touch it to do it again', row: made(row('child of the hand', child, k('owo_hand', 'hand', 'ọwọ́')), 'ọmọ-ọwọ́', 'baby'), p: ['A baby is a child of the hand, because it still has to be carried. You can hear the word in this sentence: [[Ọmọ ọwọ́ náà ń sunkún.|ex:9707499d]] “The baby is crying.”'] },
    { t: 'Of the mortar', pic: 'pound', act: 'Pound with her', undo: 'Touch it to do it again', row: made(row('child of the mortar', child, s('odó', 'mortar')), 'ọmọdó', 'pestle'), p: ['The pestle goes into the big wooden mortar, so it is called the mortar’s child. The grinding stone in the kitchen has a child too, and <a href="../cooking/#child">you can see it in the lesson about cooking</a>.'] },
    { t: 'In the house', pic: 'wall', act: 'Chase it along the wall', undo: 'Touch it to do it again', row: made(row('child in the house', child, k('ni_at', 'in', 'ní'), k('ile_home', 'the house', 'ilé')), 'ọmọnílé', 'gecko'), p: ['The gecko lives in people’s houses, so it is the child in the house. The eardrum is named in the same way: {ọmọlétí}, the child in the ear. <a href="../body/">You can find it in the lesson about the body.</a>'] }
  ],
  brave: [{ pic: 'brave', act: 'Bring his little brother', undo: 'Touch him to do it again', row: line('ó lábùúrò', 'He has a younger brother.', s('ó', 'he'), 'has a younger sibling'), p: ['{Dàda} is a name for children who are born with a lot of hair. The big boy wants to fight him. {Dàda} cannot fight, so his younger brother comes and stands in front of him.'] }]
};

const u = (t, en) => s(t, en), i_ = u('ì', ''), a_ = u('à', ''), o_ = u('ò', ''), one = u('ọ̀kan', 'one');
const HISTORY = {
  obi: grown(u('òbí', 'parent'), [o_, bi], [0, 1, 2], 'The vowel in front turns “to give birth” into a person who does it.'), ibeji: grown(u('ìbejì', 'twins'), [i_, bi, u('èjì', 'two')], [0, 1, 3, 4, 5], '{èjì} is “two”, so this means that two were born. When the pieces are joined, the “í” of {bí} drops out, and the “e” of {èjì} loses its low tone.'), akobi: grown(u('àkọ́bí', 'the first born'), [a_, u('kọ́', 'first'), bi], [0, 1, 2, 3, 4], '{kọ́} is “first” and {bí} is “to give birth”, so this is the child who was born first. No letter is lost when the pieces are joined.'), igbeyin: grown(u('àbígbẹ̀yìn', 'the last born'), [a_, bi, u('gbẹ̀yìn', 'last')], [0, 1, 2, 3, 4, 5, 6, 7, 8], '{gbẹ̀yìn} is “last”, so this is the child who was born last. Here too every letter stays.'), ojoibi: grown(u('ọjọ́-ìbí', 'birthday'), [k('ojo_day', 'day', 'ọjọ́'), u('ìbí', 'birth')], [0, 1, 2, 3, 4, 5], '{ìbí} is “birth”, so this is the day of birth. The two words stand side by side and do not change.'),
  iyekan: grown(u('iyèkan', 'brother or sister by one mother'), [u('iye', 'mother'), one], [0, 1, 2, 4, 5, 6], 'The “ọ̀” of {ọ̀kan} drops out, but its low tone moves to the vowel before it.', { 2: 3 }), obakan: grown(u('ọbàkan', 'brother or sister by one father'), [u('ọba', 'father'), one], [0, 1, 2, 4, 5, 6], 'The “ọ̀” of {ọ̀kan} drops out, but its low tone moves to the vowel before it.', { 2: 3 })
};

const look = (n, attrs = '') => `<div class="look" data-scene="${n}" ${attrs}></div>`, tell = (id, o) => tells(id, Object.entries(o).map(([key, p]) => ({ key, t: '', rows: [KIN[key].row], p })));
const lineTells = (id, d, o) => tells(id, Object.entries(o).map(([key, p]) => ({ key, t: '', rows: [d.rows[key]], p })));
const VERSE = { dada: 'Dàda ò leè jà, ṣùgbọ́n ó lábùúrò tó gbójú.', history: 'Àbúrò kì í pa ẹ̀gbọ́n nítàn.' };
const PAGE = [
  { part: 1, h: 'Older or younger?', p: ['English asks whether somebody is your brother or your sister. Yorùbá asks which of you was born first. So the same person can be {ẹ̀gbọ́n} to one child and {àbúrò} to another, and the right word depends on who is speaking.'] },
  { id: 'five', before: ['You can see this with five children from one family. They stand in the order in which they were born, and the light shows who is speaking. Move it, and watch how the names above the others change.'], at: [look('line', 'data-of="sib"'), lineTells('sib-tells', SIB, { before: ['Everybody who was born before you is your {ẹ̀gbọ́n}. Only the birth counts, and not how tall somebody is: the second child is taller than the first, but she is still the younger one of the two.'], after: ['Everybody who was born after you is your {àbúrò}. If you move the light to that child, it is the other way round: now you are the {ẹ̀gbọ́n}.'] })], after: ['So the child in the middle is both: an {àbúrò} to two of them, and an {ẹ̀gbọ́n} to the other two. You use the same two words for your cousins.', 'The words do not say whether it is a boy or a girl, but you can add that if it matters: [[àbúrò lọ́kùnrin|kit:aburo_lokunrin_younger_brother]], “younger brother”.', 'Because there is no single word for brothers and sisters of every age, you need two questions to ask about them all. For the younger ones you ask {Àbúrò mélòó lo ní?} “How many younger brothers and sisters do you have?” For the older ones you begin with {ẹ̀gbọ́n}. In both, {lo} is <a href="../first/#joins">{ni} and {o}, “you”, run together</a>.', 'Be careful with the same question about somebody’s own children, because many people do not like to be asked how many they have. <a href="../asking/#children">The lesson about questions explains why.</a>'], q: 'The question is from the textbook Yorùbá Yé Mi, which writes {ni o} as two words. That cousins are counted like brothers and sisters is described by the anthropologist W. R. Bascom and the sociologist Oyeronke Oyewumi.' },

  { part: 2, h: 'What they do for each other', p: ['The two words also tell you how the two people should treat each other. People say that an older brother can take the place of a father, so he looks after the younger ones. The younger one shows him respect, even if only a year lies between them. Two proverbs show what each side can expect of the other.'] },
  { id: 'brave', h: 'The younger one helps', before: ['You might think that it is always the older one who helps. This proverb says that it can be the younger one.'], at: [moments('brave', M.brave)], verse: [VERSE.dada, 'Dàda cannot fight, but he has a brave younger brother.'], after: ['People say this about somebody who is not strong, but has a family that is. So {àbúrò} in this proverb is somebody you can rely on, and not only somebody younger.'], q: 'What an older brother is for is from Augustine Agwuele, who quotes a proverb about it. That one year is enough for respect is from Yorùbá Yé Mi.' },
  { id: 'history', h: 'The older one was there first', verse: [VERSE.history, 'The younger one does not tell the older one what happened in the past.'], before: ['The younger one may be braver, but the older one has lived longer and so has seen more of the family’s past. That is why the younger one should not explain it to him:'], after: ['{kì í} says that <a href="../when/#never">something is never done</a>, so this is a rule and not only an opinion.', 'For the same reason the older one speaks first. Another proverb is about people who are kept in a hut by the rain. It tells them that there is no need to fight over who may talk, because when the older one has finished, the younger one will have a turn.'], q: 'All three proverbs are from Oyekan Owomoyela’s collection. He translates “younger brother” and “younger person”.' },

  { part: 3, h: 'How you speak about somebody older', p: ['You show this respect in two more ways when you speak. “He” and “she” become “they” when you talk about somebody who was born before you, and you do not use that person’s name.'] },
  { id: 'home', h: 'How many are at home?', at: [moments('home', M.home)], after: ['You speak in the same way of your mother, your teacher, or an older brother or sister. For your younger brother you would say {ó}, “he”.', '{wọ́n} is for speaking about somebody older. When you speak to that person, the word is {ẹ}, as <a href="../greetings/#part-1">when you greet Grandma</a>.'], q: 'The question and the answer are from Yorùbá Yé Mi. There, “they are fine” about several younger brothers and sisters is exactly the same.' },
  { id: 'tade', h: 'What do you call him?', before: ['You do not call people who are older than you by their name, so you need something else to call them. You can use the name of their child.'], at: [moments('tade', M.tade)], after: ['Many wives call their husbands by the child’s name too.'], q: 'From Yorùbá Yé Mi. What wives call their husbands is from a study in Ile-Ife, printed in 2004.' },

  { part: 4, h: 'Your parents’ brothers and sisters', p: ['For your parents’ brothers and sisters you need no new words, because {ẹ̀gbọ́n} and {àbúrò} are enough. Yorùbá has no single word for “aunt” or “uncle”. Instead you say whose brother or sister it is, and whether that person was born before or after your parent.'] },
  { id: 'build', h: 'Put somebody together', before: ['So each name has three parts: older or younger, your father’s side or your mother’s, and a man or a woman. Choose one board from each pair, and see who steps into the light.'], at: [look('tree', 'data-mode="build"'), tell('build-tells', Object.fromEntries(['mem', ...EIGHT.filter((x) => x !== 'mem')].map((x) => [x, TELL[x]])))], after: ['You chose three times between two words, and that is enough to name eight people.', 'Two small words in the recorded sentences are worth listening for. The first is {wọn} in the sentence about the father and his older brother. {ẹ̀gbọ́n wọn} is “their older brother”. The speaker means only one man, their father, and says “their” for the same reason as “they” in the last part.', 'The second is {mi}, “my”, because it does not always stand in the same place. Sometimes the speaker says it at the very end, {àbúrò bàbá obìnrin mi}, and sometimes before the last word, {ẹ̀gbọ́n ìyá mi ọkùnrin}.'] },
  { id: 'grand', h: 'One step further up', before: ['You can go one generation further back in the same way, by putting “father” and “mother” together.'], at: [moments('grand', M.grand)], after: ['You can also mix the two: {ìyá bàbá} is your father’s mother, and {bàbá ìyá} is your mother’s father.', 'These names say on which side the grandparent is. If that does not matter, you can say {ìyá àgbà} for a grandmother and {bàbá àgbà} for a grandfather. [[àgbà|kit:agba_adult]] is a grown-up person, an elder. When they speak to their grandparents, many people simply say mother and father.'] },

  { part: 5, h: 'A bride moves in', p: ['So far everybody had a place in the family from birth. A bride does not, because she joins her husband’s family as a grown woman. Her place there is counted from the day on which she arrives, and not from her birthday.', 'Her place mattered every day in the large households in which <a href="../at-home/#family">many relatives lived around one big yard</a>.'] },
  { id: 'moves-in', before: ['The five children belong to the husband’s family. Put the bride somewhere between them, and see what each of them calls her.'], at: [look('line', 'data-of="bride"'), lineTells('bride-tells', BRIDE, { before: ['This child was already here when she came, so in this family the child counts as older than she is. That is why the child calls her {ìyàwó}, “wife”, even if it has only just learned to talk.'], after: ['This child was born after she came, so she was there first. For this child she is {ìyá}, a mother.'] })], after: ['The bride’s word for the children follows the same rule. All those who were there before her are her [[ọkọ|kit:oko_husband]], her “husbands”, the girls as well as the boys. So in such a household {ìyàwó} and {ọkọ} say who came first, and not only who is married to whom.'], q: 'This is how W. R. Bascom described large households in Ile-Ife in the 1930s, and Oyeronke Oyewumi describes the same order in 1997. We do not know in how many families it is still so. Both of them wrote about it in English, so we have put in the Yorùbá words for wife, mother and husband.' },

  { part: 6, h: 'Which twin is older?', p: ['Twins are born on the same day, but one of them still has to be the {ẹ̀gbọ́n}. This question comes up often, because more twins are born among the Yorùbá than almost anywhere else in the world. The answer is in their names, which are fixed before they are born.'] },
  { id: 'twins', at: [moments('twins', M.twins)], after: ['The second twin counts as the older one. In a family it is the older one who sends the younger one on an errand, and {Kẹ́hìndé} sent {Táíwò}. So {Kẹ́hìndé} is the {ẹ̀gbọ́n}, although {Kẹ́hìndé} was born second.', 'If you meet somebody called {Àlàbá}, you already know that there are twins in the family, and that {Ìdòwú} was born between them and {Àlàbá}.'], q: 'From E. C. Rowlands and Augustine Agwuele. Rowlands gives another reason why the second twin is the elder: in a procession the most important person walks at the back.' },

  { part: 7, h: 'Words with a birth in them', p: ['You have seen that a place in the family begins with a birth. The words show this as well, because many of them have {bí}, “to give birth”, in them. If you can find it, you can work out what the word means.'] },
  { id: 'birth', at: [grows(HISTORY, 'obi', 'akobi', 'igbeyin', 'ibeji', 'ojoibi')], after: ['{òbí} means the one who gives birth, but people say it of fathers too. So it is the word for both parents in this sentence: [[Ìfẹ́ àwọn òbí fún ọmọ wọn kò ní òpin.|ex:aab1b437]] “Parents’ love for their child has no end.”', 'You also need {bí} when you tell somebody your age. <a href="../days/#birth">In the lesson about days you can learn to say when you were born.</a>'], q: 'From Wiktionary. {ẹbí}, “family”, looks as if it belonged here too, but nobody there says so, so we leave it out.' },
  { id: 'half', h: 'One mother or one father', before: ['Two other words say through which parent you are related. In a family with several wives this was an important difference, because children of one mother feel closer to each other than children who share only the father.'], at: [grows(HISTORY, 'iyekan', 'obakan')], after: ['{iye} and {ọba} are old words for mother and father. With {ọ̀kan}, “one”, they say that you have one mother, or one father, between you.'], q: 'The words are from Wiktionary. That children of one mother feel closer to each other is what Oyeronke Oyewumi writes.' },
  { id: 'other', h: 'Children of other things', before: ['The word for the child itself, {ọmọ}, goes further than the family. You will find it in the names of things and animals that belong to something bigger, as a child belongs to its parents.'], at: [moments('other', M.other)] },

  { part: 8, h: 'Who is it?', p: ['Now try the names without the English. You hear who is meant and look for that person in the picture. Begin at yourself, go to your father or your mother, and then ask whether the person is older or younger.'] },
  { id: 'find', at: [look('tree', 'data-mode="find"'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Another one</button></div>'], after: ['In these sentences you can hear three of the words from this lesson in use:', '[[Ìyá rẹ́rìn-ín músẹ́ sí ọmọ rẹ̀.|ex:a5172df1]] “Mother smiled at her child.”', '[[Ó dìmọ́ màmá rẹ̀ nígbà tí ó dé ilé.|ex:16aa1e2b]] “He hugged his mother when he came home.”', '[[Mo nífẹ̀ẹ́ àwọn àbúrò mi gan-an.|ex:51c1fa00]] “I love my younger brothers and sisters very much.”', '<a href="../feelings/#part-6">There is more about love in the lesson about feelings.</a>'] }
];
for (const v of Object.values(VERSE)) s(v, '');

const LIST = [['Parents and children', ['Mother', 'ìyá', '', 'kit:iya_mother'], ['Mum', 'màmá', '', 'kit:mama_mother'], ['Father', 'bàbá'], ['Parent', 'òbí'], ['Child, son, daughter', 'ọmọ'], ['Baby', 'ọmọ-ọwọ́'], ['Twins', 'ìbejì']], ['Brothers and sisters', ['Older brother or sister', 'ẹ̀gbọ́n', '', 'kit:egbon_older_sibling'], ['Younger brother or sister', 'àbúrò', '', 'kit:aburo_younger_sibling'], ['Younger brother', 'àbúrò lọ́kùnrin', '', 'kit:aburo_lokunrin_younger_brother'], ['First born', 'àkọ́bí'], ['Last born', 'àbígbẹ̀yìn']], ['The others', ['Husband', 'ọkọ', '', 'kit:oko_husband'], ['Wife', 'ìyàwó'], ['Grandfather', 'bàbá àgbà'], ['Grandmother', 'ìyá àgbà'], ['Family', 'ẹbí'], ['Family, household', 'ìdílé'], ['The whole wide family', 'mọ̀lẹ́bí']]];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Family words in Yorùbá and English</h2>
<p>Touch a red word to hear it. The black ones are not recorded yet. People often type them without the marks: iya, baba, egbon, aburo.</p></div>
<div class="names says">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(([en, t, , key]) => { if (!key) s(t, ''); return `<li><span class="en">${en}</span> ${key ? prose(`[[${t}|${key}]]`) : `<b lang="yo">${t.normalize('NFC')}</b>`}</li>`; }).join('\n')}\n</ul></div>`).join('\n')}
</div>
</section>`;
const TOC = [['Older or younger?', 'The same child is {àbúrò} to one and {ẹ̀gbọ́n} to another.', 'Older'], ['What they do for each other.', 'Two proverbs about what each can expect.', 'Help'], ['How you speak about somebody older.', 'You say “they”, and you do not use the name.', 'Speak'], ['Your parents’ brothers and sisters.', 'Names for aunts, uncles and grandparents.', 'Aunts'], ['A bride moves in.', 'What the children call her, and what she calls them.', 'Bride'], ['Which twin is older?', '{Táíwò}, {Kẹ́hìndé} and the children after them.', 'Twins'], ['Words with a birth in them.', 'How parent, first born, twins and birthday are made.', 'Birth'], ['Who is it?', 'Find ten people in the family.', 'Find']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'family-words/', title = 'Family in Yorùbá', w = (t) => s(t, '').yo;
const desc = `Mother in Yorùbá is ìyá, father is bàbá. An older brother or sister is ẹ̀gbọ́n, a younger one is àbúrò. See who came first in a family, and what that decides.`.normalize('NFC');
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
<link rel="stylesheet" href="../looks/wide.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>“Mother” is ${yo(w('ìyá'))} and “father” is ${yo(w('bàbá'))}. For a brother or a sister you need to know which of you was born first, because Yorùbá has one word for the older ones and another for the younger ones. An older one is your ${yo(w('ẹ̀gbọ́n'))}, and a younger one is your ${yo(w('àbúrò'))}.</p>
<p>Imagine that you are the girl marked “me”. Touch her sister and her two brothers, and then the grown-ups, to see what you call each of them.</p>
</section>
<div class="look first-wall" data-scene="tree" data-mode="touch" role="group" aria-label="Two families. Touch somebody to hear what you call them."></div>
${tell('touch-tells', Object.fromEntries(['me', 'eb', 'eg', 'yb', 'father', 'mother', 'fym'].map((x) => [x, TELL[x]])))}
<section class="part" id="idea">
<div class="answer opening"><h2>Everybody has a place</h2>
<p>The words for brothers and sisters ask who is older because much in a Yorùbá family depends on it. It decides whether you may use somebody’s name, who speaks first and <a href="../doing/#part-3">who is sent on errands</a>. A child who learns to say ${yo(w('ẹ̀gbọ́n'))} and ${yo(w('àbúrò'))} learns this order at the same time.</p>
<p>So when you meet a Yorùbá family, find out two things: who is related to whom, and who came first. Then you can name every person in the picture, and you also know how to speak to them.</p></div>
</section>
${'NAMES'}
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${prose(b)}</li>`).join('\n')}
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

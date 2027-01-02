// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/meeting-people-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/meeting-people/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/meeting-people/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, sent, slr, line, row, yo, prose, tells, moments, joined, grows, plain, block, known } = kit('meeting-people-forms.md');
const my = k('mi_my', 'my', 'mi'), egbon = k('egbon_older_sibling', 'older one', 'ẹ̀gbọ́n'), aburo = k('aburo_younger_sibling', 'younger one', 'àbúrò'), oko = k('oko_husband', 'husband', 'ọkọ'), mama = k('mama_mother', 'mother', 'màmá'), iya = k('iya_mother', 'mother', 'ìyá'), baba = s('bàbá', 'father'), iyawo = s('ìyàwó', 'wife'), omo = s('ọmọ', 'child'), yen = k('yen_that', 'that', 'yẹn');
k('e_you', 'you'); k('jowo_please', 'please'); k('so_say', 'say');

// ---- the tree of part 3. Each name is the way from that person back to me, so "my" is always its last word
const KIN = Object.fromEntries([['mama', 'my mother', mama], ['aburomama', "my mother's younger sister", aburo, mama], ['cousin', 'my cousin', omo, aburo, mama], ['egbon', 'my older sister', egbon], ['okoegbon', "my older sister's husband", oko, egbon], ['omoegbon', "my older sister's child", omo, egbon], ['iyawo', 'my wife', iyawo], ['babaiyawo', "my wife's father", baba, iyawo], ['iyaiyawo', "my wife's mother", iya, iyawo], ['aburoiyawo', "my wife's younger sister", aburo, iyawo], ['omoaburoiyawo', "my wife's nephew", omo, aburo, iyawo]].map(([id, is, ...w]) => { s([...w, my].map((x) => x.yo).join(' '), ''); return [id, { is, row: row('', ...w, my), bare: row('', ...[...w, my].map((x) => ({ ...x, en: '' }))) }]; }));
const TELL = {
  cousin: ['Go from me to my mother, on to her younger sister, and then to the child. The name says the same way backwards: {ọmọ}, the child, {àbúrò màmá}, of Mum’s younger sister, {mi}, my.'],
  mama: ['One step from me: {màmá mi}, my mother.'],
  aburomama: ['Two steps: my mother, then her younger sister. A younger brother of hers has the same name.'],
  egbon: ['{ẹ̀gbọ́n} is an older sister or an older brother, and {àbúrò} is a younger one.'],
  okoegbon: ['{ọkọ} is a husband. My older brother’s wife is made in the same way: {ìyàwó ẹ̀gbọ́n mi}.'],
  omoegbon: ['This is my niece. A nephew has the same name, because {ọmọ} is a child, a girl or a boy.'],
  iyawo: ['From here on, everybody is reached through my wife.'],
  babaiyawo: ['My father-in-law is simply my wife’s father.'],
  iyaiyawo: ['My mother-in-law is my wife’s mother.'],
  aburoiyawo: ['My sister-in-law. If she were older than my wife, she would be my wife’s {ẹ̀gbọ́n}.'],
  omoaburoiyawo: ['You can hear this name in a sentence: [[Ìníolúwa ni orúkọ ọmọ àbúrò ìyàwó mi.|slr:02121_01320199001]] “The name of my wife’s younger sibling’s child is Ìníolúwa.”']
};
const FIND = ['babaiyawo', 'omoegbon', 'aburomama', 'okoegbon', 'aburoiyawo', 'cousin', 'iyaiyawo', 'omoaburoiyawo'];

const again = 'Do it again';
const M = {
  fast: [{ pic: 'fast', act: 'Let his words reach you', undo: again, row: line('Kò yé mi.', 'I don’t understand.', 'not', 'be clear', 'to me'), p: ['With a few more sentences you can find out who everybody is, answer their questions about you, and say goodbye properly when you leave.'] }],
  slow: [{ pic: 'slow', act: 'Pull his words apart', undo: again, row: line('Jọ̀wọ́ rọra sọ̀rọ̀.', 'Please speak slowly.', 'please', 'gently', 'speak'), p: ['{rọra} means to do something gently or without hurry. It stands in front of what should be done that way, here {sọ̀rọ̀}, “to speak”.', 'A passenger uses it to the driver in the same way: [[Mo máa bọ́’lẹ̀ ní oríta-mẹ́rin yẹn o, ẹ jọ̀wọ́ ẹ rọra tẹná mọ́’kọ̀ o.|slr:01523_00779544353]] “I’m getting off at that crossroads, so please brake gently.”'] }],
  clear: [{ pic: 'clear', act: 'Pull the curtain away', undo: again, row: line('Ṣé ó ti yé ẹ?', 'Have you understood?', '?', 'it', 'already', 'be clear', 'you'), then: line('Ó ti yé mi.', 'I have understood.', 'it', 'already', 'be clear', 'to me'), p: ['Your friend was talking about a cup of water, and now you see it too. {ó} is what was said. Only the last word changes between the question and the answer: {ẹ}, “you”, becomes {mi}, “me”.'] }],
  meet: [
    { t: 'Your friend’s parents', pic: 'parents', act: 'Bring them over', undo: again, row: line('Àwọn òbí mi nìyí.', 'These are my parents.', 'several', 'parent', 'my', 'this is'), p: ['{àwọn} shows that there is more than one of them.'] },
    { t: 'A man introduces his wife’s parents', pic: 'inlaws', act: 'Open the door', undo: again, row: line('Àwọn àna mi nìyí.', 'These are my in-laws.', 'several', 'in-law', 'my', 'this is'), p: ['{àna} is anybody you are related to by marriage. In this sentence it is one man who is related to another: [[Akíntọ́pẹ́ jẹ́ àna sí Ògúnlésì.|slr:00295_01804506403]] “Akíntọ́pẹ́ is Ògúnlésì’s in-law.”'] },
    { t: 'A girl introduces her sister’s husband', pic: 'sister', act: 'Take the basin down', undo: again, row: line('Ọkọ ẹ̀gbọ́n mi nìyí.', 'This is my older sister’s husband.', 'husband', 'sibling', 'my', 'this is'), p: ['If it is a brother’s wife, you change the first word: {Ìyàwó ẹ̀gbọ́n mi nìyí}.'] }
  ],
  who: [{ pic: 'who', act: 'Point at her', undo: again, row: line('Ta ni yẹn?', 'Who is that?', 'who', 'is', 'that') }],
  wed: [{ pic: 'wed', act: 'Bring the bride to him', undo: again, row: slr('09334_01949099296', ['older sibling', 'my', 'already', 'do', 'wedding', 'in', 'week', 'that', 'went']) }],
  near: [{ pic: 'near', act: 'Walk home past the market', undo: again, row: line('Ní ẹ̀gbẹ́ ọjà ni mò ń gbé.', 'I live near the market.', 'at', 'side', 'market', 'it is', 'I', '-ing', 'live') }],
  work: [{ pic: 'work', act: 'Open the shop', undo: again, row: slr('03397_00003671547', ['place', 'that', 'I', 'there', '-ing', 'work', 'this is']) }],
  door: [{ pic: 'door', act: 'Open the door', undo: again, row: sent('9dcaf2b0', 'Is she at home? No, she isn’t.', ['question', 'she', 'be', 'at home', 'no', 'not', 'be', 'at home']) }],
  office: [{ pic: 'office', act: 'Pull the chair over', undo: again, row: line('Ẹ jọ̀wọ́, ẹ jókòó.', 'Please sit down.', 'you', 'please', 'you', 'sit down') }],
  leave: [
    { t: 'You pick up your bag', pic: 'rise', act: 'Go to the door', undo: again, row: line('Ẹ ti fẹ́ máa lọ?', 'Are you leaving already?', 'you', 'already', 'want', 'be', 'going'), then: line('Bẹ́ẹ̀ ni.', 'Yes.', 'so', 'it is'), p: ['The host sees that you want to go and asks. You say yes, and the host thanks you for the visit: {Ẹ ṣeun. Ẹ kú àbẹ̀wò.}'] },
    { t: 'A greeting for the parents', pic: 'greet', act: 'Hand the greeting over', undo: again, row: line('Ẹ bá mi kí àwọn bàbá àti màmá.', 'Greet Father and Mother for me.', 'you', 'help', 'me', 'greet', 'several', 'father', 'and', 'mother'), then: line('Wọ́n á gbọ́.', 'They will hear it.', 'they', 'will', 'hear'), p: ['You ask the host to greet the parents, who are not in the room. {wọ́n}, “they”, in the answer are the parents: the host promises that your greeting will reach them.'] },
    { t: 'On the road', pic: 'road', act: 'Walk on', undo: again, row: line('Ojú á tún ra rí o.', 'We will see each other again.', 'eyes', 'will', 'again', 'each other', 'see', ''), then: line('Àṣẹ.', 'May it be so.', 'so be it'), p: ['{tún} is the word from “Please say it again”. Here it is the eyes that will see each other again. The host answers {Àṣẹ}, as people do after a good wish.'] }
  ]
};
// ---- what the practice of part 7 asks. why: what each of the wrong boards means
const SAYS = [
  { pic: 'fast', v: 1, ask: 'He has spoken so fast that you caught nothing.', to: 'Kò yé mi.', not: ['Ó ti yé mi.', 'Wọ́n á gbọ́.'] },
  { pic: 'who', v: 1, ask: 'You don’t know the woman over there. Ask your friend.', to: 'Ta ni yẹn?', not: ['Ṣé ó ti yé ẹ?', 'Níbo ni ò ń gbé?'] },
  { pic: 'slow', v: 0, ask: 'Your friend’s words run together. Ask him to slow down.', to: 'Jọ̀wọ́ rọra sọ̀rọ̀.', not: ['Jọ̀wọ́ tún sọ.', 'Kò tọ́pẹ́.'] },
  { pic: 'parents', v: 1, ask: 'Your own parents come in. Introduce them.', to: 'Àwọn òbí mi nìyí.', not: ['Àwọn àna mi nìyí.', 'Ọkọ ẹ̀gbọ́n mi nìyí.'] },
  { pic: 'near', v: 1, ask: 'Somebody asks: “Níbo ni ò ń gbé?”', to: 'Ní ẹ̀gbẹ́ ọjà ni mò ń gbé.', not: ['Mi ò tíì níyàwó.', 'Ọmọ méjì ni mo ní.'] },
  { pic: 'greet', v: 1, ask: 'You are the host now. A guest sends greetings to your parents.', to: 'Wọ́n á gbọ́.', not: ['Bẹ́ẹ̀ ni.', 'Ta ni yẹn?'] },
  { pic: 'rise', v: 1, ask: 'A guest thanks you for all that you have spent: “Ẹ kú ìnáwó.”', to: 'Kò tọ́pẹ́.', not: ['Ó dìgbà.', 'Kò yé mi.'] }
];
const EN = { 'Kò yé mi.': 'I don’t understand.', 'Ó ti yé mi.': 'I have understood.', 'Wọ́n á gbọ́.': 'They will hear it.', 'Ta ni yẹn?': 'Who is that?', 'Ṣé ó ti yé ẹ?': 'Have you understood?', 'Níbo ni ò ń gbé?': 'Where do you live?', 'Jọ̀wọ́ rọra sọ̀rọ̀.': 'Please speak slowly.', 'Jọ̀wọ́ tún sọ.': 'Please say it again.', 'Kò tọ́pẹ́.': 'It is nothing to thank me for.', 'Àwọn òbí mi nìyí.': 'These are my parents.', 'Àwọn àna mi nìyí.': 'These are my in-laws.', 'Ọkọ ẹ̀gbọ́n mi nìyí.': 'This is my older sister’s husband.', 'Ní ẹ̀gbẹ́ ọjà ni mò ń gbé.': 'I live near the market.', 'Mi ò tíì níyàwó.': 'I have no wife yet.', 'Ọmọ méjì ni mo ní.': 'I have two children.', 'Bẹ́ẹ̀ ni.': 'Yes.', 'Ó dìgbà.': 'Until then.' };
for (const t of Object.keys(EN)) s(t, '');
const HISTORY = {
  niyawo: joined(s('níyàwó', 'to have a wife'), [s('ní', 'to have'), s('ìyàwó', 'wife')], '{ìyàwó} begins with an i, and in front of an i {ní} keeps its n.'),
  loko: joined(s('lọ́kọ', 'to have a husband'), [s('ní', 'to have'), s('ọkọ', 'husband')], 'In front of any other vowel the n turns into l. The same happens with {ọmọ}, “child”: {lọ́mọ} is to have children.')
};
// ---- pieces of the page
const lines = (...l) => `<div class="answer"><ul class="lines">${l.map(([y, en]) => `<li>${prose(y)} <span>${prose(en)}</span></li>`).join('')}</ul></div>`;
const table = (...l) => `<div class="names pairs"><table><tbody>${l.map(([y, en]) => `<tr><td>${prose(y)}</td><td>${en}</td></tr>`).join('')}</tbody></table></div>`;
const turns = (...l) => `<div class="answer"><ol class="turns">${l.map(([who, y, en]) => `<li class="${who === 'Guest' ? 'guest' : 'host'}"><b>${who}</b> ${prose(y)} <span>${en}</span></li>`).join('')}</ol></div>`;
const look = (scene, attrs, label) => `<div class="look" data-scene="${scene}" ${attrs} role="group" aria-label="${label}"></div>`;
const kinTells = `<div class="answer"><div class="tells" id="touch-tells">${Object.entries(TELL).map(([id, p], i) => `<div data-k="${id}"${i ? '' : ' class="on"'}><p class="nojs">${yo(KIN[id].row.words.map((w) => w.yo).join(' '))}: ${KIN[id].is.replace("'", '’')}</p>${p.map((t) => `<p>${prose(t)}</p>`).join('')}</div>`).join('')}</div></div>`;

const PAGE = [
  { part: 1, h: 'When you don’t understand', p: ['Somebody at the party has told you something and is waiting for an answer, but the words went by too fast. First you say that you did not understand, and then you ask for the same thing once more, or more slowly.'] },
  { id: 'yemi', before: ['{yé} means that something is clear to somebody. In {Kò yé mi} the thing you have just been told is not clear to {mi}, “me”. You are not the one who does something here, and it is the same with hunger and illness: <a href="../feelings/#part-1">they do something to you</a>.', 'You can also name the thing that is not clear. {ìyẹn} is “that”: {Má bínú, ìyẹn kò yé mi!} “Sorry, I don’t understand that!”', 'There is no “you” in {Kò yé mi}. So you can say the same words to a child and to a grandfather.'], at: [lines(['{Kò yé mi, kí ni ìtumọ̀ ìyẹn?}', 'I don’t understand. What does that mean?'], ['[[Kò yé mi o, ṣé Oshòdì lo wà?|slr:06136_01623819071]]', 'I don’t understand. Are you at Oshòdì?'])] },
  { id: 'slowly', h: 'Once more, and slowly', before: ['If a friend or a younger person talks too fast, you can ask them like this:'], at: [moments('slow', M.slow), lines(['{Jọ̀wọ́ tún sọ.}', 'Please say it again. {tún} is “again”, and it stands in front of {sọ}, “say”.'], ['{Jọ̀wọ́ má ṣe yára sọ̀rọ̀.}', 'Please don’t speak fast. {yára} is “to be quick”, and {má ṣe} is “don’t”.'])], after: ['These requests begin with {jọ̀wọ́} alone. That is how you speak to one person who is your friend or younger than you. To everybody else you can say this sentence, which begins with <a href="../greetings/#part-1">the respectful {ẹ}</a>:'], more: [lines(['{Ẹ foríjì mí, n kò lè sọ Yorùbá dáadáa.}', 'Excuse me, I cannot speak Yorùbá well.'])] },
  { id: 'clear', h: 'They ask whether you have understood', before: ['After explaining, your friend wants to know whether it is clear now.'], at: [moments('clear', M.clear)], after: ['For a whole language people also use {gbọ́}, “to hear”. Somebody who hears a language understands it: [[Èdè mẹ́ta ni mo gbọ́ láti kékeré.|slr:08784_01161358852]] “I have understood three languages since I was small.”'], q: 'The requests are from the Yoruba Basic Course of the Foreign Service Institute (1963), and {Ṣé ó ti yé ẹ?} is from the MENYO-20k collection. Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.' },

  { part: 2, h: 'Who is this?', p: ['Now that you can keep a conversation going, your friend takes you round and introduces you to the family. You will hear {nìyí}, “this is”, again and again.'] },
  { id: 'meet', before: ['The person comes first and {nìyí} comes last. <a href="../first/#niyi">It is made of {ni} and {èyí}, “this”.</a> You use it in the same way to introduce your own people.'], at: [moments('meet', M.meet)] },
  { id: 'who', h: 'You see somebody you don’t know', before: ['Your friend has not introduced everybody. If you want to know who somebody is, you ask quietly:'], at: [moments('who', M.who)], after: ['{ta} is “who”, and {yẹn} is “that”, for somebody who is not right beside you.', 'People will ask about you too. If you have come with a relative, they ask how you two belong together: {Báwo ni ẹ ṣe tan?} “How are you related?”'] },
  { id: 'older', h: 'Who is older?', before: ['Before two people greet each other, they need to know which of them is older. In a dialogue from a Yorùbá course, Táyọ̀ is waiting for his cousin Adéwálé, and his friend Túnjí asks first of all: {Ṣé ọmọdé ni tàbí àgbàlagbà?} “Is he a child or a grown-up?” Adéwálé is fifteen. When he arrives, this is what they say:'], at: [turns(['Táyọ̀', '{Kí ọ̀rẹ́ mi, Túnjí.}', 'Greet my friend, Túnjí.'], ['Adéwálé', '{Ẹ kúùrọ̀lẹ́, bùrọ̀dá.}', 'Good evening, brother.'], ['Túnjí', '{Kúùrọ̀lẹ́.}', 'Good evening.'])], after: ['The younger one greets first. He says {ẹ}, and he says {bùrọ̀dá} instead of the name. The older one answers without {ẹ}. For a woman who is older than you, {àǹtí} takes the place of {bùrọ̀dá}.', 'The same respect stays when you talk about parents and older people: <a href="../family-words/#part-3">you say {wọ́n}, “they”, even of one person</a>. Some people also kneel or lie down to greet. <a href="../greetings/#body">You can see that in the lesson about greetings.</a>', 'To somebody older whom you have just met you can say {Inú mi dùn púpọ̀ láti rí yín}, “I am very happy to see you”.'], q: 'The dialogue and the last sentence are from the Yorùbá lessons of the University of Georgia. {bùrọ̀dá} and {àǹtí} are also in Yorùbá Yé Mi (University of Texas). Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.' },

  { part: 3, h: 'The name is the way to the person', p: ['At a family party you soon meet cousins, nieces and in-laws. Most of them have no single word of their own in Yorùbá. Instead you say how you get to them through the family, and you can make that name for anybody yourself.'] },
  { id: 'path', before: ['Stand in the place of the man marked “me” and touch somebody. The line shows the way to them.'], at: [look('tree', 'data-mode="touch"', 'A man and his relatives. Touch somebody to see the way to them and their name.'), kinTells] },
  { id: 'back', h: 'Begin with the person, and end with yourself', before: ['The way starts at you, but the name starts at the other end. First comes the person you mean, and the last word is {mi}, “my”. So if somebody tells you a long name, listen to the end first and walk from there.', 'This is a cousin’s name in a sentence: [[Ìrètí ni orúkọ ọmọ àbúrò màmá mi.|slr:06136_01625531988]] “My cousin’s name is Ìrètí.”', 'If you are a woman with a husband, your in-laws are reached through {ọkọ}. Step-parents and the next generations are made in the same way:'], at: [table(['{ìyá ọkọ mi}', 'my husband’s mother'], ['{bàbá ọkọ mi}', 'my husband’s father'], ['{ẹ̀gbọ́n ọkọ mi}', 'my husband’s older brother or sister'], ['{àbúrò ọkọ mi}', 'my husband’s younger brother or sister'], ['{ọkọ màmá mi}', 'my stepfather, “my mother’s husband”'], ['{ìyàwó bàbá}', 'stepmother, “father’s wife”'], ['{ọkọ ọmọ}', 'son-in-law, “the child’s husband”'], ['{ìyàwó ọmọ}', 'daughter-in-law, “the child’s wife”'], ['{ọmọ ọmọ}', 'grandchild, “the child’s child”'])], after: ['<a href="../family-words/#part-4">In the lesson about the family you can put together the names for your parents’ brothers and sisters</a>, with a man or a woman in each of them.'], q: 'The names are from a Yorùbá Bible, from the JW300 and MENYO-20k collections and from the courses of the universities of Georgia and Texas. Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.' },

  { part: 4, h: 'What they will ask you', p: ['Once people know who brought you, they want to know about you: whether you are married, whether you have children, where you live and with whom. They ask because they are interested in you, and a short answer is enough.'] },
  { id: 'married', h: 'Are you married?', before: ['A friend may ask you {Ǹjẹ́ o ti ṣègbéyàwó?} “Are you married?” {ìgbéyàwó} is a wedding, and “to marry” is to do a wedding. Here somebody tells the news of one:'], at: [moments('wed', M.wed)], after: ['If you are married yourself, you say {Mo ti ṣègbéyàwó}. If you are not, a man says that he has no wife yet, and a woman that she has no husband yet:'], more: [lines(['{Mi ò tíì níyàwó.}', 'I have no wife yet.'], ['{Mi ò tíì lọ́kọ.}', 'I have no husband yet.']), '<div class="answer"><p>' + prose('{tíì} is “yet”. <a href="../when/#notyet">You can use it for everything that has not happened so far.</a> The last word in each sentence is made of two:') + '</p></div>', grows(HISTORY, 'niyawo', 'loko')] },
  { id: 'children', h: 'Do you have children?', before: ['This is often the next question. Here somebody asks it respectfully, with {ẹ}. If you have children, you can say how many. For another number of children you change only <a href="../counting/">the number</a>:'], at: [lines(['{Ṣé ẹ bímọ?}', 'Do you have children?'], ['{Ọmọ méjì ni mo ní.}', 'I have two children.'])], after: ['Be careful when you ask back. <a href="../asking/#children">Asking somebody how many children they have can hurt, and there is an old Yorùbá rule against counting other people’s children.</a>'] },
  { id: 'live', h: 'Where do you live?', before: ['If somebody asks {Níbo ni ò ń gbé?} “Where do you live?”, you begin with the place:'], at: [moments('near', M.near)], after: ['The answer is built like the one about children. What they asked for comes first, then {ni}, and then the rest: {Ọmọ méjì ni mo ní}, {Ní ẹ̀gbẹ́ ọjà ni mò ń gbé}. <a href="../first/#part-1">There is more about {ni} in the lesson about the first sentences.</a>', 'You can also begin with yourself. That is how you name a town, and how you say whom you live with:'], more: [lines(['{À ń gbé ní ìlú Ìbàdàn.}', 'We live in the town of Ìbàdàn.'], ['{Mo ṣì ń gbé pẹ̀lú àwọn òbí mi.}', 'I still live with my parents.'], ['{Inú ilé kan náà ni èmi àti màmá mi ń gbé.}', 'My mother and I live in the same house.'])] },
  { id: 'work', h: 'Where you work', before: ['If you walk past the place where you work, you can show it to them. It is {nìyí} again, this time with a place instead of a person:'], at: [moments('work', M.work)] },
  { id: 'words', h: 'Words to understand when people tell you about themselves', before: ['People may tell you about a marriage that has ended, or about a child they are bringing up. You do not need to ask about these things, but it helps to know the words when you hear them.'], at: [table(['{opó}', 'a widow'], ['{Wọ́n ti kọ ara wọn sílẹ̀.}', 'They are divorced, “they have left each other”.'], ['[[Ilé ẹjọ́ ti tú ìgbéyàwó náà ká.|slr:02121_01563504575]]', 'The court has dissolved the marriage.'], ['{òbí anìkàntọ́mọ}', 'a parent who brings up a child alone'], ['{ọmọ àgbàtọ́}', 'an adopted child'], ['{alágbàtọ́}', 'a foster parent, a guardian'])], after: ['Three of these words have {tọ́} in them, “to bring up a child”. In {àgbàtọ́} it comes after {gbà}, “to take”. The longer way of saying “adopted child” shows both words: {ọmọ tí wọ́n gbà tọ́}, a child whom they took and brought up.'], q: 'The questions and answers are from Yorùbá Yé Mi (University of Texas) and from the JW300 and MENYO-20k collections. Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.' },

  { part: 5, h: 'Asking for somebody', p: ['On another day you go to see somebody you met at the party. You stand at the door, and somebody else opens it. You ask whether the person is there.'] },
  { id: 'door', at: [moments('door', M.door)], after: ['If you have not said yet whom you mean, you put the name where “she” stands: {Ṣé Ṣadé wà nílé?} “Is Ṣadé at home?” The answer may also be {Rárá o. Ó ti jáde.} “No. She has gone out.” {ó} is “he” or “she” for a friend or a younger person.', 'If nobody opens, you can call from outside: {Àgò onílé o!} <a href="../at-home/#door">That is how you ask to come in.</a> Somebody may call back {Ta ni ẹ ń bèèrè o?} “Who are you asking for?”, and then you say the name.'] },
  { id: 'office', h: 'In an office', before: ['In an office you speak to people whom you don’t know, so you say {ẹ}, and they do too. They will probably offer you a chair first:'], at: [moments('office', M.office), lines(['{Ẹ ǹlẹ́, ṣé ẹ̀yin ni ọ̀gbẹ́ni John?}', 'Hello, are you Mr John? You ask this if you don’t know what he looks like.'], ['{Ẹ jọ̀wọ́, ẹ ràn mí lọ́wọ́.}', 'Please help me.'], ['{Ọ̀gá ti jáde.}', 'The boss has gone out. You may hear this if the person you need is not there.'])], q: 'From Yorùbá Yé Mi, the lessons of the University of Georgia and the MENYO-20k collection. The recorded sentence at the door is our own.' },

  { part: 6, h: 'Saying goodbye takes a while', p: ['The party is over, and you want to go home. You don’t leave with one word. The host and the guest thank each other, send greetings and wish to meet again, and each wish has its answer.'] },
  { id: 'leave', at: [moments('leave', M.leave)], after: ['{bá mi} in front of a verb asks somebody to do it for you. <a href="../doing/#part-4">It is how you ask for help with anything.</a> You can also send your greeting to the whole house: [[Ó dàbọ̀, ẹ kí gbogbo àwọn ará ilé fún mi.|ex:73b87b1d]] “Goodbye, greet everybody at home for me.” Here {fún mi} at the end is “for me”.'] },
  { id: 'whole', h: 'The whole conversation', before: ['Here are all the turns in order. Both say {ẹ} to each other.'], at: [turns(['Host', '{Ẹ ti fẹ́ máa lọ?}', 'Are you leaving already?'], ['Guest', '{Bẹ́ẹ̀ ni.}', 'Yes.'], ['Host', '{Ẹ ṣeun. Ẹ kú àbẹ̀wò.}', 'Thank you. Thank you for the visit.'], ['Guest', '{Ẹ kú àlejò mi.}', 'Thank you for having me.'], ['Host', '{Ó dàbọ̀ o.}', 'Goodbye.'], ['Guest', '{Ó dàbọ̀. Ẹ kú ìnáwó.}', 'Goodbye. Thank you for all that you have spent.'], ['Host', '{Kò tọ́pẹ́.}', 'It is nothing to thank me for.'], ['Guest', '{Ẹ bá mi kí àwọn bàbá àti màmá.}', 'Greet Father and Mother for me.'], ['Host', '{Wọ́n á gbọ́.}', 'They will hear it.'], ['Guest', '{Ojú á tún ra rí o.}', 'We will see each other again.'], ['Host', '{Àṣẹ.}', 'May it be so.'], ['Guest', '{A ó tún pàdé láyọ̀.}', 'We shall meet again in joy.'], ['Host', '{Àṣẹ.}', 'May it be so.'], ['Guest', '{Ó dìgbà kan ná.}', 'Until another time.'], ['Host', '{Ó dìgbà.}', 'Until then.'])], after: ['If it is too much at first, learn your own two most useful turns: {Ẹ kú ìnáwó} for the food and drink, and the greeting for the parents.', '<a href="../greetings/#until">Short goodbyes for every day are in the lesson about greetings</a>, and <a href="../greetings/#part-6">so is what you say to a family after a death</a>.'], q: 'The conversation is from the Yorùbá lessons of the University of Georgia. The recorded sentence is our own.' },

  { part: 7, h: 'Practice', p: ['Here you can try out both things from this lesson: finding the right person by the name, and choosing what to say.'] },
  { id: 'find', h: 'Who is it?', before: ['Read the name from its last word, {mi}, and walk from “me” to the person.'], at: [look('tree', 'data-mode="find"', 'The same family. Find the person who is named.'), '<div class="answer"><p class="says" id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Another one</button></div>'] },
  { id: 'say', h: 'What do you say?', before: ['Look at what is happening and choose your sentence.'], at: ['<div class="reply">' + look('reply', '', 'A situation from the party') + '<div class="answer"><p class="ask" id="say-ask" aria-live="polite"></p><div class="picks" id="say-picks"></div><p class="says" id="say-says" aria-live="polite"></p><button type="button" class="next" id="say-next" hidden>Another one</button></div></div>'] }
];
const WORDS = [['When you don’t understand', ['I don’t understand', 'Kò yé mi.'], ['I have understood', 'Ó ti yé mi.'], ['Say it again (to a friend)', 'Jọ̀wọ́ tún sọ.'], ['Speak slowly (to a friend)', 'Jọ̀wọ́ rọra sọ̀rọ̀.'], ['Excuse me, I can’t speak Yorùbá well', 'Ẹ foríjì mí, n kò lè sọ Yorùbá dáadáa.']], ['Who is who', ['Who is that?', 'Ta ni yẹn?'], ['These are my parents', 'Àwọn òbí mi nìyí.'], ['These are my in-laws', 'Àwọn àna mi nìyí.'], ['My cousin, through my mother', 'ọmọ àbúrò màmá mi'], ['How are you related?', 'Báwo ni ẹ ṣe tan?']], ['About you', ['Where do you live?', 'Níbo ni ò ń gbé?'], ['This is where I work', 'Ibi tí mo ti ń ṣiṣẹ́ nìyí.', 'slr:03397_00003671547'], ['I have two children', 'Ọmọ méjì ni mo ní.']], ['When you leave', ['Greet Father and Mother for me', 'Ẹ bá mi kí àwọn bàbá àti màmá.'], ['They will hear it', 'Wọ́n á gbọ́.'], ['Goodbye, greet everybody at home for me', 'Ó dàbọ̀, ẹ kí gbogbo àwọn ará ilé fún mi.', 'ex:73b87b1d']]];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Sentences for meeting people</h2>
<p>These are the ones to learn first. Touch a red sentence to hear it. The black ones are not recorded yet.</p></div>
<div class="names says">
${WORDS.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(([en, t, key]) => { if (!key) s(t, ''); return `<li><span class="en">${en}</span> ${key ? prose(`[[${t}|${key}]]`) : `<b lang="yo">${t.normalize('NFC')}</b>`}</li>`; }).join('\n')}\n</ul></div>`).join('\n')}
</div>
</section>`;
const TOC = [['When you don’t understand.', 'Say so, and ask for it once more.', 'Understand'], ['Who is this?', 'Introduce people, and ask who somebody is.', 'Who'], ['The name is the way to the person.', 'Cousins, nieces, in-laws and step-parents.', 'Family'], ['What they will ask you.', 'Marriage, children, and where you live.', 'About you'], ['Asking for somebody.', 'At the door, and in an office.', 'Door'], ['Saying goodbye takes a while.', 'The host’s part and the guest’s part.', 'Goodbye'], ['Practice.', 'Who is it, and what do you say?', 'Practice']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'meeting-people/', title = 'Meeting people in Yorùbá';
const desc = 'I don’t understand in Yorùbá is Kò yé mi. Learn to ask for it again, introduce your family, name cousins and in-laws, answer questions about yourself, and say a proper goodbye.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['Kò yé mi', 'Ta ni yẹn?', 'nìyí', 'àna', 'Wọ́n á gbọ́'].map((t) => t.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Meeting people', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: what to say when you don’t understand, and who is who</title>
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
${['../brother-sister/page.css', '../thank-you-2/page.css', '../looks/looks.css', '../body/page.css', '../feelings/page.css', '../greetings/page.css', '../looks/opening.css', 'page.css', '../looks/wide.css'].map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')}
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>You are a guest at a family party, and you speak a little Yorùbá. An uncle is telling you something, but it is too fast for you. Then you say ${yo('Kò yé mi'.normalize('NFC'))}, “I don’t understand”.</p>
</section>
${moments('fast', M.fast).replace('class="look"', 'class="look first-wall"')}
${names}
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${prose(b)}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../family-words/">Family in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../asking/">Questions in Yorùbá</a> <a href="../first/">First sentences in Yorùbá</a> <a href="../at-home/">At home in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const bare = ({ p, ...o }) => o, n = (t) => t.normalize('NFC');
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, kin: KIN, find: FIND, says: SAYS.map((q) => ({ ...q, ask: n(q.ask), to: n(q.to), not: q.not.map(n) })), en: Object.fromEntries(Object.entries(EN).map(([a, b]) => [n(a), b])), moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/meeting-people/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

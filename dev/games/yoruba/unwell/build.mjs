// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/unwell-forms.md, which says where each
// form was copied from. All the prose of the page is in this file. Only recordings of whole words and sentences are played (kit, ex, slr), never the joined ones of content/bank.json.
//   node dev/games/yoruba/unwell/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/unwell/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, cut, k, s, line, row, sent, slr, prose, tells, moments, joined, grows, plain, block, known } = kit('unwell-forms.md');
const again = 'Touch it to do it again', look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
/** sentences to say or to recognise: [Yorùbá, English, what to notice] */
const says = (l) => `<div class="answer"><ul class="says-list">${l.map(([y, en, p]) => `<li>${prose(y.includes('[[') ? y : `{${y}}`)} <span>${en}</span>${p ? `<i>${prose(p)}</i>` : ''}</li>`).join('')}</ul></div>`;

const ME = k('mi_my', 'me', 'mi');
// ---- pictures in which the reader does something
const M = {
  hand: [{ pic: 'hand', act: 'Bring him over to her', undo: again, row: sent('c7257e12', 'Please, help me.', ['please', 'help', 'me', 'at hand']), p: ['To an older person, or to several people, you say: {Ẹ jọ̀wọ́, ẹ ràn mí lọ́wọ́.}'] }],
  call: [{ pic: 'call', act: 'Bring the ladder to the tree', undo: again, row: line('Ẹ gbà mí o', 'Help! Save me!', 'you', 'save', 'me', 'oh!'), p: ['{gbà} is to take hold of something, so you ask people to take you out of the danger. {ẹ} is “you” for several people, because you are calling everybody who can hear you.'] }],
  ask: [
    { t: 'In the morning', pic: 'ask', act: 'Pull the blanket down', undo: again, row: line('Kí ló ń ṣe ẹ́', 'What is the matter with you?', 'what', 'is it that', '-ing', 'does', 'you'), p: ['Mother asks a child, so she says {ẹ́}. Word for word, she asks what is doing something to her.'] },
    { t: 'At noon', pic: 'noon', act: 'Pull the sun up to noon', undo: again, row: slr('00295_01510746009', ['fever', 'is it that', '-ing', 'does', 'her', 'since morning']), p: ['Mother tells a neighbour what is wrong. {ibà} is a fever, and many people use the same word for malaria. The girl herself would say {Ibà ń ṣe mí}, “I have a fever”.'] }
  ],
  ball: [{ pic: 'ball', act: 'Roll the ball to him', undo: again, row: { ...slr('03034_01047522616', ['legs', '-ing', 'ache', 'me', 'oh', 'who', 'is it that', 'sent', 'me', 'on errand', 'ball', 'kicking']), en: 'Oh, my legs ache! Who sent me to play football?' }, p: ['{ro} is the ache that you have in your legs after a long day. Nobody really sent him: he played because he wanted to, and now he is sorry.'] }],
  month: [{ pic: 'month', act: 'Turn back the calendar', undo: again, row: slr('03349_00030437901', ['head', '-ing', 'breaks', 'me', 'since', 'month', 'second']), p: ['{oṣù} is “month”, and the second month is February. The time comes at the end, after the trouble.'] }],
  fall: [
    { t: 'A fall', pic: 'trip', act: 'Let him run', undo: again, row: slr('05223_01807961868', ['child', 'big brother', 'Kofí', 'fell']), p: ['{ṣubú} is “to fall”. Of yourself you can say {Mo yọ̀ ṣubú}, “I slipped and fell”.'] },
    { t: 'Hot oil', pic: 'oil', act: 'Put the meat into the oil', undo: again, row: slr('01208_00990579992', ['oil', 'hot', 'shot', 'onto', 'me', 'time', 'that', 'we', '-ing', 'fried', 'meat']), p: ['The sentence begins with what burnt you, {òróró gbígbóná}, “hot oil”. What you were doing comes second.'] }
  ],
  plaster: [{ pic: 'plaster', act: 'Put the plaster on his knee', undo: again, row: slr('02484_01983019780', ['do not', 'let', 'it', 'hurt', 'me']), p: ['{kó} is {kí ó} said quickly. He is asking for care, so you can say this to a nurse or to anybody who touches the sore place.'] }],
  doctor: [
    { t: 'You are called in', pic: 'room', act: 'Bring her to the doctor', undo: again, row: { ...slr('03397_01759774370', ['doctor', 'says', 'that', 'you', 'come', 'into', 'room', 'for tests']), en: 'The doctor says: come into the examination room.' }, p: ['{ní kí} tells you that an instruction is coming. What you should do stands right after it: come into the examination room.'] },
    { t: 'The injections', pic: 'three', act: 'Put on the three plasters', undo: again, row: slr('03034_00981265646', ['needle', 'three', 'is it that', 'she', 'received', 'to', 'arm', 'her']), p: ['{abẹ́rẹ́} is a needle, and so also an injection. {gbà} is “to receive”: in Yorùbá you receive an injection.'] },
    { t: 'In the evening', pic: 'still', act: 'Pull the sun down', undo: again, row: slr('01208_00694899898', ['face', 'needle', 'the', 'still', '-ing', 'hurts', 'her']), p: ['{ṣì} is “still”. The face of the needle is the place where the needle went in. You can say this if the arm hurts for longer than you expected.'] }
  ],
  buy: [{ pic: 'buy', act: 'Put the money on the counter', undo: again, row: slr('01208_01702841608', ['I', 'want', 'buy', 'medicine']), p: ['With {Mo fẹ́ ra} you can buy anything else too. Change only the last word.'] }],
  times: [
    { t: 'Two times', pic: 'twice', act: 'Pull the sun across the day', undo: again, row: line('lẹ́ẹ̀mejì lójúmọ́', 'twice a day', 'two times', 'in a day'), p: ['{mejì}, “two”, is at the end of the first word.'] },
    { t: 'Three times', pic: 'thrice', act: 'Pull the sun across the day', undo: again, row: line('lẹ́ẹ̀mẹ́ta lójúmọ́', 'three times a day', 'three times', 'in a day'), p: ['Here it ends in {mẹ́ta}, “three”. {lójúmọ́} is the same in both.'] }
  ],
  toilet: [{ pic: 'toilet', act: 'Bring him to the door', undo: again, row: slr('07505_00535928257', ['they', 'are', 'in the house', 'for toilet']), p: ['{wọ́n} can be several people, or one older person whom you respect. <a href="../family-words/#part-3">The lesson about family says more about this.</a>'] }],
  baby: [
    { t: 'The birth', pic: 'born', act: 'Pull the curtain open', undo: again, row: line('Ẹ kú ewu ọmọ', 'I am glad that you came safely through the birth.', 'you', 'greetings', 'danger', 'child'), p: ['A birth is dangerous, and the mother has come safely through it. You greet her for that. To others you can say: [[Arómáṣọdún bímọ ọkùnrin làǹtilanti.|slr:01208_00753509488]] “Arómáṣọdún had a big baby boy.” {bímọ} is “to give birth”, and you can hear {ọmọ}, “child”, at the end of it.'] },
    { t: 'The first tooth', pic: 'tooth', act: 'Tickle the baby', undo: again, row: slr('03034_01434705197', ['child', 'my', 'has', 'reached', 'month', 'eight', 'and he', 'also', 'has', 'tooth', 'one']), p: ['You can say the first half to a nurse who asks how old the child is. Then change the number.'] }
  ],
  aids: [
    { t: 'Glasses', pic: 'glasses', act: 'Put her glasses on', undo: again, row: line('Gbé dígí ẹ sójú', 'Put on your glasses,', 'lift', k('digi_mirror', 'glasses', 'dígí'), 'your', 'to eyes'), then: line('kí o lè kà á dáadáa', 'so that you can read it well.', 'so that', 'you', 'can', 'read', 'it', 'well'), p: ['{dígí} is glass, a mirror or a pair of glasses.'] },
    { t: 'A stick', pic: 'stick', act: 'Give him his stick', undo: again, row: slr('07049_01316255284', ['father', 'elder', 'has', 'passed', 'at', 'eighty', 'years']), p: ['{ọ̀pá} is a stick, and he leans on it when he walks. In the sentence {lé} is “to be more than”. {ní} and the number come after it, so you can say anybody’s age in this way if you don’t know it exactly.'] },
    { t: 'A wheelchair', pic: 'wheels', act: 'Let her go to her friend', undo: again, row: { ...line('àga onítáyà', 'a wheelchair', k('aga_chair', 'chair', 'àga'), 'that has wheels') }, p: ['{oní} is “one that has”, and {onítáyà} is one that has tyres. So the word says what kind of chair it is.'] }
  ]
};
// ---- the boy, and the places where it can hurt
const at = (en, yo, ...g) => line(yo, en, ...g);
const SORE = {
  head: at('I have a headache.', 'Orí ń fọ́ mi', k('ori_head', 'head', 'Orí'), '-ing', 'breaks', { ...ME, say: undefined }), ear: at('My ear hurts.', 'Etí ń dùn mí', k('eti_ear', 'ear', 'Etí'), '-ing', 'hurts', 'me'), tooth: at('My tooth hurts.', 'Eyín ń dùn mí', k('eyin_tooth', 'tooth', 'Eyín'), '-ing', 'hurts', 'me'),
  throat: at('My throat hurts.', 'Ọ̀nà ọ̀fun ń dùn mí', 'way', 'of the throat', '-ing', 'hurts', 'me'), chest: at('My chest hurts.', 'Àyà ń dùn mí', 'chest', '-ing', 'hurts', 'me'), belly: slr('08421_01276850983', ['inside', '-ing', 'aches', 'me', 'oh']), back: at('My back aches.', 'Ẹ̀yìn ń ro mí', k('eyin_back', 'back', 'Ẹ̀yìn'), '-ing', 'aches', 'me'),
  knee: sent('b4b933f9', 'My knee hurts.', ['knee', 'my', '-ing', 'hurts', 'me']), leg: at('My legs ache.', 'Ẹsẹ̀ ń ro mí', k('ese_leg', 'leg', 'Ẹsẹ̀'), '-ing', 'ache', 'me')
};
for (const r of Object.values(SORE)) for (const w of r.words) if (w.say === undefined) delete w.say;
// ---- practice: somebody says what is wrong, and the reader shows where or what. All of it is recorded. say: [sound, English, where]
const q = (key, id, yes, en) => { prose(`[[${SAY[id]?.yo ?? ''}|${id}]]`); return { key, say: id, yo: SAY[id].yo, en: en ?? SAY[id].en, yes }; };
slr('03034_01157942821', ['boil', 'caught', 'me', 'under', 'ear']); slr('05223_00254808948', ['blood', '-ing', 'comes out', 'at', 'ear', 'your']); slr('00295_01551962061', ['Kọ́lá', 'has', 'used', 'foot', 'pierced', 'nail']);
const FIND = [
  q('knee', 'ex:b4b933f9', 'You heard {orúnkún}, the knee.', 'My knee hurts.'), q('belly', 'slr:08421_01276850983', '{inú} is the inside, and so the stomach too.'), q('head', 'slr:03349_00030437901', '{orí} is the head. {láti oṣù kejì} says since when.'),
  q('leg', 'slr:03034_01047522616', '{ẹsẹ̀} is the leg or the foot.'), q('ear', 'slr:03034_01157942821', '{lábẹ́ etí} is “under the ear”.'), q('pan', 'slr:01208_00990579992', '{òróró gbígbóná} is hot oil, so it came out of the pan.'),
  q('nail', 'slr:00295_01551962061', '{ìṣó} is a nail.'), q('box', 'slr:01208_01702841608', '{oògùn} is medicine.')
];
const HISTORY = {
  since: joined(s('látàárọ̀', 'since this morning'), [s('láti', 'since'), s('àárọ̀', 'morning')], 'The “i” of {láti} is lost when the two words meet.'),
  wound: joined(s('gbọgbẹ́', 'be wounded'), [s('gbà', 'receive'), s('ọgbẹ́', 'wound')], '“To be wounded” is to receive a wound. The “à” of {gbà} is lost when the two words meet.')
};
const PAGE = [
  { part: 1, h: 'Help, now', p: ['You are in danger and nobody has seen you yet. Shout this, so that everybody near you comes:'] },
  { id: 'call', at: [moments('call', M.call)], after: ['Somebody who comes may ask you: [[Báwo ni mo ṣe lè ràn ọ́ lọ́wọ́?|ex:5f1d993d]] “How can I help you?” When it is over, you can thank them: [[Ẹ ṣé fún ìrànlọ́wọ́ yín.|ex:554f914f]] “Thank you for your help.”', 'People also use {gbà} when they tell the story later: [[Jùwọ́n ló gbà mí sílẹ̀ nígbà tí wàhálà pọ̀ fún mi.|slr:00295_00278884696]] “It was Jùwọ́n who saved me when I had a lot of trouble.”'] },
  { id: 'who', h: 'Who should come?', before: ['If you telephone somebody, or a neighbour telephones for you, say which help you need. {pe} is “to call”, and the one you call comes after it.'], at: [says([['pe ọkọ̀ áńbúláǹsì', 'to call an ambulance', '{ọkọ̀} is a vehicle.'], ['pe ọlọ́pàá', 'to call the police'], ['[[ọkọ̀ panápaná|kit:oko_panapana_firetruck]]', 'fire engine', 'Its name has {ọkọ̀} in it too.'], ['pàjáwìrì', 'emergency'], ['Mi ò lè mí dáadáa.', 'I can’t breathe well.'], ['Wọ́n gbé mi lọ sílé ìwòsàn.', 'They took me to the hospital.', 'You need this one afterwards, when you tell your family where you are.']])] },

  { part: 2, h: 'What is the matter?', p: ['Your child stays in bed and does not want to eat. You ask her what is wrong.'] },
  { id: 'ask', at: [moments('ask', M.ask)], after: ['Because the question asks what is doing something to her, the answer names the trouble first. The person who has it comes last.', 'When somebody has told you what is wrong, say [[pẹ̀lẹ́|kit:pele_sorry]] to a child or a friend, and {ẹ pẹ̀lẹ́} to an older person. It means that you are sorry for them. <a href="../feelings/#sorry">Yorùbá has another “sorry” for something that you did wrong.</a>'] },
  { id: 'verbs', h: 'Each trouble has its verb', before: ['With a fever the verb is {ṣe}, “to do”. Some other troubles have a verb of their own, so learn the trouble and its verb together.'], at: [says([['Ibà ń ṣe mí.', 'I have a fever.', 'A fever is doing me.'], ['Ọ̀fìnkìn ń ṣe mí.', 'I have a cold.', 'The verb is the same as with a fever.'], ['Èébì ń gbé mi.', 'I feel sick.', '{èébì} is vomit, and it is lifting you.'], ['Òòyì ń kọ́ mi.', 'I feel dizzy.', '{òòyì} is dizziness.'], ['Inú ń lọ́ mi.', 'I have stomach cramps.', 'The inside is twisting me.'], ['Gbogbo ara ń ro mí.', 'My whole body aches.', '{gbogbo ara} is the whole body.']])], after: ['To speak about somebody else, put that person in the place of “me”: [[Èébì ń gbé ìyá olóyún yẹn.|slr:08784_01032591250]] “That pregnant woman feels sick.”', 'With a cough it is the person who does something, so the person comes first: {Mò ń húkọ́}, “I am coughing”. Somebody who hears you may say: [[Ikọ́ burúkú wo ni ò ń wú báyìí?|slr:00295_01271831382]] “What a bad cough you have!”'] },
  { id: 'where', h: 'Where does it hurt?', before: ['If one part of your body hurts, name that part first. {dùn}, “to hurt”, goes with almost every part, so use it when you know no other verb. {ro} is for an ache, and {fọ́}, “to break”, is for the head. Touch a place on the boy, and he says that it hurts there.'], at: [look('sore', 'role="group" aria-label="A boy, and nine places where it can hurt"'), tells('sore-tells', Object.entries(SORE).map(([key, r]) => ({ key, rows: [r] })))], after: ['You may add {mi}, “my”, after the part, as in the sentence about the knee. <a href="../body/#part-1">You can find the names of all the other parts in the lesson about the body.</a>', 'If your neck is stiff in the morning, you can say: [[Mo ti sùn lé ọrùn mi.|slr:08784_00515252578]] “I have slept on my neck.”'] },
  { id: 'ball', before: ['You can also say how you got the ache. This boy blames somebody else for his:'], at: [moments('ball', M.ball)] },
  { id: 'since', h: 'Since when?', before: ['A nurse needs to know how long you have been ill. {láti} is “since”, and the time comes after it.'], at: [moments('month', M.month), grows(HISTORY, 'since')], after: ['If you say the two words slowly, you can hear both of them: [[Mo ò tíì wẹ̀ láti àárọ̀.|slr:07508_00574923742]] “I have not washed since this morning.”'] },
  { id: 'well', h: 'Not well, and well again', before: ['If you do not know what is wrong, you can still say that you are not well. {ara} is the body, and {yá} says that it is well.'], at: [says([['Ara mi ò yá.', 'I am not well.'], ['[[Ara mi yá dáadáa.|ex:d2447a76]]', 'I am very well.', 'Without {ò}, “not”, it says the opposite. You need it when somebody asks about you after the illness.'], ['[[Ojú rẹ̀ funfun, ó dà bí ẹni tí ara ẹ̀ kò yá.|slr:08784_01503898276]]', 'His face is pale. He looks like somebody who is not well.', 'You say this about another person. {kò yá} is the longer form of {ò yá}.']])] },

  { part: 3, h: 'A cut, a burn, a fall', p: ['Somebody has been hurt, and whoever comes will ask what happened. Say it in one short sentence.'] },
  { id: 'fall', at: [moments('fall', M.fall)], after: ['A fire that burns somebody has the verb {jó}: {iná jó}, and then the person. <a href="../cooking/">There is more about frying and hot oil in the lesson about cooking.</a>'] },
  { id: 'ow', h: 'It hurts, and it is bleeding', before: ['Next, say what you feel and what you can see. For blood, name it first, then say {ń yọ}, “is coming out”. The place comes at the end, after {ní}, “at”.'], at: [says([['Yéè! Ó dùn mí!', 'Ow! It hurts!'], ['[[Ẹ̀jẹ̀ ń yọ ní etí ẹ.|slr:05223_00254808948]]', 'Blood is coming out of your ear.'], ['[[Ọyún ń yọ ní etí ẹ̀.|slr:02484_00173311565]]', 'Pus is coming out of her ear.', '{ọyún} is pus. The last word is low here: {ẹ̀} is “his” or “her”, and {ẹ} is “your”.'], ['[[Kọ́lá ti fi ẹsẹ̀ gún ìṣó.|slr:00295_01551962061]]', 'Kọ́lá has stepped on a nail.'], ['[[Eéwo mú mi lábẹ́ etí.|slr:03034_01157942821]]', 'I have a boil under my ear.']])] },
  { id: 'gentle', h: 'Somebody cleans the wound', before: ['Now somebody wants to touch the sore place. Ask them to be careful:'], at: [moments('plaster', M.plaster), grows(HISTORY, 'wound')], after: ['When the wound has closed, you say: {Ọgbẹ́ ti sàn.} “The wound has healed.” Sometimes it leaves a scar: [[Àpá kan wà lẹ́yìn ọrùn mi.|slr:08421_01458559247]] “There is a scar on the back of my neck.” Begin {àpá}, “scar”, low, because {apá} with a middle tone is the arm.', '<a href="../creatures/#part-1">What to say about a bite or a sting is in the lesson about animals.</a>'] },

  { part: 4, h: 'At the doctor’s', p: ['The girl still has her fever, so her mother takes her to the clinic. {lọ rí dókítà} is “go and see a doctor”. In the waiting room somebody will tell you what the doctor wants you to do.'] },
  { id: 'doctor', at: [moments('doctor', M.doctor)], after: ['You will hear {ní kí} in other instructions too: [[Dókítà ní kí wọ́n máa mu omi láàárọ̀ kùtùkùtù.|slr:02121_01620419686]] “The doctor says that they should drink water early in the morning.”'] },
  { id: 'receive', h: 'What you receive there', before: ['{gbà} goes with the medicine as well: [[Mo lọ sí ilé ìwòsàn láti gba oògùn.|ex:0005b2fd]] “I went to the hospital to get medicine.” These are the words for other things that a nurse may tell you about:'], at: [says([['àyẹ̀wò', 'a test', 'The room in the sentence above, {yàrá ìṣàyẹ̀wò}, is the room for tests.'], ['àyẹ̀wò ẹ̀jẹ̀', 'a blood test', '{ẹ̀jẹ̀} is blood.'], ['abẹ́rẹ́ àjẹsára', 'a vaccination', 'It begins with the needle.'], ['iṣẹ́ abẹ', 'an operation']])], after: ['If somebody has to stay, the family waits for this day: [[Èní ni màmá Kọ́ládé yóò fi ilé ìwòsàn sílẹ̀.|slr:00610_01102417881]] “Today is the day when Kọ́ládé’s mother will leave the hospital.”'] },

  { part: 5, h: 'Medicine', p: ['The doctor has written down a medicine, so mother and daughter go on to the pharmacy.'] },
  { id: 'buy', at: [moments('buy', M.buy)], after: ['The person behind the counter is the pharmacist, {apòògùn}. The name says what a pharmacist does: {a} is “one who”, {pò} is “to mix”, and {oògùn} is medicine.'] },
  { id: 'take', h: 'Use it, or drink it', before: ['To take a medicine is {lò}, “to use”. You can say it of every medicine. If the medicine is a drink, you can also say {mu}, “to drink”.'], at: [says([['[[Ṣara gírí kí o lo àwọn ògùn tí dókítà kọ fún ẹ.|slr:04310_00971636263]]', 'Be firm with yourself and take the medicines that the doctor wrote down for you.', 'The medicines are named right after the verb, so {lò} loses its low tone and becomes {lo}. <a href="../cooking/#part-2">The verbs for cooking change in the same way before the food.</a>'], ['[[Àbẹ̀kẹ́ mu àgbo títí tí ó fi fẹ́ bì.|slr:01208_01446619232]]', 'Àbẹ̀kẹ́ drank herbal medicine until she nearly threw up.', 'The verb is {mu}, because {àgbo} is a drink made from herbs.'], ['Oògùn yẹn mú mi sùn.', 'That medicine made me sleep.', 'Tell the doctor or the pharmacist what a medicine did to you.']])] },
  { id: 'times', h: 'How many times a day?', before: ['The doctor or the pharmacist tells you how much to take and how often. Listen for the number of times.'], at: [moments('times', M.times)], after: ['You can use these words for anything that you do again and again: [[A gbọ́dọ̀ máa fọ eyín wa lẹ́ẹ̀mejì lójúmọ́.|ex:465d0445]] “We must brush our teeth twice a day.” [[Ọ̀rẹ́ mi gbá bọ́ọ̀lù lẹ́ẹ̀mẹ́ta kó tó wọlé.|slr:04310_00631642349]] “My friend kicked the ball three times before it went in.”', 'Before you leave, repeat to the pharmacist what you have understood. If you are not sure, ask for it in a language that you know well.'] },

  { part: 6, h: 'Toilet and washing', p: ['You are at the clinic, or a guest in somebody’s house, and you need the toilet. You ask: {Níbo ni ilé ìgbọ̀nsẹ̀ wà?} “Where is the toilet?” If you find the door shut, you may hear this:'] },
  { id: 'toilet', at: [moments('toilet', M.toilet)] },
  { id: 'wash', h: 'Wash yourself, wash your feet', before: ['{wẹ̀} is to wash the whole body. {fọ} is to wash one part of it, or a thing. The bathroom is [[balùwẹ̀|kit:baluwe_bathroom]].'], at: [says([['[[Ọmọ náà ń lùwẹ̀.|ex:3c756096]]', 'The child is taking a bath.'], ['[[Lọ wẹ̀ kí o yé rùn.|slr:07049_01162914798]]', 'Go and wash, so that you stop smelling.', 'Say this only to your own child or a close friend.'], ['[[Màmá ní kí a máa fọ ẹsẹ̀ kí a tó bọ́ sórí ibùsùn.|slr:00295_00725663214]]', 'Mum says that we should wash our feet before we get into bed.', 'Mum gives her instruction with {ní kí}, as the doctor did.']])] },
  { id: 'period', h: 'Periods', before: ['A period is {nǹkan oṣù}, “the thing of the month”, and {ṣe nǹkan oṣù} is to have one.', 'If yours is late, you can say {Mi ò rí nǹkan oṣù mi}, “My period has not come”.'] },

  { part: 7, h: 'Pregnant, and a new baby', p: ['{oyún} is a pregnancy, and {aboyún} is a pregnant woman. A midwife is {agbẹ̀bí}. When the birth is near, people say that the mother will put down her load:'] },
  { id: 'load', at: [says([['[[Oyún náà ti pé oṣù mẹ́jọ, Ìyá Bọ́lá ò ní pẹ́ ja ẹrù náà kalẹ̀.|slr:03397_00754438846]]', 'The pregnancy has reached eight months. Bọ́lá’s mother will soon put the load down.', '{ẹrù} is a load that somebody carries. Here it is the baby.']])] },
  { id: 'baby', h: 'The baby is here', before: ['You count the months of a pregnancy and the months of a baby’s life in the same way: {ti pé oṣù mẹ́jọ}, “has reached eight months”. Look for it in the second sentence.'], at: [moments('baby', M.baby)], after: ['<a href="../greetings/#baby">In the lesson about greetings you can see who else is greeted when a baby is born.</a>'] },
  { id: 'care', h: 'Looking after the baby', before: ['A baby cannot say what is wrong, so you tell others what you see.'], at: [says([['[[Ọmọ ọwọ́ náà ń sunkún.|ex:9707499d]]', 'The baby is crying.', '{ọmọ ọwọ́} is a child of the hand, one that is still carried.'], ['[[Imú ọmọ ìkókó náà dọ̀tí.|slr:09697_00764365820]]', 'The baby’s nose is dirty.', '{ọmọ ìkókó} is another word for a baby.'], ['fún ọmọ lọ́mú', 'to breastfeed a child', '{fún} is “to give”.']])] },

  { part: 8, h: 'Seeing, hearing and moving', p: ['Many people use something that helps them to see, hear or move. To be polite, speak about what the person uses or needs.'] },
  { id: 'aids', at: [moments('aids', M.aids)] },
  { id: 'senses', h: 'If you don’t see or hear well', before: ['Tell people, so that they can speak louder or read something to you.'], at: [says([['Mi ò gbọ́ràn dáadáa.', 'I don’t hear well.'], ['Mi ò ríran dáadáa.', 'I don’t see well.', 'Only the verb is different: {gbọ́ràn} is “to hear”, and {ríran} is “to see”.'], ['ẹ̀rọ tí mo fi ń gbọ́ràn', 'my hearing aid', 'Word for word it is “the machine that I hear with”. If you don’t know the name of a thing, you can say in this way what you use it for.']])] },

  { part: 9, h: 'Practice: show what is wrong', p: ['You are the nurse. Somebody tells you what is wrong or what they need. Listen or read, and then touch the right place on the boy or the right thing beside him.'] },
  { id: 'find', at: ['<div class="answer"><p id="find-yo" lang="yo"></p><p class="goes"><button type="button" class="next" id="find-say">Hear it</button></p></div>', look('find', 'role="group" aria-label="A boy, a frying pan, a nail and a box of medicine"'), '<div class="answer find"><p id="find-says" aria-live="polite"></p><button type="button" class="next" id="find-next" hidden>Next</button></div>'] }
];
const HEAR = ([yo, en, id]) => { const w = id ? k(id, en, yo) : s(yo, en); return `<li>${prose(w.say ? `[[${yo}|kit:${id}]]` : `{${yo}}`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map(HEAR).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>The words in a list</h2></div>
<div class="names">
${list('People and places', [['dókítà', 'doctor'], ['nọ́ọ̀sì', 'nurse'], ['apòògùn', 'pharmacist'], ['agbẹ̀bí', 'midwife'], ['dókítà eyín', 'dentist'], ['aláìsàn', 'patient'], ['ilé ìwòsàn', 'hospital'], ['ilé ìgbọ̀nsẹ̀', 'toilet'], ['balùwẹ̀', 'bathroom', 'baluwe_bathroom']])}
${list('What is wrong', [['ibà', 'fever, malaria'], ['ikọ́', 'cough'], ['ọ̀fìnkìn', 'a cold'], ['èébì', 'vomit'], ['òòyì', 'dizziness'], ['ọgbẹ́', 'wound'], ['ẹ̀jẹ̀', 'blood'], ['ṣubú', 'to fall', 'subu_to_fall'], ['dùn', 'to hurt']])}
${list('What helps', [['oògùn', 'medicine'], ['àgbo', 'a drink made from herbs'], ['abẹ́rẹ́', 'needle, injection'], ['àyẹ̀wò', 'test'], ['dígí', 'glasses', 'digi_mirror'], ['ọ̀pá', 'stick'], ['àga onítáyà', 'wheelchair'], ['pẹ̀lẹ́', 'sorry, said to somebody in pain', 'pele_sorry']])}
</div>
</section>`;
const TOC = [['Help, now', 'Shout, and say who should come.', 'Help'], ['What is the matter?', 'A fever, a cough, dizzy; where it hurts, and since when.', 'Ill'], ['A cut, a burn, a fall', 'What happened, and “Don’t let it hurt me”.', 'Hurt'], ['At the doctor’s', 'What you are told to do, a test, an injection.', 'Clinic'], ['Medicine', 'Buy it, take it, and how many times a day.', 'Pills'], ['Toilet and washing', 'Where it is, and the word for a period.', 'Toilet'], ['Pregnant, and a new baby', 'Counting the months, and greeting the mother.', 'Baby'], ['Seeing, hearing and moving', 'Glasses, a hearing aid, a stick, a wheelchair.', 'Aids'], ['Practice: show what is wrong', 'Somebody tells you, and you find it.', 'Try it']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'unwell/', title = 'Ill or hurt in Yorùbá: what to say';
const desc = 'Please help me is Jọ̀wọ́, ràn mí lọ́wọ́ in Yorùbá. Say what hurts and since when, understand the doctor, and buy medicine, with many recorded sentences.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ràn mí lọ́wọ́', 'Kí ló ń ṣe ẹ́', 'ibà', 'dùn', 'dókítà', 'abẹ́rẹ́', 'oògùn'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Ill or hurt', item: url }] }];
const first = moments('hand', M.hand), parts = PAGE.map(block).join('\n');
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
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
<p>${prose('[[Jọ̀wọ́, ràn mí lọ́wọ́.|ex:c7257e12]]')} Please, help me.</p>
<p>${prose('{Ẹ gbà mí o!}')} Help! Save me!</p>
<p>${prose('{Ara mi ò yá.}')} I am not well.</p>
</section>
<div class="first-wall" id="now">${first}</div>
<section class="part" id="more">
<div class="answer opening"><h2>Find what you need</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${prose(b)}</li>`).join('\n')}
</ol></div>
${parts}
</section>
${names}
<div class="answer"><p class="quiet">This lesson teaches words and gives no medical advice. In an emergency, call the emergency number of the country where you are.</p>
<p class="quiet">Many of the sentences were recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours. The other sentences are from Wiktionary, from courses of the universities of Wisconsin and Georgia, from the textbook Yorùbá Yé Mi and from translated magazines.</p></div>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../body/">Body parts in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../creatures/">Animals in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const bare = ({ p, t, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, sore: SORE, find: FIND.map((f) => ({ ...f, yes: f.yes.replace(/[{}]/g, '') })), moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/unwell/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

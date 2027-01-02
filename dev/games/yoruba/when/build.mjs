// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/when-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/when/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/when/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, sent, prose, moments, tells, joined, grows, plain, block, known } = kit('when-forms.md');
const again = 'Touch it to see it again', to = k('si_toward', 'to', 'sí');
const ASK = line('Ṣé o ti jẹun', 'Have you eaten?', 'question', 'you', 'done', 'eat');
const M = {
  // three children at one pot: the three answers are seen together (Plates in page.js). light: which board is the small word
  eaten: [
    { ms: 1900, light: 1, row: sent('7c099fec', 'I have eaten.', ['I', 'done', 'eat']), p: 'When Grandma hears {Mo ti jẹun}, I have eaten, she covers the pot and puts the plate away.' },
    { ms: 1700, light: 1, row: line('Mò ń jẹun', 'I am eating.', 'I', '-ing', 'eat'), p: 'When she hears {Mò ń jẹun}, I am eating, she lowers the ladle and waits. This child may want more in a moment.' },
    { ms: 2000, light: 2, row: line('Mi ò tíì jẹun', 'I haven’t eaten yet.', 'I', 'not', 'yet', 'eat'), p: 'When she hears {Mi ò tíì jẹun}, I haven’t eaten yet, she fills the plate.' }
  ],
  night: [{ pic: 'night', undo: again, beats: [
    { act: 'Let him in', ms: 2000, row: line('Ìjàpá lọ sí oko àna rẹ̀', 'Tortoise went to his father-in-law’s farm.', 'Tortoise', 'go', 'to', 'farm', 'father-in-law', 'his') },
    { act: 'Dig up a yam', ms: 2600, row: line('Ó jí iṣu', 'He stole yams.', 'he', 'steal', 'yam') },
    { act: 'Light the lamp', ms: 1800, row: sent('c75741e1', 'We caught the thief.', ['we', 'catch', 'thief', 'the']) }] }],
  news: [
    { t: 'New shoes', pic: 'bought', act: 'Put on the new shoes', undo: again, row: sent('821658f5', 'I bought new shoes.', ['I', 'buy', 'shoe', 'new']), p: ['The buying is done, so the listener looks down at once to see the shoes.'] },
    { t: 'Father', pic: 'home', act: 'Bring Father home', undo: again, row: sent('e5e8300a', 'Father came home in the evening.', ['Father', 'arrive', 'home', 'in', 'evening']), p: ['He has arrived, so the listener takes his bag.'] }
  ],
  morning: [{ pic: 'morning', undo: again, beats: [
    { act: 'Let the people come', ms: 2800, row: line('Wọ́n ń lọ sóko', 'They are going to the farm.', 'they', '-ing', 'go', 'to the farm') },
    { act: 'Ask what he did', ms: 900, row: line('Kí ni Ìjàpá ṣe', 'What did Tortoise do?', 'what', 'is it', 'Tortoise', 'do') },
    { act: 'Hear the answer', ms: 900, row: line('Ó jí iṣu', 'He stole yams.', 'he', 'steal', 'yam') },
    { act: 'Hear what she tells Tortoise', ms: 900, row: sent('5b168451', 'Don’t take what is not yours.', ['don’t', 'do', 'take', 'thing', 'that', 'not', '', 'is', 'yours']) }] }],
  busy: [
    { t: 'In the pot', pic: 'cooks', act: 'Stir the pot', undo: again, row: sent('d81ce32f', 'My mother is cooking rice for us.', ['mother', 'my', '-ing', 'cook', 'rice', 'for', 'us']), p: ['The cooking is not over, so there is nothing to eat yet. The boy sits down at the table and waits.'] },
    { t: 'On the phone', pic: 'phones', act: 'Come in with a question', undo: again, row: sent('cc0a18a6', 'Father is talking on the phone.', ['Father', '-ing', 'talk', 'on', 'phone']), p: ['Father has not finished talking. The girl was about to shout, but now she covers her mouth.'] },
    { t: 'I’m coming!', pic: 'calls', act: 'Answer your mother', undo: again, row: line('Mò ń bọ̀', 'I’m coming!', 'I', '-ing', 'come'), p: ['He is not there yet, but he is on his way. So his mother stops calling.'] }
  ],
  dog: [
    { t: 'Tonight', pic: 'barks', act: 'Make the dog bark', undo: again, row: line('Ajá náà ń gbó', 'The dog is barking.', 'dog', 'the', '-ing', 'bark'), p: ['With {ń} alone, the dog is barking at this moment. Somebody may be at the gate, so the boy gets up and lights the lamp.'] },
    { t: 'Every night', pic: 'always', act: 'Make the dog bark', undo: again, row: sent('a8d2c7a3', 'The dog always barks at night.', ['dog', 'the', 'always', '', 'bark', 'in', 'night']), p: ['With {máa ń}, the dog does it every night. The boy knows that, so he turns over and goes on sleeping.'] }
  ],
  noon: [{ pic: 'noon', undo: again, beats: [
    { act: 'Hear a promise', ms: 1600, row: line('Màá gbin iṣu lọ́la', 'I will plant yams tomorrow.', 'I will', 'plant', 'yam', 'tomorrow') },
    { act: 'Hear another promise', ms: 1800, row: line('Mi ò ní jí iṣu mọ́', 'I won’t steal yams any more.', 'I', 'not', 'will', 'steal', 'yam', 'any more') }] }],
  count: [
    { t: 'The market', pic: 'list', act: 'Open the list', undo: again, row: sent('463df2e7', 'I will go to the market tomorrow.', ['I will', 'go', 'to', 'market', 'tomorrow']), p: ['His aunt expects him to go, so she has a list ready for him.'] },
    { t: 'Father', pic: 'window', act: 'Tell the children', undo: again, row: line('Bàbá yín ò ní pẹ́ dé o', 'Your father won’t be long.', 'father', 'your', 'not', 'will', 'be late', 'arrive', ''), p: ['{ò ní} is the “won’t” again, this time about Father. The children now expect him soon, so they stop asking and go back to their game.'] }
  ],
  drink: [{ pic: 'pour', undo: again, beats: [
    { act: 'Pour up to the line', ms: 1900, row: line('ó tó', 'That’s enough.', 'it', 'is enough') },
    { act: 'Go on pouring', ms: 1900, row: { en: 'It was enough already!', words: [['ó', 'it'], ['ti', 'already'], ['tó', 'is enough']].map(([yo, en]) => s(yo, en)), say: k('o_ti_to_enough', '', 'ó ti tó').say } }] }],
  evening: [{ pic: 'evening', undo: again, beats: [
    { act: 'Let the sun go down', ms: 2400, row: sent('734fb10b', 'The sun has set.', ['sun', 'done', 'go in']) },
    { act: 'Let the people come back', ms: 2800, row: line('Wọ́n ń bọ̀ láti oko', 'They are coming back from the farm.', 'they', '-ing', 'come', 'from', 'farm') },
    { act: 'Hear what they ask the old man', ms: 900, row: line('Ẹ ò tíì tú Ìjàpá sílẹ̀', 'You haven’t let Tortoise go yet?', 'you', 'not', 'yet', 'untie', 'Tortoise', 'down') },
    { act: 'Hear all of them', ms: 900, row: { en: 'That’s enough!', words: [['ó', 'it'], ['ti', 'already'], ['tó', 'is enough']].map(([yo, en]) => s(yo, en)), say: k('o_ti_to_enough', '', 'ó ti tó').say } }] }],
  waiting: [
    { t: 'The market', pic: 'sellers', act: 'Sit down', undo: again, row: line('Àwọn ọlọ́jà ò tíì dé', 'The market sellers haven’t come yet.', 'the', 'sellers', 'not', 'yet', 'arrive'), p: ['The sellers are expected, so the customer sits down and waits.'] }
  ],
  ready: [
    { t: 'Dinner', pic: 'dinner', act: 'Put the food on the table', undo: again, row: sent('63c7eb11', 'Mummy has prepared dinner.', ['Mummy', 'done', 'prepare', 'food', 'evening']), p: ['The cooking is done, so everybody can sit down.'] },
    { t: 'Hot water', pic: 'hot', act: 'Go and wash', undo: again, row: sent('fd59f124', 'The water is hot now.', ['water', 'the', 'done', 'be hot']), p: ['The water was cold before, and he was waiting for it. Now it has become hot, so he can wash.'] }
  ],
  dark: [{ pic: 'dark', undo: again, beats: [
    { act: 'Hold the light to Tortoise', ms: 1500, row: line('Àlọ ti alábaun', 'The way there belongs to Tortoise.', 'way there', 'of', 'Tortoise') },
    { act: 'Hold the light to his father-in-law', ms: 1700, row: line('àbọ̀ ti àna-a rẹ̀', 'The way back belongs to his father-in-law.', 'way back', 'of', 'father-in-law', 'his') }] }],
  moon: [{ pic: 'moon', act: 'Let the dog howl', undo: again, row: line('Òkìkí ajá kì í pa oṣù', 'A dog’s howling never kills the moon.', 'noise', 'dog', 'not', 'ever', 'kill', 'moon'), p: [] }]
};
const BOTH = [line('Ó jí iṣu', 'He stole yams.', 'he', 'steal', 'yam'), line('Ẹ ò tíì tú Ìjàpá sílẹ̀', 'You haven’t let Tortoise go yet?', 'you', 'not', 'yet', 'untie', 'Tortoise', 'down')];
const GROWN = { soko: joined(s('sóko', 'to the farm'), [to, s('oko', 'farm')], 'People run {sí} and {oko} together when they say that somebody is going to the farm. The “í” of {sí} drops out, and its high tone moves to the “o”.') };
/** one picture in which several things happen, one after another */
const tale = (key) => { const l = M[key]; return `<div class="moments" id="m-${key}"><div class="look" data-scene="tale" data-key="${key}"></div>\n${tells('t-' + key, l.map((m) => ({ ...m, rows: m.beats.map((b) => b.row) })))}</div>`; };
const P = (...t) => t.map((x) => `<p>${prose(x)}</p>`).join('\n'), text = (...t) => `<div class="answer">${P(...t)}</div>`;
/** who is right? The reader says so twice, and may change both at the end */
const judge = (when, ask, after = '', end = '') => `<div class="answer judge${end}" data-when="${when}"><p class="ask">${ask}</p><div class="answers"><button type="button" value="tied" aria-pressed="false">He deserves it</button><button type="button" value="go" aria-pressed="false">Let him go</button></div>${after ? `<div class="after" aria-live="polite">${after}</div>` : ''}</div>`;
// ---- the table. Each small word, what it tells you, one sentence with it and one with its "no"
const TABLE = [
  ['nothing in front', 'It happened.', ['[[Mo parí iṣẹ́ mi ní àkókò.|ex:22a3e344]]', 'I finished my work on time.'], ['[[Kò lọ sí ilé-ẹ̀kọ́ lónìí.|ex:2a12f378]]', 'She did not go to school today.']],
  ['nothing in front', 'It is so now.', ['[[Mo fẹ́ jẹun.|ex:0235b1d2]]', 'I want to eat.'], ['[[Kò fẹ́ jẹun.|ex:05cee2e2]]', 'He does not want to eat.']],
  ['{ń}', 'It has begun and is not over.', ['[[Ọmọ náà ń ṣeré.|ex:253c485a]]', 'The child is playing.'], ['{Mi ò ṣiṣẹ́ lónìí.}', 'I am not working today.']],
  ['{ti}', 'It is done, or it has become so.', ['[[Mo ti jẹun.|ex:7c099fec]]', 'I have eaten.'], ['{Mi ò tíì jẹun.}', 'I haven’t eaten yet.']],
  ['{màá}, {wàá}, {máa}, {yóò}', 'You can expect it.', ['[[Màá lọ sí ọjà lọ́la.|ex:463df2e7]]', 'I will go to the market tomorrow.'], ['[[Mi ò ní lọ sí ọjà ní ọ̀la.|ex:e01b39cc]]', 'I will not go to the market tomorrow.']],
  ['{máa ń}', 'It happens again and again.', ['[[A máa ń gbàdúrà lálẹ́.|ex:b2cf8d30]]', 'We usually pray at night.'], ['{N kì í mu ògì.}', 'I don’t drink pap.']]
];
const cell = ([yo, en]) => `<td>${prose(yo)}<br>${en}</td>`, table = `<div class="answer"><table class="small-words"><thead><tr><th>You say</th><th>When you say no</th></tr></thead>${TABLE.map(([w, tells, yes, no]) => `<tbody><tr><th colspan="2" scope="rowgroup"><b>${prose(w)}</b> ${tells}</th></tr><tr>${cell(yes)}${cell(no)}</tr></tbody>`).join('\n')}</table></div>`;
const PAGE = [
  { part: 1, h: 'Night: what happened', p: ['Tortoise was married, and his wife’s father had a farm with good yams.'] },
  { id: 'night', at: [tale('night')], after: ['The man whom Tortoise had robbed was his own father-in-law, {àna}. Take care with the tones of this word, low and then middle. With a high second syllable it is {àná}, “yesterday”.', 'The father-in-law was an old man. He tied Tortoise up beside the path that everybody takes to the farms, and left him there. So in the morning everybody would see the thief.'] },
  { id: 'told', h: 'When you are telling what happened, the verb needs nothing in front of it', before: ['The story has three verbs so far: {lọ}, “to go”, {jí}, “to steal”, and {mú}, “to catch”. None of them has a small word in front of it, because the story only tells what was done. You can tell your own news in the same way:'], at: [moments('news', M.news)], after: ['The verb does not say on which day it happened. If that matters, you add the day, and the verb stays as it is: [[Mo lọ kí àbúrò bàbá obìnrin mi lánàá.|ex:567b87e3]] “I went to greet my father’s younger sister yesterday.” <a href="../days/">The lesson about days has the other words that you can add.</a>'] },
  { id: 'so', h: 'Something that is so is so now', before: ['Some verbs do not tell of anything that was done. Without a small word, they say how things are now: [[Mo mọ̀ ọ́n dáadáa.|ex:d708b80d]] “I know him very well.”', 'Knowing somebody is not a thing that you do and finish, so it cannot be over like the buying of the shoes. The same is true of wanting, of having, and of what something is like:', '[[Mo fẹ́ jẹun.|ex:0235b1d2]] I want to eat.<br>[[Mo ní ajá kékeré kan.|ex:3db20d05]] I have a little dog.<br>[[Yàrá mi tóbi.|ex:763eacc0]] My room is big. <a href="../describing/">{tóbi} is “to be big”, so there is no word for “is”.</a>', 'So when a verb has no small word, think of what it means. If it is something that people do, it has happened. If it is something that is so, it is so now.'], q: 'The story is a Yorùbá folktale, retold from a note in Oyekan Owomoyela’s Yoruba Proverbs (2005). The note tells it in English in three sentences. What the people say here is ours, except for the proverbs in part 5. So are the hut and the lamp.' },

  { part: 2, h: 'Morning: what is going on', p: ['The people who live here go to their farms early in the morning. The path takes them past Tortoise, so they stop.'] },
  { id: 'morning', at: [tale('morning'), judge('morning', 'You are on the path too. What do you think?', `<p data-if="tied">In the story people say the same as you: the father-in-law is right. They pick up their hoes and go on to work.</p><p data-if="go">In the story people say that the father-in-law is right. They pick up their hoes and go on to work. One woman looks back at Tortoise.</p>`)] },
  { id: 'begun', h: '{ń} says that it has begun and is not over', before: ['At the beginning you heard {Wọ́n ń lọ sóko}. The people are on the way, with hoes on their shoulders. Without {ń} it would be {Wọ́n lọ sóko}, and that tells you that they went to the farm. So {ń} says that the going has begun and is not over.', 'The last word, {sóko}, is made of two words:'], at: [grows(GROWN, 'soko')], after: ['When you hear {ń}, you know that somebody is in the middle of something. So you can wait for them, or leave them alone:'] },
  { id: 'busy', at: [moments('busy', M.busy)], after: ['Grown-ups say {Mò ń bọ̀} as well, even when they are leaving the room. They mean that they will be back in a moment. People who grew up with Nigerian English say “I’m coming” in the same way.', 'If you are out, somebody may ask you to bring something on your way back: {Ra àgbálùmọ́ fún mi tí o bá ń bọ̀.} “Buy me some àgbálùmọ́ when you are coming.” {àgbálùmọ́} is a sweet and sour orange fruit.'] },
  { id: 'then', h: 'It can be going on yesterday as well', before: ['So far, what was going on was going on now. But {ń} does not mean “now”, so you can also use it about yesterday: {Kí ló dé tò ń pè mí lánàá?} “Why were you calling me yesterday?”', 'Here {ń} says that the calling went on, and {lánàá} says that it was yesterday. English puts both into “were calling”. In Yorùbá you need a word for each.', 'Something can also go on for years: [[Ẹ̀gbọ́n bàbá obìnrin mi ń gbé ní Èkó.|ex:a30541f7]] <a href="../family-words/#part-4">“My father’s older sister</a> lives in Lagos.”'] },
  { id: 'again', h: 'The dog is barking, or the dog always barks', before: ['Some things do not go on all the time, but they happen again and again. For those you put {máa} in front of {ń}. The difference can decide whether you get out of bed:'], at: [moments('dog', M.dog)] },

  { part: 3, h: 'Midday: what you can count on', p: ['At midday everybody is at work on the farms, so the path is empty. The sun is overhead. Tortoise’s side of the post has no shade, but his father-in-law has moved his stool to the other side of the tree.', 'The book does not say what happened in these hours. But <a href="../creatures/#part-7">if you know Tortoise</a>, you can guess that he tried to talk the old man into letting him go. So we have given him two promises:'] },
  { id: 'noon', at: [tale('noon')], after: ['His father-in-law does not answer. He has to ask himself whether he can count on what a thief says.'] },
  { id: 'will', h: '{màá} tells people what to expect of you', before: ['In his first promise Tortoise said {màá}, “I will”. In the second he said {mi ò ní}, “I won’t”. With these words you tell people what they can expect, so they begin to make plans:'], at: [moments('count', M.count)], after: ['{màá} is only for “I”. “You will” is {wàá}: [[Tí o bá ṣiṣẹ́ takuntakun, wàá ṣàṣeyọrí.|ex:fdc5ba52]] “If you work hard, you will succeed.” {máa} is “will” too: [[Mo máa parí iṣẹ́ mi lálẹ́ yìí.|ex:5ff0c182]] “I will finish my work tonight.”', '{yóò} is “will” as well, but you find it mostly in writing and in proverbs: [[Òtítọ́ náà yóò hàn ní ọjọ́ kan.|ex:33997675]] “The truth will come out one day.”'] },
  { id: 'comfort', h: 'Comfort and good wishes', before: ['People also say “will” about things that nobody can promise. They do it to comfort somebody who is crying: [[Má sunkún, ohun gbogbo máa dára.|ex:08a5ef78]] “Don’t cry, everything will be fine.”', 'Nobody can know that. But it helps to hear it said as something that is going to happen. <a href="../feelings/#part-5">There are other kind things to say to somebody who is sad.</a>', 'A wish for a long life can be said in the same way: {Ẹ̀mí á ṣe púpọ̀ ọdún láyé.} An English speaker would say “may you live for many years”. In Yorùbá you say that it is going to happen: this life will spend many years in the world. <a href="../in-colour/#life">Another wish for a long life has grey hair in it.</a>'] },

  { part: 4, h: 'Evening: what is done and what is not yet done', p: ['In the evening the people on the path say that it is enough for today. You can understand this best with a drink, because you say it there too. {tó} is “to be enough”. When somebody is pouring for you, you say {ó tó} as soon as it reaches the right height.'] },
  { id: 'drink', at: [tale('drink')], after: ['He went on pouring, so you say {ó ti tó}. With {ti} in it, it means that it was enough already, and that he should have stopped.', 'Now go back to the path, where the sun is going down.'] },
  { id: 'evening', at: [tale('evening')], after: ['These are the people from this morning, and Tortoise is still tied up. So they say about the punishment what you said about the drink: {Ó ti tó}, it was enough already.', 'They are angry with the old man. But he is an elder, so they still say {ẹ} to him, and not {o}.'] },
  { id: 'judge2', at: [judge('evening', 'You are standing there again. What do you think now?', `<p>In the story people now say that the father-in-law is wrong. <span data-if="changed">This morning you said the other thing. So did they.</span></p>`)] },
  { id: 'both', h: 'Nothing was done between the two pictures', at: ['<div class="look" data-scene="both"></div>'], after: ['You may ask why the people changed their minds. The story tells of no second theft and no new punishment, and nobody has touched the rope.', 'What changed is the question that they ask. In the morning it was about what Tortoise had done: {Ó jí iṣu}, “he stole yams”. That is still true in the evening. But now they ask what his father-in-law has not yet done: {Ẹ ò tíì tú Ìjàpá sílẹ̀}, “you haven’t let Tortoise go yet”. He has done nothing since the morning, and that is exactly what they blame him for.'] },
  { id: 'notyet', h: '{tíì}: not yet, and somebody is waiting', before: ['The word that they blame him with is {tíì}, “yet”. {kò} or {ò} alone says that something did not happen. If you add {tíì}, you also say that you still expect it. So it is the right word when you are waiting for somebody:'], at: [moments('waiting', M.waiting)], after: ['In English you can say “the sellers haven’t come”, and nobody knows whether you still expect them. In Yorùbá you say {tíì} if you do.'] },
  { id: 'done', h: '{ti}: it is done, so now you can', before: ['When the thing that you were waiting for has happened, you say {ti}. Then something else can begin:'], at: [moments('ready', M.ready)], after: ['Very often you can say the same thing with {ti} or without it. {Bàbá dé ilé} and {Bàbá ti dé ilé} are both about a father who has come home. The first one only tells it as news. With {ti} you hear that somebody was waiting for him, or that he is there now and you can go and talk to him.', 'So do not put in {ti} every time you would say “have” in English. Put it in when somebody was waiting, or when something can begin now.'], q: 'The drink that is being poured is from E. C. Rowlands’ Teach Yourself Yoruba (1969). The sentences about the sellers, the father who won’t be long, the long life, the fruit and the calls yesterday were read aloud by speakers for the OpenSLR collection of Yorùbá (SLR86, CC BY-SA 4.0). The English is ours.' },

  { part: 5, h: 'The proverb that came out of it', p: ['It is dark now. The rope is still tied, so the people are still standing there. A proverb came out of this day:'] },
  { id: 'dark', at: [tale('dark')], after: ['{alábaun} is another name for Tortoise. {àlọ} is “the way there”, from {lọ}, “to go”, and {àbọ̀} is “the way back”, from {bọ̀}, “to come back”. You know both verbs from the path: {Wọ́n ń lọ} in the morning and {Wọ́n ń bọ̀} in the evening. So the proverb says that on the way to the farms the blame was Tortoise’s, and on the way home it was his father-in-law’s.', 'People use it about somebody who is in the right and then goes too far, as the old man did. A second proverb about the same day says how quickly that happens:'] },
  { id: 'second', verse: ['Ẹ̀bi alábaun kì í gbèé dẹ̀bi àna-a rẹ̀.', 'It never takes long for Tortoise’s guilt to become his father-in-law’s.'] },
  { id: 'never', h: '{kì í}: it never happens', before: ['The second proverb has {kì í} in it. You say that about something that never happens, so it is the opposite of {máa ń}. You heard {máa ń} about a dog that barks every night. There is also a proverb about a dog with {kì í}:'], at: [moments('moon', M.moon)], after: ['However long the dog howls, nothing happens to the moon. So you can say this to somebody who is being shouted at or talked about by people who cannot hurt them. {kì í} makes it a comfort: it does not happen tonight, and it will not happen on any other night.', 'At the table you need to hear the difference between {kò} and {kì í}. [[Kò fẹ́ jẹun|ex:05cee2e2]] says that he doesn’t want to eat now, so you can ask him again later. {N kì í mu ògì} says “I never drink pap”, so next time you will offer something else.'] },
  { id: 'who', h: 'Who was right?', before: ['The proverbs tell you whom people blamed. But the book does not say how the day ended, or whether anybody untied the rope. So you can decide for yourself who was right. Tortoise did steal the yams, and the man whom he had robbed was an elder. But Tortoise was also his daughter’s husband.', 'This is what you said on the path. You can still change it.'], at: [judge('morning', 'In the morning', '', ' end'), judge('evening', 'In the evening', '', ' end')], after: ['Somebody in your family may know the story. Then ask them how it ends, and whose side they are on.'], q: 'The three proverbs are in Owomoyela’s collection too, and we have kept his spelling.' },

  { part: 6, h: 'The small words in one table', p: ['You have now met all of these words. Here they are side by side, each with what you say when the answer is no. You can hear the underlined sentences. The others are still to be recorded.'] },
  { id: 'table', at: [table], after: ['One of them, {ń}, disappears when you say no. So {Mi ò ṣiṣẹ́} can be “I am not working” or “I did not work”. Listen for the day to find out which: {lónìí} is “today”, and {lánàá} is “yesterday”.', 'The other small words do not tell you the day either. <a href="../days/">You will find the words for that in the lesson about days.</a>', 'When several verbs follow each other, one small word is enough for all of them. <a href="../doing/">There is a lesson about such rows of verbs, with bringing, taking and giving.</a>'] },
  { id: 'maa', h: '{máa} is not always about tomorrow', before: ['{máa} is in the table twice, because it is not always “will”. What stands beside it tells you which one you are hearing:', 'With {ń} after it, something happens again and again: [[A máa ń gbàdúrà lálẹ́.|ex:b2cf8d30]] “We usually pray at night.”', 'At the start of what somebody tells you to do, it means that you should go on with it: {Ẹ máa sọ̀rọ̀ yín lọ.} “Go on with what you were saying.”', 'After “must”, it means that you have to keep doing it: [[A gbọ́dọ̀ máa tọ́jú irun wa.|ex:ba8f1712]] “We have to look after our hair.”', '{má} sounds almost the same, but it is short and high, and it means “don’t”: {Má sunkún}, “don’t cry”.'] },
  { id: 'practice', h: 'Practice: somebody speaks. What do you do?', before: ['At the beginning, Grandma knew from the small word what to do with the plate. Now you do the same. Listen for the small word, and then touch what you would do.'], at: ['<div class="look" data-scene="act" role="group" aria-label="A sentence, and three things that you could do"></div>', '<div class="answer"><p class="says" id="do-says" aria-live="polite"></p><button type="button" class="next" id="do-next" hidden>The next one</button></div>'], after: ['<a href="../eating/">If you want to be the one who asks, the lesson about food shows you how to call somebody to eat with you.</a>'], q: 'We wrote sixteen of the sentences on this page ourselves, among them what the people on the path say to the old man. They have no recording yet, and a speaker of Yorùbá still has to check them.' }
];
const ACT = [
  { ...M.ready[0].row, light: [1], yes: 'The cooking is done, so you can sit down.', tiles: [['sit', 'You sit down at the table'], ['door', 'You wait at the kitchen door', 'You would wait there while she was still cooking.'], ['dress', 'You put on your shoes', 'Nobody has said that you are going out.']] },
  { ...M.busy[0].row, light: [2], yes: 'The cooking has begun and is not over, so you wait.', tiles: [['door', 'You wait at the kitchen door'], ['eat', 'You eat from a full plate', 'There is nothing to eat yet. She is still cooking.'], ['wash', 'You wash the plates', 'Nobody has eaten yet, so the plates are clean.']] },
  { ...M.busy[1].row, light: [1], yes: 'He is in the middle of it, so you are quiet.', tiles: [['hush', 'You put a finger to your lips'], ['shout', 'You shout for him', 'He would not hear the person on the phone.'], ['shoesTo', 'You hand him his shoes', 'He is not going anywhere. He is still talking.']] },
  { ...M.count[0].row, light: [0], yes: 'The market is still to come, so there is time for a list.', tiles: [['write', 'You write a list'], ['unpack', 'You unpack a full bag', 'Nobody has bought anything yet. The market is tomorrow.'], ['carry', 'You carry the shopping in', 'There is no shopping yet. The market is tomorrow.']] },
  { ...M.ready[1].row, light: [2], yes: 'It has become hot, so you can wash.', tiles: [['bathe', 'You take the bucket and go to wash'], ['light', 'You light the fire', 'The fire has done its work. The water is hot already.'], ['stay', 'You wait beside the pot', 'You would wait while it was still getting hot.']] },
  { ...M.eaten[0].row, light: [1], yes: 'The eating is done, so you cover the pot.', tiles: [['cover', 'You put the lid on the pot'], ['fill', 'You fill a plate', 'That is for somebody who has not eaten yet.'], ['ladle', 'You wait with the ladle', 'You would wait for somebody who was still eating.']] }
];
const TOC = [['Night: what happened.', 'Tortoise and his father-in-law’s yams, and how you tell your own news.', 'Night'], ['Morning: what is going on.', 'The people on their way to the farms, and what you do when somebody is busy.', 'Morning'], ['Midday: what you can count on.', 'Promises, plans, comfort and good wishes.', 'Midday'], ['Evening: what is done and what is not yet done.', 'The same people on their way home.', 'Evening'], ['The proverb that came out of it.', 'The way there, the way back, and what never happens.', 'Proverb'], ['The small words in one table.', 'Go there if you only want to look one up. There is practice below it.', 'Table']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'when/', title = 'Have you eaten? How Yorùbá says what is done and what is still to come';
const desc = 'Have you eaten, are you eating, or not yet? Yorùbá says it with a small word in front of the verb: ti, ń, tíì or màá. An old story about Tortoise shows what each of them is for.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ti', 'ń', 'tíì', 'màá', 'máa ń', 'kì í'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Have you eaten?', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Have you eaten? Done, going on and not yet in Yorùbá</title>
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
<h1>Have you eaten? <span>How Yorùbá says what is done and what is still to come</span></h1>
<section class="answer top">
<p>${prose('{Ṣé o ti jẹun?}')} Have you eaten?</p>
<p>If you grew up around Yorùbá, somebody has asked you this at the door. Grandma asks because she has a plate in her hand, and she wants to know whether to fill it. That depends on your answer.</p>
</section>
<div id="eaten"><div class="look first-wall" data-scene="plates" role="group" aria-label="Grandma asks three children whether they have eaten"></div>
${text(...M.eaten.map((m) => m.p))}</div>
<section class="part" id="idea">
${text('{jẹun}, “to eat”, is the same in all three answers. Only the small word in front of it changes. It tells Grandma how far along the eating is: done, going on, or still to come. So the small word decides what she does with the plate.', 'You can hear the question and the first answer together: [[Ṣé o ti jẹun? Bẹ́ẹ̀ni, mo ti jẹun.|ex:6fa48926]] When you ask an elder, you say {ẹ} instead of {o}: {Ṣé ẹ ti jẹun?} <a href="../greetings/#part-1">You do the same when you greet somebody.</a>', 'You can learn when people use each of these words from an old story. Tortoise stole yams from his wife’s father and was tied up beside the path. In the morning the people who passed blamed Tortoise. In the evening the same people blamed the old man, because of something that he had not yet done.')}
<div class="answer"><ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${TOC.map((t, i) => `<a href="#part-${i + 1}"><b>${i + 1}</b> <span>${t[2]}</span></a>`).join('')}</nav>
</main>
<footer><a href="../days/">The days and times of day in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../animals/">Animals in Yorùbá</a> <a href="../joining/">How Yorùbá words grow together</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x))].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', grown: plain(GROWN), say: SAY, ask: ASK, both: BOTH, act: ACT, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/when/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

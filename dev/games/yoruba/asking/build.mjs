// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/questions-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/asking/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/asking/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, nfc, write } from '../looks/page_kit.mjs';
const { SAY, X, k, s, sent, line, yo, prose, ps, joined, grows, plain, block, known } = kit('questions-forms.md');
/** one half of a recorded question and its answer. from, to: where the silence between the two was measured in the file, in seconds */
const half = (id, name, words, from, to) => { const key = `half:${id}:${name}`; SAY[key] = { yo: nfc(words), audio: SAY[X(id)].audio, clip: [from, to] }; return key; };
const EATEN = half('6fa48926', 'ask', 'Ṣé o ti jẹun', 0, 2), IHAVE = half('6fa48926', 'yes', 'Bẹ́ẹ̀ni, mo ti jẹun', 2.03, 4.57), HOME = half('9dcaf2b0', 'ask', 'Ṣé ó wà nílé', 0, 1.4), NOTHOME = half('9dcaf2b0', 'no', 'Rárá, kò sí nílé', 1.4, 3.39);
const with_ = (row, say) => ({ ...row, say }), SE = 'is it so?';

// ---- the conversations. q: the question. a: what can be answered. kind: yes colours the pencil drawing in, no rubs it out, fit goes into the hole, miss bounces off it, open leaves it
const NOT = line('Mi ò tíì jẹun', 'I haven’t eaten yet.', 'I', 'not', 'yet', 'eat a meal'), HUNGRY = sent('b52f48dd', 'I am hungry.', ['hunger', '-ing', 'kills', 'me']);
const FINE = line('Wọ́n wà dáadáa', 'They are fine.', 'they', 'are', 'well'), DONTKNOW = line('Mi ò mọ ìgbà tí mo máa padà wá', 'I don’t know when I will come back.', 'I', 'not', 'know', 'time', 'that', 'I', 'will', 'return', 'come');
const T = {
  gate: {
    aunt: { q: with_(line('Ṣé o ti jẹun', 'Have you eaten?', SE, 'you', 'already', 'eat a meal'), EATEN), a: [{ row: NOT, kind: 'no', says: 'You say no to all of it. She rubs out her drawing and goes to find you some food.' }, { row: HUNGRY, kind: 'no', says: 'So you have not eaten. She rubs out her drawing and goes to find you some food.' }] },
    man: { q: line('Oúnjẹ wo lo jẹ', 'What food did you eat?', 'food', 'which', 'is it you', 'ate'), a: [{ row: NOT, kind: 'miss', says: 'He asked for a dish, and you have no dish to give him. What he thought was wrong.' }, { row: HUNGRY, kind: 'miss', says: 'This does not tell him what you ate. What he thought was wrong.' }] }
  },
  door: {
    you: { h: 'He asks about you', p: ['He asks with {ṣé}, as your aunt did. The sentence after it is {Àlàáfíà ni}, “it is peace”. {àlàáfíà} is peace, health, everything as it should be. So he thought that you were well, and you only have to agree.'], q: sent('5c310a40', 'Hello, is all well?', ['hello', SE, 'peace', 'is it']), a: [{ row: sent('2f0e13b9', 'I am fine.', ['I', 'am', 'well']), kind: 'yes' }] },
    father: { h: 'He asks about your parents', p: ['For this question he does not need {ṣé}. He only names your father and says {ńkọ́}, “how is he?” He can ask about your mother in the same way, {Ìyá ńkọ́?}, and you can give the same answer. {wọ́n} is “they”, but it is also <a href="../family-words/#part-3">how you speak of one older person with respect</a>.'], q: line('Bàbá ńkọ́', 'And your father?', 'father', 'how is?'), a: [{ row: FINE, kind: 'yes' }] }
  },
  bowls: {
    which: { q: sent('c22866b2', 'Which one do you want?', ['which one', 'is it', 'you', 'want']), a: [{ row: line('Iyán ni mo fẹ́', 'I want pounded yam.', 'pounded yam', 'is it', 'I', 'want'), kind: 'fit', says: 'The bowl of pounded yam goes into the hole.' }, { row: line('Ìrẹsì ni mo fẹ́', 'I want rice.', 'rice', 'is it', 'I', 'want'), kind: 'fit', says: 'The rice goes into the hole.' }] }
  },
  mat: {
    spoons: { h: 'Uncle looks at your hands', p: ['He can see that you have spoons, so he only asks for the number. {mélòó} is “how many”. It stands behind the spoons, and in your answer “two”, {méjì}, stands in the same place. <a href="../counting/#part-1">You also use {mélòó} to ask how old somebody is.</a>'], q: line('Ṣíbí mélòó lo ní', 'How many spoons have you got?', 'spoon', 'how many', 'is it you', 'have'), a: [{ row: line('Mo ní ṣíbí méjì', 'I have two spoons.', 'I', 'have', 'spoon', 'two'), kind: 'fit' }] },
    cup: { h: 'Ṣadé looks for her cup', p: ['She had a cup a moment ago, so she only asks for its place. {dà} is “where is it?”, and it comes behind the thing that has gone. You use it for something that ought to be there.'], q: line('Ife mi dà', 'Where is my cup?', 'cup', 'my', 'where is it?'), a: [{ t: 'Show her: it is behind you', kind: 'fit' }] },
    worms: { h: 'Ṣadé looks at your food', p: ['She can see that you are eating, but she does not know what it is. She thinks that it looks like worms. It is noodles, from your bag. {kí} is “what”. The {lò} behind it is {ni} and {ò} in one word. In the neighbour’s question you heard {lo}, which is {ni} and {o}.'], q: line('Kí lò ń jẹ tó dà bí aràn yìí', 'What is this you’re eating that looks like worms?', 'what', 'is it you', '-ing', 'eat', 'that', 'looks', 'like', 'worm', 'this'), a: [{ t: 'Show her the packet', kind: 'fit' }] }
  },
  pot: {
    who: { h: 'First she asks who did it', p: ['She knows that somebody broke the pot, but not who. {Ta ló fọ́ ọ?} accuses nobody yet, so you can say that it was the goat.'], q: line('Ta ló fọ́ ọ', 'Who broke it?', 'who', 'is it that', 'broke', 'it'), a: [{ row: line('Ewúrẹ́ ni', 'It was the goat!', 'goat', 'it is'), kind: 'fit' }] },
    you: { h: 'Then she asks whether it was you', p: ['Now she thinks of somebody, and it is you. But she asks with {ṣé}, so you can still say no. {Èmi kọ́} is “not me”. It tells her that her guess was wrong.'], q: line('Ṣé ìwọ lo fọ́ ọ', 'Was it you who broke it?', SE, 'you', 'is it you', 'broke', 'it'), a: [{ row: line('Èmi kọ́', 'Not me!', 'me', 'it is not'), kind: 'no' }] },
    why: { h: 'Then she asks why you did it', p: ['This question no longer asks whether you broke the pot. It takes that for granted and asks only for the reason. You have none, because you did not do it. Then the goat comes out. She looks at it, and then at you.'], q: line('Kí ló dé tí o fọ́ ọ', 'Why did you break it?', 'what', 'is it that', 'came', 'that', 'you', 'broke', 'it'), a: [{ row: line('Mi ò fọ́ ọ', 'I didn’t break it!', 'I', 'not', 'broke', 'it'), kind: 'miss' }] }
  },
  uncle: {
    lamp: { h: 'By the lamp', p: ['{kò sí nǹkan} is “there is nothing”. Ṣadé says the good thing and asks whether it is so, as your uncle did at the door. So her father only has to agree, and he does. But look at his face.'], q: line('Ṣé kò sí nǹkan', 'There’s nothing wrong, is there?', SE, 'not', 'there’s', 'thing'), a: [{ row: line('Kò sí nǹkan', 'Nothing.', 'not', 'there’s', 'thing'), kind: 'yes' }] },
    later: { h: 'Later, at the water jar', p: ['He is washing his face for the second time, and Ṣadé has seen it. So she asks again in the same words. The first time he could give her the answer that her question offered. Now both of them know that it was not true. So he understands that she wants the longer answer. He tells her, and he takes her hand.'], q: line('Bàbá ṣé kò sí nǹkan', 'Father, is there really nothing?', 'father', SE, 'not', 'there’s', 'thing'), a: [{ row: line('Àbúrò mi ń ṣàìsàn', 'My younger brother is ill.', 'younger brother', 'my', '-ing', 'be ill'), kind: 'no' }] }
  },
  trouble: {
    knee: { h: 'You have hurt your knee', p: ['She can see that you are crying, so she only asks for the cause. It is the same “why”, {Kí ló dé tí}, that your aunt used about the pot. There it was unfair, because you had not done anything. Here it is kind, because you really are crying.'], q: line('Kí ló dé tí ò ń sunkún', 'Why are you crying?', 'what', 'is it that', 'came', 'that', 'you', '-ing', 'cry'), a: [{ row: sent('b4b933f9', 'My knee hurts.', ['knee', 'my', '-ing', 'hurt', 'me']), kind: 'fit' }] },
    sad: { h: 'Ṣadé looks unhappy', p: ['You can see from her face that something is wrong, so you only ask what it is. {Kí ló ṣe ọ́?} is “what has happened to you?”'], q: line('Kí ló ṣe ọ́', 'What has happened to you?', 'what', 'is it that', 'did', 'you'), a: [{ row: HUNGRY, kind: 'fit' }] },
    bucket: { h: 'You have a heavy bucket', p: ['She can see that the bucket is too heavy for you. So she does not ask whether you want help, but how she can help.'], q: sent('5f1d993d', 'How can I help you?', ['how', 'is it', 'I', 'do it', 'can', 'help', 'you', 'by hand']), a: [{ t: 'Show her: take the other side', kind: 'fit' }] }
  },
  when: {
    man: { q: line('Nígbà wo lò ń padà lọ sí ìlú yín', 'When are you going back to your town?', 'at time', 'which', 'is it you', '-ing', 'return', 'go', 'to', 'town', 'your'), a: [{ row: line('Ọ̀la ni', 'It is tomorrow.', 'tomorrow', 'it is'), kind: 'fit', says: 'He knew that you were leaving. Now he knows the day.' }, { row: DONTKNOW, kind: 'open', says: 'This answers a different question. He asked when you are leaving.' }] },
    sade: { q: line('Nígbà wo lo máa padà wá', 'When will you come back?', 'at time', 'which', 'is it you', 'will', 'return', 'come'), a: [{ row: DONTKNOW, kind: 'open', says: 'The day is still missing, but you did not say that she was wrong. You are coming back.' }] }
  }
};
const btn = (a, i) => `<button type="button" data-i="${i}">${a.row ? `${yo(a.row.words.map((w) => w.yo).join(' '))}<span>${a.row.en}</span>` : `<span>${a.t}</span>`}</button>`;
const nojs = (q) => `<p class="nojs">${yo(q.q.words.map((w) => w.yo).join(' '))}? ${q.q.en} ${q.a.map((a) => `${a.row ? `${yo(a.row.words.map((w) => w.yo).join(' '))}. ${a.row.en}` : ''} ${a.says ?? ''}`).join(' ')}</p>`;
/** conversations that have a name (h) each get their own picture and their words (p), one after another. The others share one picture, and the reader touches whoever asks */
const talk = (key, label) => { const E = Object.entries(T[key]), picks = (n, q, hide) => `<div class="picks${q.a.length > 1 ? ' two' : ''}" data-for="${n}"${hide ? ' hidden' : ''}>${q.a.map(btn).join('')}</div>`, look = (attrs, name) => `<div class="look" data-scene="talk" data-key="${key}"${attrs} role="group" aria-label="${name}"></div>`;
  if (E[0][1].h) return `<div class="several" id="k-${key}">${E.map(([n, q]) => `<div class="talk moments"><div class="answer"><h4>${prose(q.h)}</h4></div>${look(` data-k="${n}"`, `${label}: ${q.h}`)}\n<div class="answer">${picks(n, q)}${nojs(q)}${ps(q.p)}</div></div>`).join('\n')}</div>`;
  return `<div class="talk" id="k-${key}">${look('', label)}\n<div class="answer">${E.map(([n, q], i) => picks(n, q, i)).join('')}<p class="says" aria-live="polite"></p>${E.map(([, q]) => nojs(q)).join('')}</div></div>`; };

// ---- the sentence with and without ṣé
const LIFT = { say: line('O ti jẹun', 'You have eaten.', 'you', 'already', 'eat a meal'), ask: with_(line('Ṣé o ti jẹun', 'Have you eaten?', SE, 'you', 'already', 'eat a meal'), EATEN) };

// ---- riddles. at: what in the dark yard is the answer
const RIDDLES = [
  { at: 'fly', q: 'Kín ni ń bọ́ba mutí o?', en: 'What is it that drinks with the king?', a: 'Eṣinṣin ni o!', is: 'It is the housefly!', says: 'The fly sits on the rim of the king’s cup, and nobody stops it.' },
  { at: 'rain', q: 'Kín ni ń kọjá lẹ́kùlé ọba tí kì í kọ́ba o?', en: 'What passes behind the king’s house and never greets him?', a: 'Àgbàrá òjò ni o!', is: 'It is rain water!', says: 'The rain water rushes past the palace wall. It does not stop to greet anybody.' },
  { at: 'snail', q: 'Ìkòkò dúdú tìdí bọ̀gbẹ́, kín ni?', en: 'A black pot goes into the bush backside first. What is it?', a: 'Ìgbín ni o!', is: 'It is the snail!', says: 'The round black pot is its shell.' },
  { at: 'beans', q: 'Òrúkú tindítindí, Òrúkú tindì tindì, Òrúkú bígba ọmọ, gbogbo wọn ló lé tiróò o. Kín ni o?', en: 'Òrúkú has two hundred children, and every one of them wears eye-black. What is it?', a: 'Erèé ni o!', is: 'It is beans!', says: 'The pod opens. Each bean has its small black eye.' }
].map((r) => ({ ...r, q: s(r.q, '').yo, a: s(r.a, '').yo }));
const WRONG = { fly: 'The fly is small and bold, and it has no children here.', rain: 'Rain water runs past. It does not sit down with anybody, and it is not black.', snail: 'The snail is round and black, and it is very slow.', beans: 'There are many beans, and they stay in their pod.', goat: 'The goat goes everywhere, but it is not one of these answers.' };
const GIVEUP = [
  { by: 'aunt', yo: 'Ẹ sọ pé kùn-ún-ùn!', en: 'Say “kùn-ún-ùn”!' }, { by: 'you', yo: 'Kùn-ún-ùn!', en: 'You say it after her.' }, { by: 'crow', yo: '', en: 'She crows over you.' }, { by: 'you', yo: 'A fara mọ́ ọn!', en: 'We accept it!' }, { by: 'aunt', yo: 'Eṣinṣin ni o!', en: 'It is the housefly!' }
].map((r) => ({ ...r, yo: r.yo && s(r.yo, '').yo }));

// ---- asking and telling
const HANDS = { ask: line('ìgbà wo', 'which time', 'time', 'which'), tell: line('ìgbà tí', 'the time that', 'time', 'that') };

// ---- practice: where does the question fit? The right picture is named first
const FIT = [
  { q: line('Ta ló jẹ gbogbo oúnjẹ inú abọ́ tán', 'Who ate up all the food in the bowl?', 'who', 'is it that', 'ate', 'all', 'food', 'inside', 'bowl', 'to the end'), pics: ['eatenup', 'fullbowl', 'alone'], yes: 'The food is gone, and there are three people who could have eaten it.', no: { fullbowl: 'Here nobody has eaten anything.', alone: 'Here you can see who is eating, and there is still food in the bowl.' } },
  { q: line('Kí ló dé tí ò ń sunkún', 'Why are you crying?', 'what', 'is it that', 'came', 'that', 'you', '-ing', 'cry'), pics: ['cries', 'laughs', 'sleeps'], yes: 'Everybody can see the tears. Only the cause is missing.', no: { laughs: 'Nobody is crying here.', sleeps: 'Nobody is crying here.' } },
  { q: line('Ṣé kò sí nǹkan', 'There’s nothing wrong, is there?', SE, 'not', 'there’s', 'thing'), pics: ['worried', 'bandage', 'nobody'], yes: 'He smiles, but his eyes are worried. You do not know yet whether something is wrong.', no: { bandage: 'Here you can already see that something is wrong. Ask what happened.', nobody: 'There is nobody here to ask.' } },
  { q: sent('c22866b2', 'Which one do you want?', ['which one', 'is it', 'you', 'want']), pics: ['two', 'one', 'none'], yes: 'There are two bowls, so there is something to choose.', no: { one: 'With one bowl there is nothing to choose.', none: 'The tray is empty.' } },
  { q: line('Ife mi dà', 'Where is my cup?', 'cup', 'my', 'where is it?'), pics: ['seeks', 'drinks', 'shelf'], yes: 'She has the jug in her hand, and the cup that she had is gone.', no: { drinks: 'She has her cup in her hand.', shelf: 'The cups are all there, and nobody is looking for one.' } },
  { q: with_(line('Ṣé ó wà nílé', 'Is she at home?', SE, 'she', 'is', 'at home'), HOME), pics: ['visitor', 'hug', 'together'], yes: 'The door is shut, and the visitor does not know who is inside.', no: { hug: 'The visitor can see her already.', together: 'They are already sitting together.' } }
];

// ---- a word that has run together
const H = { lo: joined(s('lo', 'is it you'), [k('ni_to_be', 'is it', 'ni'), s('o', 'you')], '{ni} gives up its “i”, and its “n” becomes an “l”. In {lò ń} the same has happened to {ò}, the “you” that stands in front of {ń}.') };

// ---- lines of text that are said
const say = (t, en, key) => `<p class="line">${key ? prose(`[[${t}|${key}]]`) : prose(`{${t}}`)} <span>${en}</span></p>`;
const html_ = (...x) => x.join('\n'), A = (...x) => `<div class="answer">${x.join('\n')}</div>`, p = (...t) => ps(t), h3 = (t) => `<h3>${prose(t)}</h3>`, foot = (t) => `<p class="quiet">${prose(t)}</p>`;
const look = (scene, label, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs} role="group" aria-label="${label}"></div>`;

const PAGE = [
  { part: 1, h: 'The door: people suppose that you are well' },
  { id: 'door', before: ['While your aunt goes to find you some food, your uncle meets you at the door. He takes your bag and asks how everybody is.'], at: [talk('door', 'Your uncle at his door, with what he thinks above his head')], after: ['Your uncle did not know how you were. He could have asked whether you were ill, but he said the good thing and asked whether it was so. That makes his question a good wish as well.', 'The morning greeting works in the same way. It supposes that everybody has woken up:'], more: [A(say('Ẹ káàárọ̀ o. A à jí bí?', 'Good morning. Have we not woken up?'), say('A jíire o.', 'We have woken well.'), p('This time there is no {ṣé}, because {bí} at the end makes it a question. You will meet {bí} in <a href="../greetings/">greetings</a> and in older books.', 'Yorùbá people are so well known for asking this that they are called {Ọmọ Káàárọ̀-oòjíire}, the children of “Good morning, did you wake up well?”'))], q: 'The morning greeting is from the textbook Yorùbá Yé Mi.' },
  { id: 'yes', h: 'Yes, no, and the safest answer', before: ['When somebody asks you with {ṣé}, you can answer with yes, {bẹ́ẹ̀ni}, or no, {rárá}. Look at what comes after them here:'], at: [A(say('Ṣé o ti jẹun?', 'Have you eaten?', EATEN), say('Bẹ́ẹ̀ni, mo ti jẹun.', 'Yes, I have eaten.', IHAVE), say('Ṣé ó wà nílé?', 'Is she at home?', HOME), say('Rárá, kò sí nílé.', 'No, she isn’t at home.', NOTHOME))], after: ['Both answers go on with a whole sentence. That is the safest way to answer, because the sentence makes clear what your yes or no is about. <a href="../when/#eaten">If you are still eating, or have not eaten yet, you need another small word in it.</a>'] },
  { id: 'voice', h: 'The voice can ask without {ṣé}', before: ['When people talk, they sometimes leave out {ṣé}. Then only the voice shows that it is a question:'], at: [A(say('O ti jẹun.', 'You have eaten.'), say('O ti jẹun?', 'You have eaten?'))], after: ['To ask with your voice, start higher and stay higher until the end. Inside the sentence, the ups and downs of the words stay as they were, because in Yorùbá they belong to the words.', 'In English you would push up only the last word. Do not do that here: with another tone, it can turn into a different word. If you are not sure of your voice, use {ṣé}, and everybody will hear that you are asking.'], q: 'What the voice does in such a question was measured by Fajobi in “The nature of Yoruba intonation: a new experimental study”.' },

  { part: 2, h: 'Supper: most of it is settled, but one piece is missing' },
  { id: 'supper', before: ['At the door you only had to say whether your uncle was right. At supper you get the other kind of question, the one that the neighbour asked, where one piece is missing. There is rice in one bowl and pounded yam in the other. Your aunt lifts both lids and holds the bowls out to you.'], at: [talk('bowls', 'Your aunt with two bowls, and what she thinks above her head')], after: ['{èwo} is “which one”. Your aunt does not ask whether you want any food. She takes it for granted, as the neighbour did when he asked what you had eaten. But he was wrong, and she is right: you are hungry, and the food is in front of you. So from her it is kind.', 'The word for the missing piece usually goes to the front, with {ni}, “is it”, behind it. In your answer, the piece itself can go to the same place: {Iyán ni mo fẹ́}, “it is pounded yam that I want”. <a href="../first/">There is a whole lesson about putting the important word first.</a>'] },
  { id: 'mat', h: 'What do they already know?', before: ['While you eat, you hear three more questions. Each of them shows you what the other person already knows, and which piece is missing.'], at: [talk('mat', 'Your uncle and Ṣadé at supper, and what each of them thinks')], more: [grows(H, 'lo'), A(p('<a href="../joining/">Many other words run together like this. The lesson about joined words shows you how.</a>', 'Ṣadé goes on looking at the noodles, and you look at her yam. So she asks you:'), say('Ò ń wò mí ni?', 'Are you looking at me?'), p('She can see that you are looking, so she does not need an answer. She is inviting you to have some. Somebody who is eating should offer food to whoever is near, and friends can do that with this question.', 'You can say it to somebody of your own age or younger. To your uncle it would be rude, even with the respectful {ẹ} in place of {ò}. So to him you say {Ẹ wá jẹun}, “come and eat”. <a href="../eating/#part-1">He may say no at first, even if he is hungry.</a>'))], q: 'The invitations are from a study by R. O. Ikotun in the Journal of West African Languages (2011). Ṣadé’s question about the worms was read aloud by a speaker for the OpenSLR collection of Yorùbá (CC BY-SA 4.0), and the English is ours.' },

  { part: 3, h: 'The pot: three questions about one accident' },
  { id: 'pot', before: ['When something has gone wrong, it matters even more what a question takes for granted. There is a crash in the kitchen. When your aunt comes running, the pot is in pieces and you are the only person there. Behind the door, where she cannot see it, is the tail of a goat.'], at: [talk('pot', 'Your aunt, a broken pot, you, and the tail of a goat')], after: ['Suppose you had given her a reason, such as “because it was slippery”. Then you would have said that you did it. That is why this question feels so unfair to somebody who did not. You have to answer what she left out: {Mi ò fọ́ ọ}, “I didn’t break it”.', 'The “why” in her question is made of smaller words. {Kí ló dé} by itself means “what has happened?” With {tí} and a sentence after it, it becomes “why?”: what has happened, that you broke it?', '<a href="../first/">In the lesson about the important word another pot is broken. There you can see what else people answer when they are blamed.</a>'] },
  { id: 'children', h: 'How many children do you have?', before: ['A question can be hard to answer even when nobody is angry:'], at: [A(say('Ọmọ mélòó lo ní?', 'How many children do you have?'))], after: ['In London or Houston this is small talk. But it is built like your uncle’s question about the spoons: it takes it for granted that there are children, and asks only for the number. Somebody who has longed for a child and has none must now tell you so.', 'There is a Yorùbá rule against asking: {A kì í ka ọmọ fún ọlọ́mọ}, “one does not count people’s children for them”. Some people explain it in the way that you have just read: counting shames those who have none. Others say that it brings harm to the children. Fewer people know the rule now. In one study most of the adults kept it, but fewer than half of the young people had heard of it.', 'If you already know the children, you can ask about them without counting: {Àwọn ọmọ ńkọ́?} “How are the children?” It is the question that your uncle asked about your parents.'], q: 'The rule and the study are from A. Adebileje (2012). {Ṣé ìwọ lo fọ́ ọ?} is from E. C. Rowlands, Teach Yourself Yoruba (1969).' },

  { part: 4, h: 'Riddles in the dark' },
  { id: 'riddles', before: ['A riddle is also a question with one piece missing, but this time it is a game. Supper is over and it is dark, which is the proper time for riddles. People used to say that somebody who tells them by day must be lazy.', 'Before your aunt asks one, she calls {Ààlọ́ o!} and everybody answers {Ààlọ̀!} It is the same word both times. She says the end of it high, because she is calling you. You say it low, to tell her that you are ready.'], at: [`<div class="talk" id="k-night"><div class="answer riddle"><div id="riddle-text"></div></div>${look('night', 'The yard at night, with your aunt, a lamp, and things in the dark')}<div class="answer"><div class="picks" id="riddle-picks"><button type="button" id="riddle-go">${yo(nfc('Ààlọ̀!'))}<span>Answer her</span></button></div><p class="says" id="riddle-says" aria-live="polite"></p>${RIDDLES.map((r) => `<p class="nojs">${yo(r.q)} ${r.en} ${yo(r.a)} ${r.is}</p>`).join('')}</div></div>`], after: ['Each riddle told you what the thing does or where it is found. Only its name was missing, so you called it out with {ni o!}, “it is”.', 'The question word can help you to find the name. In two of the riddles somebody is rude to the king: one drinks from his cup, and one walks past his house without a greeting. So you try to think of a person who would do that. But {kín ni} asks “what”, not “who”. It is not a person at all.'] },
  { id: 'giveup', h: 'When nobody knows', before: ['If nobody can find the name, your aunt does not simply tell you. First you have to give up, in the proper way.'], at: [`<div class="talk">${look('giveup', 'Your aunt, who grows taller, and the children')}<div class="answer"><div class="picks"><button type="button" id="giveup-go"><span>Give up</span></button></div>${GIVEUP.map((r) => `<p class="nojs">${r.yo ? yo(r.yo) + ' ' : ''}${r.en}</p>`).join('')}</div></div>`], after: ['Your aunt may tease you as much as she likes when you don’t know the answer, and you are not allowed to be angry. But afterwards you may ask her why that is the answer, and then she has to explain it properly.'] },
  { id: 'dinner', h: 'Play it at dinner', before: ['You now know the calls, the riddles and the way to give up, so you can play the riddle game with your own family.'], at: [A(`<div class="card"><ol>${['One person calls {Ààlọ́ o!} Nobody hears a riddle until everybody has answered {Ààlọ̀!}', 'Ask one of the four, or make one up. <a href="../creatures/#riddle">There is another one in the lesson about animals.</a> Say what the thing does, and end with {Kín ni o?}', 'Whoever knows it calls the name with {ni o!}', 'If nobody knows, say {Ẹ sọ pé kùn-ún-ùn!} They say it. Crow over them in any words you like. They say {A fara mọ́ ọn!} and then you tell them.', 'Anybody may ask why.'].map((t) => `<li>${prose(t)}</li>`).join('')}</ol></div>`)], after: ['Somebody at the table may know other riddles, or other words for giving up. So let them take the next turn.'], q: 'The four riddles, and these words for giving up, are from {Ìfáárà sí Lítíréṣọ̀ Alohùn Yorùbá}, a course book of the National Open University of Nigeria, written in Yorùbá (2023). It takes some of its riddles from Agbájé (2013). In the book the riddler also has a line to crow with, which we have left out because we are not sure of its meaning.' },

  { part: 5, h: 'Uncle is very quiet' },
  { id: 'uncle', before: ['The others are laughing about the riddles. Only Uncle sits a little apart, with his phone face down beside him. When Ṣadé looks at him he smiles, but she is not sure about that smile. So she asks him something.'], at: [talk('uncle', 'Ṣadé and her father')], after: ['Ṣadé’s question let her father choose whether to tell her. When an aunt or a friend asks you the same small question twice, they may be doing the same for you: they have seen something, and you can tell them if you want to.'] },
  { id: 'trouble', h: 'When you can already see it', before: ['Ṣadé had to ask carefully, because she was not sure that anything was wrong. Often you can see it. Then you ask in another way.'], at: [talk('trouble', 'Three people in trouble, and somebody who asks')], after: ['So there are two ways to ask after somebody you care about. If you don’t know how they are, say the good thing and ask whether it is so. If you can both see that something is wrong, do not say “all is well, isn’t it?”. Ask about the trouble itself.', '<a href="../feelings/#part-5">When they have told you, you will want to say something kind. The lesson about feelings has the words for that.</a>'] },
  { id: 'not', h: '“No” to something with “not” in it', before: ['Uncle answered Ṣadé with a whole sentence, {Kò sí nǹkan}. There is a good reason to do that here. Her question has a “not” in it. If he had said only “yes” or only “no”, would you be sure what he meant? Yorùbá speakers use both words after such a question, but the English yes and no do not always match them. So say the sentence:'], at: [A(say('Rárá, kò sí nǹkan.', 'No, there is nothing.'))], after: ['Nigerians ask this in English too: “Hope no problem?” Like {Ṣé kò sí nǹkan?}, it offers you the good answer.'], q: 'Ṣadé’s two questions come from an essay in Yorùbá, {Ọ̀fọ̀ ṣẹ̀ wá nínú ẹbí wa}, signed {Ìyábọ̀}, on the blog {ọ̀rọ̀ yorùbá}. There too the children are told that there is nothing, and one of them asks their father again. The family in this lesson is ours.' },

  { part: 6, h: 'The gate: when will you come back?' },
  { id: 'when', before: ['In the morning you have to leave. The neighbour is leaning on his wall again, and he asks you something. Then Ṣadé asks you something too.'], at: [talk('when', 'The neighbour and Ṣadé at the gate, each thinking of a bus')], after: ['Both of them ask “when”, {nígbà wo}. It is made of {ìgbà}, “time”, and {wo}, “which”. So both of them want to hear a day. <a href="../days/#part-1">You can answer with “tomorrow” or with the name of a day.</a>', 'But they do not take the same thing for granted. The neighbour takes it for granted that you are leaving. If you tell him {Mi ò mọ ìgbà tí mo máa padà wá}, “I don’t know when I will come back”, you have answered a different question. Ṣadé takes it for granted that you will come again. So to her it is a good answer: you cannot name the day yet, but you have not said that she was wrong.'] },
  { id: 'asking', h: 'You ask with one word and tell with another', before: ['Look at the two words for “when” in Ṣadé’s question and your answer. English has “when” both times. In Yorùbá the question has {ìgbà wo}, “which time”, and the answer has {ìgbà tí}, “the time that”. {wo} asks the other person to name the time. With {tí} you only speak about it, so you can use it even if you don’t know the day.'], at: [`<div class="talk">${look('hands', 'Ṣadé asks when, and you tell her the time')}</div>`, `<div class="answer"><table class="tell"><thead><tr><th>Asking</th><th>Telling</th></tr></thead><tbody>${[['ta', 'who', 'ẹni tí', 'the person who', 'Ẹni tó bá ṣiṣẹ́ takuntakun yóò ṣàṣeyọrí.', 'Whoever works hard will succeed. ({tó} is {tí} and {ó}.)', 'ex:2d1be7b3'], ['kí', 'what', 'ohun tí', 'the thing that', 'Má ṣe gba ohun tí kì í ṣe tìẹ.', 'Don’t take what is not yours.', 'ex:5b168451'], ['níbo', 'where', 'ibi tí', 'the place that', 'Mi ò mọ ibi tí ó wà.', 'I don’t know where it is.'], ['ìgbà wo', 'when', 'ìgbà tí', 'the time that', 'Ó sun ẹkún nígbà tí ó gbọ́ ìròyìn náà.', 'She cried when she heard the news.', 'ex:8f385588']].map(([a, b, c, d, e, f, key]) => `<tr><td>${prose(`{${a}}`)}<small>${b}</small></td><td>${prose(`{${c}}`)}<small>${d}</small>${say(e, prose(f), key)}</td></tr>`).join('')}</tbody></table></div>`], after: ['The last pair in the table is also in a proverb: people ask a question with “which time”, and the answer begins with “the time that”. The proverb is about Tortoise, <a href="../creatures/#stories">who is clever and greedy in the stories</a>. He was leaving on a journey, and people asked him when he would be back:'], more: [A(say('Àjàpá ń lọ sájò, wọ́n ní ìgbà wo ni yó dèé, ó ní ó dìgbàtí òún bá tẹ́.', 'Tortoise was going on a journey. They asked him at what time he would return. He said: at the time when he had disgraced himself.'), p('They asked with {wo}, so they wanted to hear a day. He answered with {tí} and did not name one. He said how his journey would end. So you can say this about somebody who will not stop until it has gone badly.'))] },
  { id: 'ask', h: 'Ask somebody', before: ['You have asked about food, health, a broken pot and a journey. There is a proverb that says why it is good to ask:'], at: [A(say('Ìbéèrè kì í jẹ́ kí ẹni ó ṣìnà.', 'Asking keeps a person from losing the way.'))], after: ['People have said this for a long time. A Yorùbá dictionary of 1852 already has it, in almost the same words.', 'You can begin today. Here are three questions to take to an older relative:'], more: [A(say('Ààlọ́ o!', 'Then give them one of the riddles, and ask them for one of theirs.'), say('Kí ni èyí?', 'What is this? Point at anything in their kitchen.'), say('Ṣé ẹ ti jẹun?', 'Have you eaten? For an older person, {o} becomes {ẹ}.'.replace(/\{(.+?)\}/g, (_, a) => yo(nfc(a)))))], q: 'Proverbs 158 and 991 in Oyekan Owomoyela’s Yoruba Proverbs (2005). The dictionary is Samuel Crowther’s.' }
];

// ---- the table
const ROWS = [['To ask whether something is so', [
  ['ṣé', 'at the front of a whole sentence', [['Ṣé o ti jẹun?', 'Have you eaten?', EATEN], ['Ṣé ó wà nílé?', 'Is she at home?', HOME], ['Ǹlẹ́, ṣé àlàáfíà ni?', 'Hello, is all well?', 'ex:5c310a40']]],
  ['bí', 'at the end, mostly in greetings and older books', [['A à jí bí?', 'Have we not woken up?']]],
  ['ǹjẹ́', 'at the front, mostly in writing and careful speech', [['Ǹjẹ́ o ti dé olú ìlú orílẹ̀-èdè rẹ rí?', 'Have you ever been to your country’s capital?']]],
  ['àbí', 'between two things, “or”; at the end, “right?”', [['Ṣé iṣẹ́ lo fẹ́ kọ́ àbí ìwé lo fẹ́ kà?', 'Do you want to learn a trade, or go to school?'], ['Ọmọ rere ni ẹ́, àbí bẹ́ẹ̀ kọ́?', 'You’re a good child, aren’t you?']]]]],
['To ask for the piece that is missing', [
  ['ta', 'who', [['Ta ni yẹn?', 'Who is that?']]], ['kí', 'what', [['Kí lo fẹ́?', 'What do you want?']]], ['èwo', 'which one', [['Èwo ni o fẹ́?', 'Which one do you want?', 'ex:c22866b2']]],
  ['wo', 'which …, behind the thing', [['Oúnjẹ wo lo jẹ?', 'What food did you eat?']]], ['mélòó', 'how many …, behind the thing', [['Ṣíbí mélòó lo ní?', 'How many spoons have you got?']]], ['èló, eélòó', 'how much money', [['Èló ni wọ́n ń ta ìwé náà?', 'How much are they selling the book for?']]],
  ['níbo, ibo', 'where', [['Níbo lò ń lọ?', 'Where are you going?'], ['Ibo lẹ fi ọ̀bẹ sí?', 'Where did you put the knife?']]], ['dà', 'where has it got to? Behind the thing', [['Ife mi dà?', 'Where is my cup?']]], ['ńkọ́', 'and how is …? Behind the person', [['Bàbá ńkọ́?', 'And your father?']]],
  ['nígbà wo, ìgbà wo', 'when', [['Nígbà wo lo máa padà wá?', 'When will you come back?']]], ['báwo', 'how', [['Báwo ni iṣẹ́ ṣe ń lọ?', 'How is work going?', 'ex:38166aa1'], ['Báwo ni mo ṣe lè ràn ọ́ lọ́wọ́?', 'How can I help you?', 'ex:5f1d993d']]],
  ['kí ló dé', 'what has happened?', [['Kí ló dé?', 'What has happened?']]], ['kí ló dé tí', 'why', [['Kí ló dé tí ò ń sunkún?', 'Why are you crying?']]]]]];
const table = `<div id="names" class="answer">${ROWS.map(([h, l]) => `<h3>${h}</h3>\n<dl class="ask">${l.map(([w, en, ex]) => `<div><dt>${w.split(', ').map((x) => prose(`{${x}}`)).join(', ')} <span>${en}</span></dt>${ex.map(([t, e, key]) => `<dd>${say(t, e, key)}</dd>`).join('')}</div>`).join('\n')}</dl>`).join('\n')}
<p>${prose('After {báwo} the verb has {ṣe} in front of it. People often type these words without marks: se, ta ni, ki ni, nibo.')}</p>
<p class="quiet">${prose('The longer examples with {ǹjẹ́}, {àbí}, {èló} and {ibo} were read aloud by speakers for the OpenSLR collection (CC BY-SA 4.0), and the English is ours. Touch a red sentence to hear it. The others are not recorded yet.')}</p></div>`;
PAGE.push({ part: 7, h: 'The question words in one table' }, { id: 'table', at: [table] },
  { id: 'gate', h: 'Practice: where does the question fit?', before: ['Read or listen to the question, and think of what it takes for granted. Then touch the picture in which it is the right thing to ask.'], at: [`<div class="talk">${look('fit', 'A question and three pictures')}<div class="answer"><p class="says" id="fit-says" aria-live="polite"></p><div class="picks"><button type="button" id="fit-next" hidden><span>Next</span></button></div></div></div>`], q: '{Ta ló jẹ gbogbo oúnjẹ inú abọ́ tán?} is from the OpenSLR collection.' });

const TOC = [['The door:', 'is all well?', 'Door'], ['Supper:', 'which, how many, where?', 'Supper'], ['The pot:', 'who broke it?', 'Pot'], ['Riddles in the dark', '', 'Riddles'], ['Uncle is very quiet', '', 'Uncle'], ['The gate:', 'when will you come back?', 'Gate'], ['The table:', 'if you only want to look up a question word, go there.', 'Table']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'asking/', title = 'Questions in Yorùbá: what does the other person already think?';
const desc = 'Put ṣé in front of a sentence and it is a question. Ta, kí, èwo and the others ask for one missing piece of something that is already settled. One evening in a Yorùbá family, with four riddles and a table of every question word.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['ṣé', 'ta', 'kí', 'èwo', 'mélòó', 'níbo', 'nígbà wo', 'báwo'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Questions', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Questions in Yorùbá: ṣé, ta, kí, èwo, níbo</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="Questions in Yorùbá">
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
<p>You have come to stay with your mother’s sister and her husband. You have been on the road since morning and have had nothing to eat. At the gate your aunt and a neighbour both ask you about food. Answer them.</p>
</section>
${talk('gate', 'Your aunt and a neighbour at the gate, and above each of them what they think')}
<div class="answer">
<p>${prose('Your aunt’s question was the easier one to answer. She asked {Ṣé o ti jẹun?}, “Have you eaten?” The thought behind it is “you have eaten”, and she asked whether that was right. So you could simply say no.')}</p>
<p>${prose('The neighbour asked {Oúnjẹ wo lo jẹ?}, “What food did you eat?” He had already decided that you had eaten, and only wanted to know what. “No” is not an answer to that. You first had to tell him that he was wrong, and not every child will say that to a grown-up.')}</p>
<p><b>Every question carries something that the person who asks already thinks.</b> If you can hear what it is, you know how to answer, and you know what your own questions will say to other people.</p>
<p><a href="#part-7">If you only want to look up a question word, go to the table.</a></p></div>
<section class="part" id="came">
<div class="answer opening"><h2><span>${prose('{ṣé} stands in front of a whole sentence')}</span></h2></div>
${look('lift', 'Your aunt, what she thinks, and her sentence with and without ṣé')}
<div class="answer"><p>${prose('Your aunt’s question is easy to make as well. Without {ṣé}, she is telling you that you have eaten. With {ṣé} in front, she is asking you. Nothing else in the sentence changes, while English has to turn “you have” round into “have you”. So whatever you can say in Yorùbá, you can also ask.')}</p></div>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>This evening</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Top', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'came'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../first/">The important word first in Yorùbá</a> <a href="../joining/">How Yorùbá words grow together</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../eating/">Food and eating in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../days/">Days and time in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(H), say: SAY, talk: Object.fromEntries(Object.entries(T).map(([n, qs]) => [n, Object.fromEntries(Object.entries(qs).map(([m, { q, a }]) => [m, { q, a }]))])), lift: LIFT, riddles: RIDDLES, wrong: WRONG, giveup: GIVEUP, hands: HANDS, fit: FIT }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/asking/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

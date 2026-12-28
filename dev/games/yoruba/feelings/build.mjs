// Writes words.json, index.html and puppets.js. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/feelings-words.md, which
// says where each form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/feelings/build.mjs            run it after every kit rebuild, and after a change to ../body/child.js or girl.js
//   node dev/games/yoruba/feelings/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, K, X, k, s, sent, line, row, made, J, yo, prose, ps, quiet, said, tells, tabs, moments, cloths, plain, block, known } = kit('feelings-words.md');
const mi = k('mi_my', 'my'), me = s('mí', 'me'), mo = k('mo_i', 'I'), dont = k('ma_not', 'don’t'), going = k('n_is', 'now'), inside = s('inú', 'inside'), fear = s('ẹ̀rù', 'fear'), face = k('oju_eye', 'face'), hit = s('bà', 'hits'), i_ = s('ì', ''), a_ = s('à', ''); k('eye_bird', 'bird');

// ---- the top wall: touch a feeling
const F = (name, yo, en, say) => ({ name, yo: s(yo, en).yo, en, ...(say ? { say: X(say) } : {}) });
const FEEL = {
  happy: F('happy', 'Inú mi dùn', 'My inside is sweet.'), sad: F('sad', 'Inú mi bàjẹ́', 'My inside is spoilt.'), angry: F('angry', 'Inú bí mi', 'My inside angers me.'), scared: F('scared', 'Ẹ̀rù ń bà mí', 'Fear is hitting me.'), ashamed: F('ashamed', 'Ojú tì mí', 'My face shames me.'), love: { name: 'in love', yo: 'Mo fẹ́ràn rẹ', en: 'I love you.', say: X('83ede680') },
  hungry: F('hungry', 'Ebi ń pa mí', 'Hunger is killing me.', 'b52f48dd'), thirsty: F('thirsty', 'Òǹgbẹ ń gbẹ mí', 'Thirst is drying me.'), cold: F('cold', 'Òtútù ń mú mi', 'Cold is holding me.'), sleepy: F('sleepy', 'Oorun ń kùn mí', 'Sleep is coming over me.'), tired: F('tired', 'Ó rẹ̀ mí', 'It has tired me.'), calm: F('calm', 'Ọkàn mi balẹ̀', 'My heart has landed.')
};

// ---- 1. it comes to you
const HUNGER = k('ebi_hunger', 'hunger'), KILL = k('pa_kill', 'kills'), HOLD = k('mu_take', 'holds'), thirst = s('òǹgbẹ', 'thirst'), dry = s('gbẹ', 'dries'), cold = s('òtútù', 'cold');
const on = (name, mine, his, w, v) => ({ name, me: row(mine[1], w, going, v, { ...mine[2] }), him: row(his[1], w, going, v, s(his[2], 'him')) , check: [s(mine[0], ''), s(his[0], '')] });
const VISIT = {
  hunger: on('hunger', ['ebi ń pa mí', 'I am hungry.', me], ['ebi ń pa á', 'He is hungry.', 'á'], HUNGER, KILL), thirst: on('thirst', ['òǹgbẹ ń gbẹ mí', 'I am thirsty.', me], ['òǹgbẹ ń gbẹ ẹ́', 'He is thirsty.', 'ẹ́'], thirst, dry),
  cold: on('cold', ['òtútù ń mú mi', 'I am cold.', { yo: 'mi', en: 'me' }], ['òtútù ń mú u', 'He is cold.', 'u'], cold, HOLD), fear: on('fear', ['ẹ̀rù ń bà mí', 'I am scared.', me], ['ẹ̀rù ń bà á', 'He is scared.', 'á'], fear, hit)
}; for (const v of Object.values(VISIT)) delete v.check; VISIT.hunger.me.say = X('b52f48dd');
const VISIT_P = {
  hunger: ['Hunger, {ebi}, is doing something to somebody, and what it does is {pa}, “to kill”. Nobody is dying. It is simply how you say it: [[Ebi ń pa mí.|ex:b52f48dd]]', 'In English you are hungry, as if it were a thing about you. In Yorùbá hunger is the one that acts, and you are the one it acts on.'],
  thirst: ['{gbẹ} is what the sun does to a wet cloth: it dries it. Listen, and you will find it a second time, at the end of the name of the thirst itself, {òǹgbẹ}.'],
  cold: ['{mú} is the word for catching something and holding on to it. The cold has caught her.'],
  fear: ['{bà} is “to hit”. Fear hits you.']
};
const it = s('ó', 'it'), tires = s('rẹ̀', 'tires');
const LOAD = [null, row('I am a little tired.', it, tires, me, s('díẹ̀', 'a little')), row('I am tired.', it, tires, me), row('I am very tired.', it, tires, me, s('gan-an', 'very'))];

// ---- 4. turn it round
const TURN = {
  fear: [row('Fear hits me.', fear, hit, me), { ...row('I am afraid.', mo, s('bẹ̀rù', 'fear')), parts: [mo, { ...hit, en: 'hit' }, fear] }, row('Don’t be afraid!', dont, s('bẹ̀rù', 'fear'))],
  anger: [row('My inside angers me.', inside, s('bí', 'angers'), { yo: 'mi', en: 'me' }), { ...row('I am angry.', mo, s('bínú', 'be angry')), parts: [mo, s('bí', 'anger'), inside] }, row('Don’t be angry! Sorry!', dont, s('bínú', 'be angry'))],
  shame: [row('My face shames me.', face, s('tì', 'shames'), me), { ...row('I am shy.', mo, s('tijú', 'be shy')), parts: [mo, s('tì', 'shame'), face] }, row('Don’t be shy!', dont, s('tijú', 'be shy'))]
};
for (const t of ['ẹ̀rù bà mí', 'mo bẹ̀rù', 'má bẹ̀rù', 'inú bí mi', 'mo bínú', 'má bínú', 'ojú tì mí', 'mo tijú', 'má tijú']) s(t, '');
const TURN_T = [{ key: 'fear', t: 'Fear', rows: TURN.fear, p: ['{Ẹ̀rù bà mí}: fear does it, and I am at the end. Turn it round and I am at the front: {Mo bẹ̀rù}. {bà} and {ẹ̀rù} now stand side by side, and they have grown together into one word, {bẹ̀rù}. The vowel of {bà} has gone.'] }, { key: 'anger', t: 'Anger', rows: TURN.anger, p: ['{bí} and {inú} become {bínú}. {Má bínú} is “don’t be angry”, and it is also one of the ways to say sorry.'] }, { key: 'shame', t: 'Shyness', rows: TURN.shame, p: ['{tì} and {ojú} become {tijú}. You can say {Má tijú} to a child who is hiding behind you when visitors come.'] }];

// ---- pictures in which the reader does what the words say
const M = {
  inside: [
    { t: 'Sweet', pic: 'sweeten', act: 'Give her the orange', undo: 'Touch it to do it again', row: line('Inú mi dùn', 'I am happy.', inside, mi, 'is sweet'), p: ['{dùn} is what an orange is. When you are happy, your inside is sweet.'] },
    { t: 'Spoilt', pic: 'spoil', act: 'Pull the cloud over', undo: 'Pull the cloud away again', row: line('Inú mi bàjẹ́', 'I am sad.', inside, mi, 'is spoilt'), p: ['{bàjẹ́} is what happens to food that is left out too long, and to a thing that breaks. When you are sad, it has happened to your inside.'] },
    { t: 'Snapped', pic: 'snap', act: 'Pull until it snaps', undo: 'Touch it to do it again', row: line('Àyà mi já', 'I got a fright.', { ...k('aya_chest', 'chest') }, mi, 'snaps'), p: ['{já} is what a rope does when it can hold no more. A sudden fright does that in your chest.'] },
    { t: 'Landed', pic: 'land', act: 'Bring her heart down to the ground', undo: 'Touch it to do it again', row: line('Ọkàn mi balẹ̀', 'I feel calm again.', 'heart', mi, 'has landed'), p: ['{balẹ̀} is {bà}, “to land”, and {ilẹ̀}, “the ground”. A bird does it, and so does an aeroplane. When your worry is over, your heart comes down and stands on the ground.', 'This {bà} sounds like the one that fear does to you, but it is a different word.'] }
  ],
  done: [
    { t: 'On my book', pic: 'step', act: 'Let him walk past her', undo: 'Touch him to do it again', row: sent('a89ae14a', 'He stepped on my book.', ['he', 'press', 'me', 'at', 'book', 'down']), then: line('ó bà mí nínú jẹ́', 'He made me sad.', 'he', { yo: 'bà', en: 'spoil' }, me, 'at the inside', 'spoil'), p: ['Look where {mí}, “me”, is standing. He pressed me down, at the book. Then he spoilt me, at the inside.', '{bàjẹ́}, “to spoil”, is a verb with two parts, {bà} and {jẹ́}. When you say who or what is spoilt, that word goes between them. You do it with a yam as well: {Olú ba iṣu jẹ́}, “Olú spoilt the yam”. In front of a noun like {iṣu}, {bà} loses its low tone and becomes {ba}.'] },
    { t: 'He mends it', pic: 'mend', act: 'Let him bring the book back', undo: 'Touch it to do it again', row: line('ó mú mi nínú dùn', 'He made me happy.', 'he', { yo: 'mú', en: 'make' }, { yo: 'mi', en: 'me' }, 'at the inside', 'sweet'), p: ['The same person, and the same place on her: {nínú}, “at the inside”. This time he has made it sweet.'] },
    { t: 'A child laughs', pic: 'peek', act: 'Pull her hands away from her face', undo: 'Touch her hands to do it again', row: sent('c34969d1', 'The child’s laughter makes me happy.', ['laughter', 'child', 'the', 'is sweet', 'against', 'me']), p: ['{dùn}, “to be sweet”, can also be said of a laugh. With {mọ́ mi} after it, it means that the laugh makes me happy.'] }
  ],
  say: [
    { t: 'He is crying', pic: 'tears', act: 'Dry his tears', undo: 'Touch the cloth to do it again', row: sent('08a5ef78', 'Don’t cry. Everything will be fine.', ['don’t', 'cry', 'thing', 'all', 'will', 'be good']), p: ['{Má} is “don’t”. Put it in front of what somebody is doing, and you ask them to stop.'] },
    { t: 'Something in the dark', pic: 'lamp', act: 'Bring the lamp closer', undo: 'Pull the lamp away again', row: sent('3cb41c38', 'Don’t be afraid.', ['don’t', 'do', 'fear']), p: ['It was only the goat. {Má ṣe} is a fuller way of saying {má}.'] },
    { t: 'He is angry with you', pic: 'sorry', act: 'Offer him the orange', undo: 'Touch it to do it again', row: line('má bínú', 'Don’t be angry. I’m sorry.', dont, 'be angry'), then: line('inú ò bí mi mọ́', 'I’m not angry any more.', inside, 'not', 'angers', { yo: 'mi', en: 'me' }, 'any more'), p: ['He answers with the other sentence, where the anger does it to him: {Inú ò bí mi mọ́}. {mọ́} is “any more”, and you can only use it when there is a “not” in the sentence, here the small {ò}.'] },
    { t: 'He has fallen', pic: 'raise', act: 'Help him up', undo: 'Touch him to do it again', row: row('I’m sorry that happened to you.', k('pele_sorry', 'sorry, gently')), p: ['You did not make him fall, and you still say {Pẹ̀lẹ́}. It does not mean that it was your fault. It means that you have seen it and you feel it with him.'] }
  ],
  laugh: [
    { t: 'Laughing', pic: 'tickle', act: 'Tickle her with the feather', undo: 'Take the feather away', row: made(row('To laugh a laugh.', k('rin_laugh', 'laugh'), k('erin_smile', 'a laugh')), 'rẹ́rìn-ín', 'to laugh'), p: ['{rín} already means “to laugh”. But the verb is often said together with its noun, {ẹ̀rín}, “a laugh”, and the two have become one word: [[rẹ́rìn-ín|kit:rerin-in_laugh]].'] },
    { t: 'Crying', pic: 'onion', act: 'Hold the onion under his nose', undo: 'Take the onion away', row: made(row('To cry tears.', k('sun_to_cry', 'cry'), s('ẹkún', 'tears')), 'sunkún', 'to cry'), p: ['Crying is made in the same way: {sun}, “to cry”, and {ẹkún}, “tears” or “weeping”, become [[sunkún|kit:sunkun_weep]].'] },
    { t: 'Smiling', pic: 'smile', act: 'Bring the child to his mother', undo: 'Touch him to do it again', row: sent('a5172df1', 'The mother smiled at her child.', ['mother', 'laugh', 'softly', 'to', 'child', 'her']), p: ['Put {músẹ́}, “softly”, after {rẹ́rìn-ín}, “to laugh”, and it means “to smile”.'] }
  ],
  love: [
    { t: 'I love you', pic: 'give', act: 'Give her your heart', undo: 'Touch it to do it again', row: sent('83ede680', 'I love you.', ['I', 'love', 'you']), p: ['This is the sentence most people come to this page for. You can say it to your mother, to a friend, or to the person you are going to marry.'] },
    { t: 'Very much', pic: 'gather', act: 'Bring the little ones to her', undo: 'Touch them to do it again', row: sent('51c1fa00', 'I love my younger brothers and sisters very much.', ['I', 'love', 'several', 'younger sibling', 'my', 'very much']), p: ['{nífẹ̀ẹ́} is “to have love”. The noun [[ìfẹ́|kit:ife_love]], “love”, comes from [[fẹ́|kit:fe_want]], which is “to want” and also “to love”.'] },
    { t: 'Without end', pic: 'endless', act: 'Pull out the cloth until you find its end', undo: 'Touch it to do it again', row: sent('aab1b437', 'Parents’ love for their child has no end.', ['love', 'several', 'parent', 'for', 'child', 'their', 'not', 'have', 'end']), p: ['{òpin} is “the end”, and {kò ní òpin} is “it has no end”.'] }
  ],
  stone: [{ pic: 'stone', act: 'Let him throw it', undo: 'Touch the stone to throw it again', row: line('Òkò àbínújù kì í pẹyẹ', 'A stone thrown in anger does not kill a bird.', 'thrown stone', 'of too much anger', 'does', 'not', 'kill a bird'), p: ['You have met most of these words already. {bínú} is hidden inside {àbínújù}, and {pẹyẹ} is {pa}, “to kill”, with {ẹyẹ}, “bird”: the same {pa} that hunger does to you.', 'The proverb means that what you do in great anger usually fails.'] }]
};

// ---- words under a cloth
const SWEET = s('dùn', 'be sweet'), OWN = s('oní', 'one who has'), LOVE = k('fe_want', 'love');
const HISTORY = {
  ibanuje: J(s('ìbànújẹ́', 'sadness'), [i_, s('bà', 'spoil', { note: '{bà} and {jẹ́} belong together. They mean “to spoil”, and the inside has gone in between them.' }), inside, s('jẹ́', 'spoil', { note: '{bà} and {jẹ́} belong together. They mean “to spoil”, and the inside has gone in between them.' })], [1, 2.5, 5], { loses: true }),
  ibinu: J(s('ìbínú', 'anger'), [i_, s('bí', 'to anger'), inside], [1, 2.5], { loses: true }), idunnu: J(s('ìdùnnú', 'happiness'), [i_, SWEET, inside], [1, 4], { loses: true }),
  onisuuru: J(s('onísùúrù', 'a patient person'), [OWN, s('sùúrù', 'patience')], [3], { loses: true }), alaaanu: J(s('aláàánú', 'a kind person'), [OWN, s('àánú', 'pity, mercy')], [2.5], { loses: true }),
  igboya: J(s('ìgboyà', 'courage'), [i_, s('gbó', 'be ripe'), k('aya_chest', 'chest')], [1, 3.5], { loses: true }), iyalenu: J(s('ìyàlẹ́nu', 'surprise'), [i_, s('yà', 'split open'), s('ní', 'at'), k('enu_mouth', 'mouth')], [1, 3, 4.5], { loses: true }),
  ayanfe: J(s('àyànfẹ́', 'the chosen one, beloved'), [a_, s('yàn', 'choose'), LOVE], [1, 4], { loses: true }), aridunnu: J(s('àrídùnnú', 'one who is a joy to see'), [a_, k('ri_see', 'see'), s('dùnnú', 'be happy')], [1, 3], { loses: true })
};

const SAYING = { whistle: ['“Ebí ńpa mí” ò ṣéé fìfé wí.', '“I am hungry” is not a message that whistling can convey.'], patience: ['Kò sí ohun tí sùúrù-ú sè tí kò jinná.', 'There is nothing that patience cooks that is not well cooked.'], word: ['Ọ̀rọ̀ pẹ̀lẹ́ níí yọ obì lápò; ọ̀rọ̀ líle níí yọ ọfà lápó.', 'A gentle word brings the kola nut out of the bag; a harsh word brings the arrow out of the quiver.'], cheek: ['Ẹ̀rẹ̀kẹ́ ni ilé ẹ̀rín.', 'The cheek is the home of laughter.'] };
for (const [t] of Object.values(SAYING)) s(t.replace(/[.;“”]/g, ''), '');
const look = (n) => `<div class="look" data-scene="${n}"></div>`;
const seams = 'Cloth with a seam is one word that was sewn together from older words. Touch it to lift the cloth, then touch an old word to find out where else on this page it is hiding.';
const PAGE = [
  { part: 1, h: 'It comes to you', p: ['The day begins before breakfast, and she is hungry. In Yorùbá the sentence is about the hunger: it has come to her and is doing something to her.'] },
  { id: 'visit', h: 'Put it on her, then on him', before: ['Hunger, thirst, cold and fear are waiting at the top. Pull one of them onto somebody.'], at: [look('visit'), tells('visit-tells', Object.keys(VISIT).map((key) => ({ key, t: VISIT[key].name, rows: [VISIT[key].me, VISIT[key].him], p: VISIT_P[key] })))], after: ['Now listen to the last word when it is on him. After {pa} it is {á}, after {gbẹ} it is {ẹ́}, and after {mú} it is {u}. “Him” and “her” are a small word that repeats the vowel before it, so you do not have to learn a list. You only have to listen to the verb.'], q: 'Only the sentence about hunger is recorded whole. In the others you hear the words that we have.' },
  { id: 'whistle', h: 'Do not whistle it', before: ['You could whistle the tune of {Ebi ń pa mí}, and people would hear the ups and downs of it. But many sentences have the same tune. So there is a proverb for somebody who needs help and only hints at it.'], verse: SAYING.whistle, after: ['If you need help, say so.'], q: 'From Oyekan Owomoyela’s collection, The Good Person.' },
  { id: 'load', h: 'How tired are you?', before: ['She fetches the water. Put the basins on her head, one by one.'], at: [look('load')], after: ['Nobody says who is doing it. {Ó} is only “it”: it has tired me. {díẹ̀}, “a little”, and {gan-an}, “very”, stand at the end.'] },

  { part: 2, h: 'It happens inside you', p: ['Hunger, cold and fear come to you. For most other feelings, Yorùbá names a place inside you: your {inú}, your {àyà} or your {ọkàn}.'] },
  { id: 'inside', h: 'Look into her', before: ['The round window shows her inside. Do something to it, and see what she says.'], at: [moments('inside', M.inside)], after: ['On the page about the body there is a proverb about <a href="../body/#elder">an elder who does not let others see how they feel inside</a>.'], q: 'From two textbooks, by E. C. Rowlands and the University of Texas, from Mark Dingemanse’s study of Yorùbá body words, and from Wiktionary. None of the four is recorded yet.' },

  { part: 3, h: 'Somebody does it to you', p: ['Her brother comes running through the room, and her book is lying on the floor.'] },
  { id: 'done', h: 'The person goes into the middle', at: [moments('done', M.done)], after: ['When somebody helps you or surprises you, it works in the same way: first you, then the part of you. <a href="../body/#help">See help at the hand and surprise at the mouth.</a>'], q: 'The sentence about the book and the one about laughter are recorded. The other two are from Rowlands.' },
  { id: 'names-made', h: 'The names of the feelings', how: seams, at: [cloths('ibanuje', 'ibinu', 'idunnu')], after: ['Her sadness, her anger and her happiness all have {inú} in them, her inside.'] },

  { part: 4, h: 'Turn it round', p: ['So far the feeling came first in the sentence, and you came at the end. There is also a way to say it with you at the beginning.'] },
  { id: 'turn', h: 'From the end to the beginning', before: ['Turn the boards round and watch where “me” goes. Then help her to let go of it.'], at: [tabs(TURN_T, 'turn-tabs'), look('turn'), tells('turn-tells', TURN_T)], after: ['Why are there two ways? E. C. Rowlands explains that in the first one the feeling comes over you by itself, and in the second one you bring it on yourself. That is why “don’t” goes with the second one. You cannot tell fear what to do, but you can tell somebody not to be afraid.'], q: 'The forms are from Rowlands, Teach Yourself Yoruba. We made {Mo tijú} from his {tijú}.' },

  { part: 5, h: 'What to say to somebody who feels it', p: ['Now you can hear how somebody feels. What do you say to them?'] },
  { id: 'say', at: [moments('say', M.say)] },
  { id: 'gentle', h: 'The gentle word', before: ['{pẹ̀lẹ́} is in a proverb too. You offer a kola nut to a guest.'], verse: SAYING.word, q: 'The proverb is on Wiktionary, under pẹ̀lẹ́.' },

  { part: 6, h: 'Laughing and crying', p: ['By the afternoon everybody is friends again.'] },
  { id: 'laugh', at: [moments('laugh', M.laugh)], after: ['You will meet many more words like these two, in which a verb and its noun are joined. <a href="../after-the-verb/">They have a page of their own.</a>'] },
  { id: 'cheek', h: 'Where laughter lives', verse: SAYING.cheek, q: 'From The Good Person.' },

  { part: 7, h: 'Love', p: ['In the evening their mother comes home.'] },
  { id: 'love', at: [moments('love', M.love)] },
  { id: 'love-made', h: 'Names for somebody you love', at: [cloths('ayanfe', 'aridunnu')], after: ['{àrídùnnú} has {dùnnú} in it, “to be happy”. It is somebody who makes you happy when you see them.'] },

  { part: 8, h: 'How you are today, and what you are like', p: ['Being angry this afternoon is not the same as being an angry person. The sentences you have learnt are for a feeling that comes and goes. For what somebody is always like, there are other words.'] },
  { id: 'like', h: 'What people are like', at: [cloths('onisuuru', 'alaaanu', 'igboya', 'iyalenu')], after: ['{oní} is “one who has”. A patient person has patience, and a kind person has {àánú}. {ìgboyà}, “courage”, is made of the words for “ripe” and “chest”.'], q: 'The pieces are from Wiktionary.' },
  { id: 'stone', h: 'The stone and the bird', before: ['He is still angry about the scolding, and there is a bird in the tree.'], at: [moments('stone', M.stone)] },
  { id: 'patience', h: 'What patience cooks', verse: SAYING.patience, after: ['And then {Oorun ń kùn mí}: she is sleepy, and so is he.'], q: 'Both proverbs are from The Good Person.' }
];

// ---- every feeling in a list
const LIST = [['What comes to you', ['hungry', HUNGER], ['thirsty', thirst], ['cold', cold], ['sleepy', s('oorun', 'sleep')], ['scared', fear], ['tired']], ['What happens inside you', ['happy', s('ìdùnnú', 'happiness'), s('ayọ̀', 'joy')], ['sad', s('ìbànújẹ́', 'sadness')], ['angry', s('ìbínú', 'anger')], ['calm'], ['ashamed', s('ìtìjú', 'shame, shyness')], ['love', k('ife_love', 'love')]]];
const MORE = [['surprise', 'ìyàlẹ́nu'], ['courage', 'ìgboyà'], ['patience', 'sùúrù'], ['contentment', 'ìtẹ́lọ́rùn'], ['jealousy', 'owú'], ['pity, mercy', 'àánú'], ['hope', 'ìrètí'], ['peace', 'àlàáfíà'], ['a feeling, any feeling', 'ìmọ̀lára']].map(([en, y]) => [en, s(y, en)]);
const cap = (t) => t[0].toUpperCase() + t.slice(1), snd = (t, key) => (key ? prose(`[[${t}|${key}]]`) : `<b lang="yo">${t}</b>`);
const item = ([key, ...nouns]) => { const f = FEEL[key]; return `<li><span class="en">${key === 'love' ? 'I love you' : 'I am ' + f.name}</span> ${f.say ? prose(`[[${f.yo}|${f.say}]]`) : `<b lang="yo">${f.yo}</b>`} ${nouns.map((n) => `<i>${n.en}: ${n.say ? prose(`[[${n.yo}|${n.say}]]`) : yo(n.yo)}</i>`).join(' ')}</li>`; };
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Feelings in Yorùbá and English</h2>
<p>Touch a red word to hear it. The black ones are not recorded yet. Under each sentence is the name of the feeling itself. People often type them without the marks: Ebi n pa mi, Inu mi dun, Inu mi baje, Eru n ba mi, Mo feran re.</p></div>
<div class="names says">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(item).join('\n')}\n</ul></div>`).join('\n')}
<div><h3>More names of feelings</h3><ul class="short">
${MORE.map(([en, w]) => `<li><b lang="yo">${w.yo}</b> <span>${en}</span></li>`).join('\n')}
</ul></div>
</div>
<div class="answer"><p>${prose('In most of these sentences you are not at the beginning. The hunger, the fear or your inside comes first, and it does something to you, {mí}. The rest of this page shows how that works.')}</p>
${quiet('The words that are not recorded are from Wiktionary and from the textbooks named further down.')}</div>
</section>`;
const TOC = [['It comes to you:', 'hungry, thirsty, cold, scared and tired.', 'Comes'], ['It happens inside you:', 'happy, sad, frightened and calm.', 'Inside'], ['Somebody does it to you:', '“you made me happy”.', 'Done'], ['Turn it round:', '“I am afraid” and “don’t be afraid”.', 'Turn'], ['What to say to somebody who feels it:', 'sorry, don’t cry, don’t worry.', 'Say'], ['Laughing and crying,', 'and a smile.', 'Laugh'], ['Love:', '“I love you” and what comes after it.', 'Love'], ['How you are today, and what you are like:', 'patience, kindness and courage.', 'Like']];
TOC[4][1] = 'sorry, don’t cry, don’t be afraid.';
const more = `<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>We follow a girl through one day and see what each feeling does to her. If you came for “I love you”, <a href="#part-7">go straight to part 7</a>.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Names', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>`;

const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'feelings/', title = 'Feelings in Yorùbá', bare = (t) => t.normalize('NFD').replace(/\p{M}/gu, ''), f = (key) => (FEEL[key].say ? prose(`[[${FEEL[key].yo}|${FEEL[key].say}]]`) : yo(FEEL[key].yo));
const desc = `How to say how you feel in Yorùbá: I am hungry is ${FEEL.hungry.yo}, I am happy is ${FEEL.happy.yo}, I love you is ${FEEL.love.yo}. Hear them, and see what each feeling does.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: Object.values(FEEL).map((x) => x.yo), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Feelings', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: I am hungry is ${FEEL.hungry.yo}, I love you is ${FEEL.love.yo}</title>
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
<link rel="stylesheet" href="../brother-sister/page.css">
<link rel="stylesheet" href="../thank-you-2/page.css">
<link rel="stylesheet" href="../looks/looks.css">
<link rel="stylesheet" href="../body/page.css">
<link rel="stylesheet" href="../looks/opening.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>“I am happy” is ${f('happy')}, “I am sad” is ${f('sad')}, and “I love you” is ${f('love')}. This is “I am hungry”:</p>
<p class="aloud">${f('hungry')}</p>
<p>${prose('{ebi} is “hunger” and {mí} is “me”. The sentence begins with the hunger, and “me” comes last. So what is the hunger doing? Touch “hungry” beside the girl and see.')}</p>
</section>
<div class="look mirror" data-scene="mirror" role="group" aria-label="A girl by a wall. Touch a feeling and she has it."></div>
${names}
${more}
</main>
<footer><a href="../describing/">Describing things in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../body/">Parts of the body in Yorùbá</a> <a href="../after-the-verb/">The word after the verb in Yorùbá</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../../">All the games</a></footer>
${['puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x))].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const from = (d, l) => l.map((n) => fs.readFileSync(new URL(`${d}/${n}.js`, import.meta.url), 'utf8'));
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, feel: FEEL, visit: VISIT, load: LOAD, turn: TURN, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(({ p, ...m }) => m)])) }, null, 1) + '\n',
  'index.html': html, 'puppets.js': '// Made by build.mjs out of ../body/ and girl.js. Change it there.\n(() => {\n' + [...from('../body', ['brush', 'hand', 'rig', 'kids', 'child']), ...from('.', ['girl'])].join('\n') + '\n})();\n'
}, 'dev/games/yoruba/feelings/build.mjs');
console.log(`${Object.keys(FEEL).length} feelings, ${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

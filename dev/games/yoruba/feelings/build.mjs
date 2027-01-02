// Writes words.json, index.html and puppets.js. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/feelings-words.md, which
// says where each form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/feelings/build.mjs            run it after every kit rebuild, and after a change to ../body/child.js or girl.js
//   node dev/games/yoruba/feelings/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, K, X, k, s, sent, line, row, yo, prose, tabs, moments, grown, grows, block, known, said } = kit('feelings-words.md');
const mi = k('mi_my', 'my'), me = s('mí', 'me'), mo = k('mo_i', 'I'), dont = k('ma_not', 'don’t'), going = k('n_is', 'now'), inside = s('inú', 'inside'), fear = s('ẹ̀rù', 'fear'), face = k('oju_eye', 'face'), hit = s('bà', 'hits'), i_ = s('ì', ''), a_ = s('à', ''); k('eye_bird', 'bird'); K('rerin-in_laugh'); K('sunkun_weep');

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
const it = s('ó', 'it'), tires = s('rẹ̀', 'tires');
const LOAD = [null, row('I am a little tired.', it, tires, me, s('díẹ̀', 'a little')), row('I am tired.', it, tires, me), row('I am very tired.', it, tires, me, s('gan-an', 'very'))];

// ---- 4. turn it round
const TURN = {
  fear: [row('Fear hits me.', fear, hit, me), { ...row('I am afraid.', mo, s('bẹ̀rù', 'fear')), parts: [mo, { ...hit, en: 'hit' }, fear] }, row('Don’t be afraid!', dont, s('bẹ̀rù', 'fear'))],
  anger: [row('My inside angers me.', inside, s('bí', 'angers'), { yo: 'mi', en: 'me' }), { ...row('I am angry.', mo, s('bínú', 'be angry')), parts: [mo, s('bí', 'anger'), inside] }, row('Don’t be angry! Sorry!', dont, s('bínú', 'be angry'))],
  shame: [row('My face shames me.', face, s('tì', 'shames'), me), { ...row('I am shy.', mo, s('tijú', 'be shy')), parts: [mo, s('tì', 'shame'), face] }, row('Don’t be shy!', dont, s('tijú', 'be shy'))]
};
for (const t of ['ẹ̀rù bà mí', 'mo bẹ̀rù', 'má bẹ̀rù', 'inú bí mi', 'mo bínú', 'má bínú', 'ojú tì mí', 'mo tijú', 'má tijú']) s(t, '');
const TURN_T = [{ key: 'fear', t: 'Fear' }, { key: 'anger', t: 'Anger' }, { key: 'shame', t: 'Shyness' }];

// ---- pictures in which the reader does what the words say. Each one stands by itself with its words under it: nothing waits behind a tab
const again = 'Touch it to do it again';
const M = {
  inside: [
    { t: 'Sweet', pic: 'sweeten', act: 'Give her the orange', undo: again, row: line('Inú mi dùn', 'I am happy.', inside, mi, 'is sweet'), p: ['{dùn} is “to be sweet”. <a href="../describing/">So the sentence needs no other word for “is”.</a> An orange can be {dùn}, and so can your inside.'] },
    { t: 'Spoilt', pic: 'spoil', act: 'Pull the cloud over', undo: 'Pull the cloud away again', row: line('Inú mi bàjẹ́', 'I am sad.', inside, mi, 'is spoilt'), p: ['{bàjẹ́} is “to be spoilt”. You say it of food that has gone bad, and of something that is broken.'] }
  ],
  chest: [
    { t: 'Snapped', pic: 'snap', act: 'Pull until it snaps', undo: again, row: line('Àyà mi já', 'I got a fright.', { ...k('aya_chest', 'chest') }, mi, 'snaps'), p: ['{já} is what a rope does when you pull too hard: it snaps. Your chest does it when something frightens you.'] },
    { t: 'Landed', pic: 'land', act: 'Bring her heart down to the ground', undo: again, row: line('Ọkàn mi balẹ̀', 'I feel calm again.', 'heart', mi, 'has landed'), p: ['{balẹ̀} is “to land”, as a bird does. When the worry is over, your heart comes down and stands on the ground.'] }
  ],
  done: [
    { t: 'He made me sad', pic: 'step', act: 'Let him walk past her', undo: 'Touch him to do it again', row: line('ó bà mí nínú jẹ́', 'He made me sad.', 'he', { yo: 'bà', en: 'spoil' }, me, 'at the inside', 'spoil'), p: ['He spoilt me at the inside. {bà} and {jẹ́} belong together, and she is in between.'] },
    { t: 'He made me happy', pic: 'mend', act: 'Let him bring the book back', undo: again, row: line('ó mú mi nínú dùn', 'He made me happy.', 'he', { yo: 'mú', en: 'make' }, { yo: 'mi', en: 'me' }, 'at the inside', 'sweet'), p: ['He has mended the book, and now he has made her inside sweet. Here {mú} and {dùn} belong together.'] }
  ],
  laugh: [
    { t: 'A child laughs', pic: 'peek', act: 'Pull her hands away from her face', undo: 'Touch her hands to do it again', row: sent('c34969d1', 'The child’s laughter makes me happy.', ['laughter', 'child', 'the', 'is sweet', 'against', 'me']), p: ['The laughter is sweet to me, {mọ́ mi}.'] },
    { t: 'A mother smiles', pic: 'smile', act: 'Bring the child to his mother', undo: 'Touch him to do it again', row: sent('a5172df1', 'The mother smiled at her child.', ['mother', 'laugh', 'softly', 'to', 'child', 'her']), p: ['{rẹ́rìn-ín} is “to laugh”, and {músẹ́} is “softly”. To laugh softly is to smile.'] }
  ],
  stone: [{ pic: 'stone', act: 'Let him throw it', undo: 'Touch the stone to throw it again', row: line('Òkò àbínújù kì í pẹyẹ', 'A stone thrown in anger does not kill a bird.', 'thrown stone', 'of too much anger', 'does', 'not', 'kill a bird'), p: ['What you do in great anger usually goes wrong.'] }],
  say: [
    { t: 'He is crying', pic: 'tears', act: 'Dry his tears', undo: 'Touch the cloth to do it again', row: sent('08a5ef78', 'Don’t cry. Everything will be fine.', ['don’t', 'cry', 'thing', 'all', 'will', 'be good']), p: ['{Má sunkún} is “don’t cry”.'] },
    { t: 'Something in the dark', pic: 'lamp', act: 'Bring the lamp closer', undo: 'Pull the lamp away again', row: sent('3cb41c38', 'Don’t be afraid.', ['don’t', 'do', 'fear']), p: ['It was only the goat. {Má ṣe bẹ̀rù} is a longer way to say {má bẹ̀rù}.'] }
  ],
  sorry: [
    { t: 'You did it', pic: 'sorry', act: 'Offer him the orange', undo: again, row: line('má bínú', 'I’m sorry.', dont, 'be angry'), p: ['She did something wrong. So she asks him not to be angry with her.'] },
    { t: 'You did not do it', pic: 'raise', act: 'Help him up', undo: 'Touch him to do it again', row: row('I’m sorry that happened to you.', k('pele_sorry', 'sorry')), p: ['She did not make him fall. {Pẹ̀lẹ́} tells him that she has seen it and feels it with him. <a href="../greetings/#part-6">To somebody who has had a loss you can say more.</a>'] }
  ],
  love: [
    { t: 'I love you', pic: 'give', act: 'Give her your heart', undo: again, row: sent('83ede680', 'I love you.', ['I', 'love', 'you']), p: ['You can say it to your mother, to a friend, or to the person you want to marry.'] },
    { t: 'Very much', pic: 'gather', act: 'Bring the little ones to her', undo: 'Touch them to do it again', row: sent('51c1fa00', 'I love my younger brothers and sisters very much.', ['I', 'love', 'several', 'younger sibling', 'my', 'very much']), p: ['{nífẹ̀ẹ́} is another word for “to love”. Its two parts say “to have love”.'] },
    { t: 'Without end', pic: 'endless', act: 'Pull out the cloth until you find its end', undo: again, row: sent('aab1b437', 'Parents’ love for their child has no end.', ['love', 'several', 'parent', 'for', 'child', 'their', 'not', 'have', 'end']), p: ['{ìfẹ́} is the feeling itself, “love”. Here it <a href="../first/#part-6">comes first</a>, because the sentence is about love.'] }
  ]
};

// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const OWN = s('oní', 'one who has'), SPOIL = (yo_) => s(yo_, 'spoil');
const HISTORY = {
  idunnu: grown(s('ìdùnnú', 'happiness'), [i_, s('dùn', 'be sweet'), inside], [0, 1, 2, 3, 5, 6], 'The “i” of {inú} drops out, and the rest of it joins {dùn}.'),
  ibanuje: grown(s('ìbànújẹ́', 'sadness'), [i_, SPOIL('bà'), inside, SPOIL('jẹ́')], [0, 1, 2, 4, 5, 6, 7], '{bàjẹ́}, “to be spoilt”, opens up, and {inú} goes into the middle.'),
  iyalenu: grown(s('ìyàlẹ́nu', 'surprise'), [i_, s('yà', 'split open'), s('ní', 'at'), k('enu_mouth', 'mouth')], [0, 1, 2, 3, 5, 6, 7], 'In English your jaw drops. Here your mouth splits open. {ní} gives its high tone to {ẹnu}, and its “n” becomes “l”.', { 4: 4 }),
  igboya: grown(s('ìgboyà', 'courage'), [i_, s('gbó', 'be ripe'), k('aya_chest', 'chest')], [0, 1, 2, 3, 5, 6], '{gbó} is said of a fruit that is ripe, and of a person who is mature. If your chest is ripe, you have courage.'),
  ayanfe: grown(s('àyànfẹ́', 'beloved'), [a_, s('yàn', 'choose'), k('fe_want', 'love')], [0, 1, 2, 3, 4, 5], 'This is the person you have chosen and love.'),
  aridunnu: grown(s('àrídùnnú', 'a joy to see'), [a_, k('ri_see', 'see'), s('dùnnú', 'be happy')], [0, 1, 2, 3, 4, 5, 6, 7], 'You are happy because you see this person. {dùnnú} is the end of {ìdùnnú}, “happiness”.'),
  onisuuru: grown(s('onísùúrù', 'a patient person'), [OWN, s('sùúrù', 'patience')], [0, 1, 2, 3, 4, 5, 6, 7], 'The two words are simply put together.'),
  alaaanu: grown(s('aláàánú', 'a kind person'), [OWN, s('àánú', 'pity, mercy')], [0, 1, 2, 3, 4, 5, 6], 'When the next word begins with “a”, the vowels of {oní} turn into “a” too, and its “n” becomes “l”.')
};

const SAYING = { patience: ['Kò sí ohun tí sùúrù-ú sè tí kò jinná.', 'There is nothing that patience cooks that is not well cooked.'], word: ['Ọ̀rọ̀ pẹ̀lẹ́ níí yọ obì lápò; ọ̀rọ̀ líle níí yọ ọfà lápó.', 'A gentle word brings the kola nut out of the bag; a harsh word brings the arrow out of the quiver.'], cheek: ['Ẹ̀rẹ̀kẹ́ ni ilé ẹ̀rín.', 'The cheek is the home of laughter.'] };
for (const [t] of Object.values(SAYING)) s(t.replace(/[.;“”]/g, ''), '');
const look = (n, attrs = '') => `<div class="look" data-scene="${n}" ${attrs}></div>`, cards = (key) => `<div class="cards${M[key].length === 3 ? ' three' : ''}">${M[key].map((m, i) => `<div class="one">${moments(`${key}-${i}`, [m])}</div>`).join('\n')}</div>`;
const table = (head, rows) => `<div class="names pairs${rows[0].length === 3 ? ' three' : ''}"><table>${head ? `<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${prose(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, words = (...l) => `<div class="answer">${l.map((t) => `<p>${prose(t)}</p>`).join('\n')}</div>`;
for (const t of ['ṣé ebi ń pa ẹ́', 'ṣé inú rẹ dùn']) s(t, '');

// ---- every feeling in a list
const LIST = [['It comes to you', ['hungry', HUNGER], ['thirsty', thirst], ['cold', cold], ['sleepy', s('oorun', 'sleep')], ['scared', fear], ['tired']], ['It happens inside you', ['happy', s('ìdùnnú', 'happiness'), s('ayọ̀', 'joy')], ['sad', s('ìbànújẹ́', 'sadness')], ['angry', s('ìbínú', 'anger')], ['calm'], ['ashamed', s('ìtìjú', 'shame, shyness')], ['love', k('ife_love', 'love')]]];
const MORE = [['surprise', 'ìyàlẹ́nu'], ['courage', 'ìgboyà'], ['patience', 'sùúrù'], ['contentment', 'ìtẹ́lọ́rùn'], ['jealousy', 'owú'], ['pity, mercy', 'àánú'], ['hope', 'ìrètí'], ['peace', 'àlàáfíà'], ['a feeling, any feeling', 'ìmọ̀lára']].map(([en, y]) => [en, s(y, en)]);
const item = ([key, ...nouns]) => { const f = FEEL[key]; return `<li><span class="en">${key === 'love' ? 'I love you' : 'I am ' + f.name}</span> ${f.say ? prose(`[[${f.yo}|${f.say}]]`) : `<b lang="yo">${f.yo}</b>`} ${nouns.map((n) => `<i>${n.en}: ${n.say ? prose(`[[${n.yo}|${n.say}]]`) : yo(n.yo)}</i>`).join(' ')}</li>`; };
const names = `<div class="names says">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(item).join('\n')}\n</ul></div>`).join('\n')}
<div><h3>More names of feelings</h3><ul class="short">
${MORE.map(([en, w]) => `<li><b lang="yo">${w.yo}</b> <span>${en}</span></li>`).join('\n')}
</ul><h3>What a face does</h3><ul class="short">
<li>${prose('[[rẹ́rìn-ín|kit:rerin-in_laugh]]')} <span>to laugh</span></li>
<li>${prose('<b lang="yo">rẹ́rìn-ín músẹ́</b>')} <span>to smile</span></li>
<li>${prose('[[sunkún|kit:sunkun_weep]]')} <span>to cry</span></li>
</ul></div>
</div>`;
const PAGE = [
  { part: 1, h: 'Hunger is killing me', p: ['Hunger, thirst, cold and fear are waiting for somebody. Pull one of them onto the girl, and see what it does to her. Then move it over to the boy.'] },
  { id: 'visit', at: [look('visit')], after: ['Each of them has its own way of getting at you:'], more: [table(null, [['{Ebi ń pa mí.}<br>I am hungry.', 'Hunger is killing me.'], ['{Òǹgbẹ ń gbẹ mí.}<br>I am thirsty.', 'Thirst is drying me.'], ['{Òtútù ń mú mi.}<br>I am cold.', 'Cold is holding me.'], ['{Ẹ̀rù ń bà mí.}<br>I am scared.', 'Fear is hitting me.'], ['{Oorun ń kùn mí.}<br>I am sleepy.', 'Sleep is coming over me.']]), words('The small {ń} in the middle says that it is happening now, like “-ing” in English. <a href="../when/#begun">It can also be something that was going on yesterday.</a>')] },
  { id: 'somebody', h: 'Are you hungry?', before: ['To talk about somebody else, you only change the last word. To ask, <a href="../asking/#came">you put {ṣé} in front</a>.'], at: [table(null, [['I am hungry.', '{Ebi ń pa mí.}'], ['Are you hungry?', '{Ṣé ebi ń pa ẹ́?}'], ['He is hungry.<br>She is hungry.', '{Ebi ń pa á.}']])], after: ['The boy was {á} when he was hungry, but {u} when he was cold? {pa} ends in “a”, and {mú} ends in “u”. The word for “him” or “her” repeats the last vowel of the verb. So once you know the verb, you know the word for “him” too.'] },
  { id: 'load', h: 'It has tired me', before: ['When you say “It’s raining”, nobody asks what “it” is. Yorùbá has an “it” like that for being tired. Put the basins on her head, one by one.'], at: [look('load')], after: ['{Ó} is “it”. {díẹ̀}, “a little”, and {gan-an}, “very”, stand at the end.'], q: 'The sentence about hunger is recorded. In the other pictures up to here you can touch the single words. A word that stays silent is not recorded yet.' },

  { part: 2, h: 'My heart sank', p: ['In English your heart can sink or jump, and you can have butterflies in your stomach. Now and then English describes a feeling by what happens to a part of your body.', 'Yorùbá does this even for plain “happy” and “sad”. The part it talks about is {inú}, your inside. <a href="../body/#part-5">A room and a box have an {inú} too.</a>'] },
  { id: 'inside', before: ['The round window shows her inside. Do something to it, and see how she feels.'], at: [cards('inside')], after: ['To ask somebody, change “my” to “your”: {Ṣé inú rẹ dùn?} “Are you happy?”', 'Anger is in your inside too: {Inú bí mi.} “I am angry.”'] },
  { id: 'names-made', h: 'Happiness and sadness', before: ['English makes “sadness” out of “sad” by adding “-ness” at the end. Yorùbá adds {ì} at the front. In both of these words you can find {inú} again.'], at: [grows(HISTORY, 'idunnu', 'ibanuje')] },
  { id: 'chest', h: 'A fright, and then calm', before: ['Two other places have feelings of their own: your chest, {àyà}, and your heart, {ọkàn}.'], at: [cards('chest')], after: ['The names of some feelings have a part of the body in them as well. Surprise has the mouth, and courage has the chest. <a href="../in-colour/#hardship">The word for hardship has red eyes in it.</a>'], more: [grows(HISTORY, 'iyalenu', 'igboya')] },

  { part: 3, h: 'You cheered me up', p: ['Often it is somebody else who makes you happy or sad. In English you can say “You cheered me up”. The verb is “cheer up”, and “me” goes between its two parts.', 'Yorùbá does the same with {bàjẹ́}, “to spoil”. {bà} and {jẹ́} move apart, and “me” goes in between. After “me” comes the place, just as in “He hit me in the stomach”: {nínú}, “at the inside”.'] },
  { id: 'done', before: ['Her book is lying on the floor, and here comes her brother.'], at: [cards('done')], after: ['Helping and surprising somebody work in the same way. <a href="../body/#help">See help at the hand and surprise at the mouth.</a>'] },
  { id: 'laugh', h: 'A laugh and a smile', before: ['A laugh can make you happy too. And sometimes somebody only has to come in.'], at: [cards('laugh')], after: ['When you smile, everybody can see it on your cheeks. So there is a proverb:'], more: [`<p class="verse" id="cheek"><span lang="yo">${SAYING.cheek[0]}</span> ${SAYING.cheek[1]}</p>`] },

  { part: 4, h: 'Don’t be afraid', p: ['“It scares me” begins with the thing that scares you. “I am scared” begins with you. Both languages have both ways of saying it.', 'You need the second way if you want to say “Don’t be afraid”. You cannot tell fear to go away, but you can talk to the person who is afraid.'] },
  { id: 'turn', before: ['Turn the sentence round, and she comes to the front. Then help her to let go of it.'], at: [`<div class="several" id="turns">${TURN_T.map(({ key, t }) => `<div class="moments" id="turn-${key}"><div class="answer"><h4>${t}</h4></div>${look('turn', `data-key="${key}"`)}</div>`).join('\n')}</div>`], after: ['All three side by side:'], more: [table(['The feeling comes first', 'You come first', 'Don’t!'], [['{Ẹ̀rù bà mí}', '{Mo bẹ̀rù}<br>I am afraid', '{Má bẹ̀rù}<br>don’t be afraid'], ['{Inú bí mi}', '{Mo bínú}<br>I am angry', '{Má bínú}<br>don’t be angry'], ['{Ojú tì mí}', '{Mo tijú}<br>I am shy', '{Má tijú}<br>don’t be shy']]), words('In the second way the verb and its noun have become one word: {bà} and {ẹ̀rù} make {bẹ̀rù}. <a href="../after-the-verb/#part-3">See how two words become one.</a>', 'The two ways are not quite the same. In his textbook E. C. Rowlands says that in the first one the feeling comes over you by itself, and in the second one you have it under your control.')] },
  { id: 'stone', h: 'A stone thrown in anger', before: ['He is so angry that he wants to throw a stone at a bird in the tree. A proverb says what will happen.'], at: [cards('stone')], after: ['You know more of these words than you may think. {àbínújù}, “too much anger”, has {bínú} in it. {pẹyẹ} is made of {pa}, “to kill”, and {ẹyẹ}, “bird”. It is the same {pa} as in {Ebi ń pa mí}.'] },

  { part: 5, h: 'What to say to somebody', p: ['If you know how somebody feels, you may want to say something kind. <a href="../asking/#part-5">If you are not sure, you can ask.</a> It often begins with {má}, “don’t”.'] },
  { id: 'say', at: [cards('say')] },
  { id: 'sorry', h: 'Two kinds of sorry', before: ['In English you say “sorry” when you have done something wrong. You also say it when somebody falls and it was not your fault at all. Yorùbá has a different word for each.'], at: [cards('sorry')] },
  { id: 'gentle', h: 'A gentle word', before: ['{pẹ̀lẹ́} is also “gentle”. This proverb tells you what a gentle word can do. The kola nut is what you offer to a guest.'], verse: SAYING.word },

  { part: 6, h: 'I love you', p: ['Does love come over you, like hunger and fear? In this sentence it does not. You are at the front, just as in English.'] },
  { id: 'love', at: [cards('love')], after: ['English uses “love” for people and for food. {fẹ́ràn} can do that too: [[Mo fẹ́ràn ọbẹ̀ ewúro.|ex:eeb8687d]] “I like bitterleaf soup.”'] },
  { id: 'love-made', h: 'Names for somebody you love', at: [grows(HISTORY, 'ayanfe', 'aridunnu')] },

  { part: 7, h: 'Angry today, or an angry person?', p: ['“She is happy” and “she is patient” look alike in English. But the first one is about today, and the second one is about what she is always like.', 'The sentences above are for today. For what somebody is always like, Yorùbá can say what that person has. A patient person is “one who has patience”. <a href="../joining/#part-5">House owners and sellers are named with the same {oní}.</a>'] },
  { id: 'like', at: [grows(HISTORY, 'onisuuru', 'alaaanu')] },
  { id: 'patience', h: 'What patience cooks', before: ['The same {sùúrù} is the cook in a proverb, which people use for any work that takes long.'], verse: SAYING.patience, after: ['{sè} is “to cook”, and {jinná} is “to be cooked right through”. <a href="../cooking/#fix">You say it when you take the pot off the fire.</a>'] },

  { part: 8, h: 'All the feelings in a list', p: ['Touch a red word to hear it. The black ones are not recorded yet. Under each sentence you find the name of the feeling itself.'] },
  { id: 'names', at: [names], after: ['People often type these sentences without the marks: Ebi n pa mi, Inu mi dun, Inu mi baje, Eru n ba mi, Mo feran re.', 'To practise these sentences, play <a href="../../topics/?t=feelings&amp;l=2">three games about feelings</a>. For a small child there are <a href="../../topics/?t=feelings">easier games with a voice</a>.'], q: 'Where this comes from: some of the sentences are our own recordings. The others are from Rowlands’ Teach Yourself Yoruba, Yorùbá Yé Mi, a course by Hans Wolff, Mark Dingemanse’s study of Yorùbá body words, and Wiktionary. Two proverbs, about the stone and about patience, and the one about the cheek are from Oyekan Owomoyela’s The Good Person. The one about the gentle word is on Wiktionary. We put together {Ó rẹ̀ mí gan-an}, {Mo tijú} and {Ṣé ebi ń pa ẹ́?} ourselves.' }
];
const TOC = [['Hunger is killing me', 'Hungry, thirsty, cold, scared and tired.', 'Hunger'], ['My heart sank', 'Happy, sad, frightened and calm.', 'Heart'], ['You cheered me up', 'When somebody else makes you happy or sad.', 'Others'], ['Don’t be afraid', 'And don’t be angry, and don’t be shy.', 'Don’t'], ['What to say to somebody', 'Don’t cry, and two kinds of sorry.', 'Say'], ['I love you', 'And names for somebody you love.', 'Love'], ['Angry today, or an angry person?', 'Patience and kindness.', 'Like'], ['All the feelings in a list', 'To come back to.', 'List']];
const more = `<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>`;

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
<link rel="stylesheet" href="../greetings/page.css">
<link rel="stylesheet" href="../looks/opening.css">
<link rel="stylesheet" href="../after-the-verb/page.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<div class="look mirror first-wall" data-scene="mirror" role="group" aria-label="A girl by a wall. Touch a feeling and she has it."></div>
<section class="answer">
<p class="nojs">${Object.values(FEEL).map((x) => `${yo(x.yo)}. ${x.name === 'in love' ? '' : `I am ${x.name}: `}${x.en}`).join(' ')}</p>
<p>${prose('When she is hungry, she says that hunger is killing her: {Ebi ń pa mí}. Nobody is dying. It is the everyday way to say “I am hungry”.')}</p>
<p>${prose('On a hot day you may say “This heat is killing me”. The heat is doing something to you. You say it like that in Yorùbá when you are hungry, thirsty, cold, scared or sleepy.')}</p>
<p>${prose('If you came for “I love you”, it is [[Mo fẹ́ràn rẹ|ex:83ede680]]. <a href="#part-6">Part 6 has more about love</a>, and there is <a href="#part-8">a list of all the feelings</a> at the end.')}</p>
</section>
${more}
</main>
<footer><a href="../describing/">Describing things in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../body/">Parts of the body in Yorùbá</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../../">All the games</a></footer>
${['puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x))].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const from = (d, l) => l.map((n) => fs.readFileSync(new URL(`${d}/${n}.js`, import.meta.url), 'utf8'));
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, feel: FEEL, visit: VISIT, load: LOAD, turn: TURN, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map(({ p, ...m }, i) => [`${key}-${i}`, [m]]))) }, null, 1) + '\n',
  'index.html': html, 'puppets.js': '// Made by build.mjs out of ../body/ and girl.js. Change it there.\n(() => {\n' + [...from('../body', ['brush', 'hand', 'rig', 'kids', 'child']), ...from('.', ['girl'])].join('\n') + '\n})();\n'
}, 'dev/games/yoruba/feelings/build.mjs');
console.log(`${Object.keys(FEEL).length} feelings, ${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

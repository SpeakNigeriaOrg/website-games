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
    { t: 'Sweet', pic: 'sweeten', act: 'Give her the orange', undo: again, row: line('Inú mi dùn', 'I am happy.', inside, mi, 'is sweet'), p: ['{dùn} is “to be sweet”, and you can say it of an orange as well. The “is” is already in the verb, so <a href="../describing/">the sentence needs no other word for it</a>.'] },
    { t: 'Spoilt', pic: 'spoil', act: 'Pull the cloud over', undo: 'Pull the cloud away again', row: line('Inú mi bàjẹ́', 'I am sad.', inside, mi, 'is spoilt'), p: ['{bàjẹ́} is “to be spoilt”. You also say it of food that has gone bad, and of something that is broken.'] }
  ],
  chest: [
    { t: 'Snapped', pic: 'snap', act: 'Pull until it snaps', undo: again, row: line('Àyà mi já', 'I got a fright.', { ...k('aya_chest', 'chest') }, mi, 'snaps'), p: ['{já} is “to snap”, as a rope does when you pull too hard. Something has frightened you so suddenly that your chest snaps.'] },
    { t: 'Landed', pic: 'land', act: 'Bring her heart down to the ground', undo: again, row: line('Ọkàn mi balẹ̀', 'I feel calm again.', 'heart', mi, 'has landed'), p: ['{balẹ̀} is “to land”, as a bird does. When the worry is over, your heart is not in the air any more, so it has landed.'] }
  ],
  done: [
    { t: 'He made me sad', pic: 'step', act: 'Let him walk past her', undo: 'Touch him to do it again', row: line('ó bà mí nínú jẹ́', 'He made me sad.', 'he', { yo: 'bà', en: 'spoil' }, me, 'at the inside', 'spoil'), p: ['He stepped on her book, so he spoilt her at the inside. {bà} and {jẹ́} belong together, and “me” stands in between.'] },
    { t: 'He made me happy', pic: 'mend', act: 'Let him bring the book back', undo: again, row: line('ó mú mi nínú dùn', 'He made me happy.', 'he', { yo: 'mú', en: 'make' }, { yo: 'mi', en: 'me' }, 'at the inside', 'sweet'), p: ['He has mended the book, so now he has made her inside sweet. This time {mú} and {dùn} belong together.'] }
  ],
  laugh: [
    { t: 'A child laughs', pic: 'peek', act: 'Pull her hands away from her face', undo: 'Touch her hands to do it again', row: sent('c34969d1', 'The child’s laughter makes me happy.', ['laughter', 'child', 'the', 'is sweet', 'against', 'me']), p: ['The verb is {dùn} again. The laughter is sweet, and {mọ́ mi} says to whom: to me.'] },
    { t: 'A mother smiles', pic: 'smile', act: 'Bring the child to his mother', undo: 'Touch him to do it again', row: sent('a5172df1', 'The mother smiled at her child.', ['mother', 'laugh', 'softly', 'to', 'child', 'her']), p: ['{rẹ́rìn-ín} is “to laugh”, and {músẹ́} is “softly”. So to smile is to laugh softly.'] }
  ],
  stone: [{ pic: 'stone', act: 'Let him throw it', undo: 'Touch the stone to throw it again', row: line('Òkò àbínújù kì í pẹyẹ', 'A stone thrown in anger does not kill a bird.', 'thrown stone', 'of too much anger', 'does', 'not', 'kill a bird'), p: ['The bird flies away, because he was too angry to aim.'] }],
  say: [
    { t: 'He is crying', pic: 'tears', act: 'Dry his tears', undo: 'Touch the cloth to do it again', row: sent('08a5ef78', 'Don’t cry. Everything will be fine.', ['don’t', 'cry', 'thing', 'all', 'will', 'be good']), p: ['The second half is the reason to stop.'] },
    { t: 'Something in the dark', pic: 'lamp', act: 'Bring the lamp closer', undo: 'Pull the lamp away again', row: sent('3cb41c38', 'Don’t be afraid.', ['don’t', 'do', 'fear']), p: ['There is nothing to be afraid of, because it was only the goat. {Má ṣe bẹ̀rù} is a longer way to say {má bẹ̀rù}.'] }
  ],
  sorry: [
    { t: 'You did it', pic: 'sorry', act: 'Offer him the orange', undo: again, row: line('má bínú', 'I’m sorry.', dont, 'be angry'), p: ['He may be angry with her, so she asks him not to be: {má bínú} is the “don’t be angry” from the last part.'] },
    { t: 'You did not do it', pic: 'raise', act: 'Help him up', undo: 'Touch him to do it again', row: row('I’m sorry that happened to you.', k('pele_sorry', 'sorry')), p: ['It was not her fault. {Pẹ̀lẹ́} tells him that she has seen it and feels it with him. <a href="../greetings/#part-6">To somebody who has had a loss you can say more.</a>'] }
  ],
  love: [
    { t: 'I love you', pic: 'give', act: 'Give her your heart', undo: again, row: sent('83ede680', 'I love you.', ['I', 'love', 'you']), p: ['{fẹ́ràn} is “to love”. You can say this to your mother, to a friend, or to the person you want to marry.'] },
    { t: 'Very much', pic: 'gather', act: 'Bring the little ones to her', undo: 'Touch them to do it again', row: sent('51c1fa00', 'I love my younger brothers and sisters very much.', ['I', 'love', 'several', 'younger sibling', 'my', 'very much']), p: ['{nífẹ̀ẹ́} is another word for “to love”. Its two parts say “to have love”.'] },
    { t: 'Without end', pic: 'endless', act: 'Pull out the cloth until you find its end', undo: again, row: sent('aab1b437', 'Parents’ love for their child has no end.', ['love', 'several', 'parent', 'for', 'child', 'their', 'not', 'have', 'end']), p: ['{ìfẹ́} is the noun, “love”. It <a href="../first/#part-6">comes first</a>, because the sentence is about love.'] }
  ]
};

// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const OWN = s('oní', 'one who has'), SPOIL = (yo_) => s(yo_, 'spoil');
const HISTORY = {
  idunnu: grown(s('ìdùnnú', 'happiness'), [i_, s('dùn', 'be sweet'), inside], [0, 1, 2, 3, 5, 6], 'These are the pieces of {Inú mi dùn} without “my”. The “i” of {inú} drops out, and the rest of it joins {dùn}.'),
  ibanuje: grown(s('ìbànújẹ́', 'sadness'), [i_, SPOIL('bà'), inside, SPOIL('jẹ́')], [0, 1, 2, 4, 5, 6, 7], 'The verb here is {bàjẹ́}, “to be spoilt”. It opens up, and {inú} goes into the middle.'),
  iyalenu: grown(s('ìyàlẹ́nu', 'surprise'), [i_, s('yà', 'split open'), s('ní', 'at'), k('enu_mouth', 'mouth')], [0, 1, 2, 3, 5, 6, 7], 'When you are surprised, your mouth opens, so surprise is “splitting open at the mouth”. {ní} gives its high tone to {ẹnu}, and its “n” becomes “l”.', { 4: 4 }),
  igboya: grown(s('ìgboyà', 'courage'), [i_, s('gbó', 'be ripe'), k('aya_chest', 'chest')], [0, 1, 2, 3, 5, 6], '{gbó} is said of a fruit that is ripe, and of a person who is mature. So somebody with a grown-up chest has courage.'),
  ayanfe: grown(s('àyànfẹ́', 'beloved'), [a_, s('yàn', 'choose'), k('fe_want', 'love')], [0, 1, 2, 3, 4, 5], '{yàn} is “to choose”, so this is the person whom you have chosen and love.'),
  aridunnu: grown(s('àrídùnnú', 'a joy to see'), [a_, k('ri_see', 'see'), s('dùnnú', 'be happy')], [0, 1, 2, 3, 4, 5, 6, 7], '{rí} is “to see”, and {dùnnú} is the end of {ìdùnnú}, “happiness”. So this is somebody who makes you happy as soon as you see them.'),
  onisuuru: grown(s('onísùúrù', 'a patient person'), [OWN, s('sùúrù', 'patience')], [0, 1, 2, 3, 4, 5, 6, 7], '{sùúrù} is “patience”, so this is one who has patience. The two words are simply put together.'),
  alaaanu: grown(s('aláàánú', 'a kind person'), [OWN, s('àánú', 'pity, mercy')], [0, 1, 2, 3, 4, 5, 6], '{àánú} is “mercy”, so this is one who has mercy. Here the next word begins with “a”, so the vowels of {oní} turn into “a” too, and its “n” becomes “l”.')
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
  { part: 1, h: 'Hunger is killing me', p: ['In these sentences the feeling comes first and you come last, because the feeling is the one that does something. The picture shows hunger, thirst, cold and fear as if they were alive. Pull one of them onto the girl, and see what it does to her. Then move it over to the boy.'] },
  { id: 'visit', at: [look('visit')], after: ['Each of them does something different to you, so each has its own verb:'], more: [table(null, [['{Ebi ń pa mí.}<br>I am hungry.', 'Hunger is killing me.'], ['{Òǹgbẹ ń gbẹ mí.}<br>I am thirsty.', 'Thirst is drying me.'], ['{Òtútù ń mú mi.}<br>I am cold.', 'Cold is holding me.'], ['{Ẹ̀rù ń bà mí.}<br>I am scared.', 'Fear is hitting me.'], ['{Oorun ń kùn mí.}<br>I am sleepy.', 'Sleep is coming over me.']]), words('The small {ń} before the verb is the same in all five. It says that something is going on, like “-ing” in English. <a href="../when/#begun">It can also be something that was going on yesterday.</a>')] },
  { id: 'somebody', h: 'Are you hungry?', before: ['The person is the last word of the sentence, so to talk about somebody else you change only that word. To ask, <a href="../asking/#came">you put {ṣé} in front</a>.'], at: [table(null, [['I am hungry.', '{Ebi ń pa mí.}'], ['Are you hungry?', '{Ṣé ebi ń pa ẹ́?}'], ['He is hungry.<br>She is hungry.', '{Ebi ń pa á.}']])], after: ['You may have noticed that the boy was {á} when he was hungry, but {u} when he was cold. The reason is in the verb. The word for “him” or “her” repeats the verb’s last vowel, so after {pa} it is {á}, and after {mú} it is {u}. Once you know the verb, you also know the word for “him”.'] },
  { id: 'load', h: 'It has tired me', before: ['Being tired is different, because there is no noun like “hunger” in the sentence. Something has tired you, but you only call it “it”. English does this when it says “It’s raining”. Put the basins on her head, one by one, and see how the sentence grows.'], at: [look('load')], after: ['{Ó} is the “it”. To say how tired you are, you add a word at the end: {díẹ̀}, “a little”, or {gan-an}, “very”.'], q: 'The sentence about hunger is recorded. In the other pictures up to here you can touch the single words. A word that stays silent is not recorded yet.' },

  { part: 2, h: 'My heart sank', p: ['Hunger comes to you from outside. Happiness and sadness are in you, so the sentence begins with a part of your body. English does this now and then, when your heart sinks or you have butterflies in your stomach.', 'Yorùbá does it even for plain “happy” and “sad”. The part is {inú}, your inside, which is the same word as <a href="../body/#part-5">the inside of a room or a box</a>.'] },
  { id: 'inside', before: ['What you say about your inside is what you could also say about food: it is sweet, or it is spoilt. The round window shows her inside. Do something to it, and see how she feels.'], at: [cards('inside')], after: ['To ask somebody, change “my” to “your” and put {ṣé} in front again: {Ṣé inú rẹ dùn?} “Are you happy?”', 'Anger is in the inside too, but there the inside does something to you, as hunger does: {Inú bí mi.} “I am angry.”'] },
  { id: 'names-made', h: 'Happiness and sadness', before: ['You also need names for these feelings, to speak about happiness itself. English makes “sadness” out of “sad” by adding “-ness” at the end. Yorùbá adds {ì} at the front of “sweet inside” and “spoilt inside”, so you can still find {inú} in both words.'], at: [grows(HISTORY, 'idunnu', 'ibanuje')] },
  { id: 'chest', h: 'A fright, and then calm', before: ['The inside is for happy, sad and angry. A fright and the calm after it are felt in two other places: in your chest, {àyà}, and in your heart, {ọkàn}.'], at: [cards('chest')], after: ['Other feelings also have a part of the body in their name. Surprise has the mouth, and courage has the chest again. <a href="../in-colour/#hardship">The word for hardship has red eyes in it.</a>'], more: [grows(HISTORY, 'iyalenu', 'igboya')] },

  { part: 3, h: 'You cheered me up', p: ['So far nobody else was in the sentence. But often it is another person who makes you happy or sad, and then the sentence needs a place for both of you. English can put you between two parts of a verb: in “You cheered me up”, the verb is “cheer up”, and “me” stands in the middle.', 'Yorùbá does the same with {bàjẹ́}, “to spoil”. {bà} and {jẹ́} move apart, and “me” goes in between. After “me” you say where you were hurt, as in “He hit me in the stomach”. Here that is {nínú}, “at the inside”.'] },
  { id: 'done', before: ['See how this works with the girl and her brother. Her book is lying on the floor, and he does not see it.'], at: [cards('done')], after: ['You can use this pattern for more than feelings. <a href="../body/#help">In Yorùbá you help somebody at the hand, and you surprise somebody at the mouth.</a>'] },
  { id: 'laugh', h: 'A laugh and a smile', before: ['Nobody has to mend a book to make you happy. Sometimes it is enough that a child laughs, or that somebody comes in.'], at: [cards('laugh')], after: ['When somebody laughs or smiles, you see it first on the cheeks. So a proverb says that laughter lives there:'], more: [`<p class="verse" id="cheek"><span lang="yo">${SAYING.cheek[0]}</span> ${SAYING.cheek[1]}</p>`] },

  { part: 4, h: 'Don’t be afraid', p: ['You have said {Ẹ̀rù ń bà mí}, in which fear comes first. But you cannot use that sentence to say “Don’t be afraid”, because you would be talking to the fear. You have to talk to the person, so the person must come first.', 'Yorùbá has a second way of saying it for this, just as English has “It scares me” and “I am scared”.'] },
  { id: 'turn', before: ['Turn each sentence round, and she comes to the front. Then help her to let go of the feeling.'], at: [`<div class="several" id="turns">${TURN_T.map(({ key, t }) => `<div class="moments" id="turn-${key}"><div class="answer"><h4>${t}</h4></div>${look('turn', `data-key="${key}"`)}</div>`).join('\n')}</div>`], after: ['Here are the three feelings side by side, so that you can see that all of them change in the same way:'], more: [table(['The feeling comes first', 'You come first', 'Don’t!'], [['{Ẹ̀rù bà mí}', '{Mo bẹ̀rù}<br>I am afraid', '{Má bẹ̀rù}<br>don’t be afraid'], ['{Inú bí mi}', '{Mo bínú}<br>I am angry', '{Má bínú}<br>don’t be angry'], ['{Ojú tì mí}', '{Mo tijú}<br>I am shy', '{Má tijú}<br>don’t be shy']]), words('When the person comes first, the feeling moves behind the verb, and the two become one word: {bà} and {ẹ̀rù} make {bẹ̀rù}. <a href="../after-the-verb/#part-3">You can see how this happens in the lesson about what comes after the verb.</a>', 'The two ways also differ a little in meaning. In his textbook E. C. Rowlands says that in the first one the feeling comes over you by itself, and in the second one you have it under your control.')] },
  { id: 'stone', h: 'A stone thrown in anger', before: ['{Má bínú} is good advice, and a proverb gives the reason for it. This boy is so angry that he wants to throw a stone at a bird in the tree. See what happens.'], at: [cards('stone')], after: ['People say this to somebody who is about to do something in great anger. The long words in it are made of words that you know. {àbínújù}, “too much anger”, has {bínú} in it. {pẹyẹ} is {pa}, “to kill”, and {ẹyẹ}, “bird”, so the verb is the same {pa} as in {Ebi ń pa mí}.'] },

  { part: 5, h: 'What to say to somebody', p: ['When you can see how somebody feels, you can say something kind, and this often begins with {má}, “don’t”, as in the last part. <a href="../asking/#part-5">If you are not sure how somebody feels, you can ask first.</a>'] },
  { id: 'say', at: [cards('say')] },
  { id: 'sorry', h: 'Two kinds of sorry', before: ['For “sorry” you have to choose between two words. In English you say it when you have done something wrong, and also when somebody falls and it was not your fault at all. Yorùbá has a different word for each.'], at: [cards('sorry')] },
  { id: 'gentle', h: 'A gentle word', before: ['{pẹ̀lẹ́} is also the word for “gentle”. A proverb says what you get for a gentle word and what you get for a harsh one. The good thing in it is a kola nut, because that is what people offer to a guest.'], verse: SAYING.word },

  { part: 6, h: 'I love you', p: ['Love is not like hunger and fear in Yorùbá. Those come to you and do something to you, but love is something that you do. So you stand at the front of the sentence, just as in English.'] },
  { id: 'love', at: [cards('love')], after: ['You can use {fẹ́ràn} for things as well, as English does when people “love” a food: [[Mo fẹ́ràn ọbẹ̀ ewúro.|ex:eeb8687d]] “I like bitterleaf soup.”'] },
  { id: 'love-made', h: 'Names for somebody you love', before: ['You can also call somebody by a name that says what you feel for them. These two names are for somebody you love.'], at: [grows(HISTORY, 'ayanfe', 'aridunnu')] },

  { part: 7, h: 'Angry today, or an angry person?', p: ['All the sentences so far say how somebody feels at the moment. Sometimes you want to say what somebody is always like. English does not show the difference: “She is happy” may be about today, but “she is patient” is about her character, and both have “is”.', 'Yorùbá can name the character as something that the person has. A patient person is “one who has patience”. The word for “one who has” is {oní}, and <a href="../joining/#part-5">house owners and sellers are named with it too</a>.'] },
  { id: 'like', at: [grows(HISTORY, 'onisuuru', 'alaaanu')] },
  { id: 'patience', h: 'What patience cooks', before: ['A proverb explains why it is good to have {sùúrù}. It speaks of patience as a cook, and people use it for any work that takes long.'], verse: SAYING.patience, after: ['{sè} is “to cook”, and {jinná} is “to be cooked right through”. Food that is taken off the fire too early is not {jinná}, and a job done in a hurry is not either. <a href="../cooking/#fix">You will meet {jinná} again in the lesson about cooking.</a>'] },

  { part: 8, h: 'All the feelings in a list', p: ['Here you can look up a feeling quickly. Under each sentence you find the name of the feeling itself. Touch a red word to hear it. The black ones are not recorded yet.'] },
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
<link rel="stylesheet" href="../looks/wide.css">
</head>
<body>
<main>
<h1>${title}</h1>
<div class="look mirror first-wall" data-scene="mirror" role="group" aria-label="A girl by a wall. Touch a feeling and she has it."></div>
<section class="answer">
<p class="nojs">${Object.values(FEEL).map((x) => `${yo(x.yo)}. ${x.name === 'in love' ? '' : `I am ${x.name}: `}${x.en}`).join(' ')}</p>
<p>${prose('When she is hungry, she says that hunger is killing her: {Ebi ń pa mí}. She is not in danger, because this is simply the everyday way to say “I am hungry”.')}</p>
<p>${prose('English does the same on a hot day: “This heat is killing me” says that the heat is doing something to you. In Yorùbá you say it in this way whenever you are hungry, thirsty, cold, scared or sleepy.')}</p>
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

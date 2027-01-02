// Writes words.json, index.html and puppets.js. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/feelings-words.md, which
// says where each form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/feelings/build.mjs            run it after every kit rebuild, and after a change to ../body/child.js or girl.js
//   node dev/games/yoruba/feelings/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, K, X, k, s, sent, slr, joined, line, row, yo, prose, tabs, moments, grown, grows, block, known, said } = kit('feelings-words.md');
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

// ---- longing: the name changes, and the rest of the sentence stays
const longing = s('àárò', 'longing for'), comes = s('sọ', 'comes over'), far = (who, r) => ({ who, row: r });
const FAR = [far('a friend', slr('01208_01598808957', ['longing for', 'Wọnúọlá', 'comes over', 'me'])), far('home', line('Àárò ilé ń sọ mí', 'I miss home.', longing, 'home', '-ing', comes, me)), far('Mum', line('Àárò ìyá mi ń sọ mí', 'I miss my mother.', longing, 'mother', 'my', '-ing', comes, me)), far('you', line('Àárò rẹ ń sọ mí', 'I miss you.', longing, 'you', '-ing', comes, me))];

// ---- turn it round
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
  ask: [
    { t: 'You want to know what has happened', pic: 'goover', act: 'Go over to him', undo: 'Touch her to do it again', row: line('Kí ló dé', 'What is it?', 'what', 'is it', 'has come'), p: ['He is standing by himself and looks unhappy. {dé} is “to arrive”, so word for word she asks what it is that has come. With a friend, the name comes first: {Ọ̀rẹ́ mi, kí ló dé?} “What is it, my friend?”'] },
    { t: 'You want to know what is the matter with him', pic: 'matter', act: 'Ask him', undo: 'Touch it to ask again', row: line('Kí ló ń ṣe ẹ́', 'What is the matter with you?', 'what', 'is it that', '-ing', 'do', 'you'), then: VISIT.hunger.me, p: ['{ṣe} is “to do”, so word for word she asks: “What is doing you?” He answers that it is {ebi}, hunger.'] }
  ],
  bored: [{ pic: 'bored', act: 'Open the door', undo: 'Touch the door to open it again', row: slr('07505_00565274272', ['home', 'already', 'tires', 'me', 'where', 'is it', 'we', 'can', 'go']), p: ['They have been indoors all day, so they have had enough of the house. {ti} says that <a href="../when/#done">this has already happened</a>. After that comes the question: {ibo}, “where”, and {a lè lọ}, “we can go”.'] }],
  chest: [
    { t: 'A fright', pic: 'snap', act: 'Pull until it snaps', undo: again, row: line('Àyà mi já', 'I got a fright.', { ...k('aya_chest', 'chest') }, mi, 'snaps'), p: ['{já} is “to snap”, as a rope does when you pull too hard. Something has frightened you so suddenly that your chest snaps.'] },
    { t: 'A worry', pic: 'jump', act: 'Pull at the string again and again', undo: again, row: line('Àyà mí máa ń já', 'I keep feeling anxious.', { ...k('aya_chest', 'chest') }, 'my', 'keeps', '', 'snapping'), p: ['{máa ń} says that something <a href="../when/#again">happens again and again</a>. A fright is soon over, but a worry comes back each time you think of it.'] }
  ],
  hide: [{ pic: 'hide', act: 'Hide the cloud behind her', undo: 'Touch the cloud to do it again', row: slr('09697_00598800757', ['I', 'not', 'want', 'that', 'matter', 'my', '', 'trouble', 'you']), p: ['She does not want him to worry about her. {ọ̀rọ̀ mí} is “my affairs”, and {dàmú} is “to trouble”.'] }],
  calm: [
    { t: 'You calm somebody down', pic: 'settle', act: 'Bring him down to the ground', undo: again, row: line('Fara balẹ̀', 'Calm down.', 'with the body', 'reach the ground'), p: ['He is so upset that he cannot stand still. {fara} is {fi ara}, “with the body”, so she asks him to come down to the ground with his whole body.'] },
    { t: 'You are calm again', pic: 'land', act: 'Bring her heart down to the ground', undo: again, row: line('Ọkàn mi balẹ̀', 'I feel calm again.', 'heart', mi, 'has landed'), p: ['You say this when the worry is over. Your heart was up in the air, and now it has landed.'] }
  ],
  done: [
    { t: 'He made me sad', pic: 'step', act: 'Let him walk past her', undo: 'Touch him to do it again', row: line('ó bà mí nínú jẹ́', 'He made me sad.', 'he', { yo: 'bà', en: 'spoil' }, me, 'at the inside', 'spoil'), p: ['He stepped on her book, so he spoilt her at the inside. {bà} and {jẹ́} belong together, and “me” stands in between.'] },
    { t: 'He made me happy', pic: 'mend', act: 'Let him bring the book back', undo: again, row: line('ó mú mi nínú dùn', 'He made me happy.', 'he', { yo: 'mú', en: 'make' }, { yo: 'mi', en: 'me' }, 'at the inside', 'sweet'), p: ['He has mended the book, so now he has made her inside sweet. This time {mú} and {dùn} belong together.'] }
  ],
  laugh: [
    { t: 'A child laughs', pic: 'peek', act: 'Pull her hands away from her face', undo: 'Touch her hands to do it again', row: sent('c34969d1', 'The child’s laughter makes me happy.', ['laughter', 'child', 'the', 'is sweet', 'against', 'me']), p: ['The verb is {dùn} again. The laughter is sweet, and {mọ́ mi} says to whom: to me.'] },
    { t: 'A mother smiles', pic: 'smile', act: 'Bring the child to his mother', undo: 'Touch him to do it again', row: sent('a5172df1', 'The mother smiled at her child.', ['mother', 'laugh', 'softly', 'to', 'child', 'her']), p: ['{rẹ́rìn-ín} is “to laugh”, and {músẹ́} is “softly”. So to smile is to laugh softly.'] }
  ],
  say: [
    { t: 'He is crying', pic: 'tears', act: 'Dry his tears', undo: 'Touch the cloth to do it again', row: sent('08a5ef78', 'Don’t cry. Everything will be fine.', ['don’t', 'cry', 'thing', 'all', 'will', 'be good']), p: ['The second half is the reason to stop.'] },
    { t: 'Something in the dark', pic: 'lamp', act: 'Bring the lamp closer', undo: 'Pull the lamp away again', row: sent('3cb41c38', 'Don’t be afraid.', ['don’t', 'do', 'fear']), p: ['There is nothing to be afraid of, because it was only the goat. {Má ṣe bẹ̀rù} is a longer way to say {má bẹ̀rù}.'] }
  ],
  sorry: [
    { t: 'You did it', pic: 'sorry', act: 'Offer him the orange', undo: again, row: line('má bínú', 'I’m sorry.', dont, 'be angry'), p: ['He may be angry with her, so she asks him not to be: {má bínú} is “don’t be angry”. To an older person, or to several people, she would say {Ẹ má bínú}.'] },
    { t: 'You did not do it', pic: 'raise', act: 'Help him up', undo: 'Touch him to do it again', row: row('I’m sorry that happened to you.', k('pele_sorry', 'sorry')), p: ['It was not her fault. {Pẹ̀lẹ́} tells him that she has seen it and feels it with him. To an older person, or to several people, it is {Ẹ pẹ̀lẹ́}.'] }
  ],
  quarrel: [
    { t: 'They quarrel', pic: 'grab', act: 'Pull the orange away from Bíbí', undo: 'Touch the orange to do it again', row: slr('02436_00111533593', ['Moyọ̀', 'and', 'Bíbí', '-ing', 'be angry', 'at', 'body', 'their']), p: ['The boy, Moyọ̀, has pulled the last orange out of Bíbí’s hand, and it has fallen into the dust. Now each of them is angry with the other.'] },
    { t: 'Mum asks Moyọ̀', pic: 'asked', act: 'Bring Mum to Moyọ̀', undo: 'Touch Mum to do it again', row: slr('02484_00764772991', ['is it so', 'you', 'already', 'beg for', 'forgiveness']), p: ['{tọrọ} is “to beg for”, and {àforíjì} is “forgiveness”. So to apologise is to beg for forgiveness.'] },
    { t: 'Moyọ̀ says sorry', pic: 'forgive', act: 'Bring Moyọ̀ to Bíbí', undo: 'Touch Moyọ̀ to do it again', row: line('má bínú', 'I’m sorry.', dont, 'be angry'), then: row('Forgive me.', s('dárí jì', 'forgive'), me), p: ['First Moyọ̀ asks Bíbí not to be angry, and then begs for forgiveness: {Dárí jì mí}. Bíbí can answer {Mo dárí jì ẹ́}, “I forgive you”.'] },
    { t: 'The quarrel is over', pic: 'share', act: 'Share the orange', undo: 'Touch it to do it again', row: sent('aed40422', 'We are no longer fighting.', ['we', 'not', 'fight', 'any more']), p: ['They have washed the orange and shared it. {jà} is “to fight”, with words or with hands.'] }
  ],
  love: [
    { t: 'I love you', pic: 'give', act: 'Give her your heart', undo: again, row: sent('83ede680', 'I love you.', ['I', 'love', 'you']), p: ['{fẹ́ràn} is “to love”. You can say this to a friend, or to the person you want to marry. To your mother or father it is {Mo fẹ́ràn yín}.'] },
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
  bale: joined(s('balẹ̀', 'to reach the ground'), [s('bà', 'touch, land'), k('ile_land', 'ground')], '{balẹ̀} is what a bird does when it lands. {bà} loses its vowel, because <a href="../joining/">two vowels have met</a>.')
};

const SAYING = { patience: ['Kò sí ohun tí sùúrù-ú sè tí kò jinná.', 'There is nothing that patience cooks that is not well cooked.'] };
for (const [t] of Object.values(SAYING)) s(t.replace(/[.;“”]/g, ''), '');
/** sentences for one situation, each with its English */
const lines = (l) => `<div class="answer"><ul class="lines">${l.map(([a, b]) => `<li><span>${prose(a)}</span> <span>${prose(b)}</span></li>`).join('\n')}</ul></div>`, VOLUNTEERS = 'Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.';
const NAMED = ['ask', 'chest', 'calm', 'quarrel'];
const look = (n, attrs = '') => `<div class="look" data-scene="${n}" ${attrs}></div>`, cards = (key) => `<div class="cards${M[key].length === 3 ? ' three' : ''}">${M[key].map((m, i) => `<div class="one">${NAMED.includes(key) ? `<div class="answer"><h4>${m.t}</h4></div>` : ''}${moments(`${key}-${i}`, [m])}</div>`).join('\n')}</div>`;
const table = (head, rows) => `<div class="names pairs${rows[0].length === 3 ? ' three' : ''}"><table>${head ? `<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${prose(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, words = (...l) => `<div class="answer">${l.map((t) => `<p>${prose(t)}</p>`).join('\n')}</div>`;
for (const t of ['ṣé ebi ń pa ẹ́', 'ṣé inú rẹ dùn', 'ọ̀rẹ́ mi kí ló dé', 'mo fẹ́ sùn', 'ó sàn kí a sinmi', 'ó ti sú mi', 'iṣẹ́ ti sú mi', 'àárò yín ń sọ mí', 'mo fẹ́ràn yín', 'mi ò fẹ́ kí o sunkún', 'má ṣàníyàn', 'ṣe sùúrù', 'wọ́n fẹ́ràn ara wọn', 'mo dárí jì ẹ́', 'ẹ má bínú', 'ẹ pẹ̀lẹ́', 'inú ò bí mi', 'inú ò bí mi mọ́', 'a kò jà', 'má sunkún mọ́', 'ó máa ń ṣe mí bíi kí n sunkún', 'ẹ pẹ̀lẹ́ o', 'ẹ kú ìrọ́jú', 'ẹ kú àṣẹ̀yìndè', 'a dúpẹ́', 'ẹ kú ìdìde']) s(t, '');

// ---- every feeling in a list
const LIST = [['Something does it to you', ['hungry', HUNGER], ['thirsty', thirst], ['cold', cold], ['sleepy', s('oorun', 'sleep')], ['scared', fear], ['tired'], [{ en: 'I am fed up', yo: 'Ó ti sú mi' }], [{ en: 'I miss you', yo: 'Àárò rẹ ń sọ mí' }, s('àárò', 'longing')]], ['It happens inside you', ['happy', s('ìdùnnú', 'happiness'), s('ayọ̀', 'joy')], ['sad', s('ìbànújẹ́', 'sadness')], ['angry', s('ìbínú', 'anger')], ['worried', s('àníyàn', 'worry')], ['calm'], ['ashamed', s('ìtìjú', 'shame, shyness')], ['love', k('ife_love', 'love')]]];
const MORE = [['surprise', 'ìyàlẹ́nu'], ['courage', 'ìgboyà'], ['patience', 'sùúrù'], ['contentment', 'ìtẹ́lọ́rùn'], ['jealousy', 'owú'], ['pity, mercy', 'àánú'], ['hope', 'ìrètí'], ['peace', 'àlàáfíà'], ['a feeling, any feeling', 'ìmọ̀lára']].map(([en, y]) => [en, s(y, en)]);
const EXTRA = { worried: { name: 'worried', yo: 'Àyà mí máa ń já' } };
const item = ([key, ...nouns]) => { const f = key.yo ? key : FEEL[key] ?? EXTRA[key]; return `<li><span class="en">${key.en ?? (key === 'love' ? 'I love you' : 'I am ' + f.name)}</span> ${f.say ? prose(`[[${f.yo}|${f.say}]]`) : `<b lang="yo">${f.yo}</b>`} ${nouns.map((n) => `<i>${n.en}: ${n.say ? prose(`[[${n.yo}|${n.say}]]`) : yo(n.yo)}</i>`).join(' ')}</li>`; };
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
  { part: 1, h: 'What is it?', p: ['Somebody you know looks unhappy. Before you can help, you have to ask what it is, and you have to understand the answer.'] },
  { id: 'ask', at: [cards('ask')], after: ['There is no “you” in {Kí ló dé?}, so you can ask anybody with it. {ẹ́} in the other question is only for a friend or a child.', '<a href="../unwell/">If somebody is ill or in pain, there is a lesson about that.</a>'] },
  { id: 'visit', h: 'Hunger is killing me', before: ['The boy answered {Ebi ń pa mí}. The feeling comes first and you come last, because the feeling is the one that does something. The picture shows hunger, thirst, cold and fear as if they were alive. Pull one of them onto the girl, and see what it does to her. Then move it over to the boy.'], at: [look('visit')], after: ['Each of them does something different to you, so each has its own verb:'], more: [table(null, [['{Ebi ń pa mí.}<br>I am hungry.', 'Hunger is killing me.'], ['{Òǹgbẹ ń gbẹ mí.}<br>I am thirsty.', 'Thirst is drying me.'], ['{Òtútù ń mú mi.}<br>I am cold.', 'Cold is holding me.'], ['{Ẹ̀rù ń bà mí.}<br>I am scared.', 'Fear is hitting me.'], ['{Oorun ń kùn mí.}<br>I am sleepy.', 'Sleep is coming over me.']]), words('The small {ń} before the verb is the same in all five. It says that something is going on, like “-ing” in English. <a href="../when/#begun">It can also be something that was going on yesterday.</a>')], q: 'A word that stays silent when you touch it is not recorded yet.' },
  { id: 'somebody', h: 'Are you hungry?', before: ['The person is the last word of the sentence, so to talk about somebody else you change only that word. To ask, <a href="../asking/#came">you put {ṣé} in front</a>.'], at: [table(null, [['I am hungry.', '{Ebi ń pa mí.}'], ['Are you hungry?', '{Ṣé ebi ń pa ẹ́?}'], ['He is hungry.<br>She is hungry.', '{Ebi ń pa á.}']])], after: ['You may have noticed that the boy was {á} when he was hungry, but {u} when he was cold. The reason is in the verb. The word for “him” or “her” repeats the verb’s last vowel, so after {pa} it is {á}, and after {mú} it is {u}. Once you know the verb, you also know the word for “him”.'] },
  { id: 'noword', h: 'When you have no word for it', before: ['You may not know what to call a feeling. Then you can say what it makes you want to do. You begin with {Ó máa ń ṣe mí bíi kí}, “I often feel as if”. The verb is {ṣe} again, as in {Kí ló ń ṣe ẹ́?}: something is doing this to you. After {kí} you say who, and what they would do:'], at: [lines([['[[Ó máa ń ṣe mí bíi kí a jọ máa wà ní gbogbo ìgbà.|slr:03397_00584387189]]', 'I often feel as if we should be together all the time.'], ['{Ó máa ń ṣe mí bíi kí n sunkún.}', 'I often feel like crying.']])], after: ['{a} is “we”, and {n} is “I”. {máa ń} is “often” here, because it says that something happens again and again.'], q: VOLUNTEERS },

  { part: 2, h: 'Tired, bored, and missing somebody', p: ['You have worked all day, or you have been indoors all week, or somebody you love lives in another country. In Yorùbá you can say all three in the same way as {Ebi ń pa mí}: something does it to you, and you come last.', '“Me” is {mí} in {Ó rẹ̀ mí} and {mi} in {Ó ti sú mi}. This depends on the verb. After a verb with a high tone, such as {sú}, it is {mi}. After any other verb it is {mí}.'] },
  { id: 'load', h: 'It has tired me', before: ['When you are tired, you do not say what has tired you. You only call it “it”. English does this when it says “It’s raining”. Put the basins on her head, one by one, and see how the sentence grows.'], at: [look('load')], after: ['{Ó} is the “it”. To say how tired you are, you add a word at the end: {díẹ̀}, “a little”, or {gan-an}, “very”.', 'Then you can say what you need:'], more: [lines([['{Mo fẹ́ sùn.}', 'I want to sleep.'], ['{Ó sàn kí a sinmi.}', 'We had better rest.']])] },
  { id: 'bored', h: 'I have had enough of it', before: ['{sú} is what something does to you when you have had too much of it.'], at: [cards('bored')], after: ['To say what you have had enough of, put its name in the place of {ilé}, “home”. If everybody knows what you mean, {ó}, “it”, is enough:'], more: [lines([['{Iṣẹ́ ti sú mi.}', 'I have had enough of work.'], ['{Ó ti sú mi.}', 'I am fed up.']])] },
  { id: 'missing', h: 'I miss you', before: ['In English you miss somebody. In Yorùbá longing for them, {àárò}, comes over you. She is far from home and looks at her pictures. Touch one of them: the name after {àárò} changes, and the rest of the sentence stays the same.'], at: [look('far')], after: ['You can put any name there. {rẹ} is “you” for a friend or a child. To your mother, your father or another older person you say {yín}: {Àárò yín ń sọ mí}. You will hear the sentence with {ń} and without it.'], q: VOLUNTEERS },

  { part: 3, h: 'My heart sank', p: ['In {Ebi ń pa mí} the feeling is named first, and it does something to you. For “happy” and “sad” you first name a part of your own body, and then you say how it is. English does this now and then, as in “My heart sank”.', 'In Yorùbá it is the everyday way to say that you are happy or sad. The part is {inú}, your inside, which is the same word as <a href="../body/#part-5">the inside of a room or a box</a>.'] },
  { id: 'inside', before: ['What you say about your inside is what you could also say about food: it is sweet, or it is spoilt. The round window shows her inside. Do something to it, and see how she feels.'], at: [cards('inside')], after: ['To ask somebody, change “my” to “your” and put {ṣé} in front again: {Ṣé inú rẹ dùn?} “Are you happy?”', 'Anger is in the inside too, but there the inside does something to you, as hunger does: {Inú bí mi.} “I am angry.”'] },
  { id: 'names-made', h: 'Happiness and sadness', before: ['You also need names for these feelings, to speak about happiness itself. English makes “sadness” out of “sad” by adding “-ness” at the end. Yorùbá adds {ì} at the front of “sweet inside” and “spoilt inside”, so you can still find {inú} in both words.'], at: [grows(HISTORY, 'idunnu', 'ibanuje')] },
  { id: 'mouth', h: 'Surprise and courage', before: ['Other feelings also have a part of the body in their name. Surprise has the mouth, and courage has the chest. <a href="../in-colour/#hardship">The word for hardship has red eyes in it.</a>'], at: [grows(HISTORY, 'iyalenu', 'igboya')] },

  { part: 4, h: 'You cheered me up', p: ['So far nobody else was in the sentence. But often it is another person who makes you happy or sad, and then the sentence needs a place for both of you. English can put you between two parts of a verb: in “You cheered me up”, the verb is “cheer up”, and “me” stands in the middle.', 'Yorùbá does the same with {bàjẹ́}, “to spoil”. {bà} and {jẹ́} move apart, and “me” goes in between. After “me” you say where you were hurt, as in “He hit me in the stomach”. Here that is {nínú}, “at the inside”.'] },
  { id: 'done', before: ['See how this works with the girl and her brother. Her book is lying on the floor, and he does not see it.'], at: [cards('done')], after: ['You can use this pattern for more than feelings. <a href="../body/#help">In Yorùbá you help somebody at the hand, and you surprise somebody at the mouth.</a>'] },
  { id: 'laugh', h: 'A laugh and a smile', before: ['Nobody has to mend a book to make you happy. Sometimes it is enough that a child laughs, or that somebody comes in.'], at: [cards('laugh')] },

  { part: 5, h: 'Worried, and calm again', p: ['You cannot stop thinking about something, and a friend sees it. You may want to say what worries you, or you may want to keep it to yourself. Your friend will want to calm you.'] },
  { id: 'chest', h: 'A fright and a worry', before: ['You feel both of them in your chest, {àyà}.'], at: [cards('chest')], after: ['To say what worries you, go on with {nítorí}, “because”:'], more: [lines([['[[Àyà mí máa ń já nítorí a ò mọ bí ọ̀la ṣe máa rí.|slr:04310_00556815597]]', 'I keep feeling anxious, because we don’t know what tomorrow will be like.']])] },
  { id: 'hide', h: 'I don’t want to worry you', at: [cards('hide')], after: ['{Mi ò fẹ́ kí} is “I don’t want … to”. Here too you say after {kí} who, and what they would do: {Mi ò fẹ́ kí o sunkún}, “I don’t want you to cry”.'] },
  { id: 'calm', h: 'Calm again', before: ['The words for calm have {balẹ̀} in them, “to reach the ground”.'], at: [grows(HISTORY, 'bale'), cards('calm')], after: ['Many people write {farabalẹ̀} as one word: [[Farabalẹ̀ kí o gbóhùn wọn.|slr:02436_01711966747]] “Calm down, so that you can hear their voices.”', '“Don’t worry” is {Má ṣàníyàn}. In it is {àníyàn}, “worry”.'] },
  { id: 'patience', h: 'Be patient', before: ['Sometimes nothing can be done except wait. Then people say {Ṣe sùúrù}, “Be patient”. {sùúrù} is “patience”, and a proverb speaks of it as a cook:'], verse: SAYING.patience, after: ['{sè} is “to cook”, and {jinná} is “to be cooked right through”. Food that is taken off the fire too early is not {jinná}, and a job done in a hurry is not either. <a href="../cooking/#fix">You will meet {jinná} again in the lesson about cooking.</a>', 'Somebody who is always patient is {onísùúrù}, “one who has patience”. <a href="../joining/#part-5">House owners and sellers are named in the same way.</a>'], q: VOLUNTEERS },

  { part: 6, h: 'Don’t be afraid', p: ['You have said {Ẹ̀rù ń bà mí}, in which fear comes first. But you cannot use that sentence to say “Don’t be afraid”, because you would be talking to the fear. You have to talk to the person, so the person must come first.', 'Yorùbá has a second way of saying it for this, just as English has “It scares me” and “I am scared”.'] },
  { id: 'turn', before: ['Turn each sentence round, and she comes to the front. Then help her to let go of the feeling.'], at: [`<div class="several" id="turns">${TURN_T.map(({ key, t }) => `<div class="moments" id="turn-${key}"><div class="answer"><h4>${t}</h4></div>${look('turn', `data-key="${key}"`)}</div>`).join('\n')}</div>`], after: ['Here are the three feelings side by side, so that you can see that all of them change in the same way:'], more: [table(['The feeling comes first', 'You come first', 'Don’t!'], [['{Ẹ̀rù bà mí}', '{Mo bẹ̀rù}<br>I am afraid', '{Má bẹ̀rù}<br>don’t be afraid'], ['{Inú bí mi}', '{Mo bínú}<br>I am angry', '{Má bínú}<br>don’t be angry'], ['{Ojú tì mí}', '{Mo tijú}<br>I am shy', '{Má tijú}<br>don’t be shy']]), words('When the person comes first, the feeling moves behind the verb, and the two become one word: {bà} and {ẹ̀rù} make {bẹ̀rù}. <a href="../after-the-verb/#part-3">You can see how this happens in the lesson about what comes after the verb.</a>', 'The two ways also differ a little in meaning. In his textbook E. C. Rowlands says that in the first one the feeling comes over you by itself, and in the second one you have it under your control.')] },

  { part: 7, h: 'What to say to somebody', p: ['When you can see how somebody feels, you can say something kind, and this often begins with {má}, “don’t”, as in the last part. <a href="../asking/#part-5">If you are not sure how somebody feels, you can ask first.</a>'] },
  { id: 'say', at: [cards('say')] },

  { part: 8, h: 'Sorry!', p: ['In English you say “sorry” when you have done something wrong, and also when somebody falls and it was not your fault at all. Yorùbá has a different word for each.'] },
  { id: 'sorry', at: [cards('sorry')] },
  { id: 'quarrel', h: 'A quarrel, and how it ends', before: ['If somebody is really angry with you, one word may not be enough. Moyọ̀ and Bíbí are brother and sister, and there is only one orange left.'], at: [cards('quarrel')], after: ['In the first sentence, {ara wọn} is “each other”. You can use it with other verbs too: {Wọ́n fẹ́ràn ara wọn}, “They love each other”.', 'You can tell somebody else that Moyọ̀ has said sorry: [[Ó sọ pé kí n má bínú.|slr:08784_01792196659]] “He asked me not to be angry.”', 'You also apologise when you cannot come to something. After {pé}, “that”, you say what you are sorry about: [[Mo tọrọ àforíjì pé mi ò lè dé ibi tí wọ́n wà lónìí.|slr:09334_00045442417]] “I apologise that I can’t get to where they are today.”'] },
  { id: 'anymore', h: 'Not any more', before: ['Moyọ̀ and Bíbí ended their last sentence with {mọ́}. In a sentence with “not”, {mọ́} at the end says that something was so before and has stopped.'], at: [table(['Not', 'Not any more'], [['{A kò jà.}<br>We did not fight.', '{A kò jà mọ́.}<br>We are no longer fighting.'], ['{Inú ò bí mi.}<br>I am not angry.', '{Inú ò bí mi mọ́.}<br>I am no longer angry.'], ['{Má sunkún.}<br>Don’t cry.', '{Má sunkún mọ́.}<br>Don’t cry any more.']])], after: ['It is the same when a plan has changed: [[Mi ò lè dé mọ́ lónìí, torí àwọn ọ̀rẹ́ méjì yìí ti bá mi jà.|slr:08784_00500830446]] “I can’t come today after all, because these two friends have quarrelled with me.”'], q: 'The quarrel over the orange is our own story. ' + VOLUNTEERS },

  { part: 9, h: 'I love you', p: ['Love is not like hunger and fear in Yorùbá. There the feeling comes first and does something to you, but love is something that you do. So you stand at the front of the sentence, just as in English.'] },
  { id: 'love', at: [cards('love')], after: ['You can use {fẹ́ràn} for things as well, as English does when people “love” a food: [[Mo fẹ́ràn ọbẹ̀ ewúro.|ex:eeb8687d]] “I like bitterleaf soup.”'] },

  { part: 10, h: 'When somebody has died', p: ['Somebody has died, and you visit the family or phone them. A few words are enough. Which words are right depends on who has died. If you do not know, say the first sentence.'] },
  { id: 'loss', at: [lines([['{Ẹ pẹ̀lẹ́ o.}', 'I am so sorry. You can say this after any death.'], ['{Ẹ kú ìrọ́jú.}', 'You greet the family for bearing what is hard. {rọ́jú} is “to hold on”.'], ['{Ẹ kú àṣẹ̀yìndè.}', 'Only when an old person has died.']])], after: ['The family may answer {A dúpẹ́}, “We thank you”. They may also thank you for coming, with <a href="../greetings/#part-6">{ẹ kú ìdìde}</a>.'] },
  { id: 'old', h: 'After a long life', before: ['When somebody has died in old age, Yorùbá people celebrate that the life was long. The family gives a feast, and relatives and friends come to it. {Ẹ kú àṣẹ̀yìndè} greets the children and grandchildren who live on after the old person. The word has {ẹ̀yìn}, “back” or “behind”, in it.', 'The death of a child or a young person is not celebrated. {Ẹ kú àṣẹ̀yìndè} would hurt that family, so never say it there. Say {Ẹ pẹ̀lẹ́ o}.'], q: 'The greetings are from Rowlands, from Armstrong and Awujọọla’s Book of Greetings and Responses, and from the Yorùbá course of the University of Wisconsin.' },

  { part: 11, h: 'All the feelings in a list', p: ['Here you can look up a feeling quickly. Under each sentence you find the name of the feeling itself. Touch a red word to hear it. The black ones are not recorded yet.'] },
  { id: 'names', at: [names], after: ['People often type these sentences without the marks: Ebi n pa mi, Inu mi dun, Inu mi baje, Eru n ba mi, Mo feran re.', 'To practise these sentences, play <a href="../../topics/?t=feelings&amp;l=2">three games about feelings</a>. For a small child there are <a href="../../topics/?t=feelings">easier games with a voice</a>.'], q: 'Where this comes from: some of the sentences are our own recordings. The others are from Rowlands’ Teach Yourself Yoruba, Yorùbá Yé Mi, a course by Hans Wolff, Mark Dingemanse’s study of Yorùbá body words, and Wiktionary. The proverb about patience is from Oyekan Owomoyela’s The Good Person. We put together {Ó rẹ̀ mí gan-an}, {Mo tijú}, {Ṣé ebi ń pa ẹ́?}, {Iṣẹ́ ti sú mi}, {Àárò yín ń sọ mí}, {Mo fẹ́ràn yín} and {Mi ò fẹ́ kí o sunkún} ourselves.' }
];
const TOC = [['What is it?', 'Asking what is wrong. Hungry, thirsty, cold and scared.', 'Ask'], ['Tired, bored, and missing somebody', 'At the end of the day, and far from home.', 'Missing'], ['My heart sank', 'Happy and sad.', 'Happy'], ['You cheered me up', 'When somebody else makes you happy or sad.', 'Others'], ['Worried, and calm again', 'Saying what worries you, and calming somebody.', 'Worried'], ['Don’t be afraid', 'And don’t be angry, and don’t be shy.', 'Don’t'], ['What to say to somebody', 'Don’t cry, and don’t be afraid.', 'Comfort'], ['Sorry!', 'Two kinds of sorry, and the end of a quarrel.', 'Sorry'], ['I love you', 'To a friend, your mother, or the person you want to marry.', 'Love'], ['When somebody has died', 'What to say to the family.', 'Loss'], ['All the feelings in a list', 'To come back to.', 'List']];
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
<link rel="stylesheet" href="own.css">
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
<p>${prose('If you came for “I love you”, it is [[Mo fẹ́ràn rẹ|ex:83ede680]]. <a href="#part-9">Part 9 has more about love.</a> If somebody you love is far away, <a href="#missing">you can tell them that you miss them</a>. There is <a href="#part-11">a list of all the feelings</a> at the end.')}</p>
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
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, feel: FEEL, visit: VISIT, load: LOAD, turn: TURN, far: FAR, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map(({ p, ...m }, i) => [`${key}-${i}`, [m]]))) }, null, 1) + '\n',
  'index.html': html, 'puppets.js': '// Made by build.mjs out of ../body/ and girl.js. Change it there.\n(() => {\n' + [...from('../body', ['brush', 'hand', 'rig', 'kids', 'child']), ...from('.', ['girl'])].join('\n') + '\n})();\n'
}, 'dev/games/yoruba/feelings/build.mjs');
console.log(`${Object.keys(FEEL).length} feelings, ${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

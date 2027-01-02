// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/joining-forms.md, which says where each
// form was copied from. How the letters and tones of a joined word line up is worked out by the rules in looks/merge.mjs, never by hand. All the prose of the page is in this file.
//   node dev/games/yoruba/joining/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/joining/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, row, made, sent, yo, prose, moments, joined, grows, plain, block, known } = kit('joining-forms.md');
const again = 'Touch it to do it again', NI = k('ni_at', 'at', 'ní'), SI = s('sí', 'to'), home = k('ile_home', 'house', 'ilé'), book = s('ìwé', 'book'), OWN = s('oní', 'one who has'), I = s('ì', ''), RI = k('ri_see', 'see', 'rí');
const M = {
  phone: [{ pic: 'phone', act: 'Give Father the phone', undo: again, row: sent('cc0a18a6', 'Father is talking on the phone.', ['Father', '-ing', 'talk', 'on', 'phone']), p: ['{sọ̀rọ̀}, “talk”, is {sọ}, “say”, and {ọ̀rọ̀}, “word”. {lórí}, “on”, is {ní}, “at”, and {orí}, “head”.'] }],
  raise: [{ pic: 'raise', act: 'Lift her hand', undo: again, row: sent('ed5dea1a', 'The child raised her hand.', ['child', 'the', 'lift', 'hand', 'her', 'up']), p: ['{sókè}, “up”, is {sí}, “to”, and {òkè}, “top”.'] }],
  laugh: [{ pic: 'laugh', act: 'Make her laugh', undo: again, row: sent('252ea183', 'She laughed at me.', ['she', 'laugh', 'to', 'me']), p: ['The end of {rẹ́rìn-ín} is long. It goes down and up again.'] }],
  see: [
    { t: 'Soup', pic: 'soup', act: 'Take the lid off', undo: again, row: made(row('see soup', RI, s('ọbẹ̀', 'soup')), 'rọ́bẹ̀', 'see soup'), p: ['{ọbẹ̀} ends low, and so does {rọ́bẹ̀}.'] },
    { t: 'A knife', pic: 'knife', act: 'Take the lid off', undo: again, row: made(row('see a knife', RI, k('obe_knife', 'knife', 'ọ̀bẹ')), 'rọ́bẹ', 'see a knife'), p: ['{ọ̀bẹ} ends in the middle, and so does {rọ́bẹ}.'] }
  ]
};
const HISTORY = {
  lori: joined(k('lori_atop', 'on', 'lórí'), [NI, k('ori_head', 'head', 'orí')], 'The “í” of {ní} is lost, but its high tone is not. It moves to the “o”. The “n” turns into “l”.'),
  dana: joined(k('dana_cook', 'cook', 'dáná'), [s('dá', 'make'), k('ina_fire', 'fire', 'iná')], 'Here it is the other vowel that is lost, the “i” of {iná}. {dá} keeps its vowel and its high tone.'),
  ranti: joined(k('ranti_remember', 'remember', 'rántí'), [k('ran_send', 'remind', 'rán'), k('eti_ear', 'ear', 'etí')], 'The “e” of {etí} is lost.'),
  ninu: joined(k('ninu_inside', 'in', 'nínú'), [NI, s('inú', 'inside')], 'The noun begins with “i”, so the “n” stays as it is.'),
  korin: joined(k('korin_sing', 'sing', 'kọrin'), [k('ko_recite', 'sing', 'kọ'), k('orin_song', 'song', 'orin')], 'Both vowels have a middle tone, so the one that is left has a middle tone too.'),
  soro: joined(k('soro_talk', 'talk', 'sọ̀rọ̀'), [k('so_say', 'say', 'sọ'), s('ọ̀rọ̀', 'word')], '{sọ} has a middle tone, but {ọ̀rọ̀} begins low. So the joined word begins low.'),
  wole: joined(s('wọlé', 'enter'), [s('wọ̀', 'enter'), home], '{wọ̀} is low, but {ilé} begins in the middle. So the joined word begins in the middle.'),
  kawe: joined(s('kàwé', 'read'), [k('ka_read', 'read', 'kà'), book], 'Both vowels are low, so the one that is left is low too.'),
  jade: joined(s('jáde', 'go out'), [s('já', 'reach'), s('òde', 'outside')], '{já} is high, so {jáde} begins high.'),
  lonii: joined(s('lónìí', 'today'), [NI, k('oni_today', 'today', 'òní')], 'The low tone of {òní} moves on to the last vowel, which is high. That vowel now goes down and up, so it is written twice.'),
  lola: joined(s('lọ́la', 'tomorrow'), [NI, s('ọ̀la', 'tomorrow')], 'The last vowel of {ọ̀la} is not high, but has a middle tone. So the vowel does not become longer, and the low tone is no longer written.'),
  kekoo: joined(s('kẹ́kọ̀ọ́', 'study'), [s('kọ́', 'learn'), s('ẹ̀kọ́', 'lesson')], '“To study” is to “learn a lesson”. The low tone of {ẹ̀kọ́} moves on to the last vowel, just as it does in {lónìí}.'),
  pana: joined(k('pana_extinguish_fire', 'put out a fire', 'paná'), [s('pa', 'put out'), k('ina_fire', 'fire', 'iná')], 'The “i” of {iná} is lost, but the “a” of {pa} stays.'),
  sise: joined(s('ṣiṣẹ́', 'work'), [k('se_to_do', 'do', 'ṣe'), s('iṣẹ́', 'work')], 'This one is different: the “i” stays, because {ṣe} usually gives up its vowel.'),
  foso: joined(s('fọṣọ', 'wash clothes'), [k('fo_wash', 'wash', 'fọ̀'), k('aso_cloth', 'clothes', 'aṣọ')], 'With {aṣọ}, the verb keeps its vowel.'),
  fapo: joined(s('fàpò', 'wash a bag'), [k('fo_wash', 'wash', 'fọ̀'), s('àpò', 'bag')], 'With {àpò}, the same verb loses its vowel.'),
  onile: joined(s('onílé', 'owner of a house'), [OWN, home], '{ilé} begins with “i”, so the “n” stays, and only one “i” is lost.'),
  olowo: joined(s('olówó', 'rich person'), [OWN, k('owo_money', 'money', 'owó')], 'Somebody who has money is rich. The “í” is lost, so its high tone moves to the next vowel. In front of “o”, the “n” turns into “l”.'),
  eleja: joined(s('ẹlẹ́ja', 'fish seller'), [OWN, s('ẹja', 'fish')], 'Here one more thing changes: the “o” in front has turned into “ẹ”, like the first vowel of {ẹja}.'),
  alaso: joined(s('aláṣọ', 'cloth seller'), [OWN, k('aso_cloth', 'cloth', 'aṣọ')], 'The same happens with {aṣọ}: the “o” in front has turned into “a”, like the first vowel of the noun.'),
  olopaa: joined(s('ọlọ́pàá', 'police officer'), [OWN, s('ọ̀pá', 'baton')], 'This is “one who has a baton”. The low tone of {ọ̀pá} moves on, so the last vowel is written twice.'),
  kaabo: joined(s('káàbọ̀', 'welcome'), [s('kú', 'greeting'), k('abo_arrival', 'coming back', 'àbọ̀')], 'The “ú” turns into “á”, like the vowel beside it. Both tones stay: first high, then low.'),
  kuuse: joined(s('kúuṣẹ́', 'greeting for work'), [s('kú', 'greeting'), s('iṣẹ́', 'work')], 'In front of “i” it is the other way round: {kú} keeps its “u”, and the “i” turns into “u”.'),
  ileese: joined(s('iléeṣẹ́', 'company'), [home, s('iṣẹ́', 'work')], 'A company is a “house of work”. The “i” turns into “e”, like the vowel in front of it.'),
  kofo: joined(s('Kòfowórọlá', 'a name'), [s('kò', 'not'), s('fi', 'use'), k('owo_money', 'money', 'owó'), s('rà', 'buy'), s('ọlá', 'honour')], 'This name says: “They did not use money to buy honour.” {fi} loses its “i”. {rà} loses its vowel together with its low tone.'),
  ogun: joined(s('Ògúnbíyìí', 'a name'), [s('Ògún', 'Ògún'), s('bí', 'gave birth to'), s('èyí', 'this')], 'This name says: “Ògún gave birth to this one.” Ògún is the god of iron. The low tone of {èyí} has moved on to the last vowel, as in “today”.'),
  dupe: joined(s('dúpẹ́', 'give thanks'), [s('dá', 'make'), s('ọpẹ́', 'thanks')], 'An “a” and an “ọ” meet, so you would expect one of them to stay. But the vowel that is left is “u”, and nobody we have read explains it. Only the high tone is where you expect it.'),
  ibusun: joined(k('ibusun_bed', 'bed', 'ibùsùn'), [s('ibi', 'place'), I, s('sùn', 'sleep')], 'A bed is a place to sleep. Two vowels “i” meet, so you would expect an “i”. But the word has a “u” there, like the vowel in {sùn}.'),
  ibeji: joined(s('ìbejì', 'twins'), [I, s('bí', 'give birth'), s('èjì', 'two')], 'This word says that two were born. {bí} is high, so the vowel that is left should be high. But the high tone is lost, because it stood between two low tones.'),
  ibose: joined(s('ìbọ̀sẹ̀', 'sock'), [I, s('bọ̀', 'put on'), k('ese_leg', 'foot', 'ẹsẹ̀')], 'A sock is something you put on your foot. {ẹsẹ̀} begins in the middle, so {bọ̀} should lose its low tone, as {wọ̀} did in {wọlé}. But here it keeps it.'),
  // these are only in the last part
  seto: joined(s('ṣètò', 'organise'), [k('se_to_do', 'make', 'ṣe'), s('ètò', 'plan')], ''),
  sare: joined(k('sare_run', 'run', 'sáré'), [s('sá', 'run'), s('eré', 'race')], ''),
  jale: joined(s('jalè', 'steal'), [s('jà', 'fight'), s('olè', 'thief')], ''),
  toka: joined(k('toka_point', 'point', 'tọ́ka'), [s('tọ́', 'be straight'), s('ìka', 'finger')], ''),
  woran: joined(k('woran_watch', 'watch', 'wòran'), [k('wo_to_look', 'look', 'wò'), s('ìran', 'sight')], ''),
  sere: joined(k('sere_play', 'play', 'ṣeré'), [k('se_to_do', 'do', 'ṣe'), s('eré', 'game')], ''),
  tawe: joined(s('tàwé', 'sell books'), [s('tà', 'sell'), book], ''),
  gbera: joined(s('gbéra', 'set off'), [s('gbé', 'lift'), s('ara', 'body')], '')
};
// which tone is left: the height of the first syllable, read from the marks
const GUESS = [['sere', 1, 'Both vowels are in the middle.'], ['sare', 2, '{sá} is high, and a high tone is not lost.'], ['seto', 0, '{ṣe} is not high, so {ètò} decides. It begins low.'], ['jale', 1, '{jà} is not high, so {olè} decides. It begins in the middle.'], ['toka', 2, '{tọ́} is high, although {ìka} begins low.'], ['tawe', 0, '{tà} is not high, so {ìwé} decides. It begins low.'], ['gbera', 2, '{gbé} is high.'], ['woran', 0, '{wò} is not high, so {ìran} decides. It begins low.']];
const PICK = [['dana', 'jade'], ['korin', 'soro'], ['wole', 'kawe']], ROWS = ['high', 'middle', 'low'];
const cell = (w) => `${yo(HISTORY[w].yo)}<br><small>${HISTORY[w].of.map((o) => yo(o.yo)).join(' + ')}</small>`;
const six = `<div class="answer"><table class="tones"><tr><th scope="col">The verb is</th><th scope="col">The noun begins in the middle</th><th scope="col">The noun begins low</th></tr>${PICK.map((r, i) => `<tr><th scope="row">${ROWS[i]}</th>${r.map((w, j) => `<td><b>${i ? ['middle', 'low'][j] : 'high'}</b> ${cell(w)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const pick = `<div class="answer pick"><p id="pick-verb"><span>The verb is</span> ${ROWS.map((t, i) => `<button type="button" data-v="${i}" aria-pressed="${!i}">${t}</button>`).join(' ')}</p><p id="pick-noun"><span>The noun begins</span> ${['in the middle', 'low'].map((t, i) => `<button type="button" data-n="${i}" aria-pressed="${!i}">${t}</button>`).join(' ')}</p></div><div class="look" data-scene="pick" id="pick-look"></div>`;
const PAGE = [
  { part: 1, h: 'A high tone is not lost', p: ['When two vowels meet, one of them is lost, but its tone may stay. You can see this in “on” and “cook”. In both words the vowel that is left is high, because one of the two that met was high.'] },
  { id: 'high', at: [grows(HISTORY, 'lori', 'dana')], after: ['So {lórí} has lost the vowel of its first word, and {dáná} has lost the vowel of its second. That makes no difference to the tone: if one of the two vowels is high, the one that is left is high. Here is one more word in which you can hear it:'] },
  { id: 'up', at: [moments('raise', M.raise)], after: ['{òkè} begins with a low tone, but {sókè} begins with a high one, because the high tone of {sí} is now on the “o”.', 'You can use this to look words up. A word that begins with a high “l” often has {ní} in it, and the high tone belongs to {ní}. So look for the noun without it: for {lórí}, look up {orí}.'], q: 'We looked at 524 joined words in Wiktionary in which one of the two vowels was high. In 512 of them the vowel that is left is high.' },

  { part: 2, h: 'When the verb is not high', p: ['Many verbs are not high, and then there is no high tone to keep. Now the noun decides: the joined word begins with the first tone of the noun. Look at these four verbs, two with a middle tone and two with a low one.'] },
  { id: 'noun', at: [grows(HISTORY, 'korin', 'soro', 'wole', 'kawe')], after: ['So you can forget the tone of the verb, unless it is high. {sọ} becomes low in {sọ̀rọ̀}, because {ọ̀rọ̀} begins low. {wọ̀} loses its low tone in {wọlé}, because {ilé} begins with a middle tone.', 'You can also say the two words apart, as in [[Mo fẹ́ràn láti kọ orin.|ex:0c8e3d10]] “I like to sing songs.” But a low verb does not stay low in front of its noun even then. {rà} is “buy”, and “buy meat” is {ra ẹran}. <a href="../cooking/#part-2">You can read why in the lesson about cooking.</a>'] },
  { id: 'six', h: 'All six together', before: ['Now you can put the two rules together. A verb can be high, middle or low. Yorùbá nouns do not normally begin with a high tone, so there are only two kinds of noun, and together that makes six ways to meet. Choose the two tones to see what is left.'], at: [pick], more: [six] },

  { part: 3, h: 'The low tone that moves on', p: ['When a high and a low tone meet, the high one is left. But the low tone is not always gone. Sometimes you can still hear it one vowel later, and that depends on the next vowel of the noun. Compare “today” and “tomorrow”.'] },
  { id: 'today', at: [grows(HISTORY, 'lonii', 'lola')], after: ['You can hear the difference in two sentences: [[Kò lọ sí ilé-ẹ̀kọ́ lónìí.|ex:2a12f378]] “She did not go to school today.” [[Màá lọ sí ọjà lọ́la.|ex:463df2e7]] “I will go to the market tomorrow.”', 'So when you see a vowel written twice, first with a low mark and then with a high one, it is often a low tone that has moved on.'] },
  { id: 'laugh', h: 'A laugh inside a laugh', before: ['The same thing happens in “to laugh”. The verb is {rín}, and people usually add the noun {ẹ̀rín}, “laughter”, so they say that somebody laughed a laugh. <a href="../after-the-verb/#part-1">Reading and singing are said like this too.</a>'], at: [moments('laugh', M.laugh)], after: ['{rín} has lost its vowel, and its high tone is on the “ẹ” now. The low tone that was there before has moved on to the next vowel, and that is why the end is long. “To learn” is made in the same way:'], more: [grows(HISTORY, 'kekoo')] },
  { id: 'see', h: 'Soup or a knife?', before: ['It is useful to listen to the end of a joined word, because sometimes only the end tells you which noun is in it. “Soup” and “knife” have the same letters, but different tones. When they join {rí}, “see”, both begin with a high tone, so they begin in the same way.'], at: [moments('see', M.see)], after: ['The first vowel of both nouns gets the high tone of {rí}, but the last vowel keeps its own. So if the end is low, somebody saw soup, and if it is in the middle, it was a knife.', 'Many speakers also say the end of {rọ́bẹ} a little lower, because the low tone used to be there. This is not written.'], q: 'The words for seeing soup and seeing a knife are from Douglas Pulleyblank, 1983. He, Bamgboṣe and other linguists describe this lower ending.' },

  { part: 4, h: 'Which vowel is lost?', p: ['You can now predict the tone of a joined word. Which of the two vowels stays is harder to predict, but there are two things that you can rely on, or almost.'] },
  { id: 'small', h: '{ní} and {sí} always lose theirs', before: ['The first is about “at” and “to”, which are among the commonest words in Yorùbá. In front of a noun with a vowel they always give up their own “í”, as in {lórí}, {lónìí} and {sókè}. <a href="../at-home/#part-2">You need them for everything that you put away in the house.</a>'], at: [grows(HISTORY, 'ninu')], after: ['This is the only case in which {ní} keeps its “n”: the noun has to begin with “i”. In front of every other vowel the “n” turns into “l”.'] },
  { id: 'weak', h: 'An “i” usually gives way', before: ['The second is about the vowel “i”. When it meets another vowel, the “i” is usually the one that is lost. That is why {dáná}, {wọlé} and {kàwé} have no “i” at the place where the two words meet.'], at: [grows(HISTORY, 'pana', 'sise')], after: ['So “usually” does not mean “always”. {pìtàn}, “to tell a story”, keeps its “i” as well. It is made of {pa}, “tell”, and {ìtàn}, “story”.'] },
  { id: 'learn', h: 'The rest you learn with the word', before: ['When neither vowel is an “i”, no rule will tell you for certain which one is lost. Even the same verb can do both:'], at: [grows(HISTORY, 'foso', 'fapo')], after: ['If the noun begins low, its vowel usually stays, as in {fàpò}. But speakers differ. In a study in Ìbàdàn, three people accepted both {fọṣọ} and {faṣọ} for washing clothes.', 'So learn the joined word as one word. If you do not know it, say the two words one after the other, because that is right too.'], q: '{fàpò} is from a study by Komori. The question about washing clothes is from Komolafe, 2018.' },

  { part: 5, h: 'People who have something', p: ['The rules for {ní} also help you with the names of people. {oní} means “one who has”, and you put it in front of a thing to say who owns that thing, sells it or carries it. It ends in the same sound as {ní}, so its end changes in the same way. <a href="../in-colour/#sellers">The people who sell chalk, indigo and palm oil are all named with it.</a>'] },
  { id: 'owner', at: [grows(HISTORY, 'onile', 'olowo', 'eleja', 'alaso')], after: ['You can use these words like any other noun: [[Onílé náà kí àwọn àlejò.|ex:0d444f71]] “The owner of the house greeted the visitors.”', 'A police officer is also named in this way, after what they carry. This word shows you two rules at once, because its noun has a low tone that moves on, as in part 3:'], more: [grows(HISTORY, 'olopaa')] },

  { part: 6, h: 'When both vowels stay', p: ['So far one of the two vowels was always lost. In some words both stay. They only become the same, so you hear one long vowel. Because no vowel is lost, no tone has to move: each stays in its own place.'] },
  { id: 'both', at: [grows(HISTORY, 'kaabo', 'kuuse', 'ileese')], after: ['Two of these words begin with {kú}, because it joins what people are greeted for. <a href="../greetings/">You can learn many more such greetings in the lesson about greetings.</a>', 'Longer words do this too when people speak quickly. {parí ẹ̀kọ́}, “finish the lesson”, then sounds like {parẹ́ ẹ̀kọ́}, but it is not written that way.'], q: 'The last example is from a study by Orie and Pulleyblank, 1998.' },

  { part: 7, h: 'Read a name', p: ['With all these rules you can read names. Many Yorùbá names are whole sentences that have grown into one word, and if you can take them apart, you can read what the parents wanted to say. <a href="../first/#part-10">Some of them have a small “it is” inside them.</a>'] },
  { id: 'names', at: [grows(HISTORY, 'kofo', 'ogun')], after: ['You will often see such a name in a shorter spelling, and then it is harder to take apart. A double vowel is often written only once, and many people leave out all the marks when they write their name.'], q: 'The meanings of the names are from Wiktionary.' },

  { part: 8, h: 'Words that do something else', p: ['The rules do not explain every word. Here are four common ones in which something else happens, so learn them as they are.'] },
  { id: 'odd', at: [grows(HISTORY, 'dupe', 'ibusun', 'ibeji', 'ibose')], after: ['“Sock” is not alone. Several other names of things with {ì} in front do the same, for example “pillow”, [[ìrọ̀rí|kit:irori_pillow]].'], q: 'The linguist Bamgboṣe wrote about the lost high tone in “twins”. We have found no explanation for “sock”.' },

  { part: 9, h: 'Try it yourself', p: ['Here you can use the rules about tone. Each pair of words becomes one verb. Look first whether the verb is high, and if it is not, look at the noun. On which tone does the joined verb begin?'] },
  { id: 'guess', at: ['<div class="look" data-scene="guess" id="guess-look"></div>', '<div class="answer guess"><p class="says" id="guess-says" aria-live="polite"></p><div id="guess-choices"></div><button type="button" class="next" id="guess-next" hidden>Another pair</button></div>'], after: ['You can practise this with any Yorùbá sentence that you read or hear. Look for a word that begins with a high “l”, and take it apart to find the noun, which you can then look up.', '<a href="../after-the-verb/">The lesson about verbs made of two words</a> explains when people join them and when they do not. <a href="../../sandbox/">In The Yard you can put words together yourself.</a>'], q: 'The older words on this page are from Wiktionary, the Yorùbá dictionary and the books named above. Nobody fluent has read the page yet.' }
];
const short = `<section class="part" id="short">
<div class="answer opening"><h2>The short answer</h2></div>
<div class="names">
<div><h3>Which tone is left?</h3><ul class="plain"><li>If one of the two vowels is high, the vowel that is left is high.</li><li>If the first word is a verb that is not high, the noun decides. Its first tone is the one you hear.</li></ul></div>
<div><h3>Which vowel is left?</h3><ul class="plain"><li>${prose('{ní}, “at”, and {sí}, “to”, always lose their vowel.')}</li><li>An “i” usually gives way to another vowel.</li><li>For the rest there is no rule. You learn it with the word.</li></ul></div>
</div>
</section>`;
const TOC = [['A high tone is not lost.', 'Why “on” and “cook” both begin high.', 'High'], ['When the verb is not high.', 'The noun decides.', 'Noun'], ['The low tone that moves on.', 'Why “today” ends with a long vowel, but “tomorrow” does not.', 'Low'], ['Which vowel is lost?', 'What you can predict, and what you have to learn.', 'Vowel'], ['People who have something.', 'The words for an owner, a seller and a police officer.', 'Has'], ['When both vowels stay.', 'Greetings, and the word for a company.', 'Both'], ['Read a name.', 'What the parents wanted to say.', 'Name'], ['Words that do something else.', 'Words to learn as they are.', 'Odd'], ['Try it yourself.', 'Which tone is left?', 'Try']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'joining/', title = 'How Yorùbá words grow together';
const desc = 'Ní and orí become lórí, “on”. When two Yorùbá words meet, one vowel is lost. See which vowel and which tone are left, with words to watch and hear.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['lórí', 'kọrin', 'wọlé', 'lónìí', 'onílé', 'káàbọ̀'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Words that grow together', item: url }] }];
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
<p>${prose('You may know {sọ}, “say”, and {orí}, “head”, and still not recognise them when somebody says this sentence:')}</p>
<p class="aloud">${prose('[[Bàbá ń sọ̀rọ̀ lórí fóònù.|ex:cc0a18a6]]')}</p>
<p>Father is talking on the phone.</p>
</section>
<div class="first-wall" id="phone">${moments('phone', M.phone)}</div>
<section class="part" id="idea">
<div class="answer opening"><h2>Two vowels meet</h2>
<p>${prose('Say {ní} and {orí} quickly, one after the other. Two vowels meet in the middle, but only one of them is left in {lórí}. This happens in almost every conversation, because most Yorùbá verbs end in a vowel and most nouns begin with one. <a href="../body/#part-6">The head is hidden in the words for “because” and “good luck” too.</a>')}</p>
<p>${prose('So it helps to know what gets lost. Then you can hear words that you already know inside a longer one. When you meet a new word, you can take it apart and look up its pieces.')}</p>
</div>
</section>
SHORT
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'short'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../describing/">Describing things in Yorùbá</a> <a href="../cooking/">Cooking in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('SHORT', () => short);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, pick: PICK, guess: GUESS.map(([word, right, why]) => ({ word, right, why: why.replace(/[{}]/g, '').normalize('NFC') })), moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/joining/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);

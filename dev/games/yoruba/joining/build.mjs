// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/joining-forms.md, which says where each
// form was copied from. How the letters and tones of a joined word line up is worked out by the rules in looks/merge.mjs, never by hand. All the prose of the page is in this file.
//   node dev/games/yoruba/joining/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/joining/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, row, made, sent, yo, prose, moments, joined, grows, plain, block, known } = kit('joining-forms.md');
const again = 'Touch it to do it again', NI = k('ni_at', 'at', 'ní'), SI = s('sí', 'to'), home = k('ile_home', 'house', 'ilé'), book = s('ìwé', 'book'), OWN = s('oní', 'one who has'), I = s('ì', ''), RI = k('ri_see', 'see', 'rí');
const M = {
  phone: [{ pic: 'phone', act: 'Give Father the phone', undo: again, row: sent('cc0a18a6', 'Father is talking on the phone.', ['Father', '-ing', 'talk', 'on', 'phone']), p: ['Two of these words are made of older ones. {sọ̀rọ̀}, “talk”, is {sọ}, “say”, and {ọ̀rọ̀}, “word”. {lórí}, “on”, is {ní}, “at”, and {orí}, “head”. <a href="../body/#part-6">The head is also in the words for “because” and “good luck”.</a>'] }],
  raise: [{ pic: 'raise', act: 'Lift her hand', undo: again, row: sent('ed5dea1a', 'The child raised her hand.', ['child', 'the', 'lift', 'hand', 'her', 'up']), p: ['{sókè} is “up”. It is made of {sí}, “to”, and {òkè}, “top”. The high tone of {sí} is now on the “o”.'] }],
  laugh: [{ pic: 'laugh', act: 'Make her laugh', undo: again, row: sent('252ea183', 'She laughed at me.', ['she', 'laugh', 'to', 'me']), p: ['Listen for the long sound in the middle of {rẹ́rìn-ín}. It goes down and up again.'] }],
  see: [
    { t: 'Soup', pic: 'soup', act: 'Take the lid off', undo: again, row: made(row('see soup', RI, s('ọbẹ̀', 'soup')), 'rọ́bẹ̀', 'see soup'), p: ['{ọbẹ̀} begins in the middle and ends low. When it joins {rí}, its first vowel gets the high tone. The low tone at the end does not change.'] },
    { t: 'A knife', pic: 'knife', act: 'Take the lid off', undo: again, row: made(row('see a knife', RI, k('obe_knife', 'knife', 'ọ̀bẹ')), 'rọ́bẹ', 'see a knife'), p: ['{ọ̀bẹ} begins low and ends in the middle. Its first vowel gets the high tone too, so the low tone is no longer written. The word still ends in the middle.'] }
  ]
};
const HISTORY = {
  lori: joined(k('lori_atop', 'on', 'lórí'), [NI, k('ori_head', 'head', 'orí')], 'The “í” of {ní} is lost. Its high tone moves to the “o”. The “n” turns into “l”.'),
  dana: joined(k('dana_cook', 'cook', 'dáná'), [s('dá', 'make'), k('ina_fire', 'fire', 'iná')], 'Here the “i” of {iná} is lost. {dá} keeps its vowel and its high tone.'),
  ranti: joined(k('ranti_remember', 'remember', 'rántí'), [k('ran_send', 'remind', 'rán'), k('eti_ear', 'ear', 'etí')], 'The “e” of {etí} is lost.'),
  ninu: joined(k('ninu_inside', 'in', 'nínú'), [NI, s('inú', 'inside')], 'The noun begins with “i”, so the “n” stays as it is.'),
  korin: joined(k('korin_sing', 'sing', 'kọrin'), [k('ko_recite', 'sing', 'kọ'), k('orin_song', 'song', 'orin')], 'Both vowels have a middle tone. So has the one that is left.'),
  soro: joined(k('soro_talk', 'talk', 'sọ̀rọ̀'), [k('so_say', 'say', 'sọ'), s('ọ̀rọ̀', 'word')], '{sọ} has a middle tone, but {ọ̀rọ̀} begins low. So the joined word begins low.'),
  wole: joined(s('wọlé', 'enter'), [s('wọ̀', 'enter'), home], '{wọ̀} is low, but {ilé} begins in the middle. So the joined word begins in the middle.'),
  kawe: joined(s('kàwé', 'read'), [k('ka_read', 'read', 'kà'), book], 'Both vowels are low. So is the one that is left.'),
  jade: joined(s('jáde', 'go out'), [s('já', 'reach'), s('òde', 'outside')], '{já} is high, so {jáde} begins high.'),
  lonii: joined(s('lónìí', 'today'), [NI, k('oni_today', 'today', 'òní')], 'The low tone of {òní} moves on to the last vowel, which is high. That vowel now goes down and up, so it is written twice.'),
  lola: joined(s('lọ́la', 'tomorrow'), [NI, s('ọ̀la', 'tomorrow')], 'The last vowel of {ọ̀la} has a middle tone. Here the low tone is no longer written.'),
  kekoo: joined(s('kẹ́kọ̀ọ́', 'study'), [s('kọ́', 'learn'), s('ẹ̀kọ́', 'lesson')], 'The low tone of {ẹ̀kọ́} moves on to the last vowel, just as it does in {lónìí}.'),
  pana: joined(k('pana_extinguish_fire', 'put out a fire', 'paná'), [s('pa', 'put out'), k('ina_fire', 'fire', 'iná')], 'The “i” of {iná} is lost, but the “a” of {pa} stays.'),
  sise: joined(s('ṣiṣẹ́', 'work'), [k('se_to_do', 'do', 'ṣe'), s('iṣẹ́', 'work')], 'Here the “i” stays. {ṣe} usually gives up its vowel.'),
  foso: joined(s('fọṣọ', 'wash clothes'), [k('fo_wash', 'wash', 'fọ̀'), k('aso_cloth', 'clothes', 'aṣọ')], 'With {aṣọ}, the verb keeps its vowel.'),
  fapo: joined(s('fàpò', 'wash a bag'), [k('fo_wash', 'wash', 'fọ̀'), s('àpò', 'bag')], 'With {àpò}, the same verb loses its vowel.'),
  onile: joined(s('onílé', 'owner of a house'), [OWN, home], 'The noun begins with “i”, so only one “i” is lost.'),
  olowo: joined(s('olówó', 'rich person'), [OWN, k('owo_money', 'money', 'owó')], 'The “í” is lost, so its high tone moves to the next vowel. In front of “o”, the “n” turns into “l”.'),
  eleja: joined(s('ẹlẹ́ja', 'fish seller'), [OWN, s('ẹja', 'fish')], 'The “o” in front has turned into “ẹ”, like the first vowel of {ẹja}.'),
  alaso: joined(s('aláṣọ', 'cloth seller'), [OWN, k('aso_cloth', 'cloth', 'aṣọ')], 'The “o” in front has turned into “a”, like the first vowel of {aṣọ}.'),
  olopaa: joined(s('ọlọ́pàá', 'police officer'), [OWN, s('ọ̀pá', 'baton')], '“One who has a baton.” The low tone of {ọ̀pá} moves on, so the last vowel is written twice.'),
  kaabo: joined(s('káàbọ̀', 'welcome'), [s('kú', 'greeting'), k('abo_arrival', 'coming back', 'àbọ̀')], 'The “ú” turns into “á”, like the vowel beside it. Both tones stay: first high, then low.'),
  kuuse: joined(s('kúuṣẹ́', 'greeting for work'), [s('kú', 'greeting'), s('iṣẹ́', 'work')], 'In front of “i” it is the other way round: the “i” turns into “u”.'),
  ileese: joined(s('iléeṣẹ́', 'company'), [home, s('iṣẹ́', 'work')], 'A company is a “house of work”. The “i” turns into “e”, like the vowel in front of it.'),
  kofo: joined(s('Kòfowórọlá', 'a name'), [s('kò', 'not'), s('fi', 'use'), k('owo_money', 'money', 'owó'), s('rà', 'buy'), s('ọlá', 'honour')], '“They did not use money to buy honour.” {fi} loses its “i”. {rà} loses its vowel together with its low tone.'),
  ogun: joined(s('Ògúnbíyìí', 'a name'), [s('Ògún', 'Ògún'), s('bí', 'gave birth to'), s('èyí', 'this')], '“Ògún gave birth to this one.” Ògún is the god of iron. The low tone of {èyí} has moved on to the last vowel.'),
  dupe: joined(s('dúpẹ́', 'give thanks'), [s('dá', 'make'), s('ọpẹ́', 'thanks')], 'An “a” and an “ọ” meet, but the vowel that is left is “u”. Nobody we have read explains it. The high tone is where you expect it.'),
  ibusun: joined(k('ibusun_bed', 'bed', 'ibùsùn'), [s('ibi', 'place'), I, s('sùn', 'sleep')], 'A bed is a place to sleep. Where the two vowels “i” meet, the word now has one “u”, like the vowel in {sùn}.'),
  ibeji: joined(s('ìbejì', 'twins'), [I, s('bí', 'give birth'), s('èjì', 'two')], 'Two were born. {bí} is high, but its high tone is lost. It stood between two low tones.'),
  ibose: joined(s('ìbọ̀sẹ̀', 'sock'), [I, s('bọ̀', 'put on'), k('ese_leg', 'foot', 'ẹsẹ̀')], 'A sock is something you put on your foot. {bọ̀} keeps its low tone here, although {wọ̀} lost it in {wọlé}.'),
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
  { part: 1, h: 'A high tone is not lost', p: ['“On” and “cook” have each lost a vowel. In both words the vowel that is left is high, because one of the two that met was high.'] },
  { id: 'high', at: [grows(HISTORY, 'lori', 'dana')], after: ['{lórí} has lost the vowel of its first word, but {dáná} has lost the vowel of its second. That makes no difference to the tone.'] },
  { id: 'up', at: [moments('raise', M.raise)], after: ['This helps you to look words up. A word that begins with a high “l” often has {ní} in it. Its high tone belongs to {ní}, so you look for the noun without it: for {lórí}, look up {orí}.'], q: 'We looked at 524 joined words in Wiktionary in which one of the two vowels was high. In 512 of them the vowel that is left is high.' },

  { part: 2, h: 'When the verb is not high', p: ['A verb with a middle or a low tone does not decide how the joined word begins. The first tone of the noun does.'] },
  { id: 'noun', at: [grows(HISTORY, 'korin', 'soro', 'wole', 'kawe')], after: ['So you can forget the tone of the verb, unless it is high. {sọ} becomes low in {sọ̀rọ̀}, because {ọ̀rọ̀} begins low. {wọ̀} rises to the middle in {wọlé}, because {ilé} begins in the middle.', 'A low verb rises in front of such a noun even when the two words are not joined. <a href="../cooking/#part-2">{rà} is “buy”, but “buy meat” is {ra ẹran}. The cooking lesson explains this.</a>', 'People also say the two words apart: [[Mo fẹ́ràn láti kọ orin.|ex:0c8e3d10]] “I like to sing songs.”'] },
  { id: 'six', h: 'All six together', before: ['Yorùbá nouns do not normally begin with a high tone. So a verb and a noun can meet in six ways. Choose the two tones to see what is left.'], at: [pick], more: [six] },

  { part: 3, h: 'The low tone that moves on', p: ['When a high and a low tone meet, the high one is left. The low tone may still be heard, one vowel later. That depends on the next vowel of the noun.'] },
  { id: 'today', at: [grows(HISTORY, 'lonii', 'lola')], after: ['[[Kò lọ sí ilé-ẹ̀kọ́ lónìí.|ex:2a12f378]] “She did not go to school today.” [[Màá lọ sí ọjà lọ́la.|ex:463df2e7]] “I will go to the market tomorrow.”', 'A vowel written twice, first with a low mark and then with a high one, is often a sign of this.'] },
  { id: 'laugh', h: 'A laugh inside a laugh', before: ['“To laugh” is {rín}. People usually add the noun {ẹ̀rín}, “laughter”, so they say that somebody laughed a laugh. <a href="../after-the-verb/#part-1">Reading and singing are said like this too.</a>'], at: [moments('laugh', M.laugh)], more: [grows(HISTORY, 'kekoo')] },
  { id: 'see', h: 'Soup or a knife?', before: ['{rí} is “see”. “Soup” and “knife” have the same letters, but different tones. When they join {rí}, they begin in the same way, so only the end of the word tells you what somebody saw.'], at: [moments('see', M.see)], after: ['Many speakers also let the voice step down a little at the end of {rọ́bẹ}, where the low tone used to be. It is not written.'], q: 'The words for seeing soup and seeing a knife are from Douglas Pulleyblank, 1983. He, Bamgboṣe and other linguists describe the small step down.' },

  { part: 4, h: 'Which vowel is lost?', p: ['The vowel is harder to predict than the tone.'] },
  { id: 'small', h: '{ní} and {sí} always lose theirs', before: ['“At” and “to” are among the commonest words in Yorùbá. <a href="../at-home/#part-2">Around the house you need them for everything that you put away.</a> In front of a noun with a vowel they always give up their own “í”, as in {lórí}, {lónìí} and {sókè}.'], at: [grows(HISTORY, 'ninu')], after: ['The “n” of {ní} stays “n” only when the noun begins with “i”. In front of every other vowel it turns into “l”.'] },
  { id: 'weak', h: 'An “i” usually gives way', before: ['When an “i” meets another vowel, the “i” is usually the one that is lost. That is why {dáná}, {wọlé} and {kàwé} have no “i”.'], at: [grows(HISTORY, 'pana', 'sise')], after: ['{pìtàn}, “to tell a story”, keeps its “i” as well. It is made of {pa}, “tell”, and {ìtàn}, “story”.'] },
  { id: 'learn', h: 'The rest you learn with the word', before: ['When neither vowel is an “i”, no rule will tell you which one is lost. The same verb can do both.'], at: [grows(HISTORY, 'foso', 'fapo')], after: ['If the noun begins low, its vowel usually stays, as in {fàpò}. Speakers also differ. In a study in Ìbàdàn, three people accepted both {fọṣọ} and {faṣọ} for washing clothes.', 'So learn the joined word as one word. If you do not know it, say the two words one after the other.'], q: '{fàpò} is from a study by Komori. The question about washing clothes is from Komolafe, 2018.' },

  { part: 5, h: 'People who have something', p: ['{oní} means “one who has”. Put it in front of the name of a thing to say who owns that thing, sells it or carries it. <a href="../in-colour/#sellers">The people who sell chalk, indigo and palm oil are all named with it.</a> {oní} ends in the same sound as {ní}, so it follows the same rules.'] },
  { id: 'owner', at: [grows(HISTORY, 'onile', 'olowo', 'eleja', 'alaso')], after: ['[[Onílé náà kí àwọn àlejò.|ex:0d444f71]] “The owner of the house greeted the visitors.”', 'A police officer is named in this way too, after what they carry.'], more: [grows(HISTORY, 'olopaa')] },

  { part: 6, h: 'When both vowels stay', p: ['In some words no vowel is lost. The two vowels only become the same, so you hear one long vowel. Then both tones stay as well, each in its own place.'] },
  { id: 'both', at: [grows(HISTORY, 'kaabo', 'kuuse', 'ileese')], after: ['{kú} does this in greetings. <a href="../greetings/">The page about greetings explains what people are greeted for.</a>', 'Longer words do it too when people speak quickly. {parí ẹ̀kọ́}, “finish the lesson”, then sounds like {parẹ́ ẹ̀kọ́}, but it is not written that way.'], q: 'The last example is from a study by Orie and Pulleyblank, 1998.' },

  { part: 7, h: 'Read a name', p: ['Many Yorùbá names are whole sentences that have grown into one word. If you can take them apart, you can read what the parents wanted to say. <a href="../first/#part-10">Some of them have a small “it is” inside them.</a>'] },
  { id: 'names', at: [grows(HISTORY, 'kofo', 'ogun')], after: ['In names a double vowel is often written only once. Many people also leave out all the marks when they write their name.'], q: 'The meanings of the names are from Wiktionary.' },

  { part: 8, h: 'Words that do something else', p: ['A few common words do not follow the rules, so you learn them as they are.'] },
  { id: 'odd', at: [grows(HISTORY, 'dupe', 'ibusun', 'ibeji', 'ibose')], after: ['Several other names of things with {ì} in front are like “sock”. “Pillow”, [[ìrọ̀rí|kit:irori_pillow]], is one of them.'], q: 'The linguist Bamgboṣe wrote about the lost high tone in “twins”. We have found no explanation for “sock”.' },

  { part: 9, h: 'Try it yourself', p: ['Each pair of words becomes one verb. On which tone does the verb begin?'] },
  { id: 'guess', at: ['<div class="look" data-scene="guess" id="guess-look"></div>', '<div class="answer guess"><p class="says" id="guess-says" aria-live="polite"></p><div id="guess-choices"></div><button type="button" class="next" id="guess-next" hidden>Another pair</button></div>'], after: ['When you next read or hear a Yorùbá sentence, look for a word that begins with a high “l”. Take it apart to find the noun, which you can then look up.', '<a href="../after-the-verb/">The page about verbs made of two words</a> explains when people join them and when they do not. <a href="../../sandbox/">In The Yard you can put words together yourself.</a>'], q: 'The older words on this page are from Wiktionary, the Yorùbá dictionary and the books named above. Nobody fluent has read the page yet.' }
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
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>${prose('Somebody who knows {sọ}, “say”, and {orí}, “head”, may still not recognise them in this sentence:')}</p>
<p class="aloud">${prose('[[Bàbá ń sọ̀rọ̀ lórí fóònù.|ex:cc0a18a6]]')}</p>
<p>Father is talking on the phone.</p>
</section>
<div class="first-wall" id="phone">${moments('phone', M.phone)}</div>
<section class="part" id="idea">
<div class="answer opening"><h2>Two vowels meet</h2>
<p>${prose('Say {ní} and {orí} quickly, one after the other. Two vowels meet in the middle, but only one of them is left in {lórí}. This happens in almost every conversation, because most Yorùbá verbs end in a vowel and most nouns begin with one.')}</p>
<p>${prose('If you know what gets lost, you can hear the words you already know inside a longer one. When you meet a new word, you can take it apart to look up its pieces.')}</p>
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

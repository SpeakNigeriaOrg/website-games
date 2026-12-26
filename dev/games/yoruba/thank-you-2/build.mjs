// Takes every word of this page out of its source and writes words.json and the generated parts of index.html. A form that its source does not hold stops the build.
//   node dev/games/yoruba/thank-you-2/build.mjs            after every kit rebuild
//   node dev/games/yoruba/thank-you-2/build.mjs --check    changes nothing; fails if anything is out of date
//   node dev/games/yoruba/thank-you-2/build.mjs --db       also asks the dictionary (read-only) about the entries and parts named in DICT
// The heights are not here: tune.js reads them from the marks. Where the kit has cut a word into syllables, this build checks that tune.js cuts it the same way.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../../engine/recording.js';
import { align, parse } from './tune.js';
const at = (f) => new URL(f, import.meta.url), nfc = (t) => t.normalize('NFC'), low = (t) => nfc(t).toLowerCase().replace(/[.,!?]/g, ''), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const kit = new Map(read('content.json').words.map((w) => [w.id, w])), ex = read('examples.json').examples, times = read('timings.json').sentences, held = read('sentence-links.json').sentences, first = JSON.parse(fs.readFileSync(at('../thank-you/words.json'), 'utf8'));
const there = (f) => { assert(f && fs.existsSync(at('../../content/' + f)), 'no sound: ' + f); return f; };

// ---- sounds: a kit word, one syllable of one, a whole recorded sentence, or a stretch of one whose words are surely timed (0.9 or more)
const SAY = {}, sentence = (id) => { const e = ex.find((x) => x.id.startsWith(id)); assert(e?.releaseOk && !e.captureFault && !e.checks.length && !held[e.id]?.hold, id + ' is held back or not released'); return e; };
const say = {
  kit: (id) => { const w = kit.get(id); assert(usable(w), id + ' has no usable recording'); return put('kit:' + id, { yo: nfc(w.display), audio: there(w.audio) }); },
  syl: (id, i) => { const w = kit.get(id), s = w?.syllables[i]; assert(usable(w) && s, id); return put(`syl:${id}:${i}`, { yo: nfc(s.text), audio: there(s.audio) }); },
  cut: (id, a, b) => { const e = sentence(id), t = times[e.id].slice(a, b + 1); assert(t.every((x) => x[2] >= .9), `${id} ${a}-${b} is not surely timed`); return put(`cut:${id}:${a}-${b}`, { yo: nfc(e.tokens.slice(a, b + 1).map((x) => x.text).join(' ')), audio: there(e.audio), clip: [t[0][0], t.at(-1)[1]] }); },
  ex: (id) => { const e = sentence(id); return put('ex:' + id, { yo: nfc(e.display), en: e.gloss, audio: there(e.audio), at: times[e.id].map((x) => x[0]), end: times[e.id].at(-1)[1] }); }
};
function put(k, v) { SAY[k] = v; return k; }
const ESE = say.cut('ab91a955', 1, 2), ADUPE = say.cut('5acd6221', 0, 1), THE_O = put('piece:o1', { yo: nfc(first.pieces.o1.text), audio: there(first.pieces.o1.audio) }); // the middle o a hand moves on the first wall

// ---- forms: each says where it was copied from; the build looks there
const CONTENT = 'plan/prototypes/thank-you-content.md', CHECKED = 'plan/prototypes/gemini-feedback-checked.md', files = {}, text = (f) => files[f] ??= nfc(fs.readFileSync(at('../../../../' + f), 'utf8'));
const used = [];
/** from: 'kit:<id>', 'ex:<id>' (the words must stand in that sentence in that order) or 'file:<exact words in the checked file>' */
function form(yo, from) {
  yo = nfc(yo); const [kind, ...r] = from.split(':'), arg = r.join(':');
  if (kind === 'kit') { const w = kit.get(arg); assert(w, 'not in the kit: ' + arg); assert.equal(low(w.display).replace(/^-|-$/g, ''), low(yo), `${yo} is not ${arg}`); if (w.syllables.length) assert.deepEqual(parse(yo).flatMap((x) => x.syls.map((s) => s.text)), w.syllables.map((s) => low(s.text)), `${yo}: tune.js cuts it otherwise than the kit`); }
  else if (kind === 'ex') assert(` ${low(sentence(arg).display)} `.includes(` ${low(yo)} `), `${yo} is not in sentence ${arg}`);
  else if (kind === 'file') { const f = text(CONTENT).includes(nfc(arg)) ? CONTENT : CHECKED; assert(text(f).includes(nfc(arg)), `${arg} is not in the checked files`); assert(new RegExp(`(?<![\\p{L}\\p{M}])${low(yo)}(?![\\p{L}\\p{M}])`, 'u').test(low(arg)), `${yo} is not in "${arg}"`); from = `file:${f}: ${arg}`; }
  else if (kind === 'beat') assert(parse(arg).some((w) => w.syls.some((x) => x.text === low(yo))) && used.some((u) => u[0] === nfc(arg)), `${yo} is no beat of ${arg}`); // one beat of a form already on the page
  else if (kind === 'dict') assert(DICT[arg]?.yo && nfc(DICT[arg].yo) === yo, 'say in DICT what ' + arg + ' is');
  else assert.fail(from); used.push([yo, from]); return yo;
}
// dictionary entries that are not in the kit, or whose parts this page shows (asked for with --db)
const DICT = { e_se_thank_you: { yo: 'ẹ ṣé', parts: ['e_you', 'seun_do_well'] }, o_se_thank_you: { yo: 'o ṣé', parts: ['o_you', 'seun_do_well'] }, seun_do_well: { yo: 'ṣeun', parts: ['se_to_do', 'ohun_thing'] }, da_create: { yo: 'dá' }, 'a-_nominalizing_prefix': { yo: 'à' }, ana_yesterday: { yo: 'àná', parts: ['a-_nominalizing_prefix', 'na_spend'] }, ina_spending_money: { yo: 'ìná', parts: ['i-_abstract_or_instrument', 'na_spend'] }, ran_lowo_help: { yo: 'ràn lọ́wọ́', parts: ['ran_send', '-ni-_to_have', 'owo_hand'] }, 'i-_abstract_or_instrument': { yo: 'ì' } };
/** A word on the staff. en: its meaning, small, underneath. of: the pieces it opens into; stem: the word it is, for every other word on the page that holds it. */
const W = (yo, from, en, o = {}) => { const w = { yo: form(yo, from), en, ...o }; if (o.of) align(parse(yo).flatMap((x) => x.letters), o.of.flatMap((p) => parse(p.yo).flatMap((x) => x.letters))); return w; };
const you = () => W('ẹ', 'kit:e_you', 'you', { stem: 'you', say: say.kit('e_you') }), se = (en = 'do') => W('ṣe', 'kit:se_to_do', en, { stem: 'do', say: say.kit('se_to_do') }), thing = (en = 'thing') => W('ohun', 'kit:ohun_thing', en, { stem: 'thing', say: say.cut('2955f874', 6, 6) });
const hand = () => W('ọwọ́', 'kit:owo_hand', 'hand', { stem: 'hand', say: say.kit('owo_hand') }), ope = () => W('ọpẹ́', 'file:**ọpẹ́** | The noun "thanks"', 'thanks', { stem: 'thanks' }), spend = (en = 'spend') => W('ná', 'kit:na_spend', en, { stem: 'spend', say: say.kit('na_spend') }), enough = (en = 'enough for') => W('tó', 'kit:to_enough', en, { stem: 'enough', say: say.kit('to_enough') });
const dupe = (en = 'give thanks') => W('dúpẹ́', 'file:dúpẹ́', en, { say: say.cut('5acd6221', 1, 1), of: [W('dá', 'dict:da_create', 'make'), ope()] });
const ese = (en = 'thank you') => [W('ẹ', 'kit:e_you', en, { stem: 'you', say: ESE, span: 2 }), W('ṣé', 'ex:554f914f', '', { stem: 'do', say: ESE })];
const lowo = (en) => W('lọ́wọ́', 'ex:45414134', en, { say: say.cut('5acd6221', 2, 2), of: [W('ní', 'kit:ni_at', 'at', { say: say.kit('ni_at') }), hand()] });
const ran = (en) => W('ràn', 'ex:c7257e12', en, { say: say.syl('ran_lowo_help', 0) });

form('púpọ̀', 'file:ẹ ṣé púpọ̀'); // before it is used
const RUTH = 'Kí Olúwa kí ó san ẹ̀san ohun tí ìwọ ṣe fún ọ', PROVERB = 'Bí ọmọdé bá dúpẹ́ ore àná, a rí tòní gbà.', OWN = 'a ò kí ń dúpẹ́ ará ẹni!';
// ---- the page, from top to bottom. A part is named by what you are doing. In a plate: before = why you need it, said before the picture; after = what it means and what just happened.
// flat: written large on the wall with no lines, because its tune is not what is being shown. A row without flat stands on the lines: there something happens to letters or to notes.
const PAGE = [
  { part: 1, h: 'Thank you very much, and thank you for your help', p: ['Start with the {ẹ ṣé} that you know, and add words after it. One word makes it “thank you very much”. A few more say what you are thanking somebody for.'] },
  { id: 'very-much', h: 'Thank you very much', pic: 'oranges', line: ['Thank you very much.'], before: ['It is New Year’s Day, and Grandma has already given you the meat off her own plate. Now she hands you a whole basin of oranges to take home, and {ẹ ṣé} by itself feels too small. Put {púpọ̀} after it. It means “very much”.'],
    rows: [{ flat: 1, words: [...ese(), W('púpọ̀', 'file:ẹ ṣé púpọ̀', 'very much')] }], q: '{ẹ ṣé púpọ̀} is from the Foreign Service Institute’s Yoruba course of 1963. We have a recording of {ẹ ṣé}, but not yet of {púpọ̀}.' },
  { id: 'help', h: 'Asking for help', pic: 'me', before: ['Everybody has brought something, and you are carrying it all into the house. You can’t see over the boxes. Before you can thank anybody for helping, you have to ask.'],
    rows: [{ one: 1, say: say.kit('ran_lowo_help'), sayIn: say.ex('c7257e12'), words: [W('ràn', 'ex:c7257e12', 'help', { stay: 1 }), W('mí', 'ex:c7257e12', 'me', { put: 1, stem: 'you3' }), W('lọ́wọ́', 'ex:c7257e12', '', { hold: { stem: 'hand', of: 'ọwọ́' } })] }],
    after: ['[[ràn lọ́wọ́|kit:ran_lowo_help]] means “to help”. It is written as two words, and the person who needs the help goes between them. {mí} means “me”, so “help me” is {ràn mí lọ́wọ́}. Touch the woman and watch {mí} go in.', 'With “please” in front, you can say it to the neighbours: [[Jọ̀wọ́, ràn mí lọ́wọ́.|ex:c7257e12]]'] },
  { id: 'for', h: 'Thank you for your help', pic: 'many', line: ['Thank you for your help.'], whole: say.ex('554f914f'), before: ['The neighbours come out and carry everything up. You want to thank them, and you want them to know what for. After {ẹ ṣé} you say [[fún|kit:fun_give]], which means “for”, and then the thing they did.'],
    rows: [{ flat: 1, words: [...ese(), W('fún', 'ex:554f914f', 'for')] }, { flat: 1, one: 1, words: [W('ìrànlọ́wọ́', 'ex:554f914f', 'help', { hold: { stem: 'hand', of: 'ọwọ́' } }), W('yín', 'ex:554f914f', 'your', { stem: 'you2' })] }],
    after: ['{ìrànlọ́wọ́} is the “help” they gave you. It is {ràn lọ́wọ́} with {ì} in front. Putting {ì} in front turns the action, “to help”, into the name of the thing, “help”. {yín} means “your” when you are talking to several people, or to an elder.'] },
  { id: 'long', h: 'What {o ṣeun} says', before: ['Somebody at the party says {o ṣeun} instead of {o ṣé}, and you wonder if it is something else. It is a longer way to say the same thank you, and it shows you what the words mean.'],
    rows: [{ words: [W('o', 'kit:o_you', 'thank you', { stem: 'you', say: THE_O, span: 2, when: 'you' }), W('ṣeun', 'kit:seun_do_well', '', { say: say.kit('seun_do_well'), of: [se(), thing()] })] }],
    after: ['[[ṣeun|kit:seun_do_well]] is really two words run together. [[ṣe|kit:se_to_do]] means “to do”, and [[ohun|cut:2955f874:6-6]] means “a thing”. So {o ṣeun} says “you did a thing”, and everyone understands that the thing was good.', 'When the two words are said as one, the {o} and the h of {ohun} disappear. Touch the word to take it apart, then touch the red arrows to put it together again and see them go.', 'To an elder, or to several people, you say {ẹ ṣeun}. The short {o ṣé} has the same {o} and the same {ṣe} in it. In {o ṣé} the second word is said on a high note, and by itself {ṣe} is not. Books don’t agree on where that high note comes from.'],
    q: '{o ṣeun} and {ẹ ṣeun} are from Wiktionary. We have recordings of the pieces, but not yet of the whole.' },

  { part: 2, h: 'Giving thanks', p: ['There is another word for thanking, {dúpẹ́}, which means “to give thanks”. You will often hear it when people thank God. You also need it for something you may not expect: it is how you answer when somebody asks how you are.'] },
  { film: 1, id: 'film', h: 'Your uncle asks how you are', before: ['Your uncle has just arrived, and he asks how you are. In English you might say “fine, thank you”. Watch what happens when you try that in Yorùbá.'],
    after: ['{ẹ ṣé} thanks a person for something they have done. Your uncle has only asked you a question, so it doesn’t fit. What he is waiting for is [[a dúpẹ́|cut:5acd6221:0-1]], “we give thanks”. You are thanking God that you are well, and you say “we” even when you only mean yourself.', 'Look at how the two answers begin. {ẹ ṣé} begins with “you”, so it has to be about something the other person did. {a dúpẹ́} begins with “we”, so it is about the people who are thankful, and you can say it when nobody has given you anything.'], q: 'E. C. Rowlands describes the custom in Teach Yourself Yoruba (1969). The {ṣé} in the uncle’s question is a different word, which only tells you that a question is coming.' },
  { id: 'dupe', h: 'What is inside {dúpẹ́}', before: ['{a} means “we”, and {dúpẹ́} means “to give thanks”. The word for “thanks” is inside it, and you will need that word again, in the answer to a thank you and in people’s names. Take {dúpẹ́} apart to find it.'],
    rows: [{ say: ADUPE, words: [W('A', 'ex:5acd6221', 'we', { stem: 'we' }), dupe()] }],
    after: ['{dá} means “to make” and {ọpẹ́} means “thanks”, so to give thanks is to make thanks. When the two words joined, the {á} of {dá} and the {ọ} of {ọpẹ́} became one vowel, {ú}. {dá} is said on a high note, and the {ú} has kept that note.'], q: '{dúpẹ́} and {ọpẹ́} are not in our dictionary yet. Their meanings are from Wiktionary.' },
  { id: 'new-year', h: 'Thanking God for the new year', pic: 'year', line: ['We thank God for the new year.'], whole: say.ex('45414134'), before: ['At midnight there were fireworks, and somebody gave thanks for everyone. The sentence says who is giving thanks, then who they are thanking, then what for.'],
    rows: [{ flat: 1, words: [W('A', 'ex:45414134', 'we', { stem: 'we' }), W('dúpẹ́', 'ex:45414134', 'give thanks', { hold: { stem: 'thanks', of: 'ọpẹ́' } })] }, { flat: 1, small: 1, words: [W('lọ́wọ́', 'ex:45414134', 'to', { hold: { stem: 'hand', of: 'ọwọ́' } }), W('Ọlọ́run', 'ex:45414134', 'God')] }, { flat: 1, small: 1, words: [W('fún', 'ex:45414134', 'for'), W('ọdún', 'ex:45414134', 'year'), W('tuntun', 'ex:45414134', 'new')] }] },
  { id: 'hand', h: 'Why {lọ́wọ́} means “to” here', before: ['The one you are thanking comes after {lọ́wọ́}. To thank Grandma instead of God, you would put her where {Ọlọ́run} is. You have met part of {lọ́wọ́} already, in {ràn lọ́wọ́}, “to help”.'],
    rows: [{ words: [lowo('at the hand of')] }],
    after: ['[[lọ́wọ́|cut:5acd6221:2-2]] is made of [[ní|kit:ni_at]], “at”, and [[ọwọ́|kit:owo_hand]], “hand”. So you give your thanks at somebody’s hand, and when you help somebody there is a hand in that word too.', 'Take {lọ́wọ́} apart. Then touch the red arrows to close it, and watch the marks on top of the letters. The {í} of {ní} disappears, but its high note does not. The note moves to the next vowel, so the {ọ} climbs from the middle line to the high one. This happens a lot in Yorùbá: a vowel can go and leave its note behind.'] },

  { part: 3, h: 'Thanking somebody for working, for paying or for coming', p: ['There is also a greeting that people use to thank each other. You say it to somebody who is hard at work, to somebody who has paid for things, or to somebody who has taken the trouble to come. It begins with {ẹ kú}, and after that you say what it is for. {ẹ} is the “you” that you know, and [[kú|kit:ku_greetings]] is a word that begins many Yorùbá greetings.'] },
  { id: 'what-they-did', h: 'Greeting somebody for what they did', pic: 'did', line: ['Greetings for the work.'], before: ['You walk past a man who is painting a sign. He hasn’t done anything for you, so {ẹ ṣé} would be strange, but you would like to say something kind about his work. So you greet him for it. Then touch Grandma, who paid for all the food, and your uncle, who has come to her party.'],
    pick: { painter: { line: ['Greetings for the work.'], w: 0 }, gran: { line: ['Greetings for all you spent.'], w: 1 }, uncle: { line: ['Greetings for joining in.'], w: 2 } },
    rows: [{ flat: 1, words: [you(), W('kú', 'kit:ku_greetings', 'greetings', { say: say.kit('ku_greetings') }), { alts: [W('iṣẹ́', 'file:ẹ kú iṣẹ́', 'work', { say: say.cut('22a3e344', 2, 2) }), W('ìnáwó', 'file:ẹ kú ìnáwó', 'spending'), W('àbáṣe', 'file:ẹ kú àbáṣe', 'joining in')] }] }],
    after: ['{ẹ kú iṣẹ́} is for somebody who is working, or who has just finished. {iṣẹ́} means “work”.', '{ẹ kú ìnáwó} is for the person who paid. You say it to Grandma today, and you can also say it when somebody gives you a present.', '{ẹ kú àbáṣe} is what a host says to a guest: “thank you for coming and taking part”. Today it is Grandma who says it, to your uncle.'], q: 'All three greetings are in Rowlands’s Teach Yourself Yoruba.' },
  { id: 'next-morning', h: 'Thanking again the next morning', line: ['For what you spent yesterday'], before: ['You see Grandma again in the morning. You thanked her last night, but you can still thank her again for what she did yesterday. You say the greeting you gave her last night, and add {àná}, “yesterday”, at the end.'],
    rows: [{ small: 1, words: [you(), W('kú', 'file:kú ìnáwó àná', 'greetings', { say: say.kit('ku_greetings') })] }, { words: [W('ìnáwó', 'file:kú ìnáwó àná', 'spending', { of: [W('ì', 'dict:i-_abstract_or_instrument', ''), spend(), W('owó', 'kit:owo_money', 'money', { say: say.kit('owo_money') })] }), W('àná', 'kit:ana_yesterday', 'yesterday', { say: say.kit('ana_yesterday'), of: [W('à', 'dict:a-_nominalizing_prefix', ''), spend()] })] }],
    after: ['{ìnáwó} is made from [[ná|kit:na_spend]], “to spend”, and [[owó|kit:owo_money]], “money”. Now take {àná} apart, and there is the same {ná}. Wiktionary explains it like this: yesterday is time that has already been spent.', 'There is a proverb about thanking people again: {' + PROVERB + '} If a child gives thanks for yesterday’s kindness, he will be given today’s as well.'], q: '{kú ìnáwó àná} is from the University of Wisconsin’s Yorùbá course, and the proverb from Oyekan Owomoyela’s collection, The Good Person.' },

  { part: 4, h: 'Wishing somebody well in return', p: ['When somebody has been very good to you, you can thank them by wishing something good for them.'] },
  { id: 'blessing', h: '', pic: 'bless', rows: [], before: ['In the Bible, Ruth has taken care of her mother-in-law, who belongs to Boaz’s family. Boaz thanks Ruth with a wish:'], verse: [RUTH, 'May the Lord repay you for what you did.'],
    after: ['{kí} means “may” and {Olúwa} is “the Lord”. {san ẹ̀san} is “to pay back”. Then come two words you know from {ṣeun}: {ohun tí ìwọ ṣe} is “the thing that you did”.', 'This wish is long because it comes from the Bible. People also have short wishes that they say every day, and we are still checking those. Ask your own family for theirs.'], q: 'The wish is from the book of Ruth, chapter 2, in Biblica’s Yorùbá Bible.' },
  { part: 5, h: 'What people say back', p: ['You thank Grandma for the food, and she answers you. In English she might say “you’re welcome”. Yorùbá has no single answer that everybody uses, and families differ, so listen for what yours say. This is one answer that you may hear.'] },
  { id: 'reply', h: '', pic: 'reply', line: ['Don’t mention it.'],
    rows: [{ words: [W('kò', 'file:Kò tọ́pẹ́', 'not', { say: say.cut('aab1b437', 6, 6) }), W('tọ́pẹ́', 'file:Kò tọ́pẹ́', 'worth thanks', { of: [enough(), ope()] })] }],
    after: ['{kò} means “not”, [[tó|kit:to_enough]] means “to be enough”, and {ọpẹ́} is the “thanks” that was inside {dúpẹ́}. She is telling you that what she did is not enough to be thanked for.', 'Family and close friends may say {a ò kí ń dúpẹ́ ará ẹni}, “we don’t thank our own people”. They mean that you are one of them.'], q: 'Both answers are from Wiktionary.' },

  { part: 6, h: 'Names that mean thank you', p: ['Some Yorùbá names are thank-yous. Here are three of your cousins, and you already know most of the words in their names. Touch each cousin to read the name.'] },
  { id: 'names', h: '', pic: 'names', line: ['Enough to give thanks for'], pick: { tope: { w: 0, line: ['Enough to give thanks for'] }, modupe: { w: 1, line: ['I am thankful'] }, oluwaseun: { w: 2, line: ['The Lord did something good'] } },
    rows: [{ words: [{ alts: [
      W('Tọ́pẹ́', 'file:| Tọ́pẹ́ |', '', { of: [enough(), ope()] }),
      W('Modúpẹ́', 'file:| Modúpẹ́ |', '', { of: [W('mo', 'kit:mo_i', 'I', { say: say.kit('mo_i') }), W('dá', 'dict:da_create', 'make'), ope()] }),
      W('Olúwaṣeun', 'file:Olúwaṣeun', '', { of: [W('olúwa', 'file:olúwa-ṣe-oun', 'the Lord', { stem: 'lord' }), se(), thing()] })] }] }],
    after: ['{Tọ́pẹ́} is {kò tọ́pẹ́} without the {kò}. The answer said “not enough to be thanked for”, and the name says “enough to give thanks for”.', '{Modúpẹ́} is {mo}, “I”, and {dúpẹ́}, “give thanks”. {Olúwaṣeun} is {ṣeun} again, but this time it is the Lord, {olúwa}, who did the good thing. People often shorten it to Seun.'], q: 'The names and their meanings are from YorubaName.com.' },
  { game: 1, id: 'game', h: 'Now you try', before: ['Seven people are waiting along the road. Some have done something for you, one is working, and some only ask how you are. Touch the words you would say, and the car drives through that gate.'] }
];
const PLATES = PAGE.filter((x) => x.rows);
for (const [yo, from] of [['o ṣeun', 'file:o ṣeun'], ['ẹ ṣeun', 'file:ẹ ṣeun'], ['ẹ kú iṣẹ́', 'file:ẹ kú iṣẹ́'], ['ẹ kú ìnáwó', 'file:ẹ kú ìnáwó'], ['ẹ kú àbáṣe', 'file:ẹ kú àbáṣe'], ['kò tọ́pẹ́', 'file:Kò tọ́pẹ́'], [RUTH, 'file:' + RUTH], [PROVERB, 'file:' + PROVERB], ['a ò kí ń dúpẹ́ ará ẹni', 'file:' + OWN], ['Jọ̀wọ́, ràn mí lọ́wọ́.', 'ex:c7257e12'], ['Ǹlẹ́, ṣé àlàáfíà ni?', 'ex:5c310a40'], ['kú ìnáwó àná', 'file:(Ẹ) kú ìnáwó àná']]) form(yo, from);
say.kit('fun_give'); say.kit('na_spend'); say.ex('5c310a40'); // two words said only in the text, and the uncle's question, in the film
const LIST = [['giver', 'Thank you very much, and thank you for your help.', ''], ['uncle', 'Giving thanks,', 'as people do to God, and what to answer when somebody asks how you are.'], ['painter', 'Thanking somebody for working, for paying or for coming.', ''], ['ruth', 'Wishing somebody well in return.', ''], ['gran', 'What people say back', 'when you thank them.'], ['tope', 'Names that mean thank you.', '']];

// ---- the first wall's own words, with the respectful thank-you cut out of a recorded sentence
const W1 = first.words, out = JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words: W1, work: form('ẹ kú iṣẹ́', 'file:ẹ kú iṣẹ́'), pieces: first.pieces, ese: ESE, say: SAY, plates: PLATES.map(({ h, before, after, verse, q, ...x }) => x) }, null, 1) + '\n';

// ---- the page's text
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), yo = (t) => `<span lang="yo">${t}</span>`, known = new Set(used.flatMap(([y]) => low(y).split(' ')).concat(['ẹ', 'o', 'ọ', 'á', 'ú', 'í', 'ṣé', 'kò']));
const link = (t, k) => { assert(SAY[k], 'no such sound: ' + k); assert.equal(low(t), low(SAY[k].yo), `${t} is not what ${k} says`); return `<a lang="yo" data-say="${k}" href="../../content/${SAY[k].audio}">${nfc(t)}</a>`; };
const prose = (t) => esc(nfc(t)).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, a, k) => link(a, k)).replace(/\{(.+?)\}/g, (_, a) => { for (const x of low(a).split(' ')) assert(known.has(x), `${a}: ${x} is on no staff`); return yo(a); });
const old = (k) => (W1[k].audio ? `<a lang="yo" data-k="${k}" href="../../content/${W1[k].audio}">${W1[k].display}</a>` : `<span lang="yo" data-k="${k}">${W1[k].display}</span>`), plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const answer = `<p>To one person your age or younger, say ${old('one')}. To an elder, or to more than one person, say ${old('elder')}.</p>
<p>${yo('o')} and ${yo('ẹ')} both mean you. ${yo('o')} is for one person. ${yo('ẹ')} is for several people, and for one person you respect. The second word, ${yo(W1.one.display.split(' ')[1])}, is the same for everybody. In both, your voice starts in the middle and steps up for ${yo(W1.one.display.split(' ')[1])}.</p>`;
const paras = (l) => (l ?? []).map((t) => `<p>${prose(t)}</p>`).join('\n'), quiet = (q) => (q ? `\n<p class="quiet">${prose(q)}</p>` : ''), words = (t) => prose(t);
const block = (d) => 'part' in d ? `</section>
<section class="part" id="part-${d.part}" data-part="${d.part}">
<div class="answer opening"><h2><b class="num" data-num="${d.part}">${d.part}</b> <span>${words(d.h)}</span></h2>
${paras(d.p)}</div>` : `<div class="${d.film ? 'film' : d.game ? 'game' : 'plate'}" id="${d.id}">
<div class="answer">${d.h ? `<h3>${words(d.h)}</h3>\n` : ''}${paras(d.before)}</div>
${d.verse ? `<p class="verse"><span lang="yo">${nfc(d.verse[0])}</span> ${d.verse[1]}</p>\n` : ''}<div class="${d.film ? 'screen' : d.game ? 'road' : 'staff'}"></div>
<div class="answer">${paras(d.after)}${quiet(d.q)}</div>
</div>`;
const plates = `<section class="part" id="more" data-part="0">
<div class="answer opening"><h2>What else is on this page</h2>
<p>${yo('o ṣé')} and ${yo('ẹ ṣé')} are the thank-you you will use most, and they will get you a long way. If that is all you came for, you have it.</p>
<p>The rest of this page is about the other ways people show that they are grateful in Yorùbá. The examples follow one family through New Year’s Day at Grandma’s house. The page covers:</p>
<ol>
${LIST.map(([who, a, b], i) => `<li data-who="${who}"><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a>${b ? ' ' + b : ''}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Very much', 'Giving thanks', 'For their work', 'Wishing well', 'What they say', 'Names'].map((t, i) => `<a href="#part-${i + 1}"><b>${i + 1}</b> <span>${t}</span></a>`).join('')}</nav>`;
const last = `<h2>Please in Yorùbá</h2>
<p>${old('please')} means please. It begins with the same ${yo('ẹ')}, so it suits an elder or a group.</p>
<h2>Sorry in Yorùbá</h2>
<p>${old('sorry')} is sorry. Say it when you did something wrong, and also to somebody who is having a hard time.</p>
<p>Without the marks, people type these words as ${plain(W1.one.display)}, ${plain(W1.elder.display)}, ${plain(W1.please.display)} and ${plain(W1.sorry.display)}.</p>`;
const says = `To a friend, ${W1.one.display}. To your grandmother, or to more than one person, ${W1.elder.display}. Then how to say thank you very much, how to answer “how are you?”, and what people say back.`;
const head = `<title>Thank you in Yorùbá: ${W1.one.display}, ${W1.elder.display} (${plain(W1.one.display)}, ${plain(W1.elder.display)})</title>
<meta name="description" content="${says}">`;
const page = fs.readFileSync(at('index.html'), 'utf8'); let html = page;
for (const [name, t] of Object.entries({ head, answer, plates, last })) { const re = new RegExp(`(<!-- ${name}: build.mjs -->\\n)[^]*?(<!-- end -->)`); assert(re.test(html), 'index.html has no place for ' + name); html = html.replace(re, (_, a, b) => a + t + '\n' + b); }

if (process.argv.includes('--db')) {
  const { openDictionary } = await import('../../../../tools/kit/db.mjs'), db = await openDictionary();
  for (const [id, d] of Object.entries(DICT)) { const [r] = await db.q('select display_text from golden_record where word_id=$1', [id]); assert(r, 'no entry ' + id); assert.equal(nfc(r.display_text).replace(/^-|-$/g, ''), nfc(d.yo), id); if (d.parts) assert.deepEqual((await db.q('select component_word_id c from golden_record_components where word_id=$1 order by component_position', [id])).map((x) => x.c), d.parts, id + ': parts'); }
  await db.end(); console.log(`dictionary: ${Object.keys(DICT).length} entries as written here`);
}
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(at('words.json'), 'utf8'), out, 'words.json is out of date: run build.mjs'); assert.equal(page, html, 'index.html is out of date: run build.mjs'); console.log('up to date'); }
else { fs.writeFileSync(at('words.json'), out); fs.writeFileSync(at('index.html'), html); if (process.argv.includes('--list')) for (const l of new Set(used.map((x) => x.join(' | ')))) console.log(l); console.log(`${new Set(used.map((x) => low(x[0]))).size} forms, each found in its source; ${Object.keys(SAY).length} sounds`); }

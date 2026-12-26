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
const you = () => W('ẹ', 'kit:e_you', 'you:', { stem: 'you', say: say.kit('e_you') }), se = (en = 'do') => W('ṣe', 'kit:se_to_do', en, { stem: 'do', say: say.kit('se_to_do') }), thing = (en = 'thing') => W('ohun', 'kit:ohun_thing', en, { stem: 'thing', say: say.cut('2955f874', 6, 6) });
const hand = () => W('ọwọ́', 'kit:owo_hand', 'hand', { stem: 'hand', say: say.kit('owo_hand') }), ope = () => W('ọpẹ́', 'file:**ọpẹ́** | The noun "thanks"', 'thanks', { stem: 'thanks' }), spend = (en = 'spend') => W('ná', 'kit:na_spend', en, { stem: 'spend', say: say.kit('na_spend') }), enough = (en = 'enough for') => W('tó', 'kit:to_enough', en, { stem: 'enough', say: say.kit('to_enough') });
const dupe = (en = 'give thanks') => W('dúpẹ́', 'file:dúpẹ́', en, { say: say.cut('5acd6221', 1, 1), of: [W('dá', 'dict:da_create', 'make'), ope()] });
const ese = (en = 'thank you') => [W('ẹ', 'kit:e_you', en, { stem: 'you', say: ESE, span: 2 }), W('ṣé', 'ex:554f914f', '', { stem: 'do', say: ESE })];
const lowo = (en) => W('lọ́wọ́', 'ex:45414134', en, { say: say.cut('5acd6221', 2, 2), of: [W('ní', 'kit:ni_at', 'at', { say: say.kit('ni_at') }), hand()] });
const ran = (en) => W('ràn', 'ex:c7257e12', en, { say: say.syl('ran_lowo_help', 0) });

form('púpọ̀', 'file:ẹ ṣé púpọ̀'); // before the plate that takes it apart
const PLATES = [
  { id: 'long', h: 'The long thank you', pic: 'maker', line: ['She made you a stool.'],
    rows: [{ words: [W('o', 'kit:o_you', 'thank you', { stem: 'you', say: THE_O, span: 2, when: 'you' }), W('ṣeun', 'kit:seun_do_well', '', { say: say.kit('seun_do_well'), of: [se(), thing()] })] },
      { small: 1, say: say.ex('84057377'), words: [W('O', 'ex:84057377', 'you', { stem: 'you' }), W('ṣe', 'ex:84057377', 'did', { stem: 'do' }), W('iṣẹ́', 'ex:84057377', 'work'), W('tó', 'ex:84057377', 'that is'), W('dára', 'ex:84057377', 'good')] }],
    src: ['o ṣeun', 'file:o ṣeun'],
    p: ['There is a longer thank you, {o ṣeun}. Pull [[ṣeun|kit:seun_do_well]] open and you find [[ṣe|kit:se_to_do]], do, and [[ohun|cut:2955f874:6-6]], thing. So you are telling her: you did a good thing.', 'The same {ṣe} is in [[O ṣe iṣẹ́ tó dára.|ex:84057377]] You did a good job.'],
    q: 'The spelling of {o ṣeun} is from Wiktionary. We have its pieces recorded, but not yet the whole of it.' },
  { id: 'very-much', h: 'Thank you very much', pic: 'oranges', line: ['A whole basin of oranges.'],
    rows: [{ words: [...ese(), W('púpọ̀', 'file:ẹ ṣé púpọ̀', 'very much', { of: [W('pú', 'beat:púpọ̀', ''), W('pọ̀', 'ex:5c1bae08', 'be plenty', { say: say.cut('5c1bae08', 3, 3) })] })] }], src: ['ẹ ṣé púpọ̀', 'file:ẹ ṣé púpọ̀'],
    p: ['In English you lean on the words: thank you so much. In Yorùbá you put {púpọ̀} after them. It comes from [[pọ̀|cut:5c1bae08:3-3]], to be plenty. Say the start of {pọ̀} once more in front of it, and you get {púpọ̀}.'],
    q: '{ẹ ṣé púpọ̀} is in the Foreign Service Institute’s Yoruba course of 1963. When you touch a word on this wall and it stays silent, nobody has recorded it for us yet.' },
  { id: 'for', h: 'Thank you for your help', pic: 'many', line: ['Four floors, and nobody dropped it.'], whole: say.ex('554f914f'),
    rows: [{ words: [...ese(), W('fún', 'ex:554f914f', 'for', { say: say.kit('fun_give') })] }, { words: [W('ìrànlọ́wọ́', 'ex:554f914f', 'help', { of: [W('ì', 'dict:i-_abstract_or_instrument', ''), W('ràn', 'ex:c7257e12', 'to help', { span: 2, say: say.kit('ran_lowo_help') }), W('lọ́wọ́', 'ex:c7257e12', '', { say: say.kit('ran_lowo_help'), hold: { stem: 'hand', of: 'ọwọ́' } })] }), W('yín', 'ex:554f914f', 'your', { stem: 'you2' })] }],
    p: ['After {ẹ ṣé} comes [[fún|kit:fun_give]], for, and then whatever they did. [[Ẹ ṣé fún ìrànlọ́wọ́ yín.|ex:554f914f]] Thank you for your help. {yín} is your, when you are talking to an elder or to several people, so it goes with {ẹ}.'] },
  { id: 'help', h: 'Help me', pic: 'me', line: ['She can’t see over the boxes.'],
    rows: [{ one: 1, say: say.kit('ran_lowo_help'), sayIn: say.ex('c7257e12'), words: [W('ràn', 'ex:c7257e12', 'help', { stay: 1 }), W('mí', 'ex:c7257e12', 'me', { put: 1, stem: 'you3' }), W('lọ́wọ́', 'ex:c7257e12', '', { hold: { stem: 'hand', of: 'ọwọ́' } })] }],
    p: ['To help is [[ràn lọ́wọ́|kit:ran_lowo_help]], and it has a gap in the middle for whoever needs the help. Put {mí}, me, in the gap: [[Jọ̀wọ́, ràn mí lọ́wọ́.|ex:c7257e12]] Please, help me. The end of it has [[ọwọ́|kit:owo_hand]] in it, a hand, just as in English you lend somebody one.'] },
  { id: 'give-thanks', h: 'We give thanks', pic: 'year', line: ['Happy New Year.'], whole: say.ex('45414134'),
    rows: [{ words: [W('A', 'ex:45414134', 'we', { stem: 'we', say: say.kit('a_we') }), dupe()] }, { small: 1, words: [lowo('at the hand of'), W('Ọlọ́run', 'ex:45414134', 'God')] }, { small: 1, words: [W('fún', 'ex:45414134', 'for', { say: say.kit('fun_give') }), W('ọdún', 'ex:45414134', 'year', { say: say.kit('odun_year') }), W('tuntun', 'ex:45414134', 'new')] }],
    p: ['The other thank you starts from the one who is grateful. [[A dúpẹ́|cut:5acd6221:0-1]], we give thanks. At New Year you might hear [[A dúpẹ́ lọ́wọ́ Ọlọ́run fún ọdún tuntun.|ex:45414134]] We thank God for the new year.', 'Inside {dúpẹ́} are {dá}, to make, and {ọpẹ́}, thanks. The {á} and the {ọ} have become a single {ú}. The voice is still high there, because {dá} was high.', 'You give your thanks at somebody’s hand. That is [[lọ́wọ́|cut:5acd6221:2-2]]: [[ní|kit:ni_at]], at, and [[ọwọ́|kit:owo_hand]], hand. Pull it open and close it again. The {í} goes, but its mark stays, and the {ọ} moves up to the high line under it.'],
    q: '{dúpẹ́} and {ọpẹ́} are not in our dictionary yet. Their meanings are Wiktionary’s.' },
  { id: 'how-are-you', h: 'How are you?', pic: 'visit', line: ['Your uncle asks. You say you’re fine.'],
    rows: [{ small: 1, say: say.ex('5c310a40'), words: [W('Ǹlẹ́', 'ex:5c310a40', 'hello'), W('ṣé', 'ex:5c310a40', ''), W('àlàáfíà', 'ex:5c310a40', 'peace'), W('ni', 'ex:5c310a40', 'is it?')] }, { say: ADUPE, words: [W('A', 'ex:5acd6221', 'we', { stem: 'we' }), dupe()] }],
    p: ['In English you say “fine, thank you”, and the thanks is for the person who asked. In Yorùbá the answer is [[a dúpẹ́|cut:5acd6221:0-1]], and the thanks is to God, for being well. That is why {o ṣé} won’t do here.', 'The {ṣé} in your uncle’s question is a different word. It only tells you that a question is coming.'],
    q: 'The custom is described in E. C. Rowlands’s Teach Yourself Yoruba (1969).' },
  { id: 'what-they-did', h: 'Thank them for what they did', pic: 'did', line: ['Touch one of them.'],
    pick: { painter: { line: ['He is still painting.'], w: 0 }, gran: { line: ['She bought all the food.'], w: 1 }, uncle: { line: ['He came all this way.'], w: 2 } },
    rows: [{ words: [you(), W('kú', 'kit:ku_greetings', 'greetings for', { say: say.kit('ku_greetings') }), { alts: [
      W('iṣẹ́', 'file:ẹ kú iṣẹ́', 'work', { say: say.cut('22a3e344', 2, 2) }),
      W('ìnáwó', 'file:ẹ kú ìnáwó', 'spending money', { of: [W('ì', 'dict:i-_abstract_or_instrument', ''), spend(), W('owó', 'kit:owo_money', 'money', { say: say.kit('owo_money') })] }),
      W('àbáṣe', 'file:ẹ kú àbáṣe', 'joining in', { of: [W('à', 'dict:a-_nominalizing_prefix', ''), W('bá', 'file:bá "to join with"', 'join'), se()] })] }] }],
    p: ['You can thank people by naming what they did. [[Kú|kit:ku_greetings]] is a word for greeting, and after it you say what for. {ẹ kú iṣẹ́} is for somebody working. {ẹ kú ìnáwó} is for whoever spent money on you, for a present or a party. {ẹ kú àbáṣe} is what the host says to everybody who came.'],
    q: 'All three are in Rowlands’s book.' },
  { id: 'reply', h: 'What do they say back?', pic: 'reply', line: ['“It was only a bit of food.”'],
    rows: [{ words: [W('kò', 'file:Kò tọ́pẹ́', 'not', { say: say.cut('aab1b437', 6, 6) }), W('tọ́pẹ́', 'file:Kò tọ́pẹ́', 'worth thanks', { of: [enough(), ope()] })] }, { small: 1, words: [W('a', 'file:a ò kí ń dúpẹ́ ará ẹni!', 'we don’t thank our own people', { span: 6 }), ...['ò', 'kí', 'ń', 'dúpẹ́', 'ará', 'ẹni'].map((t) => W(t, 'file:a ò kí ń dúpẹ́ ará ẹni!', '', t === 'dúpẹ́' ? { hold: { stem: 'thanks', of: 'ọpẹ́', tail: 3 }, say: say.cut('5acd6221', 1, 1) } : {}))] }],
    p: ['There is no single “you’re welcome”. People say different things back, and families differ, so listen to yours. One answer is {kò tọ́pẹ́}, it isn’t enough to thank me for. Another is {a ò kí ń dúpẹ́ ará ẹni}, we don’t thank our own people. Looking after family and friends is like looking after yourself.'],
    q: 'Both are as Wiktionary has them.' },
  { id: 'names', h: 'Names that say thank you', pic: 'names', line: ['Touch somebody to read their name.'],
    pick: { modupe: { w: 0 }, oluwaseun: { w: 1 }, tope: { w: 2 } },
    rows: [{ words: [{ alts: [
      W('Modúpẹ́', 'file:| Modúpẹ́ |', 'I am thankful', { of: [W('mo', 'kit:mo_i', 'I', { say: say.kit('mo_i') }), W('dá', 'dict:da_create', 'make'), ope()] }),
      W('Olúwaṣeun', 'file:Olúwaṣeun', 'the Lord did something good', { of: [W('olúwa', 'file:olúwa-ṣe-oun', 'the Lord', { stem: 'lord' }), se(), thing()] }),
      W('Tọ́pẹ́', 'file:| Tọ́pẹ́ |', 'enough to give thanks for', { of: [enough(), ope()] })] }] }],
    p: ['You may know a Modupe, a Seun or a Tope. {Modúpẹ́} is a whole sentence, I give thanks. {Olúwaṣeun} is the long thank you with the Lord as the one who did the good thing, and Seun is short for it. And you have just met {kò tọ́pẹ́}, not enough to give thanks for. Take away {kò}, not, and you have {Tọ́pẹ́}, enough to give thanks for.'],
    q: 'The names and their meanings are from YorubaName.com.' },
  { id: 'blessing', h: 'Thanks as a blessing', pic: 'bless', line: ['What Boaz tells Ruth in the Bible.'],
    rows: [{ small: 1, words: [['Kí', 'may'], ['Olúwa', 'the Lord', { stem: 'lord' }], ['kí', ''], ['ó', ''], ['san', 'pay back', { span: 2 }], ['ẹ̀san', ''], ['ohun', 'the thing', { stem: 'thing', say: say.cut('2955f874', 6, 6) }], ['tí', 'that'], ['ìwọ', 'you', { stem: 'you' }], ['ṣe', 'did', { stem: 'do', say: say.kit('se_to_do') }], ['fún', 'for'], ['ọ', 'you', { stem: 'you' }]].map(([yo, en, o = {}]) => W(yo, 'file:Kí Olúwa kí ó san ẹ̀san ohun tí ìwọ ṣe fún ọ', en, o)) }],
    p: ['Thanks can also be a wish for the other person. Ruth has been good to Boaz’s family, and he tells her {Kí Olúwa kí ó san ẹ̀san ohun tí ìwọ ṣe fún ọ}, may the Lord repay you for what you did. {ohun} and {ṣe} are both in it, the thing and the doing, as they are in {o ṣeun}.'],
    q: 'From the book of Ruth, chapter 2, in Biblica’s Yorùbá Bible.' },
  { id: 'yesterday', h: 'Say it again tomorrow', pic: 'again', line: ['She said thank you yesterday.'],
    rows: [{ small: 1, en: 'if a child gives thanks', words: ['Bí', 'ọmọdé', 'bá'].map((t) => W(t, 'file:Bí ọmọdé bá dúpẹ́ ore àná, a rí tòní gbà.', '')).concat(W('dúpẹ́', 'file:Bí ọmọdé bá dúpẹ́ ore àná, a rí tòní gbà.', '', { say: say.cut('5acd6221', 1, 1), hold: { stem: 'thanks', of: 'ọpẹ́', tail: 3 } })) },
      { small: 1, words: [W('ore', 'file:Bí ọmọdé bá dúpẹ́ ore àná, a rí tòní gbà.', 'kindness'), W('àná', 'kit:ana_yesterday', 'yesterday’s', { say: say.kit('ana_yesterday'), of: [W('à', 'dict:a-_nominalizing_prefix', ''), spend()] })] },
      { small: 1, en: 'today’s will come too', words: ['a', 'rí', 'tòní', 'gbà'].map((t) => W(t, 'file:Bí ọmọdé bá dúpẹ́ ore àná, a rí tòní gbà.', '')) }],
    p: ['A proverb: a child who gives thanks for yesterday’s kindness will be given today’s as well. So when you next see somebody who was good to you, thank them again.', 'Pull open [[àná|kit:ana_yesterday]], yesterday, and there is [[ná|kit:na_spend]], to spend, the same {ná} as in {ìnáwó}. Yesterday is the day that has been spent.'],
    q: 'The proverb is from Oyekan Owomoyela’s collection, The Good Person.' }
];
for (const [yo, from] of [['o ṣeun', 'file:o ṣeun'], ['ẹ kú iṣẹ́', 'file:ẹ kú iṣẹ́'], ['ẹ kú ìnáwó', 'file:ẹ kú ìnáwó'], ['ẹ kú àbáṣe', 'file:ẹ kú àbáṣe'], ['kò tọ́pẹ́', 'file:Kò tọ́pẹ́']]) form(yo, from);

// ---- the first wall's own words, with the respectful thank-you cut out of a recorded sentence
const W1 = first.words, out = JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words: W1, pieces: first.pieces, ese: ESE, say: SAY, plates: PLATES.map(({ p, q, src, ...x }) => x) }, null, 1) + '\n';

// ---- the page's text
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), yo = (t) => `<span lang="yo">${t}</span>`, known = new Set(used.flatMap(([y]) => low(y).split(' ')).concat(['ẹ', 'o', 'ọ', 'á', 'ú', 'í', 'ṣé', 'kò']));
const link = (t, k) => { assert(SAY[k], 'no such sound: ' + k); assert.equal(low(t), low(SAY[k].yo), `${t} is not what ${k} says`); return `<a lang="yo" data-say="${k}" href="../../content/${SAY[k].audio}">${nfc(t)}</a>`; };
const prose = (t) => esc(nfc(t)).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, a, k) => link(a, k)).replace(/\{(.+?)\}/g, (_, a) => { for (const x of low(a).split(' ')) assert(known.has(x), `${a}: ${x} is on no staff`); return yo(a); });
const old = (k) => (W1[k].audio ? `<a lang="yo" data-k="${k}" href="../../content/${W1[k].audio}">${W1[k].display}</a>` : `<span lang="yo" data-k="${k}">${W1[k].display}</span>`), plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const answer = `<p>To one person your age or younger, say ${old('one')}. To an elder, or to more than one person, say ${old('elder')}.</p>
<p>${yo('o')} and ${yo('ẹ')} both mean you. ${yo('o')} is for one person. ${yo('ẹ')} is for several people, and for one person you respect. The rest stays the same. Your voice starts in the middle and goes up.</p>`;
const plates = PLATES.map((d) => `<section class="plate" id="${d.id}">
<h2>${esc(d.h)}</h2>
<div class="staff"></div>
<div class="answer">
${d.p.map((t) => `<p>${prose(t)}</p>`).join('\n')}${d.q ? `\n<p class="quiet">${prose(d.q)}</p>` : ''}
</div>
</section>`).join('\n');
const last = `<h2>Please in Yorùbá</h2>
<p>${old('please')} means please. It begins with the same ${yo('ẹ')}, so it suits an elder or a group.</p>
<h2>Sorry in Yorùbá</h2>
<p>${old('sorry')} is sorry. Say it when you did something wrong, and also to somebody who is having a hard time.</p>
<p>People type them ${plain(W1.one.display)}, ${plain(W1.elder.display)}, ${plain(W1.please.display)} and ${plain(W1.sorry.display)}.</p>`;
const says = `To a friend, ${W1.one.display}. To your grandmother, or to more than one person, ${W1.elder.display}. Touch the people, pull the words open, and see what a Yorùbá thank you is made of.`;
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

// Takes every Yorùbá form of this page out of its source and writes words.json and the generated parts of index.html. A form that its source does not hold stops the build.
//   node dev/games/yoruba/heads-together/build.mjs            after every kit rebuild, and when a recording of the word arrives
//   node dev/games/yoruba/heads-together/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../../engine/recording.js';
import { align, parse } from '../thank-you-2/tune.js';
const at = (f) => new URL(f, import.meta.url), nfc = (t) => t.normalize('NFC'), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const kit = new Map(read('../../content/content.json').words.map((w) => [w.id, w])), seed = read('../../../../plan/etymology-queue/foríkorí.json');

// The word is not in the kit yet: its spelling, pieces, meaning and story are the owner's paste of 25 December 2026, kept word for word in the queue's file for it.
const [sense] = seed.senses, WORD = nfc(sense.form), PASTE = sense.etymology;
for (const t of ['fi (“to use”)', 'orí (“head, soul”)', 'kò (“to touch”)', 'literally “to use one\'s head to touch another\'s”', 'Yoruba myth states', 'before speech was invented', 'communicating via their souls']) assert(nfc(PASTE).includes(nfc(t)), 'the source no longer says: ' + t);
assert.deepEqual(parse(WORD)[0].syls.map((s) => s.tone), [1, 2, 1, 2], 'the marks no longer agree with the sound given in the source, /fō.ɾí.kō.ɾí/');

const SAY = {}, say = (id) => { const w = kit.get(id); assert(usable(w), id + ' has no usable recording'); assert(fs.existsSync(at('../../content/' + w.audio)), 'no sound: ' + w.audio); SAY['kit:' + id] = { yo: nfc(w.display), audio: w.audio }; return 'kit:' + id; };
const forms = new Set([WORD]), W = (yo, id, en, o = {}) => { yo = nfc(yo); assert.equal(nfc(kit.get(id)?.display ?? ''), yo, `${yo} is not ${id}`); forms.add(yo); return { yo, en, say: say(id), ...o }; };
const word = (w, o) => { align(parse(w.yo).flatMap((x) => x.letters), o.of.flatMap((p) => parse(p.yo).flatMap((x) => x.letters)), o.loses); return { ...w, ...o }; };
const head = () => W('orí', 'ori_head', 'head', { stem: 'head' }), whole = kit.get('forikori_to_deliberate'), heard = usable(whole);
const PLATES = [
  { id: 'word', hint: 1, rows: [{ words: [word({ yo: WORD, en: 'put heads together', ...(heard ? { say: say('forikori_to_deliberate') } : {}) }, { loses: true, of: [W('fi', 'fi_to_use_something_to_do_something_else', 'use', { stem: 'use' }), head(), W('kò', 'ko_meet', 'touch', { stem: 'touch' }), head()] })] }] },
  { id: 'on', pic: 'away', rows: [{ small: 1, words: [word(W('lórí', 'lori_atop', 'on top of'), { of: [W('ní', 'ni_at', 'on'), head()] })] }] }
];
assert.deepEqual(kit.get('lori_atop').components, ['ni_at', 'ori_head'], 'the dictionary builds the place word from something else now');

// ---- the text. {form} is Yorùbá that stands on a staff here; [[form|sound]] can be heard as well
const link = (t, k) => { assert.equal(nfc(t), SAY[k]?.yo, `${t} is not what ${k} says`); return `<a lang="yo" data-say="${k}" href="../../content/${SAY[k].audio}">${nfc(t)}</a>`; };
const prose = (t) => nfc(t).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, a, k) => link(a, k)).replace(/\{(.+?)\}/g, (_, a) => { assert(forms.has(a), a + ' is on no staff'); return `<span lang="yo">${a}</span>`; });
const ps = (...l) => l.map((t) => `<p>${prose(t)}</p>`).join('\n'), quiet = (t) => `\n<p class="quiet">${prose(t)}</p>`;
const FI = 'kit:fi_to_use_something_to_do_something_else', KO = 'kit:ko_meet', ORI = 'kit:ori_head', NI = 'kit:ni_at', LORI = 'kit:lori_atop', RA = say('ra_buy'), PILLOW = say('irori_pillow');
assert(kit.get('irori_pillow').components.includes('ori_head'), 'the pillow has no head in it now');
const lead = ps('Your family is going to a wedding. The bags and the food have filled your uncle’s car, and nobody can see how the rest of you will fit in. In English somebody would say, “let’s put our heads together”.',
  `Yorùbá says the same thing in one word, {${WORD}}: several people talk a problem over until they have an answer. An old story explains why the word has heads in it. The story comes first on this page, then what the word is made of, and then when people use it.`);
const story = `<section class="film" id="film">
<div class="answer step"><h2>The story behind the word</h2></div>
<div class="screen"></div>
<div class="answer">${ps(`In Yorùbá, {orí} is your head, and it also means your soul. So in the story, when two heads touch, two souls can talk. The story says that this is where {${WORD}} comes from. It is a myth that Yorùbá people tell, not history.`)}${quiet('The myth is as Wiktionary tells it. The mangoes are our own example.')}</div>
</section>`;
const inside = `<section class="plate" id="word">
<div class="answer step"><h2>What the word is made of</h2>
${ps(`{${WORD}} is four small words run together. Pull it apart, or just touch it, and then touch each piece to hear it. The three lines are for a high, a middle and a low voice.`)}</div>
<div class="staff"></div>
<div class="answer">${ps(`[[fi|${FI}]] means “to use”, [[orí|${ORI}]] means “head”, and [[kò|${KO}]] means “to touch”. So the whole word says: use your head to touch another head.`,
  'Touch the red arrows to put it together again. The i of {fi} disappears. The o at the end of {kò} and the o at the start of {orí} become one.', `{kò} also moves up a line and loses its mark. By itself it is said in a low voice, but in front of the word for what is touched it is said in a middle voice. [[rà|${RA}]], “to buy”, does the same in front of the thing you buy.`)}${heard ? '' : quiet('We have recordings of the pieces, but not yet of the whole word.')}</div>
</section>`;
const use = `<section class="answer step" id="when">
<h2>When people say it</h2>
${ps(`You use {${WORD}} when several people have something to decide or to work out. It could be how to pay for a party, or who will look after Grandma, or what to do about a full car. They ask one another for advice and talk it through. Nobody has to touch heads, although the word can still mean that too.`)}
</section>`;
const more = `<section class="plate" id="on">
<div class="answer step"><h2>The head in another word</h2>
${ps('Your family found an answer: the bags went on top of the car, and everybody got in. “On top of” is {lórí}, and there is a head in that word too. Touch it to take it apart.')}</div>
<div class="staff"></div>
<div class="answer">${ps(`[[lórí|${LORI}]] is [[ní|${NI}]], “on”, and {orí}, “head”. People say it for the top of anything: a table, a tree, a car. When the two words join, only an l is left of {ní}, and its high note moves to the o.`, `The head is in many more Yorùbá words. [[ìrọ̀rí|${PILLOW}]], “a pillow”, is one: it is something soft for the head. We are working on a page about the others.`)}</div>
</section>`;
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const says = `${WORD} is Yorùbá for putting heads together to solve a problem. The old story behind the word, the four small words it is made of, and when people use it.`;
const top = `<title>Put our heads together in Yorùbá: ${WORD} (${plain(WORD)})</title>
<meta name="description" content="${says}">`;
const out = JSON.stringify({ note: 'Made by build.mjs. Do not edit.', word: WORD, heard, say: SAY, plates: PLATES }, null, 1) + '\n';
const page = fs.readFileSync(at('index.html'), 'utf8'); let html = page;
for (const [name, t] of Object.entries({ head: top, lead, body: [story, inside, use, more].join('\n') })) { const re = new RegExp(`(<!-- ${name}: build.mjs -->\\n)[^]*?(<!-- end -->)`); assert(re.test(html), 'index.html has no place for ' + name); html = html.replace(re, (_, a, b) => a + t + '\n' + b); }
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(at('words.json'), 'utf8'), out, 'words.json is out of date: run build.mjs'); assert.equal(page, html, 'index.html is out of date: run build.mjs'); console.log('up to date'); }
else { fs.writeFileSync(at('words.json'), out); fs.writeFileSync(at('index.html'), html); console.log(`${forms.size} forms, each found in its source; ${Object.keys(SAY).length} sounds; the whole word ${heard ? 'can be heard' : 'has no recording yet'}`); }

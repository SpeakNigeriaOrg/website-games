// Takes this lesson's words and clips out of the kit into words.json, so that the page is light and no Yorùbá is typed by hand into a script.
//   node dev/games/lessons/thank-you/build.mjs           writes words.json; run it after every kit rebuild (a new recording then plays by itself)
//   node dev/games/lessons/thank-you/build.mjs --check   changes nothing; fails when words.json is out of date
//   … --db                                               also asks the dictionary (read-only) for every form the kit does not have
// Forms the kit does not have are listed in WRITTEN with the place each was copied from; the build stops if that place does not hold it, letter for letter.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../../engine/recording.js';
const at = (f) => new URL(f, import.meta.url), text = (f) => fs.readFileSync(at(f), 'utf8').normalize('NFC'), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const kit = new Map(read('content.json').words.map((w) => [w.id, w])), ex = read('examples.json').examples, links = read('sentence-links.json').sentences, times = read('timings.json'), tunes = read('melodies.json').words;
const there = (f) => { assert(f && fs.existsSync(at('../../content/' + f)), 'no file: ' + f); return f; };
const word = (id, use = 'hear') => { const w = kit.get(id); assert(w, id + ' is not in the kit'); return { id, yo: w.display, gloss: w.gloss, person: w.person, audio: usable(w, use) ? there(w.audio) : null, ms: Math.round(w.durationS * 1000), img: w.image ? there(w.image) : null }; };
const line = (id, cuts = {}) => { const e = ex.find((x) => x.id.startsWith(id)); assert(e?.releaseOk && !e.captureFault && !links[e.id]?.hold, id + ' is held back'); const t = times.sentences[e.id];
  return { id: e.id, yo: e.display, gloss: e.gloss, person: e.person, audio: there(e.audio), ms: Math.round(e.durationS * 1000), tokens: e.tokens.map((x) => x.text), times: t.map((x) => x.slice(0, 2)),
    cuts: Object.fromEntries(Object.entries(cuts).map(([k, [a, b]]) => { for (let i = a; i <= b; i++) assert(t[i][2] >= times.cutOff, `${id}: word ${i} may not be played alone`); return [k, [t[a][0], t[b][1]]]; })) }; };

const height = (s) => { const d = s.normalize('NFD'); return d.includes('\u0301') ? 'H' : d.includes('\u0300') ? 'L' : 'M'; };
const TUNES = ['fila_hat', 'aga_chair', 'keke_bicycle', 'ekun_leopard', 'erin_elephant', 'o_se_thank_you', 'keru_carry_load', 'fun_mi_give_me', 'kele_quietly'];
const tune = (id) => { const w = kit.get(id), s = w.syllables.map((x) => x.text); assert.equal(s.length, 2, id); return { ...word(id, 'tone'), syl: s, tune: s.map(height).join('') }; };

const DB = 'the dictionary', Q = '../../../../plan/etymology-queue/', WRITTEN = {
  ese: { yo: 'ẹ ṣé', en: 'thank you', kit: 'e_se_thank_you', from: DB, entry: 'golden_record e_se_thank_you', proof: Q + 'how-are-you.md' },
  oseun: { yo: 'o ṣeun', en: 'thank you', from: DB, entry: 'kaikki_senses (Wiktionary) en-o_ṣeun-yo-intj-4MXAHtET', proof: Q + 'how-are-you.md' },
  eseun: { yo: 'ẹ ṣeun', en: 'thank you', from: DB, entry: 'kaikki_senses (Wiktionary) en-ẹ_ṣeun-yo-intj-9AugNKOC', proof: Q + 'how-are-you.md' },
  seun: { yo: 'ṣeun', en: 'to act kindly, to do a good deed', from: DB, entry: 'golden_record seun_do_well', proof: Q + 'how-are-you.md' },
  jowo: { yo: 'jọ̀wọ́', en: 'please', from: DB, entry: 'golden_record jowo_please', proof: '../../learn/yoruba/please/index.html' },
  adupe: { yo: 'a dúpẹ́', en: 'thank you; I’m grateful', from: DB, entry: 'kaikki_senses (Wiktionary) en-a_dupẹ-yo-intj-GeDgYb-N', proof: Q + 'dúpẹ́.md' },
  kotope: { yo: 'kò tọ́pẹ́', en: 'you’re welcome, don’t mention it', from: DB, entry: 'kaikki_senses (Wiktionary) en-ko_tọpẹ-yo-intj-7xzxw81f', proof: Q + 'dúpẹ́.md' },
  oluwaseun: { yo: 'Olúwaṣeun', en: 'thanks be to the Lord', from: 'plan/groundwork/linguistics-grammar.md 4.22', proof: '../../../../plan/groundwork/linguistics-grammar.md' },
};
for (const [k, w] of Object.entries(WRITTEN)) { w.yo = w.yo.normalize('NFC'); assert(text(w.proof).includes(w.yo), `${k}: ${w.yo} is not in ${w.proof}`); }
if (process.argv.includes('--db')) {
  const { openDictionary } = await import('../../../../tools/kit/db.mjs'), d = await openDictionary();
  try { for (const [k, w] of Object.entries(WRITTEN)) if (w.from === DB) { const r = w.entry.startsWith('golden') ? await d.q('select display_text t from golden_record where word_id = $1', [w.entry.split(' ')[1]]) : await d.q('select canonical_value t from kaikki_senses where canonical_value = $1 or canonical_value = $2', [w.yo, w.yo.normalize('NFD')]); assert(r.some((x) => x.t.normalize('NFC') === w.yo), `${k}: the dictionary does not have ${w.yo}`); console.log(`dictionary has ${w.yo}`); } } finally { await d.end(); }
}
const written = Object.fromEntries(Object.entries(WRITTEN).map(([k, { yo, en, kit: id }]) => [k, { yo, en, ...(id && kit.has(id) ? { ...word(id), en } : { audio: null }) }]));

const ose = kit.get('o_se_thank_you'), t = tunes.o_se_thank_you;
const W = {
  ose: { ...word('o_se_thank_you', 'tone'), en: 'thank you', syl: ose.syllables.map((s) => ({ yo: s.text, audio: there(s.audio), ms: Math.round(s.durationS * 1000) })), spans: t.syl.map((s) => [s[2], s[3]]), pitch: t.pitch }, // pitch: every 0.02 s, in semitones round Femi's middle
  ...written,
  o: word('o_you'), e: word('e_you'), se: word('se_to_do'), ohun: word('ohun_thing'), sit: word('jokoo_sit'), please: word('e_joo_please'), soap: word('ose_soap'), foot: word('ese_leg'),
  help: line('554f914f'), waiting: line('ab91a955', { ese: [1, 2] }), kindly: line('03cba6f1'), morning: line('04063ede', { line: [0, 2] }), hello: line('1fa4b96d'), welcome: line('2f890221'),
  sitdown: line('d19650a3'), goodjob: line('84057377'), helpme: line('8b04425c', { jowo: [0, 0] }), newyear: line('45414134', { adupe: [0, 1], a: [0, 0], dupe: [1, 1], odun: [5, 5], tuntun: [6, 6], odun_tuntun: [5, 6] }),
};
assert.equal(W.waiting.tokens.slice(1, 3).join(' '), W.ese.yo, 'the words cut out are the thanks'); assert(W.kindly.tokens.includes(W.seun.yo)); // morning is cut from its first word to its last: a click follows them
assert.equal(W.ose.yo.split(' ')[1], W.ese.yo.split(' ')[1], 'only the first word changes'); assert.equal(W.ese.yo.split(' ')[0], W.e.yo); assert.equal(W.ose.yo.split(' ')[0], W.o.yo); assert.equal(W.please.yo.split(' ')[0], W.e.yo);
const T = TUNES.map(tune); assert.equal(new Set(T.map((x) => x.tune)).size, 9, 'nine tunes, one word for each'); for (const x of T) assert(x.audio && x.img, x.yo + ' cannot be heard or seen');
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', words: W, tunes: T }, null, 1).normalize('NFC') + '\n', f = at('words.json');
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(f, 'utf8'), out, 'words.json is out of date: run build.mjs'); console.log('words.json is up to date'); }
else { fs.writeFileSync(f, out); console.log(Object.entries(W).map(([k, w]) => `${k}: ${w.yo}${w.audio ? '' : '  (no recording)'}`).join('\n') + '\n' + T.map((x) => `${x.tune} ${x.yo}`).join(', ')); }

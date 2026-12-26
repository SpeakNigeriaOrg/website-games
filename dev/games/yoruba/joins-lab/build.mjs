// The words of the joins lab: takes them from their sources and writes words.json, then checks that every Yorùbá string in index.html is one of them.
//   node dev/games/yoruba/joins-lab/build.mjs [--check] [--list]
// Works like ../thank-you-2/build.mjs (which cannot be imported: it builds that page). Words that page already sourced are taken from its words.json.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../../engine/recording.js';
import { align, parse } from '../thank-you-2/tune.js';
const at = (f) => new URL(f, import.meta.url), nfc = (t) => t.normalize('NFC'), low = (t) => nfc(t).toLowerCase().replace(/[.,!?“”]/g, '').trim(), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const kit = new Map(read('content.json').words.map((w) => [w.id, w])), ex = read('examples.json').examples, times = read('timings.json').sentences, held = read('sentence-links.json').sentences, there = (f) => { assert(f && fs.existsSync(at('../../content/' + f)), 'no sound: ' + f); return f; };
const TY2 = JSON.parse(fs.readFileSync(at('../thank-you-2/words.json'), 'utf8')), onPage = new Set(); { const walk = (o) => { if (o && typeof o === 'object') { if (typeof o.yo === 'string') onPage.add(low(o.yo)); Object.values(o).forEach(walk); } }; walk({ ...TY2, say: null, words: null, pieces: null }); }

// ---- sounds, under the same rules as the thank-you page: the kit's own, or a stretch of a released sentence whose words are surely timed
const SAY = {}, put = (k, v) => { SAY[k] = v; return k; }, sentence = (id) => { const e = ex.find((x) => x.id.startsWith(id)); assert(e?.releaseOk && !e.captureFault && !e.checks.length && !held[e.id]?.hold, id + ' is held back or not released'); return e; };
const from2 = (k) => { assert(TY2.say[k], k); return put(k, TY2.say[k]); };
const word = (id) => { const w = kit.get(id); assert(usable(w), id); return put('kit:' + id, { yo: nfc(w.display), audio: there(w.audio) }); };
const syl = (id, i) => { const w = kit.get(id), s = w.syllables[i]; assert(usable(w) && s?.audio, id); return put(`syl:${id}:${i}`, { yo: nfc(s.text), audio: there(s.audio) }); };
const cut = (id, a, b) => { const e = sentence(id), t = times[e.id].slice(a, b + 1); assert(t.every((x) => x[2] >= .9), id); return put(`cut:${id}:${a}-${b}`, { yo: nfc(e.tokens.slice(a, b + 1).map((x) => x.text).join(' ')), audio: there(e.audio), clip: [t[0][0], t.at(-1)[1]] }); };
const whole = (id) => { const e = sentence(id); return put('ex:' + id, { yo: nfc(e.display), en: e.gloss, audio: there(e.audio), at: times[e.id].map((x) => x[0]), end: times[e.id].at(-1)[1] }); };

// ---- forms
const FILE = nfc(fs.readFileSync(at('../../../../plan/prototypes/thank-you-content.md'), 'utf8')), used = [];
function form(yo, from) {
  yo = nfc(yo); const [kind, ...r] = from.split(':'), arg = nfc(r.join(':'));
  if (kind === 'kit') { const w = kit.get(arg); assert(w, arg); assert.equal(low(w.display), low(yo)); if (w.syllables.length) assert.deepEqual(parse(yo).flatMap((x) => x.syls.map((s) => s.text)), w.syllables.map((s) => low(s.text))); }
  else if (kind === 'ex') assert(` ${low(sentence(arg).display)} `.includes(` ${low(yo)} `), `${yo} is not in ${arg}`);
  else if (kind === 'page') assert(onPage.has(low(yo)), yo + ' is not on the thank-you page'); // sourced there
  else if (kind === 'file') { assert(FILE.includes(arg), arg + ' is not in thank-you-content.md'); assert(new RegExp(`(?<![\\p{L}\\p{M}])${low(yo)}(?![\\p{L}\\p{M}])`, 'u').test(low(arg)), `${yo} is not in "${arg}"`); }
  else assert.fail(from); used.push([yo, from]); return yo;
}
const W = (yo, from, en, o = {}) => ({ yo: form(yo, from), en, ...o });
/** kind: 'seam' or 'hinge'. seam: after how many letters the stitching runs; a half means through the letter that two vowels became. */
const J = (kind, whole, of, o = {}) => { align(parse(whole.yo).flatMap((x) => x.letters), of.flatMap((p) => parse(p.yo).flatMap((x) => x.letters))); return { ...whole, kind, of, ...o }; };

const P = {
  do: W('ṣe', 'kit:se_to_do', 'do', { say: from2('kit:se_to_do') }), thing: W('ohun', 'kit:ohun_thing', 'thing', { say: from2('cut:2955f874:6-6') }), make: W('dá', 'page', 'make'), thanks: W('ọpẹ́', 'page', 'thanks'),
  enough: W('tó', 'kit:to_enough', 'enough', { say: from2('kit:to_enough') }), not: W('kò', 'page', 'not', { say: from2('cut:aab1b437:6-6') }), at: W('ní', 'kit:ni_at', 'at', { say: from2('kit:ni_at') }), hand: W('ọwọ́', 'kit:owo_hand', 'hand', { say: from2('kit:owo_hand') }),
  greet: W('kú', 'kit:ku_greetings', 'greetings', { say: from2('kit:ku_greetings') }), work: W('iṣẹ́', 'page', 'work', { say: from2('cut:22a3e344:2-2') }), spend: W('ná', 'kit:na_spend', 'spend', { say: from2('kit:na_spend') }), money: W('owó', 'kit:owo_money', 'money', { say: from2('kit:owo_money') })
};
const C = {
  seun: J('seam', W('ṣeun', 'kit:seun_do_well', 'do something good', { say: from2('kit:seun_do_well') }), [P.do, P.thing], { seam: [2] }),
  dupe: J('seam', W('dúpẹ́', 'page', 'give thanks', { say: from2('cut:5acd6221:1-1') }), [P.make, P.thanks], { seam: [1.5] }),
  inawo: J('seam', W('ìnáwó', 'page', 'spending'), [W('ì', 'page', ''), P.spend, P.money], { seam: [1, 3] }),
  tope: J('seam', W('tọ́pẹ́', 'page', 'worth thanks'), [P.enough, P.thanks], { seam: [1.5] }),
  sope: J('seam', W('ṣọpẹ́', 'file:wọn kò sì ṣọpẹ́ fún Ọlọ́run', 'give thanks'), [P.do, P.thanks], { seam: [1.5] }),
  lowo: J('hinge', W('lọ́wọ́', 'page', 'at the hand of', { say: from2('cut:5acd6221:2-2') }), [P.at, P.hand]),
  sise: J('hinge', W('ṣiṣẹ́', 'ex:f4ff4e00', 'to work', { say: cut('f4ff4e00', 2, 2) }), [P.do, P.work]),
  kuuse: J('hinge', W('kúuṣẹ́', 'file:ẹ kú iṣẹ́; kúuṣẹ́', 'greetings for your work'), [P.greet, P.work]),
  kotope: { ...W('kò tọ́pẹ́', 'file:Kò tọ́pẹ́', 'not worth thanks'), kind: 'space', of: [P.not, W('tọ́pẹ́', 'page', 'worth thanks')] }
};
whole('84057377'); // O ṣe iṣẹ́ tó dára.: ṣe and iṣẹ́ said apart
const out = JSON.stringify({ note: 'Made by build.mjs. Do not edit.', pieces: P, words: C,
  beats: [ { ...W('o ṣé', 'kit:o_se_thank_you', 'thank you', { say: word('o_se_thank_you') }), beats: [syl('o_se_thank_you', 0), syl('o_se_thank_you', 1)] }, { ...W('ràn lọ́wọ́', 'kit:ran_lowo_help', 'to help', { say: from2('kit:ran_lowo_help') }), beats: [0, 1, 2].map((i) => syl('ran_lowo_help', i)) } ],
  row: { say: from2('ex:554f914f'), en: 'Thank you for your help.', words: [W('Ẹ', 'ex:554f914f', 'you', { say: from2('kit:e_you') }), W('ṣé', 'ex:554f914f', 'did', { say: syl('o_se_thank_you', 1) }), W('fún', 'ex:554f914f', 'for', { say: from2('kit:fun_give') }), W('ìrànlọ́wọ́', 'ex:554f914f', 'help'), W('yín', 'ex:554f914f', 'your')] },
  verb: { ...W('ràn lọ́wọ́', 'kit:ran_lowo_help', 'to help', { say: 'kit:ran_lowo_help' }), of: [W('ràn', 'ex:c7257e12', ''), W('lọ́wọ́', 'ex:c7257e12', '')], who: [W('mí', 'ex:c7257e12', 'me', { say: from2('ex:c7257e12'), all: 'help me' }), W('ọ́', 'ex:5f1d993d', 'you', { say: whole('5f1d993d'), all: 'help you' })] },
  doubt: { ...W('ṣé', 'ex:554f914f', 'in o ṣé', { say: 'syl:o_se_thank_you:1' }), kind: 'seam', seam: [1.5], either: [{ of: [W('ṣeun', 'kit:seun_do_well', 'do something good', { say: 'kit:seun_do_well' })] }, { of: [W('ṣe', 'kit:se_to_do', 'did', { say: 'kit:se_to_do' }), W('é', 'file:o/ẹ ṣe é', 'it')] }] },
  bench: ['do', 'thing', 'make', 'thanks', 'enough', 'not', 'at', 'hand', 'greet', 'work'],
  makes: { seun: ['do', 'thing'], dupe: ['make', 'thanks'], sope: ['do', 'thanks'], tope: ['enough', 'thanks'], kotope: ['not', 'tope'], lowo: ['at', 'hand'], sise: ['do', 'work'], kuuse: ['greet', 'work'] },
  say: SAY }, null, 1) + '\n';
whole;
// ---- said only in the text
for (const [y, f] of [['o ṣeun', 'file:o ṣeun, ẹ ṣeun'], ['mí', 'ex:c7257e12'], ['ọ́', 'ex:5f1d993d'], ['ràn mí lọ́wọ́', 'ex:c7257e12'], ['ràn ọ́ lọ́wọ́', 'ex:5f1d993d'], ['O ṣe iṣẹ́ tó dára.', 'ex:84057377'], ['ní ọwọ́', 'file:`ní ọwọ́`'], ['ṣe iṣẹ́', 'ex:84057377'], ['ṣe é', 'file:o/ẹ ṣe é'], ['kú iṣẹ́', 'file:"kú iṣẹ́ well done!"'], ['Tọ́pẹ́', 'file:| Tọ́pẹ́ |'], ['ná owó', 'file:ìnáwó from ná owó'], ['Ẹ ṣé fún ìrànlọ́wọ́ yín.', 'ex:554f914f']]) form(y, f);
const known = new Set(used.map(([y]) => low(y)).concat(['í'])); // í: the letter that drops out of ní
for (const f of ['index.html', 'lab.js']) for (const m of fs.readFileSync(at(f), 'utf8').matchAll(/lang="yo"[^>]*>([^<]+)<|\{\{(.+?)\}\}/g)) { const t = m[1] ?? m[2]; if (!t.includes('$')) assert(known.has(low(t)), `${f}: ${t} is in no source here`); }
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(at('words.json'), 'utf8'), out, 'words.json is out of date'); console.log('up to date'); }
else { fs.writeFileSync(at('words.json'), out); console.log(`${known.size} forms, each found in its source; ${Object.keys(SAY).length} sounds`); }
if (process.argv.includes('--list')) for (const l of new Set(used.map((x) => x.join(' | ')))) console.log(l);

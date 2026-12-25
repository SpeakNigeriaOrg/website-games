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
const tune = (id) => { const w = kit.get(id), s = w.syllables.map((x) => x.text); assert.equal(s.length, 2, id); const m = tunes[id], ok = m?.clear && m.syl.length === 2; /* the voice is drawn only where the measurement is sure of itself */ return { ...word(id, 'tone'), syl: s, tune: s.map(height).join(''), ...(ok ? { spans: m.syl.map((x) => [x[2], x[3]]), pitch: m.pitch } : {}) }; };

const DB = 'the dictionary', Q = '../../../../plan/etymology-queue/', WRITTEN = {
  ese: { yo: 'ẹ ṣé', en: 'thank you', kit: 'e_se_thank_you', from: DB, entry: 'golden_record e_se_thank_you', proof: Q + 'how-are-you.md' },
  oseun: { yo: 'o ṣeun', en: 'thank you', from: DB, entry: 'kaikki_senses (Wiktionary) en-o_ṣeun-yo-intj-4MXAHtET', proof: Q + 'how-are-you.md' },
  seun: { yo: 'ṣeun', kit: 'seun_do_well', en: 'to act kindly, to do a good deed', from: DB, entry: 'golden_record seun_do_well', proof: Q + 'how-are-you.md' },
  adupe: { yo: 'a dúpẹ́', en: 'thank you; I’m grateful', from: DB, entry: 'kaikki_senses (Wiktionary) en-a_dupẹ-yo-intj-GeDgYb-N', proof: Q + 'dúpẹ́.md' },
  kotope: { yo: 'kò tọ́pẹ́', en: 'you’re welcome, don’t mention it', from: DB, entry: 'kaikki_senses (Wiktionary) en-ko_tọpẹ-yo-intj-7xzxw81f', proof: Q + 'dúpẹ́.md' },
};
for (const [k, w] of Object.entries(WRITTEN)) { w.yo = w.yo.normalize('NFC'); assert(text(w.proof).includes(w.yo), `${k}: ${w.yo} is not in ${w.proof}`); }
if (process.argv.includes('--db')) {
  const { openDictionary } = await import('../../../../tools/kit/db.mjs'), d = await openDictionary();
  try { for (const [k, w] of Object.entries(WRITTEN)) if (w.from === DB) { const r = w.entry.startsWith('golden') ? await d.q('select display_text t from golden_record where word_id = $1', [w.entry.split(' ')[1]]) : await d.q('select canonical_value t from kaikki_senses where canonical_value = $1 or canonical_value = $2', [w.yo, w.yo.normalize('NFD')]); assert(r.some((x) => x.t.normalize('NFC') === w.yo), `${k}: the dictionary does not have ${w.yo}`); console.log(`dictionary has ${w.yo}`); } } finally { await d.end(); }
}
const written = Object.fromEntries(Object.entries(WRITTEN).map(([k, { yo, en, kit: id }]) => [k, { yo, en, ...(id && kit.has(id) ? { ...word(id), en } : { audio: null }) }]));

const ose = kit.get('o_se_thank_you');
const W = {
  ose: { ...word('o_se_thank_you', 'tone'), en: 'thank you', syl: ose.syllables.map((s) => ({ yo: s.text, audio: there(s.audio), ms: Math.round(s.durationS * 1000) })), },
  ...written,
  o: word('o_you'), e: word('e_you'), se: word('se_to_do'), ohun: word('ohun_thing'), sit: word('jokoo_sit'), nle: word('nle_hi'), enle: word('e_nle_hello'), soap: word('ose_soap'), foot: word('ese_leg'),
  help: line('554f914f'), waiting: line('ab91a955', { ese: [1, 2] }), morning: line('04063ede', { line: [0, 2] }), hello: line('1fa4b96d'),
  sitdown: line('d19650a3'), goodjob: line('84057377'), newyear: line('45414134', { adupe: [0, 1], a: [0, 0], dupe: [1, 1], odun_tuntun: [5, 6] }),
};
assert.equal(W.waiting.tokens.slice(1, 3).join(' '), W.ese.yo, 'the words cut out are the thanks'); // morning is cut from its first word to its last: a click follows them
assert.equal(W.ose.yo.split(' ')[1], W.ese.yo.split(' ')[1], 'only the first word changes'); assert.equal(W.ese.yo.split(' ')[0], W.e.yo); assert.equal(W.ose.yo.split(' ')[0], W.o.yo);
// ---- what every word on the page means: [form, plain English, where that is from, kit entry whose recording says it alone]. A key with a colon is a second meaning of the same spelling.
const E = (id) => 'entry ' + id, WK = 'Wiktionary', G = {
  'o': ['you, one person', E('o_you'), 'o_you'], 'ẹ': ['you, an elder or a group', E('e_you'), 'e_you'], 'ṣé': ['acted kindly', WK + ', o ṣé: “Clipping of o ṣeun”; ' + E('seun_do_well')], 'ṣeun': ['act kindly, do a good deed', E('seun_do_well'), 'seun_do_well'], 'ṣe': ['do', E('se_to_do'), 'se_to_do'], 'ohun': ['thing', E('ohun_thing'), 'ohun_thing'],
  'fún': ['for', WK + ', fún (preposition)'], 'ìrànlọ́wọ́': ['help', WK], 'yín': ['your, to an elder or a group', WK], 'yín:you': ['you, a group or an elder', WK],
  'fìlà': ['cap', E('fila_hat'), 'fila_hat'], 'àga': ['chair', E('aga_chair'), 'aga_chair'], 'kẹ̀kẹ́': ['bicycle', E('keke_bicycle'), 'keke_bicycle'], 'ẹkùn': ['leopard', E('ekun_leopard'), 'ekun_leopard'], 'erin': ['elephant', E('erin_elephant'), 'erin_elephant'], 'kẹ́rù': ['carry a load', E('keru_carry_load'), 'keru_carry_load'], 'fún:give': ['give', E('fun_give'), 'fun_give'], 'mi': ['me', E('fun_mi_give_me')], 'kẹ́lẹ́': ['quietly', E('kele_quietly'), 'kele_quietly'],
  'iṣẹ́': ['work, a job', WK], 'tó': ['that is', E('to_when_it'), 'to_when_it'], 'dára': ['good', WK], 'jókòó': ['sit down', E('jokoo_sit'), 'jokoo_sit'], 'ǹlẹ́': ['hello', E('nle_hi'), 'nle_hi'], 'gbogbo': ['all', WK], 'káàárọ̀': ['good morning', WK], 'bàbá': ['father; here, “sir”', E('baba_father') + '; “sir” is the sentence’s own English', 'baba_father'],
  'ọṣẹ': ['soap', E('ose_soap'), 'ose_soap'], 'ẹsẹ̀': ['foot, leg', E('ese_leg'), 'ese_leg'], 'a': ['we', E('a_we'), 'a_we'], 'dúpẹ́': ['give thanks', WK + ', a dúpẹ́'], 'lọ́wọ́': ['to, when you thank somebody', 'plan/etymology-queue/lọ́wọ́.md; no entry'], 'ọlọ́run': ['God', WK], 'ọdún': ['year', E('odun_year'), 'odun_year'], 'tuntun': ['new', WK], 'kò': ['not', E('ko_not')], 'tọ́pẹ́': ['worth thanks', WK + ', kò tọ́pẹ́: tó, be worthy of, and ọpẹ́, thanks'],
};
W.gloss = Object.fromEntries(Object.entries(G).map(([k, [g, from, id]]) => [k.normalize('NFC'), { g, from, audio: id ? word(id).audio : null }]));
const T = TUNES.map(tune); assert.equal(new Set(T.map((x) => x.tune)).size, 9, 'nine tunes, one word for each'); for (const x of T) assert(x.audio && x.img, x.yo + ' cannot be heard or seen');
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', words: W, tunes: T }, null, 1).normalize('NFC') + '\n', f = at('words.json');
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(f, 'utf8'), out, 'words.json is out of date: run build.mjs'); console.log('words.json is up to date'); }
else { fs.writeFileSync(f, out); console.log(Object.entries(W).filter(([k]) => k !== 'gloss').map(([k, w]) => `${k}: ${w.yo}${w.audio ? '' : '  (no recording)'}`).join('\n') + '\n' + T.map((x) => `${x.tune} ${x.yo}`).join(', ')); }

// Mining for building blocks: proposes what a kit word is made of, scores each way of proposing against the words whose
// answer the database already holds, and writes the proposals for the undecided words for a person to confirm.
//
//   node tools/blocks/mine.mjs [--kaikki=/path/to/kaikki-yoruba/dist/entries.json]
//   writes tools/blocks/candidates.json (for a person) and tools/blocks/mining_report.json (the scores)
//
// Sources of proposals:
//   wiktionary-template  the parts named in the entry's etymology template (the extract's etymologyMorphemes, first analysis)
//   wiktionary-prose     "From X + Y" in etymology text that has no template
//   phrase               a phrase split at its spaces, each word looked up in the kit by exact spelling
//   prefix+verb          a vowel prefix (ì à a ò è ẹ ẹ̀ ọ ọ̀ o) + a verb the kit or Wiktionary holds, spelled exactly
//   verb+noun            a one-syllable verb + a noun beginning with a vowel, one of the two vowels dropped where they meet
//   ní+noun              l- (or n- before i) + a noun: "at / in ..."
//   reduplication        Cí + the verb (jíjẹ), or the same piece twice
// A shape rule is a way of finding candidates and never an answer: ajá "dog" has the shape a- + já.
//
// Scoring: the database's 94 decomposed kit words and 182 "no parts" decisions (content/parts.json) are the key. A proposal
// is right when its parts are the database's parts, in order, by spelling. The key is people's decisions, not the truth:
// where Wiktionary and a "no parts" vote disagree, somebody has to look.
//
// Wiktionary text is CC BY-SA 4.0 (Wiktionary contributors, via kaikki.org); candidates.json carries that credit and
// must keep it wherever the glosses or analyses are copied.
import fs from 'node:fs';
import path from 'node:path';
import { letters, syllabify, align, nfc, bare } from './lib.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const KAIKKI = process.argv.find((a) => a.startsWith('--kaikki='))?.slice(9) ?? path.resolve(ROOT, '../kaikki-yoruba/dist/entries.json');
const kit = JSON.parse(fs.readFileSync(path.join(ROOT, 'dev/games/content/content.json'), 'utf8'));
const db = JSON.parse(fs.readFileSync(path.join(ROOT, 'dev/games/content/parts.json'), 'utf8'));
const entries = fs.existsSync(KAIKKI) ? Object.values(JSON.parse(fs.readFileSync(KAIKKI, 'utf8'))) : [];
const norm = (s) => nfc(s).toLowerCase().replace(/[\u2011]/g, '-').trim(), key = (s) => norm(s).replace(/-/g, '');
const VERBISH = new Set(['action', 'state', 'transfer', 'mental', 'command']);

// ---------------------------------------------------------------- lookups
const kitBySpelling = new Map(); for (const w of kit.words) { const k = norm(w.display); (kitBySpelling.get(k) ?? kitBySpelling.set(k, []).get(k)).push(w); }
const wikt = new Map(); for (const e of entries) for (const f of new Set([e.canonicalForm?.value].filter(Boolean).map(norm))) /* the tone-marked form only: the page title has no tones and would join irin to ìrìn */ (wikt.get(f) ?? wikt.set(f, []).get(f)).push(e);
const wiktVerb = (s) => (wikt.get(norm(s)) ?? []).find((e) => e.pos === 'verb');
const wiktNoun = (s) => (wikt.get(norm(s)) ?? []).find((e) => e.pos === 'noun');
const glossOf = (e) => e?.senses?.[0]?.glosses?.at(-1) ?? '';
const partInfo = (form, gloss, bound = false) => {
  const held = db.parts[Object.keys(db.parts).find((id) => norm(db.parts[id].display) === norm(form))], k = (kitBySpelling.get(norm(form)) ?? [])[0];
  return { form: nfc(form), gloss: gloss || held?.gloss || k?.gloss || '', bound: bound || /^-|-$/.test(form), kitId: k?.id ?? null, hasAudio: !!k?.audio, sameSpellingInKit: (kitBySpelling.get(norm(form)) ?? []).length };
};
const words = new Set('a an the to of or and be is in on at for with it its one thing that who'.split(' '));
const tokens = (s) => new Set((s ?? '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((t) => t.length > 2 && !words.has(t)).map((t) => t.replace(/(ing|ed|s)$/, '')));
const glossMatch = (a, b) => { const A = tokens(a), B = tokens(b); return [...A].some((t) => B.has(t)); };

// ---------------------------------------------------------------- generators: each returns [{ parts: [{form, gloss, bound}], source, note }]
const PREFIXES = ['ì', 'à', 'a', 'ò', 'è', 'ẹ', 'ẹ̀', 'ọ', 'ọ̀', 'o'].map(nfc);
function fromTemplate(w) {
  const out = [];
  for (const e of wikt.get(norm(w.display)) ?? []) {
    const m = (e.etymologyMorphemes ?? []).filter((x) => (x.analysis ?? 0) === 0); if (!m.length) continue;
    out.push({ parts: m.map((x) => ({ form: x.form, gloss: x.gloss ?? '', bound: !!x.bound })), source: 'wiktionary-template', note: `${e.pos}: ${glossOf(e)}`.slice(0, 120), senseAgrees: (e.senses ?? []).some((s) => (s.glosses ?? []).some((g) => glossMatch(g, w.gloss))), template: m[0].analysisTemplate });
  }
  return out;
}
function fromProse(w) {
  const out = [];
  for (const e of wikt.get(norm(w.display)) ?? []) {
    if ((e.etymologyMorphemes ?? []).length || !e.etymologyText) continue;
    const m = /^(?:Probably |Possibly |Likely )?(?:From|Compound of|Contraction of)\s+(.+?)(?:[.,;]|$)/i.exec(e.etymologyText); if (!m || !m[1].includes(' + ')) continue;
    const parts = m[1].split(' + ').map((seg) => { const g = /^\s*(\S+(?:\s\S+)?)\s*(?:\(\s*[“"](.+?)[”"].*?\))?/.exec(seg.replace(/^the\s+/i, '')); return g ? { form: g[1].replace(/[“”"()]/g, ''), gloss: g[2] ?? '', bound: /^-|-$/.test(g[1]) } : null; });
    if (parts.every(Boolean) && parts.length > 1 && parts.every((p) => !/^[A-Z][a-z]+-/.test(p.form) && !/Proto|English|Arabic|Hausa|Portuguese/.test(p.form))) out.push({ parts, source: 'wiktionary-prose', note: e.etymologyText.slice(0, 140), senseAgrees: (e.senses ?? []).some((s) => (s.glosses ?? []).some((g) => glossMatch(g, w.gloss))) });
  }
  return out;
}
function phrase(w) {
  const t = nfc(w.display).split(' '); if (t.length < 2) return [];
  const parts = t.map((x) => ({ form: x, gloss: (kitBySpelling.get(norm(x)) ?? [])[0]?.gloss ?? '', bound: false, unresolved: !kitBySpelling.has(norm(x)) }));
  return [{ parts, source: 'phrase', note: parts.some((p) => p.unresolved) ? 'a word of the phrase is not in the kit as spelled: ' + parts.filter((p) => p.unresolved).map((p) => p.form).join(', ') : 'every word is in the kit' }];
}
function prefixVerb(w) {
  const d = nfc(w.display); if (d.includes(' ')) return []; const L = letters(d); if (L.length < 3 || !L[0].v) return [];
  const pre = L[0].t.toLowerCase(), rest = L.slice(1).map((g) => g.t).join(''); if (!PREFIXES.includes(pre)) return [];
  const kv = (kitBySpelling.get(norm(rest)) ?? []).find((x) => VERBISH.has(x.category)), wv = wiktVerb(rest);
  return kv || wv ? [{ parts: [{ form: pre + '-', gloss: 'noun-making prefix', bound: true }, { form: rest, gloss: kv?.gloss ?? glossOf(wv), bound: false }], source: 'prefix+verb', note: kv ? 'the verb is a kit word' : 'the verb is a Wiktionary verb' }] : [];
}
const kitVerbs1 = kit.words.filter((x) => VERBISH.has(x.category) && !x.display.includes(' ') && syllabify(letters(x.display)) === 1);
const kitNounsV = kit.words.filter((x) => !VERBISH.has(x.category) && x.standalone !== false && !x.display.includes(' ') && letters(x.display)[0]?.v && syllabify(letters(x.display)) >= 2);
function verbNoun(w) {
  const d = nfc(w.display); if (d.includes(' ') || d.includes('-')) return []; const W = letters(d); if (W[0].v || syllabify(W) < 2) return []; const out = [];
  for (const v of kitVerbs1) { if (bare(v.display)[0] !== bare(d)[0]) continue; for (const n of kitNounsV) {
    if (v.id === w.id || n.id === w.id) continue; const P = [...letters(v.display), ...letters(n.display)]; if (Math.abs(P.length - W.length) !== 1) continue;
    const a = align(P, W), hows = a.steps.map((s) => s.how), dropped = a.steps.filter((s) => s.how === 'dropped'), nv = letters(v.display).length;
    // exactly one vowel gone, and it is the verb's last or the noun's first; nothing else but tone differs
    if (dropped.length === 1 && (dropped[0].p === nv - 1 || dropped[0].p === nv) && P[dropped[0].p].v && hows.every((h) => ['same', 'tone', 'dropped'].includes(h)) && hows.filter((h) => h === 'tone').length <= 1) out.push({ parts: [{ form: nfc(v.display), gloss: v.gloss, bound: false }, { form: nfc(n.display), gloss: n.gloss, bound: false }], source: 'verb+noun', note: `the ${P[dropped[0].p].t} is dropped` + (hows.includes('tone') ? '; a tone differs' : '') });
  } }
  return out;
}
function niNoun(w) {
  const d = nfc(w.display); if (d.includes(' ')) return []; const W = letters(d); if (W.length < 3 || !['l', 'n'].includes(W[0].base) || !W[1].v) return []; const out = [];
  for (const n of kit.words) { if (n.id === w.id || n.display.includes(' ')) continue; const N = letters(n.display); if (!N[0]?.v || N.length !== W.length - 1) continue;
    if (N.every((g, i) => g.base === W[i + 1].base && (i === 0 || g.tone === W[i + 1].tone)) && W[1].tone === 'H' && (W[0].base === 'l') === (N[0].base !== 'i')) out.push({ parts: [{ form: 'ní', gloss: 'at, in', bound: false }, { form: nfc(n.display), gloss: n.gloss, bound: false }], source: 'ní+noun', note: 'l- or n- with a high first vowel' }); }
  return out;
}
function redup(w) {
  const d = nfc(w.display); if (d.includes(' ')) return []; const W = letters(d), out = [];
  if (W.length % 2 === 0 && W.length >= 4) { const h = W.length / 2, a = W.slice(0, h).map((g) => g.t).join(''), b = W.slice(h).map((g) => g.t).join(''); if (norm(a) === norm(b)) out.push({ parts: [{ form: a, gloss: (kitBySpelling.get(norm(a)) ?? [])[0]?.gloss ?? glossOf((wikt.get(norm(a)) ?? [])[0]), bound: false }, { form: a, gloss: '', bound: false }], source: 'reduplication', note: 'the same piece twice' }); }
  if (W.length >= 4 && !W[0].v && W[1].base === 'i' && W[1].tone === 'H' && W[2].base === W[0].base) { const stem = W.slice(2).map((g) => g.t).join(''); if (kitBySpelling.has(norm(stem)) || wiktVerb(stem)) out.push({ parts: [{ form: stem, gloss: (kitBySpelling.get(norm(stem)) ?? [])[0]?.gloss ?? glossOf(wiktVerb(stem)), bound: false }, { form: stem, gloss: '', bound: false }], source: 'reduplication', note: 'Cí- + the verb: "the doing of it"' }); }
  return out;
}
const GENERATORS = { 'wiktionary-template': fromTemplate, 'wiktionary-prose': fromProse, phrase, 'prefix+verb': prefixVerb, 'verb+noun': verbNoun, 'ní+noun': niNoun, reduplication: redup };

// ---------------------------------------------------------------- score against what the database has decided
const dbWord = Object.fromEntries(db.words.map((x) => [x.id, x]));
const same = (cand, known) => cand.parts.length === known.length && cand.parts.every((p, i) => key(p.form) === key(known[i].display));
const overlap = (cand, known) => cand.parts.some((p) => known.some((k) => key(p.form) === key(k.display)));
const score = {}, examples = {};
for (const name of Object.keys(GENERATORS)) score[name] = { proposedOnDecomposed: 0, right: 0, sharesAPart: 0, different: 0, proposedOnNoParts: 0, proposedOnUndecided: 0 }, examples[name] = { right: [], different: [], onNoParts: [] };
const strict = { 'wiktionary-template': { proposed: 0, right: 0, onNoParts: 0 } }; // only where the Wiktionary sense agrees with the kit gloss
const proposalsFor = (w) => Object.entries(GENERATORS).flatMap(([name, g]) => g(w).map((c) => ({ ...c, source: name })));
const undecided = [], contradictions = [], differences = [];
for (const w of kit.words) {
  const d = dbWord[w.id], known = d?.components ?? [], state = known.length ? 'decomposed' : /no parts/.test(d?.source ?? '') ? 'noParts' : 'undecided';
  const cands = proposalsFor(w); const byGen = {}; for (const c of cands) (byGen[c.source] ??= []).push(c);
  for (const [name, list] of Object.entries(byGen)) {
    const s = score[name], ex = examples[name];
    if (state === 'decomposed') { s.proposedOnDecomposed++; const r = list.some((c) => same(c, known)); if (r) { s.right++; if (ex.right.length < 8) ex.right.push(nfc(w.display)); } else { if (list.some((c) => overlap(c, known))) s.sharesAPart++; else s.different++; if (ex.different.length < 12) ex.different.push(`${nfc(w.display)}: proposed ${list[0].parts.map((p) => nfc(p.form)).join(' + ')}; database ${known.map((k) => nfc(k.display)).join(' + ')}`); } }
    else if (state === 'noParts') { s.proposedOnNoParts++; if (ex.onNoParts.length < 14) ex.onNoParts.push(`${nfc(w.display)} (${w.gloss.slice(0, 30)}): ${list[0].parts.map((p) => nfc(p.form)).join(' + ')}`); }
    else s.proposedOnUndecided++;
    if (name === 'wiktionary-template' && list.some((c) => c.senseAgrees)) { const t = strict[name]; if (state === 'decomposed') { t.proposed++; if (list.filter((c) => c.senseAgrees).some((c) => same(c, known))) t.right++; } else if (state === 'noParts') t.onNoParts++; }
  }
  const tidy = (c) => {
    const P = c.parts.flatMap((p) => letters(p.form)), W = letters(w.display), a = P.length && W.length ? align(P, W) : null;
    return { source: c.source, parts: c.parts.map((p) => ({ ...partInfo(p.form, p.gloss, p.bound), ...(p.unresolved ? { unresolved: true } : {}) })), note: c.note, ...(c.senseAgrees !== undefined ? { wiktionarySenseAgreesWithKitGloss: c.senseAgrees } : {}), lettersExplained: a ? a.steps.every((s) => ['same', 'tone', 'dropped', 'vowel', 'n>l'].includes(s.how)) && a.steps.filter((s) => s.how === 'dropped' || s.how === 'vowel').length <= c.parts.length : null };
  };
  const dedupe = (list) => { const seen = new Map(); for (const c of list) { const k = c.parts.map((p) => key(p.form)).join('+'); if (seen.has(k)) seen.get(k).alsoFrom = [...new Set([...(seen.get(k).alsoFrom ?? []), c.source])]; else seen.set(k, tidy(c)); } return [...seen.values()]; };
  const head = { id: w.id, display: nfc(w.display), gloss: w.gloss, hasPicture: !!w.image };
  if (state === 'undecided' && cands.length) undecided.push({ ...head, candidates: dedupe(cands), decision: null });
  if (state === 'noParts' && cands.length) contradictions.push({ ...head, databaseSays: 'no parts', candidates: dedupe(cands), decision: null });
  if (state === 'decomposed') { const w0 = (byGen['wiktionary-template'] ?? []); if (w0.length && !w0.some((c) => same(c, known))) differences.push({ ...head, databaseSays: known.map((k) => nfc(k.display)).join(' + '), candidates: dedupe(w0), decision: null }); }
}
const decomposed = db.words.filter((x) => x.components.length).length, noParts = db.words.filter((x) => /no parts/.test(x.source)).length, undec = db.words.length - decomposed - noParts;
for (const s of Object.values(score)) {
  const decided = s.proposedOnDecomposed + s.proposedOnNoParts;
  s.precision = decided ? +(s.right / decided).toFixed(2) : null;         // of its proposals on decided words, how many are the database's answer
  s.precisionAmongDecomposed = s.proposedOnDecomposed ? +(s.right / s.proposedOnDecomposed).toFixed(2) : null;
  s.recall = +(s.right / decomposed).toFixed(2);                            // of the database's decomposed kit words, how many it finds exactly
}
const any = { undecidedWithACandidate: undecided.length, undecidedWithAWiktionaryCandidate: undecided.filter((u) => u.candidates.some((c) => /wiktionary/.test(c.source) || (c.alsoFrom ?? []).some((a) => /wiktionary/.test(a)))).length, undecidedWithOnlyShapeCandidates: undecided.filter((u) => u.candidates.every((c) => !/wiktionary/.test(c.source) && !(c.alsoFrom ?? []).some((a) => /wiktionary/.test(a)))).length, everyFreePartRecorded: undecided.filter((u) => u.candidates.some((c) => c.parts.every((p) => p.bound || p.hasAudio))).length };
const report = { builtAt: new Date().toISOString(), kaikki: entries.length ? `${entries.length} entries` : 'not found: Wiktionary generators skipped', key: { kitWords: kit.words.length, decomposed, noParts, undecided: undec }, score, wiktionaryTemplateWhereSenseAgrees: { ...strict['wiktionary-template'], precision: +(strict['wiktionary-template'].right / Math.max(1, strict['wiktionary-template'].proposed + strict['wiktionary-template'].onNoParts)).toFixed(2) }, undecided: any, examples };
fs.writeFileSync(path.join(ROOT, 'tools/blocks/mining_report.json'), JSON.stringify(report, null, 1));
fs.writeFileSync(path.join(ROOT, 'tools/blocks/candidates.json'), JSON.stringify({
  builtAt: report.builtAt,
  note: 'Candidates for a person to confirm. Nothing here is an answer. Set "decision" to the index of the right candidate, "none" (the word has no parts), or "other" with the parts written out. Shape-rule candidates are often wrong (see mining_report.json).',
  credit: 'Candidates from "wiktionary-template" and "wiktionary-prose", and the glosses of their parts, come from Wiktionary (en.wiktionary.org) by way of kaikki.org: Creative Commons Attribution-ShareAlike 4.0. Keep this credit with them.',
  undecided, noPartsVoteButACandidateExists: contradictions, databaseDiffersFromWiktionary: differences,
}, null, 1));
console.log(JSON.stringify({ key: report.key, score, strict: report.wiktionaryTemplateWhereSenseAgrees, undecided: any, queues: { undecided: undecided.length, contradictions: contradictions.length, differences: differences.length } }, null, 1));
for (const [n, e] of Object.entries(examples)) console.log(`\n${n}\n  right: ${e.right.join(', ')}\n  different: ${e.different.join(' | ')}\n  on "no parts": ${e.onNoParts.join(' | ')}`);

// Which word of the dictionary is each word of each recorded example sentence? What the coverage score (dev/games/engine/coverage.js) reads.
//
//   node tools/kit/link_sentences.mjs            reads the dictionary (read-only, db.mjs) for words the kit does not have
//   node tools/kit/link_sentences.mjs --offline  keeps the dictionary links the file already has
//
// Writes dev/games/content/sentence-links.json. examples.json is never changed. Three kinds of answer, never mixed:
//   kit      examples.json already says which kit word it is (exact spelling, one candidate). Taken over, except where the
//            sentence's own gloss speaks against it (sentence_senses.mjs, DOUBTS): then the link is dropped and the reason kept.
//   machine  exact spelling, exactly one entry in the whole dictionary, not a kit word, and the sentence's English agrees. UNCONFIRMED: nobody has checked it.
//   propose  everything less sure: several candidates, a tone that moves by rule, a fused form, another spelling. Never used by
//            the score. For a volunteer who reads Yorùbá, in plan/sentences-inventory.md. The speaker is asked nothing.
import fs from 'node:fs';
import { openDictionary, scrub } from './db.mjs';
import { plain } from './roles.mjs';
import { SMALL, NAMES, DOUBTS, HOLD, frameOf, inFrame } from './sentence_senses.mjs';
import { openingFault } from './opening.mjs';

const ROOT = new URL('../../', import.meta.url), at = (f) => new URL(`dev/games/content/${f}`, ROOT), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const { examples } = read('examples.json'), timed = read('timings.json').sentences, kit = read('content.json').words, byId = new Map(kit.map((w) => [w.id, w])), OUT = at('sentence-links.json');
const nfc = (s) => (s ?? '').normalize('NFC'), low = (s) => nfc(s).toLowerCase(), group = (rows, key) => { const m = new Map(); for (const r of rows) (m.get(key(r)) ?? m.set(key(r), []).get(key(r))).push(r); return m; };
/** Letters without tone marks, underdots kept; and with every mark gone. */
const noTone = (s) => nfc(low(s).normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '')), bare = (s) => low(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
const tones = (s) => [...low(s).normalize('NFD').matchAll(/[aeioumn][\u0300-\u036f]*/g)].filter((m) => !/^[mn]/.test(m[0]) || /[\u0300\u0301]/.test(m[0])).map((m) => (m[0].includes('\u0301') ? 'H' : m[0].includes('\u0300') ? 'L' : 'M')).join('');

const was = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null; let dict;
if (process.argv.includes('--offline')) { if (!was) { console.error('no sentence-links.json yet: run once with the dictionary'); process.exit(2); } dict = Object.entries(was.dictionary).map(([id, w]) => ({ id, ...w })); }
else try { const db = await openDictionary(); dict = (await db.q('select word_id id, display_text display, definition, english_gloss from golden_record order by word_id')).map((w) => ({ id: w.id, display: nfc(w.display), gloss: plain(w.definition) ?? plain(w.english_gloss) ?? '' })); await db.end(); } catch (e) { console.error(`${scrub(e)}\nsentence-links.json is left as it was (--offline rebuilds it without the dictionary)`); process.exit(2); }
for (const w of kit) if (!dict.some((d) => d.id === w.id)) dict.push({ id: w.id, display: w.display, gloss: w.gloss });
const whole = dict.filter((d) => !/^-|-$/.test(d.display)), exact = group(whole, (d) => low(d.display)), sameLetters = group(whole, (d) => noTone(d.display)), sameBare = group(whole, (d) => bare(d.display));

/** Does the sentence's English speak for this meaning? Whole words of the entry's gloss, compared by stem, with the irregular forms that
 * occur here. A check on spelling matches, not a translation: false means "nothing in the English supports it". */
const SAME = [['buy', 'bought'], ['say', 'said', 'told', 'tell'], ['eat', 'ate', 'eaten'], ['see', 'saw', 'seen'], ['go', 'going', 'went'], ['give', 'gave'], ['take', 'took', 'accept', 'receive', 'get', 'caught', 'hold'], ['use', 'used'], ['mother', 'mum', 'mummy', 'maternal'], ['father', 'dad', 'paternal'],
  ['child', 'children', 'kitten', 'baby'], ['foot', 'feet', 'leg'], ['tooth', 'teeth'], ['write', 'wrote'], ['have', 'has', 'had'], ['wear', 'fit'], ['wash', 'washing', 'brush'], ['put', 'placed'], ['cloth', 'clothes', 'dress'], ['guest', 'visitor'], ['car', 'automobile', 'vehicle'], ['stand', 'standing', 'stood', 'stop'], ['well', 'good', 'properly', 'soft', 'fine'], ['wipe', 'clean'], ['hair', 'comb'], ['now', 'present', 'just'], ['i', 'me', 'my', 'mine'], ['speak', 'talk'], ['make', 'made', 'did', 'do', 'done', 'does']];
const STOP = new Set('to a an the of or in on at for with is be it something someone somebody one as by from and that'.split(' '));
const stems = (s) => (s ?? '').toLowerCase().replace(/\[\[|\]\]/g, '').split(/[^a-z]+/).filter((w) => w && !STOP.has(w)).flatMap((w) => [w, ...(SAME.find((g) => g.includes(w)) ?? [])]);
const alike = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && a.slice(0, 4) === b.slice(0, 4) && Math.abs(a.length - b.length) <= 4) || a === `${b}s` || b === `${a}s`;
const fits = (gloss, english) => { const E = stems(english); return stems(gloss).some((g) => E.some((e) => alike(g, e))); };

/** The less sure readings of a word nobody could link: [{ id, how }]. */
function propose(words, i, english, small) {
  const t = low(words[i]), out = [], add = (list, how, must = small) => { for (const d of list ?? []) { const ok = fits(d.gloss, english); if (!out.some((o) => o.id === d.id) && (ok || !must)) out.push({ id: d.id, how, gloss: ok }); } };
  if ((exact.get(t) ?? []).length > 1) add(exact.get(t), 'same spelling, more than one entry', false); else add(exact.get(t), 'same spelling, one entry, but the English says something else', false);
  const T = tones(t);
  if (T === 'M' && words[i + 1]) add((sameLetters.get(noTone(t)) ?? []).filter((d) => tones(d.display) === 'L'), 'low verb written mid before its object');
  if (T === 'L' && i > 0) add((sameLetters.get(noTone(t)) ?? []).filter((d) => tones(d.display) === 'M' && d.id === 'mo_i'), 'mo written low before ń', false);
  if (T === 'H' && i > 0) add((sameLetters.get(noTone(t)) ?? []).filter((d) => d.id === 'mi_my'), 'the object pronoun, high after a low or mid verb', false);
  const fused = t.normalize('NFD').match(/^([lns])([aeiou])(\u0323?)\u0301(.*)$/su);
  if (fused) { const rest = fused[2] + fused[3] + fused[4], heads = ['', '\u0300'].flatMap((m) => exact.get(nfc(fused[2] + fused[3] + m + fused[4])) ?? []); if (rest.length > 2) add(heads, `${fused[1] === 's' ? 'sí' : 'ní'} and this word, fused`); }
  if (/-/.test(t)) for (const part of t.split('-')) add((exact.get(part) ?? []).length === 1 ? exact.get(part) : [], 'part of it, by spelling');
  if (!out.length && bare(t).length > 2) add(sameBare.get(bare(t)), 'same letters, other marks: a spelling question', true);
  return out;
}

const used = new Map(), counts = { kit: 0, machine: 0, proposed: 0, nothing: 0, doubted: 0, small: 0, smallWithPattern: 0, names: 0 }, unknown = new Set(DOUBTS.map((d) => d.kit).filter((id) => !byId.has(id))), sentences = {};
if (unknown.size) console.log(`note: sentence_senses.mjs names words the kit does not have: ${[...unknown]}`);
const texts = new Set(examples.map((e) => e.display)); for (const s of [...HOLD.map((h) => h.text), ...DOUBTS.flatMap((d) => [...(d.in ?? []), ...(d.not ?? [])])]) if (!texts.has(nfc(s))) console.log(`note: sentence_senses.mjs quotes a sentence examples.json no longer has (respelled? then its line can go): ${s}`);
for (const e of examples) {
  const words = e.tokens.map((t) => t.text), tokens = e.tokens.map((t, i) => {
    const doubt = t.kitId && DOUBTS.find((d) => d.kit === t.kitId && (!d.in || d.in.includes(e.display)) && !(d.not ?? []).includes(e.display) && !d.unless?.test(e.gloss)) || (t.unlinked && { kit: t.unlinked.id, as: 'small', why: t.unlinked.why }), id = doubt ? null : t.kitId, role = id && byId.get(id)?.role, frame = frameOf(words, i, e.gloss);
    const kind = NAMES.has(low(t.text)) ? 'name' : doubt?.as === 'small' || (role && !['word', 'chunk', 'name'].includes(role)) || (!id && SMALL.has(low(t.text))) || inFrame(words, i, e.gloss) ? 'small' : 'content';
    const o = { kind }; if (frame && kind === 'small') o.frame = frame;
    if (id) { o.id = id; o.by = 'kit'; } else {
      const one = exact.get(low(t.text)) ?? [];
      if (one.length === 1 && !doubt && !byId.has(one[0].id) && (kind === 'small' || fits(one[0].gloss, e.gloss))) { o.id = one[0].id; o.by = 'machine'; } else { const p = propose(words, i, e.gloss, kind === 'small').filter((x) => x.id !== doubt?.kit); if (p.length) o.propose = p; }
    }
    if (doubt) o.doubt = { id: doubt.kit, why: doubt.why };
    for (const x of [o.id, o.doubt?.id, ...(o.propose ?? []).map((p) => p.id)].filter(Boolean)) if (!byId.has(x)) used.set(x, whole.find((d) => d.id === x));
    counts[kind === 'name' ? 'names' : kind === 'small' ? 'small' : o.by ?? (o.propose ? 'proposed' : 'nothing')]++; if (doubt) counts.doubted++; if (o.frame) counts.smallWithPattern++;
    return o;
  });
  // kit entries of several words that stand in the sentence as they are spelled, longest first and never overlapping
  const phrases = [], taken = new Set(), lows = words.map(low);
  for (const p of e.kitPhrases.filter((id) => !DOUBTS.some((d) => d.unless && !d.unless.test(e.gloss) && byId.get(id)?.components?.includes(d.kit))).map((id) => ({ id, w: low(byId.get(id)?.display ?? '').split(/\s+/) })).sort((a, b) => b.w.length - a.w.length)) for (let i = 0; i + p.w.length <= lows.length; i++) { const span = p.w.map((_, k) => i + k); if (span.every((k) => lows[k] === p.w[k] && !taken.has(k))) { span.forEach((k) => taken.add(k)); phrases.push({ id: p.id, from: i, to: i + p.w.length - 1 }); break; } }
  const hold = HOLD.filter((h) => h.text === e.display).map(({ kind, why }) => ({ kind, why })); if (e.captureFault) hold.push({ kind: 'sound', why: 'the recording check raised a fault' }); const opening = openingFault(timed[e.id]); if (opening) hold.push({ kind: 'sound', why: opening });
  sentences[e.id] = { tokens, ...(phrases.length ? { phrases } : {}), ...(hold.length ? { hold } : {}) };
}
counts.held = Object.values(sentences).filter((s) => s.hold).length; const cut = examples.filter((e) => openingFault(timed[e.id])); if (cut.length) console.log(`held from play, ${cut.length}:\n  ${cut.map((e) => `${e.id} ${e.display}: ${openingFault(timed[e.id])}`).join('\n  ')}`);
if (process.argv.includes('--check')) for (const e of examples) sentences[e.id].tokens.forEach((o, i) => { if (o.kind === 'content' && o.by === 'kit' && o.id !== e.wordId && !fits(byId.get(o.id).gloss, e.gloss)) console.log(`${e.tokens[i].text} -> ${o.id}: ${byId.get(o.id).gloss} | ${e.display} = ${e.gloss}`); });
const out = { note: 'Made by tools/kit/link_sentences.mjs from examples.json, the kit, the dictionary and tools/kit/sentence_senses.mjs. by: "kit" is the kit\'s own exact match; "machine" is UNCONFIRMED (exact spelling, one entry in the dictionary, checked by nobody). propose: guesses for a volunteer, never used by a game. kind: content, small (grammar) or name. frame: the pattern that explains a small word here. hold: not shown to children until answered.',
  counts, dictionary: Object.fromEntries([...used].map(([id, d]) => [id, { display: d.display, gloss: d.gloss }])), sentences };
fs.writeFileSync(OUT, JSON.stringify(out, null, 0).replace(/("sentences":\{|\},)("[0-9a-f]{8}-)/g, '$1\n$2') + '\n');
console.log('sentence-links.json', JSON.stringify(counts));

// What the recorded example sentences contain, and which of them a learner could follow: writes plan/sentences-inventory.md.
//   node tools/kit/sentences_report.mjs        after link_sentences.mjs and timings.mjs; no database, no page
// Proposals only. Wiktionary readings come from the kaikki extract beside this repository, when it is there.
import fs from 'node:fs';
import { PACKS, FIRST } from '../../dev/games/curriculum/packs.js';
import { coverageOf } from '../../dev/games/engine/coverage.js';
import { may, roleOf } from '../../dev/games/engine/roles.js';
import { SPEC_PATTERN, DOUBTS, HOLD } from './sentence_senses.mjs';
const ROOT = new URL('../../', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, ROOT), 'utf8')), K = 'dev/games/content/';
const { examples } = read(K + 'examples.json'), kit = read(K + 'content.json').words, byId = new Map(kit.map((w) => [w.id, w])), L = read(K + 'sentence-links.json'), T = read(K + 'timings.json'), nodes = new Map(read('dev/games/curriculum/nodes.json').nodes.map((n) => [n.id, n]));
const low = (s) => s.normalize('NFC').toLowerCase(), nameOf = (id) => byId.get(id) ?? { id, ...L.dictionary[id] }, tick = (s) => '`' + s + '`', cell = (s) => String(s).replace(/\|/g, '\\|'), NOW = Date.now(), pct = (a, b) => `${Math.round(100 * a / b)}%`;
const kaikki = new URL('../kaikki-yoruba/dist/entries.json', ROOT), wik = new Map(); if (fs.existsSync(kaikki)) for (const e of Object.values(JSON.parse(fs.readFileSync(kaikki, 'utf8')))) { if (e.pos === 'character') continue; const k = low(e.canonicalForm?.value ?? e.headword); (wik.get(k) ?? wik.set(k, []).get(k)).push(e.senses?.[0]?.glosses?.at(-1) ?? ''); }

// ---- 1. words that are not kit words
const rows = new Map(), grammar = new Map();
for (const e of examples) { const l = L.sentences[e.id]; e.tokens.forEach((t, i) => {
  const o = l.tokens[i], k = low(t.text.replace(/[.,;!?]+$/, ''));
  if (!t.kitId) { const r = rows.get(k) ?? rows.set(k, { k, in: new Set(), kind: o.kind, machine: new Map(), propose: new Map(), frames: new Set() }).get(k); r.in.add(e.id); if (o.by === 'machine') r.machine.set(o.id, (r.machine.get(o.id) ?? 0) + 1); for (const p of o.propose ?? []) { const q = r.propose.get(p.id) ?? { how: p.how, n: 0, gloss: 0 }; q.n++; if (p.gloss) q.gloss++; r.propose.set(p.id, q); } }
  if (o.kind === 'small') { const g = grammar.get(k) ?? grammar.set(k, { k, in: new Set(), frames: new Map(), kit: new Set() }).get(k); g.in.add(e.id); if (o.id) g.kit.add(o.id); g.frames.set(o.frame ?? '', (g.frames.get(o.frame ?? '') ?? 0) + 1); }
}); }
const words = [...rows.values()].sort((a, b) => b.in.size - a.in.size || a.k.localeCompare(b.k)), small = [...grammar.values()].sort((a, b) => b.in.size - a.in.size);
const linkCell = (r) => { const m = [...r.machine].map(([id, n]) => `**machine link, unconfirmed:** ${tick(nameOf(id).display)} ${nameOf(id).gloss} (${tick(id)})${n < r.in.size ? `, in ${n}` : ''}`), p = [...r.propose].sort((a, b) => b[1].gloss - a[1].gloss || b[1].n - a[1].n).map(([id, q]) => `proposal: ${tick(nameOf(id).display)} ${nameOf(id).gloss} (${tick(id)}): ${q.how}${q.gloss ? `; the English agrees in ${q.gloss} of ${q.n}` : '; the English does not show it'}`); return cell([...m, ...p].join('<br>')) || '-'; };
const wikCell = (k) => { const l = wik.get(k); return !l ? '-' : l.length === 1 ? cell(l[0].slice(0, 70)) : `${l.length} entries`; };

// ---- 2. simulated learners, in the order the curriculum's packs would teach
const order = [], teachable = (id) => { const w = byId.get(id); return !!(w && w.image && w.audio && ['word', 'chunk'].includes(roleOf(w)) && may(w, 'newItem').ok); };
for (const p of [...FIRST.map((id) => PACKS.find((x) => x.id === id)), ...PACKS].filter((x) => x && ['now', 'opens'].includes(x.kind) && x.state !== 'hidden')) for (const id of p.live) if (byId.has(id) && !order.includes(id)) order.push(id);
const known = { n: 4, clean: 4, days: [1, 2, 3], s: 6, t: NOW }, learner = (n, frames = []) => Object.fromEntries([...order.slice(0, n), ...frames].map((id) => [id, known]));
const FOLLOW = ['context', 'comprehension', 'review'], BANDS = ['later', 'exposure', 'context', 'comprehension', 'review'];
const links = (confirm) => examples.map((e) => { const l = L.sentences[e.id]; if (!confirm) return [e, l]; return [e, { ...l, tokens: l.tokens.map((t) => { const p = !t.id && (t.propose ?? []).filter((x) => x.gloss && byId.has(x.id)); return p?.length === 1 ? { ...t, id: p[0].id } : t; }) }]; });
const AS_IS = links(false), CONFIRMED = links(true), usable = (l) => l.filter(([, x]) => !x.hold);
const tally = (list, memory, key = 'band') => { const n = Object.fromEntries(BANDS.map((b) => [b, 0])); let ask = 0, two = 0; for (const [, l] of list) { const c = coverageOf(l, memory, { now: NOW, teach: teachable }); n[c[key]]++; if (c.ask) ask++; if (c.band === 'context' && c.content.known >= 2) two++; } return { ...n, ask, two }; };
const follow = (list, memory) => { const t = tally(list, memory); return t.context + t.comprehension + t.review; };
const line = (name, t) => `| ${name} | ${BANDS.map((b) => t[b]).join(' | ')} | ${t.ask} |`, head = `| Learner | ${BANDS.join(' | ')} | can be asked |\n|---|${'---:|'.repeat(BANDS.length + 1)}`;
const SIZES = [30, 60, 100, order.length], N_FRAME = 'frame:subject_n_verb', ALL_FRAMES = [...nodes.values()].filter((n) => n.type === 'frame').map((n) => n.id);
const gain = (n) => { const m = learner(n), was = follow(AS_IS, m), t0 = tally(AS_IS, m); return kit.filter((w) => !m[w.id] && ['word', 'chunk'].includes(roleOf(w))).map((w) => { const t = tally(AS_IS, { ...m, [w.id]: known }); return { w, gain: t.context + t.comprehension + t.review - was, ask: t.ask - t0.ask }; }).filter((x) => x.gain > 0 || x.ask > 0).sort((a, b) => b.gain - a.gain || b.ask - a.ask); };
const gains = Object.fromEntries([30, 60, 100].map((n) => [n, gain(n)])), all = new Map(); for (const n of [30, 60, 100]) for (const g of gains[n]) { const a = all.get(g.w.id) ?? all.set(g.w.id, { w: g.w, sum: 0 }).get(g.w.id); a.sum += g.gain; a[n] = g; }
const best = [...all.values()].sort((a, b) => b.sum - a.sum).slice(0, 25), place = (id) => { const i = order.indexOf(id); return i < 0 ? 'in no pack open today' : `${i + 1}`; };
// words chosen one after another for what they open, from the same first 30
const greedy = () => { const m = learner(30), out = []; for (let i = 0; i < 30; i++) { let top = null; const was = follow(AS_IS, m), ask0 = tally(AS_IS, m).ask; for (const w of kit) if (!m[w.id] && ['word', 'chunk'].includes(roleOf(w))) { const t = tally(AS_IS, { ...m, [w.id]: known }), s = t.context + t.comprehension + t.review - was + (t.ask - ask0) * 1.01; if (!top || s > top.s) top = { w, s }; } m[top.w.id] = known; out.push(top.w); } return { out, t: tally(AS_IS, m) }; };
const G = greedy(), headwordElsewhere = examples.filter((e) => L.sentences[e.id].tokens.some((t) => t.doubt?.id === e.wordId)), other = examples.filter((e) => e.wordInText === 'other tones');
const single = AS_IS.filter(([, l]) => new Set(l.tokens.filter((t) => t.kind === 'content')).size === 1).length;

const counts = L.counts, tokens = examples.reduce((n, e) => n + e.tokens.length, 0);
const md = `# What the recorded example sentences contain

Made by ${tick('tools/kit/sentences_report.mjs')} from today's kit (${kit.length} words) and its ${examples.length} sentences; run it again after a kit rebuild.

**Every link below is a proposal.** They were made by comparing spellings, by rule, and by looking at each sentence's own English. A volunteer who reads Yorùbá can confirm or strike them out. The speaker is asked for nothing: the sentences are recorded, and a word without a link needs no recording of its own. A link matters only because the games cannot tell that a child knows a word they cannot identify.

## 1. In numbers

| | |
|---|---:|
| Sentences | ${examples.length} |
| Words in them | ${tokens} |
| Small grammar words | ${counts.small} (${pct(counts.small, tokens)}), of which ${counts.smallWithPattern} belong to a pattern in ${tick('nodes.json')} |
| Other words linked to a kit word | ${counts.kit} |
| Machine links, unconfirmed: one entry in the dictionary, same spelling, the English agrees; not a kit word | ${counts.machine} |
| Other words with a proposal only | ${counts.proposed} |
| Other words with nothing to propose | ${counts.nothing} |
| Names of people and places | ${counts.names} |
| Kit links dropped, because the English says another word of the same spelling (section 6) | ${counts.doubted} |
| Words that may be played alone (${tick('timings.json')}, cut-off ${T.cutOff}) | ${T.counts.alone} of ${T.counts.words} (${pct(T.counts.alone, T.counts.words)}) |
| Sentences held back (section 7) | ${counts.held} |

## 2. How many sentences a learner can follow

Usefulness is a matter of how much the learner already knows (${tick('dev/games/engine/coverage.js')}):

| Band | What is known | What the sentence is for |
|---|---|---|
| later | nothing | not yet |
| exposure | something, too little to follow | hear the word in real speech; recorded as shown |
| context | all but one word, and that one is a kit word with a picture | the place to meet that word for the first time |
| comprehension | at least three words in four, and at least two | hear it, then be asked |
| review | everything, and at least two words | hear it again; a model to say |

"Can be asked" is the test the listening turn uses: at least two known words and at least three in four. A sentence in *context* can pass it too, when three of its four words are known. Work on reading puts easy understanding at 95 to 98 words in a hundred; a sentence of four words cannot express that, so the nearest thing is all words, or all but one of four or more. It is a starting value. Nobody has tried it on a child.

The learners are invented. Their words are the first 30, 60 and 100 of the curriculum's packs, in the packs' order after the three a new child is offered (${FIRST.join(', ')}). The packs open today hold ${order.length} kit words; the last row is a child who has finished them all.

**Content words only.** Small grammar words are left out of the count.

${head}
${SIZES.map((n) => line(`${n} words`, tally(AS_IS, learner(n)))).join('\n')}

**Every word.** A small word counts as known only when the learner model holds evidence for its pattern. First with no pattern known, which is nearly every child today; then with the one pattern the live games use (${tick(N_FRAME)}); then with all ${ALL_FRAMES.length} pattern nodes known, to show what teaching them would buy.

${head}
${SIZES.flatMap((n) => [line(`${Math.min(n, order.length)} words, no pattern`, tally(AS_IS, learner(n), 'strict')), line(`${Math.min(n, order.length)} words, one pattern`, tally(AS_IS, learner(n, [N_FRAME]), 'strict')), line(`${Math.min(n, order.length)} words, all pattern nodes`, tally(AS_IS, learner(n, ALL_FRAMES), 'strict'))]).join('\n')}

The gap between the two tables is the grammar nobody teaches yet. (The "can be asked" column is the same in both: the turn goes by content words, because it asks only for the headword.)

Of the sentences in *context*, those with at least two known words: ${SIZES.map((n) => `${tally(AS_IS, learner(n)).two} at ${Math.min(n, order.length)} words`).join(', ')}. The rest have one known word and one new one, which is thin support.

**If a volunteer confirmed the proposals** the English already supports (one kit candidate each: ${tick('ra')} for ${tick('rà')} is the biggest), content words only:

${head}
${SIZES.map((n) => line(`${n} words`, tally(CONFIRMED, learner(n)))).join('\n')}

All these tables count all ${examples.length} sentences. The page leaves out the ${counts.held} held ones; with 100 words it has ${follow(usable(AS_IS), learner(100))} to follow and ${tally(usable(AS_IS), learner(100)).ask} to ask about. ${single} sentences have only one content word, so they can never be more than exposure by the first count.

## 3. Which kit words open the most sentences

Sentences that move into *context*, *comprehension* or *review* when this one word is added, for the learners with 30, 60 and 100 words. Place: where the word comes in the packs' order.

| Word | Meaning | At 30 | At 60 | At 100 | Place |
|---|---|---:|---:|---:|---|
${best.map((b) => `| ${tick(b.w.display)} | ${cell(b.w.gloss ?? '')} | ${[30, 60, 100].map((n) => (order.indexOf(b.w.id) >= 0 && order.indexOf(b.w.id) < n ? 'known' : `+${b[n]?.gain ?? 0}`)).join(' | ')} | ${place(b.w.id)} |`).join('\n')}

Chosen one after another for this alone, from the same first 30 words, the next thirty would be: ${G.out.map((w) => tick(w.display)).join(', ')}. That learner, with 60 words, could follow ${G.t.context + G.t.comprehension + G.t.review} sentences and be asked about ${G.t.ask}; the packs' own order gives ${follow(AS_IS, learner(60))} and ${tally(AS_IS, learner(60)).ask}. This is evidence for the curriculum, not an order to teach in: it knows nothing of meaning, sound or fun.

## 4. The small words, and the pattern each belongs to

Which patterns to teach first. A pattern node is one in ${tick('dev/games/curriculum/nodes.json')}; G numbers are the patterns of ${tick('plan/spec/sentences-and-recordings.md')}, section 2, for words no node covers.

| Small word | Sentences | Explained by a pattern node | Not explained by any |
|---|---:|---|---|
${small.slice(0, 40).map((g) => { const f = [...g.frames].filter(([k]) => k).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${tick(k)} ${n}`).join(', '), none = g.frames.get('') ?? 0; return `| ${tick(g.k)} | ${g.in.size} | ${f || 'none'} | ${none ? `${none}${SPEC_PATTERN[g.k] ? ` (spec: ${SPEC_PATTERN[g.k]})` : ''}` : ''} |`; }).join('\n')}

By pattern node, the sentences where it explains at least one word:

| Pattern | Means | Sentences | Marked ready in nodes.json |
|---|---|---:|---|
${ALL_FRAMES.map((id) => [id, examples.filter((e) => L.sentences[e.id].tokens.some((t) => t.frame === id)).length]).sort((a, b) => b[1] - a[1]).map(([id, n]) => `| ${tick(id)} | ${nodes.get(id).en} | ${n} | ${nodes.get(id).built.ready ? 'yes' : 'no'} |`).join('\n')}

## 5. Every word that is not a kit word

${words.length} different spellings, by the number of sentences they are in. "Small" is grammar. Wiktionary's reading is printed only where it has a single entry with that spelling, as a help to whoever checks; it is not a link.

| Word | Sentences | Kind | Link | Wiktionary |
|---|---:|---|---|---|
${words.map((r) => `| ${tick(r.k)} | ${r.in.size} | ${r.kind} | ${linkCell(r)} | ${wikCell(r.k)} |`).join('\n')}

## 6. Same spelling, another word

The kit's own exact matches that the English speaks against. The coverage score does not use them. ${tick('examples.json')} is unchanged.

| Kit word | Dropped in | Why |
|---|---:|---|
${DOUBTS.map((d) => { const n = examples.filter((e) => L.sentences[e.id].tokens.some((t) => t.doubt?.id === d.kit)).length, w = byId.get(d.kit); return `| ${tick(w.display)} ${cell(w.gloss)} (${tick(d.kit)}) | ${n} | ${cell(d.why)} |`; }).join('\n')}

For whoever keeps the dictionary: these entries' own example sentence shows another word of the same spelling, so the entry may have the wrong gloss, or the sentence may be filed under the wrong entry.

${headwordElsewhere.map((e) => `- ${tick(e.wordId)}: ${tick(e.display)} (${e.gloss})`).join('\n')}

And these are filed under a word that stands in them only with other tones; a regular change explains some of them.

${other.map((e) => `- ${tick(e.wordId)} (${tick(byId.get(e.wordId)?.display ?? '?')}): ${tick(e.display)} (${e.gloss})`).join('\n')}

## 7. Sentences with a question about the text or the English

Rechecked against today's ${tick('examples.json')}. Of the specification's list (9.4), two have been settled by changes in the dictionary since: the kit now writes ${tick('kẹ́rù')} as ex97 does, and glosses ${tick('lùwẹ̀')} as bathing too (ex84). The other sixteen sentences still stand as they were; the rest are new here. The recordings are not in question. None of these is on the page or in the listening turn until it is answered.

| Sentence | English | About | Question |
|---|---|---|---|
${examples.flatMap((e) => (L.sentences[e.id].hold ?? []).filter((h) => h.kind !== 'sound').map((h) => `| ${tick(e.display)} | ${cell(e.gloss)} | ${h.kind === 'name' ? 'a name' : h.kind === 'text' ? 'the spelling' : 'the English'} | ${cell(h.why)} |`)).join('\n')}

${examples.filter((e) => (L.sentences[e.id].hold ?? []).some((h) => h.kind === 'sound')).length} more are held because the export's automatic recording check raised a fault; they are listed in ${tick('examples.json')} (${tick('captureFault')}).
`;
fs.writeFileSync(new URL('plan/sentences-inventory.md', ROOT), md);
console.log(`plan/sentences-inventory.md: ${words.length} words outside the kit; order ${order.length}`); console.log(md.split('## 5.')[0]);

// Is the kit whole? No database, no page.
//   node tools/kit/check_kit.mjs [--kit=dev/games/content]
// Fails when a correction (corrections.json) is not carried, when an id the kit once had is gone (ids.json), a spelling is not NFC, an audio file or picture is missing, or a part, a
// sentence or a syllable clip points at nothing. Also when a stand-in (standins.mjs) has a real recording, was made from clips that have since
// changed, or is retired and still named by a page: the pages searched are those in the folder the kit is in.
import fs from 'node:fs';
import path from 'node:path';
import { ROLES } from './roles.mjs';
import { problems, readRegistry } from './standins.mjs';
import { carried } from './corrections.mjs';
import { openingFault } from './opening.mjs';
const KIT = process.argv.find((a) => a.startsWith('--kit='))?.slice(6) ?? new URL('../../dev/games/content', import.meta.url).pathname, read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), at = (f) => path.join(KIT, f);
const kit = read(at('content.json')), parts = read(at('parts.json')), { examples, byWord } = read(at('examples.json')), syllables = read(at('syllables.json')).syllables, melodies = read(at('melodies.json')).words, saved = read(new URL('ids.json', import.meta.url));
let failed = 0, passed = 0; const none = (list, text) => { list.length ? failed++ : passed++; if (list.length) console.log(`FAIL ${text}: ${list.slice(0, 12).join(' ')}${list.length > 12 ? ` and ${list.length - 12} more` : ''}`); };
const ids = kit.words.map((w) => w.id), have = new Set(ids), sentence = new Set(examples.map((e) => e.id)), files = new Set(fs.readdirSync(at('audio')).map((f) => `audio/${f}`)), notNfc = (s) => typeof s === 'string' && s !== s.normalize('NFC'), empty = (rel) => fs.statSync(at(rel)).size === 0;
none(saved.ids.filter((id) => !have.has(id) && !saved.removed[id]), 'ids that vanished (a removal needs its reason in tools/kit/ids.json)');
if (!process.argv.some((a) => a.startsWith('--kit=')) || path.resolve(KIT) === new URL('../../dev/games/content', import.meta.url).pathname) none(ids.filter((id) => !saved.ids.includes(id)), 'ids not in the saved list (run build_kit.mjs)');
none(ids.filter((id, i) => ids.indexOf(id) !== i), 'ids there twice');
none(kit.words.filter((w) => !w.display).map((w) => w.id), 'no spelling');
const mute = kit.words.filter((w) => !w.gloss); if (mute.length) console.log(`note no meaning in the dictionary yet: ${mute.map((w) => w.id).join(' ')}`);
none(kit.words.filter((w) => [w.display, w.gloss, w.glossFull, ...w.syllables.map((s) => s.text), ...(w.naturalSyllables ?? []).map((s) => s.text), ...(w.boundParts ?? []).map((b) => b.display)].some(notNfc)).map((w) => w.id), 'text that is not NFC');
none([...parts.words, ...parts.pieces, ...examples, ...syllables.map((s) => ({ id: s.syllable, display: s.syllable }))].filter((x) => notNfc(x.display)).map((x) => x.id), 'text that is not NFC in the other files');
const links = read(at('sentence-links.json')).sentences, timed = read(at('timings.json')).sentences;
none(examples.filter((e) => links[e.id] && !links[e.id].hold && openingFault(timed[e.id])).map((e) => `${e.id} (${openingFault(timed[e.id])})`), 'a sentence in play whose first word may be missing (run link_sentences.mjs, which holds it)');
const fixed = carried({ examples, words: [...parts.words, ...parts.pieces] }); none(fixed.wrong, 'a correction in tools/kit/corrections.json the kit does not carry (run build_kit.mjs)');
if (fixed.absent.length) console.log(`note corrected words this kit does not hold, so nothing here shows it: ${fixed.absent.join(' ')}`);
const played = [...kit.words.flatMap((w) => [w.audio, ...w.syllables.map((s) => s.audio)]), ...examples.map((e) => e.audio), ...syllables.flatMap((s) => [s.canonical, ...s.alternatives].map((c) => c.audio))];
none([...new Set(played)].filter((f) => !f || !files.has(f) || empty(f)), 'audio files missing or empty');
none(kit.words.filter((w) => w.image && !fs.existsSync(at(w.image))).map((w) => w.id), 'pictures missing');
const piece = new Set(parts.pieces.map((p) => p.id)), row = new Map(parts.words.map((w) => [w.id, w]));
none(kit.words.flatMap((w) => w.components.filter((c) => !have.has(c) && !piece.has(c)).map((c) => `${w.id}>${c}`)), 'parts that are neither a kit word nor a known piece');
none(kit.words.flatMap((w) => (w.boundParts ?? []).filter((b) => !w.components.includes(b.id)).map((b) => `${w.id}>${b.id}`)), 'a bound part that is not among the parts');
none(kit.words.filter((w) => !ROLES.includes(w.role) || !Array.isArray(w.labels)).map((w) => w.id), 'no role or labels');
none(kit.words.filter((w) => { const p = row.get(w.id); return !p || p.display !== w.display || p.gloss !== w.gloss || p.role !== w.role || p.labels.join() !== w.labels.join() || p.components.map((c) => c.id).join() !== w.components.join(); }).map((w) => w.id), 'content.json and parts.json disagree');
none(kit.words.flatMap((w) => (w.examples ?? ['missing']).filter((e) => !sentence.has(e)).map((e) => `${w.id}>${e}`)), 'links to a sentence that is not there');
none(Object.entries(byWord ?? { none: [] }).filter(([id, l]) => !have.has(id) || !l.length || l.some((e) => !sentence.has(e))).map(([id]) => id), 'byWord in examples.json');
none(kit.words.filter((w) => { const s = w.naturalSyllables, m = melodies[w.id]; return s && m && m.syl.map((x) => x[0]).join('|') !== s.map((x) => x.text).join('|'); }).map((w) => w.id), 'melodies.json spells the syllables differently');
none(Object.keys(melodies).filter((id) => !have.has(id)), 'melodies.json has words the kit does not');
const real = path.resolve(KIT) === path.resolve(new URL('../../dev/games/content', import.meta.url).pathname), active = readRegistry(KIT).active;
for (const [list, text] of problems(KIT, { script: real })) none(list, text);
if (active.length) console.log(`note stand-ins in use until they are recorded: ${active.map((e) => `${e.form} (${e.line})`).join(', ')}`);
console.log(`check_kit: ${kit.words.length} words, ${examples.length} sentences, ${new Set(played).size} recordings; ${passed} checks passed, ${failed} failed`); process.exit(failed ? 1 : 0);

// Exports what the dictionary platform already holds and the games kit does not carry, read-only.
//
//   node tools/kit/export_unused.mjs [--platform=<dir>] [--kit=dev/games/content] [--no-audio] [--no-repair] [--remeasure] [--limit=N]
//                                    [--recut=<id>,<id>]   cuts these examples from their raw takes again (their audio files are replaced)
//                                    [--parts-only]   parts.json and roles.js alone: seconds, and no audio or examples touched
//
// Run by tools/kit/build_kit.mjs, the one command that rebuilds the kit; on its own it refreshes only the files below.
// platform: a checkout of yoruba_student_dict_platform that has node_modules (pg); audio.mjs says where the audio processor comes
//           from (needs uv and ffmpeg, and only when there is new audio). Default: ~/Dev/yoruba_student_dict_platform,
//           or $PLATFORM. The database address is read from <settings> (default ~/Dev/yoruba_student_dict_platform/api/local.settings.json,
//           or $SETTINGS) and is never printed or written.
// Writes:   <kit>/examples.json        every recorded example sentence, derived term and derived phrase whose release is agreed
//           <kit>/audio/ex-<id>.mp3    its audio: mono 48 kHz, repaired and trimmed and set to -20 LUFS as the kit's word takes are
//           <kit>/parts.json           for every kit word, the database's present decomposition, and part -> words; its role, usage labels,
//                                    loan source and look-alikes; and `pieces`, the same for the parts the kit does not have
//           <kit>/roles.js             the few of those facts every game needs at start-up (engine/roles.js reads it): generated, never edited
//           tools/kit/unused_report.json  counts only (nothing about any person's recordings)
// Never writes content.json, never overwrites an audio file, and opens the database with default_transaction_read_only=on
// (checked before the first query; every statement is a SELECT).
//
// Release: an example goes out only when BOTH its author's written-contribution release (contributor_release_rights) and
// the release of the voice linked to that account (speaker_release_rights) are 'agreed' - the same view and the same
// value tools/kit/add_recordings.mjs requires of a word take - and a curator has not excluded it.
import fs from 'node:fs';
import path from 'node:path';
import { deriveRole, spareOverrides, plain, twins, counts } from './roles.mjs';
import { openDictionary, platformDir, scrub } from './db.mjs';
import { openProcessor, toMp3 } from './audio.mjs';
import { correct, unlinked } from './corrections.mjs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, flag = (k) => process.argv.includes(`--${k}`);
const PLATFORM = platformDir(arg('platform')), SETTINGS = arg('settings');
const KIT = arg('kit', 'dev/games/content'), LIMIT = Number(arg('limit', 0));
const nfc = (s) => (s ?? '').normalize('NFC'), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// As the kit labels people (buildDevGameKit.mjs PERSON). A voice the kit has no label for is not exported.
const PERSON = { 'femi.o': 'Femi', speaker3: 'Femi', Tolani: 'Tolani', speaker2: 'Tolani', speaker1: 'Dapo' };
// Capture faults add_recordings.mjs refuses a word take for; for a sentence, more than one stretch of speech is normal.
const FAULT = new Set(['speech_starts_from_silence', 'speech_ends_into_silence', 'clipping', 'no_speech_detected', 'too_quiet']);

const kit = read(path.join(KIT, 'content.json')), kitById = new Map(kit.words.map((w) => [w.id, w]));
let database; try { database = await openDictionary({ platform: PLATFORM, settings: SETTINGS }); } catch (e) { console.error(scrub(e)); process.exit(2); }
const { q } = database, db = database;

// ---------------------------------------------------------------------------------------------------- the dictionary
// `pos` is the entry's own tag, `role_pos` that or its citation's: 393 of 554 entries have no tag of their own.
const words = await q(`select g.word_id, g.display_text, coalesce(g.english_gloss, g.definition) gloss, g.definition, g.english_gloss, g.pos, coalesce(g.pos, c.pin ->> 'pos') role_pos, g.entry_type, g.only_in_derived_terms bound,
    g.usage_labels, g.borrowed_from, g.borrowed_term, exists (select 1 from word_decisions d where d.word_id = g.word_id and d.axis = 'entry') entry_decided
  from golden_record g left join upstream_citations c on c.word_id = g.word_id`);
correct('word', words, (w) => w.word_id, { say: console.log });
const dict = new Map(words.map((w) => [w.word_id, { ...w, display: nfc(w.display_text) }]));
const compRows = await q('select word_id, component_word_id from golden_record_components order by word_id, component_position');
const comps = new Map(); for (const r of compRows) (comps.get(r.word_id) ?? comps.set(r.word_id, []).get(r.word_id)).push(r.component_word_id);
const atomic = new Set((await q(`select distinct word_id from contributions where axis='etymology' and status='active' and excluded_at is null and proposed_value->>'componentsAction'='confirm_atomic'`)).map((r) => r.word_id));
const takes = await q(`select u.utterance_id::text id, u.word_id, u.take_number, s.display_name voice, r.release_state rights from utterances u join speakers s using (speaker_id) left join speaker_release_rights r using (speaker_id) where coalesce(u.raw_audio_data, u.audio_data) is not null`);
const exRows = await q(`select e.example_id::text id, e.word_id, e.example_type, e.example_text, e.translation, e.recorded_word_text, e.submitted_at, e.excluded_at is not null excluded,
    u.display_name author, cr.release_state text_rights, s.display_name voice, sr.release_state voice_rights, octet_length(e.audio_data) bytes
  from word_examples e join users u on u.user_id = e.submitted_by left join contributor_release_rights cr on cr.user_id = u.user_id
  left join speakers s on s.user_id = u.user_id left join speaker_release_rights sr on sr.speaker_id = s.speaker_id order by e.submitted_at, e.example_id`);
correct('example', exRows, (e) => e.id, { say: console.log }); // here, before anything is written
const recorded = new Set(takes.map((t) => t.word_id));
const obs = await q('select observation_id::text id, utterance_id::text utt from syllable_observations where coalesce(raw_audio_data, audio_data) is not null');
const pictured = new Set((await q('select distinct word_id from word_images')).map((r) => r.word_id));

// ---------------------------------------------------------------------------------------------------- parts.json
const affix = (w) => /^-|-$/.test(w.display) || /^(prefix|interfix|infix|suffix)$/i.test(w.pos ?? '');
const part = (id) => { const w = dict.get(id), k = kitById.get(id); return { id, display: w?.display ?? k?.display ?? null, gloss: plain(w?.definition) ?? plain(w?.english_gloss) ?? plain(k?.gloss), bound: !!(w?.bound || (w && affix(w))), inKit: !!k, hasAudio: !!k?.audio, hasImage: !!k?.image, recordedInDatabase: recorded.has(id), pictureInDatabase: pictured.has(id), hasParts: comps.has(id) }; };
// Roles, labels, loans and look-alikes (plan/spec/words-and-curriculum.md, 6.1). The verdict on each breakdown is a person's, in breakdowns.json.
const overrides = read(new URL('role_overrides.json', import.meta.url)), verdicts = read(new URL('breakdowns.json', import.meta.url)), roleEntry = (w) => ({ word_id: w.word_id, display_text: w.display, pos: w.role_pos, not_standalone: w.bound });
const compsOf = (id) => comps.get(id) ?? (dict.has(id) ? kitById.get(id)?.components : null) ?? [];
const pieceIds = [...new Set(kit.words.flatMap((k) => compsOf(k.id)))].filter((id) => dict.has(id) && !kitById.has(id)).sort();
const alike = twins([...kit.words.map((k) => ({ id: k.id, display: dict.get(k.id)?.display ?? nfc(k.display) })), ...pieceIds.map((id) => ({ id, display: dict.get(id).display }))]);
const roleOf = (id) => { const w = dict.get(id); return deriveRole(w ? roleEntry(w) : { display_text: kitById.get(id).display, pos: null, not_standalone: false }, overrides[id]); };
/** The kit can play it cleanly enough for the learning path; a take the gates hold back is as good as no recording. */
const usableTake = (id) => { const k = kitById.get(id); return !!k?.audio && k.inclusion?.path !== 'excluded'; };
const facts = (id) => {
  const w = dict.get(id), k = kitById.get(id), list = compsOf(id), v = verdicts[id], breakdown = list.length ? v?.verdict ?? 'teach' : null /* parts recorded in the dictionary were put there by the owner: they are taught unless breakdowns.json says otherwise, with a reason */, labels = w?.usage_labels ?? [];
  return { gloss: plain(w?.definition) ?? plain(w?.english_gloss) ?? plain(k?.gloss), glossFull: plain(w?.english_gloss), ...roleOf(id), pos: w?.role_pos ?? null, notStandalone: !!w?.bound, labels,
    loan: w?.borrowed_from ? { from: w.borrowed_from, term: w.borrowed_term ?? null } : null, reviewed: w ? w.entry_decided : null, ...alike.get(id),
    parts: list.map((p) => ({ id: p, role: roleOf(p).role, here: v?.here?.[p] ?? null, counts: !v?.waive?.[p] && counts({ role: roleOf(p).role, labels: dict.get(p)?.usage_labels ?? [], usableTake: usableTake(p) }, breakdown) })), breakdown, so: v?.so ?? null };
};
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const partWords = kit.words.map((k) => {
  const now = comps.get(k.id) ?? [], was = [...(k.boundParts ?? []).map((b) => b.id), ...(k.components ?? [])], wasSet = new Set(was);
  const source = !dict.has(k.id) ? 'kit only: the dictionary no longer has this entry' : now.length ? (!was.length ? 'database: decided after the kit was built' : same([...new Set(now)].sort(), [...wasSet].sort()) ? 'kit and database agree' : 'database: differs from the kit')
    : was.length ? 'kit only: the database has no parts now' : atomic.has(k.id) ? 'decided: no parts' : 'undecided: nobody has answered';
  const list = (now.length ? now : k.components ?? []).map(part), free = list.filter((p) => !p.bound);
  const spelledNow = dict.get(k.id)?.display; // the dictionary may have been respelled since the kit was built; the kit's spelling is what its recording was checked against
  return { id: k.id, display: k.display, ...(spelledNow && spelledNow !== nfc(k.display) ? { dictionaryDisplay: spelledNow } : {}), ...facts(k.id), hasImage: !!k.image, components: list, source,
    ...(list.length ? { audioComplete: free.every((p) => p.hasAudio), pictureComplete: !!k.image && free.every((p) => p.hasImage) } : {}) };
});
const usedBy = {}; for (const [wordId, list] of comps) for (const id of new Set(list)) (usedBy[id] ??= { inKit: [], notInKit: [] })[kitById.has(wordId) ? 'inKit' : 'notInKit'].push(wordId);
for (const w of partWords) if (w.source.startsWith('kit only')) for (const c of w.components) { const u = (usedBy[c.id] ??= { inKit: [], notInKit: [] }); if (!u.inKit.includes(w.id)) u.inKit.push(w.id); }
const partsIndex = Object.fromEntries(Object.keys(usedBy).sort().map((id) => [id, { ...part(id), words: usedBy[id].inKit.sort(), wordsNotInKit: usedBy[id].notInKit.sort() }]));
const count = (list, key) => { const n = {}; for (const x of list) { const k = typeof key === 'function' ? key(x) : x[key]; n[k] = (n[k] ?? 0) + 1; } return n; };
const status = (p) => (p.bound ? 'bound' : 'free') + (p.hasAudio ? ', in the kit with audio' : p.inKit ? ', in the kit without audio' : p.recordedInDatabase ? ', recorded but not in the kit' : ', not recorded');
const kitParts = Object.values(partsIndex).filter((p) => p.words.length), newCompounds = partWords.filter((w) => w.source.startsWith('database: decided')).map((w) => w.id);
const partsCounts = { kitWords: partWords.length, bySource: count(partWords, 'source'), kitWordsWithParts: partWords.filter((w) => w.components.length).length,
  audioComplete: partWords.filter((w) => w.audioComplete).length, pictureComplete: partWords.filter((w) => w.pictureComplete).length,
  distinctPartsOfKitWords: kitParts.length, partsOfKitWordsByStatus: count(kitParts, status), partsOfKitWordsWithPicture: kitParts.filter((p) => p.hasImage).length,
  boundPiecesInKitWithAudio: kit.words.filter((k) => k.audio && (dict.get(k.id)?.bound || /^-|-$/.test(k.display))).length,
  boundPiecesInKitUsedByAKitWord: kit.words.filter((k) => k.audio && (dict.get(k.id)?.bound || /^-|-$/.test(k.display)) && usedBy[k.id]?.inKit.length).length,
  database: { entries: dict.size, decomposed: comps.size, distinctParts: Object.keys(usedBy).length, decomposedNotInKit: [...comps.keys()].filter((id) => !kitById.has(id)).length } };
const stamp = new Date().toISOString(), pieces = pieceIds.map((id) => ({ id, display: dict.get(id).display, ...facts(id), recorded: recorded.has(id) }));
partsCounts.byRole = count(partWords, 'role'); partsCounts.piecesByRole = count(pieces, 'role'); partsCounts.labelled = [...partWords, ...pieces].filter((w) => w.labels.length).length; partsCounts.loans = partWords.filter((w) => w.loan).length;
partsCounts.breakdowns = count(partWords.filter((w) => w.breakdown), 'breakdown'); partsCounts.homographs = partWords.filter((w) => w.homographs.length).length; partsCounts.toneTwins = partWords.filter((w) => w.toneTwins.length).length;
fs.writeFileSync(path.join(KIT, 'parts.json'), JSON.stringify({ builtAt: stamp, kitBuiltAt: kit.builtAt, note: 'The database\'s present answer to "what is this word made of", for every kit word, and part -> words. Made by tools/kit/export_unused.mjs; content.json is not changed. hasAudio and hasImage mean the kit can play or show the part today; recordedInDatabase and pictureInDatabase mean a rebuild could.', counts: partsCounts, newSinceKit: newCompounds, words: partWords, pieces, parts: partsIndex }, null, 1));
const line = (o) => Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`).join('');
fs.writeFileSync(path.join(KIT, 'roles.js'), `// Generated by tools/kit/export_unused.mjs from the dictionary, role_overrides.json and breakdowns.json: do not edit.
// The role of every kit word that is not a plain 'word' (and of the few words the kit's older standalone flag calls bound), and
// the usage labels of those that have any. A word missing here is a plain word, unless the kit's flag says otherwise. A kit built with
// \`role\` and \`labels\` on its rows wins over this file (engine/roles.js).
export const ROLE = {\n${line(Object.fromEntries(partWords.filter((w) => w.role !== 'word' || kitById.get(w.id).standalone === false).map((w) => [w.id, w.role])))}};
export const LABELS = {\n${line(Object.fromEntries(partWords.filter((w) => w.labels.length).map((w) => [w.id, w.labels])))}};\n`);
const spare = spareOverrides(words.map(roleEntry), overrides), stray = Object.keys({ ...overrides, ...verdicts }).filter((id) => !dict.has(id) && !kitById.has(id));
if (spare.length) console.log(`role_overrides.json: the dictionary now agrees, so these lines can go: ${spare.join(' ')}`);
if (stray.length) console.log(`role_overrides.json or breakdowns.json names words nobody has: ${stray.join(' ')}`);
console.log('roles:', partsCounts.byRole, 'pieces:', partsCounts.piecesByRole, 'breakdowns:', partsCounts.breakdowns);
console.log(`parts.json: ${partWords.length} kit words, ${partsCounts.kitWordsWithParts} with parts, ${newCompounds.length} decided after the kit was built, ${kitParts.length} distinct parts`);

if (flag('parts-only')) { await db.end(); process.exit(0); }

// ---------------------------------------------------------------------------------------------------- examples
// Tokens: the sentence's words in order, each matched to a kit word by exact spelling (case aside). Where one spelling is several
// kit words, the word the example was written for wins; otherwise the token carries every candidate and kitId stays null.
const lower = (s) => nfc(s).toLocaleLowerCase('en'), bare = (s) => lower(s).normalize('NFD').replace(/[\u0300\u0301\u0304\u0302\u030c]/g, '').normalize('NFC');
const bySpelling = new Map(), byLetters = new Map();
for (const k of kit.words) { if (/\s/.test(k.display)) continue; const a = lower(k.display).replace(/^-|-$/g, ''); (bySpelling.get(a) ?? bySpelling.set(a, []).get(a)).push(k.id); const b = bare(a); (byLetters.get(b) ?? byLetters.set(b, []).get(b)).push(k.id); }
const phrases = kit.words.filter((k) => /\s/.test(k.display)).map((k) => ({ id: k.id, key: ` ${lower(k.display).replace(/[.,!?;:"“”()]/g, '')} ` }));
const tokenise = (text, wordId, exampleId) => nfc(text).split(/\s+/).map((raw) => raw.replace(/^[.,!?;:"“”‘()…]+|[.,!?;:"“”’()…]+$/g, '')).filter(Boolean).map((text) => {
  const k = lower(text), hits = (bySpelling.get(k) ?? []).filter((id) => !(dict.get(id)?.bound || /^-|-$/.test(kitById.get(id).display))), near = (byLetters.get(bare(k)) ?? []).filter((id) => !hits.includes(id) && !/^-|-$/.test(kitById.get(id).display));
  const kitId = hits.length === 1 ? hits[0] : hits.includes(wordId) ? wordId : null, not = unlinked(exampleId, text, kitId); if (not) return { text, kitId: null, unlinked: not };
  return { text, kitId, ...(hits.length > 1 ? { kitCandidates: hits } : {}), ...(!hits.length && near.length ? { sameLettersOtherTones: near } : {}) };
});
// Whether the sentence holds the word it was written for: 'exact', 'other tones' (same letters, different tone marks: often the
// mid-tone form a low-tone verb takes before its object), or 'no' (a contraction, a longer form, or the example is filed under the wrong word).
const flat = (s) => ` ${lower(s).replace(/[.,!?;:"“”‘’()…–—]/g, '').replace(/\s+/g, ' ').trim()} `;
const inText = (text, word) => { const t = flat(text), w = flat(word.replace(/^-|-$/g, '')); return t.includes(w) ? 'exact' : bare(t).includes(bare(w)) ? 'other tones' : 'no'; };
const syllableCount = (text) => { const m = lower(text).normalize('NFD').match(/[aeiou]\u0323?[\u0300\u0301\u0304]*n?(?![aeiou])|[aeiou]\u0323?|(?<![a-z\u0323])[nm][\u0300\u0301\u0304]/g); return m ? m.length : 0; };

let processor = null; // opened by the first example that has no audio yet (tools/kit/audio.mjs)
const KIND = { usage_phrase: 'sentence', derived_term: 'derived term', derived_phrase: 'derived phrase' }, examples = [], leftOut = [], prior = fs.existsSync(path.join(KIT, 'examples.json')) ? new Map(read(path.join(KIT, 'examples.json')).examples.map((e) => [e.id, e])) : new Map();
const recut = new Set(arg('recut', '').split(',').filter(Boolean)); let made = 0, kept = 0;
for (const [i, e] of exRows.entries()) {
  const person = PERSON[e.voice], why = e.excluded ? 'excluded by a curator' : e.text_rights !== 'agreed' || e.voice_rights !== 'agreed' ? 'release not agreed' : !person ? 'a voice the kit does not label' : !dict.has(e.word_id) ? 'its word is no longer in the dictionary' : null;
  if (why) { leftOut.push(why); continue; }
  if (LIMIT && examples.length >= LIMIT) break;
  const written = nfc(e.example_text), display = written.replace(/\s+/g, ' ').replace(/\s*[–—-]\s*$/, '').trim(), tokens = tokenise(display, e.word_id, e.id), head = dict.get(e.word_id), rel = `audio/ex-${e.id}.mp3`, to = path.join(KIT, rel), norm = ` ${lower(display).replace(/[.,!?;:"“”()]/g, '')} `;
  const wordIds = [...new Set([e.word_id, ...tokens.map((t) => t.kitId).filter(Boolean)])];
  const row = { id: e.id, kind: KIND[e.example_type], display, gloss: (e.translation ?? '').trim(), wordId: e.word_id, wordIds, wordInKit: kitById.has(e.word_id), tokens,
    ...(display !== written ? { displayAsWritten: written } : {}), wordInText: inText(display, head.display),
    kitPhrases: phrases.filter((p) => norm.includes(p.key)).map((p) => p.id), syllables: syllableCount(display),
    ...(nfc(e.recorded_word_text) !== head.display ? { wordSpelledThen: nfc(e.recorded_word_text), wordSpelledNow: head.display } : {}),
    voice: e.voice, person, releaseOk: true, recordedAt: e.submitted_at.toISOString().slice(0, 10) };
  if (!flag('no-audio')) {
    const old = prior.get(e.id);
    if (fs.existsSync(to) && old?.audio === rel && !flag('remeasure') && !recut.has(e.id)) { Object.assign(row, { audio: rel, durationS: old.durationS, flags: old.flags, repair: old.repair, lufs: old.lufs, longestPauseS: old.longestPauseS }); kept++; }
    else {
      const bytes = (await q('select audio_data from word_examples where example_id = $1', [e.id]))[0].audio_data;
      processor ??= await openProcessor(PLATFORM, { repair: !flag('no-repair') }); // no processor, no export: better than a file of silent examples
      try {
        const a = await processor.sentence(e.id, bytes); if (recut.has(e.id)) fs.rmSync(to, { force: true }); if (toMp3(a.wav, to)) made++; else kept++;
        fs.rmSync(a.wav, { force: true });
        Object.assign(row, { audio: rel, durationS: +a.durationS.toFixed(3), flags: a.flags, repair: a.repair, lufs: a.lufs === null ? null : +a.lufs.toFixed(1), longestPauseS: +a.longestPauseS.toFixed(2) });
      } catch (err) { Object.assign(row, { audio: null, durationS: null, flags: ['processing_failed'], error: scrub(err).slice(0, 200) }); }
    }
    row.syllablesPerSecond = row.durationS ? +(row.syllables / Math.max(0.1, row.durationS - 0.2)).toFixed(2) : null;
    row.captureFault = row.flags?.find((f) => FAULT.has(f) || f === 'processing_failed') ?? null;
  }
  // Checks by measurement and by spelling only (nobody listened): a game should play the ones with no entry here first.
  row.checks = [...(row.captureFault ? [`capture: ${row.captureFault}`] : []), ...(row.longestPauseS > 1 ? ['a pause over 1 s: perhaps more than one attempt'] : []),
    ...(row.syllablesPerSecond !== null && row.syllablesPerSecond !== undefined && row.syllablesPerSecond < 2 ? ['slow for its length: perhaps more than one attempt, or noise kept'] : []),
    ...(row.syllablesPerSecond > 8 ? ['fast for its length: perhaps cut short'] : []), ...(row.flags?.includes('soft_first_sound_may_be_cut') ? ['a soft first sound may be cut'] : []), ...(row.wordSpelledThen && row.wordInText !== 'exact' ? ['its word has been respelled since'] : []),
...(/[^\p{L}\p{M}\s.,!?;:'’\-]/u.test(display) || /[cqvxz]/i.test(display) ? ['unexpected characters'] : []),
    ...(row.kind !== 'sentence' && lower(display) === lower(head.display) && lower(row.gloss) !== lower(head.gloss ?? '') ? [`gloss differs from the entry's (${head.gloss})`] : [])];
  row.allTokensInKit = tokens.length > 0 && tokens.every((t) => t.kitId);
  row.allTokensSpelledInKit = tokens.length > 0 && tokens.every((t) => t.kitId || t.kitCandidates);
  examples.push(row);
  if ((i + 1) % 40 === 0) console.log(`examples ${i + 1}/${exRows.length}`);
}
processor?.close();
// Kit word -> the sentences it can be heard in, best first: the word is there as spelled, then no check raised, then written for this word.
const byWord = {}; for (const e of examples) if (e.audio) for (const id of new Set([...e.wordIds, ...e.kitPhrases])) if (kitById.has(id)) (byWord[id] ??= []).push(e);
const heard = (e, id) => e.tokens.some((t) => t.kitId === id) || e.kitPhrases.includes(id) || (e.wordId === id && e.wordInText === 'exact'), rank = (e, id) => (heard(e, id) ? 0 : 4) + (e.checks.length ? 2 : 0) + (e.wordId === id ? 0 : 1);
for (const id of Object.keys(byWord)) byWord[id] = byWord[id].map((e, i) => [rank(e, id), i, e.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
const tokensAll = examples.flatMap((e) => e.tokens), missing = count(tokensAll.filter((t) => !t.kitId), (t) => lower(t.text));
const exCounts = { inDatabase: exRows.length, byKindInDatabase: count(exRows, (e) => KIND[e.example_type]), exported: examples.length, byKind: count(examples, 'kind'), leftOut: count(leftOut, (x) => x),
  withAudio: examples.filter((e) => e.audio).length, captureFault: count(examples.filter((e) => e.captureFault), 'captureFault'), headwordInKit: examples.filter((e) => e.wordInKit).length,
  noCheckRaised: examples.filter((e) => !e.checks.length).length, checks: count(examples.flatMap((e) => e.checks.map((x) => x.replace(/ \(.*$/, ''))), (x) => x), wordInText: count(examples, 'wordInText'), headwordRespelledSince: examples.filter((e) => e.wordSpelledThen).length, allTokensInKit: examples.filter((e) => e.allTokensInKit).length, allTokensSpelledInKit: examples.filter((e) => e.allTokensSpelledInKit).length,
  tokens: tokensAll.length, tokensInKit: tokensAll.filter((t) => t.kitId).length, distinctTokensNotInKit: Object.keys(missing).length,
  seconds: +examples.reduce((a, e) => a + (e.durationS ?? 0), 0).toFixed(1), byPerson: count(examples, 'person') };
if (!LIMIT) fs.writeFileSync(path.join(KIT, 'examples.json'), JSON.stringify({ builtAt: stamp, kitBuiltAt: kit.builtAt, processor: 'ffmpeg decode + audio-repair + shared audioConditioning (word profile, -20 LUFS); mp3 q2 mono 48 kHz',
  note: 'Whole example recordings from the dictionary platform (word_examples), one per contributor per word. They are sentences and derived terms, never a word\'s pronunciation: play them whole. tokens[].kitId is an exact-spelling match to a kit word and is null where the kit has no such word (a low-tone verb before its object is written mid and will not match; see sameLettersOtherTones). captureFault is set by measurement alone; nobody has listened to these files. byWord: kit word -> example ids, best first (the word is in the sentence as spelled, no check raised, written for this word).',
  counts: exCounts, glueWords: Object.entries(missing).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([text, n]) => ({ text, n })), byWord: Object.fromEntries(Object.entries(byWord).sort(([a], [b]) => (a < b ? -1 : 1))), examples }, null, 1));
console.log(`examples: ${exRows.length} in the database, ${examples.length} exported (${made} new audio files, ${kept} already there)`, exCounts.leftOut);

// ---------------------------------------------------------------------------------------------------- what else nothing carries
const audioFiles = new Set(fs.readdirSync(path.join(KIT, 'audio')).map((f) => f.replace(/\.mp3$/, ''))), carried = (id) => audioFiles.has(id);
const natural = takes.filter((t) => t.take_number === 1), slow = takes.filter((t) => t.take_number !== 1);
const [{ n: images }] = await q('select count(*)::int n from word_images'), [{ n: videos }] = await q('select (select count(*) from word_videos)::int + (select count(*) from scene_videos)::int n');
const report = { builtAt: stamp, note: 'Counts only. Made by tools/kit/export_unused.mjs from a read-only session.', examples: exCounts, parts: partsCounts,
  inDatabaseNotInAnyKitFile: {
    exampleRecordings: exRows.length - examples.filter((e) => e.audio).length,
    naturalTakes: { inDatabase: natural.length, notCarried: natural.filter((t) => !carried(t.id)).length, notCarriedReleaseAgreed: natural.filter((t) => !carried(t.id) && t.rights === 'agreed').length, notCarriedReleaseUnknown: natural.filter((t) => !carried(t.id) && t.rights !== 'agreed').length },
    slowTakes: { inDatabase: slow.length, note: 'the kit carries the syllable clips cut from these, never the slow take itself' },
    syllableClips: { inDatabase: obs.length, notCarried: obs.filter((o) => !carried(o.id)).length },
    recordedWordsNotInKit: [...recorded].filter((id) => !kitById.has(id)).length,
    recordedBoundPiecesNotInKit: [...recorded].filter((id) => !kitById.has(id) && (dict.get(id)?.bound || (dict.get(id) && affix(dict.get(id))))).length,
    recordedPartsOfKitWordsNotInKit: kitParts.filter((p) => !p.inKit && p.recordedInDatabase).length,
    decompositionsOfKitWordsNotInKit: newCompounds.length, decompositionsThatDiffer: partsCounts.bySource['database: differs from the kit'] ?? 0,
    picturesOfKitWordsWithoutOne: kit.words.filter((k) => !k.image && pictured.has(k.id)).length, pictures: { inDatabase: images, wordsPictured: pictured.size, kitWordsWithPicture: kit.words.filter((k) => k.image).length },
    entriesNotInKit: { all: dict.size - kit.words.filter((k) => dict.has(k.id)).length, recorded: [...recorded].filter((id) => !kitById.has(id)).length, phrases: words.filter((w) => w.entry_type === 'phrase' && !kitById.has(w.word_id)).length },
    videos } };
fs.writeFileSync(new URL('unused_report.json', import.meta.url), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report.inDatabaseNotInAnyKitFile));
await db.end();

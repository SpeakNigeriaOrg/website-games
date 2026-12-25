// Rebuilds the games' content kit from the dictionary. One command, no manual step:
//
//   node tools/kit/build_kit.mjs [--platform=<dir>] [--kit=dev/games/content] [--verdicts=<json>] [--kit-only] [--report=<md>]
//                                  [--pretend-recorded=<id> | --pretend-waiting=<id>]   as if the dictionary had just gained that recording and the kit
//                                  takes it, or cannot take it yet (no verdict, or --pretend-why=release|spelling); only with --kit=<a copy>
//
// What comes from the dictionary as it is now: spelling, both glosses (`gloss` is the student definition, which games show;
// `glossFull` is the dictionary wording, when there is one), parts, role, usage labels, the example sentences.
// What stays as the kit has it: every id, which take plays, every audio file, the tone verdicts and other measurements, pictures,
// categories. A word, a recording or a take that the dictionary would now drop or change is KEPT and listed for a decision.
//
// Steps: 1 read the dictionary (read-only, db.mjs)  2 content.json, syllables.json, melodies.json  3 export_unused.mjs: parts.json,
// roles.js, examples.json and new example audio  4 links from words to sentences  5 check_kit.mjs  6 the files made from the kit
// (timings.mjs, link_sentences.mjs, tools/blocks/derive.mjs and mine.mjs, tools/pages/build.mjs; not with --kit-only)  7 the diff (diff_kit.mjs) in plan/kit-rebuild-<date>.md.
// If steps 2 to 5 fail the old files are put back. A recording whose release has been declined or revoked stops the build: a
// person has to take it out.
//
// Stand-ins (standins.mjs): a phrase stitched from kit clips until it is recorded. It keeps playing until this kit carries the real
// recording. While one exists that the kit cannot take yet, every build says so, with the reason, first and last. The build that takes
// it retires the stand-in and deletes its audio, and check_kit fails if a page still names the file.
//
// Corrections (corrections.json): what the owner has decided and the dictionary does not say yet. Applied while the dictionary has the old
// value; the build says when one is no longer needed, and stops when the dictionary has some third value.
//
// New words: a recorded word the kit lacks goes in only with a passing tone verdict, as before (add_recordings.mjs). Verdicts
// judge a person's recordings, so they are never stored here: pass the file, { rows: [{ utt, word, verdict, written, heard,
// pWritten, margin, slow }] }. Without one, new words are listed as waiting. The dictionary platform's scripts/buildDevGameKit.mjs
// is superseded by this file for the games.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { openDictionary, platformDir, scrub } from './db.mjs';
import { openProcessor, toMp3 } from './audio.mjs';
import { deriveRole, plain, letters } from './roles.mjs';
import { GRAMMAR, HELD, FAULT, PERSON, LEGACY_IDENTITY, decide } from './rules.mjs';
import { report } from './diff_kit.mjs';
import * as standins from './standins.mjs';
import { correct } from './corrections.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'); process.chdir(ROOT);
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, flag = (k) => process.argv.includes(`--${k}`);
const PLATFORM = platformDir(arg('platform')), KIT = arg('kit', 'dev/games/content'), REAL = path.resolve(KIT) === path.join(ROOT, 'dev/games/content'), SNAPSHOTS = 'tools/kit/snapshots', IDS = 'tools/kit/ids.json';
const nfc = (s) => (s ?? '').normalize('NFC'), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), at = (f) => path.join(KIT, f), day = (d) => { const x = new Date(d), p = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`; };
const TODAY = day(Date.now()), toneOf = (s) => { const d = s.normalize('NFD'); return d.includes('\u0301') ? 'high' : d.includes('\u0300') ? 'low' : 'mid'; };
const old = read(at('content.json')), have = new Map(old.words.map((w) => [w.id, w]));

// ------------------------------------------------------------------------------------------------ 1. the dictionary
const db = await openDictionary({ platform: PLATFORM, settings: arg('settings') }).catch((e) => { console.error(scrub(e)); process.exit(2); });
const dict = new Map(correct('word', await db.q(`select g.word_id id, g.display_text, g.syllables, g.definition, g.english_gloss, g.pos, coalesce(g.pos, c.pin ->> 'pos') role_pos, g.only_in_derived_terms bound, g.usage_labels
  from golden_record g left join upstream_citations c on c.word_id = g.word_id`), (w) => w.id).map((w) => [w.id, { ...w, display: nfc(w.display_text) }]));
const comps = new Map(); for (const r of await db.q('select word_id, component_word_id from golden_record_components order by word_id, component_position')) (comps.get(r.word_id) ?? comps.set(r.word_id, []).get(r.word_id)).push(r.component_word_id);
const takes = await db.q(`select u.utterance_id::text id, u.word_id, u.take_number style, u.use_state, u.recorded_display_text spelled, u.recorded_at, s.display_name voice, r.release_state rights
  from utterance_takes u join speakers s using (speaker_id) left join speaker_release_rights r using (speaker_id) where coalesce(u.raw_audio_data, u.audio_data) is not null order by u.recorded_at`);
const pretendTaken = arg('pretend-recorded'), pretend = pretendTaken ?? arg('pretend-waiting'); // rehearsals: the stand-in's own audio plays the part of the new recording
if (pretend) { if (REAL) { await db.end(); console.error('--pretend-recorded and --pretend-waiting are rehearsals: give them a copy of the kit with --kit'); process.exit(2); } takes.push({ id: `pretend-${pretend}`, word_id: pretend, style: 1, use_state: 'in_use', spelled: arg('pretend-why') === 'spelling' ? 'x' : dict.get(pretend)?.display, recorded_at: new Date(), voice: arg('pretend-why') === 'release' ? 'pretend' : Object.keys(PERSON)[0], rights: arg('pretend-why') === 'release' ? 'unknown' : 'agreed' }); }
const pictured = new Set((await db.q("select distinct word_id from word_images where art_style = 'cartoon' and image_data is not null")).map((r) => r.word_id));
const accountRights = new Map(takes.map((t) => [t.voice, t.rights])), rightsOf = (t) => accountRights.get(LEGACY_IDENTITY[t.voice]) ?? t.rights, takeById = new Map(takes.map((t) => [t.id, t]));
const overrides = read('tools/kit/role_overrides.json'), stem = (file) => path.basename(file, '.mp3'), changes = { takes: [], stale: [], gone: [], waiting: [], held: 0, relabelled: [], gates: [], pictures: [] };

const withdrawn = old.words.filter((w) => ['declined', 'revoked'].includes(takeById.has(stem(w.audio)) && rightsOf(takeById.get(stem(w.audio)))));
if (withdrawn.length) { await db.end(); console.error(`the release of ${withdrawn.length} recordings in the kit has been declined or revoked; take them out first: ${withdrawn.map((w) => w.id).join(' ')}`); process.exit(3); }

/** Spelling, meaning, parts, role and labels: what a row takes from the dictionary. */
function fromDictionary(id, was) {
  const d = dict.get(id), parts = comps.get(id) ?? [], full = plain(d.english_gloss), gloss = plain(d.definition) ?? full ?? (was?.gloss || null);
  const bound = [...new Set(parts)].map((p) => dict.get(p)).filter((p) => p && /^-|-$/.test(p.display)).map((p) => ({ id: p.id, display: p.display }));
  const { role } = deriveRole({ display_text: d.display, pos: d.role_pos, not_standalone: d.bound }, overrides[id]);
  return { display: d.display, gloss, ...(full && full !== gloss ? { glossFull: full } : {}), role, labels: d.usage_labels ?? [], components: parts, ...(bound.length ? { boundParts: bound } : {}) };
}

/** A respelled word's syllables, when only tone marks moved and its recording was made under the old spelling: the letters under each
 * stretch of sound get the new marks. Returns the new syllables, or null when nothing on the row has to change. */
function newMarks(w, d) {
  const now = (d.syllables ?? []).map(nfc), fits = (l) => l?.length === now.length && l.every((s, i) => letters(s.text) === letters(now[i])), lists = [w.syllables, w.naturalSyllables, w.tone?.perSyllable].filter((l) => l?.length);
  return lists.length && lists.every(fits) && lists.some((l) => l.some((s, i) => nfc(s.text) !== now[i])) ? now : null;
}
/** The tone evidence said again for new marks. What was heard is not touched; what is now `written` is compared with it. A probability
 * nobody measured (the new tone of that syllable) is null, which every game reads as "not sure". */
function retone(tone, now) {
  if (!tone) return tone;
  const written = now.map(toneOf), alt = tone.alternative?.sequence?.join() === written.join() ? tone.alternative.p : null, heard = tone.learner?.heard;
  const off = heard?.flatMap((h, position) => (h === written[position] ? [] : [{ position, written: written[position], heard: h, severity: h !== 'mid' && written[position] !== 'mid' ? 'high-low' : 'mid' }]));
  return { ...tone, pSequence: alt, perSyllable: tone.perSyllable.map((s, i) => ({ ...s, text: now[i], written: written[i], pWritten: s.written === written[i] ? s.pWritten : null })), alternative: null,
    learner: tone.learner && { ...tone.learner, matchesWritten: !off.length, pWrittenSequence: alt, disagreements: off, highLowSwaps: off.filter((o) => o.severity === 'high-low').length } };
}

// ------------------------------------------------------------------------------------------------ 2. the rows
const words = old.words.map((w) => {
  const d = dict.get(w.id), t = takeById.get(stem(w.audio)); if (!d) { changes.gone.push(w.id); return w; }
  const { glossFull, role, labels, examples, boundParts, ...keep } = w, row = { ...keep, ...fromDictionary(w.id, w) };
  if (!row.boundParts) delete row.boundParts;
  const marks = nfc(w.display) !== d.display ? newMarks(w, d) : null;
  if (marks) { const put = (l) => l && l.map((s, i) => ({ ...s, text: marks[i] })); Object.assign(row, { syllables: put(w.syllables), naturalSyllables: put(w.naturalSyllables), tone: retone(w.tone, marks) }); changes.relabelled.push({ id: w.id, from: w.syllables.map((s) => s.text), to: marks }); }
  const spelled = t && nfc(t.spelled), matches = !spelled || spelled === d.display;
  if (w.gates) {
    const gate = matches ? 'pass' : { outcome: 'fail', reasons: [`recorded as "${spelled}", the entry is now "${d.display}"`] }, was = typeof w.gates.entry === 'string' ? w.gates.entry : w.gates.entry.outcome;
    // Rights that were never recorded in the dictionary were confirmed by the owner when the kit was built: a gate that passed then stays passed unless the spelling moved.
    if (was !== 'unknown') { row.gates = { ...w.gates, entry: gate };
      if (matches && was === 'fail') { const next = decide(row.gates, w.alignStatus); row.inclusion = Object.fromEntries(Object.entries(w.inclusion).map(([k, v]) => [k, next[k] ?? v])); }
      if (JSON.stringify(row.inclusion) !== JSON.stringify(w.inclusion) || (matches ? 'pass' : 'fail') !== was) changes.gates.push({ id: w.id, was, now: matches ? 'pass' : 'fail', before: w.inclusion, after: row.inclusion }); }
  }
  if (!matches) changes.stale.push({ id: w.id, display: d.display, spelled, plays: row.inclusion?.path !== 'excluded' });
  if (t && t.use_state !== 'in_use') changes.takes.push({ id: w.id, display: d.display, why: 'the dictionary has put another take in use since' });
  else if (!matches && takes.some((x) => x.word_id === w.id && x.style === 1 && x.use_state === 'in_use' && x.id !== t.id && PERSON[x.voice] && rightsOf(x) === 'agreed' && nfc(x.spelled) === d.display)) changes.takes.push({ id: w.id, display: d.display, why: `the dictionary holds another released take, recorded under the present spelling; the one that plays was recorded as "${spelled}"` });
  if (!t) changes.takes.push({ id: w.id, display: d.display, why: 'the take that plays is no longer in the dictionary' });
  return row;
});

let processor = null; const audio = async () => (processor ??= await openProcessor(PLATFORM));
const bytesOf = async (id) => id === `pretend-${pretend}` ? fs.readFileSync(at(standins.fileName(pretend))) : (await db.q('select coalesce(raw_audio_data, audio_data) bytes from utterance_takes where utterance_id = $1', [id]))[0].bytes;
const verdicts = new Map(arg('verdicts') ? read(arg('verdicts')).rows.map((r) => [r.utt, r]) : []), seenBefore = new Set(fs.existsSync('tools/kit/left_out.json') ? read('tools/kit/left_out.json').map((x) => x.word) : []), added = [], order = Object.keys(PERSON);
if (pretendTaken) verdicts.set(`pretend-${pretend}`, { verdict: 'pass', heard: '' });
const candidates = new Map(); for (const t of takes) if (t.style === 1 && t.use_state === 'in_use' && !have.has(t.word_id) && dict.has(t.word_id) && PERSON[t.voice]) (candidates.get(t.word_id) ?? candidates.set(t.word_id, []).get(t.word_id)).push(t);
for (const [id, list] of candidates) {
  const d = dict.get(id), t = list.sort((a, b) => order.indexOf(a.voice) - order.indexOf(b.voice)).find((x) => verdicts.get(x.id)?.verdict === 'pass' && rightsOf(x) === 'agreed' && nfc(x.spelled) === d.display);
  if (HELD[id] || !t) { if (HELD[id] || seenBefore.has(id) || verdicts.has(list[0].id)) changes.held++; else changes.waiting.push({ id, display: d.display, gloss: plain(d.definition) ?? plain(d.english_gloss), recorded: day(list[0].recorded_at), spelled: nfc(list[0].spelled) === d.display ? '' : nfc(list[0].spelled) }); continue; }
  const p = await audio(), a = await p.take(t.id, await bytesOf(t.id)); if (a.flags.some((f) => FAULT.has(f))) { changes.held++; continue; }
  const slow = takes.find((x) => x.word_id === id && x.style === 2 && x.use_state === 'in_use' && x.voice === t.voice), obs = slow ? await db.q('select observation_id::text id, syllable_text, start_time_s, end_time_s, coalesce(raw_audio_data, audio_data) bytes from syllable_observations where utterance_id = $1 order by syllable_position', [slow.id]) : [], now = (d.syllables ?? []).map(nfc);
  const whole = obs.length && obs.length === now.length && obs.every((o, i) => nfc(o.syllable_text) === now[i] && o.bytes), cut = whole ? await p.syllables(slow.id, await bytesOf(slow.id), obs.map((o) => ({ id: o.id, bytes: o.bytes, startS: +o.start_time_s, endS: +o.end_time_s }))) : new Map();
  const v = verdicts.get(t.id), info = fromDictionary(id), loose = ['word', 'chunk'].includes(info.role) && !info.labels.length && !GRAMMAR.has(id), put = (key, wav) => { const rel = `audio/${key}.mp3`; toMp3(wav, at(rel)); return rel; }, TONE = { H: 'high', M: 'mid', L: 'low' };
  words.push({ voice: t.voice, person: PERSON[t.voice], id, display: info.display, gloss: info.gloss, category: null, standalone: loose, ...(loose ? {} : { notStandalone: `${info.labels[0] ?? info.role}: not a prompt on its own` }), audio: put(t.id, a.wav), durationS: +a.durationS.toFixed(3), flags: a.flags, repair: a.repair,
    syllables: whole ? obs.map((o, i) => ({ text: now[i], audio: put(o.id, cut.get(o.id).wav), durationS: +cut.get(o.id).durationS.toFixed(3), flags: cut.get(o.id).flags })) : [], naturalSyllables: null, alignStatus: null,
    tone: { pSequence: null, perSyllable: now.map((text, i) => ({ text, written: toneOf(text), pWritten: v.pWritten?.[i] ?? null })), alternative: null, learner: { matchesWritten: true, pWrittenSequence: null, heard: [...v.heard].map((c) => TONE[c]), disagreements: [], highLowSwaps: 0 }, checker: { name: v.checker ?? 'tonecheck', margin: v.margin ?? null, slowTake: !!v.slow } },
    image: null, imageSource: null, imageCheck: null, components: [], gates: null, inclusion: { words: 'included', tone: 'included', path: 'included', pathTone: 'included' }, ...info });
  added.push(id);
}
/** At most 512 pixels a side, WebP quality 82, as the kit's pictures are. cwebp, because not every ffmpeg can write WebP. */
function toWebp(bytes, to) {
  const png = path.join(os.tmpdir(), `kit-${process.pid}.png`), run = (cmd, args, opts) => { const r = spawnSync(cmd, args, opts); if (r.status !== 0) throw new Error(`picture ${to}: ${r.error?.message ?? r.stderr}`); };
  run('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', 'pipe:0', '-vf', 'scale=512:512:force_original_aspect_ratio=decrease', '-frames:v', '1', png], { input: bytes }); run('cwebp', ['-quiet', '-q', '82', png, '-o', to]); fs.rmSync(png, { force: true });
}
// A picture somebody approved for a word that has none. Existing pictures are never replaced.
for (const w of words) if (!w.image && pictured.has(w.id)) {
  const [{ image_data }] = await db.q("select image_data from word_images where word_id = $1 and art_style = 'cartoon' and image_data is not null order by variant_number limit 1", [w.id]), rel = `img/${w.id}.webp`;
  if (!fs.existsSync(at(rel))) { fs.mkdirSync(at('img'), { recursive: true }); toWebp(image_data, at(rel)); }
  Object.assign(w, { image: rel, imageSource: 'approved' }); changes.pictures.push(w.id);
}
processor?.close(); await db.end();
/** Why a recording the dictionary has for this id is not in the kit, for the stand-ins; null when it has none. The gates are those a new word passes above, in that order. */
function waitingFor(id) {
  let left = takes.filter((t) => t.word_id === id); if (!left.length) return null; const gate = (ok) => !(left = left.filter(ok)).length;
  if (gate((t) => t.style === 1)) return 'only a slow take exists, no natural one'; if (gate((t) => t.use_state === 'in_use')) return 'the dictionary has not put its natural take in use';
  if (HELD[id]) return 'the word is held back in tools/kit/rules.mjs'; if (gate((t) => rightsOf(t) === 'agreed')) return 'its release is not agreed';
  if (gate((t) => PERSON[t.voice])) return 'its speaker is not one of the voices in tools/kit/rules.mjs'; if (gate((t) => nfc(t.spelled) === dict.get(id)?.display)) return 'it was recorded under another spelling than the entry has now';
  if (gate((t) => verdicts.has(t.id))) return 'it has no tone verdict yet (give the build one with --verdicts)'; if (gate((t) => verdicts.get(t.id).verdict === 'pass')) return 'its tone verdict is not a pass';
  return 'the audio checks found a fault in it';
}
const standinReview = standins.review(KIT, words, waitingFor);
standins.announce(standinReview);

/** The other two files that carry a word's syllables, for the relabelled words only. */
function relabelOthers(syllables, melodies) {
  for (const { id, to } of changes.relabelled) {
    const m = melodies.words[id];
    if (m?.syl.length === to.length) { m.syl = m.syl.map((s, i) => [to[i], toneOf(to[i]), ...s.slice(2)]); const L = (k) => m.syl.filter((s) => s[1] === k).map((s) => s[4]), H = L('high'), M = L('mid'), B = L('low'); // `clear`, as tools/melodies/build.py works it out
      m.clear = (!H.length || !B.length || Math.min(...H) - Math.max(...B) >= 2) && (!H.length || !M.length || Math.min(...H) > Math.max(...M) - 0.5) && (!M.length || !B.length || Math.min(...M) > Math.max(...B) - 0.5); }
    for (const type of [...syllables.syllables]) for (const clip of [type.canonical, ...type.alternatives]) {
      const text = clip.wordId === id ? to[clip.position] : null; if (!text || text === type.syllable) continue;
      const rest = [type.canonical, ...type.alternatives].filter((c) => c !== clip), home = syllables.syllables.find((t) => t.voice === type.voice && t.syllable === text), moved = { ...clip, toneSupport: null, toneClear: false, notes: [...clip.notes, `filed under ${type.syllable} until its word was respelled`] };
      if (rest.length) Object.assign(type, { canonical: rest[0], alternatives: rest.slice(1), recordings: type.recordings - 1 }); else syllables.syllables.splice(syllables.syllables.indexOf(type), 1);
      if (home) { home.alternatives.push(moved); home.recordings++; } else syllables.syllables.push({ ...type, syllable: text, tone: toneOf(text), recordings: 1, words: 1, canonical: moved, alternatives: [] });
    }
  }
}

// ------------------------------------------------------------------------------------------------ 3 to 5. write, link, check
const FILES = ['content.json', 'syllables.json', 'melodies.json', 'parts.json', 'roles.js', 'examples.json'].map(at), before = new Map([...FILES, IDS, ...(standinReview.retiring.length ? [at('standins.json'), ...standinReview.retiring.map((r) => at(r.entry.file)), ...(REAL ? standins.SCRIPT : [])] : [])].map((f) => [f, fs.existsSync(f) ? fs.readFileSync(f) : null])), write = (f, x, indent = 1) => fs.writeFileSync(f, JSON.stringify(x, null, indent));
// The kit this build is compared with: the newest one kept from before today, or the one it replaces.
fs.mkdirSync(SNAPSHOTS, { recursive: true }); const oldDay = day(old.builtAt), kept = path.join(SNAPSHOTS, `content-${oldDay}.json`);
if (REAL && oldDay < TODAY && !fs.existsSync(kept)) fs.copyFileSync(at('content.json'), kept);
const baseline = path.join(SNAPSHOTS, fs.readdirSync(SNAPSHOTS).filter((f) => /^content-\d{4}-\d\d-\d\d\.json$/.test(f) && f < `content-${TODAY}`).sort().at(-1));
const node = (...args) => { const r = spawnSync(process.execPath, args, { stdio: 'inherit' }); if (r.status !== 0) throw new Error(`${args[0]} failed (${r.status})`); };
try {
  // builtAt moves only when something did: files made from the kit (tools/curriculum) compare it to know whether they are stale.
  const text = JSON.stringify, bare = (l) => text(l.map(({ examples, ...w }) => w)), made = () => ['parts.json', 'examples.json'].map((f) => { const x = fs.existsSync(at(f)) ? read(at(f)) : {}; return text([x.words, x.pieces, x.examples]); }).join(), was = made(), rowsMoved = bare(words) !== bare(old.words);
  const kit = { ...old, builtAt: rowsMoved ? new Date().toISOString() : old.builtAt, builtBy: 'tools/kit/build_kit.mjs', words }, syllables = read(at('syllables.json')), melodies = read(at('melodies.json'));
  write(at('content.json'), kit);
  if (changes.relabelled.length) { relabelOthers(syllables, melodies); write(at('syllables.json'), syllables); write(at('melodies.json'), melodies, 0); }
  node('tools/kit/export_unused.mjs', `--platform=${PLATFORM}`, `--kit=${KIT}`, ...(arg('settings') ? [`--settings=${arg('settings')}`] : []), ...(arg('recut') ? [`--recut=${arg('recut')}`] : []));
  if (!rowsMoved && made() !== was) { kit.builtAt = new Date().toISOString(); for (const f of ['parts.json', 'examples.json']) write(at(f), { ...read(at(f)), kitBuiltAt: kit.builtAt }); }
  const { byWord, examples } = read(at('examples.json')), own = new Map(); for (const e of examples) if (e.audio && e.wordInKit) (own.get(e.wordId) ?? own.set(e.wordId, []).get(e.wordId)).push(e.id);
  // The three best sentences of each word, its own always among them; the whole list is byWord in examples.json.
  for (const w of words) { const all = byWord[w.id] ?? [], mine = own.get(w.id) ?? [], best = all.slice(0, 3); w.examples = mine.length && !best.some((id) => mine.includes(id)) ? [...best.slice(0, 2), mine[0]] : best; }
  write(at('content.json'), kit);
  if (REAL) { const saved = fs.existsSync(IDS) ? read(IDS) : { note: 'Every id the kit has ever had. check_kit.mjs fails when one is missing from the kit and has no reason under removed. Written by build_kit.mjs.', ids: old.words.map((w) => w.id), removed: {} }; saved.ids = [...new Set([...saved.ids, ...words.map((w) => w.id)])]; write(IDS, saved); }
  standins.retire(KIT, standinReview.retiring, { script: REAL });
  node('tools/kit/check_kit.mjs', `--kit=${KIT}`);
} catch (e) {
  for (const [f, was] of before) if (was) fs.writeFileSync(f, was); else fs.rmSync(f, { force: true });
  console.error(`${scrub(e)}\nthe kit's files are as they were before this run${standinReview.retiring.length ? ', stand-ins included: a page that names a retired one has to change first' : ''}`); process.exit(1);
}

// ------------------------------------------------------------------------------------------------ 6 and 7. what is made from it, and the diff
if (REAL) { node('tools/kit/timings.mjs'); node('tools/kit/link_sentences.mjs'); } // timings.json and sentence-links.json; a new sentence has no word timings until tools/aligner has seen it, and timings.mjs says which
if (REAL && !flag('kit-only')) { node('tools/blocks/derive.mjs'); if (fs.existsSync('../kaikki-yoruba/dist/entries.json')) node('tools/blocks/mine.mjs'); node('tools/pages/build.mjs'); } // mine.mjs needs the Wiktionary extract beside this repository
const out = arg('report', REAL ? `plan/kit-rebuild-${TODAY}.md` : path.join(KIT, 'kit-rebuild.md'));
report({ from: baseline, to: at('content.json'), kit: KIT, out, changes, added });
console.log(`${words.length} words (${added.length} new), ${changes.stale.length} recorded under an older spelling, ${changes.takes.length} take decisions, ${changes.waiting.length} recorded words waiting for a tone verdict -> ${out}`);
standins.announce(standinReview); // again, where it cannot scroll away
if (!standinReview.retiring.length) for (const e of standins.readRegistry(KIT).active) console.log(`stand-in still in use: ${e.form} (${e.id}), until ${e.line} of the recording script is recorded`);

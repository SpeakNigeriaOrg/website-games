// Adds recordings that passed the tone checker, and that the games do not have yet, to a content kit.
//
//   node tools/kit/add_recordings.mjs --export=<dir> --verdicts=<json> --meta=<json> [--kit=dev/games/content] [--dry-run]
//
// export:   processAudioArtifacts.mjs --export-dir (yoruba_student_dict_platform; read-only): the conditioned audio.
// verdicts: the tone checker's (tools/tonecheck): per take, pass / unsure / disagrees.
// meta:     { words: { <word_id>: { display, gloss, definition, syllables, pos, labels, bound } }, takes: { <utterance_id>: { word, rights, recorded } } }.
// A take goes in only if it passes, its speaker's release is agreed, it was recorded under the word's present spelling, and the capture
// checks found no fault. Everything else is listed with its reason in tools/kit/left_out.json, the teacher's recording list (kept out of git: the repository is public).
// Words already in the kit are never changed. tools/kit/build_kit.mjs keeps what this added, and can add words itself (--verdicts); it is the way to do it now.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { GRAMMAR, HELD } from './rules.mjs';
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, KIT = arg('kit', 'dev/games/content'), EXPORT = arg('export'), dry = process.argv.includes('--dry-run'), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), nfc = (s) => (s ?? '').normalize('NFC');
const kit = read(path.join(KIT, 'content.json')), ex = read(path.join(EXPORT, 'export.json')), { rows } = read(arg('verdicts')), meta = read(arg('meta')), have = new Set(kit.words.map((w) => w.id));
const FAULT = new Set(['speech_starts_from_silence', 'speech_ends_into_silence', 'more_than_one_utterance', 'clipping']), PERSON = { femi: 'Femi', tolani: 'Tolani', speaker1: 'Dapo' };
const TONE = { H: 'high', M: 'mid', L: 'low' }, take = new Map(ex.entries.filter((e) => e.sourceKind === 'utterance' && !e.error).map((e) => [e.sourceId, e])), added = [], out = [];
const mp3 = (id) => { const rel = `audio/${id}.mp3`, to = path.join(KIT, rel); if (!dry && !fs.existsSync(to)) { const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', path.join(EXPORT, `${id}.wav`), '-c:a', 'libmp3lame', '-q:a', '2', to]); if (r.status !== 0) throw new Error(`${id}: ${r.stderr}`); } return rel; };
for (const v of rows.filter((r) => !have.has(r.word) && PERSON[r.speaker])) {
  const e = take.get(v.utt), t = meta.takes[v.utt], w = meta.words[v.word];
  const why = HELD[v.word] ? `held: ${HELD[v.word]}` : !w ? 'the word is no longer in the dictionary' : v.verdict === 'disagrees' ? `sounds like ${v.heard}, written ${v.written}` : v.verdict !== 'pass' ? 'the tones are not clear enough to be sure' : t?.rights !== 'agreed' ? `release not agreed (${t?.rights ?? 'unknown'})` : nfc(t.recorded) !== nfc(w.display) ? `recorded as ${t.recorded}, now ${w.display}` : !e ? 'no processed audio' : e.flags.find((f) => FAULT.has(f)) ?? null;
  if (why) { out.push({ word: v.word, display: w?.display, speaker: PERSON[v.speaker], why }); continue; }
  const syl = ex.entries.filter((s) => s.sourceKind === 'observation' && s.wordId === v.word && s.speakerId === e.speakerId && !s.error), clips = w.syllables.map((text) => syl.find((s) => nfc(s.syllable) === nfc(text)));
  const loose = !GRAMMAR.has(v.word) && !w.bound && !w.labels?.length && !/^-|-$/.test(w.display) && !/^(prefix|interfix|infix|suffix|pron|particle|name)$/i.test(w.pos ?? '');
  kit.words.push({ voice: t.speaker, person: PERSON[v.speaker], id: v.word, display: nfc(w.display), gloss: w.gloss ?? w.definition ?? '', category: null, standalone: loose, ...(loose ? {} : { notStandalone: 'bound piece, pronoun, particle or labelled' }), audio: mp3(v.utt), durationS: +e.durationS.toFixed(3), flags: e.flags, repair: e.repair?.applied ?? null,
    syllables: clips.every(Boolean) ? clips.map((s) => ({ text: nfc(s.syllable), audio: mp3(s.sourceId), durationS: +s.durationS.toFixed(3), flags: s.flags })) : [], naturalSyllables: null, alignStatus: null,
    tone: { pSequence: null, perSyllable: v.syl.map((text, i) => ({ text, written: TONE[v.written[i]], pWritten: v.pWritten[i] })), alternative: null, learner: { matchesWritten: true, pWrittenSequence: null, heard: [...v.heard].map((c) => TONE[c]), disagreements: [], highLowSwaps: 0 }, checker: { name: 'tonecheck-2', margin: v.margin, slowTake: v.slow } },
    image: null, imageSource: null, imageCheck: null, components: [], gates: null, inclusion: { words: 'included', tone: 'included', path: 'included', pathTone: 'included' } });
  added.push(v.word);
}
if (!dry) { kit.recordingsAddedAt = new Date().toISOString(); fs.writeFileSync(path.join(KIT, 'content.json'), JSON.stringify(kit, null, 1)); fs.writeFileSync(new URL('left_out.json', import.meta.url), JSON.stringify(out, null, 1)); }
console.log(`${added.length} added${dry ? ' (dry run)' : ''}: ${added.join(' ')}`); const n = {}; for (const o of out) { const k = o.why.replace(/^(sounds like|recorded as|release not agreed).*/, '$1 ...'); n[k] = (n[k] ?? 0) + 1; } console.log(`${out.length} left out:`, n);

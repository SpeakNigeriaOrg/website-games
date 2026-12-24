// Stand-in audio: a phrase stitched from the kit's own clips, used until the phrase itself is recorded.
//
//   node tools/kit/standins.mjs                  lists the stand-ins in use and what is wrong with them, if anything
//   node tools/kit/standins.mjs make <id>        builds every candidate join of that entry, keeps the closest to its model, writes the audio
//
// The registry is dev/games/content/standins.json: { about, active: [...], retired: [...] }. To add one, write an entry under
// `active` with id, line, model, reason and candidates, and run `make`; it fills in the rest (the form is copied from the recording script).
//   id          the dictionary entry it stands in for            line   the line of plan/recording_script.json that will replace it
//   model       a kit word with the same shape, which the join is measured against
//   candidates  [[{ word, clip, text, span: [startS, endS] }, ...], ...]   clip: 'audio' (the natural take) or 'syllables.<n>' (a slow syllable)
// It retires itself: build_kit.mjs calls retire() and check_kit.mjs calls problems(). engine/recording.js is how a page asks for one.
// Everything here is measurement. Nobody has listened to a stand-in unless its entry says so.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), RATE = 48000, LEAD = 0.05, FADE = 0.02;
export const SCRIPT = [path.join(ROOT, 'plan/recording_script.json'), path.join(ROOT, 'plan/RECORDING_SCRIPT.md')], NOTE = 'A stitched stand-in is in use until this is recorded.';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), sha = (f) => createHash('sha256').update(fs.readFileSync(f)).digest('hex'), median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1], r3 = (x) => +x.toFixed(3), r1 = (x) => +x.toFixed(1), r2 = (x) => +x.toFixed(2);
const registryFile = (kit) => path.join(kit, 'standins.json');
export const readRegistry = (kit) => (fs.existsSync(registryFile(kit)) ? read(registryFile(kit)) : { active: [], retired: [] });
const writeRegistry = (kit, reg) => fs.writeFileSync(registryFile(kit), `${JSON.stringify(reg, null, 1)}\n`);
export const fileName = (id) => `audio/standin-${id}.mp3`;
const clipOf = (word, clip) => (clip === 'audio' ? word?.audio : word?.syllables[+clip.split('.')[1]]?.audio);

// ------------------------------------------------------------------------------------------------ sound
function decode(file) { const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', 'pipe:1'], { maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`ffmpeg: ${r.error?.message ?? r.stderr}`); return new Float32Array(new Uint8Array(r.stdout).buffer); }
/** Every 2.5 ms: level, level below about 900 Hz (a vowel, not the hiss of ṣ), and pitch by normalised autocorrelation, 70 to 400 Hz. */
function track(x) {
  const y = new Float32Array(x.length), a = 1 - Math.exp(-2 * Math.PI * 900 / RATE), W = 1920, out = []; let p = 0, q = 0; for (let i = 0; i < x.length; i++) { p += a * (x[i] - p); q += a * (p - q); y[i] = q; }
  for (let c = 0; c < x.length; c += 120) {
    const s = Math.max(0, Math.min(x.length - W - 690, c - W / 2)); let e = 0, l = 0, n = 0; for (let i = Math.max(0, c - 240); i < Math.min(x.length, c + 240); i++) { e += x[i] ** 2; l += y[i] ** 2; n++; }
    const v = []; let best = 0; for (let L = 119; L <= 687; L++) { let m = 0, g = 0, k = 0; for (let i = 0; i < W; i += 4) { const u = y[s + i], w = y[s + i + L]; m += u * w; g += u * u; k += w * w; } v[L] = m / Math.sqrt(g * k + 1e-12); if (v[L] > best) best = v[L]; }
    let L = 120; while (L < 686 && !(v[L] > best * 0.9 && v[L] >= v[L - 1] && v[L] >= v[L + 1])) L++;
    const d = v[L - 1] - 2 * v[L] + v[L + 1], off = d ? 0.5 * (v[L - 1] - v[L + 1]) / d : 0; out.push({ t: c / RATE, db: 10 * Math.log10(e / n + 1e-10), low: 10 * Math.log10(l / n + 1e-10), hz: best > 0.8 ? RATE / (L + off) : null });
  }
  return out;
}
/** The two vowels of a two-syllable phrase whose second syllable begins with a voiceless consonant: each is the stretch within 8 dB of its own loudest moment (low band). */
function measure(x) {
  const f = track(x), run = (from, to = f.length) => { let top = from; for (let i = from; i < to; i++) if (f[i].low > f[top].low) top = i; let a = top, b = top; while (a > from && f[a - 1].low >= f[top].low - 8) a--; while (b < f.length - 1 && f[b + 1].low >= f[top].low - 8) b++; return [a, b]; };
  const first = f.findIndex((v) => v.low > Math.max(...f.map((z) => z.low)) - 12), one = run(first, first + 60), two = run(one[1] + 24), slice = ([a, b]) => f.slice(a, b + 1);
  const pitch = (l) => median(l.map((v) => v.hz).filter(Boolean)), level = (l) => 10 * Math.log10(l.reduce((s, v) => s + 10 ** (v.db / 10), 0) / l.length), A = slice(one), B = slice(two), st = (a, b) => 12 * Math.log2(b / a);
  return { at: [f[one[0]].t, f[one[1]].t, f[two[0]].t, f[two[1]].t], firstVowelS: f[one[1]].t - f[one[0]].t, gapS: f[two[0]].t - f[one[1]].t, firstVowelHz: pitch(A), secondVowelHz: pitch(B), pitchStepSemitones: st(pitch(A), pitch(B)), pitchStepAtJoinSemitones: st(pitch(A.slice(-16)), pitch(B.slice(0, 16))), firstVowelDb: level(A), secondVowelDb: level(B) };
}
const neat = (m) => ({ firstVowelS: r3(m.firstVowelS), gapS: r3(m.gapS), firstVowelHz: r1(m.firstVowelHz), secondVowelHz: r1(m.secondVowelHz), pitchStepSemitones: r2(m.pitchStepSemitones), pitchStepAtJoinSemitones: r2(m.pitchStepAtJoinSemitones), firstVowelDb: r1(m.firstVowelDb), secondVowelDb: r1(m.secondVowelDb) });
/** How far a join is from its model; 1 is about what one person varies by between two sayings (stitch-bench.md puts the pitch step at 0.3 to 0.6 semitones). */
const distance = (m, o) => Math.abs(m.firstVowelS - o.firstVowelS) / 0.02 + Math.abs(m.gapS - o.gapS) / 0.02 + Math.abs(m.pitchStepSemitones - o.pitchStepSemitones) / 0.5 + Math.abs(m.pitchStepAtJoinSemitones - o.pitchStepAtJoinSemitones) / 0.5 + Math.abs(m.firstVowelDb - o.firstVowelDb) / 2;
/** The clips one after another, each over the last 20 ms of the one before (equal power), in after a short silence and out to nothing. */
function join(pieces) {
  const n = Math.round(FADE * RATE), lead = Math.round(LEAD * RATE), out = new Float32Array(lead + pieces.reduce((s, p) => s + p.length - n, n)); let at = lead;
  for (const [i, p] of pieces.entries()) { for (let k = 0; k < p.length; k++) { const up = Math.min(1, k / n), down = Math.min(1, (p.length - 1 - k) / n); out[at + k] += p[k] * Math.sin(up * Math.PI / 2) * Math.sin(down * Math.PI / 2); } at += p.length - n; if (i === pieces.length - 1) break; }
  return out;
}
/** The largest sample-to-sample jump within 15 ms of the join, against the largest anywhere else in the phrase: over 1 would be a click. */
function clickRatio(x, joinS) { let near = 0, far = 0; const c = joinS * RATE; for (let i = 1; i < x.length; i++) { const d = Math.abs(x[i] - x[i - 1]); if (Math.abs(i - c) < 0.015 * RATE) near = Math.max(near, d); else far = Math.max(far, d); } return near / far; }

export function make(id, kit = path.join(ROOT, 'dev/games/content')) {
  const reg = readRegistry(kit), entry = reg.active.find((e) => e.id === id); if (!entry) throw new Error(`no active entry ${id} in ${registryFile(kit)}`);
  const words = new Map(read(path.join(kit, 'content.json')).words.map((w) => [w.id, w])), line = read(SCRIPT[0]).lines.find((l) => l.line === entry.line);
  if (line?.entryId !== id) throw new Error(`${entry.line} of the recording script is not for ${id}`); if (words.has(id)) throw new Error(`the kit has a real recording of ${id}`);
  const cut = (p) => { const x = decode(path.join(kit, clipOf(words.get(p.word), p.clip))); return x.slice(Math.round(p.span[0] * RATE), Math.round(p.span[1] * RATE)); }, model = measure(decode(path.join(kit, words.get(entry.model).audio)));
  const tried = entry.candidates.map((parts) => {
    const pieces = parts.map(cut); let x = join(pieces); const gainDb = r2(model.firstVowelDb - measure(x).firstVowelDb); pieces[0] = pieces[0].map((v) => v * 10 ** (gainDb / 20)); x = join(pieces);
    const m = measure(x), joinS = LEAD + pieces[0].length / RATE - FADE / 2; return { parts, gainDb, x, m, distance: distance(m, model), joinS, click: clickRatio(x, joinS) };
  }), best = tried.reduce((a, b) => (b.distance < a.distance ? b : a)), file = fileName(id), to = path.join(kit, file);
  const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-q:a', '2', to], { input: Buffer.from(best.x.buffer) }); if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
  const shipped = decode(to), m = measure(shipped);
  Object.assign(entry, { form: line.text.normalize('NFC'), file, sha256: sha(to), madeOn: new Date().toISOString().slice(0, 10), heardByAnyone: false,
    parts: best.parts.map((p, i) => { const f = clipOf(words.get(p.word), p.clip); return { ...p, file: f, sha256: sha(path.join(kit, f)), gainDb: i ? 0 : best.gainDb }; }), join: { crossfadeS: FADE, atS: r3(best.joinS), jumpAgainstRest: r2(clickRatio(shipped, best.joinS)) }, durationS: r3(shipped.length / RATE),
    measured: { model: neat(model), standIn: neat(m), distance: r2(distance(m, model)) }, tried: tried.map((t) => ({ first: `${t.parts[0].word} ${t.parts[0].clip}`, gainDb: t.gainDb, distance: r2(t.distance), ...neat(t.m) })) });
  writeRegistry(kit, reg); setNote(entry.line, true); return entry;
}

// ------------------------------------------------------------------------------------------------ the recording script's note, in both files
/** [json, md]: whether each copy of the line carries the note. */
function noted(line) { const [j, m] = SCRIPT.map((f) => fs.readFileSync(f, 'utf8')); return [!!JSON.parse(j).lines.find((l) => l.line === line)?.note?.includes(NOTE), !!m.split('\n').find((l) => l.startsWith(`| ${line} |`))?.includes(NOTE)]; }
/** Text edits, so nothing else in either file moves. */
export function setNote(line, on) {
  const put = (s) => { const bare = s.replace(NOTE, '').trim(); return on ? `${bare} ${NOTE}`.trim() : bare; }, [j, m] = SCRIPT.map((f) => fs.readFileSync(f, 'utf8'));
  const at = j.indexOf(`"line": "${line}"`), end = j.indexOf('"line": "', at + 9), block = j.slice(at, end < 0 ? undefined : end), next = block.replace(/("note": )("(?:[^"\\]|\\.)*"|null)/, (_, k, v) => k + JSON.stringify(put(JSON.parse(v) ?? '')));
  const rows = m.split('\n'), i = rows.findIndex((l) => l.startsWith(`| ${line} |`)); if (at < 0 || i < 0 || !/"note": /.test(block)) throw new Error(`${line} has no note field in the recording script`);
  const cells = rows[i].split(' | '), last = cells.pop().replace(/\s*\|$/, ''); rows[i] = [...cells, `${put(last)} |`].join(' | ');
  if (next !== block) fs.writeFileSync(SCRIPT[0], j.slice(0, at) + next + j.slice(at + block.length)); if (rows.join('\n') !== m) fs.writeFileSync(SCRIPT[1], rows.join('\n'));
}

// ------------------------------------------------------------------------------------------------ retiring, and checking
/** Which active stand-ins are finished with. One retires only when the kit itself carries the real recording; until then it keeps playing.
 * kitWords: the rows of the kit being built. waitingFor(id): why a recording the dictionary has is not in the kit yet, or null when it has none.
 * -> { retiring: [{ entry, recording }], waiting: [{ entry, why }] } */
export function review(kit, kitWords, waitingFor = () => null) {
  const rows = new Map(kitWords.map((w) => [w.id, w])), retiring = [], waiting = [];
  for (const entry of readRegistry(kit).active) { const row = rows.get(entry.id), why = row?.audio ? null : waitingFor(entry.id); if (row?.audio) retiring.push({ entry, recording: row.audio }); else if (why) waiting.push({ entry, why }); }
  return { retiring, waiting };
}
/** Takes them out of use: off the active list, audio deleted, the script's note removed (script: false for a kit that is not the real one). */
export function retire(kit, retiring, { script = true } = {}) {
  if (!retiring.length) return; const reg = readRegistry(kit), gone = new Set(retiring.map((r) => r.entry.id));
  reg.active = reg.active.filter((e) => !gone.has(e.id)); reg.retired = [...(reg.retired ?? []), ...retiring.map(({ entry, recording }) => ({ ...entry, retiredOn: new Date().toISOString().slice(0, 10), replacedBy: recording }))]; writeRegistry(kit, reg);
  for (const { entry } of retiring) { fs.rmSync(path.join(kit, entry.file), { force: true }); if (script) setNote(entry.line, false); }
}
export const announce = ({ retiring, waiting }) => { const bar = '!'.repeat(100);
  for (const { entry, recording } of retiring) console.log(`${bar}\nSTAND-IN RETIRED: ${entry.form} (${entry.id}, ${entry.line}). The kit now carries the real recording, ${recording}; ${entry.file} is no longer shipped.\n${bar}`);
  for (const { entry, why } of waiting) console.log(`${bar}\nSTAND-IN STILL PLAYING: ${entry.form} (${entry.id}, ${entry.line}). A real recording exists and is waiting: ${why}.\n${bar}`); };

/** [[what is wrong, [where, ...]], ...] for check_kit.mjs. games: the folder whose pages are searched. script: also compare plan/recording_script. */
export function problems(kit, { games = path.dirname(path.resolve(kit)), script = true } = {}) {
  const reg = readRegistry(kit), words = new Map(read(path.join(kit, 'content.json')).words.map((w) => [w.id, w])), { active } = reg, has = (f) => !!f && fs.existsSync(path.join(kit, f)), files = new Set(active.map((e) => e.file)), stale = [], inKitFiles = [], silent = [];
  const walk = (dir) => { for (const d of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, d.name); if (d.isDirectory()) { if (!['audio', 'img', 'node_modules', 'art', 'shots'].includes(d.name)) walk(f); } else if (/\.(html|m?js|json|css)$/.test(d.name) && path.resolve(f) !== path.resolve(registryFile(kit))) {
    const text = fs.readFileSync(f, 'utf8'), named = [...new Set(text.match(/standin-[\w-]+\.mp3/g) ?? [])]; for (const [, id] of text.matchAll(/recordingOf\(\s*['"]([\w-]+)['"]/g)) if (!words.get(id)?.audio && !active.some((e) => e.id === id)) silent.push(`${path.relative(games, f)}>${id}`);
    for (const n of named) { if (path.resolve(f).startsWith(path.resolve(kit) + path.sep)) inKitFiles.push(`${path.relative(games, f)}>${n}`); else if (!files.has(`audio/${n}`)) stale.push(`${path.relative(games, f)}>${n}`); } } } }; walk(games);
  const lines = script ? new Map(read(SCRIPT[0]).lines.map((l) => [l.line, l])) : null;
  return [
    [active.filter((e) => words.has(e.id)).map((e) => e.id), 'a stand-in for a word the kit has a recording of (run build_kit.mjs)'],
    [active.filter((e) => !e.sha256 || e.file !== fileName(e.id) || !has(e.file) || sha(path.join(kit, e.file)) !== e.sha256).map((e) => e.id), 'a stand-in whose audio is missing or is not what its entry describes (run standins.mjs make <id>)'],
    [active.flatMap((e) => (e.parts ?? []).filter((p) => clipOf(words.get(p.word), p.clip) !== p.file || !has(p.file) || sha(path.join(kit, p.file)) !== p.sha256).map((p) => `${e.id}>${p.word}`)), 'a clip a stand-in was made from has changed (look at its spans, then run standins.mjs make <id>)'],
    [fs.readdirSync(path.join(kit, 'audio')).filter((f) => f.startsWith('standin-') && !files.has(`audio/${f}`)), 'stand-in audio no active entry owns'],
    [stale, 'a page or game points at a stand-in that has been retired (ask engine/recording.js by id instead)'],
    [silent, 'a page asks for a phrase that has neither a recording nor a stand-in'],
    [inKitFiles, 'a kit file lists a stand-in as if it were a recording'],
    ...(lines ? [[active.filter((e) => e.form !== e.form?.normalize('NFC') || lines.get(e.line)?.entryId !== e.id || lines.get(e.line)?.text !== e.form).map((e) => e.id), 'a stand-in whose form is not the recording script\'s'],
      [[...active.map((e) => [e, true]), ...(reg.retired ?? []).filter((e) => !active.some((a) => a.id === e.id)).map((e) => [e, false])].filter(([e, on]) => noted(e.line).some((n) => n !== on)).map(([e]) => e.line), 'the recording script\'s note about a stand-in is missing, left over, or differs between its two files']] : []),
  ];
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const [, , cmd, id] = process.argv, kit = path.join(ROOT, 'dev/games/content');
  if (cmd === 'make') { const e = make(id, kit); console.log(`${e.form} -> ${e.file}, ${e.durationS} s, distance ${e.measured.distance}`); console.table([{ first: 'model', ...e.measured.model }, ...e.tried, { first: 'shipped', distance: e.measured.distance, ...e.measured.standIn }]); }
  else { for (const e of readRegistry(kit).active) console.log(`${e.form} (${e.id}) until ${e.line} is recorded: ${e.reason}`); const bad = problems(kit).filter(([l]) => l.length); for (const [l, t] of bad) console.log(`FAIL ${t}: ${l.join(' ')}`); process.exit(bad.length ? 1 : 0); }
}

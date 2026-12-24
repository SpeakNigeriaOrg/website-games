// The kit's audio processing, for a take or an example the kit does not have yet. Same chain as every file already in
// content/audio: ffmpeg decode to mono 48 kHz, whole-take repair, trim at the two ends, fades and -20 LUFS, mp3.
//
// The processor itself (shared/src/audioConditioning.ts and audio-repair/) belongs to the dictionary platform. It is used from
// the platform checkout when that has it; when the checkout is behind, the files are read out of its origin/main with
// `git archive` into a temporary folder and compiled there, so the platform repository is never touched. Ported from the
// platform's scripts/processAudioArtifacts.mjs (processor version 6): conditionTake, syllableClips.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

const RATE = 48000, CUT_MOVED_FLAG_MS = 50;
const sh = (cmd, args, opts = {}) => { const r = spawnSync(cmd, args, { maxBuffer: 1 << 28, ...opts }); if (r.error || r.status !== 0) throw new Error(`${cmd}: ${r.error?.message ?? String(r.stderr).slice(0, 300)}`); return r.stdout; };

/** { conditioning, repairDir }: from the checkout, else from its origin/main. */
function processorFiles(platform) {
  const has = (root) => ['shared/dist/audioConditioning.js', 'audio-repair/audio_repair.py'].every((f) => fs.existsSync(path.join(root, f)));
  if (has(platform)) return platform;
  const sha = String(sh('git', ['-C', platform, 'rev-parse', '--short=12', 'origin/main'])).trim(), dir = path.join(os.tmpdir(), `kit-processor-${sha}`);
  if (has(dir)) return dir;
  fs.mkdirSync(dir, { recursive: true });
  sh('tar', ['-x', '-C', dir], { input: sh('git', ['-C', platform, 'archive', 'origin/main', 'shared', 'audio-repair']) });
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}\n');
  spawnSync(process.execPath, [path.join(platform, 'node_modules/typescript/bin/tsc'), '-p', path.join(dir, 'shared/tsconfig.json')]); // type complaints about missing @types do not matter; the output does
  if (!has(dir)) throw new Error('the audio processor could not be prepared from the platform\'s origin/main');
  console.log(`audio processor: read from the platform's origin/main (${sha}), as its checkout is behind`);
  return dir;
}

function startRepair(dir) {
  const child = spawn('uv', ['run', '--project', dir, 'python', path.join(dir, 'audio_repair.py'), 'serve'], { stdio: ['pipe', 'pipe', 'ignore'] });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator](), exited = new Promise((_, no) => { child.on('exit', (code) => no(new Error(`audio repair exited (${code})`))); child.on('error', no); }); exited.catch(() => {});
  const next = async () => { const { value, done } = await Promise.race([lines.next(), exited]); if (done) throw new Error('audio repair closed'); return JSON.parse(value); };
  return next().then((ready) => { if (!ready.ready) throw new Error('audio repair did not start'); return { chain: ready.settings?.chain ?? [], async repair(input, output) { child.stdin.write(`${JSON.stringify({ in: input, out: output })}\n`); const r = await next(); if (r.error) throw new Error(`audio repair: ${r.error}`); return r; }, close: () => child.stdin.end() }; });
}

/** A stretch that sounds like a voice, not a thump or click: periodic at 70 to 400 Hz, and crossing zero as often as a voice does. */
function voiceLike(s, a, b) {
  if (b - a < 0.03 * RATE) return false; let zc = 0; for (let i = a + 1; i < b; i++) if ((s[i - 1] < 0) !== (s[i] < 0)) zc++;
  if (zc / 2 / ((b - a) / RATE) < 100) return false;
  const W = Math.min(b - a, 2400); let best = 0, lag = 0;
  for (let L = 40; L <= 700; L++) { let x = 0, e0 = 0, e1 = 0; for (let i = 0; i < W && a + i + L < s.length; i++) { x += s[a + i] * s[a + i + L]; e0 += s[a + i] ** 2; e1 += s[a + i + L] ** 2; } const r = x / Math.sqrt(e0 * e1 + 1e-12); if (r > best + 0.02) { best = r; lag = L; } }
  return best >= 0.7 && lag >= RATE / 400 && lag <= RATE / 70;
}

/** Opens the processor. repair: false exports without the whole-take repair (a listening comparison, never the kit). */
export async function openProcessor(platform, { repair: wantRepair = true } = {}) {
  const root = processorFiles(platform), c = await import(pathToFileURL(path.join(root, 'shared/dist/audioConditioning.js')).href);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-audio-')), repair = wantRepair ? await startRepair(path.join(root, 'audio-repair')) : null;
  const decode = (id, bytes) => { const src = path.join(tmp, `${id}.src`), wav = path.join(tmp, `${id}.wav`); fs.writeFileSync(src, bytes);
    sh('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', src, '-map', '0:a:0', '-vn', '-ac', '1', '-ar', String(RATE), '-c:a', 'pcm_s16le', wav]); return { wav, raw: c.decodePcm16Wav(new Uint8Array(fs.readFileSync(wav))).samples }; };
  /** The raw take and the repaired one; a repair that changed the length is not used. */
  const repaired = async (id, bytes) => { const { wav, raw } = decode(id, bytes); let samples = raw, report = null;
    if (repair) { const fixed = path.join(tmp, `${id}.repaired.wav`), r = await repair.repair(wav, fixed), got = c.decodePcm16Wav(new Uint8Array(fs.readFileSync(fixed))).samples; if (got.length === raw.length) { samples = got; report = r; } }
    return { raw, samples, report }; };
  const save = (id, samples) => { const out = path.join(tmp, `${id}.out.wav`); fs.writeFileSync(out, Buffer.from(c.encodePcm16Wav(samples, RATE))); return out; };
  const moved = (a, b) => Math.max(Math.abs(a.cutStart - b.cutStart), Math.abs(a.cutEnd - b.cutEnd)) / RATE * 1000 > CUT_MOVED_FLAG_MS;
  const repairFlags = (report, far) => (!report ? [] : [...(report.applied === null ? ['repair_rejected'] : report.applied !== repair.chain[0] ? ['repair_reduced'] : []), ...(far ? ['repair_moved_cut'] : [])]);
  return {
    repairing: !!repair,
    /** One natural take of a word. -> { wav, durationS, flags, repair } */
    async take(id, bytes) {
      const P = c.CONDITIONING_PROFILES.word, { raw, samples, report } = await repaired(id, bytes), r = c.conditionForDelivery(samples, RATE, P, raw);
      const cap = c.checkCapture(raw, RATE, P, { singleUtterance: true, maxDurationS: 8 }), far = report && moved(c.findSpeechBounds(samples, RATE, P), r.bounds);
      return { wav: save(id, r.samples), durationS: r.samples.length / RATE, flags: [...new Set([...r.flags, ...repairFlags(report, far), ...cap.issues])], repair: report?.applied ?? null };
    },
    /** The syllable clips of one slow take. clips: [{ id, bytes, startS, endS }]. -> Map(id -> { wav, durationS, flags }) */
    async syllables(id, bytes, clips) {
      const P = c.CONDITIONING_PROFILES.syllable, { raw, samples, report } = await repaired(id, bytes), at = clips.map((s) => [Math.round(s.startS * RATE), Math.round(s.endS * RATE)]);
      const cuts = c.cutSyllablesFromTake(raw, RATE, at), after = c.cutSyllablesFromTake(samples, RATE, at), out = new Map();
      for (const [i, s] of clips.entries()) {
        const own = decode(s.id, s.bytes).raw, cut = cuts[i], start = cut?.interval[0] ?? -1; let x = 0, a = 0, b = 0;
        if (cut && start >= 0 && start + own.length <= raw.length) for (let k = 0; k < own.length; k++) { x += own[k] * raw[start + k]; a += own[k] ** 2; b += raw[start + k] ** 2; }
        const same = a > 0 && b > 0 && x / Math.sqrt(a * b) >= 0.99, r = same ? c.conditionSyllableCut(samples, RATE, cut, P) : c.conditionWithoutTrim(own, RATE, P); // the clip is that stretch of the take, or it is kept whole
        out.set(s.id, { wav: save(s.id, r.samples), durationS: r.samples.length / RATE, flags: [...new Set([...r.flags, ...(same ? repairFlags(report, moved(after[i].bounds, cut.bounds)) : [])])] });
      }
      return out;
    },
    /** One example sentence. The word profile sets aside a short burst at the very start of a recording as a record-button thump.
     * Measured on 320 of them (2026-12-22): 126 have one, and nearly all are a 20-60 Hz thump. Two are voiced in the range of a
     * voice and sit 40 ms before the rest: a soft first syllable ahead of a stop (Mo gbà á). For those the edges are found on a
     * copy with the gap filled, so nothing is cut. */
    async sentence(id, bytes) {
      const P = c.CONDITIONING_PROFILES.word, { raw, samples, report } = await repaired(id, bytes), b0 = c.findSpeechBounds(raw, RATE, P), extra = []; let boundsFrom = raw;
      if (b0.startTransient && voiceLike(raw, b0.startTransient[0], b0.startTransient[1]) && b0.detectedStart - b0.startTransient[1] <= 0.15 * RATE) {
        boundsFrom = Float32Array.from(raw); const [a, z] = b0.startTransient; for (let k = a; k < b0.detectedStart; k++) boundsFrom[k] = raw[b0.detectedStart + (k - a)];
        if (c.findSpeechBounds(boundsFrom, RATE, P).cutStart > a) { boundsFrom = raw; extra.push('soft_first_sound_may_be_cut'); } else extra.push('soft_first_sound_kept');
      }
      const r = c.conditionForDelivery(samples, RATE, P, boundsFrom), cap = c.checkCapture(raw, RATE, P, { maxDurationS: 20 });
      return { wav: save(id, r.samples), durationS: r.samples.length / RATE, flags: [...new Set([...r.flags, ...cap.issues, ...extra])], repair: report?.applied ?? null, lufs: r.loudnessAfter?.lufs ?? null, longestPauseS: cap.longestPauseS };
    },
    close() { repair?.close(); fs.rmSync(tmp, { recursive: true, force: true }); },
  };
}

/** wav -> the kit's mp3 (quality 2, mono 48 kHz). Never overwrites: a file already there is the kit's. */
export function toMp3(wav, to) { if (fs.existsSync(to)) return false; sh('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-i', wav, '-c:a', 'libmp3lame', '-q:a', '2', to]); return true; }

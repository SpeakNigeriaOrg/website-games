// An automatic check of every stretch of audio Sticker Studio joins into a sentence: nobody has to listen to 380 sentences.
// For each word: the stretch engine/sentence.js will play (the aligned span with 40 ms before and 80 ms after; the whole
// trimmed clip when there is no aligned span; ń's hand-measured stretch), the level at both cut points relative to the
// loudest 10 ms inside (a cut through speech shows as a high level), the loudest sound left outside the stretch, and the
// stretch's average level (so one quiet word inside a sentence shows up).
//   node dev/games/studio/check_spans.mjs          (from the repo root; needs ffmpeg)
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
import { WHO, DOES, IS, STOP } from './fit.js';
const root = new URL('../content/', import.meta.url), kit = JSON.parse(fs.readFileSync(new URL('content.json', root), 'utf8')), PRE = 0.04, POST = 0.08, SR = 16000, rows = [];
for (const x of [...WHO.map((p) => ({ ...p, role: 'subject' })), ...DOES.map((d) => ({ ...d, role: 'verb' })), { id: IS, role: 'ń' }, { id: STOP.id, role: 'má' }]) {
  const w = kit.words.find((q) => q.id === x.id); if (!w) { rows.push({ id: x.id, missing: true }); continue; }
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', new URL(w.audio, root).pathname, '-ac', '1', '-ar', SR, '-f', 's16le', '-'], { maxBuffer: 1e8 });
  const pcm = new Int16Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length / 2), dur = pcm.length / SR, win = 0.01 * SR, db = [];
  for (let i = 0; i + win <= pcm.length; i += win) { let s = 0; for (let j = 0; j < win; j++) s += (pcm[i + j] / 32768) ** 2; db.push(10 * Math.log10(s / win + 1e-10)); }
  const s = w.naturalSyllables, how = x.id === IS ? 'hand' : s?.length && w.alignStatus === 'ok' ? 'aligned' : 'whole clip';
  const [a, b] = how === 'hand' ? [0.5, 0.84] : how === 'aligned' ? [Math.max(0, s[0].startS - PRE), Math.min(dur, s.at(-1).endS + POST)] : [0, dur];
  const at = (t) => db[Math.min(db.length - 1, Math.max(0, Math.round(t / 0.01)))], inside = db.slice(Math.round(a * 100), Math.round(b * 100)), peak = Math.max(...inside), outside = [...db.slice(0, Math.round(a * 100)), ...db.slice(Math.round(b * 100))];
  rows.push({ id: x.id, display: w.display, role: x.role, voice: w.person, how, from: +a.toFixed(2), to: +b.toFixed(2), startDb: Math.round(at(a) - peak), endDb: Math.round(at(b - 0.01) - peak), outsideDb: outside.length ? Math.round(Math.max(...outside) - peak) : null, level: +(10 * Math.log10(inside.reduce((q, d) => q + 10 ** (d / 10), 0) / inside.length)).toFixed(1) });
}
console.table(rows);
const ok = rows.filter((r) => !r.missing), lv = ok.map((r) => r.level).sort((p, q) => p - q), med = lv[Math.floor(lv.length / 2)];
console.log(`${ok.length} words, ${rows.length - ok.length} missing; voices: ${[...new Set(ok.map((r) => r.voice))]}; aligned ${ok.filter((r) => r.how === 'aligned').length}, whole clip ${ok.filter((r) => r.how === 'whole clip').length}`);
console.log(`cut points at least 20 dB under the stretch's peak: start ${ok.filter((r) => r.startDb <= -20).length}/${ok.length}, end ${ok.filter((r) => r.endDb <= -20).length}/${ok.length}`);
console.log('start above -30 dB (a hissing first sound, or a cut):', ok.filter((r) => r.startDb > -30).map((r) => `${r.display} ${r.startDb}`).join(', ') || 'none');
console.log('louder sound left outside the stretch (another utterance in the take):', ok.filter((r) => r.outsideDb !== null && r.outsideDb > -6).map((r) => `${r.display} ${r.outsideDb}`).join(', ') || 'none');
console.log(`level: median ${med} dB; more than 3 dB from it:`, ok.filter((r) => Math.abs(r.level - med) > 3).map((r) => `${r.display} ${(r.level - med).toFixed(1)}`).join(', ') || 'none');

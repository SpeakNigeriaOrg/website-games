// The sentences of Okada Dash: every recorded sentence we hold that says the name of something a shop in the game sells. The point of the game is to catch one known word in
// running speech, so each word should come in as many different sentences as there are.
//   node tools/okada_lines.mjs            says what it would take, word by word, and what it leaves out and why
//   node tools/okada_lines.mjs --write    writes dev/games/okada/sentences.json and the recordings in dev/games/okada/audio/
// From OpenSLR 86 (https://www.openslr.org/86/, CC BY-SA 4.0): needs line_index_*.tsv and yo_ng_*.zip, in SLR (~/Dev/tonecheck-models/slr86, features/). From our own speakers: content/examples.json.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { IDS, apart } from '../dev/games/okada/fit.js';
const ROOT = path.resolve(import.meta.dirname, '..'), OK = ROOT + '/dev/games/okada/', HOME = os.homedir() + '/Dev/tonecheck-models/', SLR = process.env.SLR ?? HOME + 'slr86/', MOST = 5.2, write = process.argv.includes('--write');
// voice: 'm' the lower voices, 'f' the higher ones (the passenger who says it is chosen by this)
/** Left out by hand, by a piece of the sentence: [piece, why] */
const OUT = [['ìwọ̀n ẹsẹ̀ bàtà', 'feet and inches, not shoes'], ['lọ́nà ọ̀run', 'the gates of heaven'], ['ara ilẹ̀kùn', 'hinges'], ['l’áyé àtijó', 'weapons of war'], ['ẹ̀rọ ìlọṣọ', 'a machine'], ['bọ́ aṣọ', 'undressing'], ['dípò rẹ̀', 'what he does not like comes first'], ['aago mẹ́wàá', 'ten o’clock, not a clock'], ['mọ́tò bàba', 'children play with the car key'], ['ìdun', 'bedbugs'], ['ìṣẹ̀lẹ̀', 'something happened on a bed'], ['dùn-ún jẹ', 'a saying inside a sentence'], ['iyán', 'two foods are offered'], ['ìjọ́sìn', 'the same sentence in another spelling'], ['àgbantara', 'hard to follow'], ['ọmọ ìkókó', 'an abandoned baby'], ['ti fò ẹ́', 'not clear']];
const nfc = (s) => s.normalize('NFC'), low = (s) => nfc(s).toLowerCase().replace(/[’‘]/g, "'"), words = (s) => low(s).split(/[^\p{L}\p{M}]+/u).filter(Boolean), has = (s, w) => { const a = words(s), b = words(w); return a.some((_, i) => b.every((q, j) => a[i + j] === q)); };
const kit = JSON.parse(fs.readFileSync(ROOT + '/dev/games/content/content.json')).words, SHOP = IDS.map((id) => kit.find((w) => w.id === id)).filter(Boolean), old = JSON.parse(fs.readFileSync(OK + 'sentences.json')).sentences;
const plain = (s) => s.normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').replace(/[^\p{L}\u0323]+/gu, ' ').trim().toLowerCase();
const all = []; for (const g of ['female', 'male']) for (const l of fs.readFileSync(HOME + `features/line_index_${g}.tsv`, 'utf8').split('\n')) { const p = l.split('\t').map((x) => x.trim()).filter(Boolean); if (p.length > 1) all.push({ src: p[0], yo: nfc(p.at(-1)), voice: g[0] }); }
const ex = JSON.parse(fs.readFileSync(ROOT + '/dev/games/content/examples.json')).examples; for (const x of Array.isArray(ex) ? ex : Object.values(ex)) if (x.audio && x.kind === 'sentence') all.push({ src: x.id, yo: nfc(x.display), voice: x.person === 'Tolani' ? 'f' : 'm', kit: x.audio, sec: x.durationS });
const take = [], left = []; for (const s of all) {
  const in_ = SHOP.filter((w) => has(s.yo, w.display)); if (!in_.length) continue; const why = /\[(snap|abrupt|external|hesitation)\]/.test(s.yo) ? 'a noise in the recording' : OUT.find(([p]) => low(s.yo).includes(low(p)))?.[1] ?? (in_.length > 1 ? 'names two things that are sold' : words(s.yo).length > 11 ? 'too long' : '');
  s.yo = s.yo.replace(/\[\w+\]\s*/g, '').trim(); if (why) { left.push([s, why]); continue; } take.push({ ...s, word: nfc(in_[0].display) });
}
for (const s of old) if (!take.some((t) => t.src === s.src) && !left.some(([t]) => t.src === s.src)) take.push(s); // the ones chosen before (also the calls to drive slowly)
// ---- the recordings: speech only, as loud as one another
const af = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.12,areverse', out = [], lists = {};
for (const s of take) {
  if (!s.kit && write) { const f = OK + `audio/${s.src}.mp3`; if (!fs.existsSync(f)) { const z = SLR + (s.src.startsWith('yof') ? 'female.zip' : 'male.zip'), inside = (lists[z] ??= execFileSync('unzip', ['-Z1', z], { maxBuffer: 1e8 }).toString().split('\n')).find((n) => n.endsWith(s.src + '.wav')); if (!inside) { left.push([s, 'no recording in the archive']); continue; } const wav = path.join(os.tmpdir(), s.src + '.wav'); fs.writeFileSync(wav, execFileSync('unzip', ['-p', z, inside], { maxBuffer: 1e8 }));
      const loud = (flt) => +execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "${wav}" -af "${flt},ebur128" -f null - 2>&1 | grep -E '^ +I:' | tail -1 | awk '{print $2}'`]).toString(); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `${af},volume=${(-17.5 - loud(af)).toFixed(2)}dB,alimiter=limit=0.89:level=disabled`, '-ar', '44100', '-ac', '1', '-b:a', '96k', f]); fs.unlinkSync(wav); }
    s.sec = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim(); if (s.sec > MOST) { left.push([s, `too long: ${s.sec.toFixed(1)} s`]); fs.unlinkSync(f); continue; } }
  out.push({ word: s.word, yo: s.yo[0].toUpperCase() + s.yo.slice(1), ...(s.kit ? { kit: s.kit } : {}), src: s.src, voice: s.voice, sec: +(+(s.sec ?? 0)).toFixed(2) });
}
out.sort((a, b) => a.word.localeCompare(b.word) || a.sec - b.sec);
const by = {}; for (const s of out) (by[s.word] ??= []).push(s); for (const [w, l] of Object.entries(by)) console.log(`${w}: ${new Set(l.map((s) => plain(s.yo))).size} sentences, ${l.length} recordings\n   ${[...new Map(l.map((s) => [plain(s.yo), s])).values()].map((s) => `${s.yo}${s.kit ? ' (ours)' : ''}`).join('\n   ')}`);
console.log('\nleft out:'); for (const [s, why] of left) console.log(`   ${why}: ${s.yo}`); console.log(`\n${out.length} recordings of ${new Set(out.map((s) => plain(s.yo))).size} sentences; before: ${old.length}`);
if (write) { const f = OK + 'sentences.json'; fs.writeFileSync(f, JSON.stringify({ madeBy: 'tools/okada_lines.mjs', sentences: out }, null, 1) + '\n'); }

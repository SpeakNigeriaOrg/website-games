// Real recordings, whole or a stretch of one. A stretch is taken out of the decoded file and handed back as a little sound of its own, because not every server lets a
// browser start in the middle of an mp3; it is also brought up to about the loudness of the others. Nothing is ever joined to anything.
import { media } from '../../engine/media.js';
const KIT = new URL('../../content/', import.meta.url).href, got = {}, raw = {}, waiting = new Set();
// An iPhone lets a sound begin only from a touch, one <audio> at a time, and here many begin a moment later: when the planks have closed, or as the second of two words. So
// every touch also opens the sounds that have arrived since the last one. load() makes no noise.
for (const t of ['touchend', 'click', 'keydown']) globalThis.addEventListener?.(t, () => { for (const a of waiting) if (a.paused) a.load(); waiting.clear(); }, { capture: true, passive: true });
/** s: { audio, clip: [from, to] } out of words.json -> a promise of an <audio> ready to play */
export function sound(key, s) {
  return got[key] ??= (s.clip ? stretch(s) : all(s.audio)).then((a) => { a.preload = 'auto'; a.dataset.file = s.audio.split('/').pop(); a.dataset.key = key; waiting.add(a); return a; }).catch((e) => { delete got[key]; throw e; });
}
/** the whole file, fetched at once: a browser keeps a connection open for every <audio> it is still loading, and a page with forty of them runs out */
const all = (audio) => fetch(media(KIT + audio)).then((r) => { if (!r.ok) throw new Error(`${audio} ${r.status}`); return r.blob(); }).then((b) => new Audio(URL.createObjectURL(b)));
async function stretch({ audio, clip: [from, to] }) {
  const buf = await (raw[audio] ??= fetch(media(KIT + audio)).then((r) => { if (!r.ok) throw new Error(`${audio} ${r.status}`); return r.arrayBuffer(); }).then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)));
  const R = buf.sampleRate, d = buf.getChannelData(0).slice(Math.floor(from * R), Math.ceil(to * R)), n = d.length, W = Math.floor(R * .02), loud = [];
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i])); for (let i = 0; i + W <= n; i += W) { let s = 0; for (let k = i; k < i + W; k++) s += d[k] * d[k]; loud.push(s / W); }
  loud.sort((a, b) => b - a); const top = loud.slice(0, Math.ceil(loud.length / 2)), rms = Math.sqrt(top.reduce((a, b) => a + b, 0) / top.length), up = Math.min(.15 / rms, .95 / peak), edge = Math.floor(R * .008);
  const v = new DataView(new ArrayBuffer(44 + n * 2)), str = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * up * Math.min(1, i / edge, (n - 1 - i) / edge))) * 32767, true);
  return new Audio(URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })));
}

// The words round agbára, for the word web (this folder), the lifting game (../lift/) and the trail (../bundle/, { web: key }).
// words.json holds the spellings the kit does not have, each with its source; tools/curriculum/strength_words.mjs makes it. What is played is only ever a
// word's own recording in the kit, and only one that may be played: every other word is written, and marked as not recorded.
import { usable } from '../engine/recording.js';
import { media } from '../engine/media.js';
const KIT = new URL('../content/', import.meta.url).href;
/** -> { [key]: { key, text, en, parts: [keys], lit, how, bound, kit, url, img, source, builds: [keys] } } */
export async function loadWeb() {
  const [web, content] = await Promise.all([new URL('words.json', import.meta.url).href, KIT + 'content.json'].map(async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); }));
  const rows = Object.fromEntries(content.words.map((w) => [w.id, w])), W = {};
  for (const [key, w] of Object.entries(web.words)) { const row = rows[w.kit ?? w.will] ?? null; /* will: the id it gets when it is entered; from then on it speaks by itself */ W[key] = { key, ...w, text: row?.display ?? w.text, builds: [], url: row && !w.bound && usable(row) ? media(KIT + row.audio) : null, ms: row ? row.durationS * 1000 : 0, img: row?.image ? media(KIT + row.image) : null }; }
  for (const w of Object.values(W)) for (const p of new Set(w.parts)) W[p].builds.push(w.key); return W;
}
const chars = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu) ?? [], plain = (c) => c.normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').toLowerCase();
/** How a word is put together out of the forms of its parts, letter by letter: { whole: [{ t, k }], parts: [[{ t, gone }]] }. k: the part a letter of the whole comes from;
 *  gone: a letter of a part that the whole has lost. cut: see tools/curriculum/strength_words.mjs. A letter whose tone alone has changed counts as kept. */
export function joinOf(whole, parts, cut = null) {
  const A = chars(whole), B = parts.flatMap((p, k) => chars(p.replace(/-/g, '')).map((t) => ({ t, k }))), n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  // the longest run of letters both have; a letter that kept its tone is worth a little more, so of two equal vowels the one still there is found
  const same = (i, j) => (plain(A[i]) === plain(B[j].t) ? (A[i].normalize('NFC') === B[j].t.normalize('NFC') ? 1.01 : 1) : 0);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = Math.max(L[i + 1][j], L[i][j + 1], same(i, j) ? same(i, j) + L[i + 1][j + 1] : 0);
  const from = Array(n).fill(-1), kept = new Set(); let i = 0, j = 0;
  while (i < n && j < m) { if (same(i, j) && Math.abs(L[i][j] - same(i, j) - L[i + 1][j + 1]) < 1e-9) { from[i] = B[j].k; kept.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  if (cut) { const at = []; let q = 0; cut.forEach((c, k) => { for (let z = 0; z < c; z++) at[q++] = k; }); for (let z = 0; z < n; z++) from[z] = at[z] ?? cut.length; }
  // a letter with no match belongs to a part that would otherwise have none (the al- of oní-, the l of ní), else to its neighbour on the right, or on the left
  const has = new Set(from.filter((k) => k >= 0)); for (let q = 0; q < n; q++) if (from[q] < 0 && /\p{L}/u.test(A[q])) { const left = from.slice(0, q).filter((k) => k >= 0).at(-1) ?? -1, right = from.slice(q).find((k) => k >= 0) ?? parts.length; for (let k = left; k < right; k++) if (k >= 0 && !has.has(k)) { from[q] = k; break; } else if (k < 0 && right > 0 && !has.has(0)) { from[q] = 0; break; } }
  for (let q = n - 1; q >= 0; q--) if (from[q] < 0 && /\p{L}/u.test(A[q])) from[q] = from[q + 1] ?? -1; for (let q = 0; q < n; q++) if (from[q] < 0) from[q] = Math.max(0, from[q - 1] ?? 0);
  const out = parts.map(() => []); B.forEach((b, q) => out[b.k].push({ t: b.t.normalize('NFC'), gone: !kept.has(q) }));
  return { whole: A.map((t, q) => ({ t: t.normalize('NFC'), k: from[q] })), parts: out };
}

// ---- the one place where agbára can be heard: the end of the last word, lágbára, of the leopard's sentence. content/timings.json gives that word 0.68, over the 0.5 at
// which a word may be played alone. The cut starts at the quietest moment between it and the word before, measured, and runs into the silence after the last. It is a
// machine's measurement: nobody has listened to it. Every page that plays it says that it is cut from a sentence.
export const LEOPARD_URL = media(KIT + 'audio/ex-f36094d5-cc68-490e-9d77-79676652e020.mp3'), CUT = [1.28, 1.88];
let bytes = null, playing = null; export const stopCut = () => { try { playing?.stop(); } catch {} playing = null; };
export async function playCut(audio) {
  stopCut(); const c = audio.ctx; try { const buf = (bytes ??= await (await fetch(LEOPARD_URL)).arrayBuffer().then((b) => c.decodeAudioData(b))), n = c.createBufferSource(), g = c.createGain(), t = c.currentTime + .02, d = CUT[1] - CUT[0]; n.buffer = buf; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .014); g.gain.setValueAtTime(1, t + d - .04); g.gain.linearRampToValueAtTime(0, t + d); n.connect(g).connect(audio.bus.speech); n.start(t, CUT[0], d); playing = n; await new Promise((r) => setTimeout(r, d * 1000 + 60)); } catch { /* no sound: the word is written */ }
}

// The words and sentences of a trail, read from the kit. Every Yorùbá form a trail shows comes through here; none is written in the data.
//   vocab (bundles.js):  key -> { kit: id }  a kit word;  { part: id }  a form that is only in content/parts.json;  { ex: id, i: n }  a word of a recorded sentence that has no entry
//                        { web: key }  a word that the kit does not have, from ../wordweb/words.json, which says where each comes from
//                        bound: true  a piece that is never said by itself (a prefix)
//                        en: what it means, in as few words as will do. A key that is itself a kit id needs no entry.
// A word whose own recording is ruled out, or was never made, has url null: it is written, and heard only inside a whole sentence.
import { usable } from '../engine/recording.js';
import { media } from '../engine/media.js';
const KIT = new URL('../content/', import.meta.url).href, json = async (f) => { const r = await fetch(KIT + f); if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); };
const strip = (s) => s.replace(/[.,;!?]+$/, ''), lower = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
export async function load(bundle) {
  const [content, examples, parts, timings, web] = await Promise.all([...['content.json', 'examples.json', 'parts.json', 'timings.json'].map(json), Object.values(bundle.vocab ?? {}).some((v) => v.web) ? json('../wordweb/words.json') : null]);
  const byId = Object.fromEntries(content.words.map((w) => [w.id, w])), ex = Object.fromEntries(examples.examples.map((e) => [e.id, e])), piece = Object.fromEntries([...parts.pieces, ...parts.words].map((p) => [p.id, p]));
  const plain = (g) => g.split(/[;(]/)[0].trim().toLowerCase().replace(/^to /, '');
  const art = (id) => (bundle.art?.[id] ? media(new URL(`art/${bundle.art[id]}.webp`, import.meta.url).href) : null);
  /** { key, text, en, url, ms, img, kit } */
  function word(key) {
    const v = { ...(bundle.vocab?.[key] ?? { kit: key }) }, sourced = v.web ? web.words[v.web] : null; const own = sourced && (byId[sourced.kit] ? sourced.kit : byId[sourced.will] ? sourced.will : null); if (own) v.kit = own; if (sourced) v.en ??= sourced.en; const w = byId[v.kit]; if (w) return { key, kit: w.id, text: w.display, en: v.en ?? plain(w.gloss), bound: !!(v.bound ?? sourced?.bound), url: usable(w) && !(v.bound ?? sourced?.bound) ? media(KIT + w.audio) : null, ms: w.durationS * 1000, img: art(w.id) ?? (w.image ? media(KIT + w.image) : null), row: w };
    if (sourced) return { key, kit: null, text: sourced.text, en: v.en, bound: !!sourced.bound, url: null, img: null };
    if (v.part) return { key, kit: null, text: piece[v.part].display, en: v.en ?? plain(piece[v.part].gloss), bound: !!v.bound, url: null, img: art(v.part) };
    const t = ex[v.ex]?.tokens[v.i]; if (!t) throw new Error('no such word: ' + key); return { key, kit: null, text: lower(strip(t.text)), en: v.en, url: null, img: null, inside: v.ex };
  }
  /** A whole recorded sentence, or a kit phrase: { id, text, words, en, url, ms, at }. at: [start, end] in seconds of each word the kit is sure enough of, else null. */
  function sentence(id) {
    const w = byId[id]; if (w) return usable(w) ? { id, text: w.display, words: w.display.split(' '), en: english(w.gloss), url: media(KIT + w.audio), ms: w.durationS * 1000, at: [] } : null;
    const e = ex[id]; if (!e?.audio || !e.releaseOk || e.captureFault || e.checks?.length) return null;
    return { id, text: e.display, words: e.display.split(/\s+/), en: english(e.gloss), url: media(KIT + e.audio), ms: e.durationS * 1000, at: e.tokens.map((_, i) => { const t = timings.sentences[id]?.[i]; return t && t[2] >= timings.cutOff ? t : null; }) };
  }
  /** Puts a line of English into e, with each {key} as the kit writes it, and {ex:id} a whole sentence without its full stop. */
  function into(e, line) {
    for (const p of line.split(/(\{[^}]+\})/).filter(Boolean)) { if (p[0] !== '{') { e.append(p); continue; } const k = p.slice(1, -1), b = document.createElement('b'); b.lang = 'yo'; b.className = 'word'; b.textContent = k.startsWith('ex:') ? strip(sentence(k.slice(3)).text) : word(k).text; e.append(b); }
    return e;
  }
  return { byId, word, sentence, into };
}
/** The kit's English, with a capital and a full stop. */
export const english = (g) => { const t = g.trim().replace(/^i have/, 'I have'); return t[0].toUpperCase() + t.slice(1) + (/[.?!]$/.test(t) ? '' : '.'); };

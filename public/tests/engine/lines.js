// A game asks with a whole spoken sentence that has the word in it, instead of with the word alone: <game>/?say=sentences. Somebody who cannot follow the sentence yet can still listen for the one word they know.
//   await loadLines();                                  once, before the first question
//   const ask = askFor(word, others);                   ask.url is what to play: a sentence that names this word and none of the others that are shown, a different one each time; the word itself when there is no such sentence
//   showLine(ask);                                      when it has been found: the sentence in writing, with the word marked, and what it means
// The word alone stays the help after a miss. The sentences are real recordings (content/lines.json, tools/lines/build.mjs).
import { media } from './media.js';
const BASE = new URL('..', import.meta.url).href, KEY = 'lines.heard';
export const inSentences = new URLSearchParams(globalThis.location?.search ?? '').get('say') === 'sentences';
/** The same lookup spelling as tools/bank/plain.mjs */
export const plain = (t) => t.normalize('NFC').toLowerCase().replace(/<[^>]+>/g, '').replace(/[’‘'ʼ]/g, '').replace(/[^\p{L}\p{M}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
let by = new Map(), told = {}; try { told = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* no storage: every sentence is new */ }
export async function loadLines(on = inSentences) {
  if (!on || by.size) return; const { lines } = await fetch(BASE + 'content/lines.json').then((r) => { if (!r.ok) throw new Error('lines.json ' + r.status); return r.json(); });
  const m = new Map(); for (const l of lines) for (const w of l.w) m.set(w, [...(m.get(w) ?? []), l]); by = m;
}
/** Every sentence for a word that names none of the others. Pure, so that Node can test it */
export function choices(map, display, others = []) { const k = plain(display), no = new Set(others.map(plain)); no.delete(k); return (map.get(k) ?? []).filter((l) => ![...l.w, ...l.also].some((x) => no.has(x))); }
export const sentencesFor = (word, others = []) => choices(by, word.display, others.map((o) => o.display));
/** What to play for this question. The sentence heard least often comes first, among those the shorter ones */
export function askFor(word, others = []) {
  const times = (l) => told[l.yo] ?? 0, l = sentencesFor(word, others).map((x) => [times(x), x.s + Math.random() * 1.5, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]?.[2]; if (!l) return { url: word.audio, word, sentence: false };
  told[l.yo] = times(l) + 1; try { localStorage.setItem(KEY, JSON.stringify(told)); } catch { /* not kept */ } return { url: media(new URL(l.audio, BASE).href), word, yo: l.yo, en: l.en, s: l.s, sentence: true };
}
let box = null, timer = 0;
const esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** The sentence with the word in it marked, letter for letter as it is written there */
export function marked(yo, display) { const want = plain(display).split(' '), T = yo.split(/(\s+)/), at = T.map((t, i) => (/\S/.test(t) ? i : -1)).filter((i) => i >= 0), i = at.findIndex((_, n) => want.every((w, k) => at[n + k] !== undefined && plain(T[at[n + k]]) === w)); if (i < 0) return esc(yo); const a = at[i], b = at[i + want.length - 1]; return `${esc(T.slice(0, a).join(''))}<mark>${esc(T.slice(a, b + 1).join(''))}</mark>${esc(T.slice(b + 1).join(''))}`; }
export function showLine(ask, ms = 4200) {
  if (!ask?.sentence) return; if (!box) { const css = document.createElement('style'); css.textContent = `.line-said{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translate(-50%,24px);z-index:60;width:max-content;max-width:min(calc(100vw - 24px),620px);box-sizing:border-box;padding:12px 20px 13px;border-radius:20px;background:#fffaf0;color:#3b2414;box-shadow:0 8px 26px rgba(40,20,5,.35);text-align:center;font:700 clamp(18px,2.6vmax,25px)/1.35 inherit;font-family:inherit;opacity:0;transition:opacity .25s,transform .25s;pointer-events:none}.line-said.on{opacity:1;transform:translate(-50%,0)}.line-said mark{background:#ffd873;color:inherit;border-radius:7px;padding:0 5px}.line-said span{display:block;margin-top:3px;font-weight:500;font-size:.74em;color:#6b4a33}@media (prefers-reduced-motion:reduce){.line-said{transition:none}}`; document.head.append(css); box = document.createElement('div'); box.className = 'line-said'; box.setAttribute('role', 'status'); document.body.append(box); }
  box.innerHTML = `<b lang="yo">${marked(ask.yo, ask.word.display)}</b><span>${esc(ask.en)}</span>`; box.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => box.classList.remove('on'), ms);
}

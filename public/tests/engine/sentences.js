// The recorded example sentences: which there are for a word, playing one whole while its words light, playing one word's stretch of it,
// laying it out as words to tap, and how much of it this learner knows. Use after loadContent():
//   const S = await loadSentences(content)
// Text is shown exactly as content/examples.json has it. No sentence is ever cut to make a new one here (engine/sentence.js joins
// single recordings; this file only plays what somebody said).
import { audio, memory } from './engine.js';
import { may, roleOf } from './roles.js';
import { bestOf, coverageOf } from './coverage.js';
import { media } from './media.js';

const CONTENT = new URL('../content/', import.meta.url).href, { ctx, bus } = audio;
const get = (f) => fetch(CONTENT + f).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); });
let E = new Map(), T = {}, L = {}, CUT = 1, byWord = {}, words = {}, loading = null;

/** Loads examples.json, timings.json and sentence-links.json once. content: from loadContent(); its words are the pictures and the
 * names of what can be taught. A sentence held for a question (sentence-links.json, hold) is left out unless { held: true }. */
export function loadSentences(content, { held = false } = {}) {
  words = content?.byId ?? words;
  return (loading ??= Promise.all([get('examples.json'), get('timings.json'), get('sentence-links.json')]).then(([ex, tm, ln]) => {
    T = tm.sentences; CUT = tm.cutOff; L = ln.sentences;
    E = new Map(ex.examples.filter((e) => e.audio && e.releaseOk && L[e.id] && (held || !L[e.id].hold)).map((e) => [e.id, { ...e, words: e.display.split(/\s+/), url: media(CONTENT + e.audio) }]));
    byWord = ex.byWord; for (const e of E.values()) if (e.wordInKit && !byWord[e.wordId]?.includes(e.id)) (byWord[e.wordId] ??= []).push(e.id);
    return api;
  }).catch((e) => { loading = null; throw e; }));
}
export const sentence = (id) => E.get(id) ?? null;
/** Where the word stands in the sentence: token indexes; empty when it is there only in another form. A spelling that is another word
 * here (sentence-links.json, doubt) is not the word. */
export function placesOf(id, wordId) {
  const l = L[id]; if (!l) return []; const p = (l.phrases ?? []).find((x) => x.id === wordId);
  return p ? Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i) : l.tokens.flatMap((t, i) => (t.id === wordId ? [i] : []));
}
/** The word's sentences, best first: ids. Not those that only have another word of the same spelling. */
export const sentencesFor = (wordId) => (byWord[wordId] ?? []).filter((id) => { const e = E.get(id); return e && (placesOf(id, wordId).length || (e.wordId === wordId && e.wordInText === 'no')); });
/** Every entry any word of the sentence might be, sure or not: what must never stand beside it as a wrong answer. */
export const readings = (id) => new Set([...(L[id]?.tokens ?? []).flatMap((t) => [t.id, t.doubt?.id, ...(t.propose ?? []).map((p) => p.id)]), ...(L[id]?.phrases ?? []).map((p) => p.id), E.get(id)?.wordId].filter(Boolean));
/** The kit word at each token, or null: what can show a picture. */
export const linked = (id) => (L[id]?.tokens ?? []).map((t) => (t.kind === 'content' && t.id && words[t.id]) || null);

// ---------------------------------------------------------------- what the learner knows of it
const teach = (id) => { const w = words[id]; return !!(w && w.image && w.audio && ['word', 'chunk'].includes(roleOf(w)) && may(w, 'newItem').ok); };
/** learner: the learner model's record (memory.read()), the one in this browser when left out. What comes back: coverage.js. */
export const coverage = (id, learner = memory.read()) => (L[id] ? coverageOf(L[id], learner, { teach }) : null);
export const bestSentenceFor = (wordId, learner = memory.read()) => bestOf(sentencesFor(wordId).map((id) => ({ id, links: L[id] })), wordId, learner, { teach });

// ---------------------------------------------------------------- sound
const buffers = new Map(); // a phone does not need every sentence it has heard: the last sixteen
const load = (id) => { const e = E.get(id); if (!e) return Promise.reject(new Error(`no sentence ${id}`)); let b = buffers.get(id); if (!b) { b = fetch(e.url).then((r) => { if (!r.ok) throw new Error(`${e.audio} ${r.status}`); return r.arrayBuffer(); }).then((x) => ctx.decodeAudioData(x)); b.catch(() => buffers.delete(id)); } buffers.delete(id); buffers.set(id, b); if (buffers.size > 16) buffers.delete(buffers.keys().next().value); return b; };
export const preloadSentences = (ids) => Promise.all(ids.map((id) => load(id).catch(() => null)));
const LEAD = 0.03, IN = 0.012, OUT = 0.035; // light a word a moment early, the eye lags the ear; fades at a cut, in seconds
let live = null, turn = 0;
const duck = (on) => { const t = ctx.currentTime; bus.sfx.gain.setTargetAtTime(on ? 0.6 : 1, t, 0.05); bus.music.gain.setTargetAtTime(on ? 0.35 : 1, t, 0.1); };
/** Stops whatever this file is playing. The promise of what was playing resolves with done: false. */
export function stopSentence() { turn++; live?.end(false); }
async function stretch(id, from, to, onTime) {
  stopSentence(); audio.stop(); const mine = turn, buf = await load(id); if (mine !== turn) return false;
  const a = Math.max(0, from ?? 0), b = Math.min(buf.duration, to ?? buf.duration), src = ctx.createBufferSource(), g = ctx.createGain(), at = ctx.currentTime + 0.01; src.buffer = buf;
  g.gain.setValueAtTime(from === null ? 1 : 0, at); if (from !== null) g.gain.linearRampToValueAtTime(1, at + IN); if (to !== null) { g.gain.setValueAtTime(1, Math.max(at + IN, at + b - a - OUT)); g.gain.linearRampToValueAtTime(0, at + b - a); }
  src.connect(g).connect(bus.speech); duck(true);
  return new Promise((done) => {
    const late = ctx.outputLatency || ctx.baseLatency || 0; // what is heard now left the clock a moment ago
    const timer = onTime && setInterval(() => onTime(a + ctx.currentTime - at - late), 16);
    const end = (ok) => { if (live !== me) return; live = null; clearInterval(timer); src.onended = null; if (!ok) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.008); src.stop(ctx.currentTime + 0.05); } catch {} } duck(false); done(ok); };
    const me = (live = { end }); src.onended = () => end(true); src.start(at, a, b - a);
  });
}
/** Plays the whole recording. onWord(i) as each word starts, onWord(-1) when it is over or cut off. A sentence without timings plays
 * without calling onWord(i). Resolves true at the end, false if something else cut it off. */
export async function playSentence(id, { onWord } = {}) {
  const t = T[id]; let i = -1;
  const ok = await stretch(id, null, null, onWord && t ? (s) => { let k = i; while (k + 1 < t.length && s >= t[k + 1][0] - LEAD) k++; if (k !== i) { i = k; onWord(k); } } : null);
  onWord?.(-1); return ok;
}
/** May this word be played by itself? timings.json, at its cut-off or above. */
export const playsAlone = (id, i) => (T[id]?.[i]?.[2] ?? 0) >= CUT;
/** Start and end of a word in seconds, or null. */
export const spanOf = (id, i) => T[id]?.[i]?.slice(0, 2) ?? null;
/** Plays one word as it was said in the sentence. Where the cut is not to be trusted it plays the whole sentence instead.
 * Resolves { alone, done }: alone false means the whole sentence was played. */
export async function playWord(id, i, { onWord } = {}) {
  if (!playsAlone(id, i)) return { alone: false, done: await playSentence(id, { onWord }) };
  const [a, b] = T[id][i]; onWord?.(i); const done = await stretch(id, Math.max(0, a - 0.01), b + 0.02); onWord?.(-1); return { alone: true, done };
}

// ---------------------------------------------------------------- on the page
/** Lays the sentence out as words to tap (engine/sentences.css). onTap(i, wordEl). headword: a kit id, marked. pictures: true, or a
 * function (kit word, i) -> whether its picture stands over it; covered: a kit id whose picture is still hidden.
 * Returns the element, with .light(i): lights word i, none at -1. */
export function renderSentence(id, { onTap, headword, pictures = false, covered = null } = {}) {
  const e = E.get(id), row = document.createElement('p'), at = new Set(headword ? placesOf(id, headword) : []), kit = linked(id); row.className = 'sentence'; row.lang = 'yo';
  const els = e.words.map((text, i) => {
    const b = document.createElement('button'), w = kit[i], show = w?.image && (pictures === true || (typeof pictures === 'function' && pictures(w, i))); b.type = 'button'; b.className = 'sw';
    if (at.has(i)) b.classList.add('head'); if (w) b.classList.add('linked');
    if (show) { const pic = document.createElement('span'); pic.className = 'sw-pic'; if (w.id === covered) pic.classList.add('covered'); else { const img = document.createElement('img'); img.src = w.image; img.alt = ''; pic.append(img); } b.append(pic); }
    const t = document.createElement('span'); t.className = 'sw-text'; t.textContent = text; b.append(t);
    if (onTap) b.addEventListener('click', () => onTap(i, b)); row.append(b, ' '); return b;
  });
  row.light = (i) => els.forEach((b, k) => b.classList.toggle('lit', k === i)); row.words = els; return row;
}
const api = { sentence, sentencesFor, placesOf, readings, linked, coverage, bestSentenceFor, preloadSentences, playSentence, playWord, playsAlone, spanOf, stopSentence, renderSentence, words: () => words, all: () => [...E.keys()] };

// What every beat of the lesson uses: the recordings (only real ones, only those the kit allows), sentences whose words light up as they are
// said, tiles that can be dragged or tapped, and the mark on anything nobody has recorded yet.
import { audio, sfx, confetti as burst, reducedMotion } from '../../engine/engine.js';
import { media } from '../../engine/media.js';
import { usable } from '../../engine/recording.js';
import { touchable, fresh, NEW } from './words.js';
import { setBefore, quiet, close } from '../describing/gloss.js';
import { hush as hushPieces, onHush } from '../../engine/pieces/sound.js';
export { sfx, reducedMotion, touchable, fresh };
const HERE = new URL('../../content/', import.meta.url).href, get = (f) => fetch(HERE + f).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); });
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const G = (window.__game = { said: [], done: {}, beats: {}, pieces: {} }); // what the check script reads

/** node('button.tile', { onclick }, 'text', child, …) */
export function node(what, props = {}, ...kids) { const [tag, ...cls] = what.split('.'), n = document.createElement(tag || 'div'); if (cls.length) n.className = cls.join(' '); if (tag === 'button') n.type = 'button'; for (const [k, v] of Object.entries(props)) k in n && k !== 'lang' && k !== 'role' ? (n[k] = v) : n.setAttribute(k, v); n.append(...kids.filter((x) => x != null)); return n; }
/** Yorùbá in running text. Two words or more are a sentence, so each can be touched. first: this is where the page says what it means. */
export const yo = (text, tag = 'b') => { const n = node(tag + '.yo', { lang: 'yo' }, text); if (tag === 'b' && text.trim().includes(' ')) { n.replaceChildren(); touchable(n, text); } return n; };
export const first = (text, tag = 'b') => { const n = node(tag + '.yo.first', { lang: 'yo' }, text); return n; };
export const nfc = (s) => s.normalize('NFC');

let words = {}, lines = {}, tunes = {};
export async function load() {
  const [c, e, t, m] = await Promise.all([get('content.json'), get('examples.json'), get('timings.json'), get('melodies.json')]); tunes = m.words;
  words = Object.fromEntries(c.words.map((w) => [w.id, w])); lines = Object.fromEntries(e.examples.map((x) => [x.id, { ...x, at: t.sentences[x.id] ?? [] }]));
}
/** The measured voice of a kit word, for the staff, only where the measurement is sure of itself. */
export const pitchOf = (id) => (tunes[id]?.clear ? { spans: tunes[id].syl.map((x) => [x[2], x[3]]), pitch: tunes[id].pitch } : {});
export const picture = (id) => media(HERE + words[id].image);
/** A kit word: { text, url or null, ms }. use 'tone' where the height of the voice is the lesson. */
export function word(id, use = 'hear') { const w = words[id]; if (!w) throw new Error('not in the kit: ' + id); return { id, raw: w, text: nfc(w.display), url: usable(w, use) ? media(HERE + w.audio) : null, ms: w.durationS * 1000 }; }
/** A small word as soon as the kit has a playable recording of it, else null: tiles speak by themselves the day it arrives. By id, because kí and ta are also spelled like other words. */
export const spoken = (id) => (words[id] && word(id).url ? word(id) : null);
export const ear = (w) => (w ? node('span.ear', { 'aria-hidden': 'true' }) : mute());
/** A recorded sentence by the start of its id, or null when the export does not hold it (yet). */
export function line(id) { const k = Object.keys(lines).find((x) => x.startsWith(id)), x = lines[k]; if (!x) return null; const ok = x.audio && x.releaseOk && !x.captureFault; return { id: k, audio: ok ? x.audio : null, text: nfc(x.display), en: x.gloss, tokens: x.tokens.map((q) => nfc(q.text)), at: x.at, ms: x.durationS * 1000, url: ok ? media(HERE + x.audio) : null }; }

let turn = 0;
// Two players on one page, this one and the pieces' own: whichever begins silences the other.
const still = () => { turn++; audio.stop(); quiet(); document.querySelectorAll('.board .lit').forEach((e) => e.classList.remove('lit')); };
onHush(() => still()); setBefore(() => hush());
export const hush = () => { hushPieces(); document.querySelectorAll('.lit').forEach((e) => e.classList.remove('lit')); };
/** Play a word or a sentence. spans: one element for each of its words, lit while that word is said. Never waits longer than the recording: a device with no sound still goes on. True if nothing cut it short. */
export async function say(it, spans = [], actor = null) {
  hush(); const mine = turn; if (!it?.url) return false; G.said.push(it.id); const t0 = performance.now(); actor?.say(it.ms);
  const id = setInterval(() => { if (mine !== turn) return clearInterval(id); const q = (performance.now() - t0) / 1000; spans.forEach((s, i) => s?.classList.toggle('lit', !!it.at?.[i] && q >= it.at[i][0] && q < it.at[i][1])); }, 40);
  audio.ctx.resume?.(); await Promise.race([audio.play(it.url).catch(() => {}), wait(it.ms + 500)]); clearInterval(id); if (mine === turn) spans.forEach((s) => s?.classList.remove('lit')); return mine === turn;
}
/** A sentence on a board: a button that plays it, its words, each to be touched, its English, and the words that are new in it. it.url null: nobody has recorded it. */
export function board(it, { en = true, actor = null, mark = [], news = true } = {}) {
  const row = node('div.yo.words', { lang: 'yo' }), spans = touchable(row, it.text, it.id?.slice(0, it.tokens.length > 1 ? 8 : 99)), b = node('div.board' + (it.url ? '' : '.unsaid')), text = node('div', {}, row, en ? node('span.en', {}, typeof en === 'string' ? en : it.en, it.url ? null : ' ', it.url ? null : mute()) : null, (news && it.url && fresh(NEW[it.id] ? it.id : it.id.slice(0, 8))) || null);
  b.play = () => say(it, spans, typeof actor === 'function' ? actor() : actor); if (it.url) b.append(node('button.playit', { 'aria-label': 'Hear: ' + it.text, onclick: () => { close(); b.play(); } })); b.append(text); b.spans = spans; b.dataset.id = it.id ?? ''; mark.forEach((i) => spans[i].classList.add('found')); return b;
}
/** A question nobody has recorded, written out. */
export const written = (text, en, news = null) => { const b = board({ text, en, tokens: text.split(' '), url: null }, {}); if (news) b.lastChild.append(fresh('', news)); return b; };
/** One recorded word as an answer. */
export const answer = (id, en) => { const w = word(id); return { ...w, text: w.text[0].toUpperCase() + w.text.slice(1) + '.', en, tokens: [w.text] }; };
export const mute = (long) => node('span.mute' + (long ? '.long' : ''), { title: 'not recorded yet' }, long ? 'not recorded yet' : node('span.sr', {}, ' (not recorded yet)'));
/** Pressed, and there is nothing to play: say so on the tile itself, for a moment. */
export function silent(tile) { hush(); sfx.tick(); if (tile.querySelector('.nope')) return; const n = node('span.nope', { 'aria-hidden': 'true' }, 'not recorded yet'); tile.append(n); setTimeout(() => n.remove(), 1500); }

export const confetti = (n, k = 18) => { const r = n.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, k); };
export const nudge = (n, name = 'wobble') => { n.classList.remove(name); void n.offsetWidth; n.classList.add(name); setTimeout(() => n.classList.remove(name), 700); };
export const tell = (host, ...kids) => { host.replaceChildren(...kids.filter((k) => k != null)); nudge(host, 'fresh'); };

/** Move things about in the page and let the eye follow: note where they are, change(), then glide from there. arc: nodes that go over the top. */
export function glide(nodes, change, { ms = 420, arc = [] } = {}) {
  const was = nodes.map((n) => n.getBoundingClientRect()); change(); if (reducedMotion()) return;
  nodes.forEach((n, i) => { const now = n.getBoundingClientRect(), x = was[i].left - now.left, y = was[i].top - now.top; if (!now.width || (Math.abs(x) < 1 && Math.abs(y) < 1)) return; const up = arc.includes(n) ? -34 : 0; n.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x / 2}px,${y / 2 + up}px)`, offset: .5 }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.8,.3,1.1)' }); });
}
/** Drag it, or just tap it. onDrop(x, y, dx, dy) gets the pointer; onTap a tap or the keyboard; onMove while it moves. It springs back unless onDrop says true. axis 'x' keeps it on a rail. */
export function draggable(n, { onDrop = () => false, onTap = () => {}, onMove = null, onStart = null, axis = null, free = true }) {
  let d = null, moved = 0; n.classList.add('drag'); if (axis) n.style.touchAction = axis === 'x' ? 'pan-y' : 'none';
  n.addEventListener('pointerdown', (e) => { if (e.button || n.disabled) return; d = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = 0; n.setPointerCapture(e.pointerId); n.classList.add('held'); onStart?.(); });
  n.addEventListener('pointermove', (e) => { if (!d || e.pointerId !== d.id) return; let x = e.clientX - d.x, y = e.clientY - d.y; if (axis === 'x') y = 0; moved = Math.max(moved, Math.hypot(x, y)); if (onMove) onMove(x, y, e); if (free && moved > 6) n.style.transform = `translate(${x}px,${y}px)`; });
  const end = (e, gone) => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; d = null; n.classList.remove('held'); const kept = !gone && moved > 6 && onDrop(e.clientX, e.clientY, x, y); if (free) { const from = n.style.transform; n.style.transform = ''; if (!kept && from && moved > 6 && !reducedMotion()) n.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' }); } };
  n.addEventListener('pointerup', (e) => end(e)); n.addEventListener('pointercancel', (e) => end(e, true));
  n.addEventListener('click', (e) => { if (moved > 6 && e.detail) { moved = 0; return; } onTap(e); });
}
export const over = (n, x, y, pad = 26) => { const r = n.getBoundingClientRect(); return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad; };

/** A few steps to go through in any order: chips with a tick on those already done. */
export function chips(items, choose, label) {
  const row = node('div.chips', { role: 'group', 'aria-label': label }), all = items.map((t, i) => { const b = node('button.chip', { onclick: () => { sfx.tap(); go(i); } }); b.append(t); row.append(b); return b; });
  const go = (i) => { all.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); choose(i); };
  return { row, go, tick(i) { all[i].classList.add('ok'); return all.every((b) => b.classList.contains('ok')); } };
}
const beads = new Set();
/** The beat has been done: its bead on the top bar fills. */
export function finished(n) { G.done[n] = true; if (beads.has(n)) return; beads.add(n); const b = document.querySelector(`#beads i:nth-child(${n})`); b?.classList.add('ok'); document.getElementById('beads').setAttribute('aria-label', `${beads.size} of 6 parts done`); }

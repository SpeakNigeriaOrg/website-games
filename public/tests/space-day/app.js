// A Day at Home. Nothing is asked here and nothing can be got wrong: a family lives through a day, and a child looks and listens.
// One rule for touching, always: touch somebody (or something) and you hear what they are doing, a whole recorded sentence, while they do it; touch a word in
// their balloon and you hear that word, where the kit has a usable recording of it alone. Everything heard is recorded as "shown", never as chosen or known.
import { createShell, loadContent, audio, sfx, memory, el } from '../engine/engine.js';
import { recordingOf, usable } from '../engine/recording.js';
import { DAY, FROM, HOUR, OTHER_SENSE, TO } from './day.js';
import * as house from './house.js';
import * as ambient from './ambient.js';
import { media } from '../engine/media.js';

const KEEP = 'yo-space-day-v1', KIT = new URL('../content/', import.meta.url).href, $ = (id) => document.getElementById(id), S = house.S, day = () => new Date().toDateString();
const balloon = $('balloon'), say = balloon.querySelector('.say'), en = balloon.querySelector('.en'), oneEl = balloon.querySelector('.one'), againB = $('again'), ribbon = $('ribbon'), shelf = $('shelf'), hot = $('hot');
/** What was heard is kept for the day it was heard on: tomorrow the shelf is empty and the house is new again. */
const kept = (() => { const d = { day: day(), heard: [], pics: {}, en: false, turned: false }; try { const k = JSON.parse(localStorage.getItem(KEEP) || '{}'); return k.day === d.day ? { ...d, ...k } : { ...d, en: !!k.en, turned: !!k.turned }; } catch { return d; } })();
const save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const lines = {}, LOG = [], wait = (ms) => new Promise((r) => setTimeout(r, ms)), json = async (f) => { const r = await fetch(KIT + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }; let started = false, open = null, token = 0, closing = 0, words = {};

createShell({ onStart: start, onIdle() {} }); // nobody is ever hurried here
const ready = load();
async function load() {
  const [exs, timings] = await Promise.all([json('examples.json'), json('timings.json')]), ex = Object.fromEntries(exs.examples.map((e) => [e.id, e])), ids = [...new Set(DAY.flatMap((d) => (ex[d.id]?.tokens ?? []).map((t) => t.kitId).filter(Boolean)))];
  const rows = Object.values((await loadContent({ props: ids })).props);
  for (const w of rows) { if (OTHER_SENSE.includes(w.id)) continue; const r = await recordingOf(w.id, 'hear', { words: rows }); if (r && !r.standIn) words[w.id] = { id: w.id, display: w.display, gloss: w.gloss, url: r.url, ms: w.durationS * 1000 }; }
  for (const d of DAY) { const e = ex[d.id]; if (!usable(e) || e.captureFault || e.checks?.length || e.releaseOk === false) continue; // a sentence the kit rules out leaves its people in the house without a voice
    lines[d.id] = { id: d.id, display: e.display, gloss: e.gloss, url: media(KIT + e.audio), ms: e.durationS * 1000, shows: [...new Set(e.tokens.map((t) => t.kitId).filter((k) => k && e.wordIds.includes(k) && !OTHER_SENSE.includes(k)))], tokens: e.tokens.map((t, i) => { const at = timings.sentences[d.id]?.[i]; return { text: t.text, word: words[t.kitId] ? t.kitId : null, at: at && at[2] >= timings.cutOff ? at : null }; }) }; }
}

// ---- the voice. false: no sound came (the browser holds it back, or the file did not load)
async function sound(l, live, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([l.url]), wait(5000).then(() => [null])]); if (!buf) { l.url = l.url.split('?')[0] + '?again=' + Date.now(); return false; }
  if (!live()) return true; LOG.push(l.display); begun?.(); await audio.play(l.url); return true;
}
const written = (l, touch) => { let s = l.display, out = ''; l.tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; out += s.slice(0, k) + `<span data-i="${i}"${touch && t.word ? ' class="word" role="button" tabindex="0"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return out + s; };
/** Lights each word as it is said, where the kit is sure enough of the times. */
function follow(node, l, live) { const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < l.ms; l.tokens.forEach((k, i) => node.querySelector(`[data-i="${i}"]`)?.classList.toggle('now', go && !!k.at && t >= k.at[0] && t < k.at[1])); if (go) requestAnimationFrame(step); }; step(); }
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>';
const mark = (s) => { againB.innerHTML = s === 'talk' ? BARS : s === 'fail' ? '<span><span class="mute">🔇</span>' + AGAIN + '</span>' : AGAIN; };

// ---- the balloon
let size = [0, 0], side = null; const measure = () => { size = [balloon.offsetWidth, balloon.offsetHeight]; };
function putBalloon() {
  if (!open) return; const p = house.headOf(open); if (!p) return close(); const [w, h] = size, top = 10, over = p.y - h - 20 >= top, m = 8; if (!over && !side) side = p.x > innerWidth / 2 ? 'left' : 'right'; const s = over ? 'over' : side;
  const X = over ? Math.max(m, Math.min(innerWidth - w - m, p.x - w * .4)) : Math.max(m, Math.min(innerWidth - w - m, s === 'left' ? p.x - w - 44 : p.x + 44)), Y = over ? p.y - h - 20 : Math.max(top, p.y - h * .35);
  balloon.dataset.side = s; balloon.style.left = X + 'px'; balloon.style.top = Y + 'px'; balloon.style.setProperty('--tx', Math.max(26, Math.min(w - 26, p.x - X)) + 'px'); balloon.style.setProperty('--ty', Math.max(26, Math.min(h - 26, p.y + 18 - Y)) + 'px');
}
/** Touched: we go nearer, the balloon opens, and they do it again from the beginning while the sentence is heard. The day waits. */
async function hear(e) {
  const l = lines[e.id]; if (!l) return sfx.tick(); const mine = ++token, on = () => mine === token; clearTimeout(closing); audio.stop(); sfx.pop(); if (!open || open !== e) side = null; open = S.focus = e; S.paused = true; house.replay(e);
  balloon.classList.remove('on'); say.innerHTML = written(l, true); oneEl.textContent = ''; en.textContent = kept.en ? l.gloss : ''; mark('talk'); measure(); void balloon.offsetWidth; balloon.classList.add('on'); putBalloon();
  audio.preload(l.tokens.map((t) => words[t.word]?.url)); // its words, ready for the next touch
  const ok = await sound(l, on, () => { house.replay(e); follow(say, l, on); if (!kept.heard.includes(l.id)) { kept.heard.push(l.id); marks(); } for (const id of l.shows) memory.seen(id, true, { kind: 'shown' }); save(); setTimeout(() => { if (on() && !kept.pics[l.id]) { kept.pics[l.id] = house.snap(e); save(); } }, Math.min(1500, l.ms * .7)); });
  if (!on()) return; mark(ok ? 'rest' : 'fail'); linger();
}
const linger = () => { clearTimeout(closing); closing = setTimeout(close, 7000); };
function close() { clearTimeout(closing); if (!open) return; token++; audio.stop(); open = S.focus = null; S.paused = false; balloon.classList.remove('on'); }
async function hearWord(span) {
  const w = words[lines[open.id].tokens[+span.dataset.i].word]; if (!w) return; const mine = ++token, on = () => mine === token; clearTimeout(closing); audio.stop(); say.querySelectorAll('.now, .picked').forEach((n) => n.classList.remove('now', 'picked')); span.classList.add('picked'); oneEl.innerHTML = `<b>${w.display}</b> <span lang="en">${w.gloss}</span>`; measure(); putBalloon(); mark('talk');
  const ok = await sound(w, on, () => memory.seen(w.id, true, { kind: 'shown' })); if (!on()) return; span.classList.remove('picked'); mark(ok ? 'rest' : 'fail'); linger();
}
againB.addEventListener('click', () => open && hear(open));
say.addEventListener('click', (e) => { const s = e.target.closest('.word'); if (s && open) hearWord(s); else if (open) hear(open); });
say.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.word')) { e.preventDefault(); e.stopPropagation(); hearWord(e.target.closest('.word')); } });

// ---- the hand on the stage
house.markFresh((e) => started && !!lines[e.id] && !kept.heard.includes(e.id));
house.hand($('view'), { onTurn() { kept.turned = true; $('swipe').classList.remove('on'); if (open) close(); }, onTouch(x, y) { if (!started) return; const e = house.pick(x, y); if (e) hear(e); else { if (!open) sfx.tick(); close(); } } });
addEventListener('keydown', (e) => { const k = { a: -1, A: -1, d: 1, D: 1 }[e.key]; if (k && shelf.hidden) { close(); house.view.turnTo(house.view.center(house.view.room() + k)); } if (e.key === 'Escape') { if (!shelf.hidden) shut(); else close(); } });
const btn = {}; let due = 0;
/** A button over everyone in view, for the keyboard and for screen readers: the hand itself is read on the whole stage. */
function buttons() { const l = shelf.hidden ? house.seen() : []; for (const e of house.all) { const on = l.includes(e) && !!lines[e.id]; let b = btn[e.n]; if (!b) { if (!on) continue; b = btn[e.n] = el('button'); b.dataset.key = e.key; b.setAttribute('aria-label', lines[e.id].gloss); b.addEventListener('click', () => hear(e)); hot.append(b); } b.hidden = !on; if (on) { const r = house.rectOf(e); Object.assign(b.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); } } }

// ---- the ribbon: the whole day, and where in it there is something not yet heard
const X = (h) => (h - FROM) / (TO - FROM) * 100, css = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;
{ const steps = Array.from({ length: 33 }, (_, i) => FROM + i * .5); ribbon.querySelector('.band').style.background = `linear-gradient(90deg, ${steps.map((h) => { const a = css(house.skyAt(h)[3]); return `${a} ${X(h - .25).toFixed(1)}% ${X(h + .25).toFixed(1)}%`; }).join(', ')})`; }
/** One dot for each sentence still to be heard, piled over the hour it happens in. */
function marks() { const pile = {}; ribbon.querySelector('.marks').innerHTML = DAY.filter((d, n) => !d.always && lines[d.id] && !kept.heard.includes(d.id) && DAY.findIndex((q) => q.id === d.id) === n).map((d) => { const h = Math.min(TO - .6, Math.floor(d.from + (d.to - d.from) / (d.to - d.from > 3 ? 2 : 4)) + .5), k = (pile[h] = (pile[h] ?? -1) + 1); return `<i style="left:${X(h).toFixed(1)}%;bottom:${62 + k * 10}px"></i>`; }).join(''); }
const knob = ribbon.querySelector('.knob'); let held = false;
function showHour() { knob.style.left = X(S.hour) + '%'; knob.classList.toggle('moon', S.hour > 18.9); ribbon.setAttribute('aria-valuenow', S.hour.toFixed(1)); ribbon.setAttribute('aria-valuetext', S.hour < 11.5 ? 'morning' : S.hour < 16 ? 'midday' : S.hour < 19 ? 'evening' : 'night'); }
const go = (h) => { close(); house.setHour(h, true); showHour(); }, drag = (e) => { const r = ribbon.getBoundingClientRect(); go(FROM + (e.clientX - r.left) / r.width * (TO - FROM)); };
ribbon.addEventListener('pointerdown', (e) => { held = true; try { ribbon.setPointerCapture(e.pointerId); } catch {} drag(e); }); ribbon.addEventListener('pointermove', (e) => { if (held) drag(e); }); for (const n of ['pointerup', 'pointercancel']) ribbon.addEventListener(n, () => { held = false; });
ribbon.addEventListener('keydown', (e) => { const k = { ArrowLeft: -.5, ArrowRight: .5 }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); go(S.hour + k); } });
house.each((dt) => { if (started && !S.paused && !held && shelf.hidden) { const h = S.hour + dt / HOUR; if (h >= TO - .01) house.setHour(FROM, true); else S.hour = h; } showHour(); ambient.hourly(S.hour); if (open) putBalloon(); if (started && (due -= dt) < 0) { due = .4; buttons(); } });

// ---- English, and what I heard today
function english(on) { kept.en = on; save(); $('english').setAttribute('aria-pressed', on); if (open) { en.textContent = on ? lines[open.id].gloss : ''; measure(); putBalloon(); } }
$('english').addEventListener('click', () => { sfx.tap(); english(!kept.en); }); $('english').setAttribute('aria-pressed', kept.en);
function openShelf() {
  sfx.tap(); close(); shelf.hidden = false; const grid = shelf.querySelector('.grid'), list = kept.heard.filter((id) => lines[id]); grid.innerHTML = list.length ? '' : '<p class="none" lang="en">Touch somebody in the house, and what you hear will be here.</p>';
  for (const id of list) { const l = lines[id], b = el('button', 'card', `${kept.pics[id] ? `<img alt="" src="${kept.pics[id]}">` : ''}<p class="say" lang="yo">${written(l)}</p>${kept.en ? `<p class="en" lang="en">${l.gloss}</p>` : ''}`); b.addEventListener('click', async () => { const mine = ++token, on = () => mine === token; audio.stop(); grid.querySelectorAll('.on').forEach((n) => n.classList.remove('on')); b.classList.add('on'); b.querySelector('.mute')?.remove(); const ok = await sound(l, on, () => follow(b, l, on)); if (!ok) b.querySelector('.say').insertAdjacentHTML('beforeend', ' <span class="mute">🔇</span>'); if (on()) b.classList.remove('on'); }); grid.append(b); }
  $('close').focus({ preventScroll: true });
}
function shut() { sfx.tap(); token++; audio.stop(); shelf.hidden = true; }
$('heard').addEventListener('click', openShelf); $('close').addEventListener('click', shut);

async function start() { await ready; started = true; marks(); ambient.begin(); house.setHour(FROM + .02, true); audio.preload(Object.values(lines).map((l) => l.url)); if (!kept.turned) setTimeout(() => { if (!kept.turned && !open) $('swipe').classList.add('on'); }, 5000); }
window.__game = { house, S, lines, words, LOG, kept, hear, go, close, get started() { return started; }, get open() { return open; }, STAT: house.STAT };

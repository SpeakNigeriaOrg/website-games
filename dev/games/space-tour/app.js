// Come In: a grandmother shows a visitor round her home, one stop at a time. A lesson in a place. Nothing is asked that can be got wrong.
//   a stop       she walks to a thing and the view follows; its name; a whole recorded sentence, acted; one line of English about it; an invitation to touch it.
//                Nobody touches: she does it once more and goes on. So the tour carries itself to the end.
//   walk-through all the sentences once more, acted, with no English
//   looking round  the visitor turns the room and touches what they like (a touch: its name; again: a sentence). The tour waits, then goes on from where it was.
// Everything is recorded as "shown". Every Yorùbá form and every meaning is read from the kit: tour.js says which.
import { createShell, audio, sfx, memory, setPace, path, el } from '../engine/engine.js';
import { usable } from '../engine/recording.js';
import { THINGS, TOURS, SENTENCE_OF, REWORD } from './tour.js';
import * as room from './room.js';
import { media } from '../engine/media.js';

setPace(1);
const Q = new URLSearchParams(location.search), KEEP = 'yo-space-tour-v1', KIT = new URL('../content/', import.meta.url).href, YOUR_GO = 5000, AWAY = 9000, $ = (id) => document.getElementById(id);
const label = $('label'), line = $('line'), tag = $('tag'), goEl = $('go'), balloon = $('balloon'), words = balloon.querySelector('.in'), nextBtn = $('next'), backBtn = $('back'), strip = $('strip'), panel = $('panel'), hot = $('hot');
const kept = (() => { const d = { seen: {} }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
// Opened with a word list (?path=..&focus=<kit ids>): one short tour of only those words, in the order of the two long ones, which stay a touch away.
if (path.active) { const l = Object.values(TOURS).flatMap((t) => t.stops).filter((s) => path.focus.includes(s.word ?? THINGS[s.thing])); if (l.length) TOURS.mine = { name: 'My words', stops: l }; }
let tour = TOURS.mine ? 'mine' : TOURS[Q.get('tour')] ? Q.get('tour') : 'things', at = +(Q.get('at') ?? 0), phase = 'start', token = 0, lastTurn = -1e9, invited = null, up = null, started = false, W = {}, X = {}; const LOG = [], SHOWN = [], TAGS = [];
const stops = () => TOURS[tour].stops, stop = () => stops()[at], low = (s) => s.normalize('NFC').toLowerCase(), wordOf = (s) => W[s.word ?? THINGS[s.thing]], never = new Promise(() => {});

// ---- the kit
const json = async (f) => (await fetch(KIT + f)).json(), shell = createShell({ kit: false, onStart: start, replay: () => {}, answerable: true, onIdle() {} });
const ready = (async () => {
  const [content, exs, timings, parts] = await Promise.all(['content.json', 'examples.json', 'timings.json', 'parts.json'].map(json));
  for (const p of [...parts.pieces, ...parts.words]) W[p.id] = { id: p.id, display: p.display, gloss: p.gloss, url: null };
  for (const w of content.words) W[w.id] = { id: w.id, display: w.display, gloss: w.gloss, url: usable(w, 'hear') ? media(KIT + w.audio) : null, ms: w.durationS * 1000 };
  for (const e of exs.examples) {
    if (!e.audio || e.captureFault || e.checks?.length || e.releaseOk === false) continue; let en = e.gloss.trim(); const fix = REWORD[e.id]; if (fix) en = en.replace(...fix); en = en[0].toUpperCase() + en.slice(1); if (!/[.?!]$/.test(en)) en += '.';
    X[e.id] = { id: e.id, display: e.display, en, url: media(KIT + e.audio), ms: e.durationS * 1000, tokens: e.tokens.map((t, i) => { const a = timings.sentences[e.id]?.[i]; return { text: t.text, id: t.kitId, at: a && a[2] >= timings.cutOff ? a : null }; }) };
  }
})();

// ---- words on the screen
const cut = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu), bare = (c) => c.replace(/[\u0300\u0301\u0304]/g, '').toLowerCase();
/** The stretch of a longer name that holds a part's letters. A vowel two parts share carries the tone of the join, so tone marks are set aside; dots under letters are not. */
function findIn(whole, part) { const a = cut(whole), b = cut(part).map(bare); for (let i = 0; i <= a.length - b.length; i++) if (b.every((c, k) => bare(a[i + k]) === c)) return [i, i + b.length]; return null; }
function litName(w, ids = []) { const l = cut(w.display), on = ids.map((id) => findIn(w.display, W[id].display)).filter(Boolean), j = (a, b) => l.slice(a, b).join('').normalize('NFC'); let out = '', i = 0, n = 0; for (const [a, b] of on.sort((p, q) => p[0] - q[0])) { if (b <= i) continue; const c = Math.max(a, i); out += j(i, c) + `<b class="lit${n++ % 2 ? ' two' : ''}">${j(c, b)}</b>`; i = b; } // a vowel two parts share is lit with the first
  return out + j(i);
}
const mute = '<span class="mute" role="img" aria-label="no sound">🔇</span>';
function written(x, mark = []) { let s = x.display, out = ''; x.tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; out += s.slice(0, k) + `<span data-i="${i}"${mark.includes(i) ? ' class="own"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return out + s; }
function put(html, long = false) { label.innerHTML = html; label.className = long ? 'long' : label.textContent.length > 13 ? 'mid' : ''; fitPanel(); }
function english(html = '') { line.innerHTML = html; fitPanel(); }
/** The line for a stop, with every form and meaning put in from the kit. */
function lineOf(s) {
  const x = X[s.ex], y = s.also && X[s.also.ex], yo = (t) => `<b lang="yo">${t}</b>`;
  return s.say.replace(/\{(m2?|t2?:\d+|w:[^}]+)\}/g, (_, k) => (k === 'm' ? `“${x.en}”` : k === 'm2' ? `“${y.en}”` : k.startsWith('t:') ? yo(x.tokens[+k.slice(2)].text) : k.startsWith('t2:') ? yo(y.tokens[+k.slice(3)].text) : yo(W[k.slice(2)].display)));
}
const markOf = (s) => [...s.say.matchAll(/\{t:(\d+)\}/g)].map((m) => +m[1]);
function follow(node, x, live) { const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < x.ms; x.tokens.forEach((k, i) => node.querySelector(`[data-i="${i}"]`)?.classList.toggle('now', go && !!k.at && t >= k.at[0] && t < k.at[1])); if (go) requestAnimationFrame(step); }; step(); }
function fitPanel() { const flat = innerHeight < 480; room.margins(flat ? 8 : 74, innerHeight - (flat ? innerHeight - 134 : panel.offsetTop)); putBalloon(); }

// ---- her voice. The balloon is always on her: bars moving while she speaks, a way to hear it again after, and a crossed speaker when no sound came
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>';
function speech(state) { balloon.className = state ? 'on ' + state : ''; if (state) { words.innerHTML = { talk: BARS, rest: AGAIN, fail: '<span class="mute">🔇</span>' + AGAIN }[state]; putBalloon(); } }
function putBalloon() {
  if (!balloon.classList.contains('on')) return; const p = room.headAt(), w = balloon.offsetWidth, h = balloon.offsetHeight, over = p.y - h - 14 >= 70, left = p.x < w + 44 ? false : p.x > innerWidth - w - 44 ? true : room.facing() === 'r'; // beside her, behind her back: never over the thing she shows
  const x = Math.max(8, Math.min(innerWidth - w - 8, over ? p.x - w * .4 : left ? p.x - w - 30 : p.x + 30)), y = over ? p.y - h - 14 : Math.max(70, p.y + 4); balloon.dataset.side = over ? 'over' : left ? 'left' : 'right'; balloon.style.left = x + 'px'; balloon.style.top = y + 'px'; balloon.style.setProperty('--tx', Math.max(18, Math.min(w - 18, p.x - x)) + 'px');
}
async function sound(x, live, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), room.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([x.url]), room.wait(5000).then(() => [null])]); if (!buf) { x.url = x.url.split('?')[0] + '?again=' + Date.now(); return false; }
  if (!live()) return true; LOG.push(x.display); begun?.(); await Promise.race([audio.play(x.url), room.wait((x.ms || 4000) + 3000)]); return true; // a sound that is held back half way must not hold the tour
}
/** She says it: a word or a whole sentence. */
async function says(x, live, begun) {
  speech('talk'); const ok = x.url ? await sound(x, live, () => { room.talk(x.ms); if (x.gloss && W[x.id]) memory.seen(x.id, true, { kind: 'shown' }); begun?.(); }) : false; if (!live()) return ok; room.hush(); speech(ok ? 'rest' : 'fail'); return ok;
}

// ---- the tour
function begin() { const mine = ++token; audio.stop(); invited = null; untag(); goEl.className = ''; label.onclick = null; document.body.classList.remove('away'); return () => mine === token; }
/** Waits for a promise, and for nobody to be turning the room or away from the page. If the tour has moved on meanwhile it never comes back. */
const step = (live) => async (p) => { const v = await p; return live() ? v : never; };
const still = async (live) => { while (live() && (document.hidden || performance.now() - lastTurn < 3500)) await room.wait(200); };
const readFor = (html) => Math.max(2400, html.replace(/<[^>]+>/g, '').split(/\s+/).length * 330 + 700);

async function visit(i, from = 'walk') {
  at = i; if (i >= stops().length) return walkThrough(); const live = begin(), $_ = step(live), s = stop(), w = wordOf(s), x = X[s.ex]; phase = 'walk'; marks(); room.tidy(); speech(''); put(''); english(''); room.ready(s.act); room.follow(s.thing);
  audio.preload([w.url, x.url, X[stops()[i + 1]?.ex]?.url]); await $_(room.go(s.thing)); await $_(room.wait(250));
  if (from === 'walk') {
    phase = 'name'; if (s.nameAct) room.act(s.nameAct); room.point(s.thing); if (s.thing !== 'dad') room.hop(s.thing, .8); put(`<span class="w">${litName(w)}</span>${w.url ? '' : mute}`); up = s.thing;
    if (w.url) await $_(says(w, live)); else await $_(room.wait(1300)); await $_(room.wait(550));
  }
  phase = 'sentence'; put(written(x), true); room.act(s.act); if (s.thing === 'dad') { room.hopWho('dad'); } await $_(room.wait(300)); let ok = await $_(says(x, live, () => follow(label, x, live))); await $_(room.wait(ok ? 700 : 2400));
  if (s.also) { const y = X[s.also.ex]; room.act(s.also.act); await $_(room.wait(350)); put(written(y), true); await $_(says(y, live, () => follow(label, y, live))); await $_(room.wait(600)); put(`<div>${written(x, markOf(s))}</div><div>${written(y, [1])}</div>`, true); }
  phase = 'line'; if (!s.also) put(written(x, markOf(s)), true); const en = lineOf(s); english(en); SHOWN.push(en.replace(/<[^>]+>/g, '')); for (const n of s.nodes ?? []) memory.seen(n, true, { kind: 'shown' });
  if (s.parts) { put(`<span class="w">${litName(w, s.parts)}</span>`); if (s.to) { await $_(room.wait(900)); room.whole(room.yawTo(s.to)); room.point(s.to); across(s); } }
  const read = room.wait(readFor(en));
  if (s.then) { await $_(room.wait(1500)); const both = s.then.map((t) => (t.w ? W[t.w] : X[t.ex])); put(both.map((b, k) => `<span class="one" data-k="${k}">${b.display}</span>`).join(''), !!s.then[1].ex); for (const [k, b] of both.entries()) { const q = label.querySelector(`[data-k="${k}"]`); if (s.then[k].at) room.hopWho(s.then[k].at); await $_(says(b, live, () => q.classList.add('now'))); q.classList.remove('now'); await $_(room.wait(450)); } }
  await $_(read); await $_(still(live)); kept.seen[tour + i] = 1; save(); marks();
  // an invitation, not a test
  phase = 'go'; untag(); room.follow(s.thing); if (!s.parts) put(`<span class="w">${litName(w)}</span>${w.url ? '' : mute}`); goEl.className = 'on'; placeGo(); const touched = await $_(Promise.race([new Promise((r) => { invited = r; }), room.wait(YOUR_GO).then(() => false)])); invited = null; goEl.className = '';
  phase = 'again'; if (!touched) room.point(s.thing); await $_(answer(s, w, live)); await $_(room.wait(touched ? 700 : 500)); await $_(still(live)); visit(i + 1);
}
/** The thing responds and its name is said again. */
async function answer(s, w, live) { if (s.thing === 'dad') room.hopWho('dad'); else room.touchPlay(s.thing); put(`<span class="w">${litName(w, s.parts)}</span>${w.url ? '' : mute}`); if (w.url) await says(w, live); else await room.wait(900); }
let tagged = null;
function across(s) { const o = W[THINGS[s.to]]; tag.innerHTML = litName(o, s.parts); tagged = s.to; TAGS.push(s.to); tag.className = 'on'; room.hop(s.to, .8); sfx.pop(); putTag(); }
function untag() { tagged = null; tag.className = ''; }
function putTag() { if (!tagged) return; const r = room.rectOf(tagged), w = tag.offsetWidth, h = tag.offsetHeight, b = balloon.getBoundingClientRect(), x = Math.max(8, Math.min(innerWidth - w - 8, r.x + r.w / 2 - w / 2)); let y = r.y - h - 10; if (b.width && x < b.right && x + w > b.left && y < b.bottom + 8 && y + h > b.top) y = 0; tag.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.x + r.w / 2 - w / 2)) + 'px'; tag.style.top = (y < 72 ? r.y + r.h + 8 : y) + 'px'; }
function placeGo() { if (!goEl.classList.contains('on')) return; const r = room.rectOf(stop().thing), w = goEl.offsetWidth; goEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.x + r.w / 2 - w / 2)) + 'px'; goEl.style.top = Math.max(76, Math.min(panel.offsetTop - goEl.offsetHeight - 4, r.y + r.h - 10)) + 'px'; }

/** She goes round once more, and only the Yorùbá is heard. */
async function walkThrough() {
  const live = begin(), $_ = step(live), l = stops(); phase = 'round'; at = l.length; marks(); english(''); put(''); speech(''); room.tidy(); audio.preload(l.map((s) => X[s.ex].url));
  for (const [i, s] of l.entries()) {
    await $_(still(live)); room.tidy(300); speech(''); room.ready(s.act); room.follow(s.thing); mark(i); await $_(room.go(s.thing, 750)); const x = X[s.ex]; put(written(x), true); room.act(s.act); await $_(room.wait(200)); await $_(says(x, live, () => follow(label, x, live))); await $_(room.wait(450));
    if (s.also) { const y = X[s.also.ex]; room.act(s.also.act); put(written(y), true); await $_(says(y, live, () => follow(label, y, live))); await $_(room.wait(450)); }
  }
  kept.seen[tour + 'round'] = 1; save(); end();
}
function end() { const live = begin(); phase = 'end'; path.done(); room.tidy(); marks(); speech(''); put(''); english(''); room.whole(-.3); room.go('home').then(() => { if (live()) room.settle('home'); }); }

// ---- the visitor looks round alone: the tour waits, and goes on by itself when nobody has touched anything for a while
let backTo = null;
async function lookAt(id) {
  const again = up === id && document.body.classList.contains('away'); if (phase !== 'away') backTo = { i: at, from: phase }; const wasEnd = backTo.from === 'end', live = begin(); phase = 'away'; document.body.classList.add('away'); english(''); shell.touched(); sfx.pop();
  const w = id === 'dad' ? W.baba_father : W[THINGS[id]], x = X[SENTENCE_OF[id]]; up = id; if (id !== 'dad') room.touchPlay(id); room.settle();
  if (again && x) { put(written(x), true); await says(x, live, () => follow(label, x, live)); } else { put(`<span class="w">${litName(w)}</span>${w.url ? '' : mute}`); if (w.url) await says(w, live); }
  if (!live()) return; do { await room.wait(500); } while (live() && performance.now() - Math.max(lastTurn, lastTouch) < AWAY); if (live() && !wasEnd) carryOn();
}
let lastTouch = -1e9;
function carryOn() { const b = backTo; backTo = null; if (b.i >= stops().length) return visit(b.i); visit(['go', 'again'].includes(b.from) ? b.i + 1 : b.i); }
function touch(id) {
  lastTouch = performance.now(); if (id === 'ma') { sfx.tap(); return again(); }
  if (invited && id === stop().thing) { const r = invited; invited = null; sfx.pop(); return r(true); } lookAt(id);
}
/** Hear the sentence of this stop again. */
function again() { if (phase === 'away') { const id = up; if (id) lookAt(id); return; } if (phase === 'end' || phase === 'round') return visit(stops().length); visit(at, 'sentence'); }

// ---- the buttons
function next() { sfx.tap(); if (phase === 'end') return change(tour === 'things' ? 'doing' : 'things'); if (at >= stops().length) return end(); const i = (phase === 'away' ? backTo.i : at) + 1; visit(i); }
function back() { sfx.tap(); if (at > 0) visit(at - 1); }
function change(t) { tour = t; at = 0; up = null; dressStrip(); visit(0); }
nextBtn.addEventListener('click', next); backBtn.addEventListener('click', back); balloon.addEventListener('click', () => { sfx.tap(); again(); }); document.querySelector('.replay-btn')?.remove(); document.querySelector('.ear')?.remove();
for (const [k, t] of Object.entries(TOURS)) { const b = el('button', '', t.name); b.dataset.tour = k; b.addEventListener('click', () => { sfx.tap(); change(k); }); $('tours').append(b); }
let pics = null;
function dressStrip() {
  pics ??= room.pictures(); strip.replaceChildren(...stops().map((s, i) => { const b = el('button'), c = el('canvas'), p = pics[s.act === 'sleep' ? 'kid' : s.thing]; c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); b.append(c); b.setAttribute('aria-label', 'Stop ' + (i + 1)); b.addEventListener('click', () => { sfx.tap(); visit(i); }); return b; }),
    (() => { const b = el('button', 'round'), c = el('canvas'), p = pics.ma; c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); b.append(c, el('span', '', '↻')); b.setAttribute('aria-label', 'Once round with no English'); b.addEventListener('click', () => { sfx.tap(); visit(stops().length); }); return b; })());
}
function mark(i) { [...strip.children].forEach((b, k) => b.classList.toggle('here', k === i)); const b = strip.children[i]; if (b) strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }
function marks() {
  [...strip.children].forEach((b, k) => b.classList.toggle('seen', !!kept.seen[tour + (k === stops().length ? 'round' : k)])); mark(at); backBtn.disabled = at === 0; for (const b of $('tours').children) b.classList.toggle('on', b.dataset.tour === tour);
  nextBtn.querySelector('span').textContent = phase === 'end' ? TOURS[tour === 'things' ? 'doing' : 'things'].name : 'Next';
}

// ---- where a touch may land
const btn = Object.fromEntries([...Object.keys(THINGS), 'dad'].map((id) => { const b = el('button'); b.dataset.choice = id; b.setAttribute('aria-label', 'a thing in the room'); b.__tap = () => touch(id); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); b.hidden = true; hot.append(b); return [id, b]; }));
let seen = [], due = 0; function look() { due = 0; seen = room.visibleNow(); for (const id in btn) { const b = btn[id], on = seen.includes(id); b.hidden = !on; if (!on) continue; const r = room.rectOf(id), w = Math.max(44, r.w), h = Math.max(44, r.h); Object.assign(b.style, { left: r.x + r.w / 2 - w / 2 + 'px', top: r.y + r.h / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px', zIndex: r.w * r.h > 14000 ? 1 : 2 }); } }
room.whenTurned(() => { putBalloon(); putTag(); placeGo(); if (!due) due = setTimeout(look, 160); });
room.hand($('view'), { onTurn() { if (performance.now() - lastTurn > 400) room.whole(); lastTurn = performance.now(); shell.touched(); }, onTouch(x, y, e) { look(); const id = room.pick(x, y, seen); if (id) shell.take(btn[id] ?? hot, () => touch(id), e); else sfx.tick(); } });
addEventListener('keydown', (e) => { if (!started) return; const k = { a: -.4, A: -.4, d: .4, D: .4 }[e.key]; if (k) { lastTurn = performance.now(); room.whole(room.view.yaw + k); } if (e.key === 'n' || e.key === 'N') next(); if (e.key === 'b' || e.key === 'B') back(); });
addEventListener('resize', fitPanel);

dressStrip(); fitPanel();
async function start() { await ready; shell.unlock(); started = true; visit(at); }
window.__game = { get started() { return started; }, get tour() { return tour; }, get at() { return at; }, get phase() { return phase; }, get seen() { return seen; }, get stops() { return stops(); }, get up() { return up; }, get tagged() { return tagged; }, get words() { return W; }, get sentences() { return X; }, lineOf, kept, visit, room, LOG, SHOWN, TAGS, STAT: room.STAT, TOURS, THINGS };

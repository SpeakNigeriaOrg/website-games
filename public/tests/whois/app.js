// Who Goes Where?: a small detective puzzle that is read. Everybody in the scene says something in Yorùbá; put each thing or person where their words allow. cases.js holds the cases,
// solve.js what a clue means. Nothing is scored but this: how many cases were solved without touching a word to see its English.
//   ?case=1..6   begin there      &one   only that case      ?first=1   show me first: a practice round with the English comes before each case
import { createShell, sfx, finale, confetti, shuffle, first, reducedMotion, centre, audio } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { strip, art, film } from '../slides/people.js';
import { TALL, STRIPS } from '../slides/art/meta.js';
import { CASES, PRACTICE, GLOSS, ANIMALS } from './cases.js';
import { broken, words } from './solve.js';
const $ = (id) => document.getElementById(id), G = $('game'), calm = reducedMotion(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), pic = (n) => media(art(n)), E = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
const KEEP = 'yo-whois-v1', saved = (() => { try { return JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch { return {}; } })(), save = () => { if (!ONE) try { localStorage.setItem(KEEP, JSON.stringify({ at, clean })); } catch { /* this visit only */ } };
const ONE = new URLSearchParams(location.search).has('one'), asked = +new URLSearchParams(location.search).get('case'); let at = asked >= 1 && asked <= CASES.length ? asked - 1 : Math.min(saved.at ?? 0, CASES.length - 1), clean = saved.clean ?? {}; // case id -> solved without help
let C = null, where = {}, pieces = new Map(), targets = [], figs = new Map(), lines = [], sel = null, drag = null, helped = false, phase = 'start', turn = 0, answer = null, drill = false;

// ---- painted people
function figure(who) {
  const e = E('i', 'fig'); e.style.setProperty('--tall', TALL[who]); let run = null, n = 0;
  const act = (id) => { const S = STRIPS[id], k = ++n, src = media(strip(id, who)), i = new Image(); const go = () => { if (k !== n) return; run?.cancel(); e.style.backgroundImage = `url("${src}")`; e.style.backgroundSize = S[0] * 100 + '% 100%'; e.style.backgroundPosition = '0 0'; e.dataset.act = id; e.style.translate = id === 'sleep' && C.kind === 'give' ? (innerWidth > innerHeight ? '6% 0' : '34% 0') : ''; if (!calm) run = film(e, S[0], S[1]); }; i.onload = go; i.src = src; if (i.complete && i.naturalWidth) go(); };
  return { e, act, /** a moment of something, and then standing again */ once(id) { act(id); const k = n; setTimeout(() => { if (k === n && phase !== 'solved' && phase !== 'sheet') act('smile'); }, 1300); }, stop() { n++; run?.cancel(); } };
}
/** What is recorded of the practice sets. In a case where every sentence can be heard, somebody touched with empty hands says theirs */
const voices = fetch('../units/sets.json').then((r) => r.json()).then((d) => new Map(Object.values(d).flatMap((s) => [...s.lines, ...s.frames]).filter((l) => l.audio).map((l) => [l.yo, media(new URL('../' + l.audio, import.meta.url).href)]))).catch(() => new Map()); let said = new Map(); voices.then((m) => { said = m; });
const speaks = () => C.kind === 'give' && C.clues.every((q) => said.has(q.yo));
const isAnimal = (w) => ANIMALS.includes(w);

// ---- words that can be touched
let wordT = 0; const hush = () => { $('word').classList.remove('on'); document.querySelectorAll('.line b.on').forEach((b) => b.classList.remove('on')); };
function bubble(clues) {
  const b = E('div', 'bubble'); for (const q of clues) { const l = E('div', 'line'); l.lang = 'yo'; words(q.yo, GLOSS).forEach((w, i) => { if (i) l.append(' '); l.append(Object.assign(document.createElement('b'), { textContent: w.text })); l.lastChild.dataset.en = w.en; });
    if (drill) { const s = E('small', ''); s.lang = 'en'; s.textContent = q.en; l.append(s); } b.append(l); lines.push({ q, e: l }); }
  b.addEventListener('click', (ev) => { ev.stopPropagation(); let bestB = null, d = 1e9; for (const w of b.querySelectorAll('b')) for (const r of w.getClientRects()) { const x = Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), y = Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom), k = x + y * 2; if (k < d) { d = k; bestB = [w, r]; } } if (bestB) tell(...bestB); });
  return b;
}
function tell(w, r) {
  hush(); helped = true; sfx.tap(); w.classList.add('on'); const t = $('word'); t.textContent = w.dataset.en; t.classList.add('on'); const W = t.offsetWidth, H = t.offsetHeight; t.style.left = Math.max(6, Math.min(innerWidth - W - 6, r.left + r.width / 2 - W / 2)) + 'px'; t.style.top = (r.top - H - 5 > 4 ? r.top - H - 5 : r.bottom + 5) + 'px'; clearTimeout(wordT); wordT = setTimeout(hush, 3200);
}

// ---- a case on the screen. A piece is what is carried (a thing in 'give', a person or an animal in 'put'); a target is where it can go
function build() {
  for (const f of figs.values()) f.stop(); hush(); turn++; C = (drill ? PRACTICE : CASES)[at]; G.classList.toggle('drill', drill); where = {}; pieces = new Map(); figs = new Map(); lines = []; targets = []; sel = null; helped = false; const give = C.kind === 'give';
  G.replaceChildren(); const bg = `url("${pic('place-' + C.place)}")`; G.style.backgroundImage = give ? bg : 'none'; const h = E('header', ''); h.append(E('b', '', `${ONE ? '' : `<i>${at + 1} of ${CASES.length}</i> `}${C.title}`), E('span', '', `${drill ? '<em>Practice, with English.</em> ' : first.on ? '<em>On your own now.</em> ' : ''}${C.ask}${speaks() ? ' Touch a person to hear them.' : ''}`)); if (drill) { const b = E('button', 'skip', 'Skip'); b.type = 'button'; b.setAttribute('aria-label', 'Skip the practice'); b.onclick = () => { if (phase !== 'play') return; sfx.tap(); drill = false; build(); }; h.append(b); } G.append(h);
  const tray = E('div', 'tray'), byWho = (w) => C.clues.filter((q) => q.by === w);
  const target = (id, e) => { const t = { id, e }; targets.push(t); e.dataset.choice = ''; e.__tap = () => touchTarget(t); return t; };
  if (give) { const rows = E('div', 'rows'); for (const w of C.people) { const r = E('div', 'who'), man = E('div', 'man'), hand = E('div', 'hand'), f = figure(w); f.act('smile'); man.append(f.e); r.append(man, bubble(byWho(w)), hand); rows.append(r); figs.set(w, f); const t = target(w, r); t.hold = hand; r.addEventListener('click', () => touchTarget(t)); } G.append(rows, tray); }
  else {
    const board = E('div', 'board'), world = E('div', 'world'), scene = E('div', 'scene'), set = E('div', 'set'), clues = E('div', 'clues' + (C.phone ? ' phone' : '')); scene.append(set); world.style.backgroundImage = bg; world.append(scene, tray); board.append(world, clues); G.append(board);
    const prop = (n, x, y, w, h2) => { const i = E('img', 'prop'); i.src = pic(n); i.alt = ''; put(i, x, y, w, h2); set.append(i); return i; }, spot = (id, x, y, w, h2) => { const e = E('div', 'spot'); put(e, x, y, w, h2); set.append(e); const t = target(id, e); t.hold = e; e.addEventListener('click', () => touchTarget(t)); return e; };
    if (C.id === 'yard') { prop('tree', -8, 0, 196, 196); prop('table', 168, 52, 172, 172); spot('tree', 58, 12, 64, 58); spot('undertree', 112, 136, 64, 58); spot('table', 222, 36, 64, 58); spot('undertable', 222, 126, 64, 58); }
    else { if (!C.buffet) prop('market', -30, 62, 112, 112); C.targets.forEach((t, i) => { const e = C.buffet ? spot(t.id, 6 + i * 66.5, 14, 62, 132) : spot(t.id, 68 + i * 52, 42, 50, 130); e.append(E('span', 'num', i + 1)); if (t.art) { const d = E('img', 'dish'); d.src = pic(t.art); d.alt = ''; put(d, 11 + i * 66.5, 118, 52, 52); set.append(d); const num = e.querySelector('.num'); num.remove(); num.style.cssText = `left:calc(var(--s) * ${37 + i * 66.5});top:calc(var(--s) * 172);bottom:auto`; set.append(num); } }); if (C.buffet) { const b = E('div', 'buffet'); put(b, -400, 138, 1140, 64); set.append(b); } }
    if (C.phone) for (const q of C.clues) { const r = E('div', 'say'); const i = E('img', ''); i.src = pic('face-' + C.phone); i.alt = ''; r.append(i, bubble([q])); clues.append(r); }
    else for (const w of [...new Set(C.clues.map((q) => q.by))]) { const r = E('div', 'say'), i = E('img', ''); i.src = pic('face-' + w); i.alt = ''; r.append(i, bubble(byWho(w))); clues.append(r); r.dataset.who = w; }
  }
  const carried = give ? C.targets.map((t) => ({ id: t.id, src: t.art })) : C.people.map((w) => ({ id: w, src: isAnimal(w) ? w : 'face-' + w, who: isAnimal(w) ? null : w }));
  for (const p of shuffle(carried)) { const cell = E('div', 'cell'), b = E('button', 'piece' + (give || !p.who ? ' animal' : '')); b.type = 'button'; b.dataset.id = p.id; b.dataset.choice = ''; b.setAttribute('aria-label', 'Pick this up'); const i = E('img', p.who ? 'face' : ''); i.src = pic(p.src); i.alt = ''; b.append(i); const P = { ...p, e: b, cell, on: null, img: i }; if (p.who) { P.fig = figure(p.who); figs.set(p.who, P.fig); } cell.append(b); tray.append(cell); pieces.set(p.id, P); hold(P); cell.addEventListener('click', () => { if (sel && sel.on && !cell.firstChild) move(sel, null); }); b.__tap = () => touchPiece(P); }
  fit(); requestAnimationFrame(fit); phase = 'play'; shell.unlock(); answer = shell.decision({ options: pieces.size, by: 'meaning' });
}
const put = (e, x, y, w, h) => { e.style.cssText += `left:calc(var(--s) * ${x});top:calc(var(--s) * ${y});width:calc(var(--s) * ${w});height:calc(var(--s) * ${h});`; };
function fit() {
  if (!C) return; const wide = innerWidth > innerHeight * 1.05; G.classList.toggle('wide', wide); G.classList.toggle('short', innerHeight < 480);
  if (C.kind === 'give') { const m = G.querySelector('.man'); if (m) { const tall = wide ? G.querySelector('.rows').clientHeight - Math.max(...[...G.querySelectorAll('.bubble')].map((b) => b.offsetHeight)) - 22 : m.clientHeight - 4; G.style.setProperty('--u', Math.min(tall / 1.5, wide ? 250 : 112, m.clientWidth * (wide ? 1.9 : 1.3)) + 'px'); } }
  else { const s = G.querySelector('.scene'); if (s) { const k = Math.min(s.clientWidth / 340, s.clientHeight / 202, 2.4); G.style.setProperty('--s', k + 'px'); G.style.setProperty('--u', k * 84 + 'px'); } }
}

// ---- carrying
function pickUp(P) { hush(); sel?.e.classList.remove('sel'); sel = P; P?.e.classList.add('sel'); G.classList.toggle('carry', !!P); calmDown(); }
function touchPiece(P) { if (phase !== 'play') return; if (sel && sel !== P && P.on) { move(sel, P.on); return; } if (sel === P) { pickUp(null); sfx.tick(); return; } sfx.tap(); pickUp(P); }
function touchTarget(t) { if (phase !== 'play') return; const here = [...pieces.values()].find((p) => p.on === t); if (sel) { if (here === sel) pickUp(null); else move(sel, t); } else if (here) touchPiece(here); else if (figs.has(t.id)) { if (speaks()) { const q = C.clues.find((x) => x.by === t.id); if (q) audio.play(said.get(q.yo)); } else sfx.tap(); figs.get(t.id).once(PLAY[played++ % PLAY.length]); } } // somebody touched with empty hands plays a little: it says nothing about the clues
const PLAY = ['laugh', 'dance', 'wave', 'jump', 'clap']; let played = 0;
/** P goes to target t (or back to the tray). Whatever is there already changes places with it */
function move(P, t) {
  const other = t && [...pieces.values()].find((p) => p.on === t && p !== P), from = P.on; pickUp(null); settle(P, t); if (other) settle(other, from); sfx.tap(); navigator.vibrate?.(8); calmDown();
  if ([...pieces.values()].every((p) => p.on)) check();
}
function settle(P, t) {
  const a = (P.ghostAt ?? centre(P.e)); P.ghostAt = null; P.on?.hold.classList.remove('full'); P.on = t; (t ? t.hold : P.cell).append(P.e);
  for (const x of targets) x.hold.classList.toggle('full', [...pieces.values()].some((p) => p.on === x)); if (P.fig) { if (t) { P.e.append(P.fig.e); P.fig.once('wave'); } else P.fig.e.remove(); }
  const b = centre(P.e); if (!calm) P.e.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: '0 0', offset: .7 }, { translate: '0 -5px', offset: .85 }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' });
}
function hold(P) {
  const e = P.e; let down = null;
  e.addEventListener('pointerdown', (ev) => { if (phase !== 'play' || ev.button > 0) return; ev.preventDefault(); down = { x: ev.clientX, y: ev.clientY }; try { e.setPointerCapture(ev.pointerId); } catch { /* a made-up touch */ } });
  e.addEventListener('pointermove', (ev) => { if (!down) return; if (!drag && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 8) { pickUp(P); sfx.tap(); const g = E('div', 'held'); g.append(P.img.cloneNode()); const s = Math.max(62, Math.min(110, P.cell.offsetWidth * 1.2)); g.style.width = g.style.height = s + 'px'; document.body.append(g); drag = { P, g, t: null }; e.classList.add('gone'); } if (drag) { drag.g.style.left = ev.clientX + 'px'; drag.g.style.top = ev.clientY + 'px'; const t = nearest(ev.clientX, ev.clientY - 8); if (t !== drag.t) { drag.t?.e.classList.remove('over'); t?.e.classList.add('over'); drag.t = t; if (t) sfx.tick(); } } });
  const up = (ev) => { if (!down) return; down = null; if (!drag) { if (ev.type === 'pointerup') touchPiece(P); return; } const { g, t } = drag; drag = null; t?.e.classList.remove('over'); e.classList.remove('gone'); g.remove(); P.ghostAt = { x: ev.clientX, y: ev.clientY - 8 }; if (ev.type !== 'pointerup' || t === P.on) { pickUp(null); settle(P, P.on); } else move(P, t); };
  e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); e.addEventListener('click', (ev) => ev.stopPropagation());
}
const nearest = (x, y) => { let b = null, d = 46; for (const t of targets) { const r = t.e.getBoundingClientRect(), k = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) || Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) / 1e4; if (k < d) { d = k; b = t; } } return b; };

// ---- is it right?
const state = () => C.kind === 'give' ? Object.fromEntries([...pieces.values()].map((p) => [p.on?.id, p.id])) : Object.fromEntries([...pieces.values()].map((p) => [p.id, p.on?.id]));
function calmDown() { for (const l of lines) l.e.classList.remove('odd'); document.querySelectorAll('.huh').forEach((h) => { h.remove(); }); if (phase === 'play') for (const f of figs.values()) if (f.e.isConnected && f.e.dataset.act === 'look') f.act('smile'); }
async function check() {
  const k = turn; phase = 'look'; await wait(420); if (k !== turn) return; const no = broken(C, state()); answer(!no.length); if (no.length) { odd(no[0]); phase = 'play'; answer = shell.decision({ options: pieces.size, by: 'meaning' }); } else solved();
}
/** One sentence that is not true yet: it glows, and the person it is about wonders. Nothing says which of the others are true */
function odd(q) {
  sfx.bump?.(); const l = lines.find((x) => x.q === q).e; l.classList.add('odd'); l.scrollIntoView({ block: 'nearest' }); if (!calm) l.parentElement.animate([0, -7, 6, -4, 2, 0].map((x) => ({ translate: x + 'px 0' })), { duration: 420 });
  const w = q.mean.who, P = pieces.get(w), box = C.kind === 'give' ? targets.find((t) => t.id === w).e.querySelector('.man') : P.e; figs.get(w)?.act('look'); box.append(E('span', 'huh', '?')); if (C.kind === 'give') box.lastChild.style.cssText = `top:auto;bottom:calc(var(--u) * ${TALL[w] * 1.02})`; const thing = C.kind === 'give' ? [...pieces.values()].find((p) => p.on?.id === w).e : isAnimal(w) ? P.e : null; if (!calm) thing?.animate([0, -9, 9, -6, 6, 0].map((r) => ({ rotate: r + 'deg' })), { duration: 700, delay: 200 });
}
async function solved() {
  const k = turn; phase = 'solved'; shell.choices = () => [...document.querySelectorAll('.next')]; if (!drill) clean[C.id] = clean[C.id] || !helped; const give = C.kind === 'give', box = (w) => give ? targets.find((t) => t.id === w).e.querySelector('.man') : pieces.get(w).e; hush();
  const act = async (w) => { const f = figs.get(w), list = C.acts?.[w] ?? C.acts?.all ?? []; if (!f) { if (!calm) box(w).animate([{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 340, iterations: 4, easing: 'ease-out' }); return; } (give ? box(w).parentElement : box(w)).classList.add(give ? 'acting' : 'glad'); for (const [i, a] of list.entries()) { if (i) await wait(1300); if (k !== turn) return; f.act(a); } };
  const done = new Set(); for (const { q, e } of lines) { if (k !== turn) return; e.classList.add('true'); sfx.step?.(done.size); const w = q.mean?.who ?? q.by; if (!done.has(w)) { done.add(w); act(w); } await wait(520); }
  for (const w of C.people) if (!done.has(w)) { done.add(w); act(w); } confetti(innerWidth / 2, innerHeight * .35, 34); sfx.win?.(); await wait(1900); if (k !== turn) return; sheet();
}
function sheet() {
  const last = ONE || at === CASES.length - 1, o = E('div', 'solved'), s = E('div', 'sheet', `<h2>${drill ? 'Now read it on your own' : `Solved: ${C.title}`}</h2>${drill ? '<p>The next round has the same kind of sentences, but no English. If you get stuck, touch a word.</p>' : ''}<dl>${[...new Map(C.clues.map((q) => [q.yo, q])).values()].map((q) => `<dt lang="yo">${q.yo}</dt><dd>${q.en}</dd>`).join('')}</dl>`), b = E('button', 'next', drill ? 'On my own' : last ? 'Finish' : `Next: ${CASES[at + 1].title}`); b.type = 'button'; b.dataset.choice = ''; s.append(b); o.append(s); document.body.append(o); if (!calm) s.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  phase = 'sheet'; shell.unlock(); b.addEventListener('click', () => { if (phase !== 'sheet') return; sfx.tap(); o.remove(); if (drill) { drill = false; build(); } else if (ONE) { phase = 'end'; finale(`<p>${C.title}: solved!</p>`, open, { best: false }); } else if (last) { at = 0; save(); end(); } else { at++; save(); open(); } });
}
function open() { shell.choices = null; drill = first.on; build(); }
function end() {
  phase = 'end'; const n = CASES.filter((c) => clean[c.id]).length, f = finale(`<div class="end"><h2>All six solved</h2><p>${n ? `${n === 6 ? 'All of them' : n} without touching a word for help.` : 'Play again, and see how many you can solve without touching a word for help.'}</p><div class="tiles">${CASES.map((c, i) => `<button type="button" data-i="${i}">${clean[c.id] ? '⭐ ' : ''}${c.title}</button>`).join('')}</div></div>`, () => { clean = {}; at = 0; save(); open(); }, { best: false });
  f.querySelector('.end').style.cssText = 'display:grid;gap:10px;justify-items:center;width:100%'; f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { f.remove(); at = +b.dataset.i; open(); }; });
}
const shell = createShell({ first: true, kit: false, answerable: true, onIdle: () => {}, onStart: async () => { document.querySelector('.how-card')?.remove(); await voices; open(); } });
document.body.append(Object.assign(E('div', 'how-card', `<h1>Who Goes Where?</h1><p>Read what everybody says, and put everything in its place. Touch a word to see its English.</p>`)));
{ const s = document.querySelector('.first-switch small'), say = () => { const t = first.on ? 'You practise each puzzle with the English first. Then you read one without it.' : 'Off: no practice. Everything is in Yorùbá from the start.'; if (s.textContent !== t) s.textContent = t; }; if (s) { say(); new MutationObserver(say).observe(s, { childList: true }); } } // the engine's words speak of a ring, which would give the answer away here
addEventListener('pointerdown', (e) => { if (!e.target.closest?.('.bubble')) hush(); }, true); addEventListener('resize', fit); new ResizeObserver(fit).observe(G); document.fonts?.ready.then(fit);
window.__game = { get phase() { return phase; }, get case() { return C; }, get drill() { return drill; }, get at() { return at; }, get pieces() { return [...pieces.values()]; }, get targets() { return targets; }, get lines() { return lines; }, get helped() { return helped; }, get clean() { return clean; }, state };

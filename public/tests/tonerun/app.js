// Run the Tune. A word is said; the road ahead rises and falls the way the voice did; you run it, and your feet play it back on a drum.
// Rules: run.js. Words: tones.js. Painting: scene.js. Sound: sound.js.
import { createShell, loadContent, sfx, first as showMe } from '../engine/engine.js';
import { pool } from './tones.js';
import { Run } from './run.js';
import { STAGES, EASE, easeAfter, easeFor, plan, starsFor, short as toNext } from './stages.js';
import { makeScene, clothFor } from './scene.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), DEV = ['localhost', '127.0.0.1'].includes(location.hostname);
const yo = (s) => `<span lang="yo">${s}</span>`;
// ---- the hand that is playing: thumbs on pads, or a laptop's keys and pointer. The words on the screen are always about the one in use.
const LAPTOP = matchMedia('(hover: hover) and (pointer: fine)').matches; let laptop = LAPTOP;
const HOW = () => (laptop ? 'Press <b>↑</b> to go high and <b>↓</b> to go low, or flick the pointer up or down. Otherwise you run in the middle.' : 'Hold the top pad to run high, the bottom pad to run low. Let go for the middle.');
const DO = () => (laptop ? { low: 'Press <b>↓</b>, or flick the pointer down.', high: 'Press <b>↑</b>, or flick the pointer up.', mid: 'Leave the keys alone: the middle is the pavement.' } : { low: 'Press Low.', high: 'Press High.', mid: 'Hands off: the middle is the pavement.' });
// the first time each height is met, with time standing still: the mark, the voice and the hand in one go
const TIP = { low: (s) => `The mark on ${yo(s)} leans down, and so does the voice. ${DO().low}`, high: (s) => `The mark on ${yo(s)} leans up, and the voice goes up. ${DO().high}`, mid: (s, w) => `${w.twin ? `No mark, so ${yo(s)} is a different word from ${yo(byId[w.twin].display)}` : `No mark on ${yo(s)}`}. ${DO().mid}` };
const NOTE = { ear: () => 'Dust ahead! The first plank is given. From there, does the voice go <b>up</b> or <b>down</b>? The street will wait for you.', level: () => `The voice can also <b>stay level</b>. For that, ${laptop ? 'press Space or click' : 'tap the pad you are on, or Middle'}.`,
  long: () => 'Longer words: two to listen for, one after the other.', blank: () => 'Now the first plank is in the dust. The drum beats in the middle: does the voice <b>start</b> above it, below it, or level with it?', fast: () => 'All of it now. The better you run, the faster it goes.',
  twin: (w) => `${[w, byId[w.twin]].map((q) => q.display).sort().map(yo).join(' and ')}: same letters, two different words. Listen.` };
/** What went wrong, in the voice's terms, and true of where the runner was. */
const NAME = { 1: 'high', 0: 'in the middle', '-1': 'low' };
function why(d, her = d.her) {
  const before = d.it.decks[d.i - 1]; if (!before || !d.dusty) return `It was ${NAME[d.lane]}.`;
  const way = Math.sign(d.lane - before.lane), went = Math.sign(her - before.lane);
  if (before.state === 'miss') return way ? `The voice went ${way > 0 ? 'up' : 'down'}: it was ${NAME[d.lane]}.` : `The voice was still ${NAME[d.lane]}.`; // they were not on the plank before, so where the voice went is not where they went
  if (way === went) return `${way > 0 ? 'Up' : 'Down'}, ${d.lane === 0 ? 'but only to the middle' : `and all the way to ${NAME[d.lane]}`}.`;
  return way > 0 ? 'The voice went up.' : way < 0 ? 'The voice went down.' : 'The voice stayed level.';
}
const SAVE = 'yo-tonerun-v1', kept = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } })(), keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch { /* private window */ } };
const scene = makeScene($('c')); let words = [], byId = {}, run = null, demo = null, stage = 0, went = [], last = 0, imgs = {}, shown = null;
const ready = (async () => { const [c, m] = await Promise.all([loadContent(), fetch('../content/melodies.json').then((r) => r.json())]); words = pool(c.words, m.words); byId = Object.fromEntries(words.map((w) => [w.id, w])); })();
const img = (w) => (imgs[w.id] ??= Object.assign(new Image(), { crossOrigin: 'anonymous', src: w.image }));

/** The first meaning, short enough to take in at a run. */
const short = (g) => { const b = g.split(/[;(]/)[0].trim(), a = b[0].toLowerCase() + b.slice(1); return a.length > 13 && a.includes(',') ? a.split(',')[0] : a; };
// ---- the board: picture, English, and the word on three lines
const lineTop = (lane) => getComputedStyle($('tune').querySelector(`i:nth-of-type(${2 - lane})`)).top;
function board(it) {
  shown = it; const w = it.word, n = w.syl.length; $('board').hidden = false; $('board').querySelector('img').src = w.image; caption(short(w.gloss));
  $('tune').querySelectorAll('b, u').forEach((b) => b.remove());
  w.syl.forEach((s, i) => { const b = document.createElement('b'), d = it.decks[i]; b.textContent = s.text; b.dataset.i = i; b.style.left = `${i * 100 / n}%`; b.style.width = `${100 / n}%`; b.style.top = lineTop(d.lane); if (d.dusty && it.help !== 'read') { b.className = 'off'; ask(d, n); } $('tune').append(b); });
}
const caption = (text, bad = false) => { const p = $('board').querySelector('p'); p.textContent = text; p.classList.toggle('bad', bad); };
/** A question mark on every line the syllable could be on: the same places as its clouds. */
function ask(d, n = d.it.decks.length) { $('tune').querySelectorAll(`u[data-i="${d.i}"]`).forEach((u) => u.remove()); for (const l of d.open) { const u = document.createElement('u'); u.textContent = '?'; u.dataset.i = d.i; u.style.left = `${d.i * 100 / n}%`; u.style.width = `${100 / n}%`; u.style.top = lineTop(l); $('tune').append(u); } }
const mark = (it, i, c, ms) => { if (shown !== it) return; const b = $('tune').querySelector(`b[data-i="${i}"]`); $('tune').querySelectorAll(`u[data-i="${i}"]`).forEach((u) => u.remove()); b.classList.remove('off'); b.classList.add(c); if (ms) setTimeout(() => b.classList.remove(c), ms); };
/** The height the runner was at, marked beside the syllable. */
const ring = (d, her = d.her) => { if (shown !== d.it) return; $('tune').querySelectorAll(`u.her[data-i="${d.i}"]`).forEach((u) => u.remove()); const u = document.createElement('u'), n = d.it.decks.length; u.className = 'her'; u.dataset.i = d.i; u.textContent = 'you'; u.style.left = `${(d.i + 0.5) * 100 / n}%`; u.style.top = lineTop(her); $('tune').append(u); };

/** The answer given for a hidden syllable, on its line before the dust has cleared. */
const chosen = (d) => { if (shown !== d.it) return; $('tune').querySelectorAll(`u.her[data-i="${d.i}"]`).forEach((u) => u.remove()); ring(d, d.choice); };
/** Show me first: a ring round the right pad, plank by plank, the first time a word comes up. */
const given = new Set(), padFor = (it) => () => {
  const d = it.decks.find((q) => q.state === 'ahead' && !q.given); if (document.body.dataset.at !== 'run' || !d) return null; if (d.dusty ? run.asked !== d : d.at - run.t > it.beat * 1.5) return null;
  const before = d.dusty && it.help !== 'read' && it.decks[d.i - 1], base = before ? before.lane : 0, way = Math.sign(d.lane - base); return $({ 1: 'up', '-1': 'down', 0: base && (!laptop || d.open.includes(0)) ? (base > 0 ? 'up' : 'down') : 'mid' }[way]);
};
/** The street has stopped for an answer. First only the pads that could be right light up; then what is being asked, and how to say it; then the word again. */
let patience = [];
function waiting(d) {
  patience.forEach(clearTimeout); patience = []; for (const id of ['up', 'mid', 'down']) $(id).classList.remove('want'); if (!d) { say(''); return; }
  const before = d.it.help !== 'read' && d.it.decks[d.i - 1], base = before ? before.lane : 0, can = (w) => d.open.some((l) => Math.sign(l - base) === w), same = d.open.includes(base);
  if (d.it.shown) { $('mid').classList.remove('want'); patience.push(setTimeout(() => say(`Take your time. ${laptop ? 'The ring shows which key.' : 'Tap the pad with the ring.'}`), 700)); return; }
  if (can(1)) $('up').classList.add('want'); if (can(-1)) $('down').classList.add('want'); const again = base && (!laptop || d.open.includes(0)); if (same) $(again ? (base > 0 ? 'up' : 'down') : 'mid').classList.add('want');
  const q = before ? [can(1) && 'up', can(-1) && 'down', same && 'level'] : ['high', 'low', 'the middle'], list = q.filter(Boolean), how = !same ? '' : laptop ? (again ? ` Level: ${base > 0 ? '↑' : '↓'} again, or click.` : ` ${before ? 'Level' : 'The middle'}: Space, or click.`) : base ? ` Level: tap ${base > 0 ? 'High' : 'Low'}.` : ` ${before ? 'Level' : 'The middle'}: tap Middle.`;
  patience.push(setTimeout(() => say(`Take your time. ${d.it.help === 'read' ? 'The card shows the way.' : `${before ? 'Did the voice go' : 'Did it start'} ${list.slice(0, -1).join(', ')} or ${list.at(-1)}?`}${how}`), 700));
  for (const s of [3500, 9000, 16000]) patience.push(setTimeout(() => { sound.voice(d.it.word.audio, d.it.word.start); }, s));
}
let hush = 0; const told = {};
const say = (html, ms) => { clearTimeout(hush); $('tip').classList.toggle('on', !!html); if (html) $('tip').innerHTML = `<span>${html}</span>`; else $('mid').classList.remove('want'); if (ms) hush = setTimeout(() => say(''), ms); };
const on = {
  beat(b) { const it = run.items.find((q) => !q.said), before = it && b % 2 === 0 && it.say - run.t < run.beat * 1.05; sound.pulse(b, run.flow, before); },
  note(it) { if (!$('board').querySelector('p.bad')) $('board').hidden = true; say(NOTE[it.note](it.word)); },
  say(it) { board(it); if (!it.note) say(''); if (it.word.tones[0] === 'mid' && it.word.syl.length === 1 && run.teach?.has('mid')) { it.lesson = true; say(TIP.mid(it.word.display, it.word)); if (!it.shown) $('mid').classList.add('want'); } went.push(it); showMe.ask(it.word.id, padFor(it)); if (DEV) heard.push({ t: +run.t.toFixed(2), semitonesFromTheMiddle: it.word.syl.map((s) => s.st) }); sound.voice(it.word.audio, it.word.start); it.word.syl.forEach((s, i) => (it.hidden[i] && it.help !== 'read') || setTimeout(() => mark(it, i, 'lit', 1000 * (s.to - s.from)), 1000 * (s.from - it.word.start))); },
  move(lane, prev) { scene.move(lane, prev); sound.whoosh(); },
  land(d) { scene.land(d); sound.drum(d.tone); mark(d.it, d.i, 'lit', 260); streak(); },
  given(d) { scene.given(d); sound.drum(d.tone, 0.7); mark(d.it, d.i, 'lit', 260); },
  choose(d) { chosen(d); sfx.tap(); lit(d.choice); },
  wait: (d) => waiting(d),
  late(d) { scene.late(d); sound.drum(d.tone, 0.45); mark(d.it, d.i, 'no'); streak();
    // late because the first choice was another height, or late because there was none yet: two different things to be told
    const chose = d.first !== 0 && d.first !== d.it.decks[d.i - 1]?.lane; scene.bubble(chose ? (d.first > d.lane ? 'too high' : 'too low') : 'late'); if (shown === d.it) { if (chose) ring(d, d.first); caption(chose ? why(d, d.first) : 'Right, but late.', true); }
    if (!chose && !told.late) { told.late = true; say('Late! Be at the right height <b>before</b> the plank arrives.', 3200); } },
  miss(d) { scene.miss(d); sound.thud(); sound.voice(d.it.word.syl[d.i].audio); mark(d.it, d.i, 'no'); scene.bubble(d.her > d.lane ? 'too high' : 'too low'); if (shown === d.it) { ring(d); caption(why(d), true); } streak(); },
  home() { sfx.cheer(); say(''); $('board').hidden = true; },
  word(it) { next.went(it); if (it.shown) { showMe.end(!it.missed); if (!it.missed) given.add(it.word.id); } else kept.ease = easeAfter(kept.ease ?? EASE.first, it); if (it.shown) { /* not counted */ } else if (it.help === 'ear' || it.help === 'blank') { const k = new Set(kept.known); if (!it.missed && !it.late) k.add(it.word.id); else k.delete(it.word.id); kept.known = [...k]; } if (it.note || it.lesson) say(''); if (!it.missed && !it.late) { scene.joy(); setTimeout(() => sound.chime(Math.min(9, run.streak >> 1)), 140); } },
  teach(d) { if (d && !run.teach?.has(d.tone)) return; if (d) say(TIP[d.tone](d.it.word.syl[d.i].text, d.it.word)); else if (!run.items.some((q) => q.lesson && q.missed === undefined)) say(''); $('up').classList.toggle('want', d?.tone === 'high' && !d.it.shown); $('down').classList.toggle('want', d?.tone === 'low' && !d.it.shown); },
};
let wore = 'plain';
const streak = () => { const n = run.streak, s = $('streak'); s.textContent = n >= 3 ? `${n} in a row` : ''; s.classList.remove('pop'); void s.offsetWidth; if (n >= 3) s.classList.add('pop'); const c = clothFor(n); if (c !== wore && c !== 'plain') { sfx.best(); say('New cloth!', 1100); } wore = c; };
const info = { img, text: (d) => d.clear };

// ---- pads: anywhere above the middle strip is High, below it Low. Fingers hold; keys hold or tap.
const fingers = new Map(), keys = new Map(), playing = (e) => document.body.dataset.at === 'run' && !e.target.closest?.('button, a');
const zone = (y) => { const m = $('mid').getBoundingClientRect(); return y < m.top ? 1 : y > m.bottom ? -1 : 0; };
function hand(firm = false) { const lane = [...fingers.values(), ...keys.values()].at(-1) ?? 0; run?.hand(lane, firm); if (!run?.asked) lit(lane); }
function using(what) { if (laptop === what) return; laptop = what; place(); }
addEventListener('pointerdown', (e) => {
  if (!playing(e)) return; e.preventDefault(); if (e.pointerType === 'mouse') { using(true); const pad = e.target.closest?.('#up, #mid, #down'); flicks.off(); if (pad && pad.id !== 'mid') { run.hand(pad.id === 'up' ? 1 : -1); run.hand(0); } else run.same(); return; }
  using(false); const l = zone(e.clientY); fingers.set(e.pointerId, l); hand(l === 0); });
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { if (playing(e)) flicks.move(e); return; } if (!fingers.has(e.pointerId)) return; const l = zone(e.clientY); if (l !== fingers.get(e.pointerId)) { fingers.set(e.pointerId, l); hand(l === 0); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (fingers.delete(e.pointerId)) hand(); });
// ---- the pointer of a laptop: a flick up or down, wherever it is. No travel, no aim, nothing to hold. A slow drift is not a flick, and one flick is one answer.
const flicks = { sum: 0, side: 0, t: 0, done: 0, last: 0, off() { flicks.sum = flicks.side = 0; flicks.done = performance.now(); },
  move(e) {
    const now = performance.now(), dy = e.movementY, quiet = now - flicks.last > 110; flicks.last = now; if (quiet || Math.sign(dy) === -Math.sign(flicks.sum)) { flicks.sum = flicks.side = 0; flicks.t = now; if (quiet || now - flicks.done > 160) flicks.fired = 0; }
    if (now - flicks.t > 260) { flicks.sum *= .5; flicks.side *= .5; flicks.t = now - 130; } flicks.sum += dy; flicks.side += Math.abs(e.movementX); const way = -Math.sign(flicks.sum);
    if (Math.abs(flicks.sum) < 44 || flicks.side > Math.abs(flicks.sum) * 1.1 || flicks.fired === way) return; flicks.fired = way; flicks.done = now; flicks.sum = flicks.side = 0; using(true); run.flick(way); lit(run.asked?.choice ?? run.want); } };
const KEY = { ArrowUp: 1, KeyW: 1, ArrowDown: -1, KeyS: -1 }, SAME = ['Space', 'ArrowRight', 'KeyD', 'Enter'];
addEventListener('keydown', (e) => { if (document.body.dataset.at !== 'run' || e.target.closest?.('button, a')) return; if (SAME.includes(e.code)) { e.preventDefault(); if (!e.repeat) { using(true); const q = run.asked; if (q) { run.hand(0, true); lit(q.choice); } else run.same(); } return; } if (!KEY[e.code]) return; e.preventDefault(); if (!e.repeat) { using(true); keys.set(e.code, KEY[e.code]); hand(); } });
addEventListener('keyup', (e) => { if (keys.delete(e.code)) hand(); }); addEventListener('blur', () => { keys.clear(); fingers.clear(); if (document.body.dataset.at === 'run') hand(); });
/** On a laptop the pads are signs, not buttons to travel to: each stands at its own height on the street, with its key. */
function place() {
  document.body.dataset.hand = laptop ? 'laptop' : 'thumbs'; $('mid').firstChild.innerHTML = laptop ? 'Middle <kbd>Space</kbd>' : 'hands off: middle'; const L = scene.L, beside = laptop && L.wide;
  document.body.classList.toggle('beside', beside); for (const [id, l] of [['up', 1], ['mid', 0], ['down', -1]]) $(id).style.top = beside ? `${L.y(l) - 27}px` : '';
}

let next = null;
const get = (word) => { img(word); sound.load(word.audio); word.syl.forEach((s) => sound.load(s.audio)); };
function start(i) {
  stage = Math.max(0, Math.min(STAGES.length - 1, i)); const st = STAGES[stage]; went = []; demo = null; next = plan(st, words, { lately: STAGES.flatMap((s, k) => kept['s' + k]?.last ?? []), known: { has: (id) => !!kept.known?.includes(id) }, show: showMe.on ? (w) => !given.has(w.id) : null }); showMe.end(false); wore = 'plain'; scene.reset();
  $('card').className = ''; document.body.dataset.at = 'run'; $('board').hidden = true; say(''); $('streak').textContent = ''; $('hud').hidden = $('pads').hidden = false; document.activeElement?.blur?.(); waiting(null);
  run = new Run({ beat: st.beat * (kept.ease ?? EASE.first), on: { ...on, over }, teach: st.teach ? new Set(['low', 'mid', 'high']) : null, next: (r) => { const n = next(r); if (n) { get(n.word); n.beat *= easeFor(kept.ease ?? EASE.first, n); } return n; } }); hand();
  for (const w of words) sound.load(w.audio); // the next word is chosen only just before it is said
  if (!run.items[0]?.note) say(`<b>Run ${stage + 1}.</b> ${st.name}`);
}
const lit = (l) => { $('up').classList.toggle('on', l === 1); $('down').classList.toggle('on', l === -1); };
/** Before the first tap the street runs itself, silently, so the first thing anyone sees is what the game is. */
function attract() { const pick = ['keke_bicycle', 'aja_dog', 'oka_grain', 'ida_na', 'ebi_hunger', 'wara_milk'].map((id) => byId[id]).filter(Boolean); let n = 0; $('pads').hidden = false; demo = new Run({ beat: 0.95, on: { move(l, was) { scene.move(l, was); lit(l); }, land: scene.land }, next: () => { const word = pick[n++ % pick.length]; img(word); return { word, help: 'see' }; } }); }
const tune = (w) => `<span class="mini${w.syl.length > 2 ? ' long' : ''}" lang="yo">${w.syl.map((s) => `<b class="${s.tone}">${s.text}</b>`).join('')}</span>`;
function over() {
  sound.hush(); waiting(null); keep(); const done = run, stars = starsFor(done.steps, done.total), more1 = toNext(done.steps, done.total), id = 's' + stage, share = done.steps / done.total, was = kept[id]?.share ?? 0;
  kept[id] = { share: Math.max(share, was), stars: Math.max(stars, kept[id]?.stars ?? 0), last: [...new Set(went.map((q) => q.word.id))] }; keep(); (stars === 3 ? sfx.win : stars ? sfx.cheer : sfx.soft)();
  // what kind of step got away, when one kind did more than once
  const off = { 1: 0, 0: 0, '-1': 0, start: 0 }; for (const it of went) for (const d of it.decks) if (d.dusty && it.help !== 'read' && (d.state === 'miss' || (d.state === 'late' && d.first !== d.lane))) off[d.i ? it.word.way[d.i - 1] : 'start']++;
  const [kind, times] = Object.entries(off).sort((a, b) => b[1] - a[1])[0], TELL = { 1: 'the voice going up', 0: 'the voice staying level', '-1': 'the voice going down', start: 'where the voice starts' }, tell = times > 1 ? `<p>Listen for ${TELL[kind]}: it got away ${times} times.</p>` : '';
  const seen = new Map(); for (const it of went) seen.set(it.word.id, { w: it.word, bad: it.missed + it.late > 0 || seen.get(it.word.id)?.bad }); const all = [...seen.values()].sort((a, b) => !!b.bad - !!a.bad), bad = all.filter((q) => q.bad), good = all.filter((q) => !q.bad);
  const tiles = (l) => `<div class="tiles">${l.map(({ w }) => `<button class="tile" data-id="${w.id}"><img src="${w.image}" alt="">${tune(w)}<small>${short(w.gloss)}</small></button>`).join('')}</div>`;
  const more = stage < STAGES.length - 1; $('pads').hidden = $('hud').hidden = $('board').hidden = true; say(''); document.body.dataset.at = 'end';
  $('card').innerHTML = `<section><div class="head"><p class="name">Run ${stage + 1}: ${STAGES[stage].name}</p><div class="stars" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map((n) => `<i class="${n <= stars ? 'on' : ''}">★</i>`).join('')}</div><p class="far"><b>${done.steps} of ${done.total}</b> syllables in step</p><p>${[done.lates && `${done.lates} late`, done.misses && `${done.misses} missed`, was && share > was && 'your cleanest run yet'].filter(Boolean).join(' · ')}</p>${more1 ? `<p><b>${more1} more in step for ${stars ? 'the next' : 'a'} star</b></p>` : ''}${tell}
    <div class="go"><button id="again" class="${more && stars > 1 ? '' : 'main'}">Again</button>${more ? `<button id="on" class="${stars > 1 ? 'main' : ''}">Next run</button>` : ''}</div>${dots()}</div><div class="list">${bad.length ? `<h2>Late or missed. Touch one to hear it.</h2>${tiles(bad)}` : ''}${good.length ? `<h2>${bad.length ? 'And these you got.' : 'Every one in step! Touch one to hear it.'}</h2>${tiles(good)}` : ''}</div></section>`;
  $('card').className = 'on end'; $('again').onclick = () => start(stage); if (more) $('on').onclick = () => start(stage + 1); wire();
}
const dots = () => `<div class="dots">${STAGES.map((s, i) => `<button data-stage="${i}" aria-label="Run ${i + 1}: ${s.name}" class="${i === stage ? 'here' : ''}">${i + 1}<small>${'★'.repeat(kept['s' + i]?.stars ?? 0)}</small></button>`).join('')}</div>`;
function wire() { $('card').querySelectorAll('[data-stage]').forEach((b) => { b.onclick = () => start(+b.dataset.stage); }); $('card').querySelectorAll('.tile').forEach((b) => { b.onclick = () => { const w = byId[b.dataset.id]; $('card').querySelector('.tile.lit')?.classList.remove('lit'); b.classList.add('lit'); sound.voice(w.audio, w.start).then(() => b.classList.remove('lit')); }; }); }
const heard = []; // for a tester without ears: what the voice did, as measured, never which height is right
let ms = [], still = Q.has('still') ? 1 : 0;
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden) return; const t0 = performance.now(); const r = document.body.dataset.at === 'run' ? run : demo ?? run;
  if (still && now > still && r === run && r) return; // ?still: a slow player's street only moves while __game.go(ms) says so
  if (r) { if (r === demo) { const d = r.decks.find((q) => q.state === 'ahead'); r.go(d && d.at - r.t < 0.18 ? d.lane : d && d.at - r.t > r.beat * 1.2 ? 0 : r.want); } if (!r.over) r.step(dt); scene.draw(r, r.over ? 0 : dt, info); } if (r && r === run) { $('metres').textContent = `${run.steps} in step`; }
  if (DEV) { ms.push([now, performance.now() - t0]); if (ms.length > 900) ms.shift(); } }
document.body.dataset.at = 'start';
$('card').innerHTML = '<h1>Run the Tune</h1><p>Yorùbá goes up and down like a tune. Listen, and run where the voice goes.</p><p id="how"></p>'; $('card').className = 'on first';
let from = Q.has('stage') ? +Q.get('stage') - 1 : Math.min(STAGES.length - 1, STAGES.findLastIndex((s, i) => kept['s' + i]?.stars) + 1);
if (Object.keys(kept).length && !Q.has('stage')) { stage = from; $('card').innerHTML = `<h1>Run the Tune</h1><p id="how"></p><h2>Run ${from + 1}: ${STAGES[from].name}</h2>${dots()}`; $('card').querySelectorAll('[data-stage]').forEach((b) => { b.onclick = async () => { from = +b.dataset.stage; document.querySelector('.start-btn').click(); }; }); }
$('how').innerHTML = HOW();
addEventListener('keydown', (e) => { if (document.body.dataset.at === 'start' && (SAME.includes(e.code) || KEY[e.code]) && !e.target.closest?.('button')) { e.preventDefault(); document.querySelector('.start-btn')?.click(); } });
createShell({ first: true, onStart: async () => { await Promise.all([ready, painted]); start(from); }, replay() {} });
const painted = (async () => { await document.fonts.load('700 27px Andika'); const t0 = performance.now(); scene.layout(); if (DEV) window.__built = performance.now() - t0; place(); addEventListener('resize', () => { scene.layout(); place(); }); await ready; if (!run) attract(); requestAnimationFrame(frame); })();
if (DEV) window.__game = { get run() { return run; }, get words() { return words; }, get went() { return went; }, heard, get ease() { return kept.ease; }, get stage() { return stage; }, start, scene, get ms() { return ms; }, get built() { return window.__built; }, go(n) { still = performance.now() + n; return new Promise((r) => setTimeout(r, n + 30)); } };

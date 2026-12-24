// A story made of recorded sentences, each played whole. This file turns the pages, plays the lines, takes the answers and runs the film,
// for any story in stories.js (?s=dog; without it, the first). The lines: story.json, dog.json (build.mjs). The pictures: scenes.js, scenes_dog.js. What is recorded: README.md.
//   ?line=8       dev server only: open at that line      ?film   dev server only: straight to the film
import { createShell, el, finale, memory, onTap, realTime, setPace, shuffle } from '../engine/engine.js';
import { knows } from '../engine/coverage.js';
import { S, Scene, layout, paintAhead, redraw, run, show, toPage, toPicture } from './stage.js';
import { boxOf, knock, shuffleItems } from './acting.js';
import { STORIES } from './stories.js';
import { fx } from './sound.js';
import * as voice from './voice.js';
import { media } from '../engine/media.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), DEV = ['localhost', '127.0.0.1'].includes(location.hostname), ENGLISH = 'yo-sentences-english';
const TOLD = Object.hasOwn(STORIES, Q.get('s') ?? '') ? STORIES[Q.get('s')] : STORIES.getup, KEY = TOLD.key;
for (const src of TOLD.paint) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
const { SCENES } = await TOLD.scenes(); S.cast = TOLD.cast;
document.title = $('title').textContent = TOLD.title; $('a').setAttribute('aria-label', TOLD.about);
const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
let kept = {}; try { kept = JSON.parse(get(KEY) || '{}'); } catch {} const keep = (o) => { Object.assign(kept, o); put(KEY, JSON.stringify(kept)); };
let lines = [], words = {}, at = 0, page = 0, turn = null, english = get(ENGLISH) === '1', film = false, asked = 0, ended = null; const heard = new Set(), won = new Set();
const { notes: NOTES, least: LEAST } = TOLD;
setPace(1);

const G = (window.__game = { finished: false, S, log: [] }); // for the checks in tools/devcheck
const shell = createShell({ kit: false, onStart: start, replay: () => hear(), answerable: true, onIdle: idle });
let row = null, light = () => {};
const fit = () => { layout($('a'), $('picture').getBoundingClientRect()); if (row) squeeze(); if (S.scene) place(); };
const ready = fetch(TOLD.data).then((r) => { if (!r.ok) throw new Error(TOLD.data + ' ' + r.status); return r.json(); }).then((d) => { lines = d.lines; words = d.words; voice.setCut(d.cutOff); lines.slice(0, 2).forEach((l) => voice.load(l)); $('dots').innerHTML = lines.map(() => '<i></i>').join(''); });

// ---- the line
function layLine(l, hide) {
  const m = memory.read(), box = $('words'), p = el('p', 'sentence'); p.lang = 'yo'; const els = l.text.map((text, i) => {
    const w = words[l.links[i]], b = el('button', 'sw'); b.type = 'button'; if (w?.image && !hide && knows(m, l.links[i])) { const pic = el('span', 'sw-pic'), img = new Image(); img.alt = ''; img.src = media('../content/' + w.image); pic.append(img); b.append(pic); }
    const t = el('span', 'sw-text'); t.textContent = text; b.append(t); b.addEventListener('click', () => { if (film) return; shell.touched(); G.lastWord = [l.id, i, voice.alone(l, i)]; if (voice.alone(l, i)) { S.talking = false; voice.sayWord(l, i, { onWord: light }); } else hear(); }); p.append(b, ' '); return b;
  });
  light = (i) => els.forEach((b, k) => b.classList.toggle('lit', k === i)); box.replaceChildren(p); row = p; squeeze();
}
/** A line that does not fit loses size first, then its pictures; never a word. */
function squeeze() { const b = $('words'); for (const c of ['', 'tight', 'tight bare']) { b.className = c; if (b.firstElementChild.offsetHeight <= b.clientHeight) return; } }
function showEnglish() { const l = lines[at], b = $('english'); $('en').setAttribute('aria-pressed', english); if (!l) return; b.textContent = l.gloss; const n = NOTES[l.id.slice(0, 8)]; if (n) b.append(el('small', '', n)); b.hidden = !english; if (row) squeeze(); }

/** Says the line while the picture acts it. Resolves true if it was heard to the end. */
async function perform(l, { act = true } = {}) {
  const mine = page; let begun = false; if (turn) { clearTimeout(turn.timer); }
  const ok = await voice.say(l, { onWord: (i) => { if (mine === page) light(i); }, onStart() { if (mine !== page) return; begun = true; S.talking = true; if (act) S.scene.act(); if (turn && !turn.open) turn.timer = setTimeout(() => { if (turn) turn.open = true; }, l.times[l.turnAt][0] * 1000 + 300); } }).catch((e) => { console.warn(e.message); return false; });
  if (mine !== page) return false; if (!voice.speaking()) S.talking = false; if (!begun && act) S.scene.act(); // no sound came: the picture still plays
  if (ok) { G.log.push(['heard', l.id]); if (!heard.has(l.id)) { heard.add(l.id); memory.seen(l.shows, true, { kind: 'shown' }); } if (turn) turn.open = true; }
  return ok;
}
async function hear() { if (film || !lines[at]) return; asked = 0; await tell(); }
async function tell() { const mine = page, t = turn; await perform(lines[at], { act: !(t && t.busy) }); if (mine === page && !turn) beckon(); }
const beckon = (on = true) => $('next').classList.toggle('beckon', on);

// ---- pages
function open(i) {
  page++; at = i; turn = null; voice.hush(); S.talking = false; beckon(false); const l = lines[i], def = SCENES[i], s = new Scene(def); s.auto = film; s.won = won.has(l.id); $('hot').replaceChildren(); $('hot').hidden = false;
  if (def.turn) { if (!def.turn.fixed) shuffleItems(s, shuffle([0, 1, 2])); if (s.won) def.turn.won(s); }
  if (l.turn && !film && !s.won) { turn = { l, open: false, first: true, misses: 0, busy: false }; }
  show(s); $('yours').hidden = !turn; layLine(l, !!turn); showEnglish(); place(); [...$('dots').children].forEach((d, k) => { d.className = k < i ? 'been' : k === i ? 'here' : ''; }); $('back').disabled = i === 0 && !film; paintAhead([SCENES[i + 1]?.place, SCENES[i + 2]?.place].filter(Boolean)); lines.slice(i + 1, i + 3).forEach((x) => voice.load(x));
  Object.assign(G, { at: i, line: l, scene: s, turn }); if (!film) keep({ at: i });
}
/** The places a finger can land on, over the three things of a turn. */
function place() {
  const s = S.scene, hot = $('hot'); if (!turn || !s.items) { hot.replaceChildren(); return; }
  if (!hot.childElementCount) for (const a of s.items) { const b = el('button'); b.type = 'button'; b.dataset.choice = a.key; b.setAttribute('aria-label', TOLD.names[a.key]); b.item = a; onTap(b, () => choose(a), { feedback: false, buffer: false }); hot.append(b); }
  for (const b of hot.children) { const [x, y, w, h] = boxOf(b.item), [px, py] = toPage(x, y); Object.assign(b.style, { left: px + 'px', top: py + 'px', width: w * S.k + 'px', height: h * S.k + 'px' }); }
}
async function choose(a) {
  const t = turn, s = S.scene, mine = page; if (!t || t.busy) return; shell.touched(); asked = 0;
  if (!t.open) { fx.pop(); knock(a); return; } // the word has not been said yet: a touch can only be a guess
  const right = a === s.items[0], def = s.def.turn; (window.__feelLocks.decisions ??= []).push({ options: 3, by: 'sound', t: performance.now() });
  if (t.first) { t.first = false; memory.seen(t.l.turn, right, { kind: 'chosen', choices: 3 }); G.log.push(['chosen', t.l.turn, right]); }
  t.busy = true; clearTimeout(t.timer); voice.hush(); S.talking = false; s.waits = []; const ms = right ? def.right(s, a) : def.wrong(s, a); G.missMs = right ? G.missMs : ms;
  if (right) {
    won.add(t.l.id); s.won = true; turn = null; G.turn = null; $('hot').replaceChildren(); $('yours').hidden = true; layLine(t.l, false); await realTime(ms); if (mine !== page) return;
    beckon(); await perform(t.l, { act: false }); // said once more, now that the picture shows what it meant
  } else { t.misses++; await realTime(ms); if (mine !== page || turn !== t) return; t.busy = false; if (t.misses > 1) knock(s.items[0]); perform(t.l, { act: false }); }
}
function idle() { // left alone: a question is asked again twice and then left in peace; a finished line only shows the way on
  if (film || G.finished) return; if (turn && asked++ < 2) { perform(turn.l, { act: false }).then(() => shell.armIdle(8000)); } else if (!voice.speaking()) beckon();
}
const go = (i) => { shell.touched(); fx.page(); open(i); tell(); };
$('next').addEventListener('click', () => { if (film) return; if (at === lines.length - 1) end(); else go(at + 1); });
$('back').addEventListener('click', () => { if (film) stopFilm(); else if (at) go(at - 1); });
$('hear').addEventListener('click', () => { fx.pop(); shell.touched(); hear(); });
$('film').addEventListener('click', () => watch());
$('en').addEventListener('click', () => { english = !english; put(ENGLISH, english ? '1' : '0'); showEnglish(); });
$('a').addEventListener('pointerdown', (e) => { // the picture plays again under a finger, unless there is something of its own to touch
  if (film || !S.scene || G.finished) return; const s = S.scene; if (s.def.touch?.(s, ...toPicture(e.clientX, e.clientY))) { redraw(); G.log.push(['touched', at]); return; } if (!turn && !voice.speaking()) { fx.pop(); hear(); }
});
addEventListener('keydown', (e) => { if (e.repeat || film || G.finished || !lines.length || document.querySelector('.start-overlay') || (turn && ['ArrowLeft', 'ArrowRight'].includes(e.key))) return; if (e.key === 'ArrowRight') $('next').click(); else if (e.key === 'ArrowLeft') $('back').click(); });

// ---- the end, and the film
function end() {
  page++; voice.hush(); S.talking = false; beckon(false); keep({ at: 0, done: 1 }); $('film').hidden = false; G.finished = true; paintAhead([SCENES[0].place]);
  if (!ended) { ended = finale('<button type="button" class="watch" aria-label="Watch the whole story"></button>', again, { best: false }); ended.querySelector('.watch').addEventListener('click', () => { ended.remove(); watch(); }); } else { document.body.append(ended); ended.__at = performance.now(); }
}
function again() { G.finished = false; won.clear(); go(0); }
/** The whole story straight through: every line whole, one after another, each picture acting it out by itself. */
async function watch() {
  film = true; G.finished = false; G.film = 0; document.body.classList.add('film'); $('back').setAttribute('aria-label', 'Stop the film'); shell.clearIdle(); const t0 = performance.now(); G.gaps = []; let quiet = null;
  for (let i = 0; i < lines.length && film; i++) {
    await voice.load(lines[i]).catch(() => null); if (!film) return; open(i); const mine = page, from = performance.now(); await realTime(i ? 180 : 500); if (mine !== page) return;
    if (quiet) G.gaps.push(Math.round(performance.now() - quiet)); await perform(lines[i]); quiet = performance.now(); if (mine !== page) return; await realTime(Math.max(420, LEAST[i] - (performance.now() - from))); if (mine !== page) return; G.film = i + 1;
  }
  if (film) { G.filmMs = performance.now() - t0; stopFilm(); }
}
function stopFilm() { film = false; document.body.classList.remove('film'); $('back').setAttribute('aria-label', 'Back one picture'); end(); }

async function start() {
  await ready; shell.unlock(); if (kept.done) $('film').hidden = false; if (DEV && Q.has('film')) { watch(); return; }
  const from = DEV && Q.has('line') ? Math.min(lines.length, Math.max(1, +Q.get('line') || 1)) - 1 : kept.at > 0 && kept.at < lines.length ? kept.at : 0; open(from); tell();
}
// behind the start button: the first picture, already standing there
for (const [k, v] of Object.entries(inkPictures(Math.min(2, devicePixelRatio || 1)))) document.documentElement.style.setProperty('--' + k, v);
fit(); run(); addEventListener('resize', fit); G.go = go; G.choose = choose; G.watch = watch; G.won = won; G.voice = voice;
ready.then(() => { const i = DEV && Q.has('line') ? +Q.get('line') - 1 : kept.at || 0; if (!G.line) { const s = new Scene(SCENES[SCENES[i] ? i : 0]); show(s); paintAhead([SCENES[0].place]); } }).catch((e) => console.error(e.message));

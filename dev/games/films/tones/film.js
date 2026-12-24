// The player: one clock (the sound card's), a timeline measured from the recordings when the page opens, and a picture that can be rebuilt at any
// moment of it. With reduced motion the same timeline runs, but the picture only steps from one still to the next.
//   ?f=come     which film of the series (films.js); without it, the first
//   ?t=12.5     open standing at that second
// window.__film = { start(), duration, done } is what tools/film/export.mjs asks for.
import { S, Scene, draw, layout, paintAhead } from './stage.js';
import { ctx, fx, hush, load, quiet, speak } from './sound.js';
import { CLOSING, FACE } from './parts.js';
import { FILMS, chosen } from './films.js';
const F = FILMS[chosen], SHOTS = await F.shots(); S.cast = F.cast;
for (const n of F.paint) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = `paint/${n}.js`; e.onload = ok; e.onerror = () => no(new Error(e.src)); document.head.append(e); });
const $ = (id) => document.getElementById(id), reduced = matchMedia('(prefers-reduced-motion: reduce)'), clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let shots = [], total = 0, T = 0, from = 0, began = 0, playing = false, wanted = false, shown = null, moment = -1, dirty = true, held = false, captions = true, capKey = null;

/** Lays the shots end to end from the real lengths. */
function timeline(film, W) {
  let t = 0; shots = SHOTS.map((def) => {
    const say = (id, on) => { const w = W[id], at = Math.max(0, on - w.from); return { id, at, on: at + w.from, off: at + w.to, end: at + w.seconds, seconds: w.seconds }; }, c = { ...def.plan(say, W), W, L: film.lines, start: t }; t += c.dur; return { def, c };
  }); total = t; $('seek').max = total.toFixed(2);
}
const cues = () => shots.flatMap(({ c }) => c.voices.map((v) => ({ ...v, at: c.start + v.at })));
const at = (t) => shots.findLastIndex(({ c }) => t >= c.start - 1e-6);

function picture() {
  const i = Math.max(0, at(T)), { def, c } = shots[i]; let local = Math.min(T - c.start, c.dur) * 1000; if (reduced.matches) local = c.stills.findLast(([f]) => T - c.start >= f)[1] * 1000;
  if (shown === i && Math.abs(local - moment) < .5 && !dirty) return; const s = S.scene;
  if (shown !== i || local < moment - 1 || !s) { S.scene = new Scene(def, c); shown = i; quiet.on = reduced.matches || !playing || local > 120; } else quiet.on = reduced.matches || !playing || local - moment > 400;
  S.scene.runTo(local); quiet.on = false; moment = local; dirty = false; draw(); $('a').dataset.shot = i;
}
function caption() {
  const { c } = shots[Math.max(0, at(T))], k = c.caps.findLast(([a, b]) => T - c.start >= a && T - c.start < b), last = shots.at(-1).c === c, key = !captions ? '' : last ? 'end' : k ? c.start + '/' + k[0] : ''; if (key === capKey) return; capKey = key; const box = $('caps'); box.replaceChildren(); if (!key) return;
  const add = (tag, text, lang, cls) => { const e = document.createElement(tag); e.textContent = text; e.lang = lang; if (cls) e.className = cls; box.append(e); }; if (last) { add('p', CLOSING, 'en'); return; } const q = k[2]; if (q.yo) add('p', q.yo, 'yo', 'yo'); if (q.en) add('p', q.en, 'en'); if (q.note) add('p', q.note, 'en', 'note');
}
function show() { picture(); caption(); if (!held) $('seek').value = T; $('time').textContent = `${clock(T)} / ${clock(total)}`; $('seek').setAttribute('aria-valuetext', `${clock(T)} of ${clock(total)}`); $('seek').style.setProperty('--at', T / total * 100 + '%'); }
function buttons() { document.body.classList.toggle('playing', playing); $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); }

async function play() {
  if (playing || wanted || !total) return; wanted = true; $('go').hidden = true; if (T >= total - .05) T = 0; if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 1500))]); if (!wanted) return; wanted = false;
  began = ctx.currentTime + .06; from = T; playing = true; speak(cues(), T, began); buttons();
}
function pause() { wanted = false; if (playing) now(); playing = false; hush(); buttons(); }
/** What is heard now is a little behind the clock, so the picture is too. */
const now = () => { T = Math.min(total, Math.max(from, from + ctx.currentTime - began - (ctx.outputLatency || 0))); };
function seek(t) { const was = playing; if (was) { playing = false; hush(); } T = Math.max(0, Math.min(total, t)); $('go').hidden = true; show(); if (was) play(); }
const names = [...new Set(SHOTS.map((s) => s.place))];
function frame() { if (total) { if (playing) { now(); if (T >= total - .001) { T = total; pause(); dispatchEvent(new CustomEvent('trail:done')); } } show(); paintAhead(names); } requestAnimationFrame(frame); }

for (const [k, v] of Object.entries(playerPictures(Math.min(2, devicePixelRatio || 1)))) document.documentElement.style.setProperty('--' + k, v);
$('go').onclick = play; let early = false; addEventListener('trail:start', () => { if (total) play(); else early = true; }); // the card of a word trail (engine/trail.js) closed
 $('play').onclick = () => (playing || wanted ? pause() : play()); $('again').onclick = () => { pause(); T = 0; play(); }; $('a').onclick = () => (playing ? pause() : play());
let resume = false; const seeker = $('seek'); seeker.addEventListener('input', () => { if (!held) { held = true; resume = playing; pause(); } seek(+seeker.value); }); seeker.addEventListener('change', () => { held = false; if (resume) play(); resume = false; });
$('cc').onclick = () => { captions = !captions; $('cc').setAttribute('aria-pressed', captions); };
addEventListener('keydown', (e) => { if (e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) return; if (e.key === ' ' || e.key === 'k') { e.preventDefault(); playing ? pause() : play(); } else if (e.target !== seeker && /^Arrow(Left|Right)$/.test(e.key)) seek(T + (e.key === 'ArrowLeft' ? -5 : 5)); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); reduced.addEventListener('change', () => { dirty = true; shown = null; });
if (F.title) { document.title = $('title').textContent = F.title; $('a').setAttribute('aria-label', F.about); }
const fit = () => { layout($('a'), $('picture').getBoundingClientRect()); dirty = true; };
fit(); const refit = () => { fit(); if (total) { shown = null; show(); } };
addEventListener('resize', refit); new MutationObserver(refit).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); // the exporter's class changes the size of the picture
const film = await fetch(F.data).then((r) => { if (!r.ok) throw new Error(F.data + ' ' + r.status); return r.json(); }), W = Object.fromEntries(await Promise.all(Object.entries(film.words).map(async ([id, w]) => [id, await load(id, w)])));
await document.fonts.load("700 40px 'Andika'", 'gbàáú' + Object.values(film.words).map((w) => w.display + w.bare).join('') + 'ı'); timeline(film, W); const t0 = +new URLSearchParams(location.search).get('t'); T = t0 > 0 ? Math.min(total, t0) : F.poster; // the poster is a moment of the film
if (!t0) { show(); T = 0; } $('go').disabled = false; if (early) setTimeout(play); let poster = !t0; const first = frame; if (poster) { const wait = () => { if (playing || wanted || T > 0 || $('go').hidden) { shown = null; requestAnimationFrame(first); } else { paintAhead(names); requestAnimationFrame(wait); } }; wait(); $('time').textContent = `0:00 / ${clock(total)}`; $('seek').value = 0; $('seek').style.setProperty('--at', '0%'); } else { $('go').hidden = true; first(); }
window.__film = { start() { pause(); T = 0; return play(); }, get duration() { return total; }, get done() { return total > 0 && T >= total - .01 && !playing && !wanted; },
  get T() { return T; }, get total() { return total; }, get playing() { return playing; }, shots: () => shots.map(({ def, c }) => ({ name: def.name, start: c.start, dur: c.dur, voices: c.voices, stills: c.stills })), seek, play, pause, fx };

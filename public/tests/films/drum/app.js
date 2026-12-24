// The player: loads the few sounds and pictures, works out the film from their lengths (script.js), then play, pause, replay and a bar to drag.
//   ?t=12   dev server only: stand at that second
import { load, play, stop, now, ctx } from './sound.js';
import { write } from './script.js';
import { draw, layout, setup, shotAt } from './scene.js';
import { media } from '../../engine/media.js';
const $ = (id) => document.getElementById(id), KIT = new URL('../../content/', import.meta.url).href, calm = matchMedia('(prefers-reduced-motion: reduce)');
for (const [k, v] of Object.entries(inkPictures(Math.min(2, devicePixelRatio || 1)))) document.documentElement.style.setProperty('--' + k, v);
let film, t = 0, playing = false, ended = false, last = null, captions = true, held = false;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function paintNow() { const s = shotAt(t), still = calm.matches; if (still) { if (last !== s) draw(s.still, { still }); } else draw(t); if (last !== s) { last = s; caption(s); } $('bar').value = t; $('bar').style.setProperty('--done', t / film.length * 100 + '%'); $('time').textContent = `${clock(t)} / ${clock(film.length)}`; $('bar').setAttribute('aria-valuetext', `${Math.round(t)} seconds of ${Math.round(film.length)}`); }
function caption(s) { const c = s.cap, box = $('caption'), [w, text] = Array.isArray(c) ? c : [null, c], out = []; if (w) { const b = document.createElement('b'); b.lang = 'yo'; b.textContent = w.display; out.push(b, ' '); } out.push(text); box.replaceChildren(...out); }
function state() { document.body.dataset.state = playing ? 'playing' : ended ? 'ended' : t > 0 ? 'paused' : 'ready'; $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); $('big').setAttribute('aria-label', ended ? 'Play it again' : 'Play the film'); }
async function start() { if (playing) return; if (ended) { t = 0; ended = false; } await ctx.resume(); playing = true; play(film.cues, t); state(); requestAnimationFrame(tick); }
function pause() { if (!playing) return; t = Math.min(film.length, now()); playing = false; stop(); state(); paintNow(); }
function seek(to) { t = Math.max(0, Math.min(film.length, to)); ended = t >= film.length; if (ended) playing = false; if (playing) play(film.cues, t); else stop(); state(); paintNow(); if (playing) requestAnimationFrame(tick); }
let queued = 0; function tick() { if (!playing || held || queued) return; queued = requestAnimationFrame(() => { queued = 0; if (!playing || held) return; t = now(); if (t >= film.length) { t = film.length - .001; paintNow(); playing = false; ended = true; stop(); state(); return; } paintNow(); tick(); }); }
$('big').addEventListener('click', start); $('play').addEventListener('click', () => (playing ? pause() : start())); $('screen').addEventListener('click', () => (playing ? pause() : start()));
$('again').addEventListener('click', () => { ended = false; seek(0); start(); });
$('bar').addEventListener('input', () => { if (playing && !held) stop(); held = playing; t = +$('bar').value; ended = false; paintNow(); });
$('bar').addEventListener('change', () => { held = false; seek(+$('bar').value); });
$('cc').addEventListener('click', () => { captions = !captions; $('cc').setAttribute('aria-pressed', captions); $('caption').classList.toggle('off', !captions); });
addEventListener('keydown', (e) => { if (!film || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); playing ? pause() : start(); } else if (/^Arrow(Left|Right)$/.test(e.key) && e.target !== $('bar')) seek(t + (e.key === 'ArrowLeft' ? -3 : 3)); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
calm.addEventListener('change', () => { last = null; if (film) paintNow(); });
try {
  const data = await fetch('film.json').then((r) => { if (!r.ok) throw new Error('film.json ' + r.status); return r.json(); }), all = Object.entries(data.words), pics = new Map(), lengths = {};
  await Promise.all([...all.map(async ([id, w]) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = media(KIT + w.image); await im.decode(); pics.set(id, im); }), ...all.map(async ([, w]) => { w.audio = media(KIT + w.audio); lengths[w.audio] = await load(w.audio); }), document.fonts.load('700 29px Andika', all.map(([, w]) => w.display).join('')), document.fonts.load('600 20px Andika')]);
  film = write(data, lengths); $('bar').max = film.length; setup($('screen'), film, pics); layout(); const q = new URLSearchParams(location.search).get('t'); if (q && ['localhost', '127.0.0.1'].includes(location.hostname)) t = Math.min(film.length, +q || 0);
  state(); paintNow(); addEventListener('resize', () => { layout(); last = null; paintNow(); }); window.__game = { film, seek, start, pause, get t() { return t; }, get playing() { return playing; }, get finished() { return ended; } };
} catch (e) { console.error('film: ' + e.message); $('caption').textContent = 'The film could not load. Please try again.'; document.body.dataset.state = 'broken'; }

// The projector. films.json says which films there are; templates.js acts them; the audio clock runs them. A film is three beats whose lengths
// come from the recordings: the word, the word doing what it does, the whole sentence. Films follow one another until the reel ends.
//   ?film=jo_dance   start at that film      ?pack=is-doing   that pack's reel
import { S, Scene, calm, layout, paintAhead, redraw, run, show, draw } from './stage.js';
import { ACTS, PLACES } from './templates.js';
import { audio, load, speak, hush } from './audio.js';
import { media } from '../../engine/media.js';
const { ctx } = audio, $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), LEAD = .5, INTO = .35;
const { films, packs } = await fetch('films.json').then((r) => { if (!r.ok) throw new Error('films.json ' + r.status); return r.json(); });
const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };

// ---- buttons, painted once
const pic = (w, fn) => { const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = c.height = Math.ceil(w * d); use(c.getContext('2d')); const k = w * d / 100; g.setTransform(k, 0, 0, k, 50 * k, 50 * k); reseed(77); fn(); return `url(${c.toDataURL()})`; };
const ink = inkPictures(Math.min(2, devicePixelRatio || 1)); ink.fwd = pic(72, () => { paint(ell(42, 1, 14), T.white, { dir: 20, bw: 8 }); line(ell(41, 1, 14), INKP, 4, { closed: 1, t0: .8, t1: .7 }); const A = '-22,-9! 2,-10! 1,-26! 28,1! 1,27! 2,11! -22,10!'; g.scale(.86, .86); paint(A, lt(T.blue, .3), { coat: .2 }); line(A, INKP, 4, { closed: 1, even: 1 }); });
ink.pause = pic(170, () => { paint(ell(42, 1, 14, 1.5, 2), INKP, { coat: 0 }); paint(ell(41, 1, 14), T.yellow, { dir: 20, bw: 8 }); line(ell(41, 1, 14), INKP, 4, { closed: 1, t0: .8, t1: .7 }); for (const x of [-18, 5]) { paint(rect(x, -20, 13, 40), T.white, { coat: .2 }); line(rect(x, -20, 13, 40), INKP, 3.4, { closed: 1, even: 1 }); } });
for (const k in ink) document.documentElement.style.setProperty('--' + k, ink[k]);

// ---- a film
let reel = films, at = 0, cur = null, playing = false, gen = 0, last = 0;
/** The scene of a film, ready to be acted. */
function stageOf(f, part = null) { const act = ACTS[f.action], def = Object.create(part ?? act); def.place = part?.place ?? PLACES[f.scene]; const make = def.make; def.make = function (s) { s.who = f.actor; s.on = (i) => f.say.times[i][0] * 1000; make.call(this, s); }; return new Scene(def); }
/** When its beats begin and end, in seconds, from what the recordings last. */
function timeline(f, word, line) { const a = ACTS[f.action], hit = a.hit / 1000, b1 = Math.max(1.9, LEAD + word + .55), b2 = b1 + Math.max(a.len / 1000, hit + word + .45), b3 = b2 + INTO + line + a.tail / 1000; return { beats: [0, b1, b2], end: b3, words: [LEAD, b1 + hit], line: b2 + INTO, lineEnd: b2 + INTO + line }; }
/** Beat i starts. The third may be in another place; its acting waits for the voice. */
function beat(c, i) {
  c.i = i; const act = ACTS[c.f.action]; S.still = false; if (i === 2 && act.then) { c.scene = stageOf(c.f, act.then); show(c.scene); }
  const s = c.scene, d = s.def; if (i !== 2) for (const t of s.tracks) t.cut(), s.waits = []; caption(c.f, i);
  if (i === 2) c.said = false; else { d[i ? 'use' : 'see'](s); if (calm) freeze(s, act.still[i]); }
}
const freeze = (s, ms) => { s.advance(ms); S.still = true; redraw(); };
function line3(c) { c.said = true; const s = c.scene; if (!ACTS[c.f.action].then) { for (const t of s.tracks) t.cut(); s.waits = []; } s.def.say(s); if (calm) freeze(s, ACTS[c.f.action].still[2]); }
let lit = [], litAt = -1;
function caption(f, i) {
  const c = $('caption'); lit = []; litAt = -1; c.replaceChildren(); if (i < 2) { const w = el('div', 'word', f.display); w.lang = 'yo'; c.append(w); if (i) c.append(el('div', 'en', f.gloss)); return; }
  const p = el('p', 'say' + (f.say.text.join(' ').length > 34 ? ' long' : '')); p.lang = 'yo'; f.say.text.forEach((t, k) => { const w = el('span', k >= f.say.at && k < f.say.at + f.say.n ? 'key' : '', t); lit.push(w); p.append(w, ' '); }); c.append(p, el('div', 'en', f.say.gloss));
}
const now = () => (cur?.t0 === undefined ? 0 : ctx.currentTime - cur.t0);
S.time = () => {
  if (!playing || !cur?.t0) return 0; const t = Math.max(0, now()), d = Math.max(0, t - last), c = cur; last = t; const tl = c.tl;
  if (c.i < 2 && t >= tl.beats[c.i + 1]) beat(c, c.i + 1); if (c.i === 2 && !c.said && t >= tl.line) line3(c);
  if (c.i === 2) { let k = -1; const u = t - tl.line; for (let i = 0; i < c.f.say.times.length; i++) if (u >= c.f.say.times[i][0] - .03) k = i; if (t > tl.lineEnd + .1) k = -1; if (k !== litAt) { lit.forEach((w, i) => w.classList.toggle('lit', i === k)); litAt = k; } }
  $('fill').style.scale = Math.min(1, t / tl.end) + ' 1'; if (t >= tl.end) queueMicrotask(() => { if (cur === c) over(); }); return Math.min(d * 1000, 1500);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(i, { go = true, wipe = true } = {}) {
  const mine = ++gen; at = i; hush(); const f = reel[i]; cur = null; $('start').hidden = go; mark(); $('fill').style.scale = '0 1';
  const sounds = Promise.all([load(f.audio), load(f.say.audio)]), sheet = $('sheet'); if (wipe && !calm) { sheet.className = ''; void sheet.offsetWidth; sheet.style.background = [T.red, T.blue, T.green, T.yellow][i % 4]; sheet.className = 'over'; await wait(240); if (mine !== gen) return; }
  const scene = stageOf(f), c = { f, scene, i: 0, said: false }; S.still = false; show(scene); caption(f, 0); draw(); sheet.className = wipe && !calm ? 'off' : '';
  let b; try { b = await sounds; } catch (e) { console.warn(e.message); if (mine === gen && go) { toast('No sound came. Check the connection and press play.'); setPlaying(false); } return; } if (mine !== gen) return; c.tl = timeline(f, b[0].duration, b[1].duration); c.b = b; cur = c;
  const next = reel[i + 1]; if (next) { paintAhead([PLACES[next.scene]]); load(next.audio).catch(() => {}); load(next.say.audio).catch(() => {}); } if (go) roll(c);
}
function roll(c) { if (ctx.state !== 'running') ctx.resume(); const t0 = ctx.currentTime + .12; c.t0 = t0; last = 0; for (const w of c.tl.words) speak(c.b[0], t0 + w); speak(c.b[1], t0 + c.tl.line); setPlaying(true); beat(c, 0); }
const toast = (t) => $('caption').replaceChildren(el('div', 'en', t));
function setPlaying(p) { playing = p; document.body.classList.toggle('playing', p); $('play').setAttribute('aria-label', p ? 'Pause' : 'Play'); }
function over() { X.done.push(cur.f.id); if (at + 1 < reel.length) { open(at + 1); return; } setPlaying(false); cur.t0 = undefined; $('start').hidden = false; X.ended = true; }
function toggle() { if (playing) { setPlaying(false); ctx.suspend(); return; } $('start').hidden = true; X.ended = false; if (cur?.t0) { ctx.resume(); setPlaying(true); } else if (cur && !X.ended && at + 1 < reel.length) roll(cur); else { ctx.resume(); open(at + 1 < reel.length ? at : 0); } }
const jump = (i) => { ctx.resume(); open((i + reel.length) % reel.length); };
$('start').addEventListener('click', toggle); $('play').addEventListener('click', toggle); $('a').addEventListener('click', toggle);
$('again').addEventListener('click', () => { ctx.resume(); open(at, { wipe: false }); }); $('prev').addEventListener('click', () => jump(at - 1)); $('next').addEventListener('click', () => jump(at + 1));
$('words').addEventListener('click', () => { const off = document.body.classList.toggle('silent'); $('words').setAttribute('aria-pressed', !off); });
addEventListener('keydown', (e) => { if (e.repeat || /BUTTON|SELECT|A/.test(e.target.tagName)) return; if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowRight') jump(at + 1); else if (e.key === 'ArrowLeft') jump(at - 1); });
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) toggle(); });

// ---- the reel
function mark() { [...$('strip').children].forEach((b, i) => { b.setAttribute('aria-current', i === at); if (i === at) $('strip').scrollTo({ left: b.offsetLeft - $('strip').clientWidth / 2 + 44, behavior: calm ? 'auto' : 'smooth' }); }); }
function thread(id) {
  const p = packs.find((x) => x.id === id); reel = p ? p.films.map((q) => films.find((f) => f.id === q)) : films;
  $('strip').replaceChildren(...reel.map((f, i) => { const b = el('button'), img = new Image(); b.type = 'button'; b.setAttribute('aria-label', `${f.display}: ${f.gloss}`); img.alt = ''; img.loading = 'lazy'; img.src = media(`thumbs/${f.id}.jpg`); const t = el('span', '', f.display); t.lang = 'yo'; b.append(img, t); b.addEventListener('click', () => jump(i)); return b; }));
}
$('pack').append(new Option(`All the films (${films.length})`, ''), ...packs.map((p) => new Option(`${p.en} (${p.films.length})`, p.id)));
$('pack').value = packs.some((p) => p.id === Q.get('pack')) ? Q.get('pack') : ''; $('pack').addEventListener('change', () => { thread($('pack').value); jump(0); });
const X = (window.__films = { films, S, done: [], ended: false, jump, get now() { return now(); }, get cur() { return cur; },
  /** For the checks and the thumbnails: film i as it looks ms into beat b, silently. */
  frame(i, b, ms) { gen++; cur = null; hush(); playing = false; $('start').hidden = true; const f = films[i], act = ACTS[f.action]; let s = stageOf(f); S.still = false; const c = { f, scene: s, i: 0 }; show(s); beat(c, 0); s.advance(b ? 1700 : ms); if (b) { beat(c, 1); s.advance(b > 1 ? act.len : ms); } if (b > 1) { beat(c, 2); line3(c); c.scene.advance(ms); } S.still = true; draw(); return $('a'); },
  stills: (i) => ACTS[films[i].action].still });
window.__game = X;
const fit = () => layout($('a'), $('picture').getBoundingClientRect()); fit(); addEventListener('resize', () => { fit(); redraw(); });
thread($('pack').value); run(); open(Math.max(0, reel.findIndex((f) => f.id === Q.get('film'))), { go: false, wipe: false });

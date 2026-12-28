// A word or a sentence on the talking drum, for a lecture: it plays by itself from beginning to end. The yard, the drum and the sound are the Talking Drum game's (dundun/).
//   ?w=keke_bicycle          words by their id, one after another: ?w=mu_take,mu_to_drink
//   ?line=play               a sentence (LINES in dundun/words.js)
// For each: the voice says it and each syllable hangs at the height it was said at; the drum plays it slowly; then the voice again, and the drum at once after it.
// window.__film is what tools/film/export.mjs asks for.
import { load } from '../../dundun/words.js';
import { makeScene, COL, LANE } from '../../dundun/scene.js';
import * as sound from '../../dundun/sound.js';
const Q = new URLSearchParams(location.search), json = (f) => fetch(`../../content/${f}.json`).then((r) => r.json()), scene = makeScene(document.getElementById('c')), S = scene.S, ctx = sound.ctx;
await Promise.all([document.fonts.load('700 30px Andika', 'ẹọṣáà'), document.fonts.load('400 30px Andika', 'ẹọṣáà')]);
const { words, lines } = load((await json('content')).words, (await json('melodies')).words, (await json('examples')).examples), items = Q.has('line') ? [lines[Q.get('line')]] : (Q.get('w') ?? 'keke_bicycle').split(',').map((w) => words.get(w));
if (items.includes(undefined)) throw new Error('there is no such word or sentence here');
await Promise.all(items.map((w) => sound.fetchVoice(w.audio)));
const cues = [], at = (t, f, heard) => cues.push({ t, f, heard }), SLOW = .62; let end = .6;
const show = (w) => { const box = document.getElementById('words'), b = document.createElement('b'), s = document.createElement('span'); b.lang = 'yo'; b.textContent = w.display; s.textContent = w.gloss; box.replaceChildren(b, s); };
/** the moments at which the syllables are said, in seconds from the beginning of the voice; for a sentence only its length is known, so they are spread evenly */
const when = (w) => w.when ?? w.syl.map((_, i) => i * (w.to - w.from) / w.syl.length), light = (i, w) => () => { const l = S.lanterns[i]; l.open = true; l.flash = .45; l.pop = 1; l.at = LANE[w.tones[i]]; }, off = (i) => () => { S.lanterns[i].flash = 0; };
const beat = (w, i, t) => { at(t, () => { const l = S.lanterns[i], [X] = scene.spot(i, w.syl.length); scene.hit(w.tones[i]); l.flash = .45; l.pop = 1; scene.ring(X, scene.laneY(LANE[w.tones[i]]), COL[w.tones[i]]); }); at(t + .4, off(i)); };
for (const w of items) {
  const say = w.to - w.from, n = w.syl.length; at(end, () => { scene.clear(); S.lanterns = w.syl.map((text, i) => ({ text, tone: w.tones[i], at: 0, open: false, state: 'ahead' })); show(w); });
  let t = end + 1; for (const again of [0, 1]) {
    const from = t; at(from, null, (T) => sound.voice(w, T)); when(w).forEach((d, i) => { at(from + d, light(i, w)); at(from + d + .3, off(i)); }); t += say + (again ? .35 : .7);
    const gap = again ? Math.max(.24, Math.min(.42, say / n)) : SLOW; w.syl.forEach((_, i) => { const m = t + i * gap; beat(w, i, m); at(m, null, (T) => sound.call(w.tones[i], i ? w.tones[i - 1] : null, T, 1)); }); t += n * gap + (again ? 1.3 : .8);
  }
  at(t - 1.1, () => { S.joy = 1; }); end = t + .3;
}
cues.sort((a, b) => a.t - b.t); S.showLines = true; S.tint = true; S.quiet = true; S.people = 4; S.level = 1; const place = () => { const L = scene.layout(); L.pads = []; L.mid = L.H * .365; L.gap = L.H * .1; L.lh = L.H * .118; if (L.drum) L.drum[0] -= L.W * .026; }; place(); addEventListener('resize', place); // no keys to press, the three heights clear of the roofs, and the stick clear of the faces
let began = null, i = 0, j = 0, last = 0; const go = document.getElementById('go');
const start = () => { go.hidden = true; began = ctx.currentTime + .05; i = j = 0; }, over = () => began !== null && ctx.currentTime - began >= end;
function frame(t) { const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; S.beat += dt * 1.6;
  if (began !== null) { const T = ctx.currentTime - began, h = cues.filter((c) => c.heard), f = cues.filter((c) => c.f); while (j < h.length && h[j].t < T + .15) { h[j].heard(began + h[j].t); j++; } while (i < f.length && f[i].t <= T) f[i++].f(); if (over()) { began = null; go.textContent = 'Play it again'; go.hidden = false; } }
  for (const l of S.lanterns) l.flash = Math.max(0, (l.flash ?? 0) - dt); scene.age(dt); scene.draw(dt); requestAnimationFrame(frame); }
requestAnimationFrame(frame); go.onclick = async () => { await ctx.resume(); start(); }; go.hidden = false; show(items[0]);
window.__film = { start, duration: end };

// Plays one film of films/tones/ to its end in real time and checks that every word heard is the word written under the picture. What is heard is
// taken from the sound card's side: each recording that is started is known by its length and looked up in the kit, not in the film's own data.
//   node tools/devcheck/check.mjs films/tones tools/devcheck/plays/films_tones_smile.js
// @query f=smile
// @run films/tones
const F = window.__film, wait = (ms) => new Promise((r) => setTimeout(r, ms)), started = [], said = [], bad = [];
const kit = (await (await fetch('../../content/content.json')).json()).words, ids = [...new Set(F.shots().flatMap((s) => s.voices.map((v) => v.id)))], dec = new OfflineAudioContext(1, 1, 48000), known = [];
for (const id of ids) { const w = kit.find((x) => x.id === id); if (!w?.audio || w.inclusion.path === 'excluded') bad.push(id + ' may not be used'); const b = await dec.decodeAudioData(await (await fetch((await import('../../engine/media.js')).media('../../content/' + w.audio))).arrayBuffer()); known.push({ id, display: w.display, gloss: w.gloss, length: b.duration }); }
const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (when = 0, ...a) { const near = known.filter((k) => Math.abs(k.length - this.buffer.duration) < .0006); if (near.length === 1) started.push({ word: near[0], from: when, to: when + this.buffer.duration, ctx: this.context }); else if (near.length) bad.push('two recordings of one length'); return start.call(this, when, ...a); };
const planned = F.shots().flatMap((s) => s.voices).length, shots = F.shots().map((s) => s.start + s.dur * .6), box = document.getElementById('caps'), t0 = performance.now(); let n = 0;
F.start(); if (F.done) bad.push('done before it began');
while (!F.done && performance.now() - t0 < (F.duration + 20) * 1000) {
  for (const s of started) if (!s.seen && s.ctx.currentTime >= s.from + (s.to - s.from) * .45) { s.seen = 1; const shown = box.querySelector('.yo')?.textContent ?? ''; said.push(shown); if (shown !== s.word.display) bad.push(`heard ${s.word.display}, read "${shown}"`); }
  if (n < shots.length && F.T >= shots[n]) window.__shot('shot' + ++n); await wait(25);
}
AudioBufferSourceNode.prototype.start = start; await wait(600);
if (!F.done) bad.push('the film did not end'); if (said.length !== planned) bad.push(`${said.length} words heard of ${planned}`); if (Math.abs((performance.now() - t0) / 1000 - F.duration) > 3) bad.push(`took ${((performance.now() - t0) / 1000).toFixed(1)} s, not ${F.duration.toFixed(1)}`);
if (document.documentElement.scrollWidth > document.documentElement.clientWidth) bad.push('the page is wider than the screen'); if (bad.length) throw new Error(bad.join('; '));
return `${document.title}: ${F.duration.toFixed(1)} s, ${said.length} words heard and read alike: ${said.join(' ')}`;

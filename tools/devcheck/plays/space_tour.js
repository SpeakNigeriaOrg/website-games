// Come In, taken with the Next arrow: every stop of both tours. At each: the name is written (and heard, if its recording is usable), the whole sentence is heard, the
// English line comes up and is short, and every Yorùbá form in it is one the kit holds. Then Back, a jump along the strip, and her turn to be touched. Then the frame time.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id), notes = [];
const until = async (f, ms, why) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + why + ' at ' + g.tour + ' ' + g.at + ' ' + g.phase); await pause(25); } };
while (!g.started) await pause(50); if (g.at !== 0) throw new Error('did not begin at the first stop');
const before = localStorage.getItem('yo-games-memory-v1');
for (const which of ['things', 'doing']) {
  if (g.tour !== which) throw new Error('expected ' + which + ', in ' + g.tour);
  for (let i = 0; i < g.stops.length; i++) {
    const s = g.stops[i], x = g.sentences[s.ex], w = g.words[s.word ?? g.THINGS[s.thing]]; if (!x) throw new Error('sentence not usable: ' + s.ex); if (g.at !== i) g.visit(i); await until(() => g.phase === 'line', 90000, 'the line');
    if (w.url && !g.LOG.includes(w.display)) throw new Error('name not heard: ' + w.display); if (!g.LOG.includes(x.display)) throw new Error('sentence not heard: ' + x.display); if (!$('balloon').classList.contains('on')) throw new Error('no balloon');
    const en = $('line').textContent, n = en.split(/\s+/).length; if (/undefined|\{|!/.test(en)) throw new Error('bad line: ' + en); notes.push(`${n}: ${en}`);
    for (const b of $('line').querySelectorAll('b')) if (!Object.values(g.words).some((q) => q.display === b.textContent) && !x.tokens.some((t) => t.text === b.textContent) && !g.sentences[s.also?.ex]?.tokens.some((t) => t.text === b.textContent)) throw new Error('not the kit\'s: ' + b.textContent);
    if (s.to) await until(() => g.TAGS.at(-1) === s.to && document.querySelector('#tag .lit') && $('label').querySelector('.lit'), 20000, 'the shared part lit in both'); else if (s.parts && $('label').textContent !== w.display) throw new Error('label ' + $('label').textContent); else if (s.parts && !$('label').querySelector('.lit')) throw new Error('part not lit');
    if (s.then) await until(() => g.LOG.slice(-s.then.length).join() === s.then.map((t) => (t.w ? g.words[t.w] : g.sentences[t.ex]).display).join(), 60000, 'the pair heard');
    await pause(s.to || s.then ? 300 : 700); const shut = $('line').getBoundingClientRect(), p = $('panel').getBoundingClientRect(); if (shut.bottom > p.bottom + 1 || $('label').getBoundingClientRect().top < p.top - 1) notes.push('OVERFLOW ' + en);
    window.__shot(`${which}-${String(i + 1).padStart(2, '0')}`); await pause(500); $('next').click();
  }
  await until(() => g.phase === 'round', 5000, 'the walk-through'); await until(() => $('label').textContent, 60000, 'its words'); if ($('line').textContent) throw new Error('English in the walk-through'); await pause(400); window.__shot(which + '-round'); await pause(400); $('next').click(); await until(() => g.phase === 'end', 5000, 'end'); await pause(1200); window.__shot(which + '-end'); await pause(300); $('next').click(); await pause(100);
}
$('strip').children[4].click(); await until(() => g.at === 4, 1000, 'a jump'); $('back').click(); await until(() => g.at === 3, 1000, 'back');
const small = [...document.querySelectorAll('nav button')].map((b) => Math.min(b.offsetWidth, b.offsetHeight)); if (Math.min(...small) < 90) throw new Error('arrow under 15 mm: ' + small);
const m = JSON.parse(localStorage.getItem('yo-games-memory-v1')), bad = Object.entries(m).filter(([, e]) => /chosen|made/.test(JSON.stringify(e))); if (bad.length) throw new Error('recorded as more than shown: ' + JSON.stringify(bad[0]));
g.STAT.frames.length = 0; for (let i = 0; i < 4; i++) { g.room.view.turnTo(i % 2 ? 1 : -1); await pause(900); } const f = g.STAT.frames.map((x) => x[0]).sort((a, b) => a - b), b = g.STAT.bench();
return { notes, memory: Object.keys(m).length + ' words shown', frame: `gap median ${f[f.length >> 1]?.toFixed(1)} ms; drawn to the last pixel best ${b[2].toFixed(1)} median ${b[20].toFixed(1)} ms; ${g.STAT.info().calls} draws, ${g.STAT.info().triangles} triangles; start ${g.STAT.paintMs} ms; sheet scale ${g.STAT.k().toFixed(2)}` };

// What People Say, the pages to poke at: choose a word, hear its sentence with the words lighting, tap words, English on and off,
// another sentence, another word. It must record "shown" and nothing more. Run with --query=as=60 for a learner with something new to meet.
// @run sentences --query=as=60
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms));
const wait = async (c, what, ms = 15000) => { const t = Date.now(); while (!c()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what); await pause(30); } };
const tap = (e) => { if (e.__tap) e.__tap({ currentTarget: e, target: e, clientX: 0, clientY: 0 }); else e.click(); };
const one = (q) => document.querySelector(q), many = (q) => [...document.querySelectorAll(q)];
const fits = (what) => {
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) throw new Error('sideways scroll: ' + what);
  for (const e of many('#say .sw, #say .card, .bar .plate, .replay-btn, .tag')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < 0 || r.right > innerWidth + 5)) throw new Error('off the side: ' + what + ' ' + e.className); }
};
await wait(() => g.view === 'pick', 'pictures'); fits('pictures'); await pause(900); window.__shot('pick'); await pause(900);
const words = g.words.length; let first = 'none offered';
if (g.fresh.length) {
  tap(one('.shelf .covered')); await wait(() => g.view === 'say', 'new word'); if (!g.covered()) throw new Error('the new word was not covered');
  await pause(500); window.__shot('new-word'); await pause(500); await wait(() => g.shown === g.word, 'heard'); first = g.word;
  tap(one('.stage-card')); if (g.covered()) throw new Error('did not uncover'); await pause(300); window.__shot('new-word-open');
  tap(one('.plate.back')); await wait(() => g.view === 'pick', 'back');
}
const order = []; g.open('aja_dog'); await wait(() => g.view === 'say', 'sentence'); const row = one('#say .sentence'), total = row.words.length;
const seen = setInterval(() => { const i = row.words.findIndex((w) => w.classList.contains('lit')); if (i >= 0 && order.at(-1) !== i) order.push(i); }, 12);
await wait(() => order.length > 1, 'lighting'); window.__shot('say'); await wait(() => g.shown === 'aja_dog', 'the end', 12000); clearInterval(seen);
if (order.join() !== [...Array(total).keys()].join()) throw new Error(`words lit ${order} of ${total}`);
if (row.querySelector('.lit')) throw new Error('a word stayed lit');
if (row.words.map((c) => c.querySelector('.sw-text').textContent).join(' ') !== g.S.sentence(g.sentence).display) throw new Error('text differs from examples.json');
if (!row.querySelector('.head')) throw new Error('headword not marked');
let alone = 0, whole = 0;
for (let i = 0; i < total; i++) {
  tap(row.words[i]); const t0 = performance.now(), r = await g.lastTap, ms = performance.now() - t0, span = g.S.spanOf(g.sentence, i);
  if (r.alone !== g.S.playsAlone(g.sentence, i)) throw new Error('cut-off not obeyed');
  if (r.alone && ms > (span[1] - span[0]) * 1000 + 700) throw new Error(`word ${i} ran on: ${Math.round(ms)} ms`);
  if (r.alone) alone++; else whole++;
}
tap(row.words[0]); await pause(60); tap(row.words[1]); await pause(60); tap(one('.replay-btn')); await pause(400);
if (many('.sw.lit').length > 1) throw new Error('two words lit');
const gloss = one('.gloss'); if (!gloss.hidden) throw new Error('English on by itself');
tap(one('.tag')); if (gloss.hidden || gloss.textContent !== g.S.sentence(g.sentence).gloss) throw new Error('English'); await pause(200); window.__shot('english');
const s0 = g.sentence; if (!one('.plate.next').disabled) { tap(one('.plate.next')); await pause(300); if (g.sentence === s0) throw new Error('same sentence'); } fits('next');
let others = 0;
for (const id of ['mama_mother', 'erin_elephant', 'yara_igbalejo_living_room']) if (g.words.includes(id)) { g.open(id); await pause(350); fits(id); const o = one('.others .card'); if (o) { others++; tap(o); await pause(250); if (g.word === id) throw new Error('did not move'); } }
// the longest sentence: nothing may be cut off at the side
const long = g.S.all().map((id) => g.S.sentence(id)).filter((e) => g.words.includes(e.wordId) && g.S.sentencesFor(e.wordId).includes(e.id)).sort((a, b) => b.words.length - a.words.length)[0];
g.open(long.wordId); for (let i = 0; i < 6 && g.sentence !== long.id; i++) tap(one('.plate.next')); await pause(400); fits('long'); window.__shot('long'); tap(one('.tag'));
const kept = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}');
if (Object.values(kept).some((e) => e.n > 0) || (g.recorded ?? []).some((r) => r.kind !== 'shown')) throw new Error('recorded more than shown');
return `${words} words; new word: ${first}; ${order.length} words lit in order; ${alone} played alone, ${whole} as the whole sentence; moved on ${others}; longest ${long.words.length} words`;

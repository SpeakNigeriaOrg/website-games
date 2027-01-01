// Okada Race: a whole round. One turn is left alone (the lorries must wait), one is answered wrong, one from between the lorries; the rest right. Checks that every lorry is on the
// screen and clear of the others, that no two on the road show the same thing, and that the round ends with every word.
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = (m) => { throw new Error(m); }, until = async (f, what, ms = 30000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) bad('waited too long: ' + what); await wait(40); } };
await until(() => g.turn, 'the first word'); const done = new Set(), seen = new Set(); let n = 0, three = 0, idle = 0, wrong = 0, none = 0; const L = g.scene.L;
const tap = (y) => document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 200, clientY: y })), mid = (i) => L.top + L.lane * (i + .5);
while (g.phase === 'ride' && n < 90) {
  await until(() => g.phase !== 'ride' || (g.turn && !done.has(g.turn)), 'a word'); if (g.phase !== 'ride') break; const t = g.turn; done.add(t); n++; seen.add(t.w.id); await wait(1100); const ids = t.lorries.map((o) => o.w.id); if (new Set(ids).size !== ids.length || new Set(t.lorries.map((o) => o.lane)).size !== ids.length) bad('two lorries alike or in one lane: ' + ids); if (ids.length === 3) three++;
  for (const o of t.lorries) { const b = g.scene.board(o); if (b.x < 0 || b.x + b.w > innerWidth + 1 || b.y < 0 || b.y + b.h > innerHeight) bad(`a picture is off the screen: ${Math.round(b.x)}..${Math.round(b.x + b.w)} of ${innerWidth}`); if (b.w < 56) bad('a picture is only ' + Math.round(b.w) + ' px'); if (!o.img.naturalWidth) bad('no picture for ' + o.w.id); } if (n === 1 || ids.length === 3 && three === 1) __shot(ids.length + '-lorries');
  const good = t.lorries.find((o) => o.w === t.w);
  if (n === 3) { await until(() => t.held, 'the lorries to wait'); await wait(2500); if (t.over) bad('doing nothing ended the turn'); idle++; __shot('waiting'); }
  if (n === 5) { tap(mid(t.lorries.find((o) => o !== good).lane)); await until(() => t.over, 'the wrong lorry'); await wait(500); __shot('wrong'); wrong++; continue; }
  if (n === 4 && t.lorries.length === 2) { tap(mid([0, 1, 2].find((i) => !t.lorries.some((o) => o.lane === i)))); await until(() => t.over, 'the gap'); none++; continue; }
  tap(mid(good.lane)); await until(() => t.over, 'the lorry'); if (n === 2) { await wait(350); __shot('caught'); }
}
await until(() => document.querySelector('.finale'), 'the end'); if (seen.size !== g.words.length) bad('a word was never asked'); if (document.querySelectorAll('.tiles button').length !== g.words.length) bad('a word is missing at the end'); return JSON.stringify({ turns: n, words: g.words.length, three, idle, wrong, none, clean: g.clean });

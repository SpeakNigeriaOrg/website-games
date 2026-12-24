// The Actor (silent test): run with --query=test or --query=test&adult. Answers every pair, one of them wrongly on
// purpose, and checks that every answer was logged and kept. Pictures of the hard pairs for a person to look at.
// @run actor --query=test
// @run actor --query=test&adult
for (let i = 0; i < 150 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100)); document.querySelector('.start-btn')?.click(); // a slow run may reach here before the page is up
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = performance.now();
for (let i = 0; i < 200 && !g.cur; i++) await wait(50); if (!g.cur) throw new Error('no first pair');
const before = JSON.parse(localStorage.getItem('yo-actor-test-v1') || '[]').length, total = g.total, want = g.adult ? 17 : 14; if (total !== want) throw new Error(`pairs ${total}, expected ${want}`);
const down = (e) => e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); let n = 0, waits = [];
while (!g.done) {
  const c = g.cur; if (!c) { await wait(30); continue; } if (c.sides[0] === c.sides[1]) throw new Error('a pair of the same action: ' + c.target);
  if (!g.adult && !g.words[c.target]) throw new Error('child version asked for an action with no recording: ' + c.target);
  await wait(n < 6 || c.target === 'prostrate' || c.target === 'kneel' ? 1500 : 450); window.__shot(String(n).padStart(2, '0') + '-' + c.target + '-or-' + c.foil); await wait(260);
  const right = g.stages.findIndex((s) => s.id === c.target), pick = n === 2 ? 1 - right : right, was = g.log.length, t = performance.now();
  down(g.stages[pick].tile); if (g.log.length !== was + 1) throw new Error('the touch was not taken at once'); if (g.log.at(-1).ok !== (n !== 2)) throw new Error('scored wrongly at ' + n);
  if (n === 2) { await wait(300); window.__shot('miss'); }
  while (g.cur === c && !g.done) await wait(20); waits.push(performance.now() - t); n++;
}
await wait(500); if (!document.querySelector('.finale')) throw new Error('no ending'); document.querySelector('.show-results')?.click(); await wait(200); window.__shot('results'); await wait(300);
const kept = JSON.parse(localStorage.getItem('yo-actor-test-v1')); if (kept.length !== before + 1 || kept.at(-1).trials.length !== total) throw new Error('round not kept');
const fps = g.frames / (g.ms / 1000);
return `${g.adult ? 'adult' : 'child'} version: ${n} pairs, ${g.log.filter((l) => l.ok).length} right (one wrong on purpose), longest wait after a touch ${(Math.max(...waits) / 1000).toFixed(2)} s, fps ${fps.toFixed(1)}, ${((performance.now() - t0) / 1000).toFixed(0)} s`;

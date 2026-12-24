// A child who does not listen but knows how it works: any thing that can be picked up, then any place it can go, once he has begun to speak (or after a few
// seconds, so that waiting is not what tells them apart). The rules are the game's own; nothing invalid is tried.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(); let steps = 0; while (!g.started) await pause(100); g.set('help'); const tap = (id) => document.querySelector(`#hot [data-choice="${id}"]`).__tap();
while (!g.finished) { if (Date.now() - t0 > 560000) break; if (!g.asking || !g.heard) { await pause(60); continue; } const [a, b] = g.PAIRS[Math.random() * g.PAIRS.length | 0]; await pause(Math.random() * 5000); if (!g.asking) continue; if (g.room.held() !== a) tap(a); await pause(300); if (g.asking) { tap(b); steps++; } await pause(200); }
if (g.stars > 2) throw new Error('a careless child got ' + g.stars + ' of ' + g.slots);
return `${g.stars} of ${g.slots} stars after ${g.turns} turns, ${steps} random two-step actions out of ${g.PAIRS.length} possible, ${g.finished ? 'finished' : 'not finished'} in ${Math.round((Date.now() - t0) / 1000)} s`;

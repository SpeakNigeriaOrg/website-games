// The Street, pictures only: the view turned three ways, a few moments of traffic, and close pictures of each thing in turn.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)); const t0 = Date.now(); while (!g.started) { if (Date.now() - t0 > 40000) throw new Error('not started'); await pause(100); }
await pause(2600); window.__shot('y0'); await pause(500); for (const [n, y] of [['left', .66], ['right', -.66]]) { g.street.view.turnTo(y); await pause(1500); window.__shot(n); await pause(500); }
g.street.view.turnTo(0); for (let i = 0; i < 5; i++) { await pause(3800); window.__shot('t' + i); await pause(400); }
return `paint ${g.STAT.paintMs} ms, ${g.STAT.ppm} px a metre, ${g.STAT.info().calls} draws, ${g.STAT.info().triangles} triangles; seen ${g.seen}`;

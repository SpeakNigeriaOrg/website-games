// Pictures only: each stop at the moment its English shows. --query="tour=doing&only=2,4" for one tour, or for some of its stops (counted from 1).
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), only = new URLSearchParams(location.search).get('only')?.split(',').map(Number); while (!g.started) await pause(100);
for (let i = 0; i < g.stops.length; i++) { if (only && !only.includes(i + 1)) continue; g.visit(i); const t = Date.now(); while (g.phase !== 'line') { if (Date.now() - t > 90000) throw new Error('stuck at ' + i + ' ' + g.phase); await pause(30); } await pause(g.stops[i].to ? 1500 : 250); window.__shot(g.tour + '-' + String(i + 1).padStart(2, '0')); await pause(2600); }
return g.SHOWN.join(' | ');

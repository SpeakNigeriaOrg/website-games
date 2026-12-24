// The Playroom, looked at: the stage from three sides, then the shelf and one pair with the English on.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), tap = (id) => document.querySelector(`[data-choice=${id}]`).__tap(); while (!g.started) await pause(100); await pause(2200);
for (const y of [-.95, 0, .95]) { g.room.view.turnTo(y); await pause(1100); window.__shot('yaw' + y); await pause(900); }
g.room.view.turnTo(-.1); document.getElementById('english').click(); for (const id of ['lamp', 'shirt', 'win', 'bed', 'pot', 'plate']) { tap(id); await pause(4600); } window.__shot('pair-en'); await pause(1500);
document.getElementById('shelfBtn').click(); await pause(500); window.__shot('shelf'); await pause(1500); return JSON.stringify({ heard: g.heard, pairs: g.shownPairs, paint: g.STAT.paintMs });

// Pictures of the stage at each line of the telling and of the retelling's line-up, without playing it through.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, w, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + w); await pause(40); } };
await until(() => g.started, 'start');
if (location.search.includes('retell')) { await until(() => g.turn, 'ask'); await pause(700); window.__shot('ask'); await until(() => g.turn.open, 'open'); g.pickUp('dog'); await pause(400); window.__shot('picked'); return JSON.stringify(Object.fromEntries([...g.tale.MOVERS, ...g.tale.PLACES].map((id) => { const r = g.set.rectOf(id); return [id, [r.x, r.y, r.w, r.h].map(Math.round).join(',') + (g.set.hidden(id) ? ' HIDDEN' : '')]; }))); }
for (let i = 0; i < 13; i++) { g.tale.setLine(i, true); await pause(900); g.tale.act(i); await pause(1300); window.__shot('L' + (i + 1)); await pause(450); if (g.tale.TURNS[i]) { g.tale.TURNS[i].done(); await pause(1500); window.__shot('L' + (i + 1) + 'b'); await pause(400); } }
return 'ok';

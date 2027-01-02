// @run race
// Okada Race, speed pays: every word is caught at a chosen speed. A slow catch flies nothing, harder ones earn one, two and three stars, the wrong lorry earns none however fast, and the round wins an okada that stays won.
// @realtime
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, what, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('waited too long: ' + what); await wait(16); } };
await until(() => g.turn, 'a word'); const done = new Set(), plan = [320, 600, 850, 1080], got = [], shot = new Set(); let n = 0, wrong = 0;
while (g.phase === 'ride' && n < 60) {
  await until(() => g.phase !== 'ride' || (g.turn && !done.has(g.turn)), 'a word'); if (g.phase !== 'ride') break; const t = g.turn; done.add(t); const good = t.lorries.find((o) => o.w === t.w), bad = t.lorries.find((o) => o !== good), miss = n === 5, want = n < 4 ? plan[n] : 1080, o = miss ? bad : good, before = { ...g.stars }; n++;
  await until(() => t.said, 'the word'); g.choose(o.lane); let peak = 0; while (!t.over) { g.S.v = want; await wait(8); } await wait(60); const s = g.stars[t.w.id] ?? 0, tier = miss ? 0 : want === 320 ? 0 : want === 600 ? 1 : want === 850 ? 2 : 3;
  if (miss) { wrong++; if (s !== (before[t.w.id] ?? 0)) throw new Error('stars for the wrong lorry'); } else if (s < tier || (n < 5 && s !== tier)) throw new Error(`${want} gave ${s} stars, not ${tier}`);
  if (!miss && !shot.has(tier)) { shot.add(tier); __shot('hit' + tier); await wait(260); __shot('fly' + tier); const air = Math.max(0, o.glad ?? 0); if (tier && air < g.scene.L.board * .1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) throw new Error('the load did not fly: ' + air); } got.push(s);
}
await until(() => document.querySelector('.race-prize'), 'the prize'); await wait(1200); __shot('prize'); if (g.garage.bike !== 2) throw new Error('no green okada for ' + got); if (JSON.parse(localStorage.getItem('race-okada-v1')).bike !== 2) throw new Error('the okada was not kept'); const c = document.querySelector('.finale-card').getBoundingClientRect(); if (c.bottom > innerHeight + 1 || c.top < -1) throw new Error('the last card is cut off: ' + Math.round(c.top) + '..' + Math.round(c.bottom)); return JSON.stringify({ n, wrong, got, garage: g.garage });

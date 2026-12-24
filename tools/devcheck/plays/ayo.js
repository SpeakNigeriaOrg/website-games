// A whole game against the computer, to the end. Run with a seed so it is the same game every time:
//   node tools/devcheck/check.mjs ayo tools/devcheck/plays/ayo.js --query="players=1&seed=7" [--landscape]
// The first moves play at full speed (to see and time the sowing), the rest are hurried by a tap, as a player can. After every move the
// seeds on the screen must agree with the rules, and only numbers with a recording may be said.
// @query players=1&seed=7
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = g.seeded(99), t0 = Date.now();
const sum = (a) => a.reduce((x, y) => x + y, 0), shots = {}, shoot = (n) => { if (!shots[n]) { shots[n] = 1; window.__shot(n); } };
const small = Math.min(...[...document.querySelectorAll('.house')].map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
const need = (innerWidth >= 390 ? 6 : 5.3) * 15; if (small < need) throw new Error(`a house is ${small} px, under ${need}`);
for (const b of document.querySelectorAll('.house')) { const r = b.getBoundingClientRect(); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) throw new Error('a house is off the screen'); }
let mine = 0, firstMs = 0, rushed = 0;
while (!document.querySelector('.finale')) {
  if (Date.now() - t0 > 280000) throw new Error('no end: ' + JSON.stringify(g.state));
  if (!g.busy && !g.state.over) {
    g.state.board.forEach((n, h) => { if (g.piles[h].length !== n) throw new Error(`house ${h} shows ${g.piles[h].length}, rules say ${n}`); });
    [0, 1].forEach((p) => { if (g.piles[12 + p].length !== g.state.store[p]) throw new Error('tray ' + p); });
    if (sum(g.piles.map((p) => p.length)) !== 48) throw new Error('seeds lost');
    if (!mine) { shoot('turn'); await pause(300); }
    const t = performance.now(); g.tap(g.choose(rnd)); mine++; await pause(30);
    if (mine === 1) { await pause(330); shoot('first'); while (g.turn === 0 && !g.state.over) { if (performance.now() - t > 15000) throw new Error('the first move did not end' + (document.querySelector('.panel') ? ': a panel is open (open with players=1)' : '')); await pause(10); } firstMs = Math.round(performance.now() - t); }
    if (mine === 12) shoot('middle');
  } else if (mine > 2 && g.busy) { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); rushed++; }
  await pause(25);
}
await pause(700); window.__shot('finale');
const s = g.state, said = [...new Set(g.LOG.said)], silent = [...new Set(g.LOG.shown)].filter((n) => !g.spoken.has(n)).length;
if (!s.over || sum(s.store) + sum(s.board) !== 48) throw new Error('bad end ' + JSON.stringify(s));
if (said.some((n) => !g.spoken.has(n))) throw new Error('said a number with no recording');
return `finished: ${g.LOG.moves.length} moves, ${s.over.why}, you ${s.store[0]} computer ${s.store[1]}; smallest house ${Math.round(small)} px; first move ${firstMs} ms; recorded numbers ${[...g.spoken].map(([n, w]) => n + ' ' + w.display).join(', ')}; said ${said.join(',')}; ${silent} numbers shown in silence; moves ${g.LOG.moves.join(' ')}`;

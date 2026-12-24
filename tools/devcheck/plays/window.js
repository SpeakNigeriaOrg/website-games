// A full round of At the Window by a child who knows most of the words: opens what is shut, answers 0.45 s into each word, gets the third
// and the seventh turn wrong once, and reaches the end. Run it with --landscape too. window_careless.js and window_idle.js are the others.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now();
let wrongs = 0, answers = 0, lastTurn = -1, shots = {}; const shoot = (n) => { if (!shots[n]) { shots[n] = 1; window.__shot(n); } };
while (!g.finished) {
  if (Date.now() - t0 > 240000) throw new Error('no end after 240 s: ' + g.phase + ' ' + g.mode + ' ' + JSON.stringify(g.LOG.slice(-6)));
  if (!g.locked && g.shut.length) { shoot(g.phase); g.tap(g.shut[0]); await pause(350); continue; }
  if (g.want && g.heardFor > 450) {
    const slip = (g.turns === 2 || g.turns === 6) && lastTurn !== g.turns && g.choices.length > 1; shoot('ask-' + g.mode);
    if (slip) { lastTurn = g.turns; wrongs++; g.tap(g.choices.find((c) => c !== g.want)); await pause(700); shoot('wrong' + wrongs); } else { g.tap(g.want); answers++; await pause(500); shoot('right-' + g.guests[0]); }
  }
  await pause(30);
}
await pause(600); window.__shot('finale');
const m = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}');
if (!g.stars) throw new Error('nothing was credited'); if (!Object.keys(m).length) throw new Error('nothing was recorded');
return `${g.stars} of ${g.slots} places, ${g.turns} turns, ${answers} right, ${wrongs} wrong, owed ${JSON.stringify(g.owed)}, words ${Object.keys(m).length}, dials ear ${g.dial.ear} hand ${g.dial.hand}`;

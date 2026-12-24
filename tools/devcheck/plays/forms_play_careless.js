// yoruba/forms/play, played carelessly through the page's own buttons: 4 rounds of random taps, then "girls or boys only", then "always the same people".
// @run yoruba/forms/play
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), P = window.PAGE, st = P.st, b = (n) => document.querySelector(`.wall [data-n="${n}"]`), order = ['a', 'b', 'you', 'd'];
const until = async (f, what, ms = 20000) => { for (let t = 0; t < ms; t += 50) { if (f()) return; await wait(50); } throw new Error('never: ' + what); };
await until(() => P.painted, 'painted'); const out = [], WAY = { random: () => Math.random() < .5, boys: (n) => n === 'b' || n === 'd', girls: (n) => n === 'a' || n === 'you', everybody: () => true, nobody: () => false }; let shot = 0;
for (const way of ['random', 'random', 'random', 'random', 'boys', 'girls', 'everybody', 'nobody']) { b('go').click();
  for (let i = 0; i < 5; i++) { await until(() => st.mode === 'ask' && st.turn === i, 'turn ' + i); for (const n of order) if (n !== st.hi && WAY[way](n)) b(n).click(); b('go').click(); if (!st.ok && !shot++) { await wait(400); __shot('miss'); await wait(900); } if (!st.ok) b('go').click(); }
  await until(() => st.mode === 'end', 'end'); out.push(`${way} ${st.score.filter(Boolean).length}/5`); if (st.won) throw new Error(way + ' won'); if (way === 'boys') { await wait(300); __shot('lost'); await wait(900); } }
// the odds, exactly: every way of answering without listening, over many deals, is worth less than this
return out.join(', ') + '; none won';

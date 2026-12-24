// Nobody touches anything: the shutters stir but nothing speaks; after a question it is asked again three times and then left in peace.
// Then the child comes back, and the game is where they left it.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), said = () => g.LOG.filter((l) => l[1] === 'say').length;
await pause(7000); if (g.phase !== 'meet' || said()) throw new Error('something spoke before it was opened: ' + JSON.stringify(g.LOG)); window.__shot('waiting');
while (g.shut.length) { g.tap(g.shut[0]); await pause(400); } while (!g.want) await pause(50);
const before = said(); await pause(36000); const asked = said() - before; window.__shot('left-alone'); if (asked > 5 || asked < 2) throw new Error('asked ' + asked + ' times in 36 s'); const quiet = said(); await pause(9000); if (said() !== quiet) throw new Error('it is still asking');
const word = g.want; g.tap(word); await pause(2500); if (g.turns !== 1) throw new Error('the answer was not taken after the wait');
return `asked ${asked} times, then quiet; answered afterwards: ${g.stars} place`;

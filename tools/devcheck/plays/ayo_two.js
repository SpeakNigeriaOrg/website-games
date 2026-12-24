// Two players on one screen, from the first choice: the way in, the rules sheet, a touch on the other side's house (nothing may happen),
// a touch that hurries, a whole game by both sides and "play again". Run without --query.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = g.seeded(5), t0 = Date.now(), need = (c, m) => { if (!c) throw new Error(m); };
window.__shot('choose'); await pause(500);
const two = document.querySelector('.sheet .two'); need(two, 'no choice of players'); two.click(); while (g.busy) await pause(20);
document.querySelector('#help').click(); await pause(100); window.__shot('rules'); await pause(500);
const sheet = document.querySelector('.rules .sheet').getBoundingClientRect(); need(sheet.top >= 0 && sheet.bottom <= innerHeight, 'rules do not fit'); document.querySelector('.rules .plain').click();
g.tap(8); await pause(200); need(!g.busy && g.LOG.moves.length === 0, 'the other side could be played');
window.__burst?.('sow', 2200, 180); g.tap(4); await pause(50); need(g.busy, 'a move did not start'); while (g.busy) await pause(20); need(g.turn === 1 && g.two, 'not the other player'); window.__shot('blue'); await pause(300);
const hurry = performance.now(); g.tap(g.legal[0]); await pause(40); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); while (g.busy) await pause(5); const ms = Math.round(performance.now() - hurry);
need(!document.querySelector('.finale'), 'over already');
while (!document.querySelector('.finale')) { need(Date.now() - t0 < 200000, 'no end'); if (!g.busy && !g.state.over) g.tap(g.choose(rnd)); else if (g.busy) document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await pause(20); }
const end = g.state, n = g.LOG.moves.length; await pause(300); document.querySelector('.again-btn').click(); while (g.busy) await pause(20);
need(g.state.board.every((x) => x === 4) && g.turn === 1, 'play again did not deal, or the same side began');
return `two players: ${n} moves, ${end.over.why}, red ${end.store[0]} blue ${end.store[1]}; hurried move ${ms} ms; play again deals 4 each and blue begins`;

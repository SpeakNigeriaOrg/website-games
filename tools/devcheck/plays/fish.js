// Fishing with Grandma, played through. A word never met before: she says it, and catching it fills no place (it is won by matching two
// identical recordings) and is remembered only as shown. Asked again she is silent, and then a catch fills a place. Also: listening is free
// (every fish touched, nothing given); a wrong fish turns into its thing, goes back, and the request stands; a word missed in silence comes
// back once, and then a catch fills its place; a fish sent up before it has said its word fills a place, and nothing is remembered; the three ways to send a fish up.
const g = window.__game, river = document.getElementById('river'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 25000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout; phase=' + g.phase + ' ' + JSON.stringify(g.fish)); await wait(20); } };
const ev = (type, x, y) => river.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true })), find = (t) => g.fish.find((f) => f.target === t);
const touch = async (t) => { await until(() => g.phase === 'fish'); const f = find(t); ev('pointerdown', f.x, f.y); await wait(40); const st = g.fish.find((q) => q.word === f.word).state; ev('pointerup', f.x, f.y); return st; }; // listen
const flick = async (t) => { await until(() => g.phase === 'fish'); const f = find(t); ev('pointerdown', f.x, f.y); for (let i = 1; i <= 5; i++) { await wait(16); ev('pointermove', f.x, f.y - i * 26); } ev('pointerup', f.x, f.y - 140); };
const hear = async (t) => { await touch(t); await until(() => find(t).knew, 4000); };
let voices = 0; const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { voices++; return start.apply(this, a); }; // recordings (and splashes) that begin
const mem = () => JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'), fail = (m) => { throw new Error(m + ' ' + JSON.stringify({ voiced: g.voiced, filled: g.filled, caught: g.caught, wrong: g.wrong })); };
const log = [], done = () => until(() => !['caught', 'fly'].includes(g.phase), 15000); await until(() => g.phase === 'fish'); await wait(900); window.__shot('river');
voices = 0; ev('pointerdown', innerWidth / 2, 200); ev('pointerup', innerWidth / 2, 200); await wait(400); if (!g.voiced || !voices) fail('a word never met must be said');
if (await touch(false) !== 'held') throw new Error('a touched fish did not come up'); await wait(260); window.__shot('listen'); await wait(700); await touch(true); await wait(900); if (g.caught || g.phase !== 'fish') throw new Error('listening gave a fish');
await wait(2600); await flick(false); await until(() => g.phase === 'fly'); await wait(250); window.__shot('fly'); await wait(600); window.__shot('wrong'); await until(() => g.phase === 'fish'); if (g.caught !== 0 || g.wrong !== 1) throw new Error('a wrong fish counted'); log.push('wrong ok');
let n = 0, quiet = false, early = false, missed = null, again = 0, met = 0;
while (g.phase !== 'done') {
  await until(() => g.phase === 'fish' || g.phase === 'done', 15000); if (g.phase === 'done') break;
  const before = g.caught, full = g.filled, word = g.target, voiced = g.voiced, id = Object.keys(mem()).length, known = Object.values(mem()).reduce((n, e) => n + (e.n || 0), 0);
  if (!voiced && !quiet) { quiet = true; await wait(300); voices = 0; await wait(1300); if (voices) fail('she spoke on a word already met'); ev('pointerdown', innerWidth / 2, 200); ev('pointerup', innerWidth / 2, 200); await wait(500); if (voices) fail('touching her made her say it'); window.__shot('silent'); }
  if (!voiced && !early) { early = true; await flick(true); await until(() => g.caught > before, 6000); await done(); if (g.filled !== full + 1) fail('the right fish, sent up unheard, filled no place'); if (Object.keys(mem()).length !== id) fail('and it was remembered as known'); log.push('unheard: a place, and nothing remembered'); continue; }
  if (!voiced && early && !missed) { missed = word; await hear(false); await flick(false); await until(() => g.phase === 'fly'); await until(() => g.phase === 'fish'); }
  else if (word === missed) again++;
  const how = ['flick', 'twice', 'carry'][n++ % 3]; await wait(300); await hear(true);
  if (how === 'flick') await flick(true); else if (how === 'twice') { if (find(true).state === 'up') await touch(true); else { await touch(true); await wait(500); await touch(true); } } else { const f = find(true); ev('pointerdown', f.x, f.y); const [tx, ty] = g.top; for (let i = 1; i <= 10; i++) { await wait(30); ev('pointermove', f.x + (tx - f.x) * i / 10, f.y + (ty - f.y) * i / 10); } ev('pointerup', tx, ty); }
  await until(() => g.caught > before, 6000); if (n === 1) { await wait(200); window.__shot('catch'); } await done(); await wait(60);
  if (voiced) { met++; if (g.filled !== full) fail('a word she said herself filled a place'); if (Object.values(mem()).reduce((n, e) => n + (e.n || 0), 0) !== known) fail('a turn won by its sound was remembered as an answer'); }
  if (word === missed && again === 0 && g.filled !== full) fail('counted in the turn it was missed'); if (word === missed && again === 1 && g.filled !== full + 1) fail('right again after a miss, and no place filled');
  log.push(`${how}${voiced ? ' (met)' : ''} ${g.filled}/${g.slots}`);
}
await until(() => document.querySelector('.finale')); if (g.filled !== g.slots || met !== g.slots || again !== 1) fail(`places ${g.filled}, met ${met}, missed word came back ${again} times`); await wait(800); window.__shot('finale'); return `targets ${g.words} | ${log.join(' | ')}`;

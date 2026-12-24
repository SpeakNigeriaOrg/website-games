// Do It! must have its three things on the table whichever of banana and plantain the engine keeps for this session (SAME_MEANING:
// never both in one round). The game used to take its banana from the words of the round, so in half of all rounds there was none and the
// screen stayed empty. The choice is made at random, so the game is started here twice in a frame, with the dice loaded each way.
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
for (const dice of [0, 0.999]) {
  const f = document.body.appendChild(document.createElement('iframe')); Object.assign(f.style, { position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: 99, background: '#fff' });
  await new Promise((r) => { f.onload = r; f.src = location.pathname; });
  const w = f.contentWindow, d = f.contentDocument, errors = [], dieWas = w.Math.random; w.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason?.message ?? e.reason)));
  for (let i = 0; i < 80 && !d.querySelector('.start-btn'); i++) await wait(50);
  w.Math.random = () => dice; d.querySelector('.start-btn').click();
  for (let i = 0; i < 100 && !errors.length && d.querySelectorAll('.thing').length < 3; i++) await wait(50);
  w.Math.random = dieWas; const things = [...d.querySelectorAll('.thing img')]; await Promise.all(things.map((i) => i.decode().catch(() => {})));
  if (errors.length || things.length !== 3 || things.some((i) => !i.naturalWidth)) throw new Error(`with the dice at ${dice}: ${things.length} things on the table ${errors[0] ?? ''}`);
  for (let i = 0; i < 100 && !w.__game.state.cmd; i++) await wait(50); if (!w.__game.state.cmd) throw new Error('the round did not begin');
  log.push(things.map((i) => i.src.split('/').pop()).join(',')); f.remove();
}
return log.join(' | ');

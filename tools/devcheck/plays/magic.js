// Word Magic: free play by dragging, tap-then-tap, waking and comforting, night, then all of Grandma's requests with one other sentence first.
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 25000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout; phase=' + g.phase + ' want=' + JSON.stringify(g.want)); await wait(30); } };
const ev = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true }));
const tap = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y); };
async function drag(a, p, shot) { const [x, y] = g.tray[a].at; ev('pointerdown', x, y); for (let i = 1; i <= 8; i++) { const q = g.pets[p]; ev('pointermove', x + (q.x - x) * i / 8, y + (q.y + 0 - y) * i / 8); await wait(25); } if (shot) { window.__shot(shot); await wait(250); } const q = g.pets[p]; ev('pointermove', q.x, q.y + 0); ev('pointerup', q.x, q.y + 0); }
const log = []; await until(() => g.phase === 'play' && g.tray.every((t) => t.in >= 1)); await wait(900); window.__shot('hint');
await drag(0, 0, 'drag'); await wait(900); if (g.pets[0].act !== g.tray[0].key) throw new Error('drag did nothing: ' + g.pets[0].act); window.__shot('said');
await drag(0, 1); await wait(2600); log.push('night ' + g.night.toFixed(2)); window.__shot('night');
tap(g.pets[1].x, g.pets[1].y); await wait(900); if (g.pets[1].act !== 'idle') throw new Error('sleeper not woken'); 
tap(...g.tray[1].at); await wait(120); tap(g.pets[1].x, g.pets[1].y); await wait(300); if (g.pets[1].act !== g.tray[1].key) throw new Error('tap-tap failed');
let other = false, n = 0;
while (true) {
  await until(() => (g.phase === 'ask' && g.want) || g.phase === 'story' || g.phase === 'done', 30000); if (g.phase !== 'ask') break;
  await wait(1300); const w = g.want; if (n % 2 === 0) window.__shot('ask' + n);
  if (!other && n === 1) { other = true; const a = g.tray.findIndex((t, i) => i !== w.act && t.key !== g.pets[w.pet].act); await drag(a < 0 ? (w.act + 1) % g.tray.length : a, w.pet); await wait(3300); if (g.want?.key !== w.key) throw new Error('request changed after another sentence'); }
  await until(() => g.tray[g.want.act].in >= 0.9); await drag(g.want.act, g.want.pet); log.push(w.key); n++; await until(() => g.want?.key !== w.key); if (n === 4) { await wait(600); window.__shot('busy'); }
}
await wait(1500); window.__shot('story'); await until(() => document.querySelector('.finale'), 40000);
return `${log.join(' ')} | animals ${g.pets.map((p) => p.key + ':' + p.act)} | heard ${g.heard.length}`;

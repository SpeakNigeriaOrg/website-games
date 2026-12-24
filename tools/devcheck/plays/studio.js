// Sticker Studio: three rounds of MAKE (drag, tap-then-tap, a touch that only names, a touch that says má + action) and UNDERSTAND (a touch too early, one wrong
// scene first, then the right one), the finale, and the album. Returns what the game recorded.
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 25000, what = '') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error(`timeout ${what}; phase=${g.phase} q=${JSON.stringify(g.q)}`); await wait(30); } };
const ev = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true }));
const tap = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y); };
async function drag(a, f, shot) { const [x, y] = g.tray[a].at; ev('pointerdown', x, y); for (let i = 1; i <= 8; i++) { const q = g.friends[f].at; ev('pointermove', x + (q[0] - x) * i / 8, y + (q[1] - y) * i / 8); await wait(25); } if (shot) { window.__shot(shot); await wait(260); } const q = g.friends[f].at; ev('pointermove', q[0], q[1]); ev('pointerup', q[0], q[1]); }
const said = async () => { await until(() => g.speaking, 3000, 'to start speaking'); await until(() => !g.speaking, 8000, 'to stop speaking'); };
const log = [], fps = []; let lastQ = null;
await until(() => g.phase === 'make' && g.tray.length === 3 && g.tray.every((t) => t.in >= 1) && g.friends.every((f) => f.in >= 1), 25000, 'for the yard'); await wait(1400); window.__shot("hint");
for (let round = 0; ; round++) {
  await until(() => g.phase === 'make' && g.tray.at(-1).in >= 1 && g.friends.at(-1).in >= 1 && !g.speaking, 25000, 'for MAKE'); await wait(300);
  const n = g.friends.length;
  // one by dragging
  await drag(round % g.tray.length, 0, round === 0 ? 'drag' : null); await wait(500); if (g.friends[0].act !== g.tray[round % g.tray.length].key) throw new Error('drag did nothing'); if (!g.sentence) throw new Error('no sentence on the board');
  if (round === 0) window.__shot('said'); fps.push(g.fps); if (round === 1) window.__shot('yard4'); if (round === 2) window.__shot('yard5'); await said();
  if (round === 0) { const f = g.friends[2].at; tap(f[0], f[1]); await wait(900); if (g.friends[2].act !== 'idle') throw new Error('a touch alone changed somebody'); } // a touch only names
  if (round === 0) { const act = g.friends[0].act; tap(...g.friends[0].at); await wait(250); const said1 = g.sentence; window.__shot('stop'); await wait(700); if (!said1?.startsWith('má ') || g.friends[0].act !== 'idle') throw new Error('somebody busy was not told to stop: ' + said1 + ' ' + act + '>' + g.friends[0].act); log.push(said1); await until(() => !g.speaking, 5000, 'for má to end'); } // a touch on somebody busy: má + the action
  // one by tap, then tap
  tap(...g.tray[(round + 1) % g.tray.length].at); await wait(150); tap(...g.friends[1].at); await wait(400); if (g.friends[1].act !== g.tray[(round + 1) % g.tray.length].key) throw new Error('tap-tap failed'); await said();
  // the newest action to the newest friend
  await drag(g.tray.length - 1, n - 1); await wait(700); if (round === 0) window.__shot('three'); log.push('made ' + g.made.length);
  // UNDERSTAND
  for (let k = 0; k < 3; k++) {
    await until(() => g.phase === 'decode' && g.q && g.q.text !== lastQ && !g.q.done && g.q.options.every((o) => o.in >= 0.95), 20000, 'for a question'); lastQ = g.q.text;
    const q = g.q, t = q.options.findIndex((o) => o.role === 'target'); if (!q.novel) throw new Error('asked a sentence already heard: ' + q.text);
    if (new Set(q.options.map((o) => o.who + o.does)).size !== 3 || q.options.filter((o) => o.who === q.who).length !== 2 || q.options.filter((o) => o.does === q.does).length !== 2) throw new Error('foils do not differ in exactly one word');
    if (round === 0 && k === 0) { tap(...q.options[t].at); await wait(60); if (g.q.pick !== null || g.q.done) throw new Error('a touch before the action word counted'); window.__shot('question'); }
    await until(() => g.q.open, 8000, 'for the action word'); fps.push(g.fps); if (!(round === 2 && k === 2)) await wait(360); // an answer sooner than 300 ms after the action word begins is stored as early and not counted; the last one is given early on purpose
    if (k === 1) { const w = q.options.findIndex((o) => o.role === (round % 2 ? 'verb' : 'subject')); tap(...q.options[w].at); await wait(700); if (!g.q.options[w].out || g.q.pick === 'target') throw new Error('wrong scene not taken'); if (round === 0) { window.__shot('contrast'); await wait(500); } await wait(900); }
    tap(...q.options[t].at); await wait(250); if (!g.q.done) throw new Error('right scene not taken'); if (round === 0 && k === 0) { await wait(300); window.__shot('right'); } log.push(q.text + (k === 1 ? ' (2nd)' : ''));
    await until(() => !g.q || g.q.text !== q.text || g.phase !== 'decode', 8000, 'for the next question');
  }
  await until(() => g.phase !== 'decode', 8000, 'for the round to end'); if (g.phase === 'done' || document.querySelector('.finale')) break; if (round > 4) throw new Error('too many rounds');
}
await until(() => document.querySelector('.finale'), 20000, 'for the finale'); await wait(900); window.__shot('finale'); await wait(900);
document.querySelector('.fin-album').click(); await wait(500); const cell = document.querySelector('.album-grid button.got') ?? document.querySelector('.album-grid button.made'); cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await wait(1200); window.__shot('album'); await wait(700);
document.querySelector('.grown summary').click(); await wait(300); document.querySelector('.grown').scrollIntoView(); await wait(200); window.__shot('grownups'); await wait(800); document.querySelector('.album-x').click(); await wait(200);
const r = g.results();
if (r.trials.length !== g.asked || r.excluded.early !== 1 || !r.trials.at(-1).early || r.frame.all.asked !== g.asked - 1 || r.frame.memory?.n !== g.asked - 1) throw new Error('results do not add up: ' + JSON.stringify([r.frame, r.excluded]));
return `${log.join(' | ')} || stars ${g.stars}/${g.asked} | frame ${JSON.stringify(r.frame.novel)} | words ${Object.entries(r.words).map(([k, v]) => `${k.split('_')[0]} ${v.understood}/${v.asked}`).join(', ')} | album ${r.album.made}+${r.album.understood}/${r.album.of} | best ${r.best} | fps ${Math.min(...fps)}-${Math.max(...fps)}`;

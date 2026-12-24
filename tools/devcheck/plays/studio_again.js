// Sticker Studio, coming back (run with --query=cycles=1): two short sessions on one device. The second must bring other friends and
// other actions (whoever has the emptiest album row), still ask only sentences never heard, and keep the album and the best score.
// @run studio --query=cycles=1
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 25000, what = '') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error(`timeout ${what}; phase=${g.phase}`); await wait(30); } };
const ev = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true })), tap = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y); };
const out = [];
for (let s = 0; s < 2; s++) {
  await until(() => g.phase === 'make' && g.tray.length === 3 && g.tray.every((t) => t.in >= 1) && g.friends.every((f) => f.in >= 1), 25000, 'for the yard'); await wait(200);
  out.push({ who: g.friends.map((f) => f.id), does: g.tray.map((t) => t.key), asked: [] }); if (s === 1) window.__shot('second');
  for (let i = 0; i < 3; i++) { tap(...g.tray[i].at); await wait(80); tap(...g.friends[i].at); await until(() => g.speaking, 3000, 'to speak'); await until(() => !g.speaking, 8000, 'to finish'); }
  let lastQ = null;
  for (let k = 0; k < 3; k++) { await until(() => g.phase === 'decode' && g.q && g.q.text !== lastQ && g.q.open, 20000, 'for a question'); lastQ = g.q.text; if (!g.q.novel) throw new Error('not new: ' + lastQ); out[s].asked.push(lastQ); await wait(360); tap(...g.q.options.find((o) => o.role === 'target').at); }
  await until(() => document.querySelector('.finale'), 20000, 'for the finale'); await wait(500); if (s === 0) document.querySelector('.again-btn').click();
}
const [a, b] = out, same = (x, y) => x.filter((v) => y.includes(v)).length, r = g.results();
if (same(a.who, b.who) || same(a.does, b.does)) throw new Error('the second session repeated: ' + JSON.stringify(out));
if (r.sessions !== 2 || r.best !== 3 || r.album.made !== 6 || r.frame.novel.asked !== 6) throw new Error('not kept: ' + JSON.stringify([r.sessions, r.best, r.album, r.frame.novel]));
return `first ${a.who.map((x) => x.split('_')[0])} x ${a.does} | then ${b.who.map((x) => x.split('_')[0])} x ${b.does} | asked ${[...a.asked, ...b.asked].join(', ')} | album ${r.album.made}+${r.album.understood} best ${r.best}`;

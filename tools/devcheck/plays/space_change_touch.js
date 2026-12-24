// Change One Thing: two minutes of a hand that knows nothing. Taps, drags, flings, half-finished drags, two fingers and buttons at random points. Nothing may break: the
// control always comes to rest in a position, what is written is that position's recording, and nothing is ever recorded as an answer.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), view = document.getElementById('view'), SECS = 120, R = Math.random; while (!g.started) await pause(100);
const pe = (type, x, y, id = 5) => view.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: id, pointerType: 'touch', isPrimary: id === 5, button: 0 }));
const t0 = Date.now(); let acts = 0, checks = 0; const did = {}, been = new Set(), pt = () => { const v = view.getBoundingClientRect(); if (g.cur && R() < .6) { const a = g.world.areas(), r = a[R() * a.length | 0]; return [v.x + r.x + r.w * R(), v.y + r.y + r.h * R()]; } return [v.x + v.width * R(), v.y + v.height * R()]; };
while (Date.now() - t0 < SECS * 1000) {
  const k = R(), kind = !g.cur ? 'card' : k < .4 ? 'tap' : k < .72 ? 'drag' : k < .8 ? 'cancel' : k < .86 ? 'two' : k < .94 ? 'button' : 'next'; did[kind] = (did[kind] ?? 0) + 1; acts++;
  if (kind === 'card') { const c = document.querySelectorAll('#cards button'); c[R() * c.length | 0].click(); }
  else if (kind === 'tap') { const [x, y] = pt(); pe('pointerdown', x, y); await pause(30); pe('pointerup', x, y); }
  else if (kind === 'button') { const b = ['#all', '#english', '.replay-btn', '#balloon'][R() * 4 | 0]; document.querySelector(b).click(); }
  else if (kind === 'next') document.querySelector('#next').click();
  else { const a = pt(), b = pt(), n = 2 + R() * 10 | 0; pe('pointerdown', ...a); if (kind === 'two') pe('pointerdown', ...pt(), 6); for (let i = 1; i <= n; i++) { await pause(14); pe('pointermove', a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); } if (kind === 'two') pe('pointerup', ...pt(), 6); pe(kind === 'cancel' ? 'pointercancel' : 'pointerup', ...b); }
  if (g.cur) been.add(g.cur.id); await pause(R() * 500);
  if (g.cur && R() < .12) { await pause(1700); const s = g.world.state(), want = g.cur.way === 'track' ? [g.at] : g.cur.list.map((_, i) => +(i === g.at)); if (String(s.ts) !== String(want)) throw new Error(`${g.cur.id}: control at ${s.ts}, position ${g.at}`); const on = document.querySelector('#slot .on'); if (+on.dataset.at !== g.at || document.querySelector('#mean').textContent !== g.cur.list[g.at].en) throw new Error('written wrong'); checks++; }
}
const bad = g.LOG.filter((l) => { const s = g.scenes.find((x) => x.id === l.scene); return s.list[l.at].id !== l.id; }); if (bad.length) throw new Error('wrong recording');
const m = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'); if (Object.values(m).some((v) => v.n)) throw new Error('recorded as an answer');
return `${Math.round((Date.now() - t0) / 1000)} s, ${acts} actions ${JSON.stringify(did)}, ${been.size} of ${g.scenes.length} scenes, ${g.LOG.length} sentences begun, at rest and right ${checks} times`;

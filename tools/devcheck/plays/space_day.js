// A Day at Home, visited at four times of day by a finger: the ribbon is dragged, the stage turned, somebody touched, a word in the balloon touched, English put
// on, and the shelf opened. Every sentence must be the one that belongs to who was touched, and nothing may be recorded as anything but "shown".
const g = window.__game, H = g.house, pause = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id), view = $('view'), balloon = $('balloon'), ribbon = $('ribbon'), out = [];
const until = async (f, ms, why) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + why); await pause(40); } };
const pe = (type, n, x, y) => n.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0 }));
async function drag(dx) { const y = innerHeight * .4, x = innerWidth / 2 - dx / 2; pe('pointerdown', view, x, y); for (let i = 1; i <= 8; i++) { await pause(16); pe('pointermove', view, x + dx * i / 8, y); } await pause(120); pe('pointerup', view, x + dx, y); await pause(600); }
async function time(h) { const r = ribbon.getBoundingClientRect(), x = r.left + (h - 6) / 16 * r.width, y = r.top + 50; pe('pointerdown', ribbon, x - 20, y); pe('pointermove', ribbon, x, y); pe('pointerup', ribbon, x, y); await pause(300); if (Math.abs(g.S.hour - h) > .3) throw new Error(`ribbon went to ${g.S.hour}, not ${h}`); }
function at(e) { const r = H.rectOf(e); if (!r) return null; for (const [u, v] of [[.5, .3], [.5, .5], [.5, .7], [.35, .4], [.65, .4], [.5, .15], [.5, .85]]) { const x = r.x + r.w * u, y = r.y + r.h * v; if (H.pick(x, y) === e) return [x, y]; } return null; }
/** In view all through most of a second: the shoes hop, and at the edge of a wall they show only at the top of a hop, gone before a finger is up. */
async function steady(key) { let e; for (let i = 0; i < 9; i++) { e = H.seen().find((q) => q.key === key); if (!e) return null; await pause(100); } return e; }
// Looking for somebody takes real seconds and the day goes on meanwhile (18 s an hour), so the hour is put back before each look: who is meant to be there stays there.
// The stage is turned the shorter way to their room, in steps small enough to see past whoever stands in front (big steps look into each room from the same two sides on every lap).
async function find(key, h) {
  const d = H.view.center(H.all.find((q) => q.key === key).room) - H.view.yaw, way = Math.sin(d) < 0 ? 1 : -1;
  for (let i = 0; i < 26; i++) { await until(() => H.view.still, 15000, 'still'); await time(h); const e = await steady(key), p = e && at(e); if (p) return [e, p]; await drag(way * innerWidth * .13); } throw new Error(`never came into view: ${key} at ${h}`);
}
await until(() => g.started, 40000, 'start'); await pause(1500); if (g.LOG.length) throw new Error('something was said before anybody was touched');
const marks0 = ribbon.querySelectorAll('.marks i').length; let words = 0, turned = 0;
for (const [h, keys] of [[8.2, ['sweep', 'bath']], [13.1, ['food', 'nap', 'broom']], [17.2, ['kick', 'visit']], [20.7, ['shoes', 'bark', 'night']]]) {
  for (const key of keys) {
    const [e, p] = await find(key, h), line = g.lines[e.id], n = g.LOG.length; pe('pointerdown', view, ...p); await pause(50); pe('pointerup', view, ...p);
    await until(() => g.open === e, 1500, 'balloon of ' + key); await until(() => g.LOG.length > n, 12000, 'sentence of ' + key); if (g.LOG[n] !== line.display) throw new Error(`${key} said ${g.LOG[n]}`); if (!balloon.querySelector('.bars')) throw new Error('no sound mark while it plays');
    if (balloon.querySelector('.say').textContent !== line.display) throw new Error('balloon wrote ' + balloon.querySelector('.say').textContent); if (balloon.querySelector('.en').textContent) throw new Error('English is on');
    await pause(900); window.__shot(`touch-${key}`); await until(() => !balloon.querySelector('.bars'), 15000, 'end of ' + key);
    const r = balloon.getBoundingClientRect(); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) throw new Error(`balloon of ${key} off the screen: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
    const w = balloon.querySelector('.word'); if (w) { const m = g.LOG.length; for (let i = 0; i < 3 && g.LOG.length === m; i++) { w.click(); const t = Date.now(); while (g.LOG.length === m && Date.now() - t < 6000) await pause(40); } if (g.LOG.length === m) throw new Error('word in ' + key + ': ' + w.textContent + ' ' + g.open?.key + ' ' + balloon.querySelector('#again').textContent); if (!balloon.querySelector('.one').textContent) throw new Error('no English for the word'); words++; if (key === 'bath' || key === 'night') { await pause(200); window.__shot('word-' + key); } }
    out.push(line.gloss); pe('pointerdown', view, innerWidth - 4, 4); pe('pointerup', view, innerWidth - 4, 4); await until(() => !g.open, 1500, 'close');
  }
}
$('english').click(); { const [e, p] = await find('elder', 13.1), n = g.LOG.length; pe('pointerdown', view, ...p); pe('pointerup', view, ...p); await until(() => g.LOG.length > n, 12000, 'elder'); if (balloon.querySelector('.en').textContent !== g.lines[e.id].gloss) throw new Error('no English'); await pause(1700); window.__shot('english'); }
await pause(2600); $('heard').click(); await pause(500); const cards = [...document.querySelectorAll('#shelf .card')]; if (cards.length !== 11) throw new Error(cards.length + ' cards'); if (cards.some((c) => !c.querySelector('img'))) throw new Error('a card without its picture'); window.__shot('shelf'); await pause(1500); { const n = g.LOG.length; cards[0].click(); await until(() => g.LOG.length > n, 8000, 'card'); if (g.LOG[n] !== g.lines[g.kept.heard[0]].display) throw new Error('the wrong card spoke'); } $('close').click();
const marks1 = ribbon.querySelectorAll('.marks i').length; if (marks1 >= marks0) throw new Error(`marks ${marks0} then ${marks1}`);
const mem = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'), asked = Object.entries(mem).filter(([, v]) => v.n); if (asked.length) throw new Error('recorded as asked: ' + asked.map((a) => a[0])); if (!Object.keys(mem).length) throw new Error('nothing recorded');
const small = [...document.querySelectorAll('#bar button, #ribbon')].filter((b) => Math.min(b.offsetWidth, b.offsetHeight) < 90).map((b) => b.id); if (small.length) throw new Error('under 15 mm: ' + small);
const b = g.STAT.bench(), i = g.STAT.info(); return `${out.length + 1} touched, ${words} words alone, ${cards.length} on the shelf, marks ${marks0} to ${marks1}, ${Object.keys(mem).length} words recorded as shown | frame to the last pixel: best ${b[1].toFixed(1)} median ${b[20].toFixed(1)} ms, ${i.calls} draws, ${i.triangles} triangles, paint ${g.STAT.paintMs} ms | ${out.join(' / ')}`;

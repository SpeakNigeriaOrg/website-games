// The Playroom, poked at random for two minutes: touches, carries, turns, buttons. Nothing may break, get stuck or be lost, and nothing may count as an answer.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = Math.random, view = document.getElementById('view'); while (!g.started) await pause(100);
const pe = (type, x, y) => view.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0 })), LOOSE = ['cup', 'plate', 'book', 'key', 'pillow', 'shoes'], t0 = Date.now(); let touches = 0, carries = 0, said = 0, last = g.LOG.length;
const at = (id) => { const r = g.room.rectOf(id); return [Math.max(5, Math.min(innerWidth - 5, r.x + r.w / 2)), Math.max(5, Math.min(innerHeight - 5, r.y + r.h / 2))]; };
while (Date.now() - t0 < 120000) {
  const k = rnd(), l = g.seen, id = l[rnd() * l.length | 0]; if (!id) { await pause(100); continue; }
  if (k < .1) { g.room.view.turnTo((rnd() - .5) * 2); } else if (k < .14) document.getElementById('english').click(); else if (k < .17) { document.getElementById('shelfBtn').click(); await pause(200); document.querySelector('#shelf .card')?.click(); await pause(200); document.getElementById('shut').click(); } else if (k < .2) document.getElementById('balloon').click();
  else if (k < .4) { const m = LOOSE[rnd() * 6 | 0], a = at(m), b = [rnd() * innerWidth, innerHeight * (.2 + rnd() * .55)]; pe('pointerdown', ...a); for (let i = 1; i < 6; i++) { await pause(16); pe('pointermove', a[0] + (b[0] - a[0]) * i / 5, a[1] + (b[1] - a[1]) * i / 5); } pe(rnd() < .1 ? 'pointercancel' : 'pointerup', ...b); carries++; }
  else { const a = at(id); pe('pointerdown', ...a); await pause(30); pe('pointerup', ...a); touches++; } await pause(rnd() < .25 ? 1800 : 60 + rnd() * 600);
}
document.querySelector('#pair .x')?.click(); await pause(6000); // the longest thing that can still be going on: the child walks to the bowl, the dog eats for 3.2 s and walks home
// at rest again: everything is where the state says, and every thing still answers
for (const id in g.S.at) { const p = g.room.placeOf(id), far = Math.hypot(...p.map((v, i) => v - g.S.at[id][i])); if (far > .05) throw new Error('not where it should be: ' + id + ' by ' + far.toFixed(2)); if (!p.every(Number.isFinite)) throw new Error('lost: ' + id); }
said = g.LOG.length - last; if (said < 10) throw new Error('fell silent: ' + said); let n = g.LOG.length; document.querySelector('[data-choice=dad]').__tap(); for (let i = 0; i < 100 && g.LOG.length === n; i++) await pause(100); if (g.LOG.length === n) throw new Error('stuck: Father does not answer');
const m = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'); if (Object.values(m).some((e) => e.n)) throw new Error('something counted as an answer');
return `${touches} touches, ${carries} carries, ${said} recordings, ${g.heard.length} different things happened, ${g.shownPairs.length} pairs, state ${JSON.stringify(g.S.zone)}`;

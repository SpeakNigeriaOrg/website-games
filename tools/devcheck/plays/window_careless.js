// A child who does not listen: touches something every 0.7 s, whatever is said, often the same place twice, sometimes beside the plates.
// The game must neither break, stall nor credit much, and must still end.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(); let touches = 0;
while (!g.finished) {
  if (Date.now() - t0 > 300000) throw new Error('no end after 300 s: ' + g.phase + ' ' + g.mode + ' ' + JSON.stringify(g.LOG.slice(-6)));
  const b = [...document.querySelectorAll('[data-choice]')].filter((e) => !e.hidden); touches++;
  if (b.length && Math.random() < 0.85) { const e = b[Math.floor(Math.random() * b.length)], r = e.getBoundingClientRect(); for (let i = Math.random() < 0.2 ? 2 : 1; i--;) e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); }
  else document.getElementById('a').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: Math.random() * innerWidth, clientY: Math.random() * innerHeight }));
  await pause(700);
}
return `ended after ${Math.round((Date.now() - t0) / 1000)} s, ${touches} touches, ${g.stars} of ${g.slots} places, ${g.turns} turns, dials ear ${g.dial.ear} hand ${g.dial.hand} (${g.dial.log.map((l) => l.join(' ')).join('; ')})`;

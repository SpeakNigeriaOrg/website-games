// A careless player: opens the lesson, then touches anything at random for SECS seconds without listening. Must not reach the end.
// Run it from the start, and with --query=at=which and --query=at=sort, which open on the questions.
// @run tonelesson
// @run tonelesson --query=at=which
// @run tonelesson --query=at=sort
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), secs = 100, t0 = performance.now(), seen = {}; let touches = 0;
while (performance.now() - t0 < secs * 1000 && !document.querySelector('.finale')) {
  const c = [...document.querySelectorAll('#lesson [data-choice], #next:not([hidden])')], n = c[Math.floor(Math.random() * c.length)]; seen[g.stage] = (seen[g.stage] ?? 0) + 1;
  if (n) { const r = n.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 3, pointerType: 'touch', isPrimary: true }; n.dispatchEvent(new PointerEvent('pointerdown', o)); n.dispatchEvent(new PointerEvent('pointerup', o)); touches++; } await wait(220);
}
const a = g.LOG.filter((x) => x[1] === 'answer'), s = g.LOG.filter((x) => x[1] === 'sorted'); if (document.querySelector('.finale')) throw new Error(`random touches finished the lesson after ${Math.round((performance.now() - t0) / 1000)} s`);
return `not passed in ${secs} s: ${touches} touches ${JSON.stringify(seen)}, choices ${a.filter((x) => x[2]).length} right of ${a.length}, sorts ${s.filter((x) => x[2]).length} right of ${s.length}, sent back ${g.askedIn - 1} times`;

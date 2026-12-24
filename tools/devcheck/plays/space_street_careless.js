// A child who does not listen: every turn, a real touch on some thing in view, picked at random, sometimes with the head turned. Rounds are played one after
// another; the game must not break or stall, must end each round, and must credit little.
const g = window.__game, S = g.street, pause = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(), view = document.getElementById('view'); let touches = 0, firsts = 0, lucky = 0; while (!g.started) { if (Date.now() - t0 > 120000) throw new Error('not started'); await pause(100); }
const pe = (type, x, y) => view.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0 })), out = [];
for (let round = 0; round < 3; round++) {
  if (round) { while (!document.querySelector('.finale .again-btn')) await pause(100); await pause(900); document.querySelector('.finale .again-btn').click(); await pause(300); } else g.set('look'); let turn = -1; const began = Date.now();
  while (!g.finished) {
    if (Date.now() - began > 600000) throw new Error('no end: ' + g.turns + ' turns');
    if (g.want && g.heard && g.seen.length) { if (Math.random() < .15) { S.view.turnTo((Math.random() - .5) * 1.3); await pause(500); } g.look(); const want = g.want, l = g.seen, z = l.length && S.zoneOf(l[Math.random() * l.length | 0]); if (z && want) { const x = Math.max(6, Math.min(innerWidth - 6, z.x + z.w / 2)), y = z.y + z.h / 2, first = turn !== g.turns; turn = g.turns; pe('pointerdown', x, y); await pause(40); pe('pointerup', x, y); touches++; await pause(60); if (first) { firsts++; if (g.phase === 'found') lucky++; } } }
    await pause(600);
  }
  out.push(`${g.stars} of ${g.slots} in ${g.turns} turns`);
}
return `stars ${out.join('; ')}; first touches right ${lucky} of ${firsts}; ${touches} touches, ${Math.round((Date.now() - t0) / 1000)} s`;

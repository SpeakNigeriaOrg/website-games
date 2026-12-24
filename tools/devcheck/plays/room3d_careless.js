// A child who does not listen: every 0.6 s touches any thing in view, sometimes turning the stage. The game must not break or stall, must end, and must credit little.
// Chance on a first touch is at best 1 in the number of things in view, and nothing when what is asked for is out of sight.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(); let touches = 0; while (!g.started) await pause(100); g.set('do'); const view = document.getElementById('view');
const pe = (type, x, y) => view.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0 }));
while (!g.finished) {
  if (Date.now() - t0 > 600000) throw new Error('no end: ' + g.turns + ' turns');
  if (Math.random() < .15) g.room.view.turnTo((Math.random() - .5) * 2); const l = g.seen, r = l.length ? g.room.rectOf(l[Math.random() * l.length | 0]) : { x: innerWidth / 2, y: innerHeight / 2, w: 1, h: 1 };
  pe('pointerdown', r.x + r.w / 2, r.y + r.h / 2); await pause(40); pe('pointerup', r.x + r.w / 2, r.y + r.h / 2); touches++; await pause(560);
}
if (g.stars > 2) throw new Error('a careless child got ' + g.stars + ' of ' + g.slots);
return `${g.stars} of ${g.slots} stars after ${g.turns} turns, ${touches} touches, ${Math.round((Date.now() - t0) / 1000)} s`;

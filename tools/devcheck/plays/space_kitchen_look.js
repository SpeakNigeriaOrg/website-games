// The Kitchen, looking only: a picture of the stage from five sides, the fridge and the door open.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)); while (!g.started) await pause(50); g.set('look'); await pause(1500);
for (const y of [-1.05, -.5, 0, .5, 1.05]) { g.room.view.turnTo(y); await pause(1000); window.__shot('yaw' + y); await pause(450); }
g.room.swing('fridge', true); g.room.swing('ilekun', true); await pause(700); window.__shot('open'); await pause(400); g.room.view.turnTo(.2); await pause(900); window.__shot('open-front'); await pause(400);
return `sheet scale ${g.STAT.sheet.toFixed(2)}, usable tasks ${g.usable().length}`;

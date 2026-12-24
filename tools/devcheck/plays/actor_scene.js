// The Actor (scene): run with --query=scene. Watches the ten-second scene once: all three beats must happen, in order.
// @run actor --query=scene
for (let i = 0; i < 150 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100)); document.querySelector('.start-btn')?.click(); // a slow run may reach here before the page is up
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), seen = [], t0 = performance.now(); let last = '';
while (g.time < 9.6 && performance.now() - t0 < 30000) { const w = document.querySelector('.title b')?.textContent ?? ''; if (w && w !== last) { last = w; seen.push(w); (async () => { await wait(1300); window.__shot('beat' + seen.length); })(); } await wait(50); }
if (seen.length !== 3) throw new Error('beats seen: ' + seen.join(', ')); await wait(400);
return `${seen.join(' → ')}, fps ${(g.frames / (g.ms / 1000)).toFixed(1)}, sharpness ${g.ratio.toFixed(2)}`;

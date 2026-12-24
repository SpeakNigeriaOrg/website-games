// The Actor: flipbooks of chosen pairs in the silent test, for a person to judge the acting. Run with
//   --query="test&adult&show=eat,drink;sit,kneel"   (BURST=ms per pair is read from ?ms=, default 3000)
// @run actor --query=test&adult&show=eat,drink;fall,prostrate
for (let i = 0; i < 150 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100)); document.querySelector('.start-btn')?.click(); // a slow run may reach here before the page is up
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), ms = +new URLSearchParams(location.search).get('ms') || 3000; for (let i = 0; i < 200 && !g.cur; i++) await wait(50); let n = 0;
while (!g.done) { const c = g.cur; if (!c) { await wait(30); continue; } window.__burst(c.target + '-' + c.foil, ms, ms / 6); await wait(ms + 700); g.stages.find((s) => s.id === c.target).tile.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); while (g.cur === c && !g.done) await wait(20); n++; }
return n + ' pairs';

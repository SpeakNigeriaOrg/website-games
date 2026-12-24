// The Actor: a flipbook of every action on one person (run with --query=n=1, or n=1&cast... ), for a person to look at.
// ?only=eat,drink limits it. Not a test of anything but "it runs".
// @run actor --query=n=1
for (let i = 0; i < 150 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100)); document.querySelector('.start-btn')?.click(); // a slow run may reach here before the page is up
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 100 && !Object.keys(g.words).length; i++) await wait(50);
const only = new URLSearchParams(location.search).get('only')?.split(','), ids = g.LIST.map((a) => a.id).filter((id) => !only || only.includes(id));
for (const id of ids) { document.querySelector('.finale .again-btn')?.click(); g.act(id); const ms = Math.min(4800, Math.max(1800, g.ACTIONS[id].d * 1000)); window.__burst(id, ms, ms / 6); await wait(ms + 900); }
return ids.length + ' actions';

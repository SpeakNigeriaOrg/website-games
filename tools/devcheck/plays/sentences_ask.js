// What People Say, the listening turn. Run with --query="mode=ask&as=100" (an invented learner; without one there is nothing to ask).
// @query mode=ask&as=100
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms));
const wait = async (c, what, ms = 20000) => { const t = Date.now(); while (!c()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what); await pause(20); } };
const cards = () => [...document.querySelectorAll('.answers .card')], tap = (e) => e.__tap({ currentTarget: e, target: e, clientX: 0, clientY: 0 }), card = (id) => cards().find((c) => c.dataset.choice === id);
await wait(() => g.turn || g.nothing, 'a turn'); if (g.nothing) { window.__shot('ask-nothing'); return 'nothing to ask this learner, and the page says so'; }
let turns = 0, wrongs = 0, small = 999, early = 0; const t0 = performance.now(), asked = {};
for (let i = 0; i < 60 && !g.finished; i++) {
  const t = g.turn; if (!t) { await pause(50); continue; }
  if (i < 4 && !t.open) { tap(card(t.id)); if (!t.first) early++; } // before the word is said: never an answer
  await pause(120);
  for (const c of cards()) { const r = c.getBoundingClientRect(); small = Math.min(small, c.offsetWidth, c.offsetHeight); if (r.left < 0 || r.right > innerWidth || r.bottom > document.querySelector('.replay-btn').getBoundingClientRect().top + 2) throw new Error(`a picture is off the screen or under the button: ${Math.round(r.right)} ${Math.round(r.bottom)}`); }
  if (document.querySelector('.told .sentence')) throw new Error('the words were on show before the answer');
  if (i === 0) { window.__shot('ask'); await pause(300); }
  await wait(() => t.open, 'open'); asked[t.id] = (asked[t.id] ?? 0) + 1;
  if (i === 1 || i === 4) { tap(card(t.choices.find((c) => c !== t.id))); wrongs++; if (!t.wrong) throw new Error('a miss was not taken'); if (!t.open || t.over) throw new Error('tied after a miss'); await pause(300); window.__shot('ask-miss' + i); await pause(500); }
  else await pause(350); // a child's own time to find the picture
  tap(card(t.id)); if (!t.over) throw new Error('right answer not taken'); turns++; if (i === 0) { await pause(150); window.__shot('ask-right'); }
  await wait(() => g.finished || g.turn !== t, 'the next turn');
}
await wait(() => g.finished, 'finale'); const s = (performance.now() - t0) / 1000; await pause(500); window.__shot('ask-finale');
if (early) throw new Error('a touch before the word counted');
if ((g.recorded ?? []).some((r) => r.kind !== 'chosen' || !(r.choices >= 3))) throw new Error('recorded wrongly');
return `${turns} turns, ${wrongs} misses, ${s.toFixed(0)} s, ${(window.__feelLocks.decisions.length / s * 60).toFixed(1)} decisions a minute, smallest picture ${small} px, asked ${JSON.stringify(asked)}`;

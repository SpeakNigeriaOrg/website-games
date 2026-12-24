// The Small Word, played through with real pointer touches: swap both ways, the explanation and the parent's note, building with every action,
// then the practice to the end, with one early touch and one miss. Checks what is said (whole or joined, and a whole one after each joined one),
// that photographs differ in nothing but the state, that answers are big enough, and what is reported. Runs for ?lesson=dont too.
// @run patterns
// @run patterns --query=lesson=dont
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = (m) => { throw new Error(m); };
const until = async (f, what, ms = 15000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) bad('timeout: ' + what); await wait(20); } };
const pe = (type, target, x, y) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true, buttons: type === 'pointerup' ? 0 : 1 }));
async function tap(node, name) { if (!node) bad('nothing to tap: ' + name); const r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); if (!node.contains(hit)) bad(`${name} is covered by ${hit?.id || hit?.className || hit?.tagName}`); pe('pointerdown', hit, x, y); await wait(40); pe('pointerup', hit, x, y); hit.click?.(); }
const $ = (s) => document.querySelector(s), board = (i) => document.querySelectorAll('.board')[i], says = () => g.LOG.filter((x) => x[1] === 'say'), last = () => says().at(-1), mem = () => JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}');
const THINK = +(new URLSearchParams(location.search).get('think') || 120); // ms between hearing the small word and touching: ?think=900 plays at a person's pace
const L = g.L, nodes = L.sides.map((s) => s.node);
await until(() => g.stage === 'swap' && last(), 'the first sentence'); await wait(1500); window.__shot(L.id + '-swap');
// swap: whole recordings only
for (const i of [1, 0, 1]) { await tap(board(i), 'board'); await until(() => g.side === i && g.actor.state === L.sides[i].state, 'the picture to obey'); await wait(1300); if (last()[3] !== 'whole') bad('something joined in the swap stage'); }
if (!$('#words .small') || $('#words .small').textContent !== L.sides[1].small) bad('the small word is not marked');
await wait(300); for (const n of nodes) if (n && (!mem()[n] || mem()[n].n)) bad(n + ' should be met, and not answered: ' + JSON.stringify(mem()[n]));
await tap($('#why'), '?'); await wait(150); if ($('#mark').hidden || $('#mark b').textContent !== L.sides[1].small) bad('the small word is not on the picture'); window.__shot(L.id + '-why');
await tap($('.plain'), 'for a parent'); await wait(150); if ($('#note').hidden) bad('no note'); const close = $('#noteclose').getBoundingClientRect(); if (close.bottom > innerHeight) bad('the close button is off the screen'); await tap($('#noteclose'), 'close'); await tap($('#why'), '?');
// make: both sides of every action; a joined sentence is always followed by a whole one with the same small word
await tap($('#next'), 'go on'); await until(() => g.stage === 'make', 'make'); let joined = 0;
for (const a of L.build) for (const i of [0, 1]) { await tap($(`.act[data-act="${a}"]`), a); await wait(60); await tap(board(i), 'board'); const n = says().length; await wait(100); const said = last(); if (g.actor.action !== a || g.actor.state !== L.sides[i].state) bad('the picture did not obey ' + a + i); if (said[3] === 'joined') { joined++; await until(() => says().length > n && last()[3] === 'whole', 'a whole recording after ' + said[2]); if (!$('.model .small')) bad('the model does not mark the small word'); if (joined === 2) window.__shot(L.id + '-make'); } await wait(500); }
for (const n of nodes) if (n && mem()[n].n) bad(n + ': building freely must not count as an answer');
// which
await tap($('#next'), 'go on'); await until(() => g.stage === 'which' && g.turn?.key, 'the first photographs'); const start = performance.now(); let early = 0, miss = 0, right = 0, smallest = 999, novel = new Set(), three = 0, toLive = 0;
while (!$('.finale')) {
  await until(() => $('.finale') || (g.turn?.key && !g.turn.done), 'a question'); if ($('.finale')) break; const t = g.turn, p = g.photos(), no = g.turnNo;
  if (new Set(p.map((x) => x.action + x.kid + x.food)).size !== 1) bad('the photographs differ in more than the state'); if (new Set(p.map((x) => x.state)).size !== p.length) bad('two photographs of one state'); smallest = Math.min(smallest, ...p.map((x) => x.w)); if (p.length === 3 && !three++) window.__shot(L.id + '-three');
  if (!early && !t.open) { const pile = g.pile; await tap(g.photo(t.s), 'photograph'); early++; if (!g.turn.open && g.turn.done) bad('a touch before the word counted'); if (g.pile !== pile) bad('the pile moved'); }
  await until(() => g.turn.open, 'the small word'); await wait(THINK);
  if (!miss && right === 2) { miss++; const pile = g.pile, at = performance.now(); await tap(g.photo(1 - t.s), 'the other photograph'); await wait(500); window.__shot(L.id + '-miss'); if (g.pile !== Math.max(0, pile - g.OFF)) bad('a miss takes plates off'); if (!g.photo(t.s).classList.contains('this')) bad('the right photograph does not step forward'); await until(() => g.turnNo > no, 'the next question'); toLive = performance.now() - at; if (toLive > 2000) bad('a miss cost ' + Math.round(toLive) + ' ms'); continue; }
  await tap(g.photo(t.s), 'photograph'); right++; await until(() => g.turnNo > no || $('.finale'), 'the next question');
}
const min = (performance.now() - start) / 60000; await wait(700); window.__shot(L.id + '-end'); if (g.piles !== g.total) bad(`piles ${g.piles} of ${g.total}`); if (smallest < 106) bad('a photograph is only ' + smallest + ' px wide');
const real = says().slice(-30); for (let i = 3; i < real.length; i++) if (real.slice(i - 3, i + 1).every((x) => x[3] === 'joined')) bad('four joined sentences in a row'); // never more than three without a person speaking
const tr = g.kept.trials, m = mem(); for (const n of nodes) if (n && !(m[n]?.n > 0 && m[n].clean > 0)) bad(n + ' was not reported'); if (nodes.some((n) => !n) && tr.some((x) => x.node === null && m.null)) bad('something was reported to no node');
return `${L.id} | joined in make ${joined} | right ${right}, miss ${miss} (${Math.round(toLive)} ms to the next), early ${early} | ${(( right + miss) / min).toFixed(1)} decisions a minute, ${(min * 60).toFixed(0)} s | smallest photograph ${smallest.toFixed(0)} px, three at once ${three} times | never heard before ${tr.filter((x) => x.novel).length} of ${tr.length} | ${nodes.filter(Boolean).map((n) => `${n} ${m[n].clean}/${m[n].n}`).join(', ')}`;

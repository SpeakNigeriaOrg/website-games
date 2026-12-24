// The Small Word, lessons where the making stage asks for something (`given` in lessons.js), played through with real pointer touches: swap,
// the explanation and note, a wrong and then right small words for a given meaning, and the practice with one early touch and one miss.
//   node tools/devcheck/check.mjs patterns tools/devcheck/plays/patterns_given.js --query=lesson=me-you --tag=me-you     (or lesson=who-told)
// @query lesson=me-you
// @run patterns --query=lesson=me-you
// @run patterns --query=lesson=who-told
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = (m) => { throw new Error(m); };
const until = async (f, what, ms = 15000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) bad('timeout: ' + what); await wait(20); } };
const pe = (type, target, x, y) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true, buttons: type === 'pointerup' ? 0 : 1 }));
async function tap(node, name) { if (!node) bad('nothing to tap: ' + name); const r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); if (!node.contains(hit)) bad(`${name} is covered by ${hit?.id || hit?.className || hit?.tagName}`); pe('pointerdown', hit, x, y); await wait(40); pe('pointerup', hit, x, y); hit.click?.(); }
const $ = (s) => document.querySelector(s), board = (i) => document.querySelectorAll('.board')[i], says = () => g.LOG.filter((x) => x[1] === 'say'), last = () => says().at(-1), mem = () => JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}');
const L = g.L, nodes = L.sides.map((s) => s.node), all = [...new Set([L.toy, ...L.actions])], both = (a) => L.sides.every((s) => s.real[a]);
if (!L.given) bad('open with --query=lesson=me-you or lesson=who-told');
await until(() => g.stage === 'swap' && last(), 'the first sentence'); await wait(1600); window.__shot(L.id + '-swap');
// swap: whole recordings only, and the picture obeys
for (const i of [1, 0, 1, 0, 1]) { await tap(board(i), 'board'); await until(() => g.side === i && g.actor.state === L.sides[i].state, 'the picture to obey'); await wait(1500); if (last()[3] !== 'whole') bad('something joined in the swap stage'); }
if ($('#words .small')?.textContent.toLowerCase() !== L.sides[1].small) bad('the small word is not marked: ' + $('#words').textContent);
window.__shot(L.id + '-swap2'); await tap($('#why'), '?'); await wait(200); if ($('#mark').hidden || $('#mark b').textContent !== L.sides[1].small) bad('the small word is not on the picture'); window.__shot(L.id + '-why');
await tap($('.plain'), 'for a parent'); await wait(200); if ($('#note').hidden) bad('no note'); window.__shot(L.id + '-note'); if ($('#noteclose').getBoundingClientRect().bottom > innerHeight) bad('the close button is off the screen'); await tap($('#noteclose'), 'close'); await tap($('#why'), '?');
// make: a meaning is given. One wrong, put right; then as many as the lesson asks for
await tap($('#next'), 'go on'); await until(() => g.stage === 'make' && g.task?.open, 'the first task'); await wait(500); window.__shot(L.id + '-given'); let joined = 0, puts = 0, acts = new Set();
{ const t = g.task; if (!$('#words .gap') || $('#words .small')) bad('no empty place in the sentence'); if (g.actor.state !== L.sides[t.s].state) bad('the picture is not what is asked for');
  const n = g.made; await tap(board(1 - t.s), 'the wrong board'); await wait(450); if (g.actor.state !== L.sides[1 - t.s].state) bad('the picture does not show what was said'); if (g.made !== n) bad('a wrong one counted'); window.__shot(L.id + '-wrong');
  await until(() => g.task?.open, 'the task again', 9000); if (g.task.s !== t.s || g.task.a !== t.a || g.actor.state !== L.sides[t.s].state) bad('a different task came back'); }
while (puts < L.given + 2) { await until(() => g.task?.open, 'a task', 20000); const t = g.task, from = says().length, n = g.made; acts.add(t.a); await tap(board(t.s), 'the right board'); await wait(120); if (g.made !== n + 1) bad('a right one did not count'); if ($('#words .gap') && L.sides[t.s].small) bad('the place is still empty');
  puts++; if (says()[from][3] === 'joined') { joined++; if (both(t.a)) bad('joined where a whole recording is held'); if (L.sides[t.s].models.length) await until(() => says()[from + 1]?.[3] === 'whole', 'a whole recording after a joined one'); } if (puts === 3) { await wait(900); window.__shot(L.id + '-put'); } await until(() => g.task?.open, 'the next task', 20000); }
if (!$('#next').classList.contains('ready')) bad('the arrow is not lit'); if (L.build.length && acts.size < 2) bad('only one action was ever asked for');
// which
await tap($('#next'), 'go on'); await until(() => g.stage === 'which' && g.turn?.key, 'the first photographs'); const start = performance.now(); let early = 0, miss = 0, right = 0, smallest = 999, flips = new Set(), shots = 0;
while (!$('.finale')) {
  await until(() => $('.finale') || (g.turn?.key && !g.turn.done), 'a question'); if ($('.finale')) break; const t = g.turn, p = g.photos(), no = g.turnNo; flips.add(p[0].flip);
  if (new Set(p.map((x) => [x.action, x.kid, x.food, x.alt, x.flip].join())).size !== 1) bad('the photographs differ in more than the state'); if (p.length !== 2 || p[0].state === p[1].state) bad('not two different photographs'); smallest = Math.min(smallest, ...p.map((x) => x.w)); if (shots < 4) { await wait(150); window.__shot(L.id + '-which' + ++shots); }
  if (!early && !t.open) { const pile = g.pile; await tap(g.photo(t.s), 'photograph'); early++; if (g.turn.done || g.pile !== pile) bad('a touch before the word counted'); }
  await until(() => g.turn.open, 'the small word');
  if (!miss && right === 2) { miss++; await tap(g.photo(1 - t.s), 'the other photograph'); await wait(500); window.__shot(L.id + '-miss'); if (!g.photo(t.s).classList.contains('this')) bad('the right photograph does not step forward'); await until(() => g.turnNo > no, 'the next question'); continue; }
  await tap(g.photo(t.s), 'photograph'); right++; await until(() => g.turnNo > no || $('.finale'), 'the next question');
}
const secs = (performance.now() - start) / 1000; await wait(600); window.__shot(L.id + '-end'); if (g.piles !== g.total) bad(`piles ${g.piles} of ${g.total}`); if (smallest < 106) bad('a photograph is only ' + smallest + ' px wide');
if (all.every(both) && LOG_JOINED()) bad('something was joined in a lesson of whole recordings'); function LOG_JOINED() { return says().some((x) => x[3] === 'joined'); }
if (Object.keys(mem()).some((k) => /null|undefined/.test(k))) bad('something was reported to no node');
return `${L.id} | given: right ${puts}, wrong 1, joined ${joined} | which: right ${right}, miss ${miss}, early ${early}, ${secs.toFixed(0)} s, smallest photograph ${smallest.toFixed(0)} px | joined anywhere ${LOG_JOINED()}`;

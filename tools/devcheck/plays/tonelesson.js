// The tone lesson, played to the end with real pointer touches: both words, all three marks, the choosing (one early touch, one miss),
// and the sorting (one miss; tapping and dragging). Checks what is reported and that nothing touchable is small or off the screen.
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = (m) => { throw new Error(m); }, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const until = async (f, what, ms = 15000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) bad('timeout: ' + what + ' | ' + JSON.stringify(g.LOG.slice(-6))); await wait(20); } };
const pe = (type, n, x, y) => n.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true }));
const mid = (n) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
let smallest = 999; async function tap(n, name) { if (!n) bad('nothing to tap: ' + name); const [x, y, r] = mid(n), hit = document.elementFromPoint(x, y); if (r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad(name + ' is off the screen'); if (!n.contains(hit)) bad(`${name} is covered by ${hit?.id || hit?.className || hit?.tagName}`); smallest = Math.min(smallest, r.width, r.height); pe('pointerdown', hit, x, y); await wait(40); pe('pointerup', hit, x, y); }
const mem = () => JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'), says = () => g.LOG.filter((x) => x[1] === 'say');
await until(() => g.stage === 'hear', 'hear'); if (!$('#next').hidden) bad('the arrow is there before anything was heard');
for (const p of $$('.photo')) { await tap(p, 'picture'); await wait(1300); } await wait(400); window.__shot('hear'); await wait(500); await until(() => $('#next.ready'), 'the arrow');
await tap($('#next'), 'arrow'); await until(() => g.stage === 'marks', 'marks'); for (const [i, p] of $$('.piece').entries()) { await tap(p, 'mark'); await wait(900); if (i === 1) window.__shot('marks-mid'); } window.__shot('marks'); await wait(500);
for (const k of Object.keys(mem())) if (mem()[k].n) bad(k + ' was counted before any question');
await until(() => $('#next.ready'), 'the arrow'); await tap($('#next'), 'arrow'); await until(() => g.stage === 'which' && g.turn, 'which'); const t0 = performance.now(); let miss = 0, early = 0, right = 0, missMs = 0;
while (g.stage === 'which') {
  await until(() => g.stage !== 'which' || (g.turn && !g.turn.done), 'a question'); if (g.stage !== 'which') break; const id = g.turn.id, n = g.asked;
  if (!early && !g.turn.open) { early++; await tap($('.photo'), 'picture'); if (g.turn.done) bad('a touch before the word counted'); } await until(() => g.turn.open, 'the word'); if (n === 1) window.__shot('which');
  if (right === 2 && !miss) { miss++; const s = g.score, at = performance.now(), k = says().length; await tap($$('.photo').find((p) => p.dataset.id !== id), 'the other picture'); await wait(1900); window.__shot('which-miss'); await wait(400); if (g.score !== Math.max(0, s - g.OFF)) bad('a miss must cost'); await until(() => g.asked > n, 'the next question'); missMs = performance.now() - at; const slow = says().slice(k).filter((x) => x[3] === 'slow'); if (new Set(slow.map((x) => x[2])).size !== 2) bad('both words must be replayed slowly'); continue; }
  await tap($$('.photo').find((p) => p.dataset.id === id), 'picture'); right++; if (right === 2) { await wait(500); window.__shot('which-right'); } await until(() => g.asked > n || g.stage !== 'which', 'the next question');
}
const perMin = (right + miss) / ((performance.now() - t0) / 60000); await until(() => g.stage === 'sort' && g.sort, 'sort'); let wrong = 0, sorted = 0;
while (g.clean < g.SORTS) {
  const S = g.sort, n = g.sorts, was = g.clean; if (S.open !== (g.clean < 1)) bad('marks shown or hidden at the wrong time'); if (!S.open && S.parts.some((p) => p.b.textContent)) bad('a hidden mark can be read');
  await tap($('.ln'), 'an empty line'); if (S.parts.some((p) => p.b.closest('.ln'))) bad('a line took a piece nobody held');
  const lie = !wrong && !S.open, to = { low: 'low', mid: lie ? 'high' : 'mid', high: lie ? 'mid' : 'high' }; if (lie) wrong++;
  for (const [i, p] of S.parts.entries()) { const l = $(`.ln[data-tone="${to[p.tone]}"]`); if (i === 1) { const [x, y] = mid(p.b), [X, Y] = mid(l); pe('pointerdown', p.b, x, y); await wait(300); pe('pointermove', p.b, X, Y); await wait(30); pe('pointerup', p.b, X, Y); } else { await tap(p.b, 'piece'); await wait(350); await tap(l, 'line'); } await wait(60); if (p.b.closest('.ln') !== l) bad('the piece is not on its line'); }
  window.__shot(`sort-${n}-placed`); await wait(500); await tap($('#next'), 'check'); await until(() => g.sort.done, 'an answer'); if (g.clean !== (lie ? Math.max(0, was - 1) : was + 1)) bad('the sort was judged wrongly'); await wait(lie ? 4600 : 3000); window.__shot(`sort-${n}-judged`); await wait(500); sorted++;
  await until(() => $('#next.ready'), 'the arrow'); await tap($('#next'), 'arrow'); await wait(200); if (sorted > 8) bad('never ends');
}
await until(() => $('.finale'), 'the end'); await wait(500); const m = mem(); for (const k of ['sound:mu-pair', 'sound:mid', 'sound:high-low']) if (!m[k]?.n) bad(k + ' was not reported: ' + JSON.stringify(m[k])); for (const k of ['mu_to_drink', 'mu_take']) if (m[k].n) bad(k + ': its meaning was never asked');
return `pairs ${g.pairs.map((p) => p.map((x) => x.text + ' ' + x.tone).join('/')).join(', ')} | which: right ${right}, miss ${miss} (${Math.round(missMs)} ms), early ${early}, ${perMin.toFixed(0)} a minute | sorts ${sorted}, wrong ${wrong} | smallest touched ${smallest.toFixed(0)} px`;

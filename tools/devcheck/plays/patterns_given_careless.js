// A careless player of the making stage that asks for something: always the left board, whatever is asked. Wrong ones must not count, and the
// arrow must wait for the full number of right ones. Open with --query=lesson=me-you&at=make (or who-told). The practice is patterns_careless.js.
// @query lesson=me-you&at=make
// @run patterns --query=lesson=me-you&at=make
// @run patterns --query=lesson=who-told&at=make
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = (m) => { throw new Error(m); };
const until = async (f, what, ms = 15000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) bad('timeout: ' + what); await wait(20); } };
const pe = (type, target, x, y) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true, buttons: type === 'pointerup' ? 0 : 1 }));
async function tap(node, name) { if (!node) bad('nothing to tap: ' + name); const r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); if (!node.contains(hit)) bad(`${name} is covered by ${hit?.id || hit?.className || hit?.tagName}`); pe('pointerdown', hit, x, y); await wait(40); pe('pointerup', hit, x, y); hit.click?.(); }
const $ = (s) => document.querySelector(s), board = (i) => document.querySelectorAll('.board')[i], says = () => g.LOG.filter((x) => x[1] === 'say'), last = () => says().at(-1), mem = () => JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}');
const L = g.L; await until(() => g.stage === 'make' && g.task, 'a task'); let right = 0, wrong = 0; const t0 = performance.now();
while (performance.now() - t0 < 45000 && right < L.given) { await until(() => g.task?.open, 'a task', 20000); const s = g.task.s, a = g.task.a, n = g.made; await wait(60); await tap(board(0), 'the left board'); await wait(60); if (s === 0) { right++; if (g.made !== n + 1) bad('a right one did not count'); } else { wrong++; if (g.made !== n) bad('a wrong one counted'); await until(() => g.task?.open, 'the task again', 20000); if (g.task.s !== s || g.task.a !== a) bad('a wrong one was let through'); await tap(board(1), 'the other board'); await wait(60); if (g.made !== n + 1) bad('the correction did not count'); right++; } if (right < L.given && $('#next').classList.contains('ready')) bad('the arrow lit early'); }
if (!wrong) bad('the left board was never wrong'); if (right >= L.given && !$('#next').classList.contains('ready')) bad('the arrow never lit');
return `${L.id} | left board right ${right - wrong}, wrong ${wrong}, arrow lit ${$('#next').classList.contains('ready')}`;

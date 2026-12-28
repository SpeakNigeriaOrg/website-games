// yoruba/forms/play, played well: node tools/devcheck/check.mjs yoruba/forms/play tools/devcheck/plays/forms_play.js
// @run yoruba/forms/play
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), P = window.PAGE, st = P.st, b = (n) => document.querySelector(`.wall [data-n="${n}"]`), order = ['a', 'b', 'you', 'd'];
const must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 20000) => { for (let t = 0; t < ms; t += 50) { if (f()) return; await wait(50); } throw new Error('never: ' + what); };
await until(() => P.painted, 'painted'); await wait(300);
const kit = (await (await fetch('../../../content/content.json')).json()).words, W = await (await fetch('words.json')).json();
for (const [k, w] of Object.entries(W)) { const q = kit.find((x) => x.id === w.id); must(q.display === w.display && q.audio === w.audio && document.querySelector(`.answer [data-k=${k}]`).textContent === q.display, 'not the kit: ' + k); }
must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, 'too wide'); for (const n of [...order, 'go']) { const r = b(n).getBoundingClientRect(); must(r.width >= 72 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, n + ' does not fit'); }
const { PACKS } = await import('../../../curriculum/packs.js'), href = document.querySelector('footer a').href; must(PACKS.some((p) => p.id === new URL(href).searchParams.get('pack') && p.state === 'ready') && (await fetch(href)).ok, 'the way on');
__shot('1-start'); await wait(900); const t0 = performance.now(); b('go').click(); must(P.said.length === 1, 'silent first touch');
const seen = [];
for (let i = 0; i < 5; i++) { await until(() => st.mode === 'ask' && st.turn === i, 'turn ' + i); const at = order.indexOf(st.hi); seen.push(st.hi + ':' + st.word); await wait(600);
  for (const n of order) if (n !== st.hi && (order.indexOf(n) < at) === (st.word === 'egbon')) { b(n).click(); await wait(250); }
  if (i === 0) { await wait(300); __shot('2-ask'); await wait(900); } b('go').click(); if (i === 0) { await wait(200); __shot('3-right'); } }
await until(() => st.mode === 'end', 'the end'); must(st.won && st.score.length === 5, 'did not win'); await wait(500); __shot('4-end'); await wait(900);
return `won ${st.score.filter(Boolean).length} of 5 in ${((performance.now() - t0) / 1000).toFixed(1)} s, painted at ${P.painted} ms; ${seen.join(' ')}`;

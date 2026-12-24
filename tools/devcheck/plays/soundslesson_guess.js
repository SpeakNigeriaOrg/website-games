// A guesser: hears the two words properly, so that the questions open, then touches either board at random as soon as the word has been heard.
// (soundslesson_careless.js touches too fast to reach a question.) Must not finish. ?ms= for the length.
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = (m) => { throw new Error(m); }, t0 = performance.now(), MS = +(new URLSearchParams(location.search).get('ms') || 100000);
const touch = (b) => { const r = b.getBoundingClientRect(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + 9, clientY: r.y + 9, pointerId: 3, pointerType: 'touch', isPrimary: true })); };
while (performance.now() - t0 < MS && !document.querySelector('.finale')) {
  if (g.stage === 'hear') { const run = g.LOG.length; for (const c of document.querySelectorAll('.card')) { touch(c); await wait(200); for (let k = 0; k < 80 && c.classList.contains('lit'); k++) await wait(50); } await wait(100); const n = document.querySelector('#next'); if (!n.hidden) touch(n); }
  else if (g.turn?.open || g.turn?.done) touch(document.querySelectorAll('.board')[Math.floor(Math.random() * 2)]);
  await wait(250);
}
const a = g.kept.answers, n = Object.keys(g.kept.passed).length; if (a.length < 15) bad('too few answers to say anything: ' + a.length); if (document.querySelector('.finale')) bad('guessing finished the lesson');
return `${a.length} answers in ${Math.round(MS / 1000)} s, ${a.filter((x) => x.right).length} right, letters passed ${n} of ${g.steps.length}, not finished`;

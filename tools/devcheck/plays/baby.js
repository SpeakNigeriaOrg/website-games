// Teach the Baby: teaches two words the wrong way round, watches them come out wrong, then puts it right.
// (With Show me first, the wrong lesson is given when there is no ring: a ringed one is asked again before the chick shows it.)
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = performance.now(), f0 = g.frames, ev = (t, [x, y]) => c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true })); let taught = 0, lied = null, mistakes = 0, shots = 0, shown = 0, wasShow = false;
while (!document.querySelector('.finale')) {
  if (performance.now() - t0 > 120000) throw new Error('too long; phase=' + g.phase + ' taught=' + taught);
  if (g.phase === 'teach') {
    const a = g.about; await wait(500); if (g.phase !== 'teach') continue; let b = g.bubbles.find((q) => q.w === a.w); if (!b) throw new Error('the right word is not offered'); if (new Set(g.bubbles.map((q) => q.w)).size !== 3) throw new Error('bubbles repeat');
    if (!lied && !document.querySelector('.first-ring.on')) { b = g.bubbles.find((q) => q.w !== a.w); lied = a; } if (shots < 2) { window.__shot('teach' + shots++); await wait(250); }
    const p = g.screen(b.at), q = g.screen([g.C.at[0], 0.8, g.C.at[2]]); ev('pointerdown', p); for (let k = 1; k <= 8; k++) { ev('pointermove', p.map((v, i) => v + (q[i] - v) * k / 8)); await wait(18); } ev('pointerup', q); if (g.phase !== 'learn') throw new Error('not taught: ' + g.phase); if (g.belief().get(a) === undefined) await wait(500); taught++; while (g.phase === 'learn') await wait(20);
  }
  if (g.phase === 'show' && !wasShow) { wasShow = true; (async () => { for (let i = 0; i < 5; i++) { await wait(1700); window.__shot('show' + i); } })(); } await wait(25);
}
const s = (performance.now() - t0) / 1000; if (g.set.some((x) => !x.done)) throw new Error('not all learned'); if (!g.log.some((x) => x.endsWith('*'))) throw new Error('the wrong lesson had no effect'); return `pool ${g.pool} taught ${taught} in ${s.toFixed(0)}s fps ${((g.frames - f0) / s).toFixed(0)} calls ${g.info.calls} size ${g.size.toFixed(2)} | ${g.log.join(' ')}`;

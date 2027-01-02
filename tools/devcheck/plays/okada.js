// Okada Dash: a whole round by touch. Dodges traffic, stops once at a wrong shop, lets the right one go by once.
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), S = g.S;
const tap = (side) => { const x = innerWidth * (side < 0 ? 0.15 : side > 0 ? 0.85 : 0.5); for (const t of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: innerHeight * 0.7, pointerId: 1, bubbles: true })); }, go = (l) => { if (S.lane !== l) tap(l === 0 ? 0 : S.lane === -l ? 0 : l); };
const t0 = performance.now(), f0 = g.frames; let wrong = false, skipped = null, skipAt = 0, shots = 0, tS = 0, hits = 0, b0 = 0; const waits = [];
while (!document.querySelector('.finale')) {
  if (performance.now() - t0 > 170000) throw new Error('too long phase=' + g.phase + ' done=' + g.done); if (g.bumps > b0) hits += g.bumps - b0; b0 = g.bumps;
  if (g.phase === 'ride') {
    const h = g.shops.filter((q) => q.on && !q.state && q.s > S.s).sort((a, b) => a.s - b.s)[0], d = h ? h.s - S.s : 99; let want = 0; const yes = h && h.w === g.fare.w;
    if (h && d < 34) { if (yes && !(g.done === 2 && (!skipped || (skipped === h && h.s === skipAt)))) want = h.side; else if (!yes && g.done === 1 && !wrong) want = h.side; else { want = h.side === 1 ? (S.lane === 1 ? 0 : S.lane) : (S.lane === -1 ? 0 : S.lane); if (yes && !skipped) { skipped = h; skipAt = h.s; } } }
    if (!(h && d < 34 && want === h.side)) { const bad = (l) => g.cars.some((q) => q.on && q.s > S.s - 3 && q.s - S.s < 24 && Math.abs(q.x - l * 2.7) < 1.8) || (h && d < 30 && l === h.side); if (bad(want)) want = [0, -1, 1].find((l) => !bad(l)) ?? want; }
    go(want); if (h && d < 26 && performance.now() - tS > 3000 && shots < 6) { tS = performance.now(); window.__shot('ride' + shots++); }
  }
  if (g.shops.some((q) => q.on && q.state === 'no')) wrong = true;
  if (g.phase === 'stop' && performance.now() - tS > 1500 && shots < 8) { tS = performance.now(); await wait(300); window.__shot('stop' + shots++); }
  await wait(30);
}
const s = (performance.now() - t0) / 1000; if (g.done !== g.fares) throw new Error('fares ' + g.done); if (!wrong || !skipped) throw new Error('did not try a wrong shop and a missed one'); const all = (await fetch('sentences.json').then((r) => r.json())).sentences, only = (w) => ['m', 'f'].some((v) => new Set(all.filter((x) => x.word === w && x.voice === v).map((x) => x.yo)).size === 1); /* a voice with one sentence says it again */ const by = {}; for (const [w, yo] of g.said) (by[w] ??= []).push(yo); for (const [w, l] of Object.entries(by)) if (l.length > 1 && l[0] === l[1] && !only(w)) throw new Error(w + ' was said twice in the same sentence'); return `words ${g.words} fares ${g.done} in ${s.toFixed(0)}s hits ${hits} fps ${((g.frames - f0) / s).toFixed(0)} calls ${g.info.calls} tris ${g.info.triangles} | ${g.log.join(' ')} | ${g.said.length} sayings, ${new Set(g.said.map((q) => q[1])).size} sentences`;

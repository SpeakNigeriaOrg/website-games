// A sharp child with the sound off: never uses the word, but uses everything the eye and memory can give. After the word has had time to be
// heard: never the thing asked for last if there is anything else, first of all something it was refused over before, else any. Reports first
// tries right against what luck alone would give, over several rounds (?n= rounds, 3). It is a measurement: compare the sums of many runs.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(), any = (l) => l[Math.random() * l.length | 0];
const N = +(new URLSearchParams(location.search).get('n') || 3); let last = null, turn = -1, tried = [], missed = new Set(), sum = { first: 0, right: 0, luck: 0, who: 0, whoRight: 0 }, stars = [], names = {}, guests = new Set();
for (let round = 0; round < N; round++) {
  while (!g.finished) {
    if (Date.now() - t0 > 120000 * N) throw new Error('no end: ' + g.phase + ' ' + g.mode);
    if (!g.locked && g.shut.length) { g.tap(g.shut[0]); await pause(300); continue; }
    if (g.want && g.heardFor > 420) {
      g.guests.forEach((k) => guests.add(k)); const c = g.choices, first = turn !== g.turns; if (first) { turn = g.turns; tried = []; }
      let l = c.filter((x) => !tried.includes(x)); if (first) { const o = l.filter((x) => x !== last), m = o.filter((x) => missed.has(x)); l = m.length ? m : o.length ? o : l; }
      const x = any(l), ok = x === g.want; tried.push(x);
      if (first) { sum.first++; sum.luck += 1 / c.length; sum.right += ok; if (g.mode === 'who') { sum.who++; sum.whoRight += ok; } names[g.want] = (names[g.want] ?? 0) + 1; if (!ok) missed.add(g.want); }
      if (ok) last = x; g.tap(x); await pause(350);
    }
    await pause(30);
  }
  stars.push(`${g.stars}/${g.slots}`); if (round < N - 1) { await pause(900); document.querySelector('.finale button:not(.home-btn)')?.click(); await pause(700); if (g.finished) throw new Error('could not start again'); turn = -1; last = null; missed = new Set(); }
}
return `mutedjson ${JSON.stringify({ ...sum, luck: +sum.luck.toFixed(2), stars, guests: [...guests], names })}`;

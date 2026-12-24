// Random touch and sound off for the practice of The Small Word (dev/games/patterns/), which opens two stages before its questions, so
// random_touch.mjs cannot reach them. The same robot: a random photograph about twice a second for 100 s.
//   node tools/devcheck/patterns_touch.mjs [--runs=3] [--secs=100] [--lesson=dont]
import { BASE, RANDOM_LIMIT, openPage, sleep } from './measure.mjs';
const flag = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d, RUNS = +flag('runs', 3), SECS = +flag('secs', 100), lesson = flag('lesson', ''), pct = [];
for (let i = 0; i < RUNS; i++) {
  const p = await openPage({ width: 430, height: 932 }), touch = async (x, y) => { await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(40); await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  try {
    await p.send('Page.navigate', { url: `${BASE}/patterns/?at=which${lesson && '&lesson=' + lesson}` }); await sleep(2600); const mid = (q) => p.ev(`[...document.querySelectorAll('${q}')].map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })`), b = await mid('.start-btn'); await touch(...b[0]); await sleep(900);
    const t0 = Date.now(); while (Date.now() - t0 < SECS * 1000 && !(await p.ev("!!document.querySelector('.finale')"))) { const v = await mid('[data-choice]'); if (v.length) await touch(...v[Math.floor(Math.random() * v.length)]); await sleep(450); }
    const s = await p.ev('({ piles: __game.piles, total: __game.total, turns: __game.turnNo, right: __game.times.filter((x) => x[1]).length, two: __game.times.filter((x) => x[2] === 2).length, of: __game.times.length, early: __game.LOG.filter((x) => x[1] === "early").length })'); pct.push(Math.round(100 * s.piles / s.total));
    console.log(`run ${i + 1}: ${s.piles}/${s.total} piles in ${Math.round((Date.now() - t0) / 1000)} s; right ${s.right} of ${s.of} (${s.two} of them with two photographs); ${s.early} touches came too early to count${p.errors.length ? '; errors ' + p.errors[0] : ''}`);
  } finally { await p.close(); }
}
const m = [...pct].sort((a, b) => a - b)[pct.length >> 1]; console.log(`median ${m}% (${pct.join(', ')}); the limit is under ${RANDOM_LIMIT}%: ${m < RANDOM_LIMIT ? 'passes' : 'FAILS'}`); process.exit(m < RANDOM_LIMIT ? 0 : 1);

// The random-touch test for the listening turn of dev/games/sentences/. random_touch.mjs opens a game with an empty memory, and with
// one of those this turn rightly asks nothing, so here an invented learner plays (?as=100). Same robot: a real touch on a random live
// picture about twice a second for 100 s; it fails at 40% of the strip or more (plan/spec/game-design.md, 2.2 rule 1).
//   node tools/devcheck/sentences_touch.mjs [--runs=3] [--secs=100] [--as=100]      SIZE=360x640, CHROME_PATH
import { BASE, RANDOM_LIMIT, liveSource, openPage, sleep } from './measure.mjs';
const flag = (n, d) => +(process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d), RUNS = flag('runs', 3), SECS = flag('secs', 100), AS = flag('as', 100), [width, height] = (process.env.SIZE || '430x932').split('x').map(Number), shares = [];
for (let run = 1; run <= RUNS; run++) {
  const page = await openPage({ width, height });
  const touch = async (x, y) => { await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(40); await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  try {
    await page.send('Page.navigate', { url: `${BASE}/sentences/?mode=ask&as=${AS}` }); await sleep(2600); await page.ev(liveSource('sentences')); await touch(width / 2, height / 2); await sleep(900);
    let filled = 0, total = 0, touches = 0, ended = null; const t0 = Date.now();
    while (Date.now() - t0 < SECS * 1000) {
      const s = await page.ev(`(() => { const l = window.__live().filter((t) => t.choice).map((t) => [t.r.x + t.r.width / 2, t.r.y + t.r.height / 2]), p = [...document.querySelectorAll('.progress-strip .slot')]; return { l, filled: p.filter((e) => e.classList.contains('filled')).length, total: p.length, end: !!document.querySelector('.finale'), d: window.__feelLocks.decisions?.length ?? 0 }; })()`);
      filled = Math.max(filled, s.filled); total = s.total || total; if (s.end) { ended = Math.round((Date.now() - t0) / 1000); break; }
      if (s.l.length) { const [x, y] = s.l[Math.floor(Math.random() * s.l.length)]; await touch(x, y); touches++; } await sleep(450);
    }
    const g = await page.ev('({ rights: window.__game.rights ?? 0, first: (window.__game.recorded ?? []).filter((r) => r.kind === "chosen").map((r) => r.right) })'); shares.push(filled / total);
    console.log(`run ${run}: ${filled}/${total} filled, ${touches} touches, ${g.first.length} turns, right first time in ${g.first.filter(Boolean).length}${ended === null ? '' : `, ended at ${ended} s`}${page.errors.length ? ' page errors: ' + page.errors[0] : ''}`);
  } finally { await page.close(); }
}
const mid = [...shares].sort((a, b) => a - b)[shares.length >> 1]; console.log(`median ${Math.round(100 * mid)}% of the strip, limit ${RANDOM_LIMIT}%: ${100 * mid >= RANDOM_LIMIT ? 'FAILS' : 'passes'}`); process.exit(100 * mid >= RANDOM_LIMIT ? 1 : 0);

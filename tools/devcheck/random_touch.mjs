// The random-touch test (plan/spec/game-design.md section 2.2 rule 1, table in section 3): a robot that knows nothing touches a random live
// choice about twice a second for up to 100 s. A game it can fill does not need Yorùbá.
//
//   node tools/devcheck/random_touch.mjs together fish        these games, three runs each
//   node tools/devcheck/random_touch.mjs --all                every game, one at a time (about three hours)
//   --runs=3  --secs=100  --tag=<name>   writes out/random-touch[-<name>].json and .md after every run
//   --resume      keep the runs already in that JSON and do only what is missing
//   --rest=450    ms between touches. The standard robot does not wait; 1500 is one that lets the word sound and then guesses
//   --pool=targets   in a canvas game that says where its answers are (shell.decision({ targets })), touch those and not random points
//   --pool=spec   touch only what the spec's own robot did: [data-choice], else a random point (see below)
//   --report      no runs: rewrite the Markdown from the JSON         --gate   exit 1 when a game fails
//   BASE, SIZE=430x932, CHROME_PATH and CHROME_ARGS as in check.mjs. On a Mac it uses the real GPU unless CHROME_ARGS is set.
//
// The robot. Real touches (40 ms down, 450 ms rest), whether or not input is locked, at the centre of a random visible answer:
// [data-choice]; if there is none, anything with a touch handler (Parrot's two buttons, the drum); if there is none, a random point between
// x 50 to 380 and y 230 to 880 of a 430x932 screen. Canvas games always get the random point. It cannot drag or hold, and in canvas games
// most touches land on nothing, so a pass there is weak evidence. Every run is a new browser with empty storage.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BASE, CANVAS, GAMES, OUT, OWN_COUNT, RANDOM_LIMIT, liveSource, openPage, sleep } from './measure.mjs';

const args = process.argv.slice(2), flag = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d, has = (n) => args.includes(`--${n}`);
const named = args.filter((a) => !a.startsWith('--')), games = has('all') ? GAMES : named;
const RUNS = +flag('runs', 3), SECS = +flag('secs', 100), REST = +flag('rest', 450), POOL = flag('pool', 'wide'), TAG = flag('tag', '');
const [W, H] = (process.env.SIZE || '430x932').split('x').map(Number);
const file = (ext) => path.join(OUT, `random-touch${TAG ? '-' + TAG : ''}.${ext}`);
fs.mkdirSync(OUT, { recursive: true });
const old = (has('resume') || has('report')) && fs.existsSync(file('json')) ? JSON.parse(fs.readFileSync(file('json'), 'utf8')) : null;
const data = old ?? { base: BASE, size: `${W}x${H}`, secs: SECS, pool: POOL, rest: REST, startedAt: new Date().toISOString(), runs: [] };
if (!games.length && !has('report')) { console.log('name the games, or --all'); process.exit(2); }

const STATE = (spec, own) => `(() => { const q = [...document.querySelectorAll('[data-choice]')], mid = (r) => [r.x + r.width / 2, r.y + r.height / 2]; let v, kind = 'choice';
  if (${spec}) v = q.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 5 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth).map(mid);
  else { const l = window.__live().filter((t) => !t.shell); let c = l.filter((t) => t.choice); if (!c.length) { c = l; kind = 'handler'; } v = c.map((t) => mid(t.r)); }
  if (${POOL === 'targets'} && !v.length) { v = window.__targetsNow().map((b) => [b.x + b.w / 2, b.y + b.h / 2]); kind = 'choice'; }
  const p = document.querySelectorAll('.progress-strip .slot, #slots > .slot'), g = window.__game, own = ${own ? `g ? ${own} : [0, 0]` : 'null'}; // #slots: Fishing's own strip
  return { end: !!document.querySelector('.finale, .recap-btns'), v, kind, filled: own ? own[0] ?? 0 : [...p].filter((e) => e.classList.contains('filled')).length, total: own ? own[1] ?? 0 : p.length }; })()`;

async function play(game) {
  const page = await openPage({ width: W, height: H }), r = { game, filled: 0, total: 0, endedAt: null, fullAt: null, touches: { choice: 0, handler: 0, point: 0 }, load: +os.loadavg()[0].toFixed(1), at: new Date().toISOString() };
  const touch = async (x, y, ms) => { await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(ms); await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  try {
    await page.send('Page.navigate', { url: `${BASE}/${game}/` }); await sleep(2600);
    await page.ev(liveSource(game));
    const b = await page.ev(`(() => { const r = document.querySelector('.start-btn')?.getBoundingClientRect(); return r ? [r.x + r.width / 2, r.y + r.height / 2] : null; })()`);
    if (b) await touch(b[0], b[1], 60); await sleep(800);
    const t0 = Date.now(), spec = POOL === 'spec' || CANVAS.has(game);
    while (Date.now() - t0 < SECS * 1000) {
      const s = await page.ev(STATE(spec, OWN_COUNT[game])), t = +((Date.now() - t0) / 1000).toFixed(1);
      r.filled = Math.max(r.filled, s.filled); r.last = s.filled; r.total = Math.max(r.total, s.total); if (r.total && r.filled >= r.total) r.fullAt ??= t;
      if (s.end) { r.endedAt = t; if (game === 'parrot') r.filled = r.total; break; } // Parrot empties its full row to start the dash; the finale comes only after a full row
      const at = s.v.length ? s.v[Math.floor(Math.random() * s.v.length)] : [(50 + Math.random() * 330) * W / 430, (230 + Math.random() * 650) * H / 932];
      r.touches[s.v.length ? s.kind : 'point']++;
      await touch(at[0], at[1], 40); await sleep(REST);
    }
    r.errors = page.errors.length ? page.errors.slice(0, 3) : undefined;
    if (r.errors && !r.total && r.game === 'doit') r.error = 'the game crashed at the start: ' + r.errors[0]; // no strip was ever built
    if (!(await page.ev('location.pathname')).includes(`/${game}/`)) r.error = 'left the game';
  } catch (e) { r.error = e.message; } finally { await page.close(); }
  return r;
}

const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
export function summary(runs) {
  const by = {}; for (const r of runs) (by[r.game] ??= []).push(r);
  return Object.entries(by).map(([game, all]) => { const l = all.filter((r) => !r.error), strip = l.filter((r) => r.total), pct = strip.map((r) => Math.round(100 * r.filled / r.total));
    const mid = pct.length ? median(pct) : null, max = pct.length ? Math.max(...pct) : null;
    return { game, runs: l.length, failedRuns: all.length - l.length, pct, median: mid, min: pct.length ? Math.min(...pct) : null, max, verdict: mid === null ? 'no strip' : mid >= RANDOM_LIMIT ? 'FAILS' : max >= RANDOM_LIMIT ? 'near the line' : 'passes',
      filled: l.map((r) => (r.total ? `${r.filled}/${r.total}` : '-')), ended: l.map((r) => r.endedAt), full: l.map((r) => r.fullAt), pointShare: Math.round(100 * l.reduce((a, r) => a + r.touches.point, 0) / Math.max(1, l.reduce((a, r) => a + r.touches.point + r.touches.choice + r.touches.handler, 0))) }; });
}
export const table = (rows) => '| Game | Filled, each run | Median (range) | Round ended | Touches on nothing in particular | Result |\n|---|---|---|---|---|---|\n' + rows.map((r) =>
  `| \`${r.game}\` | ${r.filled.join(', ') || 'no run finished'}${OWN_COUNT[r.game] ? ' (own count)' : ''} | ${r.median === null ? 'n/a' : `${r.median}% (${r.min} to ${r.max})`} | ${r.ended.map((e) => (e === null ? 'no' : Math.round(e) + ' s')).join(', ')} | ${r.pointShare}% | ${r.verdict}${r.failedRuns ? `; ${r.failedRuns} run(s) broke` : ''} |`).join('\n');
const save = () => { data.rows = summary(data.runs).sort((a, b) => GAMES.indexOf(a.game) - GAMES.indexOf(b.game)); fs.writeFileSync(file('json'), JSON.stringify(data, null, 1)); fs.writeFileSync(file('md'), `Random touch, ${data.size}, up to ${data.secs} s, pool "${data.pool}", ${data.rest ?? 450} ms between touches. Fails at a median of ${RANDOM_LIMIT}% or more.\n\n${table(data.rows)}\n`); };

if (!has('report')) for (const game of games) for (let i = data.runs.filter((r) => r.game === game && !r.error).length; i < RUNS; i++) {
  const r = await play(game); data.runs.push(r); save();
  console.log(`${game} run ${i + 1}: ${r.error ? 'BROKE ' + r.error : `${r.filled}/${r.total}${r.endedAt === null ? '' : ', ended at ' + r.endedAt + ' s'}, touches ${JSON.stringify(r.touches)}`}${r.errors ? ' page errors: ' + r.errors[0] : ''}`);
}
save(); console.log('\n' + table(data.rows));
if (has('gate') && data.rows.some((r) => r.verdict === 'FAILS')) process.exit(1);

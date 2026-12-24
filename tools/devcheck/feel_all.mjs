// Game feel, measured for many games with one command. Plays each game's own play script ONE AT A TIME with FEEL=1
// (tools/devcheck/check.mjs), then loads it once more and sends one real touch (PROBE=1), and prints a table.
//
//   node tools/devcheck/feel_all.mjs                          every turn-based game (the list below)
//   node tools/devcheck/feel_all.mjs river train theatre      these games
//   node tools/devcheck/feel_all.mjs --tag=after              also writes tools/devcheck/out/feel-after.json and .md
//   node tools/devcheck/feel_all.mjs --gate                   exit 1 when any game is over budget (limits below)
//   node tools/devcheck/feel_all.mjs --compare=before,after   no runs: the two saved tables side by side
//   --no-probe   skip the real-touch run        --query=pace=0.3   open every game with this query string
//   SIZE=360x640, SLOW=6 and CHROME_ARGS pass through to check.mjs (3D games need --enable-unsafe-swiftshader).
//
// What the numbers mean is written beside the instrument in check.mjs. In short: a robot plays, answering the instant
// it may, so waits are a floor; the play scripts include deliberate wrong answers; "first success" includes the three
// seconds check.mjs waits before a script starts. Nothing here replaces a child with a phone.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const TURN_BASED = ['river', 'hungry', 'where', 'train', 'theatre', 'helper', 'say', 'yard', 'visit', 'together', 'windows', 'pond', 'house', 'sort', 'errand', 'giant', 'drum', 'doit', 'parrot'];
const LIMITS = { first: 3, success: 15, median: 1, longest: 3 }; // seconds; starting guesses (plan/groundwork/game-feel.md), not findings
const args = process.argv.slice(2), flag = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const games = args.filter((a) => !a.startsWith('--'));
const TAG = flag('tag') ?? 'run', QUERY = flag('query');
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), 'out');
const file = (tag, ext) => path.join(OUT, `feel-${tag}.${ext}`);
const s = (v, unit = '') => (v === null || v === undefined ? 'n/a' : v + unit);
const s1 = (v) => (v === null || v === undefined ? 'n/a' : v.toFixed(1));

function over(r) {
  const o = [];
  if (r.firstInput === null || r.firstInput > LIMITS.first) o.push('first input');
  const fs_ = r.firstSuccess ?? r.firstTurn;
  if (fs_ === null || fs_ > LIMITS.success) o.push('first success');
  if (r.medianWait > LIMITS.median) o.push('median wait');
  if (r.longestWait > LIMITS.longest) o.push('longest wait');
  return o;
}
function table(rows) {
  const head = '| Game | First input | First success | Touch to response (real touch) | Locked | Waits | Median wait | Longest wait | Decisions/min | Turns/min | Round | Over budget |\n|---|---|---|---|---|---|---|---|---|---|---|---|';
  return head + '\n' + rows.map((r) => r.error ? `| \`${r.game}\` | failed: ${r.error} | | | | | | | | | | |` :
    `| \`${r.game}\` | ${s1(r.firstInput)} s | ${s1(r.firstSuccess ?? r.firstTurn)} s | ${r.probe ? (r.probe.ms === null || r.probe.ms === undefined ? 'none seen' : `${r.probe.ms} ms (${r.probe.beforeRelease ? 'on touch-down' : 'on release'})`) : 'n/a'} | ${r.lockedShare}% | ${r.waits} | ${s1(r.medianWait)} s | ${s1(r.longestWait)} s | ${r.decisionsPerMin} | ${r.turnsPerMin} | ${r.finished ? s1(r.round) + ' s' : 'unfinished'} | ${over(r).join(', ') || 'none'} |`).join('\n');
}

if (flag('compare')) {
  const [a, b] = flag('compare').split(',').map((t) => JSON.parse(fs.readFileSync(file(t, 'json'), 'utf8')));
  const d = (x, y, unit = ' s') => (x === null || x === undefined || y === null || y === undefined ? 'n/a' : unit === ' s' ? `${x.toFixed(1)} to ${y.toFixed(1)} s` : `${x} to ${y}${unit}`);
  console.log('| Game | First input | Touch to response | Median wait | Longest wait | Locked | Round |\n|---|---|---|---|---|---|---|');
  for (const x of a.rows) {
    const y = b.rows.find((r) => r.game === x.game); if (!y || x.error || y.error) continue;
    console.log(`| \`${x.game}\` | ${d(x.firstInput, y.firstInput)} | ${d(x.probe?.ms, y.probe?.ms, ' ms')} | ${d(x.medianWait, y.medianWait)} | ${d(x.longestWait, y.longestWait)} | ${d(x.lockedShare, y.lockedShare, '%')} | ${d(x.round, y.round)} |`);
  }
  process.exit(0);
}

const run = (game, script, env) => new Promise((done) => execFile('node', ['tools/devcheck/check.mjs', game, ...(script ? [script] : []), `--tag=feel-${TAG}`, ...(QUERY ? [`--query=${QUERY}`] : [])],
  { encoding: 'utf8', timeout: 300000, env: { ...process.env, ...env } }, (e, stdout, stderr) => done({ ok: !e, out: stdout + (e ? stderr : '') })));
const rows = [];
for (const game of games.length ? games : TURN_BASED) { // one at a time, on purpose: a second Chrome skews every timing
  const script = `tools/devcheck/plays/${game}.js`;
  if (!fs.existsSync(script)) { rows.push({ game, error: 'no play script' }); continue; }
  const a = await run(game, script, { FEEL: '1' });
  const json = a.out.match(/feeljson (.*)/)?.[1];
  if (!json) { rows.push({ game, error: a.out.trim().split('\n').slice(-2).join(' | ').slice(0, 160) }); console.log(`${game}: failed`); continue; }
  const row = { ...JSON.parse(json), passed: a.ok };
  if (!args.includes('--no-probe')) { const p = (await run(game, null, { PROBE: '1' })).out.match(/probejson (.*)/)?.[1]; row.probe = p ? JSON.parse(p) : null; }
  rows.push(row);
  console.log(`${game}: first input ${s(row.firstInput, 's')}, median wait ${s(row.medianWait, 's')}, longest ${s(row.longestWait, 's')}, round ${s(row.round, 's')}${row.probe ? `, touch to response ${s(row.probe.ms, ' ms')}` : ''}${a.ok ? '' : ' (play script FAILED)'}`);
}
const md = table(rows);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(file(TAG, 'json'), JSON.stringify({ tag: TAG, at: new Date().toISOString(), size: process.env.SIZE ?? '430x932', slow: +process.env.SLOW || 1, query: QUERY ?? '', limits: LIMITS, rows }, null, 1));
fs.writeFileSync(file(TAG, 'md'), md + '\n');
console.log('\n' + md);
const bad = rows.filter((r) => r.error || over(r).length);
console.log(`\n${rows.length - bad.length} of ${rows.length} inside the budget (first input ${LIMITS.first} s, first success ${LIMITS.success} s, median wait ${LIMITS.median} s, longest wait ${LIMITS.longest} s)`);
if (args.includes('--gate') && bad.length) process.exit(1);

// Plays every game on a real stone of the learning path (path.json), one after another: for each game, its
// first and last stone (different units and levels), with the game's path play script. run_all.mjs plays the same stones among everything else.
import { execFile } from 'node:child_process';
import { stoneRuns } from './stones.mjs';
// JOBS=<n> games at a time (default 3); SPEED=25 plays them fast (check.mjs).
const JOBS = Number(process.env.JOBS || 3), results = [], todo = stoneRuns().map(({ game, script, query, stone: s }) => () => new Promise((done) => execFile('node', ['tools/devcheck/check.mjs', game, `tools/devcheck/plays/${script}.js`, `--query=${query}`, `--tag=sweep-${s.id}`], { encoding: 'utf8', timeout: 240000 }, (e, stdout, stderr) => {
  const ok = !e, out = stdout + (e ? stderr : '');
  const line = `${ok ? 'PASS' : 'FAIL'} ${game} ${s.id} L${s.level} [${s.focus.join(',')}] ${out.match(/script result: (.*)/)?.[1]?.slice(0, 120) ?? out.trim().split('\n').slice(-3).join(' | ')}`;
  console.log(line); results.push(line); done(); })));
await Promise.all(Array.from({ length: JOBS }, async () => { while (todo.length) await todo.shift()(); }));
console.log(`${results.filter((r) => r.startsWith('PASS')).length}/${results.length} pass`);

// Runs every play script in tools/devcheck/plays/, several at once, each in a Chrome of its own, and writes one file of results.
//
//   node tools/devcheck/run_all.mjs                   everything (needs the dev server: node tools/devcheck/serve.mjs dev/games 8000)
//   node tools/devcheck/run_all.mjs space_ river      only scripts whose name begins so
//   --failed       only what failed last time         --rest        only what the last run did not reach (it was stopped)
//   --realtime     nothing in fast mode               --landscape   the wide screen
//   --media=<address>  recordings and pictures from a published copy (check.mjs, MEDIA). For a whole assembled copy, serve it and give BASE=<its address>
//   --name=<word>  results in run-all-<word>.json and pictures under that word, so that two kinds of run do not write over each other
//   --no-again     believe a first failure (without it, whatever fails is run again, alone and in real time, and that answer counts)
//   JOBS=3 fast scripts and JOBS_REAL=3 real-time ones at a time, SPEED=25, LIMIT=<seconds> for one script
//
// Which page a script is for: the folder with its name (space_day_idle.js: space-day/), or lines of its own, one for each way it is to be run:
//   // @run tonelesson --query=at=which          page, then what check.mjs is given; SIZE=360x640 sets the screen
// A `<game>_path` or `<game>_tone` script is played on the path's real stones (stones.mjs). `// @byhand <why>`: never run here.
// Results: tools/devcheck/out/run-all.json (with --landscape, run-all-landscape.json: every run: PASS or FAIL, seconds, what failed) and run-all.txt. Exit code 1 when anything fails.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { stoneRuns } from './stones.mjs';
process.chdir(fileURLToPath(new URL('../..', import.meta.url)));
const PLAYS = 'tools/devcheck/plays', OUT = 'tools/devcheck/out', args = process.argv.slice(2), has = (f) => args.includes(f), valueOf = (f) => args.find((a) => a.startsWith(f + '='))?.slice(f.length + 1), MEDIA = valueOf('--media'), NAME = valueOf('--name'), FILE = `${OUT}/run-all${NAME ? '-' + NAME : ''}${has('--landscape') ? '-landscape' : ''}.json`, names = args.filter((a) => !a.startsWith('--'));
const JOBS = +(process.env.JOBS || 3), JOBS_REAL = +(process.env.JOBS_REAL || 3), SPEED = has('--realtime') ? 1 : +(process.env.SPEED || 25), BASE = (process.env.BASE || 'http://localhost:8000').replace(/\/$/, '');
if (!(await fetch(BASE).then((r) => r.ok, () => false))) { console.error(`nothing answers at ${BASE}: start node tools/devcheck/serve.mjs dev/games 8000`); process.exit(2); }
const REAL = (name, src) => /^\/\/ @realtime\b/m.test(src) || /_(feel|flip|idle)$/.test(name) || /^\/\/ @chrome .*media-stream/m.test(src); // the same rule as check.mjs
const folder = (name) => { const p = name.split('_'); for (let n = p.length; n; n--) for (const j of ['-', '_']) { const d = p.slice(0, n).join(j); if (fs.existsSync(`dev/games/${d}/index.html`)) return d; } return null; };

// ---- what there is to run
const stones = stoneRuns(), runs = [], byhand = [], unplaced = [];
for (const file of fs.readdirSync(PLAYS).sort()) {
  const name = file.replace(/\.m?js$/, ''), src = fs.readFileSync(`${PLAYS}/${file}`, 'utf8'), why = src.match(/^\/\/ @byhand (.*)$/m)?.[1]; if (names.length && !names.some((n) => name.startsWith(n))) continue;
  const add = (id, page, extra = [], env = {}) => runs.push({ id, name, page, file: `${PLAYS}/${file}`, extra, env, real: SPEED <= 1 || REAL(name, src) });
  if (why) { byhand.push(`${name}: ${why}`); continue; }
  if (file.endsWith('.mjs')) { runs.push({ id: name, name, node: `${PLAYS}/${file}`, extra: [], env: {}, real: false }); continue; }
  const given = [...src.matchAll(/^\/\/ @run (.*)$/gm)].map((m) => m[1].trim().split(/\s+/)), mine = stones.filter((s) => s.script === name);
  if (given.length) for (const [page, ...rest] of given) { const env = Object.fromEntries(rest.filter((r) => /^[A-Z_]+=/.test(r)).map((r) => [r.slice(0, r.indexOf('=')), r.slice(r.indexOf('=') + 1)])); add([name, given.length > 1 && (page !== folder(name) || !rest.length) ? page : '', ...rest].filter(Boolean).join(' '), page, rest.filter((r) => r.startsWith('--')), env); }
  else if (mine.length) for (const s of mine) add(`${name} on ${s.stone.id}`, s.game, [`--query=${s.query}`]);
  else if (/_(path|tone)$/.test(name)) unplaced.push(`${name}: the path has no stone for it`);
  else if (folder(name)) add(name, folder(name)); else unplaced.push(`${name}: no page of that name, and no // @run line`);
}
const last = has('--failed') || has('--rest') ? JSON.parse(fs.readFileSync(FILE, 'utf8')).runs : [], ids = new Set(last.filter((r) => has('--rest') || r.result !== 'PASS').map((r) => r.id)), list = runs.filter((r) => (has('--rest') ? !ids.has(r.id) : !has('--failed') || ids.has(r.id)));

// ---- one run
const live = new Set(); let stopping = false; for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { stopping = true; for (const c of live) c.kill('SIGTERM'); setTimeout(() => process.exit(130), 1500); });
const play = (r, real) => new Promise((done) => {
  const t = Date.now(), limit = +(process.env.LIMIT || (real ? 900 : 300)), tag = (NAME ? `all-${NAME}-` : 'all-') + r.id.replace(/[^\w-]+/g, '_').slice(0, 80); let out = '', late = false;
  const argv = r.node ? [r.node] : ['tools/devcheck/check.mjs', r.page, r.file, ...r.extra, ...(has('--landscape') && !r.extra.includes('--landscape') ? ['--landscape'] : []), `--tag=${tag}`];
  const c = spawn('node', argv, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...(MEDIA ? { MEDIA } : {}), ...r.env, SPEED: real ? '1' : String(SPEED), LIMIT: String(limit) } }); live.add(c); for (const s of [c.stdout, c.stderr]) s.on('data', (d) => (out += d));
  const over = setTimeout(() => { late = true; c.kill('SIGTERM'); setTimeout(() => c.kill('SIGKILL'), 5000).unref(); }, (limit + 60) * 1000);
  c.on('close', (code) => { clearTimeout(over); live.delete(c); const ok = code === 0; done({ result: ok ? 'PASS' : 'FAIL', seconds: +((Date.now() - t) / 1000).toFixed(1), mode: real ? 'real time' : 'fast', said: out.match(/script result: (.*)/)?.[1]?.slice(0, 600), error: ok ? undefined : (late ? `stopped after ${limit + 60} s. ` : '') + (out.match(/^FAIL\n([\s\S]*)/m)?.[1] ?? out.slice(-800)).trim().slice(0, 1500) }); });
});
const results = last.filter((r) => has('--rest') || r.result === 'PASS'), began = Date.now(), save = () => { fs.mkdirSync(OUT, { recursive: true }); const bad = results.filter((r) => r.result !== 'PASS'), minutes = +((Date.now() - began) / 60000).toFixed(1);
  fs.writeFileSync(FILE, JSON.stringify({ at: new Date().toISOString(), minutes, speed: SPEED, jobs: [JOBS, JOBS_REAL], passed: results.length - bad.length, failed: bad.length, of: list.length + last.length - (has('--failed') ? ids.size : 0), byhand, unplaced, runs: results }, null, 1));
  fs.writeFileSync(FILE.replace('.json', '.txt'), results.map((r) => `${r.result} ${String(r.seconds).padStart(6)} s  ${r.id} (${r.mode})${r.first ? `  [first: ${r.first.split('\n')[0]}]` : ''}${r.error ? '\n       ' + r.error.replaceAll('\n', '\n       ') : ''}`).join('\n') + '\n'); };
const tell = (r) => console.log(`${r.result} ${String(r.seconds).padStart(6)} s  ${r.id}${r.mode === 'fast' ? '' : ' (real time)'}${r.error ? '\n       ' + r.error.split('\n')[0].slice(0, 260) : ''}`);
const crew = (jobs, n) => Promise.all(Array.from({ length: n }, async () => { while (jobs.length && !stopping) { const r = jobs.shift(), x = { id: r.id, page: r.page, ...(await play(r, r.real)) }; if (stopping) return; x.run = r; Object.defineProperty(x, 'run', { enumerable: false }); results.push(x); tell(x); save(); } }));
await crew(list.filter((r) => !r.real), JOBS); const fastDone = ((Date.now() - began) / 60000).toFixed(1); await crew(list.filter((r) => r.real), JOBS_REAL);
// ---- a failure among others may be the machine's: ask again, alone and in real time
if (!has('--no-again')) for (const x of results.filter((r) => r.result === 'FAIL')) { console.log(`again, alone: ${x.id}`); const y = await play(x.run ?? runs.find((r) => r.id === x.id), true); x.first = x.error; Object.assign(x, y, { seconds: y.seconds }); tell(x); save(); }
save(); const bad = results.filter((r) => r.result !== 'PASS'), shaky = results.filter((r) => r.result === 'PASS' && r.first);
console.log(`\n${results.length - bad.length} of ${results.length} pass in ${((Date.now() - began) / 60000).toFixed(1)} min (the fast ones took ${fastDone}); ${FILE}`);
for (const r of shaky) console.log(`passed only on the second go: ${r.id}: ${r.first.split('\n')[0].slice(0, 200)}`); for (const r of bad) console.log(`FAIL ${r.id}: ${r.error.split('\n')[0].slice(0, 200)}`); for (const u of [...unplaced, ...byhand]) console.log(`not run: ${u}`);
process.exit(bad.length || unplaced.length ? 1 : 0);

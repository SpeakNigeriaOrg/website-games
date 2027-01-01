// "Show me first" in a game: runs one of its play scripts with ?first=1 and then reads what the helper noted (engine.js, first).
//   node tools/devcheck/first.mjs yard [play script's name, if not the game's] [query]        BASE, SPEED, SIZE, LIMIT as for check.mjs
// It fails unless: something was shown; every answer that was shown had its ring on the screen; a word whose answer was given is never ringed again; and at least one of them was
// asked again later with no ring.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [game, play = game, query = ''] = process.argv.slice(2), here = path.dirname(new URL(import.meta.url).pathname), src = fs.readFileSync(path.join(here, 'plays', play + '.js'), 'utf8'), ask = src.match(/^\/\/ @query +(\S+)/m)?.[1] ?? '';
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'first-')), play + '.js');
fs.writeFileSync(out, `${(src.match(/^\/\/ @.*$/gm) ?? []).filter((l) => !/@query/.test(l)).join('\n')}
let __e = null; const __r = await (async () => {\n${src}\n})().catch((e) => { __e = e; });
const L = window.__firstLog ?? [], met = new Set(), ringed = new Set(), again = new Set(), bad = []; let shown = 0;
for (const [what, ids] of L) { if (what === 'shown') { shown++; if (met.has(ids)) bad.push('shown again after it was answered: ' + ids); } if (what === 'ring') ringed.add(ids); if (what === 'met') { met.add(ids); if (!ringed.has(ids)) bad.push('no ring was seen for ' + ids); } if (what === 'asked' && ids.split('+').some((i) => [...met].some((m) => m.split('+').includes(i)))) again.add(ids); }
const sum = 'shown ' + shown + ', answered ' + met.size + ', asked later without a ring ' + again.size; if (__e) throw new Error(__e.message + ' | ' + sum); if (!met.size) bad.push('nothing was shown and answered'); if (!again.size) bad.push('nothing came back to be asked'); if (bad.length) throw new Error(bad.slice(0, 4).join('; ') + ' | ' + sum);
return sum;`);
const q = [query || ask, 'first=1'].filter(Boolean).join('&'), r = spawnSync('node', [path.join(here, 'check.mjs'), game, out, '--query=' + q, '--tag=first'], { encoding: 'utf8' }); const text = (r.stdout + r.stderr).split('\n').filter((l) => !/screenshot|^\s+at /.test(l));
console.log(`${game} ${play}: ${r.status === 0 ? 'PASS' : 'FAIL'}  ${text.filter((l) => /script result|check:|rror/.test(l)).join(' ').trim().slice(0, 420)}`); process.exit(r.status);

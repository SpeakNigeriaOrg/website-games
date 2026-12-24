// The whole-site gate, on packs (it replaces path_sweep.mjs, which walks the old linear path): every open pack of curriculum/packs.js with every
// game that can take it, opened the way the pack planner opens it (the same address, the same learner state), looked at, and played to the end.
//
//   node tools/devcheck/pack_sweep.mjs                    from the repo root; dev/games served at BASE (http://localhost:8000)
//   JOBS=4                                                pages at a time, each in a Chrome of its own on port 9360, 9361, ... (default 1)
//   PACKS=morning,market  GAMES=fish,rally:pictures       only these (rally: all its modes)
//   DEPTH=full | start | ends                             play every round to the end (default); only see that it starts; or play each game's first
//                                                         and last pack to the end and only start the others
//   SAMPLE=1                                              one pack for each game, the packs spread out: a quick look at everything (about 6 minutes at JOBS=5)
//   FREE=doit,house  RUNS=6                               as well: these games opened from the front page, with no pack, this many times each
//   GATE=load,start,audio,words,finish                    which checks fail the run (default: all). The others are still reported.
//   LIST=1                                                print what would be opened, and stop
//   TAG=<name>                                            writes out/pack-sweep[-<name>].json and .md after every page; a picture of every failure
//   BASE, PORT=9360, CHROME_PATH, CHROME_ARGS as in check.mjs. Exit 1 when a gated check fails.
//
// The checks, each ok, FAIL, warn or - (not reached):
//   load    no console error, no uncaught exception, no request failed or refused
//   start   within START_S seconds of the start button something can be done: input has opened, there is something to touch (page elements, or what a canvas
//           game declares, or its picture is not one flat colour), and the round has words
//   words   every kit word asked, said or shown is of this pack or of one before it. ASKED: in the round's own word list; SAID and SHOWN: a wrong
//           answer or a decoration. Said is read from the clips really started, shown from pictures really on the screen.
//   audio   every request for a sound succeeded, and every sound could be decoded
//   finish  the game's play script (plays/<game>_path.js, else plays/<game>.js) reaches the finale. No script: random touches until a turn is recorded.
//           warn: a script written for free play stopped, but turns were being played. FAIL: nothing could be finished.
import fs from 'node:fs';
import path from 'node:path';
import { BASE, CANVAS, OUT, liveSource, sleep } from './measure.mjs';
import { may } from '../../dev/games/engine/roles.js';
import { LOOK, READ, byId, cellsOf, content, hooks, openChrome, openPacks } from './pack_sweep_lib.mjs';

const E = process.env, list = (k) => (E[k] ?? '').split(',').map((s) => s.trim()).filter(Boolean), JOBS = Math.max(1, +E.JOBS || 1), PORT = +E.PORT || 9360, DEPTH = E.DEPTH || 'full', START_S = 25, PLAY_S = 240, SMOKE_S = 45;
const CHECKS = ['load', 'start', 'words', 'audio', 'finish'], GATE = list('GATE').length ? list('GATE') : CHECKS, now = Date.now(), here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), file = (ext) => path.join(OUT, `pack-sweep${E.TAG ? '-' + E.TAG : ''}.${ext}`);
for (const [k, v, ok] of [['DEPTH', [DEPTH], ['full', 'start', 'ends']], ['GATE', GATE, CHECKS], ['PACKS', list('PACKS'), openPacks.map((p) => p.id)]]) for (const x of v) if (!ok.includes(x)) { console.error(`${k}: no such ${x}. One of ${ok.join(', ')}`); process.exit(2); }

const all = await cellsOf({ now }), names = new Set(all.flatMap((c) => [c.game, c.dir])); for (const g of list('GAMES')) if (!names.has(g)) { console.error(`GAMES: no open pack goes to ${g}. One of ${[...names].join(', ')}`); process.exit(2); }
const ends = {}; for (const c of all) (ends[c.game] ??= []).push(c.pack);
const cells = all.filter((c) => (!list('PACKS').length || list('PACKS').includes(c.pack)) && (!list('GAMES').length || list('GAMES').includes(c.game) || list('GAMES').includes(c.dir)))
  .map((c) => ({ ...c, play: DEPTH === 'full' || (DEPTH === 'ends' && [ends[c.game][0], ends[c.game].at(-1)].includes(c.pack)) }));
if (E.SAMPLE) { const by = {}; for (const c of cells) (by[c.game] ??= []).push(c); const keep = Object.values(by).map((l, i) => { const m = l.some((c) => c.via !== 'registry') ? l.filter((c) => c.via !== 'registry') : l; return m[(i * 7) % m.length]; }); cells.splice(0, cells.length, ...keep); }
for (const g of list('FREE')) for (let i = 1; i <= (+E.RUNS || 6); i++) cells.push({ pack: `(free play ${i})`, game: g, dir: g, mode: null, via: 'front page', play: false, focus: [], review: [], free: true });
const urlOf = (c, i) => `${BASE}/${c.dir}/` + (c.free ? '' : '?' + new URLSearchParams({ from: 'village', path: `v${now.toString(36)}${i}`, focus: c.focus.join(','), review: c.review.join(','), level: c.level, job: c.job, ...(c.mode ? { mode: c.mode } : {}) })); // as village/app.js writes a door
if (E.LIST) { cells.forEach((c, i) => console.log(`${c.pack} × ${c.game} (${c.via}, ${c.kind}, level ${c.level}) ${urlOf(c, i)}`)); console.log(`${cells.length} pages, ${openPacks.length} open packs, ${new Set(all.map((c) => c.game)).size} games`); process.exit(0); }
if (!cells.length) { console.error('nothing to open'); process.exit(2); }
try { const r = await fetch(`${BASE}/village/`); if (!r.ok) throw new Error('HTTP ' + r.status); } catch (e) { console.error(`${BASE} does not answer (${e.cause?.code ?? e.message}): node tools/devcheck/serve.mjs dev/games 8000`); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130)); // the exit handler takes our browsers with it

// which word a sound or a picture is
const tail = (u) => decodeURIComponent(u).replace(/^.*\/content\//, '').replace(/^content\//, '').split(/[?#]/)[0], owner = new Map(), own = (u, id) => { if (u) owner.set(u, [...(owner.get(u) ?? []), id]); };
for (const w of content.words) { own(w.audio, w.id); own(w.slow, w.id); own(w.image, w.id); for (const s of w.syllables) own(s.audio, w.id); }
/** The small words sentences are built with (ń, má) are in no pack and are not judged. */
const glue = (id) => !may(byId[id], 'frame').ok || (!may(byId[id], 'prompt').ok && may(byId[id], 'prompt', ['grammar']).ok);
const outside = (urls, allowed) => [...new Set(urls.map((u) => owner.get(tail(u))).filter((o) => o && !o.some((id) => allowed.has(id) || glue(id))).map((o) => o[0]))];
/** Things that are held or dragged, listened for on their parent: measure.mjs does not know them. */
const HELD = { stretchy: 'svg' };
const isSound = (u) => /\.(mp3|wav|ogg|m4a|webm|opus)(\?|$)/i.test(u);
/** The play script, and whether it was written for a round opened with words (a _path script) or for free play. */
const scriptOf = (c) => { for (const [n, fitted] of [[c.mode && `${c.dir}_${c.mode}_path`, true], [`${c.dir}_path`, true], [c.mode && `${c.dir}_${c.mode}`, false], [c.dir, false]]) { const f = n && path.join(here, 'plays', n + '.js'); if (f && fs.existsSync(f)) return { name: n, fitted, src: fs.readFileSync(f, 'utf8') }; } return null; };

async function visit(chrome, c, i) {
  const r = { pack: c.pack, game: c.game, via: c.via, kind: c.kind, level: c.level, focus: c.focus, review: c.review, url: urlOf(c, i), checks: Object.fromEntries(CHECKS.map((k) => [k, '-'])), why: {} }, t0 = Date.now(), errors = [], sounds = { asked: 0, bad: [] }, req = new Map();
  const set = (k, v, why) => { r.checks[k] = v; if (why?.length) r.why[k] = [].concat(why); };
  const page = await chrome.page((m) => { const p = m.params;
    if (m.method === 'Runtime.exceptionThrown') errors.push('uncaught: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 400));
    if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('console.error: ' + p.args.map((a) => a.value ?? a.description).join(' ').slice(0, 400));
    if (m.method === 'Network.requestWillBeSent') { req.set(p.requestId, p.request.url); if (isSound(p.request.url)) sounds.asked++; }
    const failed = (u, what) => { if (u.endsWith('/favicon.ico')) return; (isSound(u) ? sounds.bad : errors).push(`${what}: ${u}`); };
    if (m.method === 'Network.loadingFailed' && !p.canceled) failed(req.get(p.requestId) ?? '?', 'load failed ' + p.errorText);
    if (m.method === 'Network.responseReceived' && p.response.status >= 400) failed(p.response.url, 'HTTP ' + p.response.status); });
  const png = async () => Buffer.from((await page.send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
  const touch = async (x, y) => { await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(50); await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  let s = null;
  try {
    await page.send('Runtime.enable'); await page.send('Page.enable'); await page.send('Network.enable');
    await page.send('Emulation.setDeviceMetricsOverride', { width: 430, height: 932, deviceScaleFactor: 1, mobile: true }); await page.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    const open = { id: new URL(r.url).searchParams.get('path'), game: c.dir, mode: c.mode, kind: c.kind, job: c.job, door: 'keep', pack: c.pack, strand: c.strand, nodes: c.nodes, fresh: c.fresh }; // what the village keeps when a door is touched
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: hooks({ memory: c.free ? null : c.memory, village: { recent: [], open } }) });
    await page.send('Page.navigate', { url: r.url });
    for (let k = 0; k < 60 && !(await page.ev(`document.readyState === 'complete' && !!(document.querySelector('.start-btn') || window.__game)`).catch(() => false)); k++) await sleep(250);
    await sleep(700); await page.ev(liveSource(c.dir)); if (HELD[c.dir]) await page.ev(`(() => { const live = window.__live; window.__live = () => [...live(), ...[...document.querySelectorAll(${JSON.stringify(HELD[c.dir])})].map((e) => ({ e, kind: 'held', choice: false, r: e.getBoundingClientRect() })).filter((t) => t.r.width > 20)]; return true; })()`); await page.ev(LOOK); await page.ev(`document.querySelector('.start-btn')?.click(); true`);
    // ---- does a round start?
    const ready = (q) => q.finale || (!q.startShowing && q.opened > 0 && (q.most > 0 || (q.canvas && CANVAS.has(c.dir)) || (q.canvas && !q.most && q.played.length > 0)) && !(q.words && !q.words.length));
    const t1 = Date.now(); do { await sleep(400); s = await page.ev(READ); } while (!ready(s) && Date.now() - t1 < START_S * 1000);
    r.startS = +((Date.now() - t1) / 1000).toFixed(1);
    if (!ready(s)) set('start', 'FAIL', `no round after ${START_S} s: ` + [s.startShowing && 'the start button is still there', !s.game && 'the game never got as far as window.__game', s.words && !s.words.length && 'the round has no words', !s.opened && 'input never opened', !s.most && 'nothing to touch', `phase ${s.phase}`].filter(Boolean).join(', '));
    else if (!s.most && s.canvas && (await flat(page))) set('start', 'FAIL', 'the canvas is one flat colour');
    else set('start', 'ok');
    // ---- can it be finished?
    const smoke = async () => { const t = Date.now(); while (!s.writes && !s.filled && !s.finale && Date.now() - t < SMOKE_S * 1000) { const at = await page.ev(`(() => { const l = window.__live().filter((t) => !t.shell), c = l.filter((t) => t.choice), v = [...(c.length ? c : l).map((t) => [t.r.x + t.r.width / 2, t.r.y + t.r.height / 2]), ...window.__targetsNow().map((b) => [b.x + b.w / 2, b.y + b.h / 2])]; return v[Math.floor(Math.random() * v.length)] ?? null; })()`); await touch(...(at ?? [50 + Math.random() * 330, 230 + Math.random() * 650])); await sleep(700); s = await page.ev(READ); } return !!(s.writes || s.filled || s.finale); };
    if (c.play && r.checks.start === 'ok') {
      const script = scriptOf(c); r.script = script?.name ?? 'random touches'; let threw = null;
      if (script) { try { r.result = String(await page.ev(`(async () => { ${script.src}\n })()`, PLAY_S * 1000)).slice(0, 300); } catch (e) { threw = e.message.slice(0, 400); } s = await page.ev(READ); }
      if (threw === null && script) set('finish', s.finale ? 'ok' : 'FAIL', s.finale ? null : `the script ended with no finale: ${r.result}`);
      else if (threw !== null && (script.fitted || (s.finale || s.writes ? false : !(await smoke())))) set('finish', 'FAIL', `${script.name}: ${threw}`);
      else if (threw !== null) set('finish', 'warn', `${script.name}, written for free play, stopped (${s.finale ? 'after the finale' : `${s.writes} answers recorded, with random touches if the script got none`}): ${threw}`);
      else { await smoke();
        set('finish', s.writes || s.filled || s.finale ? 'ok' : 'FAIL', s.writes || s.filled || s.finale ? null : `${SMOKE_S} s of random touches recorded no turn`); }
    } else if (r.checks.start === 'ok') { await sleep(2500); s = await page.ev(READ); }
  } catch (e) { errors.push('sweep: ' + e.message); if (r.checks.start === '-') set('start', 'FAIL', 'not reached: ' + e.message); s = await page.ev(READ).catch(() => s); }
  // ---- judged from everything seen on the way
  set('load', errors.length ? 'FAIL' : 'ok', errors.length ? [...new Set(errors)].slice(0, 6) : null);
  const bad = [...new Set([...sounds.bad, ...(s?.decode ?? []).map((d) => 'cannot be decoded ' + d)])]; r.sounds = sounds.asked; set('audio', bad.length ? 'FAIL' : sounds.asked ? 'ok' : '-', bad.length ? bad.slice(0, 6) : null);
  if (s && !c.free) { const allowed = new Set(c.allowed), asked = (c.dir === 'sentences' ? [] : s.words ?? []) /* there it is the whole catalogue, not a round */.filter((id) => byId[id] && !allowed.has(id)), rest = (l) => l.filter((id) => !asked.includes(id)), said = rest(outside(s.played, allowed)), shown = rest(outside([...s.seen, ...s.drawn], allowed)).filter((id) => !said.includes(id));
    r.outside = { asked, said, shown }; r.heard = s.played.length; r.words = s.words;
    if (r.checks.start === 'ok') set('words', asked.length + said.length + shown.length ? 'FAIL' : s.words || s.played.length ? 'ok' : '-', [asked.length && `asked: ${asked.join(', ')}`, said.length && `said: ${said.join(', ')}`, shown.length && `shown: ${shown.join(', ')}`].filter(Boolean)); }
  r.pass = !GATE.some((k) => r.checks[k] === 'FAIL');
  if (CHECKS.some((k) => k !== 'words' && r.checks[k] === 'FAIL')) try { const f = path.join(OUT, `pack-sweep-${c.pack.replace(/\W+/g, '-')}-${c.game.replace(':', '-')}.png`); fs.writeFileSync(f, await png()); r.picture = f; } catch {}
  await page.close(); r.secs = Math.round((Date.now() - t0) / 1000); return r;
}
/** One flat colour, over the middle of the screen: the page decodes its own screenshot, so WebGL counts too. */
async function flat(page) { const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
  return page.ev(`(async () => { const b = await createImageBitmap(await (await fetch('data:image/png;base64,${data}')).blob()), c = new OffscreenCanvas(43, 93), x = c.getContext('2d'); x.drawImage(b, 0, 0, 43, 93); const d = x.getImageData(4, 12, 35, 75).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i++) if (i % 4 !== 3) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } const n = new Set(); for (let i = 0; i < d.length; i += 4) n.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); return n.size < 4; })()`); }

// ---------------------------------------------------------------- the run
const results = [], startedAt = new Date().toISOString(), cell = (r) => (r.pass ? (CHECKS.some((k) => ['FAIL', 'warn'].includes(r.checks[k])) ? 'pass*' : 'pass') : CHECKS.filter((k) => GATE.includes(k) && r.checks[k] === 'FAIL').join('+'));
function save() {
  const games = [...new Set(cells.map((c) => c.game))], packs = [...new Set(cells.map((c) => c.pack))], at = new Map(results.map((r) => [r.pack + '|' + r.game, r])), wanted = new Set(cells.map((c) => c.pack + '|' + c.game));
  const count = Object.fromEntries(CHECKS.map((k) => [k, Object.fromEntries(['ok', 'FAIL', 'warn', '-'].map((v) => [v, results.filter((r) => r.checks[k] === v).length]))]));
  fs.writeFileSync(file('json'), JSON.stringify({ base: BASE, startedAt, depth: DEPTH, gate: GATE, planned: cells.length, done: results.length, passed: results.filter((r) => r.pass).length, count, results }, null, 1));
  const table = `| pack | ${games.join(' | ')} |\n|---|${games.map(() => '---').join('|')}|\n` + packs.map((p) => `| ${p} | ${games.map((g) => { const r = at.get(p + '|' + g); return r ? cell(r) : wanted.has(p + '|' + g) ? '?' : ''; }).join(' | ')} |`).join('\n');
  const bad = results.filter((r) => Object.keys(r.why).length).map((r) => `- **${r.pack} × ${r.game}** (${r.via}, level ${r.level ?? '-'}) ${r.url}\n` + Object.entries(r.why).flatMap(([k, l]) => l.map((t) => `  - ${k} ${r.checks[k]}: ${t}`)).join('\n')).join('\n');
  fs.writeFileSync(file('md'), `${results.length} of ${cells.length} pages, ${results.filter((r) => r.pass).length} pass. DEPTH=${DEPTH}, gate ${GATE.join(', ')}. A cell names the checks that failed; pass* has a warning or a failure that is not gated; empty: the game takes none of the pack.\n\n${table}\n\n${bad}\n`);
  return { table, count };
}
const todo = cells.map((c, i) => [c, i]);
async function worker(j) {
  let chrome = null; try { while (todo.length) { const [c, i] = todo.shift(); let r;
    for (let go = 0; go < 2; go++) { try { if (!chrome || chrome.dead) chrome = await openChrome(PORT + j, JOBS); r = await visit(chrome, c, i); if (!chrome.dead) break; } catch (e) { r = { pack: c.pack, game: c.game, via: c.via, url: urlOf(c, i), checks: Object.fromEntries(CHECKS.map((k) => [k, k === 'load' ? 'FAIL' : '-'])), why: { load: ['sweep: ' + e.message] }, pass: false }; await chrome?.close(); chrome = null; } } // a browser that died is no fault of the game: once more, in a new one
    results.push(r); save(); console.log(`${r.pass ? 'PASS' : 'FAIL'} ${String(results.length).padStart(3)}/${cells.length} ${c.pack} × ${c.game} [${CHECKS.map((k) => `${k} ${r.checks[k]}`).join(', ')}] ${r.secs ?? '?'} s${Object.entries(r.why).map(([k, l]) => `\n       ${k}: ${l.join('\n         ')}`).join('')}`); } } finally { await chrome?.close(); }
}
await Promise.all(Array.from({ length: Math.min(JOBS, cells.length) }, (_, j) => worker(j)));
const { table, count } = save(); console.log('\n' + table + '\n'); for (const k of CHECKS) console.log(`${k.padEnd(7)} ${Object.entries(count[k]).filter(([, n]) => n).map(([v, n]) => `${v} ${n}`).join(', ')}${GATE.includes(k) ? '' : '  (not gated)'}`);
const failed = results.filter((r) => !r.pass).length; console.log(`${results.length - failed}/${results.length} pass   ${file('json')}   ${file('md')}`); process.exit(failed ? 1 : 0);

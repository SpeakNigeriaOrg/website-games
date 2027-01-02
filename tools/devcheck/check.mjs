// Loads a dev game in real headless Chrome at phone size, taps the start button, optionally runs a
// scripted play-through, saves screenshots, and fails on any console error or uncaught exception.
//
//   node tools/devcheck/serve.mjs dev/games 8000            (from the repo root)
//   node tools/devcheck/check.mjs river [script.js] [--landscape]
//
// script.js (optional) is evaluated in the page after start; it may be async and return a summary
// string. It can call `window.__shot(name)` to request a screenshot, which this tool saves as
// tools/devcheck/out/<game>-<name>.png. A final screenshot is always saved as <game>-end.png.
//
// A script that only makes sense on one opening of the page says so on lines of its own, and is then opened that way:
//   // @query mode=ask&as=100             used when no --query= is given (an empty --query= opens the page bare)
//   // @chrome --deny-permission-prompts  Chrome switches added to CHROME_ARGS, | between them
//   // @realtime                        never in fast mode: what it checks depends on real durations or real sound
// Fast mode: SPEED=25 (or --fast) moves the page's own clock up to that many times faster than the wall clock (fast.js says how). Every wait
//   in the script and every limit still means page time. Never used for scripts marked @realtime, those named *_feel, *_flip or *_idle, those that
//   give Chrome a microphone, or with FEEL, PROBE or SLOW: those run in real time whatever SPEED says. run_all.mjs runs every script.
// Pages are drawn by the graphics card when Chrome can use it, else in software; which one is printed. SOFTWARE=1 forces software.
// LIMIT=1200 is the longest a script may run, in seconds. A script that never ends fails then, and Chrome is closed.
//
// Game feel (see dev/games/README.md, "Game feel: what we measure"; tools/devcheck/feel_all.mjs runs every game):
//   FEEL=1         measure the play-through from the start tap: time to first possible input, time to first success,
//                  touch-to-response time, share of time locked, median and longest wait, decisions per minute, round
//                  length. Prints a readable line and a `feeljson` line.
//   FEEL_GATE=1    (with FEEL) fail the run when the game is over budget; FEEL_GATE="first=3,median=1,longest=3,success=15"
//                  sets the limits in seconds.
//                  It also prints a `handjson` line: the share of the round with nothing for the hand to do, and real
//                  decisions per minute (exact in games that call shell.decision(), else a range). Definitions: measure.mjs, handSource.
//   TARGETS=1      record the size of everything touchable during the run, in px and in millimetres (`targetsjson` line);
//                  the standard is section 8.2 of plan/spec/game-design.md. TARGETS_GATE=15 fails the run when an answer is
//                  under that many millimetres. round_measures.mjs runs both for every game.
//   PROBE=1        no play script: one real touch (held HOLD ms, default 120) on the first choice once input opens;
//                  reports the time from touch-down to the first visible or audible response.
//   window.__touch([[x, y], ...]) in a script: a real finger goes down, along the points and up (a promise)
//   REDUCED=1      emulate prefers-reduced-motion: reduce.
//   MEDIA=<address> recordings and pictures come from there, as with ?media=<address> (engine/media.js), without touching the page's query.
//                  An address made by tools/kit/publish.mjs --to and served by tools/kit/media_server.mjs, e.g. http://localhost:8001/suite
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { HAND_READ, SIZES, TARGETS_SRC, handSource, liveSource, pxPerMm } from './measure.mjs';

const [game, scriptPath] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const landscape = process.argv.includes('--landscape');
// --query=<query string> opens the game with it (e.g. a learning-path step: path=..&focus=..&level=1).
// Without it, the one the script asks for (see the top).
const script = scriptPath ? fs.readFileSync(scriptPath, 'utf8') : '';
const asks = (what) => script.match(new RegExp(`^// @${what} +(\\S+)[ \\t]*$`, 'm'))?.[1] ?? '';
const QUERY = process.argv.find((a) => a.startsWith('--query='))?.slice(8) ?? asks('query');
const REALTIME = /^\/\/ @realtime\b/m.test(script) || /_(feel|flip|idle)\.js$/.test(scriptPath ?? '') || /media-stream/.test(asks('chrome')) || ['FEEL', 'PROBE', 'SLOW'].some((k) => process.env[k]);
const SPEED = REALTIME ? 1 : +(process.env.SPEED || (process.argv.includes('--fast') ? 25 : 1)), FAST = SPEED > 1;
const SWITCHES = [...new Set([...(process.env.CHROME_ARGS ?? '').split('|'), ...asks('chrome').split('|')])].filter(Boolean);
const LIMIT = +(process.env.LIMIT || 1200);
const TAG = process.argv.find((a) => a.startsWith('--tag='))?.slice(6) ?? '';
const BASE = (process.env.BASE || 'http://localhost:8000').replace(/\/$/, '');
const CHROME = process.env.CHROME_PATH || { darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }[process.platform] || 'google-chrome';
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'out');
fs.mkdirSync(path.dirname(path.join(OUT, game)), { recursive: true }); // a page may be a folder down (films/tones)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// SIZE=360x640 for another screen (a small, cheap phone)
// EVERY=3 also takes a picture every three seconds while the script plays (<game>-at001.png ...), to look at the layout of a game in the middle of a round
const [w, h] = process.env.SIZE ? process.env.SIZE.split('x').map(Number) : landscape ? [932, 430] : [430, 932];

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'devcheck-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--mute-audio',
  '--enable-unsafe-swiftshader', ...(process.env.SOFTWARE ? ['--disable-gpu'] : process.platform === 'darwin' ? ['--use-angle=metal'] : []), // without a graphics card Chrome falls back to software
  ...(FAST ? ['--disable-frame-rate-limit', '--disable-gpu-vsync', '--disable-smooth-scrolling', '--disable-audio-output'] : []),
  '--autoplay-policy=no-user-gesture-required', `--window-size=${w},${h}`, ...SWITCHES, 'about:blank'], { stdio: 'ignore' });
const tidy = () => { chrome.kill('SIGKILL'); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch {} };
process.on('exit', tidy);
// Stopped from outside (a time limit, Ctrl-C): do not leave Chrome running.
for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP', 'SIGALRM']) process.on(s, () => { console.log(`FAIL\n  stopped by ${s}`); process.exit(1); });

let wsUrl;
for (let i = 0; i < 360 && !wsUrl; i++) { // a machine short of memory has taken 40 s
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {}
  if (!wsUrl) await sleep(250);
}
if (!wsUrl) { throw new Error('Chrome did not expose a debug target'); }
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map();
const errors = [];
const shots = [];
const bursts = [], taking = [], asked = new Map();
let loaded = () => {}; const load = new Promise((r) => { loaded = r; });
// A flipbook: frames every `every` ms for `ms` ms, tiled into one contact sheet (<game>-<tag>-<name>-flip.png),
// so a reviewer can see motion (does the character move, does progress show) that one screenshot cannot.
async function burst(name, ms = '3000', every = '250') {
  const frames = [], t0 = Date.now();
  while (Date.now() - t0 < +ms) {
    const t = Date.now();
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    frames.push(data);
    await sleep(Math.max(0, +every - (Date.now() - t)));
  }
  if (FAST) await ev('__fast.real(false)'); // (the page went into real time by itself when it asked: a flipbook is of real motion)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flip-'));
  frames.forEach((d, i) => fs.writeFileSync(path.join(dir, `f${String(i).padStart(2, '0')}.png`), Buffer.from(d, 'base64')));
  const cols = Math.min(6, frames.length), rows = Math.ceil(frames.length / cols);
  const file = path.join(OUT, `${game}${TAG ? '-' + TAG : ''}-${name}-flip.png`);
  const res = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, 'f%02d.png'), '-vf', `scale=200:-1,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', file]);
  if (res.status !== 0) console.log('  flipbook failed: ' + String(res.stderr || res.error));
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('  flipbook ' + file + ' (' + frames.length + ' frames, ' + every + ' ms apart)');
}
/** A real finger, for a play script: await __touch([[x, y], …]) goes down at the first point, through the others, and up. */
async function touch(points) {
  await send('Emulation.setTouchEmulationEnabled', { enabled: true }); const at = ([x, y]) => [{ x, y, id: 1 }];
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(points[0]) }); await sleep(50); for (const p of points.slice(1)) { await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(p) }); await sleep(20); }
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await ev('window.__touched()');
}
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push('uncaught: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled') {
    const text = m.params.args.map((a) => a.value ?? a.description).join(' ');
    if (m.params.type === 'error') errors.push('console.error: ' + text);
    else if (text.startsWith('__shot:')) { if (FAST) taking.push(shot(text.slice(7)).then(() => ev('__fast.go()')).catch((e) => errors.push('screenshot: ' + e.message))); else shots.push(text.slice(7)); } // fast: the page's clock waits for the picture
    else if (text.startsWith('__touch:')) touch(JSON.parse(text.slice(8))).catch((e) => errors.push('touch: ' + e.message));
    else if (text.startsWith('__burst:')) bursts.push(burst(...text.slice(8).split(':')));
    else if (text.startsWith('[feel]')) feelLocks.push(text);
    else console.log('  [page] ' + text);
  }
  if (m.method === 'Page.loadEventFired') loaded();
  if (m.method === 'Network.requestWillBeSent' && !m.params.request.url.startsWith('data:')) asked.set(m.params.requestId, Date.now());
  if (m.method === 'Network.loadingFinished' || m.method === 'Network.loadingFailed') asked.delete(m.params.requestId);
  if (m.method === 'Runtime.bindingCalled') { for (const [id, t] of asked) if (Date.now() - t > 8000) asked.delete(id); send('Runtime.evaluate', { expression: `__fast.pong(${asked.size})`, contextId: m.params.executionContextId }).catch(() => {}); } // fast.js asks what is still being loaded
  if (m.method === 'Network.loadingFailed' && !m.params.canceled) errors.push('load failed: ' + m.params.errorText);
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !m.params.response.url.endsWith('/favicon.ico')) errors.push(`HTTP ${m.params.response.status}: ${m.params.response.url}`);
});
const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
/** Waits in page time (the same as real time, except in fast mode). */
const rest = (ms) => (FAST ? ev(`__fast.rest(${ms})`) : sleep(ms));
async function shot(name) {
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  const file = path.join(OUT, `${game}${TAG ? '-' + TAG : ''}-${name}.png`);
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  console.log('  screenshot ' + file);
}

// ---------------------------------------------------------------- game feel
// Installed in the page before the start tap. Everything is measured from that tap.
// - first input: the first moment input is open: the first time the `locked` class leaves <body>, or (answerable
//   prompts never set it) the first time the ear starts listening while <body> is not locked. Games that use neither
//   report null.
// - first success: the first filled slot of the progress strip; `firstTurn` is the first write to the word memory
//   (a finished turn, clean or not), for games with no strip.
// - waits: every stretch of lock after input first opened, lock to unlock (the opening prompt is "first input", not
//   a wait). A robot answers the instant it may, so these are a floor on what a child waits.
// - decisions: locks that began while input was open (an answer taken, or a replay); `turns` counts memory writes.
// - response: after each pointerdown the page receives, the time to the first DOM change or sound start, read at the
//   next frame. Play scripts that call the game's own functions send no pointerdown: PROBE=1 measures a real touch.
const FEEL_SRC = `(() => {
  const now = () => performance.now(), body = document.body, on = () => body.classList.contains('locked');
  const F = window.__feel = { t0: now(), lockedMs: 0, since: null, firstInput: null, firstSuccess: null, firstTurn: null, finale: null, waits: [], turns: 0,
    touches: [], pending: null, sounds: 0, over: 0, buffered: 0 };
  const openInput = (n) => { F.firstInput ??= n - F.t0; };
  new MutationObserver(() => { const n = now();
    if (on()) { F.since ??= n; }
    else if (F.since !== null) { if (F.finale === null) { F.lockedMs += n - F.since; if (F.firstInput !== null) F.waits.push(n - F.since); } F.since = null; openInput(n); }
  }).observe(body, { attributes: true, attributeFilter: ['class'] });
  const respond = (what) => { const p = F.pending; if (!p || p.what) return; p.what = what; const m = now(); requestAnimationFrame(() => { p.ms = now() - p.t; p.raw = m - p.t; p.beforeUp = p.up === null; F.pending = null; }); };
  new MutationObserver((list) => { const n = now();
    if (F.firstInput === null && !on() && document.querySelector('.ear.listening')) openInput(n);
    if (F.firstSuccess === null && document.querySelector('.progress-strip .slot.filled')) F.firstSuccess = n - F.t0;
    if (F.finale === null && document.querySelector('.finale')) { F.finale = n - F.t0; if (F.since !== null) { F.lockedMs += n - F.since; } }
    if (F.pending && list.some((m) => !(m.target.closest && m.target.closest('.start-overlay')))) respond('dom');
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'src', 'hidden'], childList: true, subtree: true });
  addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('.start-overlay')) return; const p = { t: now(), up: null, what: null, ms: null, raw: null, real: e.isTrusted, on: (e.target.className && String(e.target.className.baseVal ?? e.target.className).split(' ')[0]) || e.target.tagName, locked: on() }; F.touches.push(p); F.pending = p; }, true);
  addEventListener('pointerup', () => { const p = F.touches.at(-1); if (p && p.up === null) p.up = now() - p.t; }, true);
  const start = AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start = function (...a) { F.sounds++; respond('sound'); return start.apply(this, a); };
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { if (k === 'yo-games-memory-v1') { F.turns++; F.firstTurn ??= now() - F.t0; } return set.call(this, k, v); };
  return true; })()`;
const FEEL_READ = `(() => { const F = window.__feel, n = performance.now(), end = F.finale ?? n - F.t0;
  if (F.finale === null && F.since !== null) F.lockedMs += n - F.since;
  const med = (a) => { a = [...a].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; }, r = (ms) => (ms === null || ms === undefined ? null : Math.round(ms) / 1000);
  const seen = F.touches.filter((t) => t.ms !== null), locks = window.__feelLocks;
  return { firstInput: r(F.firstInput), firstSuccess: r(F.firstSuccess), firstTurn: r(F.firstTurn), round: r(F.finale), finished: F.finale !== null, measured: r(end),
    lockedShare: Math.round(100 * F.lockedMs / end), waits: F.waits.length, medianWait: r(med(F.waits)), longestWait: r(F.waits.length ? Math.max(...F.waits) : null),
    decisions: F.waits.length, decisionsPerMin: Math.round(F.waits.length / (end / 60000) * 10) / 10, turns: F.turns, turnsPerMin: Math.round(F.turns / (end / 60000) * 10) / 10,
    touches: F.touches.length, responded: seen.length, medianResponseMs: seen.length ? Math.round(med(seen.map((t) => t.ms))) : null, slowestResponseMs: seen.length ? Math.round(Math.max(...seen.map((t) => t.ms))) : null,
    deadTouches: F.touches.filter((t) => t.ms === null && !t.locked).length, lockedTouches: F.touches.filter((t) => t.locked).length, sounds: F.sounds,
    overBudget: locks ? locks.over : null, buffered: locks ? locks.buffered : null, probe: F.touches.filter((t) => t.real).map((t) => ({ on: t.on, ms: t.ms === null ? null : Math.round(t.ms), rawMs: t.raw === null ? null : Math.round(t.raw), what: t.what, heldMs: t.up === null ? null : Math.round(t.up), beforeRelease: t.beforeUp ?? null, locked: t.locked })) }; })()`;
const GATE = process.env.FEEL_GATE ? { first: 3, success: 15, median: 1, longest: 3, ...Object.fromEntries((process.env.FEEL_GATE.match(/[a-z]+=[\d.]+/g) ?? []).map((p) => { const [k, v] = p.split('='); return [k, +v]; })) } : null;
const feelLine = (f) => `first input ${f.firstInput ?? '?'}s, first success ${f.firstSuccess ?? f.firstTurn ?? '?'}s, locked ${f.lockedShare}%, waits ${f.waits} median ${f.medianWait ?? '-'}s longest ${f.longestWait ?? '-'}s, ` +
  `decisions/min ${f.decisionsPerMin} (turns/min ${f.turnsPerMin}), round ${f.round ?? 'unfinished'}s` + (f.responded ? `, touch to response median ${f.medianResponseMs} ms (${f.responded} of ${f.touches} touches)` : '') + (f.overBudget ? `, ${f.overBudget} locks over budget` : '');
const feelLocks = []; // the engine's dev warnings ("[feel] ..."): summarised, not printed one by one

let failed = false;
try {
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
  if (process.env.REDUCED) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (process.env.SLOW) await send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW }); // SLOW=6: about a cheap phone's processor
  const card = await ev(`(() => { const g = document.createElement('canvas').getContext('webgl'), e = g?.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'no WebGL'; })()`);
  console.log(`  drawn by ${/swiftshader|llvmpipe|no webgl/i.test(card) ? 'software' : 'the graphics card'} (${card}); ${FAST ? `fast: page time up to ${SPEED} times real time` : 'real time'}`);
  if (FAST) { await send('Runtime.addBinding', { name: '__ping' }); await send('Animation.enable'); await send('Animation.setPlaybackRate', { playbackRate: 0 }); await send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(new URL('./fast.js', import.meta.url), 'utf8').replace('__CFG__', () => JSON.stringify({ speed: SPEED, first: 2500 })) }); }
  if (process.env.MEDIA) await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { sessionStorage.setItem('sn-media', ${JSON.stringify(process.env.MEDIA)}); } catch {}` });
  await send('Page.navigate', { url: `${BASE}/${game}/${QUERY ? '?' + QUERY : ''}` });
  if (FAST) { await Promise.race([load, sleep(30000)]); const up = () => ev('__fast.isOpen || new Promise((r) => { __fast.open = r; })'); await up().catch(up); } else await sleep(2500); // a page may send itself on to another
  await shot('start');
  await ev(`window.__touch = (p) => new Promise((r) => { window.__touched = r; console.log('__touch:' + JSON.stringify(p)); }); window.__burst = (n, ms = 3000, every = 250) => { ${FAST ? '__fast.real(true);' : ''} console.log('__burst:' + n + ':' + ms + ':' + every); }; window.__shot = (n) => { ${FAST ? '__fast.hold();' : ''} console.log('__shot:' + n); }; ${process.env.FEEL || process.env.PROBE ? FEEL_SRC + ';' : ''} ${process.env.FEEL || process.env.TARGETS ? liveSource(game) + ';' : ''} ${process.env.FEEL ? handSource(game) + ';' : ''} ${process.env.TARGETS ? TARGETS_SRC + ';' : ''} document.querySelector('.start-btn')?.click(); true`);
  if (process.env.PROBE) {
    // one real touch on the first choice, as soon as input is open (or after 9 s for games that never say so)
    await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    for (let i = 0; i < 90 && !(await ev(`window.__feel.firstInput !== null && !document.body.classList.contains('locked')`)); i++) await sleep(100);
    await sleep(350);
    const at = await ev(`(() => { const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 20 && r.height > 20 && s.visibility !== 'hidden' && +s.opacity > 0.05 && s.pointerEvents !== 'none' && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
      const c = [...document.querySelectorAll('[data-choice]')].filter(vis); const t = c[0] ?? [...document.querySelectorAll('body *')].filter((e) => e.__tap && vis(e))[0];
      if (!t) return null; const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return { x, y, on: String(t.className.baseVal ?? t.className), hit: t.contains(document.elementFromPoint(x, y)) }; })()`);
    if (!at) console.log('  probe: no choice found to touch');
    else {
      const pt = [{ x: Math.round(at.x), y: Math.round(at.y), id: 1 }];
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt });
      await sleep(+(process.env.HOLD || 120));
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(900);
      const f = await ev(FEEL_READ), p = f.probe[0];
      console.log('  probe ' + (p ? `touch on .${at.on.split(' ')[0]} held ${p.heldMs} ms: ` + (p.ms === null ? 'no response seen in 0.9 s' : `${p.what} response ${p.ms} ms after touch-down (${p.beforeRelease ? 'before' : 'after'} release)`) + (p.locked ? ' [input was locked]' : '') : 'the page received no pointerdown'));
      console.log('  probejson ' + JSON.stringify({ game, firstInput: f.firstInput, target: at.on, covered: !at.hit, ...(p ?? {}) }));
    }
  }
  await rest(process.env.PROBE ? 300 : 3000);
  if (scriptPath) {
    const watcher = setInterval(async () => { while (shots.length) await shot(shots.shift()); }, 200);
    let nth = 0, busy = false; const often = process.env.EVERY ? setInterval(async () => { if (busy) return; busy = true; await shot(`at${String(++nth).padStart(3, '0')}`).catch(() => {}); busy = false; }, process.env.EVERY * 1000) : 0;
    let limit;
    const result = await Promise.race([ev(`(async () => { ${FAST ? '__fast.go(); try {' : ''} ${script}\n ${FAST ? '} finally { __fast.hold(); }' : ''} })()`), new Promise((_, no) => { limit = setTimeout(() => no(new Error(`the script had not ended after ${LIMIT} s`)), LIMIT * 1000); })]).finally(() => clearTimeout(limit));
    if (process.env.FEEL) {
      const f = await ev(FEEL_READ);
      console.log('  feel ' + feelLine(f));
      console.log('  feeljson ' + JSON.stringify({ game, tag: TAG, size: `${w}x${h}`, slow: +process.env.SLOW || 1, ...f, probe: undefined }));
      const hand = await ev(HAND_READ), per = hand.realDecisionsPerMin !== null ? `${hand.realDecisionsPerMin} (declared)` : hand.decisionsLow === null ? 'unknown' : `${hand.decisionsLow} to ${hand.decisionsHigh} (estimate)`;
      console.log(`  hand: nothing to do ${hand.nothingShare}% of the round${hand.nothingExact ? ' (declared)' : ''} (locked ${hand.nothingLocked}%, nothing touchable ${hand.nothingEmpty}%, before input opened ${hand.nothingBefore}%), real decisions a minute ${per}`);
      console.log('  handjson ' + JSON.stringify({ game, tag: TAG, finished: f.finished, measured: f.measured, ...hand }));
      if (GATE) {
        const over = [];
        if (f.firstInput === null || f.firstInput > GATE.first) over.push(`first input ${f.firstInput ?? 'never'}s > ${GATE.first}s`);
        if ((f.firstSuccess ?? f.firstTurn) === null || (f.firstSuccess ?? f.firstTurn) > GATE.success) over.push(`first success ${f.firstSuccess ?? f.firstTurn ?? 'never'}s > ${GATE.success}s`);
        if (f.medianWait > GATE.median) over.push(`median wait ${f.medianWait}s > ${GATE.median}s`);
        if (f.longestWait > GATE.longest) over.push(`longest wait ${f.longestWait}s > ${GATE.longest}s`);
        if (over.length) errors.push('feel gate: ' + over.join('; '));
      }
    }
    if (process.env.TARGETS) {
      const t = await ev('window.__targets'), k = pxPerMm(w), mm = (box) => +(Math.min(...box) / k).toFixed(1);
      const kinds = Object.values(t.kinds).map((q) => ({ ...q, mm: mm(q.small), mmLarge: mm(q.large) }));
      for (const q of kinds) console.log(`  size ${q.role} .${q.kind}${q.label ? ' (' + q.label + ')' : ''}: smallest ${q.small.join('x')} px = ${q.mm} mm, largest ${q.large.join('x')} px`);
      console.log('  targetsjson ' + JSON.stringify({ game, size: `${w}x${h}`, pxPerMm: k, gapPx: t.gap, gapMm: t.gap === null ? null : +(t.gap / k).toFixed(1), kinds }));
      if (process.env.TARGETS_GATE) for (const q of kinds) { const least = q.role === 'shell' ? SIZES.shell : +process.env.TARGETS_GATE; if (q.role !== 'other' && q.mm < least) errors.push(`target size: .${q.kind} is ${q.mm} mm, under ${least}`); }
    }
    clearInterval(often); clearInterval(watcher);
    while (shots.length) await shot(shots.shift());
    await Promise.all(bursts); await Promise.all(taking);
    console.log('  script result: ' + JSON.stringify(result));
  } else {
    await rest(4000);
  }
  if (FAST) { const f = await ev(`({ ...__fast.stats, page: __fast.V() / 1000 })`).catch(() => null); if (process.env.DEBUG) console.log(JSON.stringify(f)); if (f) console.log(`  fast: ${f.page.toFixed(0)} s of page time in ${process.uptime().toFixed(0)} s, ${Math.round(100 * f.loading / f.steps)}% of it loading`); }
  if (feelLocks.length) console.log(`  feel: ${feelLocks.length} lock${feelLocks.length > 1 ? 's' : ''} over budget, longest ${Math.max(...feelLocks.map((t) => +(t.match(/locked ([\d.]+) s/)?.[1] ?? 0))).toFixed(1)} s` + (process.env.FEEL ? '' : ' (FEEL=1 for the full measurement)'));
  await shot('end');
} catch (e) {
  errors.push('check: ' + e.message);
} finally {
  if (errors.length) { failed = true; console.log('FAIL\n  ' + errors.join('\n  ')); } else console.log('PASS (no console errors)');
  ws.close();
  process.exit(failed ? 1 : 0);
}

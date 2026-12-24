// Does a device that HOLDS one build still play offline after a second build is deployed? (Added in review.)
//
//   node tools/light/updatecheck.mjs --a <build 1> --b <build 2> [--game river] [--port 8023]
//
// Build 2 must differ from build 1 in its file names (e.g. build.mjs --ssim 0.97 renames every text file).
// In one browser profile, headless Chrome, no throttling:
//   1. build 1 is served; the game is opened, started and held; the server is killed; the game must play offline.
//   2. build 2 is served; the game is opened and left 4 s WITHOUT being held (a short visit: the worker updates, the
//      page is revalidated); the server is killed; the game must still play offline.   <- the case that broke
//   3. build 2 is served; the game is opened and held; the server is killed; the game must play offline and the page
//      must now be build 2's.
// "Play" = the start button appears, is tapped, and the game's devcheck play script runs to its end with no failed
// request, console error or uncaught exception on the page.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname), REPO = path.resolve(HERE, '..', '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const A = path.resolve(arg('a')), B = path.resolve(arg('b')), GAME = arg('game', 'river'), PORT = +arg('port', '8023');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let server = null;
async function serve(root) {
  server = spawn(process.execPath, [path.join(HERE, 'serve.mjs'), root, String(PORT)], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); return; } catch { await sleep(150); } }
  throw new Error('server did not start');
}
async function unserve() { server?.kill(); server = null; await sleep(500); }

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'light-upd-'));
const dbg = 9400 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${dbg}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
  '--disable-gpu', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--window-size=360,740', 'about:blank'], { stdio: 'ignore' });
let failed = 0;
try {
  let wsUrl;
  for (let i = 0; i < 80 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} if (!wsUrl) await sleep(250); }
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let seq = 0; const pending = new Map(), reqs = new Map(); let pageErrors = [];
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data), p = m.params;
    if (m.id && pending.has(m.id)) { const q = pending.get(m.id); pending.delete(m.id); m.error ? q.reject(new Error(JSON.stringify(m.error))) : q.resolve(m.result); return; }
    if (m.method === 'Network.requestWillBeSent') reqs.set(p.requestId, p.request.url);
    else if (m.method === 'Network.loadingFailed' && !p.canceled && !(reqs.get(p.requestId) || '').endsWith('favicon.ico')) pageErrors.push(`failed ${p.errorText} ${reqs.get(p.requestId)}`);
    else if (m.method === 'Runtime.exceptionThrown') pageErrors.push('uncaught: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 200));
    else if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') pageErrors.push('console.error: ' + p.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200));
  });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
  const url = `http://localhost:${PORT}/${GAME}/`;
  const open = async () => {
    await send('Page.navigate', { url: 'about:blank' }); await sleep(300);
    const t0 = Date.now(); await send('Page.navigate', { url });
    for (; Date.now() - t0 < 10000; await sleep(100)) if (await ev(`!!document.querySelector('.start-btn')`).catch(() => false)) return true;
    return false;
  };
  const appJs = () => ev(`[...document.querySelectorAll('link[rel=modulepreload]')].map((l) => l.getAttribute('href')).find((h) => /app\\./.test(h)) || document.querySelector('script[type=module]')?.getAttribute('src') || ''`);
  const hold = async () => {
    await ev(`new Promise((r) => { const go = () => (window.__light && window.__light.hold ? (window.__light.hold(), r()) : setTimeout(go, 100)); go(); })`);
    for (let t0 = Date.now(); Date.now() - t0 < 180000; await sleep(200)) { const st = await ev(`window.__light.states`); if (st.failed) return 'failed: ' + (await ev(`window.__light.offline.error`)); if (st['shell-ready'] || st['shell-failed'] || st.lite) return st.ready ? 'ready' : 'lite'; }
    return 'timeout';
  };
  const offlinePlay = async (label) => {
    await unserve(); pageErrors = [];
    let result;
    try {
      if (!(await open())) throw new Error('no start button: the page did not load');
      const page = await appJs();
      await ev(`window.__shot = () => {}; window.__burst = () => {}; document.querySelector('.start-btn').click()`);
      await sleep(3000);
      const script = fs.readFileSync(path.join(REPO, 'tools', 'devcheck', 'plays', GAME + '.js'), 'utf8');
      result = await Promise.race([ev(`(async () => { ${script} })()`), sleep(200000).then(() => { throw new Error('play script: no end after 200 s'); })]);
      await sleep(500);
      result = `${pageErrors.length ? 'NO' : 'PLAYED'} (${String(result).slice(0, 80)}) page=${page}`;
    } catch (err) { result = 'NO: ' + err.message.slice(0, 200); }
    const ok = result.startsWith('PLAYED'); if (!ok) failed++;
    console.log(`${label}: ${result}${pageErrors.length ? ' | ' + pageErrors.slice(0, 3).join('; ') : ''}`);
    return result;
  };

  await serve(A);
  if (!(await open())) throw new Error('build 1 did not load');
  await ev(`document.querySelector('.start-btn').click()`); await sleep(1500);
  console.log('1. build 1 held:', await hold());
  const r1 = await offlinePlay('1. offline on build 1');

  await serve(B);
  await open(); await sleep(4000); // a short online visit to the new build, no hold
  const r2 = await offlinePlay('2. offline after a short visit to build 2 (not held)');

  await serve(B);
  await open(); await ev(`document.querySelector('.start-btn').click()`); await sleep(1500);
  console.log('3. build 2 held:', await hold());
  const r3 = await offlinePlay('3. offline on build 2');
  const pageOf = (r) => /page=(\S*)/.exec(r)?.[1];
  if (pageOf(r1) === pageOf(r3)) { failed++; console.log('3. FAILED: the page is still build 1 after holding build 2'); }
  else console.log(`3. the page moved from ${pageOf(r1)} to ${pageOf(r3)}`);
  const files = await ev(`caches.open('light-files-v1').then((c) => c.keys()).then((k) => k.length)`).catch(() => null);
  console.log(`files held at the end: ${files} (old build's files are only swept when a worker next activates)`);
  ws.close();
} catch (e) { failed++; console.log('FAILED: ' + e.message); } finally {
  await unserve(); chrome.kill(); await sleep(300); fs.rmSync(profile, { recursive: true, force: true });
}
console.log(failed ? `FAIL (${failed})` : 'PASS');
process.exit(failed ? 1 : 0);

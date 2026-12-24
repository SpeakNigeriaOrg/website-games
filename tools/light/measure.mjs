// Measures one game on a slow connection, before (dev/games as Cloudflare Pages serves it today) and after (the light
// build), in real headless Chrome. No real phone is involved: the network is Chrome's emulation, the processor is this
// computer slowed down, and WebGL is software-rendered.
//
//   node tools/light/measure.mjs --dist <light-dist> [--games river,theatre,flyer,okada,cook] [--nets 400k,1600k]
//        [--variants before,after] [--out results.jsonl] [--cpu 4] [--shots <dir>]
//
// It starts its own two servers (tools/light/serve.mjs): 8022 = dev/games with today's cache policy, 8021 = the build.
// For each game, variant and network, in one fresh browser profile:
//   cold     first visit ever. Times from navigation: start button on screen; every pre-start request finished;
//            then the start tap and the time until downloads stop. Bytes and requests are what crossed the network
//            (`net`: the page's direct requests plus the service worker's).
//   hold     (after only) the service worker fetching the rest of the game for offline play: time, bytes.
//   repeat   the same page opened again in the same profile.
//   offline  the server is KILLED (not emulated), the page opened again, the start button tapped and the game's own
//            play script (tools/devcheck/plays/<game>.js) run to the end. Done on the fastest network of the list only.
// "Playable" is the sum (pre-start assets in) + (after the tap, until downloads stop): what a child who taps the
// moment the button is honest would wait in all.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname), REPO = path.resolve(HERE, '..', '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const DIST = path.resolve(arg('dist'));
const GAMES = arg('games', 'river,theatre,flyer,okada,cook').split(',');
const NETS = arg('nets', '400k,1600k').split(',');
const VARIANTS = arg('variants', 'before,after').split(',');
const OUTFILE = arg('out', path.join(DIST, '..', 'light-measure.jsonl'));
const SHOTS = arg('shots', null);
const CPU = +arg('cpu', '4');
// --mp3: (added in review) make the page believe this browser cannot decode Opus, so the whole run (cold, hold,
// offline) takes the MP3 fallback that Safari below 17.4 would take. Chrome never takes it on its own.
const MP3 = process.argv.includes('--mp3');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// 400 kbps both ways, 400 ms round trip (the groundwork's slow case); 1.6 Mbps down, 750 kbps up, 150 ms (DevTools "Slow 4G")
const NET = { '400k': { downloadThroughput: 50000, uploadThroughput: 50000, latency: 400 }, '1600k': { downloadThroughput: 200000, uploadThroughput: 93750, latency: 150 }, none: null };
const PORTS = { before: 8022, after: 8021 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const servers = {};
async function serve(variant) {
  if (servers[variant]) return;
  const root = variant === 'before' ? path.join(REPO, 'dev', 'games') : DIST;
  servers[variant] = spawn(process.execPath, [path.join(HERE, 'serve.mjs'), root, String(PORTS[variant]), '--policy', variant === 'before' ? 'pages' : 'light'], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${PORTS[variant]}/`); return; } catch { await sleep(150); } }
  throw new Error('server did not start');
}
async function unserve(variant) { servers[variant]?.kill(); delete servers[variant]; await sleep(400); }

async function run(game, variant, netName) {
  await serve(variant);
  const base = `http://localhost:${PORTS[variant]}`, url = `${base}/${game}/`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'light-'));
  const port = 9400 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--disable-gpu', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--window-size=360,740', 'about:blank'], { stdio: 'ignore' });
  let ws;
  try {
    let wsUrl;
    for (let i = 0; i < 80 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch {} if (!wsUrl) await sleep(250); }
    ws = new WebSocket(wsUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let seq = 0; const pending = new Map(), sessions = new Map(); // sessionId -> { type, reqs: Map, done: [] }
    const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
    const errors = [], pageErrors = [];
    let net = NET[netName], cpu = CPU;
    const throttle = async (sid) => { await send('Network.emulateNetworkConditions', net ? { offline: false, ...net } : { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }, sid).catch(() => {}); };
    ws.addEventListener('message', async (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.method + JSON.stringify(m.error))) : p.resolve(m.result); return; }
      if (m.method === 'Target.attachedToTarget') {
        const sid = m.params.sessionId, type = m.params.targetInfo.type;
        sessions.set(sid, { type, reqs: new Map(), done: [] });
        // a worker is held at its first line until the throttle is on, so nothing it fetches escapes
        try { if (type === 'service_worker' || type === 'worker') { await send('Network.enable', {}, sid); await throttle(sid); } } catch {}
        send('Runtime.runIfWaitingForDebugger', {}, sid).catch(() => {});
        return;
      }
      const s = sessions.get(m.sessionId); if (!s) return;
      const p = m.params;
      if (m.method === 'Network.requestWillBeSent') s.reqs.set(p.requestId, { url: p.request.url, t: Date.now() });
      else if (m.method === 'Network.responseReceived') { const r = s.reqs.get(p.requestId); if (r) { r.status = p.response.status; r.cached = !!p.response.fromDiskCache || !!p.response.fromPrefetchCache; r.sw = !!p.response.fromServiceWorker; r.type = p.type; }
        if (p.response.status >= 400 && !p.response.url.endsWith('favicon.ico')) errors.push(`HTTP ${p.response.status} ${p.response.url}`); }
      else if (m.method === 'Network.loadingFinished') { const r = s.reqs.get(p.requestId); if (r) { s.reqs.delete(p.requestId); s.done.push({ ...r, bytes: p.encodedDataLength, end: Date.now() }); } }
      else if (m.method === 'Network.loadingFailed') { const r = s.reqs.get(p.requestId); s.reqs.delete(p.requestId); if (!p.canceled && r && !r.url.endsWith('favicon.ico')) { errors.push(`failed ${p.errorText} ${r.url}`); if (s.type === 'thepage') pageErrors.push(`failed ${p.errorText} ${r.url}`); } }
      else if (m.method === 'Runtime.exceptionThrown' && s.type === 'thepage') pageErrors.push('uncaught'), errors.push('uncaught: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 300));
      else if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error' && s.type === 'thepage') pageErrors.push('console.error'), errors.push('console.error: ' + p.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300));
    });
    await send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId: page } = await send('Target.attachToTarget', { targetId, flatten: true });
    if (!sessions.has(page)) sessions.set(page, { type: 'page', reqs: new Map(), done: [] });
    const P = sessions.get(page); P.type = 'thepage';
    const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, page); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await send('Page.enable', {}, page); await send('Runtime.enable', {}, page); await send('Network.enable', {}, page);
    if (MP3) await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('light.opus.v1', '0'); } catch (e) {}` }, page);
    await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 1, mobile: true }, page);
    const applyAll = async () => { await send('Emulation.setCPUThrottlingRate', { rate: cpu }, page); for (const [sid, s] of sessions) if (sid === page || s.type === 'service_worker') await throttle(sid); };
    await applyAll();
    const shot = async (name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); const { data } = await send('Page.captureScreenshot', { format: 'png' }, page); fs.writeFileSync(path.join(SHOTS, `${game}-${variant}-${netName}-${name}.png`), Buffer.from(data, 'base64')); };

    const workerDone = () => [...sessions.values()].filter((s) => s.type === 'service_worker').flatMap((s) => s.done);
    const wire = (list) => { const n = list.filter((r) => !r.cached && !r.sw && r.bytes > 0 && !r.url.startsWith('data:')); return { requests: n.length, bytes: n.reduce((a, r) => a + r.bytes, 0) }; };
    /** Wait until the page has had no request in flight for `quiet` ms. Returns the time the last one finished. */
    const settle = async (quiet, limit) => {
      const t0 = Date.now(); let last = Date.now();
      while (Date.now() - t0 < limit) { if (P.reqs.size) last = Date.now(); else if (Date.now() - last >= quiet) break; await sleep(50); }
      return { end: Math.max(t0, ...P.done.map((r) => r.end)), timedOut: Date.now() - t0 >= limit, inFlight: P.reqs.size };
    };
    /** One visit: navigate, wait for the start button and the pre-start downloads, tap, wait for the downloads after it. */
    const visit = async (label, limit) => {
      P.done.length = 0; P.reqs.clear(); const w0 = workerDone().length, e0 = errors.length;
      const t0 = Date.now();
      await send('Page.navigate', { url }, page);
      let button = null;
      for (; Date.now() - t0 < limit; await sleep(50)) { if (await ev(`(() => { const b = document.querySelector('.start-btn'); return !!b && b.getBoundingClientRect().width > 10; })()`).catch(() => false)) { button = Date.now() - t0; break; } }
      const pre = await settle(700, limit);
      const assets = pre.end - t0;
      await shot(label + '-ready');
      const before = wire(P.done);
      const tTap = Date.now();
      if (button !== null) await ev(`document.querySelector('.start-btn')?.click()`);
      await sleep(600);
      const post = await settle(1500, limit);
      const afterTap = Math.max(0, post.end - tTap);
      const all = wire(P.done);
      await shot(label + '-playing');
      // once the worker controls the page (from the first load on), the page's requests go through it: what crossed
      // the network is the page's own direct requests PLUS the worker's. `net` is that sum; quote it, not `total`.
      const workerNet = wire(workerDone().slice(w0));
      return { button, assets, afterTap, playable: assets + afterTap, timedOut: pre.timedOut || post.timedOut, beforeTap: before, total: all,
        net: { requests: all.requests + workerNet.requests, bytes: all.bytes + workerNet.bytes },
        fromWorkerCache: P.done.filter((r) => r.sw).length, fromHttpCache: P.done.filter((r) => r.cached).length, workerNet, errors: errors.slice(e0) };
    };

    const out = { game, variant, net: netName, cpu, mp3: MP3, at: new Date().toISOString() };
    const clipCount = () => { const all = [...sessions.values()].flatMap((s) => s.done).filter((r) => !r.cached && !r.sw && r.bytes > 0); return { webm: all.filter((r) => /\.webm$/.test(r.url)).length, mp3: all.filter((r) => /\.mp3$/.test(r.url)).length }; };
    out.cold = await visit('cold', 240000);
    if (variant === 'after') {
      // hold the game for offline play now (a real page waits until 6 s after the first touch)
      const t0 = Date.now(), w0 = workerDone().length;
      await ev(`new Promise((r) => { const go = () => (window.__light && window.__light.hold ? (window.__light.hold(), r()) : setTimeout(go, 100)); go(); })`);
      let st = {}, game_ = null;
      for (; Date.now() - t0 < 400000; await sleep(200)) {
        st = await ev(`window.__light.states`);
        if (st.ready && !game_) { const info = await ev(`window.__light.offline`); game_ = { seconds: (st.ready - t0) / 1000, ...wire(workerDone().slice(w0)), files: info?.files, fetched: info?.fetched }; }
        if (st.failed || st.lite || st['shell-ready'] || st['shell-failed']) break;
      }
      const state = st.failed ? 'failed' : st.lite ? 'lite' : st.ready ? 'ready' : 'timeout';
      out.hold = { state, ...game_, shell: { state: st['shell-ready'] ? 'ready' : st['shell-failed'] ? 'failed' : 'none', seconds: (Date.now() - t0) / 1000, ...wire(workerDone().slice(w0)) }, error: (await ev(`window.__light.offline`))?.error };
    }
    out.clips = clipCount(); // recordings that crossed the network so far, by format
    await send('Page.navigate', { url: 'about:blank' }, page); await sleep(500);
    out.repeat = await visit('repeat', 240000);

    if (netName === NETS[NETS.length - 1]) {
      // offline: the server is gone. No throttling here: this asks "does it play", not "how fast".
      await send('Page.navigate', { url: 'about:blank' }, page); await sleep(300);
      await unserve(variant);
      net = null; cpu = 1; await applyAll();
      const e0 = errors.length, p0 = pageErrors.length; let result = null, ok = false, button = null;
      try {
        const t0 = Date.now();
        await send('Page.navigate', { url }, page);
        for (; Date.now() - t0 < 8000; await sleep(100)) { if (await ev(`!!document.querySelector('.start-btn')`).catch(() => false)) { button = Date.now() - t0; break; } }
        if (button === null) throw new Error('no start button: the page did not load');
        await ev(`window.__shot = () => {}; window.__burst = () => {}; document.querySelector('.start-btn').click()`);
        await sleep(3000);
        const script = fs.readFileSync(path.join(REPO, 'tools', 'devcheck', 'plays', game + '.js'), 'utf8');
        result = await Promise.race([ev(`(async () => { ${script} })()`), sleep(200000).then(() => { throw new Error('play script: no end after 200 s'); })]);
        await sleep(500);
        ok = pageErrors.length === p0; // the worker's own failed refreshes are expected with no server
      } catch (err) { result = 'FAILED: ' + err.message.slice(0, 300); }
      await shot('offline-end');
      // requests still unanswered when the play ended or stalled: a stall with no failed request shows up here
      const waiting = [...P.reqs.values()].map((r) => r.url.replace(base, '')).slice(0, 12);
      const state = ok ? null : await ev(`JSON.stringify({ word: window.__game?.word?.id ?? null, locked: window.__game?.locked, phase: window.__game?.phase, audio: (window.AudioContext || window.webkitAudioContext) ? 'ctx' : 'none' })`).catch(() => null);
      out.offline = { ok, button, result, waiting, state, pageErrors: pageErrors.slice(p0).slice(0, 8), workerRefreshesFailed: errors.length - e0 - (pageErrors.length - p0) };
    }
    return out;
  } finally {
    try { ws?.close(); } catch {}
    chrome.kill(); await sleep(300);
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

const kb = (n) => (n / 1024).toFixed(0).padStart(6) + ' KB';
for (const game of GAMES) for (const netName of NETS) for (const variant of VARIANTS) {
  let r;
  try { r = await run(game, variant, netName); } catch (e) { r = { game, variant, net: netName, failed: e.message }; }
  fs.appendFileSync(OUTFILE, JSON.stringify(r) + '\n');
  if (r.failed) { console.log(`${game} ${variant} ${netName}: FAILED ${r.failed}`); continue; }
  const c = r.cold, p = r.repeat;
  console.log(`${game.padEnd(8)} ${variant.padEnd(6)} ${netName.padEnd(6)} cold: button ${(c.button / 1000).toFixed(1)}s assets ${(c.assets / 1000).toFixed(1)}s +tap ${(c.afterTap / 1000).toFixed(1)}s = playable ${(c.playable / 1000).toFixed(1)}s${c.timedOut ? ' (TIMED OUT)' : ''}, ${kb(c.net.bytes)} in ${c.net.requests} requests` +
    (r.hold ? ` | hold ${r.hold.state} ${(r.hold.seconds ?? 0).toFixed(0)}s ${kb(r.hold.bytes ?? 0)} ${r.hold.requests} req, with landing ${r.hold.shell.seconds.toFixed(0)}s ${kb(r.hold.shell.bytes)}` : '') +
    ` | repeat: playable ${(p.playable / 1000).toFixed(1)}s ${kb(p.net.bytes)} net` + (r.offline ? ` | offline: ${r.offline.ok ? 'PLAYED ' : 'NO '} ${String(r.offline.result).slice(0, 90)}` : '') +
    (c.errors.length || p.errors.length ? ` | errors: ${[...c.errors, ...p.errors].slice(0, 3).join('; ')}` : ''));
}
for (const v of Object.keys(servers)) await unserve(v);
process.exit(0);

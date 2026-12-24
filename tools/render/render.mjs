// Turns a scene made in code into a video: steps the page one frame at a time in headless Chrome, photographs each
// frame, and encodes the frames with the scene's own recordings as the sound track.
//
//   node tools/devcheck/serve.mjs dev/games 8000                      (once, from the repo root)
//   CHROME_PATH=... node tools/render/render.mjs                      capture actor/?scene and encode MP4 and WebM
//   CHROME_PATH=... node tools/render/render.mjs --measure            also: ten seconds of the scene live against ten
//                                                                     seconds of the video playing (processor time, bytes)
//   --size=540x960   --page="actor/?scene&capture"   --out=tools/render/out   --name=actor-scene   --crf=26
//
// The page's contract (see dev/games/actor/scene.js): window.__scene = { fps, frames, ready: Promise, step(): Promise,
// cues(): [{ t: seconds, url }] }. Nothing here knows what the scene shows.
// Needs ffmpeg on the PATH (libx264, libvpx-vp9, aac, libopus). Writes only into --out.
import { spawn, spawnSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), BASE = (process.env.BASE || 'http://localhost:8000').replace(/\/$/, '');
const [W, H] = arg('size', '540x960').split('x').map(Number), PAGE = arg('page', 'actor/?scene&capture'), OUT = path.resolve(ROOT, arg('out', 'tools/render/out')), NAME = arg('name', 'actor-scene'), CRF = +arg('crf', 26);
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', MEASURE = process.argv.includes('--measure');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), kb = (n) => (n / 1024).toFixed(0) + ' KB';
fs.mkdirSync(OUT, { recursive: true });

/** A headless Chrome with one page; `gpu: true` leaves the graphics card on, otherwise WebGL is drawn in software. */
async function browser({ gpu = false } = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'render-')), port = 9900 + Math.floor(Math.random() * 90);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files', `--window-size=${W},${H}`,
    ...(gpu ? ['--enable-gpu', '--use-angle=metal'] : ['--disable-gpu', '--enable-unsafe-swiftshader']), 'about:blank'], { stdio: 'ignore' });
  let wsUrl; for (let i = 0; i < 80 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} if (!wsUrl) await sleep(250); }
  if (!wsUrl) { chrome.kill(); throw new Error('Chrome did not start'); }
  const ws = new WebSocket(wsUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let seq = 0; const pending = new Map(), errors = [], loaded = [];
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Network.responseReceived') loaded.push(m.params.response.url); });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  /** Processor seconds used so far by every process of this Chrome (browser, renderer, GPU, video decoding). */
  const cpu = () => execSync('ps -axo time=,command=', { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter((l) => l.includes(profile)).reduce((s, l) => { const t = l.trim().split(/\s+/)[0].split(':').map(Number); return s + t.reduce((a, b) => a * 60 + b, 0); }, 0);
  return { send, ev, errors, loaded, cpu, close() { ws.close(); chrome.kill(); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} } };
}

// ---------------------------------------------------------------- frame rate of a live page on the graphics card
// --watch="actor/?n=6&all" [--slow=6] [--software]: the devcheck harness can only draw WebGL in software, which says little
// about a phone. This opens the page with the graphics card on, slows the processor, starts it, has the stage act
// (window.__game.act) and reports frames a second and the script time per frame. Then stops: no capture.
if (arg('watch')) {
  const b = await browser({ gpu: !process.argv.includes('--software') }), slow = +arg('slow', 1);
  if (slow > 1) await b.send('Emulation.setCPUThrottlingRate', { rate: slow });
  await b.send('Page.navigate', { url: `${BASE}/${arg('watch')}` }); await sleep(3000); await b.ev(`document.querySelector('.start-btn')?.click(); true`); await sleep(3000);
  const r = await b.ev(`(async () => { const g = window.__game, ids = ['dance', 'run', 'jump', 'eat', 'laugh', 'sweep', 'cry', 'sleep', 'wash', 'sing'], f0 = g.frames, m0 = g.ms, a0 = g.cost.act, d0 = g.cost.draw;
    for (const id of ids) { g.act(id); await new Promise((r) => setTimeout(r, 1200)); }
    const n = g.frames - f0; return { people: g.cast.length, fps: +(n / ((g.ms - m0) / 1000)).toFixed(1), actMs: +((g.cost.act - a0) / n).toFixed(2), drawMs: +((g.cost.draw - d0) / n).toFixed(2), draws: g.info.calls, triangles: g.info.triangles, sharpness: g.ratio, gl: g.renderer() }; })()`);
  console.log(`${arg('watch')} at ${W}x${H}, processor slowed ${slow}x: ${JSON.stringify(r)}` + (b.errors.length ? '\n  errors: ' + b.errors.join('; ') : '')); b.close(); process.exit(b.errors.length ? 1 : 0);
}

// ---------------------------------------------------------------- capture
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-')), report = { page: PAGE, size: `${W}x${H}` };
{
  const b = await browser(), t0 = Date.now();
  await b.send('Page.navigate', { url: `${BASE}/${PAGE}` });
  for (let i = 0; i < 100 && !(await b.ev('!!window.__scene')); i++) await sleep(100);
  await b.ev('window.__scene.ready'); const sc = await b.ev('({ fps: __scene.fps, frames: __scene.frames, cues: __scene.cues() })');
  const t1 = Date.now();
  for (let i = 0; i < sc.frames; i++) { await b.ev('window.__scene.step()'); const { data } = await b.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(frames, `f${String(i).padStart(5, '0')}.png`), Buffer.from(data, 'base64')); }
  report.fps = sc.fps; report.frames = sc.frames; report.seconds = sc.frames / sc.fps; report.loadS = (t1 - t0) / 1000; report.captureS = (Date.now() - t1) / 1000; report.cues = sc.cues.map((c) => ({ t: c.t, file: decodeURIComponent(new URL(c.url).pathname).replace(/^\//, 'dev/games/') }));
  // what the live page needed, measured on disk (the dev server does not compress; gzip is what a web host would send)
  const files = [...new Set(b.loaded.filter((u) => u.startsWith(BASE)).map((u) => decodeURIComponent(new URL(u).pathname)))].map((p) => path.join(ROOT, 'dev/games', p.endsWith('/') ? p + 'index.html' : p)).filter((f) => fs.existsSync(f));
  report.live = files.map((f) => { const raw = fs.readFileSync(f), text = /\.(js|css|html|json)$/.test(f); return { file: path.relative(ROOT, f), bytes: raw.length, sent: text ? zlib.gzipSync(raw, { level: 9 }).length : raw.length }; });
  if (b.errors.length) { console.log('page errors:\n  ' + b.errors.join('\n  ')); process.exitCode = 1; }
  b.close();
  console.log(`captured ${sc.frames} frames at ${W}x${H} in ${report.captureS.toFixed(1)} s (${(report.captureS / sc.frames * 1000).toFixed(0)} ms a frame)`);
}

// ---------------------------------------------------------------- encode
const cues = report.cues, audioIn = cues.flatMap((c) => ['-i', path.join(ROOT, c.file)]);
const mix = cues.map((c, i) => `[${i + 1}:a]adelay=${Math.round(c.t * 1000)}:all=1[a${i}]`).join(';') + ';' + cues.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${cues.length}:normalize=0,apad[a]`;
const common = ['-v', 'error', '-y', '-framerate', String(report.fps), '-i', path.join(frames, 'f%05d.png'), ...audioIn, '-filter_complex', mix, '-map', '0:v', '-map', '[a]', '-t', String(report.seconds), '-ac', '1'];
const jobs = { mp4: ['-c:v', 'libx264', '-preset', 'slow', '-crf', String(CRF), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '64k'], webm: ['-c:v', 'libvpx-vp9', '-crf', String(CRF + 13), '-b:v', '0', '-row-mt', '1', '-pix_fmt', 'yuv420p', '-c:a', 'libopus', '-b:a', '40k'] };
report.video = {};
for (const [ext, opts] of Object.entries(jobs)) {
  const file = path.join(OUT, `${NAME}.${ext}`), t = Date.now(), r = spawnSync('ffmpeg', [...common, ...opts, file], { encoding: 'utf8' });
  if (r.status !== 0) { console.log(`${ext} failed: ${r.stderr || r.error}`); process.exitCode = 1; continue; }
  const bytes = fs.statSync(file).size, probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,bit_rate,nb_frames:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  report.video[ext] = { file: path.relative(ROOT, file), bytes, kbps: Math.round(bytes * 8 / report.seconds / 1000), encodeS: (Date.now() - t) / 1000, streams: JSON.parse(probe.stdout || '{}').streams?.map((s) => `${s.codec_name} ${s.bit_rate ? Math.round(s.bit_rate / 1000) + ' kbps' : ''}`.trim()) };
  console.log(`${ext}: ${kb(bytes)}, ${report.video[ext].kbps} kbps, encoded in ${report.video[ext].encodeS.toFixed(1)} s -> ${report.video[ext].file}`);
}
// a still from the middle of each beat, to look at
spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(frames, 'f%05d.png'), '-vf', `select='not(mod(n\\,25))',scale=${Math.round(W / 3)}:-1,tile=6x2:padding=4`, '-frames:v', '1', path.join(OUT, `${NAME}-sheet.png`)]);
fs.rmSync(frames, { recursive: true, force: true });
const sum = (k) => report.live.reduce((s, f) => s + f[k], 0), isKit = (f) => /content\.json$/.test(f.file), isFont = (f) => /\.woff2$/.test(f.file);
report.liveBytes = { all: sum('bytes'), allSent: sum('sent'), withoutKitAndFonts: report.live.filter((f) => !isKit(f) && !isFont(f)).reduce((s, f) => s + f.sent, 0), files: report.live.length };
console.log(`live page: ${report.liveBytes.files} files, ${kb(report.liveBytes.all)} on disk, ${kb(report.liveBytes.allSent)} gzipped, ${kb(report.liveBytes.withoutKitAndFonts)} gzipped without the shared word kit and fonts`);

// ---------------------------------------------------------------- live against video
if (MEASURE) {
  const SECONDS = 10, player = (file) => { const html = path.join(OUT, `play-${path.extname(file).slice(1)}.html`); fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000}video{width:100%;height:100%;object-fit:contain}</style><video src="${path.basename(file)}" autoplay muted loop playsinline></video>`); return 'file://' + html; };
  const cases = [['blank page (Chrome itself)', 'about:blank', {}, 'true'],
    ['live, software WebGL', `${BASE}/${PAGE.replace('&capture', '&auto')}`, {}, `({ frames: __game.frames, ms: __game.ms, gl: __game.renderer(), sharpness: __game.ratio })`],
    ['live, graphics card', `${BASE}/${PAGE.replace('&capture', '&auto')}`, { gpu: true }, `({ frames: __game.frames, ms: __game.ms, gl: __game.renderer(), sharpness: __game.ratio })`],
    ...Object.values(report.video).map((v) => [`video ${path.extname(v.file).slice(1)}`, player(path.join(ROOT, v.file)), { gpu: true }, `(() => { const v = document.querySelector('video'), q = v.getVideoPlaybackQuality(); return { frames: q.totalVideoFrames, dropped: q.droppedVideoFrames, at: v.currentTime, paused: v.paused }; })()`])];
  report.measure = [];
  for (const [name, url, opts, read] of cases) {
    const b = await browser(opts); await b.send('Page.navigate', { url }); await sleep(4000);
    const a = await b.ev(read), c0 = b.cpu(), t = Date.now(); await sleep(SECONDS * 1000); const c1 = b.cpu(), z = await b.ev(read), wall = (Date.now() - t) / 1000;
    const row = { name, cpuS: +(c1 - c0).toFixed(2), cpuPercentOfOneCore: Math.round((c1 - c0) / wall * 100), fps: z?.frames !== undefined ? +((z.frames - a.frames) / wall).toFixed(1) : null, gl: z?.gl, sharpness: z?.sharpness, dropped: z?.dropped, errors: b.errors.length };
    report.measure.push(row); console.log(`${name}: ${row.cpuS} s of processor in ${wall.toFixed(1)} s (${row.cpuPercentOfOneCore}% of one core)` + (row.fps !== null ? `, ${row.fps} frames a second` : '') + (row.gl ? `, ${row.gl}` : '') + (row.sharpness ? `, sharpness ${row.sharpness.toFixed(2)}` : '')); b.close();
  }
}
fs.writeFileSync(path.join(OUT, `${NAME}.json`), JSON.stringify(report, null, 1));
console.log('report ' + path.relative(ROOT, path.join(OUT, `${NAME}.json`)));

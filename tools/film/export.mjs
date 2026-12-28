// Turns a film that is drawn and animated by code in a page into an ordinary mp4 with its sound. Nothing is recorded in real time: the page's
// clocks are held (inject.js) and moved one frame at a time, so a slow machine makes a slow export, never a jerky film.
//
//   node tools/film/export.mjs <url> --out <file.mp4> [--size 1080x1920|1080x1080|1920x1080] [--fps 30]
//
//   Where the film begins and ends. A page may expose window.__film = { start(), duration (seconds), done (true, a promise, or a function) }.
//   For a page that does not:
//     --click "<selector>"   what to press to start it (default .start-btn)
//     --until "<js>"         the film is over when this is true, e.g. "__game.finished"
//     --seconds N            stop after N seconds of film (also a limit when the page knows its own end)
//   --tail N        seconds to keep going after the end (default 0)       --preroll N   seconds the page is given before the start (default 1)
//   --hide "<css>"  selectors to leave out of the picture, e.g. ".home-btn,#bar"; <html> also gets the class "exporting"
//   --scale N       device pixels per CSS pixel (default 2.5 upright, 2 otherwise): larger means bigger words, fewer around them
//   --sound page|files|none   page (default): the page's own mix, effects included. files: only the recordings, mixed again by ffmpeg.
//   --script <file> a script put into the page once it has loaded. It may make window.__film itself (tools/film/lectures.mjs does)
//   --max-seconds N (default 240)      --keep-frames      --crf N (default 18)
//   Keep --fps at 20 or more for the story: its pictures move at most 50 ms a frame, so fewer frames make them lag behind the voice.
//   CHROME_PATH, CHROME_ARGS (separated by | or spaces), PORT (default: first free from 9420)
//
// The story's film:
//   node tools/film/export.mjs "http://localhost:8000/story/?film" --out /tmp/story.mp4 --click .start-btn --until __game.finished --hide ".home-btn,#bar"
// Beside the mp4: <name>.sound.json, every sound with its film time. Without ffmpeg: a folder of frames and the commands that finish the job.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../..'), argv = process.argv.slice(2), opt = {}; let url = null;
const FLAGS = ['keep-frames'], KNOWN = ['out', 'size', 'fps', 'click', 'until', 'seconds', 'tail', 'preroll', 'hide', 'scale', 'sound', 'max-seconds', 'crf', 'script', ...FLAGS];
const die = (m) => { console.error('export: ' + m); process.exit(1); };
for (let i = 0; i < argv.length; i++) { const m = argv[i].match(/^--([a-z-]+)(?:=(.*))?$/s); if (!m) { url = argv[i]; continue; } if (!KNOWN.includes(m[1])) die('unknown option --' + m[1]); opt[m[1]] = FLAGS.includes(m[1]) ? true : m[2] ?? argv[++i]; }
if (!url || !opt.out) die('usage: node tools/film/export.mjs <url> --out <file.mp4> [--size 1080x1920] [--fps 30]');
const OUT = path.resolve(opt.out), STEM = OUT.replace(/\.mp4$/i, ''), [W, H] = (opt.size ?? '1080x1920').split('x').map(Number), num = (k, d) => { const v = opt[k] === undefined ? d : +opt[k]; if (Number.isNaN(v)) die(`--${k} needs a number`); return v; };
const FPS = num('fps', 30), SCALE = num('scale', H > W ? 2.5 : 2), MAX = num('max-seconds', 240), SECONDS = num('seconds', Infinity), TAIL = num('tail', 0), PRE = num('preroll', 1), SOUND = opt.sound ?? 'page', PATIENCE = 60000;
if (!(W > 0 && H > 0) || W % 2 || H % 2) die('--size must be two even numbers, like 1080x1920');
if (!(OUT + path.sep).toLowerCase().endsWith('.mp4' + path.sep)) die('--out must end in .mp4');
if (OUT.startsWith(REPO + path.sep)) die('films are not kept in the repository: choose an --out somewhere else');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0, KEEP = opt['keep-frames'] || !hasFfmpeg, FRAMES = STEM + '.frames';
if (KEEP) { if (fs.existsSync(FRAMES)) for (const f of fs.readdirSync(FRAMES)) if (/^f\d+\.jpg$/.test(f)) fs.unlinkSync(path.join(FRAMES, f)); fs.mkdirSync(FRAMES, { recursive: true }); }

// ---- a Chrome of its own
const free = (p) => new Promise((r) => { const s = createServer(); s.once('error', () => r(false)); s.listen(p, '127.0.0.1', () => s.close(() => r(true))); });
let port = +process.env.PORT || 9420; while (!(await free(port))) port++;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')), work = fs.mkdtempSync(path.join(os.tmpdir(), 'film-sound-'));
const chrome = spawn(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars',
  '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--force-color-profile=srgb', `--window-size=${Math.round(W / SCALE)},${Math.round(H / SCALE)}`, ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(/[|\s]+/).filter(Boolean) : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let video = null; const tidy = () => { chrome.kill('SIGKILL'); video?.kill(); for (const d of [profile, work]) try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 }); } catch {} };
process.on('exit', tidy); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130)); process.on('unhandledRejection', (e) => { console.error(e); process.exit(1); });
// The address is the one this Chrome itself prints, so this can never take hold of somebody else's.
let said = '', target = null; chrome.stderr.on('data', (d) => { if (said.length < 1e5) said += d; });
for (const t = Date.now(); !target && Date.now() - t < 180000;) {
  await new Promise((r) => setTimeout(r, 100)); if (chrome.exitCode !== null) die('Chrome closed before it could be used: ' + said.slice(-300)); const mine = said.match(/DevTools listening on (ws:\S+)/)?.[1]; if (!mine) continue;
  try { const at = new URL(mine).host, get = async (p) => (await fetch(`http://${at}/json/${p}`)).json(); if ((await get('version')).webSocketDebuggerUrl !== mine) die('another browser answers on that port'); target = (await get('list')).find((t) => t.type === 'page'); } catch {}
}
if (!target) die('Chrome did not start');
const ws = new WebSocket(target.webSocketDebuggerUrl); await once(ws, 'open');
let n = 0, leaving = false; process.on('exit', () => { leaving = true; }); const waiting = new Map(), asked = new Set(), errors = new Set(); let loaded = false;
ws.addEventListener('close', () => { for (const [, no] of waiting.values()) no(new Error('Chrome went away')); if (!leaving) die('Chrome went away before the film was finished (closed from outside, or the machine ran out of memory): run it again'); });
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data), p = m.params; if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); return; }
  if (m.method === 'Network.requestWillBeSent' && !p.request.url.startsWith('data:')) asked.add(p.requestId); if (m.method === 'Network.loadingFinished' || m.method === 'Network.loadingFailed') asked.delete(p.requestId); if (m.method === 'Page.loadEventFired') loaded = true;
  if (m.method === 'Runtime.exceptionThrown') errors.add((p.exceptionDetails.exception?.description ?? p.exceptionDetails.text).split('\n').slice(0, 2).join(' ')); if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.add(p.args.map((a) => a.value ?? a.description).join(' ')); });
const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params })); });
/** The picture, or, if Chrome has not answered in 20 s, the same picture asked for again: film time is standing still. */
const shoot = async () => { for (let i = 0; i < 5; i++) { const r = await Promise.race([send('Page.captureScreenshot', { format: 'jpeg', quality: 96 }), new Promise((ok) => setTimeout(ok, 20000))]); if (r) return Buffer.from(r.data, 'base64'); } die('Chrome stopped answering'); };
const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
const quietNet = async () => { const t = Date.now(); while (asked.size && Date.now() - t < PATIENCE) await new Promise((r) => setTimeout(r, 5)); if (asked.size) { errors.add('gave up waiting for the network'); asked.clear(); } };
let T = 0; const to = async (t) => { await js(`__export.step(${t})`); if (asked.size) { await quietNet(); await js('__export.settle()'); } T = t; };

await Promise.all(['Page', 'Runtime', 'Network'].map((d) => send(d + '.enable')));
await send('Emulation.setDeviceMetricsOverride', { width: Math.round(W / SCALE), height: Math.round(H / SCALE), deviceScaleFactor: SCALE, mobile: true });
const inject = fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8').replace('__CFG__', () => JSON.stringify({ maxSeconds: MAX + PRE + 30, grain: 1000 / FPS / Math.ceil(1000 / FPS / 9), patience: PATIENCE })); // time moves by at most 9 ms at once
await send('Page.addScriptToEvaluateOnNewDocument', { source: inject });
const nav = await send('Page.navigate', { url }); if (nav.errorText) die(`${url}: ${nav.errorText}`);
for (const t = Date.now(); !loaded;) { if (Date.now() - t > PATIENCE * 3) die('the page never finished loading'); await new Promise((r) => setTimeout(r, 20)); }
await quietNet(); const hide = opt.hide ? `const s=document.createElement('style');s.textContent=${JSON.stringify(opt.hide + '{visibility:hidden!important}')};document.head.append(s);` : ''; await js(`{document.documentElement.classList.add('exporting');${hide}}`); if (opt.script) await js(fs.readFileSync(opt.script, 'utf8'));

// ---- start
const FILM = `typeof window.__film?.start==='function'`, sel = opt.click ?? '.start-btn', BUTTON = `!!document.querySelector(${JSON.stringify(sel)})`; let own = false;
for (let i = 0; ; i++) { await to(T + 50); own = !opt.click && await js(FILM); if (own) break; if ((opt.click || i > 20) && await js(BUTTON)) break; if (i > 200) die(`nothing to start: no window.__film, and nothing matches ${sel}`); }
const hold = T + PRE * 1000; while (T < hold) await to(Math.min(hold, T + 50));
const ZERO = T; await js(own ? `{const f=window.__film,r=f.start();window.__filmOver=false;if(r?.catch)r.catch(e=>reportError(e));const d=f.done;if(d&&typeof d.then==='function')d.then(()=>{window.__filmOver=true});}0` : `document.querySelector(${JSON.stringify(sel)}).click()`); await js('__export.settle()'); await quietNet();
const DONE = own ? `window.__filmOver||window.__film.done===true||(typeof window.__film.done==='function'&&!!window.__film.done())` : 'false';
let length = own ? +(await js('+(typeof window.__film.duration==="function"?window.__film.duration():window.__film.duration)||0')) : 0; if (length > 1000) { errors.add(`__film.duration ${length} was read as milliseconds; it should be seconds`); length /= 1000; }
const hasDone = own && await js('window.__film.done!==undefined'); if (!own && !opt.until && SECONDS === Infinity) die('this page has no window.__film: say when the film ends, with --until "<js>" or --seconds N');
if (own && !hasDone && !length && !opt.until && SECONDS === Infinity) die('window.__film has neither duration nor done: use --until or --seconds');
console.log(`${own ? 'window.__film.start()' : 'pressed ' + sel}; ${W}x${H} at ${FPS} frames a second`);

// ---- frames
const colour = ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const encode = ['-c:v', 'libx264', '-preset', 'medium', '-crf', String(num('crf', 18)), ...colour], silent = path.join(work, 'video.mp4'); let ffErr = '';
if (hasFfmpeg) { video = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...encode, silent], { stdio: ['pipe', 'ignore', 'pipe'] }); video.stderr.on('data', (d) => (ffErr += d)); video.stdin.on('error', () => {}); video.over = once(video, 'close'); }
let f = 0, over = null, how = '--seconds'; const began = Date.now();
for (; ; f++) {
  const s = f / FPS; if (f) await to(ZERO + s * 1000);
  if (over === null) { if (await js(DONE)) [over, how] = [s, 'window.__film.done']; else if (opt.until && await js(`!!(${opt.until})`)) [over, how] = [s, '--until']; else if (length && !hasDone && s >= length - 1e-6) [over, how] = [s, 'window.__film.duration']; }
  if (over !== null && s >= over + TAIL - 1e-6 || s >= SECONDS - 1e-6) break; if (s >= MAX) { how = '--max-seconds (the film had not ended)'; break; }
  await js('__export.painted()'); const shot = await shoot();
  if (KEEP) fs.writeFileSync(path.join(FRAMES, `f${String(f).padStart(5, '0')}.jpg`), shot);
  if (video) { if (video.exitCode !== null) die('ffmpeg stopped: ' + ffErr); if (!video.stdin.write(shot)) await Promise.race([once(video.stdin, 'drain'), video.over]); }
  if (f % FPS === 0) console.log(`  ${s.toFixed(0)} s of film, ${((Date.now() - began) / 1000).toFixed(0)} s of work`);
}
const LONG = f / FPS; if (!f) die('the film was over before its first frame'); if (video) { video.stdin.end(); await video.over; if (video.exitCode) die('ffmpeg: ' + ffErr); video = null; }

// ---- sound
const log = (await js('__export.log')).map((x) => ({ ...x, at: (x.at - ZERO) / 1000, asked: undefined })).filter((x) => x.at < LONG && x.at + (x.duration ?? Infinity) > 0 && x.gain !== 0), warnings = [...await js('__export.warnings()'), ...errors]; if (await js('__export.frames()')) warnings.push('the page has a frame (iframe) in it: whatever moves or sounds in there was not held');
const cat = SOUND === 'files' ? log.filter((x) => x.url) : SOUND === 'page' ? log.filter((x) => x.kind === 'element') : [], dir = KEEP ? FRAMES : work, inputs = [], chains = [], names = new Map();
for (const x of cat) { if (!names.has(x.url)) { const name = path.join(dir, `s${names.size}${path.extname(new URL(x.url).pathname) || '.bin'}`); fs.writeFileSync(name, x.url.startsWith('blob:') ? Buffer.from(await js(`fetch(${JSON.stringify(x.url)}).then((r) => r.arrayBuffer()).then((b) => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })`), 'base64') : Buffer.from(await (await fetch(x.url)).arrayBuffer())); names.set(x.url, name); }
  const skip = x.offset + Math.max(0, -x.at) * (x.rate || 1), wait = Math.round(Math.max(0, x.at) * 48000), dur = Math.min(LONG, x.duration ?? Infinity) * (x.rate || 1), k = inputs.push([...(x.loop ? ['-stream_loop', '-1'] : []), '-i', names.get(x.url)]) - 1;
  chains.push(`[@${k}:a]atrim=start=${skip}:duration=${dur},asetpts=PTS-STARTPTS,aresample=48000${x.rate && x.rate !== 1 ? `,asetrate=${48000 * x.rate},aresample=48000` : ''},aformat=channel_layouts=stereo,volume=${x.gain},adelay=${wait}S:all=1`); }
if (SOUND === 'page') for (const [i, c] of (await js('__export.contexts()')).entries()) {
  const name = path.join(dir, `mix${i}.f32`), file = fs.openSync(name, 'w'), stop = Math.min(c.end, ZERO + LONG * 1000); for (let t = Math.max(ZERO, c.born); t < stop; t += 10000) fs.writeSync(file, Buffer.from(await js(`__export.sound(${i},${t},${Math.min(stop, t + 10000)})`), 'base64')); fs.closeSync(file);
  if (!fs.statSync(name).size) continue; const k = inputs.push(['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', name]) - 1; chains.push(`[@${k}:a]adelay=${Math.max(0, Math.round((c.born - ZERO) * 48))}S:all=1`); }
// The limiter is only a guard against clipping (several contexts or --sound files added together). The story's own mix peaks at 0.82 and is not touched.
const at = (k0) => chains.map((c, i) => c.replace(/@(\d+)/, (_, k) => +k + k0) + `[a${i}]`).join(';') + ';' + chains.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${chains.length}:normalize=0:duration=longest,alimiter=limit=0.84:level=false:latency=true,apad,atrim=duration=${LONG}[out]`;
const mux = (picture, args) => ['-v', 'error', '-y', ...picture, ...inputs.flat(), ...(chains.length ? ['-filter_complex', at(1), '-map', '0:v', '-map', '[out]', '-c:a', 'aac', '-b:a', '192k'] : ['-map', '0:v']), ...args, '-movflags', '+faststart', OUT];
const plan = { film: url, seconds: LONG, frames: f, fps: FPS, size: `${W}x${H}`, endedBy: how, sound: SOUND, note: 'at: seconds of film. gain: volume when it began, before the page\'s compressor. "made in code" has no file: only --sound page has it.', sounds: log, warnings };
if (!hasFfmpeg) { const q = (a) => a.map((x) => /^[\w./:=+-]+$/.test(x) ? x : `'${x.replaceAll("'", `'\\''`)}'`).join(' '); plan.finishWith = 'ffmpeg ' + q(mux(['-framerate', String(FPS), '-i', path.join(FRAMES, 'f%05d.jpg')], encode)); }
fs.writeFileSync(STEM + '.sound.json', JSON.stringify(plan, null, 1));
if (hasFfmpeg) { const r = spawnSync('ffmpeg', mux(['-i', silent], ['-c:v', 'copy']), { encoding: 'utf8' }); if (r.status) die('ffmpeg: ' + r.stderr); }
console.log(`${LONG.toFixed(2)} s, ${f} frames, ended by ${how}, ${((Date.now() - began) / 1000).toFixed(0)} s of work\nsounds: ${log.filter((x) => x.url).length} from files, ${log.filter((x) => !x.url).length} made in code${SOUND === 'files' ? ' (left out)' : ''}`);
for (const w of warnings) console.log('warning: ' + w); console.log(hasFfmpeg ? OUT : `No ffmpeg here, so no mp4 yet. Frames and sound: ${FRAMES}\nFinish it with:\n${plan.finishWith}`); console.log(STEM + '.sound.json');
process.exit(0);

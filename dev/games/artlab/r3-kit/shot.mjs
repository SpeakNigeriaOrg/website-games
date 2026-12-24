// usage: node shot.mjs out.png page w h [scale] [clip x,y,w,h]  (headless Chrome over DevTools, exact viewport)
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [out, page, w, h, sc = 2, clip] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'sp-'));
const p = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms)); let t;
for (let i = 0; i < 60 && !t; i++) { await wait(150); try { const port = readFileSync(join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) pend[m.id](m.result); else if (m.method === 'Runtime.exceptionThrown') console.log('ERR', m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled') console.log(...m.params.args.map(a => a.value)); };
const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: +sc, mobile: false });
await send('Page.navigate', { url: (page.startsWith('http') || page.startsWith('file') ? page : 'http://localhost:8000/artlab/r3-kit/' + page) });
for (let i = 0; i < 100; i++) { await wait(150); const r = await send('Runtime.evaluate', { expression: 'window.DONE||0' }); if (r.result.value) { console.log('painted in ms', r.result.value); break; } }
const a = { format: 'png' }; if (clip) { const [x, y, cw, ch] = clip.split(',').map(Number); a.clip = { x, y, width: cw, height: ch, scale: 1 }; }
writeFileSync(out, Buffer.from((await send('Page.captureScreenshot', a)).data, 'base64')); ws.close(); p.kill(); process.exit(0);

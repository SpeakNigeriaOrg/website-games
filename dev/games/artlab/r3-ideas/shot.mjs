// usage: node shot.mjs out.png page w h [scale] [clip x,y,w,h or -] [js to run first]  (headless Chrome over DevTools, exact viewport)
import { spawn } from 'node:child_process'; import { writeFileSync, mkdtempSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [out, page, w, h, sc = 2, clip, act] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'sp-'));
const p = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms)); let t;
for (let i = 0; i < 60 && !t; i++) { await wait(150); try { const port = readFileSync(join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) pend[m.id](m.result); else if (m.method === 'Runtime.exceptionThrown') console.log('ERR', m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled') console.log(...m.params.args.map(a => a.value)); };
const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: +sc, mobile: false });
if (process.env.SLOW) await send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW });
await send('Page.navigate', { url: 'http://localhost:8000/artlab/r3-ideas/' + page });
for (let i = 0; i < 100; i++) { await wait(150); const r = await send('Runtime.evaluate', { expression: 'window.DONE||0' }); if (r.result.value) { console.log('painted in ms', r.result.value); break; } }
const a = { format: 'png' };
if (act?.startsWith('@')) { // @x,y tap   @x,y>x2,y2 drag   @wait ms   ?js to print, separated by ;
  const m = (type, x, y, b = 1) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b, clickCount: 1 });
  for (const s of act.slice(1).split(';')) { if (s[0] === '?') { console.log(JSON.stringify((await send('Runtime.evaluate', { expression: s.slice(1) })).result.value)); continue; } if (s.startsWith('wait')) { await wait(+s.slice(4)); continue; }
    const [a, z] = s.split('>').map(q => q.split(',').map(Number)); await m('mousePressed', ...a); if (z) for (let i = 1; i <= 12; i++) { await m('mouseMoved', a[0] + (z[0] - a[0]) * i / 12, a[1] + (z[1] - a[1]) * i / 12); await wait(16); } await m('mouseReleased', ...(z || a), 0); await wait(500); } }
else if (act) { const r = await send('Runtime.evaluate', { expression: '(async()=>{' + act + '})()', awaitPromise: true }); if (r.exceptionDetails) console.log('ERR', r.exceptionDetails.exception?.description); else if (r.result.value !== undefined) console.log(r.result.value); }
if (clip && clip !== '-') { const [x, y, cw, ch] = clip.split(',').map(Number); a.clip = { x, y, width: cw, height: ch, scale: 1 }; }
writeFileSync(out, Buffer.from((await send('Page.captureScreenshot', a)).data, 'base64')); ws.close(); p.kill(); process.exit(0);

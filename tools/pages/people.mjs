// Paints the small portraits of the "who are you thanking" figure with the site's art kit (dev/games/artkit/, through engine/pieces/people.js) and saves
// them as pictures, so an answer page shows them with scripts off and never loads the art kit itself.
//   node tools/pages/people.mjs        needs the dev server on :8000 and Chrome (CHROME_PATH). Writes dev/games/learn/_figures/people/<name>-<face>.webp
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../dev/games/learn/_figures/people'), BASE = process.env.BASE || 'http://localhost:8000';
const PICTURES = { friend: ['friend'], brother: ['brother'], friends: ['friend', 'pal'], gran: ['gran'], teacher: ['teacher'] }; // names of engine/pieces/people.js
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'people-')), chrome = spawn(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => { chrome.kill('SIGKILL'); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch { /* the system clears it */ } });
let at; for (let i = 0; i < 200 && !at; i++) { try { at = (await (await fetch(`http://127.0.0.1:${fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch { /* not up yet */ } if (!at) await new Promise((r) => setTimeout(r, 150)); }
const ws = new WebSocket(at), waiting = new Map(); let n = 0; await new Promise((r) => { ws.onopen = r; });
ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); };
const send = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
await send('Page.enable'); await send('Page.navigate', { url: BASE + '/learn/' }); await new Promise((r) => setTimeout(r, 1500));
const code = `(async () => { const { group, portrait } = await import('/engine/pieces/people.js'), out = {};
  const S = 192, square = (c, x, y, w) => { const t = document.createElement('canvas'); t.width = t.height = S; t.getContext('2d').drawImage(c, x, y, w, w, 0, 0, S, S); return t.toDataURL('image/webp', .86); };
  for (const [name, who] of Object.entries(${JSON.stringify(PICTURES)})) for (const face of ['smile', 'joy']) {
    if (who.length === 1) { const c = portrait(who[0], face); out[name + '-' + face] = square(c, 0, 0, c.width); continue; }
    const t = document.createElement('canvas'); t.width = t.height = S; const x = t.getContext('2d'), w = S * .72; who.slice().reverse().forEach((p, i) => x.drawImage(portrait(p, face), i ? -16 : S - w + 14, S - w, w, w)); out[name + '-' + face] = t.toDataURL('image/webp', .86);
  } return out; })()`;
const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (!r.result?.result?.value) { console.error(JSON.stringify(r.result ?? r)); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
for (const [name, url] of Object.entries(r.result.result.value)) { const b = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, name + '.webp'), b); console.log(`${name}.webp ${b.length} bytes`); }
process.exit(0);

// Paints wall.webp and kids.webp from the approved wall's own brushes (paint.html). Run once, or when those children change:
//   node paint.mjs        (needs the dev server on :8000, Chrome and cwebp)
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), PORT = 9415, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-paint-'));
const chrome = spawn(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`, '--no-first-run', '--window-size=1500,500', 'http://localhost:8000/yoruba/forms/card/paint.html'], { stdio: 'ignore' });
try {
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)); let t; for (let i = 0; i < 160 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.url.includes('paint.html')); } catch {} if (!t) await nap(250); }
  if (!t) throw new Error('Chrome did not open the page');
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true })); let n = 0;
  const ev = (expression) => new Promise((ok) => { const id = ++n, f = (e) => { const m = JSON.parse(e.data); if (m.id === id) { ws.removeEventListener('message', f); ok(m.result?.result?.value); } }; ws.addEventListener('message', f); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true } })); });
  let o; for (let i = 0; i < 240 && !o; i++) { o = await ev('window.OUT'); if (!o) await nap(500); } if (!o) throw new Error('nothing was painted');
  for (const [k, url] of Object.entries(o)) { const png = path.join(dir, k + '.png'); fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64')); const r = spawnSync('cwebp', ['-quiet', '-q', k === 'wall' ? '60' : '78', '-m', '6', png, '-o', path.join(HERE, k + '.webp')]); if (r.status) throw new Error(String(r.stderr)); console.log(k + '.webp', fs.statSync(path.join(HERE, k + '.webp')).size); }
} finally { const gone = new Promise((r) => chrome.once('exit', r)); chrome.kill(); await gone; fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }

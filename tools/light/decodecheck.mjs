// Does the browser's own decoder give the same clip from the Opus file as from the MP3? The kit's syllable timings
// (naturalSyllables) are seconds into the decoded clip, so a shift or a different length would move every highlight.
//   node tools/light/decodecheck.mjs <light-dist dir> [--every 15]
// Serves the build on port 8023, opens a page in headless Chrome, decodes every Nth clip both ways with
// decodeAudioData (what engine.js uses) and reports the difference in length and the lag of best correlation.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.resolve(process.argv[2]);
const EVERY = +(process.argv.includes('--every') ? process.argv[process.argv.indexOf('--every') + 1] : 15);
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clips = fs.readdirSync(path.join(DIST, 'content', 'audio')).filter((f) => f.endsWith('.webm')).sort().filter((_, i) => i % EVERY === 0);
const server = spawn(process.execPath, [path.join(HERE, 'serve.mjs'), DIST, '8023'], { stdio: 'ignore' });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'light-dec-')), port = 9900 + Math.floor(Math.random() * 90);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
try {
  let wsUrl;
  for (let i = 0; i < 80 && !wsUrl; i++) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} if (!wsUrl) await sleep(250); }
  const ws = new WebSocket(wsUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let seq = 0; const pending = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Page.navigate', { url: 'http://localhost:8023/manifest.webmanifest' }); await sleep(800);
  const r = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const ctx = new OfflineAudioContext(1, 48000, 48000), out = [];
    const dec = async (u) => (await ctx.decodeAudioData(await (await fetch(u)).arrayBuffer())).getChannelData(0);
    for (const f of ${JSON.stringify(clips)}) {
      const a = await dec('/content/audio/' + f.replace(/webm$/, 'mp3')), b = await dec('/content/audio/' + f);
      let best = -Infinity, lag = 0; const n = Math.min(a.length, b.length);
      for (let L = -1920; L <= 1920; L += 4) { let c = 0; for (let i = Math.max(0, -L); i < n - Math.max(0, L); i += 3) c += a[i + L] * b[i]; if (c > best) { best = c; lag = L; } }
      out.push({ f, mp3Ms: a.length / 48, opusMs: b.length / 48, lagMs: lag / 48 });
    }
    return out; })()` });
  const rows = r.result.result.value;
  const d = rows.map((x) => x.opusMs - x.mp3Ms).sort((a, b) => a - b), l = rows.map((x) => x.lagMs).sort((a, b) => a - b), q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
  console.log(JSON.stringify({ clips: rows.length, lengthDiffMs: { min: d[0], median: q(d, 0.5), max: d.at(-1) }, lagMs: { min: l[0], median: q(l, 0.5), max: l.at(-1) } }));
  ws.close();
} finally { chrome.kill(); server.kill(); await sleep(300); fs.rmSync(profile, { recursive: true, force: true }); }

// Makes the two files the page loads beside three.js: sheet.webp (every painted piece) and data.json (where each piece is, and the kit's words).
//   node dev/games/yoruba/forms/diorama/build/bake.mjs            needs the dev server, Chrome and cwebp
//   node dev/games/yoruba/forms/diorama/build/bake.mjs --check    changes nothing: every Yorùbá form on the page is the kit's, letter for letter
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict'; import { spawn, execFileSync } from 'node:child_process';
const HERE = path.dirname(new URL(import.meta.url).pathname), DIR = path.dirname(HERE), KIT = path.resolve(DIR, '../../../content'), read = f => JSON.parse(fs.readFileSync(path.join(KIT, f), 'utf8'));
const IDS = { egbon: 'egbon_older_sibling', aburo: 'aburo_younger_sibling', bro: 'aburo_lokunrin_younger_brother' }, LOVE = '51c1fa00-39f6-4c06-9096-026ad90f1a3b';
const kit = read('content.json').words, love = read('examples.json').examples.find(e => e.id === LOVE), words = Object.entries(IDS).map(([k, id]) => { const w = kit.find(x => x.id === id); assert(w?.audio, id); return { k, id, display: w.display, gloss: w.gloss, audio: w.audio, durationS: w.durationS, syls: w.syllables.map(s => s.text) }; });
if (process.argv.includes('--check')) {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'), ok = new Set([...words.map(w => w.display), love.display.replace(/\.$/, '')]), bro = words[2].syls.slice(3).join('');
  for (const m of html.matchAll(/<(a|span)[^>]*lang="yo"[^>]*>([^<]+)</g)) assert(ok.has(m[2]) || m[2] === bro, 'not the kit\'s: ' + m[2]);
  for (const m of html.matchAll(/href="\.\.\/\.\.\/\.\.\/content\/([^"]+mp3)"/g)) assert(fs.existsSync(path.join(KIT, m[1])) && [...words, love].some(w => w.audio === m[1]), m[1]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(DIR, 'data.json'), 'utf8')).words, words, 'data.json is out of date'); console.log('all forms and recordings match the kit'); process.exit(0);
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'diorama-')), wait = ms => new Promise(r => setTimeout(r, ms)), p = spawn(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9414', '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
try {
  let t; for (let i = 0; i < 160 && !t; i++) { await wait(250); try { t = (await (await fetch('http://127.0.0.1:9414/json')).json()).find(x => x.type === 'page'); } catch { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) pend[m.id](m); else if (m.method === 'Runtime.exceptionThrown') console.log('ERR', m.params.exceptionDetails.exception?.description); };
  const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable'); await send('Page.navigate', { url: 'http://localhost:8000/yoruba/forms/diorama/build/bake.html' });
  for (let i = 0; i < 160; i++) { await wait(250); if ((await send('Runtime.evaluate', { expression: 'typeof bake==="function"&&document.readyState==="complete"', returnByValue: true })).result.result.value) break; }
  const form = JSON.stringify(Object.fromEntries(words.map(w => [w.k, w]))), r = await send('Runtime.evaluate', { expression: `document.fonts.load('96px Andika', ${JSON.stringify(words[0].display)}).then(f=>{if(!f.length)throw Error('no Andika');return bake(${form})})`, awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description); const o = r.result.result.value, png = path.join(dir, 'sheet.png');
  fs.writeFileSync(png, Buffer.from(o.url.split(',')[1], 'base64')); execFileSync('cwebp', ['-quiet', '-q', '78', '-m', '6', '-alpha_q', '90', png, '-o', path.join(DIR, 'sheet.webp')]);
  fs.writeFileSync(path.join(DIR, 'data.json'), JSON.stringify({ note: 'Made by build/bake.mjs. Do not edit.', words, cells: o.CELLS })); console.log('sheet', o.size.join('x'), (fs.statSync(path.join(DIR, 'sheet.webp')).size / 1024).toFixed(0) + ' KB', 'data', (fs.statSync(path.join(DIR, 'data.json')).size / 1024).toFixed(0) + ' KB');
} finally { p.kill(); }

// Measures how high every picture (.look) on the lesson pages becomes, for a narrow and a wide box, as a share of its width, and writes heights.json for pack.mjs.
// Run it when pictures were added to a lesson page or became higher or lower:   node tools/pages/heights.mjs [page,page]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { openPage, sleep } from '../devcheck/measure.mjs';
import { keyOf } from './pack.mjs';

const HERE = import.meta.dirname, ROOT = path.resolve(HERE, '../../dev/games'), FILE = path.join(HERE, 'heights.json'), only = process.argv[2]?.split(',');
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith(path.sep)) f = path.join(f, 'index.html'); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] ?? 'application/octet-stream' }); r.end(e ? '' : b); }); });
await new Promise((r) => server.listen(0, r));
const pages = fs.readdirSync(path.join(ROOT, 'yoruba')).filter((d) => { const f = path.join(ROOT, 'yoruba', d, 'index.html'); return (!only || only.includes(d)) && fs.existsSync(f) && /class="look\b/.test(fs.readFileSync(f, 'utf8')); });
const SIZES = [[360, 740], [430, 932], [820, 1180], [1200, 800], [1440, 900]], found = {}, jobs = pages.flatMap((d) => SIZES.map((s) => [d, s])), odd = [];
const LOOKS = `[...document.querySelectorAll('.look')].map((b) => [b.dataset.scene ?? '', b.dataset.key || b.id, b.clientWidth, parseFloat(b.style.height) || 0])`;
await Promise.all([1, 2, 3, 4].map(async () => {
  const p = await openPage(); for (let j; (j = jobs.shift());) {
    const [d, [width, height]] = j; await p.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 }); await p.send('Page.navigate', { url: `http://localhost:${server.address().port}/yoruba/${d}/` });
    let now = [], was = ''; for (let i = 0; i < 100; i++) { await sleep(200); now = await p.ev(LOOKS).catch(() => []); const t = JSON.stringify(now); if (now.length && now.every((b) => b[3] || !b[2]) && t === was) break; was = t; }
    const seen = new Map(); for (const [scene, key, w, h] of now) { const k = keyOf(scene, key, seen); if (w && h) ((found[d] ??= {})[k] ??= [[], []])[w < 620 ? 0 : 1].push(h / w); else odd.push(`${d} ${k}: no height at ${width}`); }
  } await p.close(); }));
server.close();
const mid = (l) => l.sort((a, b) => a - b)[l.length >> 1], r = (x) => Math.round(x * 1e4) / 1e4, out = only && fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
for (const d of pages) { out[d] = {}; for (const [k, [s, b]] of Object.entries(found[d] ?? {})) { for (const l of [s, b]) if (l.length > 1 && Math.max(...l) / Math.min(...l) > 1.02) odd.push(`${d} ${k}: ${l.map(r)}`); out[d][k] = [r(mid(s) ?? mid(b)), r(mid(b) ?? mid(s))]; } }
fs.writeFileSync(FILE, `{\n${Object.keys(out).sort().map((d) => `${JSON.stringify(d)}: ${JSON.stringify(out[d])}`).join(',\n')}\n}\n`);
console.log(`${Object.values(out).reduce((a, x) => a + Object.keys(x).length, 0)} pictures on ${Object.keys(out).length} pages`); if (odd.length) console.log(`not the same at every size (the middle one is used):\n  ${odd.join('\n  ')}`);
process.exit(0); // open connections would keep the server, and this, alive

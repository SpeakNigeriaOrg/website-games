// Stands in for the media bucket on this computer: serves a folder made by  node tools/kit/publish.mjs --to <folder>
//   node tools/kit/media_server.mjs <folder> [port] [--no-header-rule]
// Another port is another origin, so the browser treats it exactly as it will treat the bucket. It sends the headers plan/media-bucket.md asks for and no
// others: step 1 (CORS) answers a request that names an origin on the list; step 2 (the header rule) puts the header on every reply. --no-header-rule leaves step 2 out.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { headersFor } from './media_lib.mjs';
const [dir, port = 8001] = process.argv.slice(2).filter((a) => !a.startsWith('--')), root = path.resolve(dir), rule = !process.argv.includes('--no-header-rule');
const allowed = (o) => o === 'https://games.speaknigeria.org' || /^http:\/\/localhost:\d+$/.test(o ?? '');
http.createServer((req, res) => {
  const key = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1), file = path.join(root, key), head = {};
  if (rule) head['Access-Control-Allow-Origin'] = '*'; else if (allowed(req.headers.origin)) head['Access-Control-Allow-Origin'] = req.headers.origin;
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404, { 'Content-Type': 'text/plain;charset=UTF-8', ...head }).end('Object not found');
  const body = fs.readFileSync(file), stored = headersFor(key); Object.assign(head, { 'Content-Type': stored['content-type'], 'Cache-Control': stored['cache-control'], 'Accept-Ranges': 'bytes' });
  const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? ''); // a player asks for part of a file
  if (r) { const from = +r[1], to = Math.min(r[2] ? +r[2] : Infinity, body.length - 1); if (from > to) return res.writeHead(416, { 'Content-Range': `bytes */${body.length}` }).end(); res.writeHead(206, { ...head, 'Content-Range': `bytes ${from}-${to}/${body.length}`, 'Content-Length': to - from + 1 }); return res.end(body.subarray(from, to + 1)); }
  res.writeHead(200, { ...head, 'Content-Length': body.length }); res.end(body);
}).listen(+port, () => console.log(`serving ${root} on http://localhost:${port}${rule ? '' : ' without the header rule'}`));

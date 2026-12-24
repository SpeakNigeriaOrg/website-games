// Static server for measuring: node tools/light/serve.mjs <dir> <port> [--policy light|pages]
//
// Text is sent with Brotli (or gzip), as Cloudflare does. Two caching policies:
//   light  a file with a 10-hex hash in its name: Cache-Control: public, max-age=31536000, immutable; everything else: no-cache
//   pages  what Cloudflare Pages sends for the site today: HTML max-age=0, must-revalidate; assets max-age=14400
// Both send an ETag and answer If-None-Match with 304, and answer Range requests (video).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';

const root = path.resolve(process.argv[2]);
const port = Number(process.argv[3] || 8021);
const policy = process.argv.includes('--policy') ? process.argv[process.argv.indexOf('--policy') + 1] : 'light';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const TEXT = /^(text\/|application\/(json|manifest\+json)|image\/svg)/;
const HASHED = /\.[0-9a-f]{10}\.(?:a\.)?[a-z0-9]+$/;
const packed = new Map(); // file + encoding -> { mtime, buf }

http.createServer((req, res) => {
  let url, file;
  // a malformed address ('//', a bad %-escape) is answered 400: it used to throw and stop the server
  try { url = new URL(req.url.replace(/^\/+/, '/'), 'http://x'); file = path.join(root, decodeURIComponent(url.pathname)); } catch { res.writeHead(400).end(); return; }
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  let st = fs.existsSync(file) ? fs.statSync(file) : null;
  if (st?.isDirectory()) { file = path.join(file, 'index.html'); st = fs.existsSync(file) ? fs.statSync(file) : null; }
  if (!st) { res.writeHead(404, { 'Cache-Control': 'no-store' }).end('not found'); return; }
  const type = types[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const etag = '"' + crypto.createHash('sha1').update(file + st.mtimeMs + st.size).digest('hex').slice(0, 16) + '"';
  const isHtml = type.startsWith('text/html');
  const cc = policy === 'pages' ? (isHtml ? 'public, max-age=0, must-revalidate' : 'public, max-age=14400, must-revalidate')
    : HASHED.test(file) ? 'public, max-age=31536000, immutable' : 'no-cache';
  const head = { 'Content-Type': type, 'Cache-Control': cc, ETag: etag, 'Accept-Ranges': 'bytes', ...(file.endsWith('sw.js') ? { 'Service-Worker-Allowed': '/' } : {}) };
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, head).end(); return; }
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  if (range && !TEXT.test(type)) {
    const from = +range[1], to = range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${from}-${to}/${st.size}`, 'Content-Length': to - from + 1 });
    fs.createReadStream(file, { start: from, end: to }).pipe(res); return;
  }
  let buf = fs.readFileSync(file);
  if (TEXT.test(type) && buf.length > 256) {
    const enc = /\bbr\b/.test(req.headers['accept-encoding'] || '') ? 'br' : /\bgzip\b/.test(req.headers['accept-encoding'] || '') ? 'gzip' : null;
    if (enc) {
      const key = file + enc, hit = packed.get(key);
      if (hit?.mtime === st.mtimeMs) buf = hit.buf;
      else { buf = enc === 'br' ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : zlib.gzipSync(buf); packed.set(key, { mtime: st.mtimeMs, buf }); }
      head['Content-Encoding'] = enc; head.Vary = 'Accept-Encoding';
    }
  }
  res.writeHead(200, { ...head, 'Content-Length': buf.length }).end(buf);
}).listen(port, '127.0.0.1', () => console.log(`serving ${root} on http://localhost:${port} (${policy})`));

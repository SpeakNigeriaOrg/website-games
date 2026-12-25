// The class relay for this machine: development and the checks. The one for the internet is class-relay/ (Cloudflare); both speak
// dev/games/class/PROTOCOL.md, "Between a page and the relay". It passes messages between the members of one class and knows nothing about rooms.
//   node tools/class/relay.mjs [port, default 8123]
//   --lan           also answers other devices on this network (a phone at home); without it only this machine
//   --delay=40,120  holds every message back between 40 and 120 ms, as the internet does (the checks use it)
//   --gone=600      seconds without the teacher before the class ends
// No dependencies: the WebSocket handshake and frames are written out below (RFC 6455).
import http from 'node:http';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const SEATS = 6, SILENT = 75000, CODE = /^\/c\/([a-z2-9]{8})$/, MOST = { teacher: 16384, child: 512 };

// ---------------------------------------------------------------- WebSocket, just enough
const frame = (op, data) => { const n = data.length, head = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : (() => { const h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); return h; })(); return Buffer.concat([head, data]); };
function talk(socket, { onText, onClose }, delay) {
  let buf = Buffer.alloc(0), parts = [], open = true;
  const over = () => { if (!open) return; open = false; socket.destroy(); onClose(); };
  // --delay: half on the way in, half on the way out. A queue, so that messages are late but never out of order, as on a real line
  const line = () => { const q = []; let last = 0; return (fn) => { if (!delay) return fn(); last = Math.max(last, Date.now() + (delay[0] + Math.random() * (delay[1] - delay[0])) / 2); q.push(fn); setTimeout(() => q.shift()(), last - Date.now()); }; }, later = line(), inward = line(), arrive = (text) => inward(() => open && onText(text));
  socket.on('data', (d) => {
    buf = Buffer.concat([buf, d]);
    while (open && buf.length >= 2) {
      const fin = buf[0] & 0x80, op = buf[0] & 15, masked = buf[1] & 0x80; let n = buf[1] & 127, at = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; } else if (n === 127) { over(); return; } // nothing here is that long
      if (!masked) { over(); return; } if (buf.length < at + 4 + n) return;
      const mask = buf.subarray(at, at + 4), data = Buffer.from(buf.subarray(at + 4, at + 4 + n)); for (let i = 0; i < n; i++) data[i] ^= mask[i & 3]; buf = buf.subarray(at + 4 + n);
      if (op === 8) { if (socket.writable) socket.write(frame(8, data.subarray(0, 2))); over(); return; } if (op === 9) { socket.write(frame(10, data)); continue; } if (op === 10) continue;
      parts.push(data); if (parts.reduce((s, p) => s + p.length, 0) > MOST.teacher) { over(); return; } if (fin) { const text = Buffer.concat(parts).toString('utf8'); parts = []; arrive(text); }
    }
  });
  for (const e of ['close', 'end', 'error']) socket.on(e, over);
  return { send: (o) => { const text = Buffer.from(JSON.stringify(o)); later(() => { if (open && socket.writable) socket.write(frame(1, text)); }); }, close: () => later(() => { if (!open) return; if (socket.writable) socket.end(frame(8, Buffer.from([3, 232]))); over(); }) };
}

// ---------------------------------------------------------------- classes
export function startRelay({ port = 8123, lan = false, delay = null, gone = 600 } = {}) {
  const classes = new Map(); // code -> { key, teacher, kids: Map(id -> conn), goneAt }
  const end = (code) => { const c = classes.get(code); if (!c) return; classes.delete(code); for (const k of [c.teacher, ...c.kids.values()]) if (k) { k.send({ r: 'over' }); k.role = null; k.close(); } };
  const all = (c, m) => { for (const k of c.kids.values()) k.send(m); };
  const lost = (code, conn) => { // a connection has closed, or has been silent too long
    const c = classes.get(code); if (!c || !conn.role) return; if (conn.role === 'teacher' && c.teacher === conn) { c.teacher = null; c.goneAt = Date.now(); all(c, { r: 'teacher', here: false }); } else if (conn.role === 'child' && c.kids.get(conn.id) === conn) { c.kids.delete(conn.id); c.teacher?.send({ r: 'left', from: conn.id }); } conn.role = null; };
  const sweep = (code) => { const c = classes.get(code); if (!c) return; for (const k of [c.teacher, ...c.kids.values()]) if (k && Date.now() - k.last > SILENT) { lost(code, k); k.close(); } if (!c.teacher && Date.now() - c.goneAt > gone * 1000) end(code); };
  const timer = setInterval(() => { for (const code of classes.keys()) sweep(code); }, 1000); timer.unref();

  function hear(code, conn, text) {
    let m; try { m = JSON.parse(text); } catch { return; } if (!m || typeof m !== 'object') return; const now = Date.now(); conn.last = now; let c = classes.get(code);
    if (m.r === 'ping') { conn.send({ r: 'pong', c: m.c, s: now }); return; }
    if (m.r === 'teach' && !conn.role && typeof m.key === 'string' && m.key.length >= 16) {
      if (!c) { if (!m.fresh) { conn.send({ r: 'over' }); conn.close(); return; } c = { key: m.key, teacher: null, kids: new Map(), goneAt: now }; classes.set(code, c); }
      if (c.key !== m.key) { conn.send({ r: 'taken' }); conn.close(); return; } const old = c.teacher; if (old) { old.role = null; old.send({ r: 'out' }); old.close(); }
      conn.role = 'teacher'; c.teacher = conn; conn.send({ r: 'in', kids: [...c.kids.keys()] }); all(c, { r: 'teacher', here: true }); return;
    }
    if (m.r === 'join' && !conn.role && /^[\w-]{8,40}$/.test(m.id)) {
      sweep(code); c = classes.get(code); if (!c) { conn.send({ r: 'over' }); conn.close(); return; } const old = c.kids.get(m.id); if (old) { old.role = null; old.close(); c.kids.delete(m.id); }
      if (c.kids.size >= SEATS) { conn.send({ r: 'full' }); conn.close(); return; } conn.role = 'child'; conn.id = m.id; c.kids.set(m.id, conn); conn.send({ r: 'in', teacher: !!c.teacher }); return;
    }
    if (!c || !conn.role) return;
    if (conn.role === 'child') { // to the teacher and nobody else
      if (text.length > MOST.child) return; if (now - (conn.since ?? 0) > 1000) { conn.since = now; conn.count = 0; } if (++conn.count > 15 || m.r) return; c.teacher?.send({ ...m, from: conn.id }); return; }
    if (m.r === 'end') { end(code); return; } if (m.r === 'out') { const k = c.kids.get(m.to); if (k) { c.kids.delete(m.to); k.role = null; k.send({ r: 'out' }); k.close(); } return; } if (m.r) return;
    if (m.to) { const { to, ...rest } = m; c.kids.get(to)?.send(rest); } else all(c, m);
  }

  const sockets = new Set(), server = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/plain' }).end('The class relay is running.\n'); });
  server.on('upgrade', (req, socket) => {
    const code = new URL(req.url, 'http://x').pathname.match(CODE)?.[1], key = req.headers['sec-websocket-key']; if (!code || !key) { socket.end('HTTP/1.1 404 Not Found\r\n\r\n'); return; }
    socket.setNoDelay(true); sockets.add(socket); socket.on('close', () => sockets.delete(socket)); socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`);
    const conn = { role: null, id: null, last: Date.now() }; Object.assign(conn, talk(socket, { onText: (t) => hear(code, conn, t), onClose: () => lost(code, conn) }, delay));
  });
  return new Promise((ok, no) => { server.on('error', no); server.listen(port, lan ? undefined : '127.0.0.1', () => ok({ port: server.address().port, classes, stop: () => { clearInterval(timer); for (const s of sockets) s.destroy(); server.close(); } })); });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opt = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3), lan = process.argv.includes('--lan');
  const r = await startRelay({ port: Number(process.argv[2]) || 8123, lan, delay: opt('delay')?.split(',').map(Number) ?? null, gone: Number(opt('gone') ?? 600) });
  console.log(`class relay on ws://localhost:${r.port}${lan ? ', open to other devices on this network' : ''}`);
}

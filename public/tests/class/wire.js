// The line to the relay: connects, comes back by itself, and keeps a clock that every device in the class shares. PROTOCOL.md says what is sent.
import { relay } from './config.js';

/** A tick that goes on while the page is hidden: the browser slows a hidden page's own timers down to one a minute. */
export function steady(ms, fn) { const w = new Worker(URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: 'text/javascript' }))); w.onmessage = fn; return () => w.terminate(); }

export function connect({ code, hello, onMessage, onLine }) {
  let ws = null, closed = false, tries = 0, heard = 0, samples = [], again = 0;
  const wire = {
    up: false, rtt: 0, offset: 0, drops: 0, // drops: how often the line was lost since this page was loaded
    /** The class's clock (the relay's), in ms: the same moment on every device. */
    now: () => performance.now() + wire.offset, get synced() { return samples.length > 2; },
    send(m) { if (ws?.readyState !== 1) return false; ws.send(JSON.stringify(m)); return true; },
    close() { closed = true; stop(); clearTimeout(again); ws?.close(); },
    drop() { ws?.close(); }, // for the checks: the line goes down
  };
  const ping = () => wire.send({ r: 'ping', c: performance.now() });
  function pong({ c, s }) { // the quickest answer of the last few says best what the relay's clock shows
    const rtt = performance.now() - c; samples.push({ rtt, offset: s - (c + rtt / 2) }); if (samples.length > 9) samples.shift(); const best = samples.reduce((a, b) => (b.rtt < a.rtt ? b : a)); wire.rtt = best.rtt; wire.offset = best.offset; }
  function open() {
    if (closed) return; const mine = ws = new WebSocket(`${relay}/c/${code}`); heard = performance.now();
    mine.onopen = () => { if (mine !== ws) return; tries = 0; wire.send(hello()); for (let i = 0; i < 6; i++) setTimeout(ping, i * 90); };
    mine.onmessage = (e) => { if (mine !== ws) return; heard = performance.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m.r === 'pong') { pong(m); return; } if (m.r === 'in') { wire.up = true; onLine?.(true); } if (['over', 'full', 'out', 'taken'].includes(m.r)) { closed = true; stop(); wire.up = false; } onMessage(m); };
    mine.onclose = () => { if (mine !== ws) return; const was = wire.up; wire.up = false; if (closed) return; if (was) wire.drops++; if (was || tries === 0) onLine?.(false); clearTimeout(again); again = setTimeout(open, Math.min(3000, 400 * 2 ** tries++)); };
  }
  let n = 0; const stop = steady(5000, () => { if (closed) return; if (performance.now() - heard > 25000 && ws?.readyState !== 0) { const old = ws; ws = null; old?.close(); if (wire.up) { wire.up = false; wire.drops++; onLine?.(false); } open(); return; } if (n++ % 2) ping(); });
  // a phone that has slept: its clock may have stood still, and its line may be dead without saying so
  document.addEventListener('visibilitychange', () => { if (document.hidden || closed) return; samples = []; for (let i = 0; i < 4; i++) setTimeout(ping, i * 90); });
  addEventListener('online', () => { if (!closed && !wire.up) { clearTimeout(again); tries = 0; open(); } });
  open(); return wire;
}

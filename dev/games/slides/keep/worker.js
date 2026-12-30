// The worker of the class slides. It answers from the copies on the device, so that a class opens at once, and opens without a connection if the classes were kept (sync.js).
//   code, pictures, letters, music   their names change with what is in them: the copy, if there is one, is always right
//   the pages                        from the network, so that a change arrives the next time somebody opens a class; the kept copy when there is no answer in 4 seconds
// To switch it off everywhere: node bbb/build.mjs <folder> --no-worker writes one that clears itself away.
import { STORE, kept, sync } from './sync.js';
const HOME = new URL('./', location.href).href, FILES = ['b/', 'p/'].map((f) => new URL('../' + f, HOME).href);
addEventListener('install', () => skipWaiting());
addEventListener('activate', (e) => e.waitUntil(registration.navigationPreload?.enable().catch(() => 0)));
/** Safari asks for sound in pieces, and plays nothing if it is given the whole */
async function piece(r, range) { const m = /^bytes=(\d*)-(\d*)$/.exec(range); if (!m) return r; const b = await r.blob(), n = b.size, from = m[1] ? +m[1] : n - m[2], to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (from > to || from < 0) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') ?? '', 'Content-Range': `bytes ${from}-${to}/${n}`, 'Content-Length': to - from + 1, 'Accept-Ranges': 'bytes' } }); }
async function fromHere(e) { const q = e.request, range = q.headers.get('Range'), c = await caches.open(STORE).catch(() => null), had = await c?.match(q.url); if (had) return range ? piece(had, range) : had;
  const r = await fetch(q); if (c && !range && r.status === 200 && !/html/.test(r.headers.get('Content-Type'))) { const copy = r.clone(); e.waitUntil(c.put(q.url, copy).catch(() => 0)); } return r; }
async function page(e) { const u = new URL(e.request.url), copy = () => caches.open(STORE).then((c) => c.match(u.origin + u.pathname)).catch(() => null), net = (async () => (await e.preloadResponse) ?? fetch(e.request))(); net.catch(() => 0);
  const slow = new Promise((ok) => setTimeout(ok, 4000)).then(copy), r = await Promise.race([net.catch(copy), slow]) ?? await net;
  // a page behind a password: the browser asks for it only when no worker stands in between
  if (r.status === 401) { await registration.unregister(); return new Response('<script>location.reload()</script>', { headers: { 'Content-Type': 'text/html' } }); } return r; }
addEventListener('fetch', (e) => { const q = e.request; if (q.method !== 'GET') return; if (FILES.some((f) => q.url.startsWith(f))) e.respondWith(fromHere(e)); else if (q.mode === 'navigate' && q.url.startsWith(HOME)) e.respondWith(page(e)); });
// an installed copy on Android is brought up to date by itself, about once a day, on a connection the phone thinks good enough
addEventListener('periodicsync', (e) => { if (e.tag === 'classes') e.waitUntil(kept(HOME).then((k) => k && sync(HOME))); });

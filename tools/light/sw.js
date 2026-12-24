// light build: the service worker (tools/light/sw.js, stamped by build.mjs). One job: play again with no network.
//
// - A file with a hash in its name never changes: cache first, for ever. One cache holds them for every game, so a
//   new build downloads only the files that changed.
// - A page (HTML) is answered from the cache at once and refreshed behind (a new build shows on the visit after).
// - A game is held for offline play when its page asks ({type:'game'}): first the files the page already has (they
//   come from the browser's HTTP cache, no bytes), then the rest of <game>/precache.json.
// - A picture named *.a.webp has a smaller AVIF beside it (*.avif). When this browser decodes AVIF and the WebP is
//   not already here, the AVIF is fetched and answered in its place.
const BUILD = '__BUILD__';
const FILES = 'light-files-v1', PAGES = 'light-pages-v1';
const HASHED = /\.[0-9a-f]{10}\.(?:a\.)?[a-z0-9]+$/;
const HAS_AVIF = /\.a\.webp$/;
const avifOf = (p) => p.replace(HAS_AVIF, '.avif');
const TINY_AVIF = '__AVIF__';
let avif = null;
// (a decoder that never answers must not hang every picture request behind it: after 3 s the answer is "no")
const canAvif = () => (avif ??= Promise.race([(async () => {
  try { await createImageBitmap(new Blob([Uint8Array.from(atob(TINY_AVIF), (c) => c.charCodeAt(0))], { type: 'image/avif' })); return true; } catch { return false; }
})(), new Promise((r) => setTimeout(() => r(false), 3000))]));

const ROOT = new URL(self.registration.scope).pathname;
// Nothing is fetched at install: the first visit's connection belongs to the game being opened.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { await self.clients.claim(); await sweep(); })()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (HASHED.test(url.pathname)) e.respondWith(hashed(req, url.pathname));
  else if (req.mode === 'navigate') e.respondWith(page(e, req, url.pathname));
  else e.respondWith(fetch(req).then(async (r) => { if (r.ok) (await caches.open(PAGES)).put(url.pathname, r.clone()); return r; })
    .catch(async () => (await (await caches.open(PAGES)).match(url.pathname)) ?? Response.error()));
});

async function hashed(req, key) {
  const cache = await caches.open(FILES);
  let hit = await cache.match(key);
  if (!hit && HAS_AVIF.test(key)) {
    // a held AVIF answers any request for its WebP: it is only ever stored when this browser decoded AVIF, and hold()
    // keeps the AVIF alone (a fetch() from script sends Accept: */* and would otherwise go to the network and fail
    // offline). Only a picture request goes to the network for one, and only then is the decoder asked.
    hit = await cache.match(avifOf(key));
    if (!hit && (req.headers.get('accept') || '').includes('image/avif') && await canAvif()) { const r = await fetch(avifOf(key)).catch(() => null); if (r?.status === 200) { cache.put(avifOf(key), r.clone()); hit = r; } }
  }
  if (!hit) {
    const r = await fetch(key);
    if (r.status === 200) cache.put(key, r.clone());
    hit = r;
  }
  return ranged(req, hit);
}
/** A <video> or <audio> element asks for byte ranges; a whole cached file has to be cut to answer one. */
async function ranged(req, res) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || res.status !== 200) return res;
  const buf = await res.arrayBuffer(), from = +m[1], to = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(from, to + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range': `bytes ${from}-${to}/${buf.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
}
/** A page that is HELD (its precache.json is stored) is answered from the cache and NOT refreshed here: its HTML names
 * hashed files, and a newer HTML whose files are not all held yet would not play offline. hold() swaps the HTML and
 * the list together, after every file of the new build is in. Any other page: cache at once, refreshed behind. */
async function page(e, req, key) {
  const cache = await caches.open(PAGES);
  const hit = await cache.match(key);
  if (hit && key.endsWith('/') && await cache.match(key + 'precache.json')) return hit;
  const net = fetch(req).then((r) => { if (r.ok) cache.put(key, r.clone()); return r; });
  if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
  return net;
}

// A game is held first, then the landing page and what it shows (so the home button works with no network too).
self.addEventListener('message', (e) => {
  const d = e.data;
  if (d?.type !== 'game') return;
  e.waitUntil((async () => {
    const ok = await hold(d, e.source);
    if (ok && d.dir !== ROOT && !d.lite) await hold({ ...d, dir: ROOT, used: [], shell: true }, e.source);
  })());
});

async function hold(d, client) {
  const files = await caches.open(FILES), pages = await caches.open(PAGES);
  const say = (state, more) => client?.postMessage({ type: 'offline', state: d.shell ? 'shell-' + state : state, dir: d.dir, build: BUILD, ...more });
  try {
    // 1. what the page already fetched: straight out of the HTTP cache
    await Promise.all((d.used || []).map(async (u) => {
      const p = new URL(u).pathname;
      if (new URL(u).origin === location.origin && HASHED.test(p) && !(await files.match(p))) { const r = await fetch(p, { cache: 'force-cache' }); if (r.status === 200) await files.put(p, r); }
    }));
    // the page and its list are stored LAST, together, so the stored page never names a file that is not held
    const html = await fetch(d.dir, { cache: 'no-cache' });
    for (const u of ['manifest.webmanifest', 'icons/icon-192.png']) if (!(await pages.match(ROOT + u))) { const r = await fetch(ROOT + u).catch(() => null); if (r?.ok) await pages.put(ROOT + u, r); }
    if (d.lite) { if (html.ok && !(await pages.match(d.dir + 'precache.json'))) await pages.put(d.dir, html); say('lite'); return true; }
    // 2. everything else the game can ask for
    const res = await fetch(d.dir + 'precache.json', { cache: 'no-cache' });
    if (!res.ok || !html.ok) throw new Error('page or list ' + html.status + ' ' + res.status);
    const list = await res.clone().json();
    const want = [];
    for (let u of list.urls) {
      if (!d.opus && u.endsWith('.webm')) u = u.replace(/webm$/, 'mp3');
      if (await files.match(u)) continue;
      if (HAS_AVIF.test(u)) { if (await files.match(avifOf(u))) continue; if (await canAvif()) u = avifOf(u); }
      want.push(u);
    }
    say('loading', { todo: want.length });
    let next = 0, bytes = 0;
    await Promise.all([0, 1, 2].map(async () => {
      while (next < want.length) {
        const u = want[next++], r = await fetch(u);
        if (r.status !== 200) throw new Error(u + ' ' + r.status);
        bytes += +(r.headers.get('content-length') || 0);
        await files.put(u, r);
      }
    }));
    await pages.put(d.dir, html); await pages.put(d.dir + 'precache.json', res);
    say('ready', { files: list.urls.length, fetched: want.length, bytes });
    return true;
  } catch (err) { say('failed', { error: String(err) }); return false; }
}

/** After a new build: drop hashed files that no held page lists any more. */
async function sweep() {
  const files = await caches.open(FILES), pages = await caches.open(PAGES);
  const lists = (await pages.keys()).filter((r) => r.url.endsWith('/precache.json'));
  if (!lists.length) return;
  const keep = new Set();
  for (const r of lists) { const j = await (await pages.match(r)).json().catch(() => null); if (!j) return; for (const u of j.urls) { keep.add(u); keep.add(u.replace(/webm$/, 'mp3')); keep.add(avifOf(u)); } }
  for (const r of await files.keys()) if (!keep.has(new URL(r.url).pathname)) await files.delete(r);
}

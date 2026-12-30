// Keeps the classes on a device, and brings what is kept up to date. Used by the page (keep.js) and by the worker (worker.js).
// keep.json, written by bbb/build.mjs, lists every file with its size, and holds the pages themselves. Every file but the pages has a name that changes with what is in it,
// so whatever has the right name is right: an update fetches only names that are not here yet. The pages are put in place last, when all they ask for is here:
// a device that loses its connection half way goes on with the classes it had.
export const STORE = 'class-files', KEPT = 'kept';
const read = async (c, name) => (await c.match(name))?.json().catch(() => null), write = (c, name, v) => c.put(name, new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } }));
/** what is kept here: { v, at, bytes } or null. at: when it was last compared with what is new */
export const kept = async (base) => globalThis.caches ? (await read(await caches.open(STORE), new URL(KEPT, base).href)) ?? null : null;
async function get(url) { for (let n = 0; ; n++) { try { const r = await fetch(url); if (r.ok && !/html/.test(r.headers.get('Content-Type'))) return r; if (r.ok || r.status === 404) throw new Error('gone: ' + url); throw 0; } catch (e) { if (n > 4 || e?.message?.startsWith('gone')) throw e; await new Promise((ok) => setTimeout(ok, 500 * 2 ** n)); } } }
/** base: the address of the folder with the pages. tell(done, all): how many bytes of what is new are here. Returns { v, bytes, fresh: how many files were fetched } */
export async function sync(base, tell = () => {}) {
  const r = await fetch(new URL('keep.json', base), { cache: 'no-cache' }); if (!r.ok) throw new Error('no list: ' + r.status); const list = await r.json(), c = await caches.open(STORE), key = new URL(KEPT, base).href, was = await read(c, key);
  const url = (f) => new URL(f, base).href, here = new Set((await c.keys()).map((q) => q.url)), all = list.files.reduce((n, [, b]) => n + b, 0), miss = list.files.filter(([f]) => !here.has(url(f))), need = miss.reduce((n, [, b]) => n + b, 0); let done = 0; tell(0, need, all);
  const line = [...miss]; await Promise.all(Array.from({ length: 10 }, async () => { while (line.length) { const [f, b] = line.shift(); await c.put(url(f), await get(url(f))); done += b; tell(done, need, all); } }));
  for (const [f, text] of Object.entries(list.pages)) await c.put(url(f), new Response(text, { headers: { 'Content-Type': f.endsWith('.webmanifest') ? 'application/manifest+json' : 'text/html; charset=utf-8' } }));
  // a class that is open may still ask for a file of the version before: that one stays until the next change
  const names = list.files.map(([f]) => f), before = was ? (was.v === list.v ? was.before : was.names) ?? [] : [], good = new Set([...names, ...before, ...Object.keys(list.pages)].map(url)); good.add(key); for (const q of await c.keys()) if (!good.has(q.url)) await c.delete(q);
  await write(c, key, { v: list.v, at: Date.now(), bytes: all, names, before }); return { v: list.v, bytes: all, fresh: miss.length, got: need };
}

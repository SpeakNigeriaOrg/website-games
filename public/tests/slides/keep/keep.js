// "Keep the classes on this device": the line on the list of classes. Only in a built copy (bbb/build.mjs): beside the code there is no list of files to keep.
import { STORE, kept, sync } from './sync.js';
const HOME = new URL('./', location.href).href, MB = (n) => Math.max(1, Math.round(n / 1048576));
/** first: what to say when nothing is kept yet. BUILT is the size of everything, in MB */
export async function keeper(box, first = 'Then they open without waiting, and without the internet. When something in them changes, only that part is fetched.') {
  if (typeof BUILT === 'undefined' || !BUILT || !navigator.serviceWorker || !globalThis.caches) return; const el = (t, o, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
  const say = el('p'), bar = el('progress', { hidden: true }), go = el('button', { type: 'button' }), off = el('button', { type: 'button', className: 'quiet', textContent: 'Remove from this device' }), put = el('button', { type: 'button', textContent: 'Put it with my apps', hidden: true }); box.append(el('h2', { textContent: 'Keep the classes on this device' }), say, bar, el('div', {}, go, put, off)); box.hidden = false;
  const show = async () => { const k = await kept(HOME); off.hidden = !k; go.hidden = false; bar.hidden = true; go.textContent = k ? 'Look for changes now' : 'Keep them here'; say.textContent = k ? `All the classes are on this device (${MB(k.bytes)} MB). They open without the internet. Last checked ${new Date(k.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}.` : `All the classes, pictures and music: ${BUILT} MB, once. ${first}`; return k; };
  let on = false; const run = async (quiet) => { if (on) return; on = true; go.hidden = off.hidden = true; try { await navigator.serviceWorker.register(new URL('sw.js', HOME), { updateViaCache: 'none' }); if (!quiet) navigator.storage?.persist?.().catch(() => 0);
      const r = await sync(HOME, (n, need) => { if (!need) return; bar.hidden = false; bar.max = need; bar.value = n; say.textContent = `${(n / 1048576).toFixed(1)} of ${(need / 1048576).toFixed(1)} MB`; }); navigator.serviceWorker.ready.then((w) => w.periodicSync?.register('classes', { minInterval: 864e5 })).catch(() => 0); await show(); if (!quiet && !r.fresh) say.textContent += ' Nothing has changed since.'; }
    catch (e) { const k = await show(); if (!quiet) say.textContent = e?.name === 'QuotaExceededError' ? 'There is not enough room on this device.' : `The connection stopped. ${k ? 'The classes you had are still here.' : 'What has arrived is kept: touch the button to go on.'}`; } on = false; };
  go.onclick = () => run(false); off.onclick = async () => { await caches.delete(STORE); await show(); };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); put.hidden = false; put.onclick = async () => { put.hidden = true; e.prompt(); }; });
  if (await show()) run(true); // kept already: every visit looks for changes
}

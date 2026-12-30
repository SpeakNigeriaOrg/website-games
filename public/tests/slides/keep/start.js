// Every page of the class slides starts the worker (worker.js), in a built copy (bbb/build.mjs) only.
/** the worker waits until the page has what it needs */
export function worker() { if (typeof BUILT === 'undefined' || !BUILT || !navigator.serviceWorker) return; const go = () => setTimeout(() => navigator.serviceWorker.register(new URL('sw.js', location.href), { updateViaCache: 'none' }).catch(() => 0), 3000); if (document.readyState === 'complete') go(); else addEventListener('load', go); }

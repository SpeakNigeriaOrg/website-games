// The lessons sit behind the same shared password as the trial games (functions/tests/_middleware.js). Nothing here is secret: the password
// only keeps people who arrive from a search out of pages that are not ready. To change it, set TESTS_PASSWORD for this Worker, or the fallback.
const FALLBACK = 'tryout';
const SAFE = { 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'geolocation=(), microphone=(), camera=()', 'Strict-Transport-Security': 'max-age=31536000' };

export default {
  async fetch(request, env) {
    const want = env.TESTS_PASSWORD || FALLBACK, given = request.headers.get('Authorization') || ''; let ok = false;
    if (given.startsWith('Basic ')) { try { const text = atob(given.slice(6)); ok = text.slice(text.indexOf(':') + 1) === want; } catch { ok = false; } }
    if (!ok) return new Response('These lessons are not open yet. Ask Speak Nigeria for the password.', { status: 401, headers: { ...SAFE, 'WWW-Authenticate': 'Basic realm="Speak Nigeria lessons", charset="UTF-8"', 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
    const url = new URL(request.url);
    if (url.pathname === '/') return new Response(null, { status: 302, headers: { ...SAFE, Location: '/yoruba/', 'Cache-Control': 'no-store' } });
    const page = await env.ASSETS.fetch(request), out = new Response(page.body, page);
    for (const [k, v] of Object.entries(SAFE)) out.headers.set(k, v);
    // files in b/ and the media list have names that change with what is in them, so a browser may keep them. Everything else is asked for again.
    const named = page.status === 200 && /^\/(b\/[^/]+|media-map\.[0-9a-f]+\.js)$/.test(url.pathname);
    out.headers.set('Cache-Control', named ? 'private, max-age=31536000, immutable' : 'no-cache');
    return out;
  },
};

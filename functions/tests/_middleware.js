// The trial games at /tests/ sit behind one shared password. Nothing here is secret: the password only keeps
// people who arrive from a search out of games that are not ready. The browser asks once and remembers it.
// Any user name is accepted. To change the password, set TESTS_PASSWORD in the Pages project's settings
// (Settings > Variables and Secrets), or change the fallback below.
const FALLBACK = 'tryout';
const STAY_OUT = 'noindex, nofollow, noarchive';

// A class link (/tests/class/?c=CODE) opens without the password, so that a teacher or a family needs only the link. It leaves a cookie
// that lets that browser fetch the files the class page is made of, and no other page: every other page still asks.
const LINK = /^[a-z2-9]{8}$/, PASS = 'class-guest';
const PARTS = /^\/tests\/(?:(?:class|space-play|engine|content|fonts|art)\/.+\.(?:js|mjs|css|json|woff2?|png|jpe?g|webp|avif|svg|mp3|m4a|ogg|wav)|media-map\.[0-9a-f]+\.js)$/;
const guest = (request, url) => {
  if (url.pathname === '/tests/class/' && LINK.test(url.searchParams.get('c') || '')) return 'link';
  return PARTS.test(url.pathname) && (request.headers.get('Cookie') || '').split(/;\s*/).includes(PASS + '=1') ? 'part' : null;
};

export async function onRequest({ request, env, next }) {
  const want = env.TESTS_PASSWORD || FALLBACK;
  const given = request.headers.get('Authorization') || '';
  let ok = false;
  if (given.startsWith('Basic ')) {
    try { const text = atob(given.slice(6)); ok = text.slice(text.indexOf(':') + 1) === want; } catch { ok = false; }
  }
  const by = ok ? null : guest(request, new URL(request.url));
  if (!ok && !by) {
    return new Response('These are trial games. Ask Speak Nigeria for the password.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Speak Nigeria trial games", charset="UTF-8"', 'X-Robots-Tag': STAY_OUT, 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  const page = await next();
  const out = new Response(page.body, page);
  out.headers.set('X-Robots-Tag', STAY_OUT);
  if (by === 'link') out.headers.append('Set-Cookie', `${PASS}=1; Path=/tests/; Max-Age=86400; Secure; HttpOnly; SameSite=Lax`);
  // Trial pages change many times a day. Without this a phone keeps a script for four hours and runs yesterday's code
  // under today's page. no-cache still lets the browser keep the file, but it must ask whether it has changed.
  // Only the built live classes (bbb/build.mjs) have files whose names change with what is in them: those are kept for a year.
  const named = /^\/tests\/[bp]\/[^/]+$/.test(new URL(request.url).pathname), kept = named && page.status === 200;
  // Pages answers with the landing page when a file is not there. A device must not keep that as if it were the file.
  if (kept && (page.headers.get('Content-Type') || '').startsWith('text/html')) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': STAY_OUT } });
  out.headers.set('Cache-Control', kept ? 'private, max-age=31536000, immutable' : 'no-cache');
  // the rest of the site switches the microphone off; the speaking turns of the trial games need it. One page alone may use the camera: the check before a live class
  const camera = /^\/tests\/slides\/ready(\.html)?$/.test(new URL(request.url).pathname) ? '(self)' : '()';
  out.headers.set('Permissions-Policy', `geolocation=(), microphone=(self), camera=${camera}`);
  return out;
}

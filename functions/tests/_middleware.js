// The trial games at /tests/ sit behind one shared password. Nothing here is secret: the password only keeps
// people who arrive from a search out of games that are not ready. The browser asks once and remembers it.
// Any user name is accepted. To change the password, set TESTS_PASSWORD in the Pages project's settings
// (Settings > Variables and Secrets), or change the fallback below.
const FALLBACK = 'tryout';
const STAY_OUT = 'noindex, nofollow, noarchive';

export async function onRequest({ request, env, next }) {
  const want = env.TESTS_PASSWORD || FALLBACK;
  const given = request.headers.get('Authorization') || '';
  let ok = false;
  if (given.startsWith('Basic ')) {
    try { const text = atob(given.slice(6)); ok = text.slice(text.indexOf(':') + 1) === want; } catch { ok = false; }
  }
  if (!ok) {
    return new Response('These are trial games. Ask Speak Nigeria for the password.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Speak Nigeria trial games", charset="UTF-8"', 'X-Robots-Tag': STAY_OUT, 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  const page = await next();
  const out = new Response(page.body, page);
  out.headers.set('X-Robots-Tag', STAY_OUT);
  // Trial pages change many times a day. Without this a phone keeps a script for four hours and runs yesterday's code
  // under today's page. no-cache still lets the browser keep the file, but it must ask whether it has changed.
  out.headers.set('Cache-Control', 'no-cache');
  // the rest of the site switches the microphone off; the speaking turns of the trial games need it
  out.headers.set('Permissions-Policy', 'geolocation=(), microphone=(self), camera=()');
  return out;
}

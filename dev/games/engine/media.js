// Where recordings and pictures live. Write media('../art/goat.png') wherever a page needs a recording, picture or film, and use what it returns.
//
// Normally it returns what it was given: the file beside the code. When the site was assembled with the media bucket switched on
// (dev/games/media.config.json, tools/assemble_site.mjs) it returns the file's address in the bucket instead:
//   <address>/<fingerprint of the file's bytes>/<path in dev/games>
// A changed file therefore has a new address, and one that has not changed can be kept by the browser for ever. The list of fingerprints is
// media-map.<version>.js, which the assemble step writes and puts in every page. A file that is not in the list (not published yet) keeps
// its own address, so a page never asks for something that is not there. A bucket address given again comes back as it is.
//
// - Anything drawn on a canvas or used as a texture also needs crossOrigin = 'anonymous', set BEFORE src: the bucket is another origin.
// - HTML and CSS files name their pictures directly (src="../art/goat.png"): the assemble step rewrites those.
// - On localhost only, ?media=<address> tries a published copy and is remembered in the tab; ?media=off ends that.
// Runs in Node too (recording.js is tested there), where it changes nothing.
const SITE = new URL('..', import.meta.url).href;

/** A recording's name is long and random: its first eight characters are enough to look it up by (the publish tool checks they differ). */
export const shortName = (name) => name.match(/^((?:ex-)?[0-9a-f]{8})-[0-9a-f-]{27}\.mp3$/)?.[1] ?? name;

function tried() { // a trial on the dev server
  if (!['localhost', '127.0.0.1'].includes(globalThis.location?.hostname)) return null;
  let at = new URLSearchParams(location.search).get('media');
  try { if (at === null) at = sessionStorage.getItem('sn-media'); else sessionStorage.setItem('sn-media', at); } catch { /* no storage: this page only */ }
  if (!at) return null;
  if (at === 'off') return { off: true };
  const ask = new XMLHttpRequest(); ask.open('GET', `${at.replace(/\/$/, '')}/maps/latest.json`, false); ask.send(); // synchronous, so that media() can be: only ever on localhost
  if (ask.status !== 200) throw new Error(`?media=${at}: no maps/latest.json there (${ask.status})`);
  return { ...JSON.parse(ask.responseText), at: at.replace(/\/$/, '') };
}
const trial = tried(), MAP = trial?.off ? null : trial ?? globalThis.SN_MEDIA ?? null;

/** The bucket's address, or null when recordings and pictures are served beside the code. */
export const bucket = MAP?.at ?? null;

/** An address as the page would write it (relative to the page, or whole) -> the address to load. */
export function media(url) {
  if (!MAP || !url) return url;
  const whole = new URL(url, document.baseURI).href;
  if (!whole.startsWith(SITE)) return url;
  const file = decodeURI(whole.slice(SITE.length).replace(/[?#].*$/, '')), cut = file.lastIndexOf('/') + 1, print = MAP.files[file.slice(0, cut)]?.[shortName(file.slice(cut))];
  return print ? `${MAP.at}/${print}/${file}` : url;
}

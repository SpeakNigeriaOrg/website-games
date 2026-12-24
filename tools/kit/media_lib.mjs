// What counts as media, where it goes in the bucket, and what must never go there. Shared by publish.mjs, media_server.mjs and
// tools/assemble_site.mjs, so that the three can never disagree.
//
// In the bucket:   suite/<fingerprint>/<path in dev/games>      e.g. suite/3fa9c1d2/content/img/aja_dog.webp   (kept for ever, never changed)
//                  suite/maps/<version>.json                    the list of one publish: path -> fingerprint       (kept for ever, never changed)
//                  suite/maps/latest.json                       the newest list, written last; only trials on localhost read it
// The rest of that bucket belongs to others (story/, and the dictionary platform's words/ syllables/ images/ videos/ staging/). Everything here
// begins with suite/, and nothing here deletes.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { usable } from '../../dev/games/engine/recording.js';
import { shortName } from '../../dev/games/engine/media.js';

export const REPO = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, ''), GAMES = path.join(REPO, 'dev', 'games');
export const PREFIX = 'suite', BUCKET = 'speak-nigeria-game-media';
export const CONFIG = 'media.config.json', RECORD = 'media-map.json'; // both in dev/games
const TYPES = { mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif' };
export const MOST_BYTES = 10 * 1024 * 1024;
const ENDINGS = Object.keys(TYPES).join('|'), IS = new RegExp(`\\.(${ENDINGS})$`, 'i');

/** One rule, by kind: every recording, film and picture is media. Fonts, drawings in code (svg), data and code stay with the pages. */
export const isMedia = (file) => IS.test(file);
export const fingerprint = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 8);
export const keyOf = (file, print) => `${PREFIX}/${print}/${file}`;
/** The two headers every object is stored with. */
export const headersFor = (key) => ({ 'content-type': key.endsWith('.json') ? 'application/json' : TYPES[key.split('.').pop().toLowerCase()], 'cache-control': key === `${PREFIX}/maps/latest.json` ? 'no-cache' : 'public, max-age=31536000, immutable' });

/** Files of dev/games that are never part of a site: notes, tools, tests, candidates, and the two files that steer all this. */
export const notOfTheSite = (name) => name.endsWith('.md') || name.endsWith('.mjs') || name === 'test' || name === '.DS_Store' || name === CONFIG || name === RECORD || name === 'art_candidates';
export function* walk(dir, rel = '') {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (notOfTheSite(e.name)) continue; const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) yield* walk(path.join(dir, e.name), r); else yield r;
  }
}

/** Recordings that must not be published: path -> why. The kit decides, by the same question the pages ask (usable() in engine/recording.js). */
export function heldBack(games = GAMES) {
  const read = (f) => JSON.parse(fs.readFileSync(path.join(games, 'content', f), 'utf8')), kit = read('content.json').words, held = {}, named = new Set();
  const name = (f) => f && named.add(f);
  for (const w of kit) { name(w.audio); name(w.slow); for (const s of w.syllables) name(s.audio); if (w.audio && !usable(w)) held[`content/${w.audio}`] = `the kit rules this take of ${w.display} out (${w.id})`; }
  for (const e of read('examples.json').examples) { name(e.audio); if (e.releaseOk === false) held[`content/${e.audio}`] = 'a sentence whose speaker has not agreed to its release'; else if (e.captureFault) held[`content/${e.audio}`] = `a sentence with a recording fault (${e.captureFault})`; }
  for (const s of read('syllables.json').syllables) for (const c of [s.canonical, ...s.alternatives]) name(c?.audio);
  for (const s of read('standins.json').active) name(s.file);
  for (const f of fs.readdirSync(path.join(games, 'content', 'audio'))) if (!named.has(`audio/${f}`) && isMedia(f)) held[`content/audio/${f}`] = 'nothing in the kit names it, so nothing says it may be used';
  return held;
}

/** Every media file: { file, print, bytes, held }. held: why it stays out of the bucket, or null. */
export function survey(games = GAMES) {
  const held = heldBack(games), out = [], seen = new Map();
  for (const file of walk(games)) {
    if (!isMedia(file)) continue; const body = fs.readFileSync(path.join(games, file)), dir = path.dirname(file), s = `${dir}/${shortName(path.basename(file))}`;
    if (seen.has(s)) throw new Error(`${file} and ${seen.get(s)} begin alike: engine/media.js could not tell them apart (shortName)`); seen.set(s, file);
    out.push({ file, print: fingerprint(body), bytes: body.length, held: held[file] ?? (body.length > MOST_BYTES ? `over ${MOST_BYTES / 1048576} MB` : body.length === 0 ? 'empty' : null) });
  }
  return out;
}

export const readConfig = (games = GAMES) => JSON.parse(fs.readFileSync(path.join(games, CONFIG), 'utf8'));
export const readRecord = (file = path.join(GAMES, RECORD)) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);
/** { path: print } -> the shape engine/media.js reads: { 'content/audio/': { '1d7b0953': '3fa9c1d2' } } (see shortName). */
export function packed(files) { const out = {}; for (const [f, print] of Object.entries(files).sort()) { const cut = f.lastIndexOf('/') + 1; (out[f.slice(0, cut)] ??= {})[shortName(f.slice(cut))] = print; } return out; }

/** Swaps the media addresses written out in an HTML, CSS or JSON text. at: the text's own place in the site; find(path in the site) -> new address or null.
 * An address already in the bucket is first put back to what it was, so running it twice, or after the switch is turned off, is safe. */
export function rewrite(text, at, find, { bucket, site = 'https://games.speaknigeria.org/' }) {
  const token = new RegExp(`[^\\s"'()<>|,=;&]+\\.(?:${ENDINGS})\\b`, 'gi'), here = new URL(at, 'http://site/'), up = '../'.repeat(at.split('/').length - 1);
  return text.replace(token, (t) => {
    let file; const old = bucket && t.startsWith(bucket + '/') ? t.slice(bucket.length + 1).match(/^[0-9a-f]{8}\/(.+)$/)?.[1] : null;
    if (old) { file = old; const now = find(file); return now ?? (at.endsWith('.json') ? '/' : up) + file; }
    try { const u = new URL(t.startsWith(site) ? t.slice(site.length - 1) : t, here); if (u.host !== 'site') return t; file = decodeURI(u.pathname.slice(1)); } catch { return t; }
    return find(file) ?? t;
  });
}

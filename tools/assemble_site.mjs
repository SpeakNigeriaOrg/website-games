// Copies the Yorùbá game suite from a checkout's dev/games/ into this repo's public/, so it deploys at the site
// root next to the landing page and the older games: /path/, /river/, ..., /content/, /engine/, /art/.
//
// Left out: the dev "Games Lab" index (index.html: public/index.html is the landing page), the deprecated Frog Pond
// (pond/), and work in progress (art_candidates/, numbers/ and videos/ review pages, eq-listen/, notes).
//
//   node tools/assemble_site.mjs [--from <dir containing dev/games>]   (default: this repo)
//   node tools/assemble_site.mjs --tests   copies the whole lab into public/tests/ instead (see below)
//   --out <dir>        makes the site there and leaves public/ alone (it takes the rest of public/ along, so the folder can be served as it is)
//   --keep-files       with the media bucket on: leaves the recordings and pictures in the copy as well (for the first deploy after switching over)
//   --map <file> --address <url>   try another list of published media, at another address (tools/kit/publish.mjs --to; with --out only)
// Run after every kit and path rebuild, then commit public/.
//
// The media bucket (plan/media-bucket.md): dev/games/media.config.json says whether recordings and pictures come from it. When they do,
// every file that is published as it now is (dev/games/media-map.json) is left out of the copy and asked for in the bucket; a file that is new
// or has changed since, or that may not be published, is copied like the code and served beside the pages, so a page never plays an old recording
// or asks for a missing one. When they do not, the copy is complete.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { RECORD, fingerprint, isMedia, notOfTheSite, packed, readConfig, readRecord, rewrite } from './kit/media_lib.mjs';
import { packPages } from './pages/pack.mjs';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const given = (f) => { const i = process.argv.indexOf(f); if (i < 0) return null; const v = process.argv[i + 1]; if (!v || v.startsWith('--')) throw new Error(`${f} needs a value`); return v; };
const SRC = path.join(given('--from') ?? REPO, 'dev', 'games'), PUBLIC = path.join(REPO, 'public');
const OUT = given('--out'), DST = OUT ? path.resolve(OUT) : PUBLIC, TESTS = process.argv.includes('--tests');

const SKIP = new Set(['index.html', 'README.md', 'pond', 'art_candidates', 'numbers', 'videos', 'eq-listen']);
// folders in public/ that are not this script's: made or kept elsewhere
const PUBLIC_OWN = new Set(['phonics', 'tones', 'vocab', 'analytics', 'assets']);

// ---- the media bucket
const trial = given('--map') || given('--address'), config = readConfig(SRC);
if (trial && !OUT) throw new Error('--map and --address are for trying things out: they need --out, so that they never reach public/');
const ADDRESS = (given('--address') ?? config.address).replace(/\/$/, ''), ON = !!trial || config.useBucket === true;
const record = ON ? readRecord(given('--map') ?? path.join(SRC, RECORD)) : null;
if (ON && !record) throw new Error(`media.config.json says to use the bucket, but nothing has been published (no dev/games/${RECORD}). Run node tools/kit/publish.mjs first, or set "useBucket" to false.`);
const KEEP = process.argv.includes('--keep-files'), away = {}, stayed = []; // path -> fingerprint of what this copy asks the bucket for

let files = 0, bytes = 0;
function copy(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const name of fs.readdirSync(src)) if (!notOfTheSite(name)) copy(path.join(src, name), path.join(dst, name));
  } else {
    if (ON && isMedia(src)) {
      const rel = path.relative(SRC, src).split(path.sep).join('/'), print = record.list[rel];
      if (print && print === fingerprint(fs.readFileSync(src))) { away[rel] = print; if (!KEEP) return; } else stayed.push(rel);
    }
    if (st.size > 25 * 1024 * 1024) throw new Error(`${src} is over Cloudflare Pages' 25 MiB file limit`);
    fs.copyFileSync(src, dst);
    files++; bytes += st.size;
  }
}

/** Written once everything is in place: the list engine/media.js reads, a line in every page that loads it, and the addresses that HTML and CSS name themselves.
 * The list's name changes when the list does, and pages are never cached, so nobody goes by an old one. */
const texts = (dir, endings, out = []) => { if (fs.existsSync(dir)) for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) texts(p, endings, out); else if (endings.test(e.name)) out.push(p); } return out; };
function pointAt(root, mine, others = []) {
  for (const f of fs.existsSync(root) ? fs.readdirSync(root) : []) if (/^media-map\.[0-9a-f]+\.js$/.test(f)) fs.rmSync(path.join(root, f));
  const find = (file) => (away[file] ? `${ADDRESS}/${away[file]}/${file}` : null), change = (p, more = (t) => t) => { const was = fs.readFileSync(p, 'utf8'), now = more(rewrite(was, path.relative(root, p).split(path.sep).join('/'), find, { bucket: ADDRESS }), p); if (now !== was) fs.writeFileSync(p, now); };
  for (const p of others) change(p); // also when the bucket is off: puts back what an earlier run pointed at it
  if (!ON) return;
  const list = `globalThis.SN_MEDIA=${JSON.stringify({ at: ADDRESS, files: packed(away) })};\n`, name = `media-map.${createHash('sha256').update(list).digest('hex').slice(0, 12)}.js`;
  fs.writeFileSync(path.join(root, name), list); files++; bytes += list.length;
  for (const dir of mine) for (const p of texts(dir, /\.(html|css)$/)) change(p, (t) => {
    if (!p.endsWith('.html') || !/<script\b/i.test(t)) return t;
    const up = '../'.repeat(path.relative(root, p).split(path.sep).length - 1); return t.replace(/<script\b/i, `<script defer src="${up}${name}"></script>\n$&`); // before the first script: scripts that wait run in order
  });
}
function report(dst) {
  console.log(`copied ${files} files (${(bytes / 1024 / 1024).toFixed(1)} MB) from ${SRC} into ${dst}`);
  if (!ON) return;
  const n = Object.keys(away).length; console.log(`${n} recordings and pictures come from ${ADDRESS}${KEEP ? ' (and are in the copy as well, for pages people still have open)' : ' and are not in the copy'}`);
  if (stayed.length) console.log(`${stayed.length} are served beside the pages instead: they are not published as they now are. node tools/kit/publish.mjs --dry-run says which are new and which may not be published`);
}

/** The live classes open in seconds on a weak phone only when their code is put together in a few files (bbb/build.mjs, the same as on the class server). That needs `npm ci` in bbb/plugin once;
 * without it the pages stay as they are in dev/games/slides, which work too, but slowly. */
function slides(dst) {
  const build = path.join(REPO, 'bbb/build.mjs'), kit = path.join(REPO, 'bbb/plugin/node_modules/esbuild'); if (!fs.existsSync(build) || path.resolve(SRC) !== path.join(REPO, 'dev', 'games')) return;
  if (!fs.existsSync(kit)) { try { execFileSync('npm', ['ci', '--no-audit', '--no-fund', '--ignore-scripts'], { cwd: path.join(REPO, 'bbb/plugin'), stdio: 'ignore' }); } catch { console.log('The live classes were not put together (npm ci in bbb/plugin did not work): they are copied as they are.'); return; } }
  const to = fs.mkdtempSync(path.join(os.tmpdir(), 'slides-')); try { execFileSync(process.execPath, [build, to, '--plain'], { stdio: ['ignore', 'ignore', 'inherit'] }); fs.rmSync(path.join(to, 'plugin'), { recursive: true }); for (const f of fs.readdirSync(path.join(to, 'b'))) if (f.startsWith('plugin-')) fs.rmSync(path.join(to, 'b', f)); fs.cpSync(to, dst, { recursive: true }); } finally { fs.rmSync(to, { recursive: true, force: true }); }
}

// --tests: the whole Games Lab, its own index included, goes to public/tests/ for trial behind a password
// (functions/tests/_middleware.js asks for it and tells search engines to stay out). Nothing else in public/ is touched.
if (TESTS) {
  const dst = path.join(DST, 'tests');
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  for (const name of fs.readdirSync(SRC)) if (!notOfTheSite(name)) copy(path.join(SRC, name), path.join(dst, name));
  pointAt(dst, [dst]);
  slides(dst);
  await packPages(dst); // the lesson pages: few files, and the space for each picture kept
  report(dst);
  process.exit(0);
}

const ours = fs.readdirSync(SRC).filter((name) => !SKIP.has(name) && !notOfTheSite(name));
if (OUT) for (const name of fs.readdirSync(PUBLIC)) if (name !== 'tests' && !ours.includes(name) && !name.startsWith('media-map.')) fs.cpSync(path.join(PUBLIC, name), path.join(DST, name), { recursive: true });
for (const name of ours) {
  if (PUBLIC_OWN.has(name)) throw new Error(`dev/games/${name} would overwrite public/${name}`);
  const dst = path.join(DST, name);
  fs.rmSync(dst, { recursive: true, force: true });
  copy(path.join(SRC, name), dst);
}
// the landing page and the three older games name the kit's recordings and pictures by address
pointAt(DST, ours.map((name) => path.join(DST, name)).filter((p) => fs.statSync(p).isDirectory()), [path.join(DST, 'index.html'), ...[...PUBLIC_OWN].flatMap((d) => texts(path.join(DST, d), /\.(html|css|json)$/))].filter((p) => fs.existsSync(p)));
report(DST);

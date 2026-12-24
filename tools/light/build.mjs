// Light and offline build: takes dev/games and writes a deployable copy that is small on the wire and plays offline.
//
//   node tools/light/build.mjs --out <dir> --cache <dir> [--ssim 0.98] [--p5 0.92] [--kbps 24] [--hold kit|played] [--src dev/games]
//
// Before it: tools/light/images.py (WebP and AVIF ladders with SSIM) and tools/light/audio.py encode (Opus) must have
// filled <cache>. This script never encodes; it only chooses, renames, rewrites and reports. It writes ONLY under --out.
//
// What it does (the write-up is plan/prototypes/light-offline.md):
//  1. Every file gets a content hash in its name (art/frog.3fa9c1d2e4.webp), so it can be cached for ever.
//     HTML pages, sw.js, manifest.webmanifest and each page's precache.json keep their names and are always revalidated.
//  2. PNG -> WebP at the lowest quality whose SSIM reaches --ssim, plus an AVIF beside it when that is at least 10%
//     smaller at the same SSIM. A WebP that has an AVIF sibling is named *.a.webp; the sibling is the same name with
//     .avif. CSS gets image-set(); pictures set from HTML and script get the AVIF from the service worker.
//  3. MP3 -> Opus in WebM beside a byte-identical copy of the MP3 under the same stem (x.<hash>.webm, x.<hash>.mp3).
//     Every reference points at the .webm; a browser that cannot decode it swaps the ending (shim.js).
//  4. References are rewritten in place: only the file name changes, never the folder, so relative paths, BASE and
//     import.meta.url keep working. A path built in a template literal (`../art/dancer${i}.png`) is wrapped in __A(),
//     which looks the result up in a small table written into the page.
//  5. Per-game content packs (packs.mjs): the slice of content.json (and of other data files) one game uses.
//  6. Each page gets: the shim, modulepreload for its whole static import graph, a preload of its pack, the web
//     manifest, and <dir>/precache.json: everything the page can ask for, for the service worker.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { config } from './packs.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(HERE, '..', '..');
const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : dflt; };
const SRC = path.resolve(arg('src', path.join(REPO, 'dev', 'games')));
const OUT = path.resolve(arg('out'));
const CACHE = path.resolve(arg('cache'));
const SSIM = +arg('ssim', '0.98');
const P5 = +arg('p5', '0.92'); // floor for the worst twentieth of the picture: mean SSIM alone lets flat art go soft at its edges
const KBPS = +arg('kbps', '24');
// A game with no pack rule in packs.mjs can draw any word of the kit. 'kit' (default): the worker holds every word's
// recordings and picture for it, so it really plays offline (the same files serve every such game: paid for once).
// 'played': it holds only what the child has already met, and a round that draws a new word stalls offline.
const HOLD = arg('hold', 'kit');
if (!arg('out') || !arg('cache')) throw new Error('usage: build.mjs --out <dir> --cache <dir>');
if (OUT.startsWith(path.join(REPO, 'public')) || OUT.startsWith(SRC)) throw new Error('refusing to build into public/ or the source');

const posix = path.posix;
const sha = (b, n = 10) => crypto.createHash('sha1').update(b).digest('hex').slice(0, n);
const br = (b) => zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }).length;
const TEXT = new Set(['.js', '.css', '.json', '.html', '.svg', '.webmanifest', '.txt']);
const REF_EXT = 'png|webp|avif|jpg|jpeg|svg|mp3|mp4|wav|json|js|css|woff2';
// same list as tools/assemble_site.mjs, which builds today's public/
const SKIP_TOP = new Set(['README.md', 'pond', 'art_candidates', 'numbers', 'videos', 'eq-listen', ...(config.skip ?? [])]);
const SKIP_FILE = (name) => name.endsWith('.md') || name.endsWith('.mjs') || name === 'test' || name === '.DS_Store';

// ---------------------------------------------------------------- 1. the source files
const files = new Map(); // logical path (posix, relative to SRC) -> { abs, ext, kind, out: [names...], refs, ... }
(function walk(dir, rel) {
  for (const name of fs.readdirSync(dir).sort()) {
    if ((rel === '' && SKIP_TOP.has(name)) || SKIP_FILE(name)) continue;
    const abs = path.join(dir, name), r = rel ? rel + '/' + name : name;
    if (fs.statSync(abs).isDirectory()) walk(abs, r);
    else files.set(r, { abs, logical: r, ext: path.extname(name).toLowerCase(), bytes: fs.statSync(abs).size });
  }
})(SRC, '');
const dirOf = (p) => (p.includes('/') ? posix.dirname(p) : '');
const topOf = (p) => (p.includes('/') ? p.split('/')[0] : '');

// ---------------------------------------------------------------- 2. media: choose encodes, name them
// images.py keeps one folder per PNG, named by sha1(png bytes + its VERSION byte)
const LADDER_VERSION = 3;
const ladderOf = (abs) => { const key = crypto.createHash('sha1').update(Buffer.concat([fs.readFileSync(abs), Buffer.from([LADDER_VERSION])])).digest('hex'); const f = path.join(CACHE, 'img', key, 'ladder.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const audioIdx = fs.existsSync(path.join(CACHE, 'audio.json')) ? JSON.parse(fs.readFileSync(path.join(CACHE, 'audio.json'), 'utf8')) : { files: {} };
/** The smallest encode of one format at full size whose mean SSIM reaches the target and whose worst twentieth
 * (p5) reaches the floor; when none does, the one that reaches the mean with the best p5, else the best mean. */
function choose(rows, fmt, target, scale = 1) {
  const c = rows.filter((r) => r.fmt === fmt && r.scale === scale).sort((a, b) => a.bytes - b.bytes);
  return c.find((r) => r.ssim >= target && r.p5 >= P5) ?? c.filter((r) => r.ssim >= target).sort((a, b) => b.p5 - a.p5)[0] ?? c.sort((a, b) => b.ssim - a.ssim)[0];
}
const imageChoices = {}, noLadder = []; // logical -> { webp, avif|null, png }
const stemOf = (logical) => posix.basename(logical).replace(/\.[^.]+$/, '');
for (const [logical, f] of files) {
  if (f.ext === '.png') {
    const L = ladderOf(f.abs);
    if (!L) { f.kind = 'copy'; noLadder.push(logical); f.out = `${stemOf(logical)}.${sha(fs.readFileSync(f.abs))}${f.ext}`; continue; }
    const webp = choose(L.rows, 'webp', SSIM), avif0 = choose(L.rows, 'avif', SSIM);
    // an AVIF is kept when it is at least 10% smaller at the same quality, OR when it reaches the bar and no WebP does
    // (full-colour AVIF rungs from images.py: a browser without AVIF gets the best WebP there is, below the bar)
    const atBar = (r) => r.ssim >= SSIM && r.p5 >= P5;
    const avif = avif0 && ((atBar(avif0) && !atBar(webp)) || (avif0.ssim >= Math.min(SSIM, webp.ssim) && avif0.p5 >= Math.min(P5, webp.p5) && avif0.bytes <= 0.9 * webp.bytes)) ? avif0 : null;
    const h = sha(L.key + webp.file + (avif?.file ?? ''));
    f.kind = 'image'; f.webp = webp; f.avif = avif; f.cacheDir = path.join(CACHE, 'img', L.key);
    f.out = `${stemOf(logical)}.${h}${avif ? '.a' : ''}.webp`;
    f.outAvif = avif ? `${stemOf(logical)}.${h}.avif` : null;
    imageChoices[logical] = { key: L.key, png: L.png, webp: { q: webp.q, bytes: webp.bytes, ssim: webp.ssim, p5: webp.p5 }, avif: avif && { q: avif.q, bytes: avif.bytes, ssim: avif.ssim, p5: avif.p5, file: avif.file, sub: avif.sub ?? '420' }, w: L.w, h: L.h, alpha: L.alpha };
  } else if (f.ext === '.mp3') {
    const a = audioIdx.files[logical];
    const h = sha(fs.readFileSync(f.abs));
    f.kind = 'audio'; f.opus = a?.opus && fs.existsSync(a.opus) ? a.opus : null; f.guard = a?.guard ?? 'not encoded';
    f.mp3Only = !f.opus; // the tone guard kept it, or it was never encoded
    f.out = `${stemOf(logical)}.${h}.${f.mp3Only ? 'mp3' : 'webm'}`;
    f.outMp3 = `${stemOf(logical)}.${h}.mp3`;
  } else if (f.ext === '.html') f.kind = 'html';
  else if (['.js', '.css', '.json'].includes(f.ext)) f.kind = 'text';
  else if (['.txt', '.ico', '.xml'].includes(f.ext) || /LICENSE|CREDITS|OFL/.test(logical)) f.kind = 'plain'; // licences and credits keep their names
  else f.kind = 'copy'; // webp, mp4, woff2, svg, jpg, wav ...: hashed, bytes unchanged
  if (f.kind === 'copy') f.out = `${stemOf(logical)}.${sha(fs.readFileSync(f.abs))}${f.ext}`;
}

// ---------------------------------------------------------------- 3. references
const byBase = new Map(); // basename -> [logical]
for (const l of files.keys()) { const b = posix.basename(l); if (!byBase.has(b)) byBase.set(b, []); byBase.get(b).push(l); }
const STATIC_RE = new RegExp('(?<![\\w/.$}@%-])((?:\\.\\.?/)*(?:[\\w@%+~-]+/)*[\\w@%+~-][\\w@%+~.-]*\\.(?:' + REF_EXT + '))(\\?v=[\\w.-]+)?(?![\\w/-])', 'g');
const DYN_RE = new RegExp('(?<![\\w/.}-])((?:\\.\\.?/)*(?:[\\w@.-]|/|\\$\\{[^{}`]*\\})*\\$\\{[^{}`]*\\}(?:[\\w@.-]|/|\\$\\{[^{}`]*\\})*\\.(?:png|webp|mp3|mp4|js|json))(?![\\w/-])', 'g');
const unresolved = [];

/** A literal path written in `from` -> the logical file it means, or null. */
function resolveStatic(from, p) {
  const d = dirOf(from), norm = (x) => posix.normalize(x).replace(/^\.\//, '');
  const a = norm(posix.join(d, p));
  if (files.has(a)) return a;
  if (!p.startsWith('.')) {
    if (files.has(norm(p))) return norm(p);
    const hit = (byBase.get(posix.basename(p)) ?? []).filter((l) => l.endsWith('/' + p)); // 'combo/x.mp3' said relative to art/, or a bare 'where_bed.png' joined to '../art/' later
    if (hit.length === 1 && (p.includes('/') || !/\.(js|css|json)$/.test(p))) return hit[0];
  }
  return null;
}
const globRe = (g) => new RegExp('^' + g.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*') + '$');
/** A template path -> the logical files it can produce. */
function resolveDynamic(from, tpl) {
  const glob = tpl.replace(/\$\{[^{}`]*\}/g, '*').replace(/\*+/g, '*');
  const hints = config.dynamicHints?.[from];
  if (hints) return [...files.keys()].filter((l) => hints.some((h) => globRe(h).test(l)) && l.endsWith(glob.slice(glob.lastIndexOf('.'))));
  const lit = glob.replace(/^(\.\.?\/)+/, '');
  if (!/[\w-]{2,}\//.test(lit) && !/^[\w-]{3,}\.\w+$/.test(posix.basename(lit))) return null; // neither a folder nor a file name is written out: needs a hint
  const all = [...files.keys()];
  const a = globRe(posix.normalize(posix.join(dirOf(from), glob)).replace(/^\.\//, ''));
  let hit = all.filter((l) => a.test(l));
  if (!hit.length && !glob.startsWith('.')) hit = all.filter((l) => globRe(lit).test(l));
  if (!hit.length) { const s = globRe(lit); hit = all.filter((l) => { const i = l.length - lit.length; for (let k = l.indexOf('/'); k >= 0; k = l.indexOf('/', k + 1)) if (s.test(l.slice(k + 1))) return true; return false; }); }
  return hit;
}

const PACK_REF = 'content/content.json';
for (const [logical, f] of files) {
  if (f.kind !== 'text' && f.kind !== 'html') continue;
  let src = fs.readFileSync(f.abs, 'utf8');
  for (const p of config.patches?.[logical] ?? []) {
    if (!src.includes(p.find)) throw new Error(`patch for ${logical} no longer applies: ${p.find}`);
    src = src.split(p.find).join(p.replace);
  }
  f.src = src; f.refs = []; f.dyn = [];
  if (f.ext === '.js' || f.ext === '.html') {
    for (const m of src.matchAll(DYN_RE)) {
      const hit = resolveDynamic(logical, m[1]);
      if (hit === null || !hit.length) { unresolved.push({ file: logical, ref: m[1], why: hit === null ? 'template with no folder in it (add a dynamicHints entry in packs.mjs)' : 'template matches no file' }); continue; }
      f.dyn.push({ at: m.index, text: m[1], targets: hit });
    }
  }
  for (const m of src.matchAll(STATIC_RE)) {
    if (f.dyn.some((d) => m.index >= d.at && m.index < d.at + d.text.length)) continue;
    if (!/['"`(=|]/.test(src[m.index - 1] ?? '')) continue; // a path in a sentence or a comment is not a reference ('|' joins the clips of data-seq)
    const t = resolveStatic(logical, m[1]);
    if (!t || t === logical) continue;
    if (files.get(t).kind === 'html') continue;
    f.refs.push({ at: m.index, len: m[0].length, text: m[1], target: t });
  }
}

// ---------------------------------------------------------------- 4. packs and other per-game data
const kit = JSON.parse(fs.readFileSync(path.join(SRC, PACK_REF), 'utf8'));
const load = (rel) => import(pathToFileURL(path.join(SRC, rel)).href);
/** Fields of a kit word that this game's own modules mention (engine.js is not counted: what it always reads is in
 * config.engineFields, and what it reads only on the learning path does not matter because the path gets the whole kit). */
function fieldsFor(game) {
  const seen = new Set(config.engineFields);
  const mods = closure(pagesOf(game).map((p) => p.logical), { dynamic: true }).filter((l) => l.endsWith('.js') && l !== 'engine/engine.js' && !l.includes('vendor/'));
  const allFields = new Set(kit.words.flatMap((w) => Object.keys(w)));
  const word = (k, l) => new RegExp('(?<![\\w$])' + k + '(?![\\w$])').test(files.get(l).src);
  for (const l of mods) { for (const k of allFields) if (word(k, l)) seen.add(k); for (const [h, fs_] of Object.entries(config.engineHelpers ?? {})) if (word(h, l)) for (const k of fs_) seen.add(k); }
  return seen;
}
function closure(roots, { dynamic = false, staticImportsOnly = false, noJson = false, freePlay = false } = {}) {
  const seen = new Set(), todo = [...roots];
  while (todo.length) {
    const l = todo.pop(); if (seen.has(l)) continue; seen.add(l);
    const f = files.get(l); if (!f?.refs || (noJson && f.ext === '.json')) continue;
    for (const r of f.refs) {
      if (staticImportsOnly && !(files.get(r.target).ext === '.js' && isStaticImport(f, r))) continue;
      todo.push(r.target);
    }
    if (dynamic && !(freePlay && (config.pathOnlyImportsIn ?? []).includes(l))) for (const d of f.dyn) todo.push(...d.targets);
  }
  return [...seen];
}
/** True when the reference is `import ... from '<ref>'`, `import '<ref>'` or <script src>: fetched before the page can run. */
function isStaticImport(f, r) {
  const before = f.src.slice(Math.max(0, r.at - 200), r.at);
  if (f.ext === '.html' && /<script[^>]*\ssrc=["']$/.test(before)) return true;
  return /(?:^|[\n;}])\s*(?:import|export)\s[^;'"`]*?from\s*['"]$/.test(before) || /(?:^|[\n;])\s*import\s*['"]$/.test(before);
}
const pagesOf = (game) => [...files.values()].filter((f) => f.kind === 'html' && (game === '' ? !f.logical.includes('/') : f.logical.startsWith(game + '/')));
const games = [...new Set([...files.values()].filter((f) => f.kind === 'html').map((f) => dirOf(f.logical)))].sort();

const variants = new Map(); // game folder -> Map(logical data file -> { out, text, media: [logical...] })
const packReport = {};
for (const game of games) {
  const top = game.split('/')[0];
  const spec = config.packs[top];
  const v = new Map(); variants.set(game, v);
  if (game !== top && variants.has(top)) { variants.set(game, variants.get(top)); continue; }
  if (!closure(pagesOf(game).map((p) => p.logical), { dynamic: true }).includes('engine/engine.js')) continue; // not an engine game: no kit
  // the kit pack: chosen rows, only the fields the game mentions
  const fields = fieldsFor(game);
  const rows = spec?.words ? await spec.words.call(spec, { words: kit.words, load, kit }) : kit.words.map((w) => ({ w }));
  const words = rows.map(({ w, keep }) => {
    const o = {};
    for (const k of Object.keys(w)) if (fields.has(k)) o[k] = w[k];
    if (keep) { // only the recordings and picture this game plays for this word
      if (!keep.includes('audio')) o.audio = null;
      if (!keep.includes('image')) o.image = null;
      if ('slow' in o && !keep.includes('slow')) o.slow = null;
      o.syllables = keep.includes('syllables') ? w.syllables : keep.includes('syllableText') ? w.syllables.map((s) => ({ text: s.text })) : [];
    }
    return o;
  });
  const pack = { ...kit, words, pack: { game: top, of: kit.words.length, fields: [...fields].sort(), chosenBy: spec?.words ? 'tools/light/packs.mjs' : 'default: every word, fields trimmed' } };
  const text = JSON.stringify(pack);
  const media = [...new Set(words.flatMap((w) => [w.audio, w.slow, w.image, ...(w.syllables ?? []).map((s) => s.audio)]).filter(Boolean).map((m) => 'content/' + m))];
  v.set(PACK_REF, { text, media, name: `packs/${top}` });
  packReport[top] = { words: words.length, of: kit.words.length, fields: fields.size, raw: text.length, chosenBy: pack.pack.chosenBy };
  for (const [dataFile, fn] of Object.entries(spec?.data ?? {})) {
    const json = JSON.parse(fs.readFileSync(path.join(SRC, dataFile), 'utf8'));
    const out = await fn(json, { words: rows.map((r) => r.w), load, kit });
    v.set(dataFile, { text: JSON.stringify(out.json), media: out.media, name: `${stemOf(dataFile)}.${top}` });
  }
}

// ---------------------------------------------------------------- 5. names for text files (hash of everything they pull in)
const outName = (logical, fromGame) => {
  const v = variants.get(fromGame)?.get(logical);
  if (v) return v.out;
  return files.get(logical).out;
};
for (const [game, v] of variants) for (const [logical, x] of v) {
  if (x.out) continue;
  x.text = rewriteJson(x.text, logical);
  const dir = dirOf(logical);
  x.outPath = `${dir}/${x.name}.${sha(x.text)}.json`; x.out = posix.relative(dir, x.outPath);
}
function rewriteJson(text, logical) {
  return text.replace(STATIC_RE, (all, p) => { const t = resolveStatic(logical, p); return t && files.get(t).out ? p.slice(0, p.length - posix.basename(p).length) + files.get(t).out : all; });
}
// a text file's name depends on its own text and on the names of everything it reaches
const textFiles = [...files.values()].filter((f) => f.kind === 'text');
const sourceSha = new Map(textFiles.map((f) => [f.logical, sha(f.src, 16)]));
for (const f of textFiles) {
  const game = gameOf(f.logical);
  const reach = closure([f.logical], { dynamic: true }).sort();
  const parts = reach.map((l) => { const g = files.get(l); return l + ':' + (g.kind === 'text' ? sourceSha.get(l) : g.out ?? '') + (variants.get(game)?.get(l)?.out ?? ''); });
  f.out = `${stemOf(f.logical)}.${sha(parts.join('|') + '|v7|' + SSIM + P5)}${f.ext}`;
}
function gameOf(logical) { let d = dirOf(logical); while (d && !variants.has(d)) d = dirOf(d); return d; }

// ---------------------------------------------------------------- 6. write
fs.rmSync(OUT, { recursive: true, force: true });
// a file nothing refers to is not shipped (it is listed in the report: check the list after adding a game)
const referenced = new Set();
for (const f of files.values()) { for (const r of f.refs ?? []) referenced.add(r.target); for (const d of f.dyn ?? []) for (const t of d.targets) referenced.add(t); }
for (const v of variants.values()) for (const x of v.values()) for (const m of x.media) referenced.add(m);
const orphans = [...files.values()].filter((f) => ['image', 'audio', 'copy', 'text'].includes(f.kind) && !referenced.has(f.logical)).map((f) => f.logical);
for (const o of orphans) files.get(o).orphan = true;
// a file nothing refers to is not shipped (it is listed in the report: check the list after adding a game)
for (const o of orphans) files.get(o).orphan = true;
const written = new Map(); // out path -> { bytes, br, kind, logical }
function put(outPath, data, meta) {
  const abs = path.join(OUT, outPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, data);
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  written.set(outPath, { bytes: buf.length, wire: TEXT.has(path.extname(outPath)) ? br(buf) : buf.length, ...meta });
}
const MP3_PAGES = new Set(config.mp3Folders ?? []);
const outPathOf = (logical, game) => { const d = dirOf(logical); const n = outName(logical, game); return d ? d + '/' + n : n; };

/** The file's text with every reference renamed. `game` picks per-game data variants. */
function rewrite(f, game) {
  const edits = [];
  for (const r of f.refs) {
    const t = files.get(r.target);
    if (t.kind === 'plain') continue;
    // pages that play clips through <audio> elements name the MP3: the shim can only swap a URL that goes through fetch()
    const name = t.kind === 'audio' && MP3_PAGES.has(topOf(f.logical)) ? t.outMp3 : outName(r.target, game); if (!name) continue;
    let text = r.text.slice(0, r.text.length - posix.basename(r.text).length) + name;
    // the kit: a game's own pack unless the page was opened from the learning path or with ?gates (shim.js sets __PACK)
    if (r.target === PACK_REF && f.logical === 'engine/engine.js') {
      const q = f.src[r.at - 1];
      if (q === "'" || q === '"') { edits.push({ at: r.at - 1, len: r.len + 2, text: `(globalThis.__PACK||${q}${text}${q})` }); continue; }
    }
    edits.push({ at: r.at, len: r.len, text });
  }
  for (const d of f.dyn) edits.push({ at: d.at, len: d.text.length, text: '${__A(`' + d.text + '`)}' });
  edits.sort((a, b) => b.at - a.at);
  let s = f.src;
  for (const e of edits) s = s.slice(0, e.at) + e.text + s.slice(e.at + e.len);
  if (f.ext === '.css') s = imageSet(s);
  return s;
}
/** CSS: where a declaration uses a WebP that has an AVIF sibling, say it again with image-set(). A browser that does
 * not know image-set() with type() drops the second declaration and keeps the WebP. Custom properties are left alone
 * (an unknown value in one is not dropped at parse time). */
function imageSet(css) {
  return css.replace(/((?:^|[;{\s])(?!--)([\w-]+)\s*:\s*)([^;{}]*url\(([^)]*?\.[0-9a-f]{10})\.a\.webp(["']?)\)[^;{}]*)(?=[;}])/g, (all, head, prop, value) => {
    const better = value.replace(/url\((["']?)([^)"']*?\.[0-9a-f]{10})\.a\.webp\1\)/g, (_, q, stem) => `image-set(url("${stem}.avif") type("image/avif"), url("${stem}.a.webp") type("image/webp"))`);
    return `${all};${prop}:${better}`;
  });
}

for (const [logical, f] of files) {
  if (f.orphan) continue;
  const d = dirOf(logical), at = (n) => (d ? d + '/' + n : n);
  if (f.kind === 'image') {
    put(at(f.out), fs.readFileSync(path.join(f.cacheDir, f.webp.file)), { kind: 'image', logical });
    if (f.outAvif) put(at(f.outAvif), fs.readFileSync(path.join(f.cacheDir, f.avif.file)), { kind: 'image', logical, alt: true });
  } else if (f.kind === 'audio') {
    if (!f.mp3Only) put(at(f.out), fs.readFileSync(f.opus), { kind: 'audio', logical });
    put(at(f.outMp3), fs.readFileSync(f.abs), { kind: 'audio', logical, alt: !f.mp3Only });
  } else if (f.kind === 'copy') put(at(f.out), fs.readFileSync(f.abs), { kind: f.ext.slice(1), logical });
  else if (f.kind === 'plain') put(logical, fs.readFileSync(f.abs), { kind: 'plain', logical });
  else if (f.kind === 'text') put(at(f.out), f.ext === '.json' ? rewrite(f, '') : rewrite(f, gameOf(logical)), { kind: f.ext.slice(1), logical });
}
for (const [game, v] of variants) for (const [logical, x] of v) if (!written.has(x.outPath)) put(x.outPath, x.text, { kind: 'json', logical, pack: game });

// ---------------------------------------------------------------- 7. pages
const fill = (text, map) => text.replace(/__[A-Z]+__/g, (m) => (m in map ? map[m] : m));
const shim = fs.readFileSync(path.join(HERE, 'shim.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s+/g, '\n');
const probe = fs.readFileSync(path.join(HERE, 'assets', 'probe.webm')).toString('base64');
const pageReport = {}, pageLists = {};
for (const game of games) {
  const pages = pagesOf(game).filter((p) => dirOf(p.logical) === game);
  for (const page of pages) {
    const depth = game ? game.split('/').length : 0, up = '../'.repeat(depth);
    const all = closure([page.logical], { dynamic: true });
    const mods = closure([page.logical], { staticImportsOnly: true }).filter((l) => l.endsWith('.js'));
    // what __A() can be asked for on this page
    const table = {};
    for (const l of all) for (const dref of files.get(l)?.dyn ?? []) for (const t of dref.targets) table[t] = outName(t, game);
    const pack = variants.get(game)?.get(PACK_REF);
    let html = rewrite(page, game);
    const head = [
      `<link rel="manifest" href="${up}manifest.webmanifest">`, `<meta name="theme-color" content="${config.manifest.theme_color}">`,
      `<link rel="apple-touch-icon" href="${up}icons/icon-192.png">`,
      `<script>${fill(shim, { __TABLE__: JSON.stringify(table), __PACK__: JSON.stringify(pack ? pack.out : null), __UP__: JSON.stringify(up), __PROBE__: probe, __QUIET__: String(MP3_PAGES.has(game.split('/')[0])), __DIR__: JSON.stringify(game ? '/' + game + '/' : '/') })}</script>`,
      ...mods.map((l) => `<link rel="modulepreload" href="${up}${outPathOf(l, game)}">`),
    ].join('\n');
    html = /<meta charset[^>]*>/i.test(html) ? html.replace(/<meta charset[^>]*>/i, (m) => m + '\n' + head) : /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + '\n<meta charset="utf-8">\n' + head) : head + html;
    put(page.logical, html, { kind: 'html', logical: page.logical });
    if (posix.basename(page.logical) !== 'index.html') continue;

    // precache.json: everything this page can ask for
    const top = game.split('/')[0], ruled = !!config.packs[top]?.words;
    // a lesson page (mp3Folders) is read, not played: it never holds the whole kit (that was 11.9 MB of MP3 per page)
    const holdKit = HOLD === 'kit' && !MP3_PAGES.has(top);
    const urls = new Map(); // out path -> bytes on the wire (the WebP/Opus variant; alternates are chosen by the worker)
    const add = (logical) => {
      const v = variants.get(game)?.get(logical);
      if (v) { urls.set(v.outPath, written.get(v.outPath).wire); if (logical !== PACK_REF || ruled || holdKit) for (const m of v.media) add(m); return; }
      const f = files.get(logical); if (!f || f.kind === 'html' || f.kind === 'plain') return;
      const o = f.kind === 'audio' && MP3_PAGES.has(top) ? (dirOf(logical) ? dirOf(logical) + '/' : '') + f.outMp3 : outPathOf(logical, game); if (written.has(o)) urls.set(o, written.get(o).wire);
    };
    const onPath = top === 'path' || top === 'village';
    for (const l of closure([page.logical], { dynamic: true, noJson: true, freePlay: !onPath })) {
      if (l === page.logical || (!onPath && (config.pathOnly ?? []).includes(l))) continue;
      add(l);
      const f = files.get(l);
      if (f?.kind === 'text' && f.ext === '.json' && !variants.get(game)?.get(l)) for (const r of f.refs) add(r.target); // a data file's own clips and pictures
    }
    const list = [...urls.keys()].sort((a, b) => a.endsWith('.woff2') - b.endsWith('.woff2') || (a < b ? -1 : 1)); // fonts last: the page already has the ones it uses
    const kinds = {};
    for (const [u, b] of urls) { const k = written.get(u).kind; (kinds[k] ??= { files: 0, bytes: 0 }).files++; kinds[k].bytes += b; }
    // with AVIF where there is one
    const avifSaving = list.reduce((n, u) => { const m = /^(.*)\.a\.webp$/.exec(u); return n + (m ? written.get(u).bytes - written.get(m[1] + '.avif').bytes : 0); }, 0);
    const total = [...urls.values()].reduce((a, b) => a + b, 0) + written.get(page.logical).wire;
    put((game ? game + '/' : '') + 'precache.json', JSON.stringify({ v: sha(list.join('|') + html), bytes: total, words: !pack ? 'none' : ruled ? 'pack' : holdKit ? 'whole kit' : 'as-played', urls: list.map((u) => '/' + u) }), { kind: 'precache' });
    pageLists[game || '(landing)'] = list.map((u) => ({ u, kind: written.get(u).kind, wire: written.get(u).wire, logical: written.get(u).logical }));
    pageReport[game || '(landing)'] = { files: list.length + 1, wireBytes: total, wireBytesAvif: total - avifSaving, kinds, modulepreload: mods.length, dynamicTable: Object.keys(table).length, words: !pack ? 'none' : ruled ? 'pack' : holdKit ? 'whole kit' : 'as-played', pack: pack ? { path: pack.outPath, wire: written.get(pack.outPath).wire, media: pack.media.length } : null };
  }
}

// ---------------------------------------------------------------- 8. the shell: manifest, worker, icons, headers
put('manifest.webmanifest', JSON.stringify({ ...config.manifest, icons: [192, 512].flatMap((s) => [{ src: `icons/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any' }, { src: `icons/maskable-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'maskable' }]) }, null, 1), { kind: 'manifest' });
for (const n of fs.readdirSync(path.join(HERE, 'assets'))) if (/^(icon|maskable)-\d+\.png$/.test(n)) put('icons/' + n, fs.readFileSync(path.join(HERE, 'assets', n)), { kind: 'icon' });
const buildId = sha([...written.keys()].sort().join('|') + [...written.values()].map((w) => w.bytes).join(','));
put('sw.js', fill(fs.readFileSync(path.join(HERE, 'sw.js'), 'utf8'), { __BUILD__: buildId, __AVIF__: fs.readFileSync(path.join(HERE, 'assets', 'probe.avif')).toString('base64') }), { kind: 'sw' });
// Cloudflare Pages reads _headers. Every file whose name carries a hash may be kept for a year; the rest are always
// checked. (Pages ignored a Cache-Control override for assets when it was tried before: see public/_headers. The
// service worker makes this matter less: a hashed file it has cached is never asked for again.)
const hashedDirs = [...new Set([...written.keys()].filter((p) => /\.[0-9a-f]{10}\./.test(p)).map((p) => dirOf(p)))].filter((d) => d && ![...written.keys()].some((p) => dirOf(p) === d && !/\.[0-9a-f]{10}\./.test(p) && !/LICENSE|CREDITS|OFL/.test(p))).sort();
put('_headers', hashedDirs.map((d) => `/${d}/*\n  Cache-Control: public, max-age=31536000, immutable\n`).join('') + '/sw.js\n  Cache-Control: no-cache\n/*/precache.json\n  Cache-Control: no-cache\n', { kind: 'headers' });

// ---------------------------------------------------------------- 8b. safety net: names the rewriter missed
// The rewriter finds references by pattern. Anything it misses still carries the old file name and would be a 404.
// So: every written text file is searched for the old name of a file that was renamed. What is left is listed in
// the report as `leftovers` (comments and absolute URLs in page metadata are expected; anything else is a bug).
const renamed = new Set([...files.values()].filter((f) => f.out && f.kind !== 'plain' && f.kind !== 'html').map((f) => posix.basename(f.logical)));
const leftovers = [];
for (const [outPath, w] of written) {
  if (!['js', 'css', 'html', 'json'].includes(w.kind)) continue;
  const text = fs.readFileSync(path.join(OUT, outPath), 'utf8').replace(/var T = \{[^\n]*?\}, UP = /, 'var T = {}, UP = '); // not the page's own lookup table
  for (const m of text.matchAll(/([\w@%+~-][\w@%+~.-]*\.(?:png|webp|mp3|mp4|woff2|js|css|json))(?![\w-])/g)) {
    const b = m[1]; if (!renamed.has(b) || /\.[0-9a-f]{10}\./.test(b)) continue;
    const before = text.slice(Math.max(0, m.index - 80), m.index), line = before.slice(before.lastIndexOf('\n') + 1);
    const kind = /https?:\/\/[^\s"']*$/.test(before) ? 'absolute URL' : /(^|\s)(\/\/|\/\*|\*)/.test(line) ? 'comment' : !/['"`(=|\/]/.test(text[m.index - 1] ?? '') ? 'prose' : 'CHECK';
    leftovers.push({ in: outPath, name: b, kind });
  }
}

// ---------------------------------------------------------------- 9. report
const sum = (pred) => [...written.entries()].filter(([p, w]) => pred(p, w)).reduce((a, [, w]) => a + w.bytes, 0);
const srcSum = (pred) => [...files.values()].filter(pred).reduce((a, f) => a + f.bytes, 0);
const report = {
  builtAt: new Date().toISOString(), buildId, ssimTarget: SSIM, p5Floor: P5, opusKbps: KBPS,
  source: { files: files.size, bytes: srcSum(() => true), png: srcSum((f) => f.ext === '.png'), mp3: srcSum((f) => f.ext === '.mp3') },
  output: { files: written.size, bytes: sum(() => true), webp: sum((p, w) => w.kind === 'image' && !w.alt), avif: sum((p, w) => w.kind === 'image' && w.alt), avifCount: [...written.values()].filter((w) => w.kind === 'image' && w.alt).length,
    opus: sum((p, w) => w.kind === 'audio' && !w.alt && p.endsWith('.webm')), mp3Fallback: sum((p, w) => w.kind === 'audio' && p.endsWith('.mp3')),
    oneOfEach: sum((p, w) => !w.alt) - sum((p, w) => w.kind === 'image' && !w.alt && /\.a\.webp$/.test(p)) + sum((p, w) => w.kind === 'image' && w.alt) },
  audio: { clips: [...files.values()].filter((f) => f.kind === 'audio' && !f.orphan).length, asOpus: [...files.values()].filter((f) => f.kind === 'audio' && !f.orphan && !f.mp3Only).length, keptMp3ByGuard: [...files.values()].filter((f) => f.kind === 'audio' && !f.orphan && f.guard !== 'pass').length, mp3Pages: [...MP3_PAGES] },
  pages: pageReport, packs: packReport, images: imageChoices, unresolved, orphans, noLadder, leftovers,
};
fs.writeFileSync(path.join(OUT, '..', path.basename(OUT) + '-report.json'), JSON.stringify(report, null, 1));
fs.writeFileSync(path.join(OUT, '..', path.basename(OUT) + '-pages.json'), JSON.stringify(pageLists));
const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log(`built ${written.size} files, ${(report.output.bytes / 1048576).toFixed(1)} MB on disk (one of each format: ${(report.output.oneOfEach / 1048576).toFixed(1)} MB) from ${(report.source.bytes / 1048576).toFixed(1)} MB`);
console.log(`pictures: PNG ${kb(report.source.png)} -> WebP ${kb(report.output.webp)}, ${report.output.avifCount} with a smaller AVIF (${kb(report.output.avif)})`);
console.log(`speech: MP3 ${kb(report.source.mp3)} -> Opus ${kb(report.output.opus)}`);
if (noLadder.length) console.log(`WARNING: ${noLadder.length} PNGs have no ladder yet and were copied as PNG (run images.py)`);
{ const k = {}; for (const l of leftovers) k[l.kind] = (k[l.kind] ?? 0) + 1; console.log(`old file names still in the output: ${JSON.stringify(k)} (CHECK = possible missed reference; see leftovers in the report)`); }
console.log(`unresolved references: ${unresolved.length}; files nothing refers to: ${orphans.length} (listed in the report)`);
for (const [g, p] of Object.entries(pageReport)) console.log(`  ${g.padEnd(22)} ${String(p.files).padStart(5)} files ${kb(p.wireBytes).padStart(9)} to hold offline (${kb(p.wireBytesAvif)} with AVIF)` + (p.pack ? `  pack ${kb(p.pack.wire)}, words ${p.words}` : ''));

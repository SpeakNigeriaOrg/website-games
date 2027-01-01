// Makes the lesson pages in a finished copy of the site (public/tests/) open with few requests and without jumping. Called by tools/assemble_site.mjs --tests; dev/games stays as it is.
//
// 1. A page's style files become one file, its picture code two or three. They go to b/, where a file's name changes with what is in it, so a browser keeps it for a year
//    (functions/tests/_middleware.js). Code that many pages use is a file of its own, so the second page already has it.
// 2. Every picture (.look) gets its space before it is painted. How high each one becomes is in heights.json, which tools/pages/heights.mjs measures. A picture that is not in the
//    list, or whose height has changed since, only moves the text a little, as before.
//
// Files keep finding each other: an address that a file gives relative to itself (url(), import(), import.meta.url) is rewritten for its new place.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const HERE = import.meta.dirname, REPO = path.resolve(HERE, '../..'), HEIGHTS = path.join(HERE, 'heights.json');
const COMMON = 8; // a script that so many pages load goes in the shared file
const posix = (p) => p.split(path.sep).join('/');
export const keyOf = (scene, key, seen) => { const k = `${scene}|${key}`, n = seen.get(k) ?? 0; seen.set(k, n + 1); return n ? `${k}|${n}` : k; };

export async function packPages(dst) {
  const kit = path.join(REPO, 'bbb/plugin/node_modules/esbuild/lib/main.js');
  if (!fs.existsSync(kit)) { console.log('The lesson pages were not put together (no esbuild in bbb/plugin): they are copied as they are.'); return; }
  const { build } = await import(pathToFileURL(kit)).then((m) => m.default ?? m);
  const B = path.join(dst, 'b'), Y = path.join(dst, 'yoruba'); fs.mkdirSync(B, { recursive: true });
  const heights = fs.existsSync(HEIGHTS) ? JSON.parse(fs.readFileSync(HEIGHTS, 'utf8')) : {};
  const fromB = (file) => posix(path.relative(B, file)), read = (f) => fs.readFileSync(f, 'utf8');
  const save = (kind, ext, text) => { const name = `${kind}-${createHash('sha256').update(text).digest('hex').slice(0, 10)}.${ext}`; fs.writeFileSync(path.join(B, name), text); return `../../b/${name}`; };
  const dynamic = (text, dir) => text.replace(/\bimport\(\s*(['"])(\.[^'"]+)\1\s*\)/g, (_, q, to) => `import(${q}${fromB(path.resolve(dir, to))}${q})`);

  const strict = (t) => /^(?:\s|\/\/.*|\/\*[\s\S]*?\*\/)*['"]use strict['"]/.test(t); // 'use strict' at the top of a file holds for everything put together with it, so files with and without it stay apart
  const pages = fs.readdirSync(Y).filter((d) => fs.existsSync(path.join(Y, d, 'index.html'))).map((name) => { const dir = path.join(Y, name); return { name, dir, file: path.join(dir, 'index.html'), html: read(path.join(dir, 'index.html')) }; });
  const SCRIPT = /<script\b([^>]*)\bsrc="([^"]+)"([^>]*)><\/script>/g;
  const own = (p, src) => { if (/^[a-z]+:|^\/|\?/i.test(src) || /media-map\./.test(src)) return null; const f = path.resolve(p.dir, src); return f.startsWith(Y + path.sep) && fs.existsSync(f) ? f : null; }; // the engine's own modules stay where they are
  const used = new Map(); for (const p of pages) for (const m of p.html.matchAll(SCRIPT)) { const f = own(p, m[2]); if (f) used.set(f, (used.get(f) ?? 0) + 1); }

  const module = async (files) => {
    const made = await build({
      stdin: { contents: files.map((f) => `import ${JSON.stringify(f)};`).join('\n'), resolveDir: Y }, bundle: true, write: false, format: 'esm', target: 'es2022', charset: 'utf8', minifyWhitespace: true, minifySyntax: true, legalComments: 'none', logLevel: 'error',
      plugins: [{ name: 'places', setup(b) {
        b.onResolve({ filter: /^\./ }, (a) => (a.kind === 'dynamic-import' ? { path: fromB(path.resolve(a.resolveDir, a.path)), external: true } : null));
        b.onLoad({ filter: /\.js$/ }, (a) => ({ loader: 'js', resolveDir: path.dirname(a.path), contents: read(a.path).replace(/\bimport\.meta\.url\b/g, `new URL(${JSON.stringify(fromB(a.path))}, import.meta.url).href`) }));
      } }],
    });
    return save('page', 'js', made.outputFiles[0].text);
  };

  let before = 0, after = 0, held = 0, missing = 0;
  for (const p of pages) {
    let { html } = p; const count = (t) => [...t.matchAll(SCRIPT)].length + [...t.matchAll(/<link rel="stylesheet"/g)].length; before += count(html);
    // ---- the styles, one after another in the page's order
    html = html.replace(/(?:<link rel="stylesheet" href="[^"]+">\s*){2,}/g, (run) => {
      const files = [...run.matchAll(/href="([^"]+)"/g)].map((m) => own(p, m[1])); if (files.includes(null)) return run;
      const css = files.map((f) => { const t = read(f); if (/@import|@charset/.test(t)) throw new Error(`${f}: @import and @charset cannot be put together`); return t.replace(/url\(\s*(["']?)(\.[^"')]+)\1\s*\)/g, (_, q, to) => `url(${q}${fromB(path.resolve(path.dirname(f), to))}${q})`); }).join('\n');
      return `<link rel="stylesheet" href="${save('look', 'css', css)}">\n`;
    });
    // ---- the plain scripts that follow each other: shared ones and the page's own
    html = html.replace(/(?:<script src="[^"]+" defer><\/script>\s*){2,}/g, (run) => {
      const groups = []; for (const m of run.matchAll(SCRIPT)) { const f = own(p, m[2]), kind = !f ? 'out' : (used.get(f) >= COMMON ? 'common' : 'own') + (strict(read(f)) ? '' : '-loose'), last = groups.at(-1); if (last?.kind === kind && f) last.files.push(f); else groups.push({ kind, files: [f], tag: m[0] }); }
      return groups.map((g) => { if (g.files.length < 2) return g.tag;
        return `<script src="${save(g.kind, 'js', g.files.map((f) => dynamic(read(f), path.dirname(f))).join('\n;\n'))}" defer></script>`; }).join('\n') + '\n';
    });
    // ---- the page's modules, with everything they import
    const runs = [...html.matchAll(/(?:<script src="[^"]+" type="module"><\/script>\s*)+/g)];
    for (const [run] of runs) { const files = [...run.matchAll(SCRIPT)].map((m) => own(p, m[2])); if (!files.includes(null)) { const at = await module(files); html = html.replace(run, () => `<script src="${at}" type="module"></script>\n`); } }
    // ---- the space for each picture
    const list = heights[p.name], seen = new Map(); let first = true;
    if (list) html = html.replace(/<div class="look\b[^"]*"[^>]*>(<\/div>)?/g, (tag, shut) => {
      const a = (n) => tag.match(new RegExp(`\\s${n}="([^"]*)"`))?.[1] ?? '', h = list[keyOf(a('data-scene'), a('data-key') || a('id'), seen)]; if (!h) { missing++; return tag; } held++;
      const out = tag.replace('<div ', `<div data-h="${h.join(' ')}" `); if (first && shut) { first = false; return `${out}<script>hold()</script>`; } return out;
    });
    if (html.includes(' data-h="')) html = html.replace('</head>', `<script>function hold(){for(const b of document.querySelectorAll('.look[data-h]')){const w=b.clientWidth,h=b.dataset.h.split(' ');if(w&&!b.style.height)b.style.height=w*h[w<620?0:1]+'px'}}</script>\n</head>`).replace('</body>', '<script>hold()</script>\n</body>');
    after += count(html); fs.writeFileSync(p.file, html);
  }
  console.log(`${pages.length} lesson pages put together: ${before} style and script files named in them are now ${after}; ${held} pictures have their space kept${missing ? `, ${missing} are not measured (node tools/pages/heights.mjs)` : ''}`);
}

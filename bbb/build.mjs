// Puts the interactive slides and the plugin into one folder, ready for a BigBlueButton server:   node bbb/build.mjs <folder>     (first `npm ci` in bbb/plugin)
//   slides/deck.html, slides/ready.html, plugin/manifest.json   small, asked for again every time
//   b/<name>-<hash>.js|css    the code, in a few small files instead of a hundred                 } their names change with what is in them,
//   p/<name>-<hash>.webp      pictures, letters and music                                         } so a device keeps them for a year
//   slides/keep.json, sw.js   what a device needs to keep all the classes, and the worker that answers from what it has (dev/games/slides/keep/)
// Text files also get a .gz and a .br beside them, so that the server sends them compressed without any work (--plain: no, somebody else does that).
// --no-worker switches the worker off on every device that has it.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAMES = path.join(HERE, '../dev/games'), OUT = process.argv[2] && path.resolve(process.argv[2]), PLAIN = process.argv.includes('--plain'); if (!OUT) throw new Error('Say where to: node bbb/build.mjs <folder>');
const { build } = await import(pathToFileURL(path.join(HERE, 'plugin/node_modules/esbuild/lib/main.js'))).then((m) => m.default ?? m);
const write = (f, b) => { const to = path.join(OUT, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, b); if (!PLAIN && /\.(js|css|html|json)$/.test(f)) { fs.writeFileSync(to + '.gz', zlib.gzipSync(b, { level: 9 })); fs.writeFileSync(to + '.br', zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } })); } };

// ---- what is not code
const { W } = await import(path.join(GAMES, 'slides/words.js')), still = new Set(); for (const w of Object.values(W)) if (w.pic) still.add(`content/img/${w.pic}.webp`);
for (const d of ['art', 'music', 'fonts']) for (const f of fs.readdirSync(path.join(GAMES, 'slides', d))) if (/\.(webp|m4a|woff2)$/.test(f)) still.add(`slides/${d}/${f}`);
const at = {}, sizes = {}; // dev/games/<file> -> p/<name>-<hash>.<ending>
for (const f of [...still].sort()) { const b = fs.readFileSync(path.join(GAMES, f)), e = path.extname(f); at[f] = `p/${path.basename(f, e)}-${createHash('sha256').update(b).digest('base64url').slice(0, 6)}${e}`; sizes[at[f]] = b.length; const to = path.join(OUT, at[f]); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, b); }
// the list goes into the code (files.js), as short as it can be: folder:name hash name hash …
const folders = {}; for (const f in at) { const e = path.extname(f), dir = path.dirname(f), n = path.basename(f, e); (folders[`${dir}/|${e}`] ??= []).push(n, at[f].slice(3 + n.length, -e.length)); }
const FILES = `const T={};for(const [k,l] of Object.entries(${JSON.stringify(Object.fromEntries(Object.entries(folders).map(([k, l]) => [k, l.join(' ')])))})){const [d,e]=k.split('|'),a=l.split(' ');for(let i=0;i<a.length;i+=2)T[d+a[i]+e]='../p/'+a[i]+'-'+a[i+1]+e}
export const file=(f)=>{if(!T[f])console.error('no such file: '+f);return new URL(T[f]??f,import.meta.url).href}`;

// ---- the code. Only files.js knows where the pictures are
const placed = { name: 'placed', setup(b) {
  b.onLoad({ filter: /slides[\\/]files\.js$/ }, () => ({ contents: FILES, loader: 'js' }));
  b.onResolve({ filter: /.*/ }, (a) => { if (a.kind !== 'url-token' || /^(data:|https?:|#)/.test(a.path)) return undefined; const f = path.relative(GAMES, path.resolve(a.resolveDir, a.path)).split(path.sep).join('/'); if (!at[f]) throw new Error(`not found: ${f} (${a.importer})`); return { path: '../' + at[f], external: true }; }); } };
const S = path.join(GAMES, 'slides'), made = await build({ entryPoints: { deck: path.join(S, 'deck.js'), ready: path.join(S, 'ready.js'), list: path.join(S, 'list.js'), 'deck-look': path.join(S, 'deck.css'), letters: path.join(S, 'letters.css') }, bundle: true, splitting: true, format: 'esm', minify: true, charset: 'utf8', target: ['chrome90', 'safari15', 'firefox100'], outdir: path.join(OUT, 'b'), entryNames: '[name]-[hash]', chunkNames: 'c-[hash]', write: false, metafile: true, define: { BUILT: process.argv.includes('--no-worker') ? '0' : String(Math.round(Object.values(sizes).reduce((n, b) => n + b, 1.2e6) / 1048576)) }, plugins: [placed], logLevel: 'warning' });
for (const f of made.outputFiles) write(path.relative(OUT, f.path), f.contents);
const outs = Object.entries(made.metafile.outputs).map(([f, o]) => ['b/' + path.basename(f), o]), out = (from) => outs.find(([, o]) => o.entryPoint && path.resolve(o.entryPoint) === path.join(S, from)), first = (f, had = new Set()) => { const o = outs.find(([n]) => n === f)[1]; for (const i of o.imports) if (i.kind === 'import-statement') { const n = 'b/' + path.basename(i.path); if (!had.has(n)) { had.add(n); first(n, had); } } return [...had]; };
const pages = {}; for (const [page, code] of [['deck', 'deck'], ['ready', 'ready'], ['index', 'list']]) { let h = fs.readFileSync(path.join(S, page + '.html'), 'utf8'); const js = out(code + '.js')[0];
  h = h.replace(/(["'])(letters|deck)\.css\1/g, (_, q, n) => `"../${out(n + '.css')[0]}"`).replace(/"((?:fonts|art)\/[^"]+)"/g, (_, f) => `"../${at['slides/' + f] ?? (() => { throw new Error(`${page}.html: not found: ${f}`); })()}"`).replace(`src="${code}.js"`, `src="../${js}"`).replace('</head>', first(js).map((f) => `<link rel="modulepreload" href="../${f}">\n`).join('') + '</head>');
  if (!h.includes(js) || /"(letters|deck)\.css"/.test(h)) throw new Error(page + '.html was not understood'); write(`slides/${page}.html`, pages[page + '.html'] = h); }

// ---- to keep the classes on a device
const app = JSON.parse(fs.readFileSync(path.join(S, 'keep/app.webmanifest'), 'utf8')); for (const i of app.icons) { const f = 'slides/keep/' + i.src, b = fs.readFileSync(path.join(GAMES, f)), n = `p/${path.basename(f, '.png')}-${createHash('sha256').update(b).digest('base64url').slice(0, 6)}.png`; fs.writeFileSync(path.join(OUT, n), b); sizes[n] = b.length; i.src = '../' + n; }
fs.copyFileSync(path.join(S, 'keep/tab.png'), path.join(OUT, 'slides/tab.png')); // the small picture on the browser's tab, also for BigBlueButton itself
write('slides/app.webmanifest', pages['app.webmanifest'] = JSON.stringify(app)); pages['./'] = pages['index.html'];
const files = [...made.outputFiles.map((f) => [path.relative(OUT, f.path).split(path.sep).join('/'), f.contents.length]), ...Object.entries(sizes)].map(([f, n]) => ['../' + f, n]).sort((a, b) => (a[0] < b[0] ? -1 : 1)), list = { files, pages };
write('slides/keep.json', JSON.stringify({ v: createHash('sha256').update(JSON.stringify(list)).digest('base64url').slice(0, 10), ...list }));
write('slides/sw.js', process.argv.includes('--no-worker') ? "addEventListener('install',()=>skipWaiting());addEventListener('activate',(e)=>e.waitUntil(caches.delete('class-files').then(()=>registration.unregister())));" : (await build({ entryPoints: [path.join(S, 'keep/worker.js')], bundle: true, minify: true, format: 'iife', target: ['chrome90', 'safari15', 'firefox100'], write: false })).outputFiles[0].contents);

// ---- the plugin. BigBlueButton's kit for plugins is written for React; Preact does the same in a tenth of the size
const plug = await build({ absWorkingDir: path.join(HERE, 'plugin'), entryPoints: [path.join(HERE, 'plugin/plugin.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' }, alias: { react: 'preact/compat', 'react-dom': 'preact/compat', 'react-dom/client': 'preact/compat/client' }, outdir: path.join(OUT, 'b'), entryNames: 'plugin-[hash]', write: false }), pf = plug.outputFiles[0], name = path.basename(pf.path); write('b/' + name, pf.contents);
write('plugin/manifest.json', JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(HERE, 'plugin/manifest.json'), 'utf8')), javascriptEntrypointUrl: '../b/' + name }, null, 2));
const kb = (f) => Math.round(zlib.brotliCompressSync(fs.readFileSync(path.join(OUT, f))).length / 1024), start = [out('deck.js')[0], ...first(out('deck.js')[0]), out('deck.css')[0], out('letters.css')[0]]; console.log(`${made.outputFiles.length} files of code, ${still.size} pictures and sounds, ${(files.reduce((n, [, b]) => n + b, 0) / 1048576).toFixed(1)} MB in all. The slides open with ${start.length} files, ${start.reduce((n, f) => n + kb(f), 0)} KB; the plugin is ${kb('b/' + name)} KB`);

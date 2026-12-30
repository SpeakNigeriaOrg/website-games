// Puts the interactive slides and the plugin into one folder, ready for a BigBlueButton server:   node bbb/build.mjs <folder>     (first `npm ci` in bbb/plugin)
//   slides/deck.html, slides/ready.html, plugin/manifest.json   small, asked for again every time
//   b/<name>-<hash>.js|css    the code, in a few small files instead of a hundred                 } their names change with what is in them,
//   p/<hash>/…                pictures, letters and music, in the same folders as in dev/games     } so a device keeps them for a year
// Text files also get a .gz and a .br beside them, so that the server sends them compressed without any work.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAMES = path.join(HERE, '../dev/games'), OUT = process.argv[2] && path.resolve(process.argv[2]); if (!OUT) throw new Error('Say where to: node bbb/build.mjs <folder>');
const { build } = await import(pathToFileURL(path.join(HERE, 'plugin/node_modules/esbuild/lib/main.js'))).then((m) => m.default ?? m);
const write = (f, b) => { const to = path.join(OUT, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, b); if (/\.(js|css|html|json)$/.test(f)) { fs.writeFileSync(to + '.gz', zlib.gzipSync(b, { level: 9 })); fs.writeFileSync(to + '.br', zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } })); } };

// ---- what is not code
const { W } = await import(path.join(GAMES, 'slides/words.js')), still = new Set(); for (const w of Object.values(W)) if (w.pic) still.add(`content/img/${w.pic}.webp`);
for (const d of ['art', 'music', 'fonts']) for (const f of fs.readdirSync(path.join(GAMES, 'slides', d))) if (/\.(webp|m4a|woff2)$/.test(f)) still.add(`slides/${d}/${f}`);
const sum = createHash('sha256'); for (const f of [...still].sort()) sum.update(f).update(fs.readFileSync(path.join(GAMES, f))); const P = `p/${sum.digest('hex').slice(0, 10)}`;
for (const f of still) { const to = path.join(OUT, P, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(GAMES, f), to); }

// ---- the code. A file that asks where it is (import.meta.url) is told where it would be beside the pictures
const placed = { name: 'placed', setup(b) {
  b.onLoad({ filter: /dev[\\/]games[\\/].*\.js$/ }, (a) => { const s = fs.readFileSync(a.path, 'utf8'); return s.includes('import.meta.url') ? { contents: s.replaceAll('import.meta.url', `new URL(${JSON.stringify(`../${P}/${path.relative(GAMES, a.path).split(path.sep).join('/')}`)}, import.meta.url)`), loader: 'js' } : undefined; });
  b.onResolve({ filter: /.*/ }, (a) => { if (a.kind !== 'url-token' || /^(data:|https?:|#)/.test(a.path)) return undefined; const f = path.relative(GAMES, path.resolve(a.resolveDir, a.path)).split(path.sep).join('/'); if (!still.has(f)) throw new Error(`not found: ${f} (${a.importer})`); return { path: `../${P}/${f}`, external: true }; }); } };
const S = path.join(GAMES, 'slides'), made = await build({ entryPoints: { deck: path.join(S, 'deck.js'), ready: path.join(S, 'ready.js'), 'deck-look': path.join(S, 'deck.css'), letters: path.join(S, 'letters.css') }, bundle: true, splitting: true, format: 'esm', minify: true, charset: 'utf8', target: ['chrome90', 'safari15', 'firefox100'], outdir: path.join(OUT, 'b'), entryNames: '[name]-[hash]', chunkNames: 'c-[hash]', write: false, metafile: true, plugins: [placed], logLevel: 'warning' });
for (const f of made.outputFiles) write(path.relative(OUT, f.path), f.contents);
const outs = Object.entries(made.metafile.outputs).map(([f, o]) => ['b/' + path.basename(f), o]), out = (from) => outs.find(([, o]) => o.entryPoint && path.resolve(o.entryPoint) === path.join(S, from)), first = (f, had = new Set()) => { const o = outs.find(([n]) => n === f)[1]; for (const i of o.imports) if (i.kind === 'import-statement') { const n = 'b/' + path.basename(i.path); if (!had.has(n)) { had.add(n); first(n, had); } } return [...had]; };
for (const page of ['deck', 'ready']) { let h = fs.readFileSync(path.join(S, page + '.html'), 'utf8'); const js = out(page + '.js')[0];
  h = h.replace(/(["'])(letters|deck)\.css\1/g, (_, q, n) => `"../${out(n + '.css')[0]}"`).replace(/"(fonts|art)\//g, `"../${P}/slides/$1/`).replace(`src="${page}.js"`, `src="../${js}"`).replace('</head>', first(js).map((f) => `<link rel="modulepreload" href="../${f}">\n`).join('') + '</head>');
  if (!h.includes(js) || /"(letters|deck)\.css"/.test(h)) throw new Error(page + '.html was not understood'); write(`slides/${page}.html`, h); }

// ---- the plugin
const plug = await build({ entryPoints: [path.join(HERE, 'plugin/plugin.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' }, outdir: path.join(OUT, 'b'), entryNames: 'plugin-[hash]', write: false }), pf = plug.outputFiles[0], name = path.basename(pf.path); write('b/' + name, pf.contents);
write('plugin/manifest.json', JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(HERE, 'plugin/manifest.json'), 'utf8')), javascriptEntrypointUrl: '../b/' + name }, null, 2));
const kb = (f) => Math.round(fs.statSync(path.join(OUT, f + '.br')).size / 1024), start = [out('deck.js')[0], ...first(out('deck.js')[0]), out('deck.css')[0], out('letters.css')[0]]; console.log(`${made.outputFiles.length} files of code, ${still.size} pictures and sounds. The slides open with ${start.length} files, ${start.reduce((n, f) => n + kb(f), 0)} KB; the plugin is ${kb('b/' + name)} KB`);

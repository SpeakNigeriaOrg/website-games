// Puts the interactive slides and the plugin into one folder, ready for a BigBlueButton server:   node bbb/build.mjs <folder>
// It starts at deck.html and follows every import, so only what the slides use is copied. Needs `npm install` in bbb/plugin once (without it the plugin is left out).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAMES = path.join(HERE, '../dev/games'), OUT = process.argv[2]; if (!OUT) throw new Error('Say where to: node bbb/build.mjs <folder>');
const files = new Set(), add = (f) => { f = path.normalize(f).replace(/[?#].*/, ''); if (files.has(f)) return; const from = path.join(GAMES, f); if (!fs.existsSync(from)) throw new Error('not found: ' + f); files.add(f); const near = (x) => add(path.join(path.dirname(f), x));
  if (/\.html$/.test(f)) for (const [, x] of fs.readFileSync(from, 'utf8').matchAll(/(?:src|href)="([^":]+)"/g)) near(x);
  if (/\.css$/.test(f)) for (const [, x] of fs.readFileSync(from, 'utf8').matchAll(/url\(["']?([^"')]+)/g)) if (!/^(data|https?):|^#/.test(x)) near(x);
  if (/\.js$/.test(f)) for (const [, x] of fs.readFileSync(from, 'utf8').matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.[^"'`]+)["']/g)) near(x); };
add('slides/deck.html'); add('slides/ready.html'); for (const f of fs.readdirSync(path.join(GAMES, 'slides/course'))) add('slides/course/' + f);
const { W } = await import(path.join(GAMES, 'slides/words.js')); for (const w of Object.values(W)) if (w.pic) add(`content/img/${w.pic}.webp`);
for (const d of ['art', 'music']) for (const f of fs.readdirSync(path.join(GAMES, 'slides', d))) add(`slides/${d}/${f}`);
for (const f of files) { const to = path.join(OUT, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(GAMES, f), to); }
const kit = path.join(HERE, 'plugin/node_modules/esbuild/lib/main.js'); if (fs.existsSync(kit)) { const { build } = await import(kit).then((m) => m.default ?? m); fs.mkdirSync(path.join(OUT, 'plugin'), { recursive: true });
  await build({ entryPoints: [path.join(HERE, 'plugin/plugin.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' }, outfile: path.join(OUT, 'plugin/plugin.js') }); fs.copyFileSync(path.join(HERE, 'plugin/manifest.json'), path.join(OUT, 'plugin/manifest.json')); } else console.log('the plugin is left as it is on the server');
console.log(`${files.size} files in ${OUT}`);

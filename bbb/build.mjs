// Puts the interactive slides and the plugin into one folder, ready for a BigBlueButton server:   node bbb/build.mjs <folder>
// Only what the slides use is copied. Needs `npm install` in bbb/plugin once.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAMES = path.join(HERE, '../dev/games'), OUT = process.argv[2]; if (!OUT) throw new Error('Say where to: node bbb/build.mjs <folder>');
const { build } = await import(path.join(HERE, 'plugin/node_modules/esbuild/lib/main.js')).then((m) => m.default ?? m), { PAIRS, NOUNS, VERBS, SLIDES } = await import('../dev/games/slides/lesson.js');
const files = new Set(['slides/deck.html', 'slides/deck.css', 'slides/deck.js', 'slides/link.js', 'slides/lesson.js', 'engine/media.js', 'pairs/sets.js', 'combo_say.js', 'fonts/fonts.css', ...Object.values(PAIRS).flatMap((p) => [p.film, p.pic, p.voice]), ...[...NOUNS, ...VERBS].map((w) => w.pic), ...SLIDES.flatMap((s) => [s.film, s.pic].filter(Boolean))]);
for (const [, f] of fs.readFileSync(path.join(GAMES, 'fonts/fonts.css'), 'utf8').matchAll(/url\(["']?([^"')]+)/g)) if (!/^(data|https?):/.test(f)) files.add('fonts/' + f.replace(/[?#].*/, ''));
for (const f of files) { const to = path.join(OUT, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(GAMES, f), to); }
fs.mkdirSync(path.join(OUT, 'plugin'), { recursive: true }); await build({ entryPoints: [path.join(HERE, 'plugin/plugin.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' }, outfile: path.join(OUT, 'plugin/plugin.js') });
fs.copyFileSync(path.join(HERE, 'plugin/manifest.json'), path.join(OUT, 'plugin/manifest.json')); console.log(`${files.size + 2} files in ${OUT}`);

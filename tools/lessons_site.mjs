// Makes lessons.speaknigeria.org out of public/tests/ (run tools/assemble_site.mjs --tests first): the lesson pages with the code, letters and sounds they
// share with the games, and nothing else. Addresses that lead to a game become full addresses, and the site has a front page of its own.
//   node tools/lessons_site.mjs            makes lessons-site/dist
//   node tools/lessons_site.mjs --deploy   makes it and publishes it (needs `npx wrangler login` once)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const REPO = path.resolve(import.meta.dirname, '..'), FROM = path.join(REPO, 'public/tests'), SITE = path.join(REPO, 'lessons-site'), TO = path.join(SITE, 'dist');
const GAMES = 'https://games.speaknigeria.org/tests/', HERE = 'https://lessons.speaknigeria.org/';
const SHARED = ['engine', 'content', 'fonts'], LEFT = new Set(['forms', 'joins-lab']); // trials that no lesson uses

fs.rmSync(TO, { recursive: true, force: true }); fs.mkdirSync(path.join(TO, 'b'), { recursive: true });
for (const d of SHARED) fs.cpSync(path.join(FROM, d), path.join(TO, d), { recursive: true });
for (const f of fs.readdirSync(FROM)) if (/^media-map\.[0-9a-f]+\.js$/.test(f)) fs.copyFileSync(path.join(FROM, f), path.join(TO, f));
for (const f of fs.readdirSync(path.join(FROM, 'yoruba'))) if (!LEFT.has(f)) fs.cpSync(path.join(FROM, 'yoruba', f), path.join(TO, 'yoruba', f), { recursive: true });

const pages = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) pages.push(p); } }; walk(path.join(TO, 'yoruba'));
const ours = new Set([...SHARED, 'b', 'yoruba']), bundles = new Set(), lost = [];
for (const p of pages) {
  const dir = path.dirname(p), old = fs.readFileSync(p, 'utf8');
  const html = old.replaceAll('https://games.speaknigeria.org/yoruba/', `${HERE}yoruba/`).replaceAll('<a href="../../">All the games</a>', '<a href="../">All the lessons</a>')
    .replace(/<script\b[^>]*src="[^"]*weekly\/back\.js"[^>]*><\/script>\s*/g, '') // the way back to the weekly games
    .replace(/(<a\b[^>]*\bhref=")(\.\.?\/[^"]*)"/g, (all, a, to) => { const url = new URL(to, `${HERE}${path.relative(TO, dir).split(path.sep).join('/')}/`), first = url.pathname.split('/')[1]; return ours.has(first) || /^media-map/.test(first) ? all : `${a}${GAMES}${(url.pathname + url.search + url.hash).slice(1)}"`; });
  fs.writeFileSync(p, html);
  for (const m of html.matchAll(/\b(?:src|href)="(\.\.?\/[^"#?]*|[a-z][\w/-]*\/)[^"]*"/g)) {
    const f = path.resolve(dir, m[1]), rel = path.relative(TO, f);
    if (rel.startsWith(`b${path.sep}`)) bundles.add(path.basename(f)); else if (!fs.existsSync(f)) lost.push(`${path.relative(TO, p)}: ${m[1]}`);
  }
}
for (const f of bundles) { fs.copyFileSync(path.join(FROM, 'b', f), path.join(TO, 'b', f)); const t = fs.readFileSync(path.join(FROM, 'b', f), 'utf8'); for (const m of t.matchAll(/["'(]\.\/([\w-]+\.(?:js|css))["')]/g)) bundles.add(m[1]); }
if (lost.length) throw new Error(`These lead nowhere on the lessons site:\n${[...new Set(lost)].join('\n')}`);
console.log(`${pages.length} pages, ${bundles.size} files of code and style: ${path.relative(REPO, TO)}`);
if (process.argv.includes('--deploy')) execFileSync('npx', ['wrangler', 'deploy'], { cwd: SITE, stdio: 'inherit' });

// Does What's new (dev/games/whats-new/progress.js) keep up with the lesson pages?   node tools/progress.mjs --check
// Fails when a lesson page changed on a later day than its newest line there, when a lesson page is missing from the list, or when a link leads nowhere.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const { CHANGES, PAGES } = await import('../dev/games/whats-new/progress.js'), bad = [], G = 'dev/games/', git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const day = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }), FIRST = '2026-12-27'; // the list begins here; older work is only summed up
const NOT = new Set(['to-read', 'looks', 'forms', 'thank-you']); // shared parts, other forms of one page, and the first thank-you page, which stays as it was made
CHANGES.forEach((c, i) => { if (i && c.at > CHANGES[i - 1].at) bad.push(`"${c.title}" is newer than the line above it`);
  const f = G + c.page + 'index.html'; if (!fs.existsSync(f)) return bad.push(`"${c.title}": no page ${c.page}`);
  const src = fs.readFileSync(f, 'utf8'); for (const [name, id] of c.look ?? []) if (!src.includes(` id="${id}"`)) bad.push(`"${c.title}", "${name}": ${c.page} has no place #${id}`); });
for (const p of PAGES) if (p.href && !fs.existsSync(`${G}${p.href}index.html`)) bad.push(`no page ${p.href}`);
for (const n of fs.readdirSync(G + 'yoruba')) { const h = `yoruba/${n}/`; if (NOT.has(n) || !fs.existsSync(`${G}${h}index.html`)) continue;
  const last = CHANGES.find((c) => c.page === h || c.also?.includes(h)); if (!last && !PAGES.some((p) => p.href === h)) bad.push(`${h} is in neither list`);
  const files = ['.', ':!*/thumb.jpg', ':!*/shots/*'].map((x) => (x === '.' ? G + h : x)), touched = git('status', '--porcelain', '--', ...files) ? day(Date.now()) : day(git('log', '-1', '--format=%cI', '--', ...files) || 0);
  if (touched >= FIRST && (!last || last.at.slice(0, 10) < touched)) bad.push(`${h} changed on ${touched} and What's new does not say so`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log(`What's new: ${CHANGES.length} changes, ${PAGES.length} lesson pages, all current`);

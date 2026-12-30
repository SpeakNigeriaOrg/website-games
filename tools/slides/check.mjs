// node tools/slides/check.mjs : every word and picture that a class names exists, no word key is written twice, and every finished word has a picture.
import fs from 'node:fs';
const R = new URL('../../dev/games/slides/', import.meta.url), { W } = await import(new URL('words.js', R)), bad = [], text = fs.readFileSync(new URL('words.js', R), 'utf8');
const seen = new Set(); for (const [, k] of text.matchAll(/(?:^|[ {])([a-z_0-9]+): (?:[A-Z]\(|\{ yo)/gm)) { if (seen.has(k)) bad.push(`words.js: ${k} is written twice`); seen.add(k); }
const art = (n) => fs.existsSync(new URL(`art/${n}.webp`, R));
for (const [k, w] of Object.entries(W)) if (w.draw && !art(w.draw)) bad.push(`words.js: ${k} has no picture ${w.draw}`);
for (const f of fs.readdirSync(new URL(process.env.DIR ?? 'classes', R)).filter((n) => /^c\d+\.js$/.test(n))) {
  const L = (await import(new URL((process.env.DIR ?? 'classes') + '/' + f, R))).default;
  const go = (v, at) => { if (Array.isArray(v)) v.forEach((y) => go(y, at)); else if (v && typeof v === 'object') for (const [k, y] of Object.entries(v)) {
    if (['thing', 'w', 'gone', 'right'].includes(k) && typeof y === 'string') { if (y[0] === '=' ? !art(y.slice(1)) : !W[y]) bad.push(`${f} ${at}: ${k} ${y}`); }
    else if (['words', 'ids', 'items', 'show', 'from', 'find', 'set', 'who', 'verbs'].includes(k) && Array.isArray(y)) y.forEach((z) => { if (typeof z === 'string' && /^[a-z_0-9]+$/.test(z) && !W[z] && !/^(mo|o|oo|a|e|won|e1|won1)$/.test(z)) bad.push(`${f} ${at}: ${k} ${z}`); else if (typeof z === 'object') go(z, at); });
    else go(y, at); } };
  L.forEach((s, i) => { go(s, `${i + 1} ${s.kind}`); if (s.kind === 'build') for (const r of [s, ...(s.then ?? [])]) if (!r.w && !r.draw) bad.push(`${f} ${i + 1} build: ${r.whole} has no picture`); });
}
console.log(bad.length ? bad.join('\n') + `\n${bad.length} to mend` : 'words, pictures and classes agree'); process.exit(bad.length ? 1 : 0);

// Every merged word that the lessons and the kit show with its older words, against the rules in yoruba/looks/merge.mjs.
//   node tools/merges.mjs        the words that follow no rule        --all  every word with its rules        --check  fails when a word follows no rule
// growing words are also checked when their page is built; this finds the ones on pages that do not use grown() yet, and the kit's.
import fs from 'node:fs';
import { ODD, fit } from '../dev/games/yoruba/looks/merge.mjs';
const all = process.argv.includes('--all'), dir = new URL('../dev/games/', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')), seen = new Map(), put = (page, w) => { const key = `${w.yo.normalize('NFC')} = ${w.of.map((p) => p.yo.normalize('NFC')).join(' + ')}`; if (!seen.has(key)) seen.set(key, { w, pages: new Set() }); seen.get(key).pages.add(page); };
const walk = (page, v) => { if (!v || typeof v !== 'object') return; if (typeof v.yo === 'string' && Array.isArray(v.of) && v.of.length > 1 && v.of.every((p) => typeof p?.yo === 'string') && !/\s/.test(v.yo.trim())) put(page, v); for (const x of Object.values(v)) walk(page, x); };
for (const p of fs.readdirSync(new URL('yoruba/', dir))) if (fs.existsSync(new URL(`yoruba/${p}/words.json`, dir))) walk(p, read(`yoruba/${p}/words.json`));
let ok = 0, odd = 0, known = 0, none = 0;
for (const [key, { w, pages }] of [...seen].sort()) { let f; const twice = w.of.length === 2 && w.of[0].yo === w.of[1].yo; if (twice) { ok++; if (all) console.log(`  ${key}   said twice`); continue; } try { f = fit(w, w.of); } catch (e) { f = null; } const where = [...pages].join(', '), name = w.yo.normalize('NFC').toLowerCase();
  if (f && !f.odd.length) { ok++; if (all) console.log(`  ${key}   ${f.joins.map((j) => `${j.vowel}/${j.tone}${j.moves ? '/moves' : ''}`).join(', ') || 'nothing is lost'}`); } else if (ODD[name]) { known++; if (all) console.log(`K ${key}   ${ODD[name]}`); } else { f ? odd++ : none++; console.log(`${f ? '?' : '-'} ${key}   (${where})   ${f ? f.odd.join('; ') : 'the letters cannot be lined up'}`); } }
console.log(`${ok} follow the rules, ${known} known exceptions, ${odd} break a rule, ${none} cannot be lined up`);
if (process.argv.includes('--check') && odd + none) process.exit(1);

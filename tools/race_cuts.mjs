// The cut-out paintings of the classes that can stand in the back of a lorry in Okada Race: node tools/race_cuts.mjs [--check]  -> dev/games/race/cuts.js
// A word of the kit gets the painting of the class word that is spelled the same. What the lorries carry in the road's own brush is in race/loads.js and comes first.
import fs from 'node:fs'; import { plain } from './bank/plain.mjs'; import { W } from '../dev/games/slides/words.js';
const G = new URL('../dev/games/', import.meta.url).pathname, read = (f) => JSON.parse(fs.readFileSync(G + f, 'utf8')), ART = new Set(fs.readdirSync(G + 'slides/art')), by = new Map();
const MORE = { moto_automobile: 'newcar', 'ile-iwe_school': 'school', ina_fire: 'fire' }, NOT = new Set(['owo_money']);
for (const w of Object.values(W)) if (w.yo && !w.letter && !by.has(plain(w.yo))) { const n = [w.draw, w.act && `one-${w.act}-${w.cast?.[0] ?? 'child'}`].find((n) => typeof n === 'string' && ART.has(n + '.webp')); if (n) by.set(plain(w.yo), n); }
const out = {}; for (const w of [...read('content/content.json').words, ...read('content/more.json').words]) { const own = w.image?.match(/slides\/art\/(.+)\.webp$/)?.[1], n = MORE[w.id] ?? own ?? by.get(plain(w.display)); if (n && !NOT.has(w.id)) { if (!ART.has(n + '.webp')) throw new Error(`no painting ${n}`); out[w.id] = n; } }
const text = `// Made by tools/race_cuts.mjs: word id -> cut-out painting in slides/art.\nexport const CUTS = ${JSON.stringify(out)};\n`, F = G + 'race/cuts.js';
if (process.argv.includes('--check')) { if (!fs.existsSync(F) || fs.readFileSync(F, 'utf8') !== text) { console.error('race/cuts.js is out of date: node tools/race_cuts.mjs'); process.exit(1); } } else fs.writeFileSync(F, text);
console.log(`${Object.keys(out).length} words have a cut-out painting`);

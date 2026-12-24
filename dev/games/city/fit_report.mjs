// node dev/games/city/fit_report.mjs : which game accepts which pack (from every game's own fit.js, through engine/fits.js).
import fs from 'node:fs';
import { loadFits } from '../engine/fits.js';
import { settle } from './packs.js';
const here = new URL('.', import.meta.url), read = (p) => JSON.parse(fs.readFileSync(new URL(p, here)));
const content = read('../content/content.json'), path = read('../path/path.json'), byId = Object.fromEntries(content.words.map((w) => [w.id, w]));
const order = path.units.flatMap((u) => u.meetings.flatMap((m) => m.newWords)), fits = await loadFits(byId), { places, strays } = settle(order, byId);
const key = (f) => (f.mode ? `${f.game}/${f.mode}` : f.game), packs = places.flatMap((p) => p.packs);
console.log(`${order.length} words in the order, ${packs.length} packs in ${places.length} places, ${strays.length} placed by category: ${strays.join(' ')}`);
const rows = packs.map((k) => { const by = fits.map((f) => ({ f: key(f), job: f.job, n: k.ids.filter((id) => f.usable(byId[id])).length, need: f.minFocus ?? 1 })); return { k, yes: by.filter((x) => x.n >= Math.max(1, x.need)), no: by.filter((x) => x.n < Math.max(1, x.need)) }; });
console.log('\n| Place | Pack | Words | Accepted by (words usable) | Refused by |\n|---|---|---|---|---|');
for (const { k, yes, no } of rows) console.log(`| ${k.place} | ${k.id} | ${k.ids.length} | ${yes.sort((a, b) => b.n - a.n).map((x) => `${x.f} ${x.n}`).join(', ') || 'none'} | ${no.map((x) => x.f).join(', ')} |`);
console.log('\n| Game (mode) | Job | Packs accepted of ' + packs.length + ' | Words usable of ' + order.length + ' |\n|---|---|---|---|');
for (const f of fits) console.log(`| ${key(f)} | ${f.job} | ${rows.filter((r) => r.yes.some((x) => x.f === key(f))).length} | ${order.filter((id) => f.usable(byId[id])).length} |`);
const teach = (r) => r.yes.filter((x) => ['teach', 'practice'].includes(x.job) && x.n >= 2).length;
console.log('\npacks with no game that can teach two of their words: ' + (rows.filter((r) => !teach(r)).map((r) => r.k.id).join(', ') || 'none'));
console.log('words no game accepts: ' + (order.filter((id) => !fits.some((f) => f.usable(byId[id]))).join(' ') || 'none'));

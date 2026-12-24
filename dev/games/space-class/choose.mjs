// node dev/games/space-class/choose.mjs [--all]   what the kit's part data offers a classroom, and what this room took. Writes nothing.
import { readFileSync } from 'node:fs';
import { reader } from './families.js';
import { usable } from '../engine/recording.js';
import { THINGS } from './fit.js';
const read = (f) => JSON.parse(readFileSync(new URL('../content/' + f, import.meta.url))), kit = read('content.json').words, parts = read('parts.json'), ex = read('examples.json').examples, R = reader(parts);
const W = new Map(kit.map((w) => [w.id, w])), said = new Set(ex.filter((e) => e.kind === 'sentence' && !e.captureFault && !e.checks.length && e.releaseOk).flatMap((e) => e.wordIds)), mark = (id) => `${R.info(id).display}${usable(W.get(id)) ? '' : ' (no usable word recording)'}`;
// everything that can be heard, as a word or in a whole sentence
const heard = [...R.row.keys(), ...Object.keys(parts.parts)].filter((id, i, a) => a.indexOf(id) === i && (usable(W.get(id)) || said.has(id)));
const show = (ids) => { for (const f of R.families(ids).sort((a, b) => b.members.length - a.members.length)) console.log(`${f.display} [${f.part}]${usable(W.get(f.part)) ? '' : ' (never asked for: no usable recording)'}: ${f.members.map(mark).join(', ')}`); };
if (process.argv.includes('--all')) { console.log('Every family the kit can say:'); show(heard); console.log(); }
console.log('In this room:'); show(THINGS); const alone = THINGS.filter((id) => !R.families(THINGS).some((f) => f.members.includes(id))); if (alone.length) { console.error('no relative: ' + alone); process.exit(1); }

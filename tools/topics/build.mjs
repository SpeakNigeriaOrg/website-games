// The words the topic pages show and say: dev/games/topics/words.json, from topics.js and the kit. It stops if a word has no voice or picture, if a game cannot use the words
// it is sent, or if a page a topic leads to is not there.      node tools/topics/build.mjs [--check]
import fs from 'node:fs';
import vm from 'node:vm';
import { GAMES, SETS } from '../../dev/games/topics/games.js';
import { CUTS } from '../../dev/games/race/cuts.js';
import { TOPICS } from '../../dev/games/topics/topics.js';
const NAMES = { abo_plate: 'bowl', ketekete_donkey: 'donkey', lori_atop: 'on', ninu_inside: 'in' }; // where the dictionary's first word is not the one a family would use
const G = new URL('../../dev/games/', import.meta.url).pathname, kit = new Map(JSON.parse(fs.readFileSync(G + 'content/content.json')).words.map((w) => [w.id, w])), bad = [], words = {};
// what the kit cannot say itself comes from the bank of recordings (tools/bank/rows.mjs), as in the games
for (const w of JSON.parse(fs.readFileSync(G + 'content/more.json')).words) if (!kit.get(w.id)?.audio || kit.get(w.id).inclusion?.path === 'excluded') kit.set(w.id, w);
// what a lorry of Okada Race can carry in the road's own brush. Classic scripts, in the order of its page
const road = vm.createContext({}); for (const [, f] of fs.readFileSync(G + 'race/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) vm.runInContext(fs.readFileSync(`${G}race/${f}`, 'utf8'), road, { filename: f }); const hasLoad = (id) => road.ROADBRUSH.has(id);
const has = (f, why) => { if (!fs.existsSync(G + f)) bad.push(`${why}: no ${f}`); }, short = (t) => t.split(/[,;(]/)[0].replace(/ of any species/, '').replace(/^An? /, '').trim();
for (const [id, g] of Object.entries(GAMES)) { has(`${id}/index.html`, id); has(g.img, id); if (!SETS[g.set]) bad.push(`${id}: no set ${g.set}`); if (g.like && !GAMES[g.like]) bad.push(`${id}: like ${g.like}`); if (!g.sit || !g.does || !g.teaches || !g.tests) bad.push(`${id}: something is not filled in`); }
for (const [t, T] of Object.entries(TOPICS)) { for (const p of T.pics) has(`slides/art/${p}.webp`, t); for (const l of T.look ?? []) has(l[0].replace(/[?#].*/, '') + 'index.html', t);
  for (const [l, L] of Object.entries(T.levels)) {
    for (const id of [...L.words, ...[...(L.home ?? JSON.stringify(L.together ?? '')).matchAll(/\{(\w+)\}/g)].map((m) => m[1])]) { const w = kit.get(id); if (!w?.audio || !(w.image || L.art?.[id])) { bad.push(`${t} ${l}: ${id} has no voice or no picture`); continue; } words[id] = { yo: w.display.normalize('NFC'), en: NAMES[id] ?? short(w.gloss), audio: 'content/' + w.audio, image: w.image ? ('content/' + w.image).replace('content/../', '') : `slides/art/${L.art[id]}.webp` }; if (L.art?.[id]) has(`slides/art/${L.art[id]}.webp`, id); }
    for (const [g, why, o = {}] of L.path) { if (!GAMES[g]) { bad.push(`${t} ${l}: nothing written about ${g}`); continue; } if (!why) bad.push(`${t} ${l} ${g}: why?`); if (!o.words) continue; if (!GAMES[g].words) bad.push(`${g} takes no words`);
      const F = fs.existsSync(`${G}${g}/fit.js`) ? await import(`${G}${g}/fit.js`) : {}, f = F.modes?.find((m) => m.mode === o.mode) ?? F.fit, kitO = Object.fromEntries(kit); if (f?.canUse) for (const id of o.words) if (!f.canUse(kit.get(id), kitO)) bad.push(`${t} ${l}: ${g} cannot use ${id}`);
      // every lorry in the race carries the thing itself: a word needs a load (race/loads.js) or a cut-out painting (race/cuts.js)
      if (g === 'race') for (const id of o.words) if (!hasLoad(id) && !CUTS[id]) bad.push(`${t} ${l}: a lorry has nothing to carry for ${id}`); } } }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const out = JSON.stringify(words) + '\n', F = G + 'topics/words.json'; if (process.argv.includes('--check')) { if (fs.readFileSync(F, 'utf8') !== out) { console.error('topics/words.json is out of date: node tools/topics/build.mjs'); process.exit(1); } } else fs.writeFileSync(F, out);
console.log(`topics: ${Object.keys(TOPICS).length}, words ${Object.keys(words).length}, games described ${Object.keys(GAMES).length}`);

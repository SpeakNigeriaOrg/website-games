// The address each step of a topic opens, as the page makes it: node tools/topics/links.mjs animals 1
import { TOPICS } from '../../dev/games/topics/topics.js';
const [t, l] = process.argv.slice(2), W = new Set(['train', 'drum', 'stretchy', 'fish', 'baby', 'rally', 'house', 'where']);
for (const [g, , o = {}] of TOPICS[t].levels[l].path) { const q = new URLSearchParams({ path: `${t}-${l}-${g}`, topic: `${t}-${l}`, level: l }); if (o.words) q.set('focus', o.words.join(',')); for (const [k, v] of Object.entries(o)) if (k !== 'words') q.set(k, v); if (W.has(g)) q.set('show', 1); console.log(g + ' ' + q.toString().replace(/%2C/g, ',')); }

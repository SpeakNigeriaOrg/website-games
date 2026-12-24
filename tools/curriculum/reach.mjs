// How many of our recorded sentences can a learner follow? One measure, shared by check.mjs and the learner simulation. The rules are the
// page's own (engine/coverage.js), counting content words only: small grammar words are neither known nor held against the learner.
//   follow   everything known, or all but one word that has a picture (it can be met there), or three words in four known and at least two
//   firm     of those, the ones with two known words or more. With one known word and one new one, the support is thin
//   ask      the listening turn could ask about it: at least two known, at least three in four
//   page     follow, without the sentences held back for a question about their text: what sentences/ would show
import fs from 'node:fs';
import { coverageOf } from '../../dev/games/engine/coverage.js';
import { may, roleOf } from '../../dev/games/engine/roles.js';
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../dev/games/content/${f}`, import.meta.url), 'utf8'));
const byId = Object.fromEntries(read('content.json').words.map((w) => [w.id, w])), linked = read('sentence-links.json').sentences, LINKS = read('examples.json').examples.map((e) => linked[e.id]), FOLLOW = ['context', 'comprehension', 'review'];
// the same test the page and plan/sentences-inventory.md use for a word that can be met in a sentence
const teach = (id) => { const w = byId[id]; return !!(w && w.image && w.audio && ['word', 'chunk'].includes(roleOf(w)) && may(w, 'newItem').ok); };
const NOW = 1e12, KNOWN = { n: 4, clean: 4, days: [1, 2, 3], s: 6, t: NOW };
/** memory: the learner model's record at `now`. */
export function reachOf(memory, now) { const out = { follow: 0, firm: 0, ask: 0, page: 0 }; for (const l of LINKS) { const c = coverageOf(l, memory, { now, teach }), f = FOLLOW.includes(c.band); if (f) { out.follow++; if (c.content.known > 1) out.firm++; if (!l.hold) out.page++; } if (c.ask) out.ask++; } return out; }
/** ids: words taken as known. */
export const reach = (ids) => reachOf(Object.fromEntries(ids.map((id) => [id, KNOWN])), NOW);
/** The words in the order of the packs, after the ones a new child is offered: what plan/sentences-inventory.md and sentences/?as= use too. */
export function wordOrder(packs, first) { const out = []; for (const p of [...first.map((id) => packs.find((x) => x.id === id)), ...packs]) if (['now', 'opens'].includes(p.kind) && p.state !== 'hidden') for (const id of p.live) if (byId[id] && !out.includes(id)) out.push(id); return out; }
export const TOTAL = LINKS.length;

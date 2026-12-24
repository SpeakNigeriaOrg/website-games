// What a game may ask about the step of a trail that opened it (engine.js, path.trail). Nothing here is needed by a game opened any other way.
//   en(id)     the trail's English for a kit id, or ''     pic(id)    the trail's own painted picture of a word or a piece, or null          says(id)   the line the step has for that word, as nodes, or null
//   step       the step itself, for games that take more from it (blocks: sentences)      K   the trail's words (words.js)
import { bundleOf } from './bundles.js';
import { load } from './words.js';
import { media } from '../engine/media.js';
export async function stepOf(bundle, id) {
  const B = bundleOf(bundle), step = B?.steps.find((s) => s.id === id); if (!step) return null; const K = await load(B), en = {}, pic = {}; for (const id of Object.keys(B.art ?? {})) pic[id] = media(new URL(`art/${B.art[id]}.webp`, import.meta.url).href);
  for (const [key, v] of Object.entries(B.vocab)) en[v.kit ?? v.part ?? key] = v.en;
  return { step, K, en: (x) => en[x] ?? '', pic: (x) => pic[x] ?? null, picture: (name) => media(new URL(`art/${name}.webp`, import.meta.url).href), says(x) { const line = step.says?.[x]; if (!line) return null; const p = document.createElement('p'); p.lang = 'en'; K.into(p, line); return p; } };
}

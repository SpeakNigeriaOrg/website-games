// The mix at the end of a word trail. It takes the words of its trail and nothing else, so no planner offers it (engine/fits.js does not list it);
// the engine asks here what kind of game it is.
import { BUNDLES } from '../bundles.js';
const ids = [...new Set(BUNDLES.flatMap((b) => b.words))];
export const fit = { game: 'bundle/review', job: 'check', voices: 'any', minFocus: 1, roundSize: 8, curated: ids, canUse: (w) => !!w?.audio && !!w.image && ids.includes(w.id) };

// Teach the Baby: clear pictures of things, cleanly recorded. Pure module.
const KINDS = new Set(['animal', 'food', 'object', 'body', 'placeNature']), BAD = /clip|no_speech|repair_rejected|more_than_one_utterance/;
export const fit = { game: 'baby', job: 'practice', voices: 'single', minFocus: 1, maxFocus: 4, roundSize: 4, curated: [], canUse: (w) => !!w && !!w.audio && !!w.image && !w.imageCheck && KINDS.has(w.category) && !w.flags.some((f) => BAD.test(f)) };

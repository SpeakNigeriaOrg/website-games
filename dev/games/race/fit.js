// Okada Race: which words it can use, and which pictures may drive side by side. Pure module: the page, the topic pages' check and Node read it.
import { pictureWord, lookAlike } from '../rally/fit.js';
import { VERBS } from '../verbs.js';
const plain = (w) => w.display.normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').normalize('NFC').toLowerCase();
/** A thing with a clear picture and a clean recording. What people do is left out: a picture of an action is read too slowly at speed. */
export const canUse = (w) => pictureWord(w) && !!w.audio && !!w.gloss && !VERBS.includes(w.id);
export const fit = { game: 'race', job: 'practice', voices: 'any', minFocus: 3, roundSize: 10, curated: [], canUse };
/** Words that may be beside w: never one that looks like it, and never one that only its tones tell apart. */
export const foils = (w, all) => all.filter((o) => o.id !== w.id && !lookAlike(o.id, w.id) && plain(o) !== plain(w));

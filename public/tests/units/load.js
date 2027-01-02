// What a game is given when it is opened with ?set=<name of a practice set, or several with commas> (units/sets.js): things with a picture, as words of the kit look to a game, and whether the round is heard or read.
//   ?class=22   only what children have met by that class       ?read=1   read, even where every recording is there (to compare)
import { media } from '../engine/media.js';
const Q = new URLSearchParams(location.search), at = (f) => media(new URL('../' + f, import.meta.url).href);
export const setName = Q.get('set'), LEAST = 5;
/** { items: [{ id, display, gloss, image, audio }] }, or null when there are fewer than three. A set's words, and its sentences that a picture shows; with more than one of the same picture the first stays */
export async function cards(names = setName) {
  if (!names) return null; const all = await fetch(new URL('sets.json', import.meta.url)).then((r) => r.json()), upto = +Q.get('class') || 999, seen = new Set(), items = [];
  for (const name of names.split(',')) { const S = all[name]; if (!S) continue; const own = S.lines.filter((l) => l.pic); for (const r of [...S.words, ...(own.length ? own : S.frames.filter((f) => f.pic))]) { if ((r.class && r.class > upto) || seen.has(r.pic)) continue; seen.add(r.pic); items.push({ id: `${name}:${r.id ?? r.does}`, display: r.yo, gloss: r.en, image: at(r.pic), audio: r.audio ? at(r.audio) : null }); } }
  const voiced = items.filter((w) => w.audio); if (Q.get('read') !== '1' && voiced.length >= LEAST) return { items: voiced }; // enough of them can be heard: leave the silent ones out, so that one missing recording does not silence the rest
  return items.length >= 3 ? { items } : null;
}
/** A whole round is heard or a whole round is read: one word without a recording, and all of them are read */
export const wayOf = (items) => (Q.get('read') !== '1' && items.every((w) => w.audio) ? 'heard' : 'read');

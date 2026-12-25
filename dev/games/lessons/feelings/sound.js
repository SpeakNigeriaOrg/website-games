// The sound of the lesson pieces (engine/pieces/sound.js), the bubble of the touchable words kept quiet while something else speaks, and which of this lesson's forms may be heard.
import { onHush } from '../../engine/pieces/sound.js';
import { usable } from '../../engine/recording.js';
import { quiet } from '../describing/gloss.js';
import { L } from './lines.js';
export * from '../../engine/pieces/sound.js';
onHush(quiet);
const get = (f) => fetch(new URL('../../content/' + f, import.meta.url)).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); });
/** Puts audio on every form with a recording that may be played. A form without one stays silent, and its card says so. */
export const ready = Promise.all([get('content.json'), get('examples.json')]).then(([kit, ex]) => {
  const words = new Map(kit.words.map((w) => [w.id, w])), sents = new Map(ex.examples.map((e) => [e.id, e]));
  for (const l of Object.values(L)) { const w = words.get(l.kit), e = sents.get(l.ex); if (w && usable(w, 'hear')) l.audio = w.audio; if (e?.audio && e.releaseOk && !e.captureFault) l.audio = e.audio; }
  for (const l of Object.values(L)) if (l.of) l.audio = L[l.of].audio; // two words shown from a sentence: the whole sentence is heard
});
